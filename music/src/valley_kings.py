"""MushRush - "Valley of the Kings" (1922): a mysterious desert tune.
D hijaz (D Eb F# G A Bb C), 96 BPM, 32 bars.
0-3 intro (desert wind, low drone, finger cymbals, free oud phrases) | 4-11 oud melody over a darbuka groove
| 12-19 ney-style flute melody, oud plucking the drone | 20-27 oud and low strings together, frame drum and riq
| 28-31 outro: a shimmer of bells as if a tomb door opens, then back to the wind."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Flute, Bell, Glock, Perc, supersaw_note, drone, lp, secs)
from synth_ext import make_oud, Hand, tremolo
from songlib import Song, expand, place

S = Song("valley_kings", "Valley of the Kings", 96, 32, tail=7.0, seed=101)
B = 4
PLAN = (["D", "D", "Eb", "D"] + ["D", "D", "D", "D", "Gm", "D", "Cm", "D"]
        + ["Gm", "Cm", "Eb", "D", "D", "D", "Gm", "D"] + ["D", "D", "D", "D", "Gm", "D", "Cm", "D"]
        + ["D", "Eb", "D", "D"])
CH = expand(PLAN)
VOI = {"D": [50, 57, 62, 66], "Gm": [50, 55, 58, 62], "Cm": [51, 55, 60, 63], "Eb": [51, 55, 58, 63]}
ROOT = {"D": 38, "Gm": 43, "Cm": 36, "Eb": 39}
HIJAZ = [n for n in range(50, 100) if n % 12 in (2, 3, 6, 7, 9, 10, 0)]


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 12 else "b" if bar < 20 else "a2" if bar < 28 else "outro"


oud = make_oud(seed=7)
ney = Flute(breath=0.3)
bell = Bell(length=8.0, bright=0.7)
glock = Glock()
hd = Hand(seed=4)
pc = Perc()

MEL_A = [
    [(0, .5, 62), (.5, .5, 63), (1, 1, 66), (2, .5, 67), (2.5, .5, 66), (3, 1, 63)],
    [(0, 2, 62), (2, .5, 60), (2.5, .5, 62), (3, 1, 63)],
    [(0, 1, 66), (1, .5, 67), (1.5, .5, 69), (2, 1, 70), (3, .5, 69), (3.5, .5, 67)],
    [(0, 3, 66), (3, .5, 67), (3.5, .5, 66)],
    [(0, .5, 69), (.5, .5, 70), (1, 1, 72), (2, .5, 70), (2.5, .5, 69), (3, 1, 67)],
    [(0, 1.5, 69), (1.5, .5, 67), (2, 1, 66), (3, 1, 63)],
    [(0, .5, 62), (.5, .5, 63), (1, .5, 66), (1.5, .5, 67), (2, .5, 69), (2.5, .5, 67), (3, .5, 66), (3.5, .5, 63)],
    [(0, 4, 62)],
]
MEL_B = [
    [(0, 2, 74), (2, 1, 75), (3, 1, 74)], [(0, 1, 72), (1, 1, 70), (2, 2, 69)],
    [(0, 1, 70), (1, 1, 72), (2, 1, 75), (3, 1, 74)], [(0, 4, 69)],
    [(0, 1, 78), (1, 1, 79), (2, 2, 81)], [(0, 1, 79), (1, 1, 78), (2, 1, 75), (3, 1, 74)],
    [(0, 1, 72), (1, .5, 70), (1.5, .5, 69), (2, 1, 67), (3, 1, 66)], [(0, 2, 63), (2, 2, 62)],
]
INTRO = [
    [(0, 2, 62), (2, .5, 63), (2.5, .5, 66), (3, 1, 67)], [(0, 1, 66), (1, 1, 63), (2, 2, 62)],
    [(0, .5, 70), (.5, .5, 69), (1, .5, 67), (1.5, .5, 66), (2, 2, 63)], [(0, 4, 62)],
]


def oud_line(events, vel=.85, low=0.0, pan=-0.1, bus="oud"):
    for b, d, m in events:
        if d >= 1.5:  # risha tremolo on held notes
            for off, w in tremolo(oud, m, vel * .8, d * .95, S.spb, rate=.25, accent=1.25):
                S.add(bus, w, b + off, pan=pan, ms=3)
        else:
            S.add(bus, oud.note(m, vel, S.sec(d)), b, pan=pan, ms=4)
        if low:
            S.add(bus, oud.note(m - 12, vel * low, S.sec(d)), b, pan=pan + .2, ms=4)


oud_line(place(INTRO, 0), vel=.7)
oud_line(place(MEL_A, 4), vel=.9, low=.35)
oud_line(place(MEL_A, 20), vel=.95, low=.45)
for b, d, m in place(MEL_B, 12):
    S.add("ney", ney.note(m, .85, S.sec(d) * .96, scoop=1.0 if d >= 1 else 0), b, pan=0.15)
# oud plucks the drone under the flute: D - A - D - Eb ornaments
for bar in range(12, 20):
    r = 50 if PLAN[bar] in ("D", "Gm") else 51 if PLAN[bar] in ("Cm", "Eb") else 50
    for k, (off, n) in enumerate([(0, r), (1, r + 7), (1.5, r + 12), (2.5, r + 7), (3, r + 12), (3.5, r + 13)]):
        S.add("oud", oud.note(n, .55 if k else .7, S.sec(.5)), bar * B + off, pan=-.3, ms=5)
# low strings double the oud tune in A'
for b, d, m in place(MEL_A, 20):
    S.add2("strmel", supersaw_note(m - 12, S.sec(d) * .98, voices=4, spread=8, a=.1, r=.5, vib=10, seed=m), b, gain=.7)
# flute answers in A'
for i, (m, off) in enumerate([(74, 2), (75, 2), (78, 2), (74, 2), (79, 2), (78, 2), (75, 2), (74, 2)]):
    S.add("ney", ney.note(m, .45, S.sec(1.9), scoop=1.0), (20 + i) * B + off, pan=.35)

# ---------------------------------------------------------- strings pad, drones
for s, d, name, bar in CH:
    sc = sect(bar)
    g = {"intro": .4, "a": .55, "b": .65, "a2": .8, "outro": .45}[sc]
    for n in VOI[name]:
        S.add2("pad", supersaw_note(n, S.sec(d), voices=4, spread=10, a=1.2, r=1.6, vib=5, seed=n + bar), s, gain=g)
for bar in range(0, 32, 4):
    S.add2("drone", drone(38, S.sec(16), seed=bar, cutoff=420, a=4, r=5), bar * B, gain=.9)
    S.add2("drone", drone(45, S.sec(16), seed=bar + 5, cutoff=380, a=5, r=5), bar * B + 2, gain=.45)

# ---------------------------------------------------------- hand drums
D = "drums"
MAQSUM_D = "X.......x......."
MAQSUM_T = "..x...x.....x..."
FILL_K = ".o.o.o.o.-.o.o.-"
for bar in range(32):
    sc = sect(bar)
    o = bar * B
    if sc == "intro":
        if bar % 2 == 0:
            S.add(D, hd.zill, o, pan=.35, gain=.7)
        S.grid(bar, "X...............", lambda bt, v: S.add(D, hd.frame, bt, gain=v * .6))
        continue
    if sc == "outro":
        S.grid(bar, "X.......x.......", lambda bt, v: S.add(D, hd.frame, bt, gain=v * .55))
        if bar == 28:
            S.add(D, hd.zill, o, pan=.35, gain=.8)
        continue
    S.grid(bar, MAQSUM_D, lambda bt, v: S.kick(D, hd.dum, bt, gain=v))
    S.grid(bar, MAQSUM_T, lambda bt, v: S.add(D, hd.tek[S.rng.integers(3)], bt, gain=v * .9, pan=.2, ms=3))
    S.grid(bar, FILL_K, lambda bt, v: S.add(D, hd.ka[S.rng.integers(3)], bt, gain=v * .6, pan=.25, ms=4))
    if sc in ("b", "a2"):
        S.grid(bar, "X.......X.......", lambda bt, v: S.add(D, hd.frame, bt, gain=v * .45, pan=-.2))
    if sc == "a2":
        S.grid(bar, "..o...o...o...o.", lambda bt, v: S.add(D, pc.tamb[S.rng.integers(4)], bt, gain=v * .55, pan=-.35, ms=4))
    if (bar + 1) % 8 == 4 and bar > 4:
        S.grid(bar, "........x.o.x.xX", lambda bt, v: S.add(D, hd.tek[S.rng.integers(3)], bt, gain=v, pan=.1))
    if bar in (4, 20):
        S.add(D, hd.zill, o, pan=.35, gain=.6)

# ---------------------------------------------------------- outro shimmer: the tomb door
for i, n in enumerate([n for n in HIJAZ if 74 <= n <= 93]):
    S.add("glock", glock.note(n, .25 + .3 * i / 12), 28 * B + i * .25, pan=-.4 + .8 * (i % 2))
S.add("bells", bell.note(50, .9), 28 * B, pan=-.2)
S.add("bells", bell.note(57, .5), 30 * B, pan=.3)
oud_line(place([[(0, 2, 70), (2, 1, 69), (3, 1, 66)], [(0, 4, 63)]], 29), vel=.55)

# ---------------------------------------------------------- desert wind (periodic over the loop)
L = S.b2s(S.loop_beats)
rng = np.random.default_rng(15)
spec = np.fft.rfft(rng.standard_normal(L))
f = np.fft.rfftfreq(L, 1 / SR)
spec *= np.exp(-((np.log(np.maximum(f, 1)) - np.log(450)) ** 2) / 0.5)
w = np.fft.irfft(spec, L)
t = np.arange(L) / L
wind = np.zeros((2, S.N))
wind[0, :L] = w * (0.55 + 0.45 * np.sin(2 * np.pi * 4 * t) * np.sin(2 * np.pi * 3 * t + 1))
wind[1, :L] = np.roll(w, secs(0.4)) * (0.55 + 0.45 * np.sin(2 * np.pi * 5 * t + 2))
S.extra["wind"] = wind

S.finish(
    targets={"oud": -18.5, "ney": -19.0, "strmel": -22.0, "pad": -27.0, "drone": -26.0, "drums": -19.5,
             "glock": -27.0, "bells": -25.0, "wind": -32.0},
    sends={"oud": .25, "ney": .35, "strmel": .3, "pad": .4, "drums": .2, "glock": .5, "bells": .5},
    dsends={"ney": .15, "oud": .06, "glock": .25},
    ir_t60=3.0, wet_gain=0.6, sc_depth=0.0, delay_beats=0.75, master_rms=-15.5,
    bus_fx={"pad": lambda x: lp(x, 2400), "strmel": lambda x: lp(x, 2600)},
)
