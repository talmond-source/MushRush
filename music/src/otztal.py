"""MushRush - "Otztal": alpine strings, horn, zither and bells; cold and wide open.
E minor, 3/4, 88 BPM, 36 bars.
0-3 intro (wind, drone, bells, zither) | 4-11 alphorn melody | 12-19 flute verse, zither waltz
| 20-27 full strings climax + horn counterline + taiko | 28-35 quiet strings reprise with bells."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Plucked, Brass, Flute, Bell, Glock, Perc, supersaw_note, lp, hp, secs)
from songlib import Song, expand, place

S = Song("otztal", "Ötztal", 88, 36, beats_per_bar=3, seed=21)
B = 3
PLAN = (["Em", "Em", "C", "B"] + ["Em", "C", "G", "D", "Em", "C", "Am", "B"]
        + ["G", "D", "Em", "C", "G", "D", "C", "D"] + ["C", "G", "D", "Em", "C", "G", "Am", "B"]
        + ["Em", "C", "G", "D", "Em", "C", "Am", "B"])
CH = expand(PLAN, 3)
ROOT = {"Em": 40, "C": 36, "G": 43, "D": 38, "Am": 45, "B": 35}
VOI = {"Em": [55, 59, 64, 67], "C": [55, 60, 64, 67], "G": [55, 59, 62, 67], "D": [54, 57, 62, 66],
       "Am": [57, 60, 64, 69], "B": [54, 59, 63, 66]}


def sect(bar):
    return "intro" if bar < 4 else "horn" if bar < 12 else "flute" if bar < 20 else "climax" if bar < 28 else "reprise"


horn = Brass(bright=0.75)
flute = Flute(breath=0.14)
zither = Plucked(t60=2.2, bright=0.75, pick=0.1, excite_lp=8000, maxdur=3.0, damp=0.3, seed=8)
bell = Bell(length=7.0, bright=0.8)
glock = Glock()
pc = Perc()

# ---------------------------------------------------------- strings pad + low strings
for s, d, name, bar in CH:
    sc = sect(bar)
    g = {"intro": .55, "horn": .7, "flute": .6, "climax": 1.0, "reprise": .65}[sc]
    att = 1.4 if sc in ("intro", "reprise") else .8
    for n in VOI[name]:
        S.add2("strings", supersaw_note(n, S.sec(d), voices=5, spread=12, a=att, r=1.6, vib=7, seed=n + bar), s, gain=g)
    S.add2("lowstr", supersaw_note(ROOT[name], S.sec(d), voices=3, spread=6, a=.6, r=1.2, seed=bar), s, gain=g)
    if sc in ("intro", "reprise"):  # open fifth drone colour
        S.add2("lowstr", supersaw_note(ROOT[name] + 7, S.sec(d), voices=2, spread=5, a=1, r=1.5, seed=bar + 50), s, gain=g * .5)

# ---------------------------------------------------------- melodies
HORN = [
    [(0, 1, 59), (1, 2, 64)], [(0, 1.5, 67), (1.5, .5, 66), (2, 1, 64)], [(0, 1, 62), (1, 2, 67)], [(0, 3, 69)],
    [(0, 1, 71), (1, 1, 69), (2, 1, 67)], [(0, 1.5, 72), (1.5, .5, 71), (2, 1, 67)], [(0, 1, 69), (1, 1, 72), (2, 1, 76)],
    [(0, 3, 71)],
]
FLUTE = [
    [(0, 1, 74), (1, 1, 71), (2, 1, 74)], [(0, 2, 78), (2, 1, 76)], [(0, 1, 74), (1, 1, 71), (2, 1, 67)],
    [(0, 2, 76), (2, 1, 72)], [(0, 1, 74), (1, .5, 76), (1.5, .5, 74), (2, 1, 71)], [(0, 1, 69), (1, 1, 74), (2, 1, 78)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76)], [(0, 3, 78)],
]
CLIMAX = [
    [(0, 1, 76), (1, 2, 79)], [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 74)], [(0, 1, 74), (1, 2, 81)], [(0, 3, 79)],
    [(0, 1, 79), (1, 1, 76), (2, 1, 72)], [(0, 1.5, 74), (1.5, .5, 76), (2, 1, 79)], [(0, 1, 81), (1, 1, 79), (2, 1, 76)],
    [(0, 3, 75)],
]
COUNTER = [64, 62, 66, 67, 64, 62, 64, 63]

for b, d, m in place(HORN, 4, 3):
    S.add("horn", horn.note(m, .85, S.sec(d) * .97), b, pan=-0.15)
for b, d, m in place(FLUTE, 12, 3):
    S.add("flute", flute.note(m, .9, S.sec(d) * .95, scoop=.6 if d >= 1 else 0), b, pan=0.1)
for b, d, m in place(CLIMAX, 20, 3):
    S.add2("strmel", supersaw_note(m, S.sec(d) * .98, voices=5, spread=10, a=.12, r=.6, vib=14, seed=m), b, gain=1.0)
    S.add2("strmel", supersaw_note(m - 12, S.sec(d) * .98, voices=3, spread=8, a=.12, r=.6, vib=12, seed=m + 1), b, gain=.6)
for i, m in enumerate(COUNTER):
    S.add("horn", horn.note(m, .7, S.sec(3) * .97), (20 + i) * 3, pan=-0.3)
# reprise: soft strings carry the horn tune an octave up
for b, d, m in place(HORN, 28, 3):
    S.add2("strmel", supersaw_note(m + 12, S.sec(d) * .98, voices=5, spread=10, a=.3, r=.9, vib=12, seed=m + 3), b, gain=.55)

# ---------------------------------------------------------- zither
for s, d, name, bar in CH:
    sc = sect(bar)
    r = ROOT[name] + 12
    tones = [r, r + 7, r + 12, VOI[name][2] + 12 if VOI[name][2] + 12 > r + 12 else VOI[name][2] + 24, r + 12, r + 7]
    if sc == "flute":  # oom-pah-pah
        S.add("zither", zither.note(r, .8, S.sec(1)), s, pan=-0.25, ms=4)
        for k in (1, 2):
            for n in VOI[name][1:]:
                S.add("zither", zither.note(n + 12, .5, S.sec(.8)), s + k, pan=0.3, ms=5)
    elif sc != "horn" or bar >= 8:
        v = {"intro": .6, "horn": .45, "climax": .65, "reprise": .5}[sc]
        for i in range(6):
            S.add("zither", zither.note(tones[i], v * (1 if i == 0 else .8), S.sec(3 - i * .5)), s + i * .5, pan=0.3 if i % 2 else -0.2, ms=4)

# ---------------------------------------------------------- bells and glock
for bar in list(range(0, 4, 2)) + list(range(28, 36, 2)):
    S.add("bells", bell.note(64 if PLAN[bar] in ("Em", "C") else 59, .8), bar * 3, pan=-0.4)
for bar in (4, 20, 24):
    S.add("bells", bell.note(64, .6), bar * 3, pan=-0.4)
for s, d, name, bar in CH:
    if sect(bar) in ("flute", "climax"):
        top = VOI[name][-1] + 24
        S.add("glock", glock.note(top, .5), s + 2, pan=0.4)
        if sect(bar) == "climax":
            S.add("glock", glock.note(VOI[name][-2] + 24, .4), s + 1, pan=-0.4)

# ---------------------------------------------------------- taiko + low drum for the climax
for bar in range(19, 28):
    if bar == 19:
        for i in range(6):
            S.add("perc", pc.taiko, bar * 3 + i * .5, gain=.25 + .35 * i / 6)
        continue
    S.kick("perc", pc.taiko, bar * 3, gain=.9 if bar % 2 == 0 else .6)
    S.add("perc", pc.smalldrum, bar * 3 + 2, gain=.25, pan=.3)

# ---------------------------------------------------------- cold wind (periodic over the loop so the seam is invisible)
L = S.b2s(S.loop_beats)
rng = np.random.default_rng(5)
spec = np.fft.rfft(rng.standard_normal(L))
f = np.fft.rfftfreq(L, 1 / SR)
spec *= np.exp(-((np.log(np.maximum(f, 1)) - np.log(700)) ** 2) / 0.6)
w = np.fft.irfft(spec, L)
t = np.arange(L) / L
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 5 * t) * np.sin(2 * np.pi * 3 * t + 1)
wl = w * gust
wr = np.roll(w, secs(0.3)) * (0.6 + 0.4 * np.sin(2 * np.pi * 4 * t + 2))
wind = np.zeros((2, S.N))
wind[0, :L] = wl
wind[1, :L] = wr
S.extra["wind"] = wind

S.finish(
    targets={"strings": -23.0, "lowstr": -24.0, "strmel": -19.0, "horn": -19.0, "flute": -19.0, "zither": -22.0,
             "bells": -25.0, "glock": -28.0, "perc": -20.0, "wind": -33.0},
    sends={"strings": .4, "lowstr": .2, "strmel": .35, "horn": .3, "flute": .3, "zither": .3, "bells": .45, "glock": .5, "perc": .3},
    dsends={"flute": .15, "glock": .25},
    ir_t60=3.2, wet_gain=0.6, sc_depth=0.0, delay_beats=1.0, master_rms=-15.5,
    bus_fx={"strings": lambda x: lp(x, 3200), "lowstr": lambda x: lp(x, 700), "strmel": lambda x: lp(x, 4200)},
)
