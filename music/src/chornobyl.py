"""MushRush - "Chornobyl" and "Pripyat" (run with argument chornobyl | pripyat).
D minor, 66 BPM, 20 bars. Slow, somber string chorale with distant drones.
Chornobyl: 0-3 chorale | 4-11 cello-like melody | 12-19 violins take it up an octave, distant bell.
Pripyat (ghost city): the same harmony, far sparser: a slightly out-of-tune music box picks out the
melodies over drone, wind and faint high strings."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Bell, supersaw_note, drone, mtof, lp, hp, secs)
from songlib import Song, expand, place

VARIANT = sys.argv[1] if len(sys.argv) > 1 else "chornobyl"
PRIP = VARIANT == "pripyat"
S = Song(VARIANT, "Pripyat" if PRIP else "Chornobyl", 66 if not PRIP else 60, 20, tail=8.0, seed=61 + PRIP)
B = 4
PLAN = ["Dm", "Bb", "Gm", "A"] + ["Dm", "F", "C", "A", "Bb", "Gm", "Dm", "A"] + ["Dm", "Bb", "Gm", "A", "F", "C", "Bb", "A"]
CH = expand(PLAN)
VOI = {"Dm": [53, 57, 62, 65], "Bb": [53, 58, 62, 65], "Gm": [55, 58, 62, 67], "A": [52, 57, 61, 64],
       "F": [53, 57, 60, 65], "C": [52, 55, 60, 64]}
ROOT = {"Dm": 38, "Bb": 34, "Gm": 31, "A": 33, "F": 29, "C": 36}
CELLO = [
    [(0, 2, 62), (2, 1, 65), (3, 1, 64)], [(0, 2, 69), (2, 2, 65)], [(0, 2, 64), (2, 1, 60), (3, 1, 62)], [(0, 4, 61)],
    [(0, 2, 62), (2, 1, 65), (3, 1, 69)], [(0, 2, 70), (2, 1, 69), (3, 1, 67)], [(0, 2, 65), (2, 1, 64), (3, 1, 62)],
    [(0, 2, 64), (2, 2, 61)],
]
VIOLIN = [
    [(0, 2, 74), (2, 1, 77), (3, 1, 76)], [(0, 2, 74), (2, 2, 70)], [(0, 2, 70), (2, 1, 74), (3, 1, 79)], [(0, 4, 76)],
    [(0, 2, 77), (2, 1, 76), (3, 1, 72)], [(0, 2, 76), (2, 2, 72)], [(0, 2, 74), (2, 1, 72), (3, 1, 70)], [(0, 4, 69)],
]
bell = Bell(length=9.0, bright=0.7)

# ---------------------------------------------------------- chorale
for s, d, name, bar in CH:
    sect = "intro" if bar < 4 else "cello" if bar < 12 else "violin"
    if PRIP:
        if bar % 2 == 0:  # long, faint, high
            for n in VOI[name][1:]:
                S.add2("strings", supersaw_note(n + 12, S.sec(8), voices=4, spread=8, a=3, r=3, vib=5, seed=n + bar), s, gain=.5)
        continue
    g = {"intro": .6, "cello": .75, "violin": 1.0}[sect]
    for n in VOI[name]:
        S.add2("strings", supersaw_note(n, S.sec(d), voices=5, spread=10, a=1.3, r=1.8, vib=6, seed=n + bar), s, gain=g)
    S.add2("lowstr", supersaw_note(ROOT[name] + 12, S.sec(d), voices=3, spread=6, a=1.0, r=1.5, vib=4, seed=bar), s, gain=g)
    S.add2("lowstr", supersaw_note(ROOT[name], S.sec(d), voices=2, spread=4, a=1.0, r=1.5, seed=bar + 9), s, gain=g * .6)

# ---------------------------------------------------------- drones (every 4 bars, overlapping)
for bar in range(0, 20, 4):
    S.add2("drone", drone(38, S.sec(16), seed=bar, cutoff=350 if not PRIP else 250, a=4, r=5), bar * B, gain=.8)
    S.add2("drone", drone(45, S.sec(16), seed=bar + 3, cutoff=300, a=5, r=5), bar * B + 2, gain=.4)


def solo(m, d, vib=14, a=.25):
    return supersaw_note(m, S.sec(d) * .98, voices=3, spread=5, a=a, r=1.0, vib=vib, seed=m * 3)


if not PRIP:
    for b, d, m in place(CELLO, 4):
        S.add2("solo", solo(m, d), b, pan=-.15)
    for b, d, m in place(VIOLIN, 12):
        S.add2("solo", solo(m, d, vib=18, a=.2), b, pan=.1)
        S.add2("solo", solo(m - 12, d, vib=14), b, pan=-.2, gain=.55)
    for bar in (0, 8, 12, 16):
        S.add("bell", bell.note(50, .7), bar * B, pan=.45)
else:
    # music box: comb-tine partials, a little flat and wobbly
    def box(m, v):
        L = secs(2.4)
        t = np.arange(L) / SR
        f0 = float(mtof(m - 0.18)) * (1 + 0.0025 * np.sin(2 * np.pi * 0.7 * t))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        x = np.sin(ph) * np.exp(-t / 1.4) + 0.18 * np.sin(6.27 * ph) * np.exp(-t / 0.25) + 0.05 * np.sin(17.55 * ph) * np.exp(-t / 0.05)
        return x * np.minimum(t / 0.001, 1) * v

    # pick out fragments only, leaving silence between phrases
    frag_c = [n for i, n in enumerate(place(CELLO, 4)) if (i // 3) % 2 == 0]
    for b, d, m in frag_c:
        S.add("box", box(m + 12, .7), b + S.rng.normal(0, .04), pan=.3)
    frag_v = [n for i, n in enumerate(place(VIOLIN, 12)) if i not in (4, 5, 10, 11)]
    for b, d, m in frag_v:
        S.add("box", box(m, .75), b + S.rng.normal(0, .05), pan=.3)
    for bar in (0, 12):
        S.add("bell", bell.note(50, .45), bar * B, pan=-.5)
    # wind, periodic over the loop
    L = S.b2s(S.loop_beats)
    r = np.random.default_rng(12)
    spec = np.fft.rfft(r.standard_normal(L))
    fr = np.fft.rfftfreq(L, 1 / SR)
    spec *= np.exp(-((np.log(np.maximum(fr, 1)) - np.log(500)) ** 2) / 0.5)
    w = np.fft.irfft(spec, L)
    tt = np.arange(L) / L
    wind = np.zeros((2, S.N))
    wind[0, :L] = w * (0.55 + 0.45 * np.sin(2 * np.pi * 4 * tt) * np.sin(2 * np.pi * 7 * tt))
    wind[1, :L] = np.roll(w, secs(.4)) * (0.55 + 0.45 * np.sin(2 * np.pi * 5 * tt + 1))
    S.extra["wind"] = wind

if PRIP:
    targets = {"strings": -28.0, "drone": -23.0, "box": -21.0, "bell": -27.0, "wind": -29.0}
else:
    targets = {"strings": -21.5, "lowstr": -23.0, "drone": -26.0, "solo": -18.5, "bell": -26.0}
S.finish(
    targets=targets,
    sends={"strings": .4, "lowstr": .25, "solo": .35, "bell": .7, "box": .5, "drone": .2},
    dsends={"box": .3} if PRIP else None, delay_beats=1.5, delay_fb=.45,
    ir_t60=4.0, wet_gain=0.7, sc_depth=0.0, master_rms=-16.5 if not PRIP else -18.0,
    bus_fx={"strings": lambda x: lp(x, 3000), "lowstr": lambda x: lp(x, 700), "solo": lambda x: lp(x, 3800),
            "bell": lambda x: lp(x, 2500)},
    glue=(-17, 1.4), air=0.15,
)
