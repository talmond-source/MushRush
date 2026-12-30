"""MushRush - "Paris": a cafe musette waltz that turns eerie in the catacombs below.
A minor, 3/4, 150 BPM, 48 bars.
0-3 intro (accordion, guitar pompe) | 4-19 cafe tune on a musette accordion | 20-27 a brighter C major strain
| 28-43 underground: the same tune at half speed, a low dry accordion over drones, dripping water and a faint choir
| 44-47 the accordion climbs back up the stairs into the cafe."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Bell, Glock, Perc, supersaw_note, drone, lp, hp, secs)
from synth_ext import make_guitar, make_upright, Accordion, Hand, choir
from songlib import Song, expand, place

S = Song("paris", "Paris", 150, 48, beats_per_bar=3, tail=8.0, seed=121)
B = 3
CAFE_A = ["Am", "Am", "E7", "E7", "E7", "E7", "Am", "Am", "Dm", "Dm", "Am", "Am", "F", "E7", "Am", "Am"]
UNDER = [c for c in CAFE_A[:8] for _ in range(2)]
PLAN = (["Am", "Dm", "E7", "E7"] + CAFE_A + ["C", "C", "G7", "G7", "G7", "G7", "C", "E7"] + UNDER
        + ["F", "Dm", "E7", "E7"])
CH = expand(PLAN, 3)
VOI = {"Am": [57, 60, 64], "Dm": [57, 62, 65], "E7": [56, 62, 64], "F": [57, 60, 65], "C": [55, 60, 64], "G7": [55, 59, 65]}
BASS = {"Am": (45, 40), "Dm": (38, 45), "E7": (40, 47), "F": (41, 36), "C": (36, 43), "G7": (43, 38)}


def sect(bar):
    return ("intro" if bar < 4 else "cafe" if bar < 20 else "cafe_b" if bar < 28 else "under" if bar < 44 else "climb")


MEL_A = [
    [(0, .5, 76), (.5, .5, 75), (1, 1, 76), (2, 1, 72)], [(0, .5, 69), (.5, .5, 71), (1, 1, 72), (2, 1, 76)],
    [(0, 2, 80), (2, .5, 79), (2.5, .5, 80)], [(0, 1, 83), (1, 1, 80), (2, 1, 76)],
    [(0, .5, 74), (.5, .5, 73), (1, 1, 74), (2, 1, 71)], [(0, .5, 68), (.5, .5, 69), (1, 1, 71), (2, 1, 74)],
    [(0, 2, 76), (2, 1, 72)], [(0, 3, 69)],
    [(0, .5, 74), (.5, .5, 73), (1, 1, 74), (2, 1, 77)], [(0, 1, 81), (1, 1, 77), (2, 1, 74)],
    [(0, .5, 76), (.5, .5, 75), (1, 1, 76), (2, 1, 72)], [(0, 1, 69), (1, 1, 72), (2, 1, 76)],
    [(0, 2, 77), (2, 1, 76)], [(0, 1, 74), (1, 1, 71), (2, 1, 68)], [(0, 1, 69), (1, 1, 72), (2, 1, 76)], [(0, 3, 81)],
]
MEL_B = [
    [(0, 2, 79), (2, 1, 76)], [(0, 1, 72), (1, 1, 76), (2, 1, 79)], [(0, 2, 77), (2, 1, 74)], [(0, 1, 71), (1, 1, 74), (2, 1, 77)],
    [(0, 1.5, 79), (1.5, .5, 77), (2, 1, 74)], [(0, 1, 71), (1, 1, 67), (2, 1, 71)], [(0, 2, 72), (2, 1, 76)],
    [(0, 1, 80), (1, 1, 76), (2, 1, 74)],
]
INTRO = [[(0, 3, 76)], [(0, 3, 77)], [(0, 3, 76)], [(0, 1, 68), (1, 1, 71), (2, 1, 75)]]
CLIMB = [
    [(0, .5, 65), (.5, .5, 67), (1, .5, 69), (1.5, .5, 70), (2, .5, 72), (2.5, .5, 74)],
    [(0, .5, 77), (.5, .5, 76), (1, .5, 74), (1.5, .5, 72), (2, .5, 74), (2.5, .5, 77)],
    [(0, .5, 80), (.5, .5, 81), (1, .5, 80), (1.5, .5, 79), (2, .5, 80), (2.5, .5, 83)],
    [(0, 1, 80), (1, 1, 71), (2, 1, 75)],
]
# underground: cafe tune at half speed, an octave down
UNDER_MEL = [(28 * B + b * 2, d * 2, m - 12) for b, d, m in place(MEL_A[:8], 0, 3)]

acc = Accordion(wet=True, bright=1.0)        # bright musette for the cafe
acc_dry = Accordion(wet=False, bright=0.55, low_reed=0.2)  # lonely, darker reed below ground
gtr = make_guitar(seed=22)
upr = make_upright(seed=23)
bell = Bell(length=9.0, bright=0.6)
glock = Glock()
hd = Hand(seed=24)
pc = Perc()

for mel, bar0, vel in ((INTRO, 0, .55), (MEL_A, 4, .85), (MEL_B, 20, .85), (CLIMB, 44, .7)):
    for b, d, m in place(mel, bar0, 3):
        S.add2("acc", acc.note(m, vel, S.sec(d) * .93), b, pan=-.05)
for b, d, m in UNDER_MEL:
    S.add2("accu", acc_dry.note(m, .7, S.sec(d) * .95), b, pan=.1)
# a music-box echo of the tune, far away, under ground
for i, (b, d, m) in enumerate(UNDER_MEL):
    if i % 3 == 0:
        S.add("glock", glock.note(m + 24, .22), b + 1.5, pan=.6 if i % 2 else -.6)

# ---------------------------------------------------------- cafe rhythm section: bass on 1, guitar pompe on 2 and 3
for s, d, name, bar in CH:
    sc = sect(bar)
    r, f5 = BASS[name]
    if sc == "under":
        if bar % 2 == 0:
            S.add("bass", upr.note(r - 12 if r > 40 else r, .7, S.sec(5)), s)
        continue
    S.add("bass", upr.note(r if bar % 2 == 0 else f5, .9, S.sec(.9)), s, ms=3)
    for k in (1, 2):
        for i, n in enumerate(VOI[name]):
            S.add("gtr", gtr.note(n, .55 if k == 1 else .45, S.sec(.3)), s + k + i * .01, pan=.3)
    if sc in ("cafe", "cafe_b"):
        S.add("brush", pc.brush[S.rng.integers(4)], s, gain=.6, pan=-.3, ms=4)
        for k in (1, 2):
            S.add("brush", pc.brush[S.rng.integers(4)], s + k, gain=.9, pan=-.3, ms=4)
    if sc == "climb":
        for k in range(6):
            S.add("brush", pc.brush[S.rng.integers(4)], s + k * .5, gain=.3 + .1 * k + .15 * (bar - 44), pan=-.3)
# bright cafe strings in the C major strain
for s, d, name, bar in CH:
    if sect(bar) == "cafe_b":
        for n in VOI[name]:
            S.add2("pad", supersaw_note(n + 12, S.sec(d), voices=4, spread=10, a=.6, r=1.0, vib=6, seed=n + bar), s, gain=.5)

# ---------------------------------------------------------- the catacombs
U0 = 28 * B
for k in range(4):
    S.add2("drone", drone(33, S.sec(12), seed=40 + k, cutoff=300, a=3, r=4), U0 + k * 12, gain=.9)
    S.add2("drone", drone(46 if k % 2 else 40, S.sec(12), seed=50 + k, cutoff=260, a=4, r=4), U0 + k * 12 + 3, gain=.35)
for s, d, name, bar in CH:
    if sect(bar) == "under" and bar % 2 == 0:
        for n in VOI[name]:
            S.add2("choir", choir(n + 12, S.sec(6), a=2.0, r=2.5, seed=n + bar, vowel=(450, 800)), s, gain=.5)
for bar in (28, 32, 36, 40):
    S.add("bells", bell.note(45, .7), bar * B, pan=-.3)
rng = np.random.default_rng(7)
for i in range(30):  # water drips, irregular
    bt = U0 + rng.uniform(0, 16 * B - 1)
    S.add("drips", hd.drips[rng.integers(5)], bt, pan=rng.uniform(-.8, .8), gain=rng.uniform(.4, 1))
for bar in range(28, 44, 2):  # a slow heartbeat on a frame drum
    S.add("drips", hd.frame, bar * B, gain=.5)
    S.add("drips", hd.frame, bar * B + .6, gain=.3)

S.finish(
    targets={"acc": -18.0, "accu": -19.5, "gtr": -24.0, "bass": -21.5, "brush": -27.5, "pad": -28.0, "drone": -25.0,
             "choir": -29.0, "bells": -25.0, "glock": -31.0, "drips": -26.0},
    sends={"acc": .2, "accu": .5, "gtr": .12, "pad": .35, "drone": .2, "choir": .5, "bells": .5, "glock": .7, "drips": .7},
    dsends={"accu": .12, "glock": .35, "drips": .2},
    ir_t60=3.4, wet_gain=0.55, sc_depth=0.0, delay_beats=1.5, delay_fb=0.45, master_rms=-15.5,
    bus_fx={"pad": lambda x: lp(x, 3000), "accu": lambda x: lp(x, 2500)},
)
