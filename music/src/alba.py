"""MushRush - "Alba": a warm Italian folk waltz (Piedmont, truffle country).
G major, 3/4, 138 BPM, 48 bars.
0-3 intro (accordion and guitar oom-pah-pah) | 4-19 mandolin tremolo melody | 20-35 accordion melody in E minor,
mandolin answering | 36-43 the mandolin tune again with accordion harmony and glockenspiel | 44-47 tag."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Glock, Perc, supersaw_note, lp)
from synth_ext import make_mandolin, make_guitar, make_upright, Accordion, tremolo
from songlib import Song, expand, place

S = Song("alba", "Alba", 138, 48, beats_per_bar=3, seed=111)
B = 3
PLAN = (["G", "C", "D7", "D7"]
        + ["G", "G", "D7", "D7", "D7", "D7", "G", "G", "G7", "G7", "C", "C", "G", "D7", "G", "G"]
        + ["Em", "Em", "Am", "Am", "D7", "D7", "G", "G", "C", "C", "G", "Em", "Am", "D7", "G", "G"]
        + ["G", "G", "D7", "D7", "D7", "D7", "G", "G"] + ["C", "D7", "G", "D7"])
CH = expand(PLAN, 3)
VOI = {"G": [59, 62, 67], "D7": [57, 60, 66], "G7": [59, 65, 67], "C": [60, 64, 67], "Em": [59, 64, 67], "Am": [57, 60, 64]}
BASS = {"G": (43, 38), "D7": (38, 45), "G7": (43, 38), "C": (36, 43), "Em": (40, 47), "Am": (45, 40)}
SCALE = [n for n in range(40, 100) if n % 12 in (7, 9, 11, 0, 2, 4, 6)]


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 20 else "b" if bar < 36 else "a2" if bar < 44 else "tag"


MEL_A = [
    [(0, 2, 74), (2, .5, 76), (2.5, .5, 74)], [(0, 1, 71), (1, 1, 74), (2, 1, 79)], [(0, 2, 78), (2, 1, 76)], [(0, 3, 72)],
    [(0, 2, 72), (2, .5, 74), (2.5, .5, 72)], [(0, 1, 69), (1, 1, 72), (2, 1, 78)], [(0, 2, 79), (2, 1, 78)], [(0, 3, 74)],
    [(0, 2, 77), (2, 1, 76)], [(0, 1, 74), (1, 1, 71), (2, 1, 74)], [(0, 2, 76), (2, 1, 72)], [(0, 1, 69), (1, 1, 72), (2, 1, 76)],
    [(0, 2, 74), (2, 1, 79)], [(0, 1.5, 78), (1.5, .5, 76), (2, 1, 72)], [(0, 1, 71), (1, 1, 74), (2, 1, 67)], [(0, 3, 67)],
]
MEL_B = [
    [(0, 2, 71), (2, 1, 74)], [(0, 1, 76), (1, 1, 74), (2, 1, 71)], [(0, 2, 72), (2, 1, 76)], [(0, 3, 81)],
    [(0, 1, 78), (1, 1, 76), (2, 1, 74)], [(0, 1, 72), (1, 1, 74), (2, 1, 78)], [(0, 2, 79), (2, 1, 74)], [(0, 3, 71)],
    [(0, 2, 76), (2, 1, 79)], [(0, 1, 84), (1, 1, 79), (2, 1, 76)], [(0, 2, 74), (2, 1, 71)], [(0, 1, 79), (1, 1, 78), (2, 1, 76)],
    [(0, 2, 72), (2, 1, 76)], [(0, 1, 78), (1, 1, 74), (2, 1, 72)], [(0, 3, 71)], [(0, 1, 67), (1, 1, 71), (2, 1, 74)],
]
TAG = [[(0, 2, 76), (2, 1, 72)], [(0, 1, 74), (1, 1, 72), (2, 1, 69)], [(0, 3, 71)], [(0, 1, 66), (1, 1, 69), (2, 1, 72)]]

mand = make_mandolin(seed=11)
acc = Accordion(wet=False, bright=0.9)
acc_lh = Accordion(wet=False, bright=0.6, low_reed=0.5)
gtr = make_guitar(seed=12)
upr = make_upright(seed=13)
glock = Glock()
pc = Perc()


def chord_at(beat):
    for s, d, name, bar in CH:
        if s <= beat < s + d:
            return name
    return CH[-1][2]


def mand_line(events, vel=.85, pan=.15, bus="mand"):
    for b, d, m in events:
        if d >= 1:
            for off, w in tremolo(mand, m, vel * .75, d * .95, S.spb, rate=1 / 6, accent=1.2):
                S.add(bus, w, b + off, pan=pan, ms=2)
        else:
            S.add(bus, mand.note(m, vel, S.sec(d)), b, pan=pan, ms=3)


def third_below(m, beat):
    pcs = {n % 12 for n in VOI[chord_at(beat)]}
    cands = [n for n in SCALE if m - 5 <= n <= m - 3]
    good = [n for n in cands if n % 12 in pcs]
    return (good or cands or [m - 4])[-1]


mand_line(place(MEL_A, 4, 3))
mand_line(place(MEL_A[:8], 36, 3), vel=.9)
for b, d, m in place(MEL_B, 20, 3):
    S.add2("acc", acc.note(m, .8, S.sec(d) * .95), b, pan=-.1)
for b, d, m in place(MEL_A[:8], 36, 3):
    h = third_below(m, b)
    S.add2("acc", acc.note(h, .6, S.sec(d) * .95), b, pan=-.25)
for b, d, m in place(TAG, 44, 3):
    S.add2("acc", acc.note(m, .75, S.sec(d) * .95), b, pan=-.1)
    mand_line([(b, d, m + 12 if m < 72 else m)], vel=.55, pan=.3)
# mandolin answers the accordion in B: little arpeggio turns on beats 2-3 of every other bar
for s, d, name, bar in CH:
    if sect(bar) == "b" and bar % 2 == 1:
        v = VOI[name]
        for k, n in enumerate([v[0] + 12, v[1] + 12, v[2] + 12, v[1] + 12]):
            S.add("mand", mand.note(n, .45, S.sec(.5)), s + 1 + k * .5, pan=.35, ms=3)
# intro: accordion states the opening phrase softly
for b, d, m in place([[(0, 2, 71), (2, 1, 74)], [(0, 2, 76), (2, 1, 72)], [(0, 1, 74), (1, 1, 72), (2, 1, 69)],
                      [(0, 1, 66), (1, 1, 69), (2, 1, 72)]], 0, 3):
    S.add2("acc", acc.note(m, .6, S.sec(d) * .95), b, pan=-.1)

# ---------------------------------------------------------- oom-pah-pah: upright bass, guitar, accordion left hand
for s, d, name, bar in CH:
    sc = sect(bar)
    r, f5 = BASS[name]
    S.add("bass", upr.note(r if bar % 2 == 0 else f5, .9, S.sec(1)), s, ms=3)
    for k in (1, 2):
        for i, n in enumerate(VOI[name]):
            S.add("gtr", gtr.note(n - 12 if n > 64 else n, .5 if k == 1 else .42, S.sec(.4)), s + k + i * .012, pan=.3)
        if sc != "intro" or bar >= 2:
            S.add2("acclh", acc_lh.note(VOI[name][0] - 12, .5, S.sec(.32)), s + k, pan=-.3)
            for n in VOI[name][1:]:
                S.add2("acclh", acc_lh.note(n - 12, .4, S.sec(.32)), s + k, pan=-.3)
    if bar in (3, 19, 35, 47):  # little bass walk into the next section
        nxt = BASS[PLAN[(bar + 1) % 48]][0]
        S.add("bass", upr.note(nxt - 2 if (nxt - 2) % 12 in {n % 12 for n in SCALE} else nxt - 1, .7, S.sec(.5)), s + 2, ms=3)

# ---------------------------------------------------------- warm strings in B and A'
for s, d, name, bar in CH:
    if sect(bar) in ("b", "a2"):
        for n in VOI[name]:
            S.add2("pad", supersaw_note(n, S.sec(d), voices=4, spread=10, a=.8, r=1.2, vib=6, seed=n + bar), s,
                   gain=.5 if sect(bar) == "b" else .7)

# ---------------------------------------------------------- glockenspiel sparkle in A' and light percussion
for s, d, name, bar in CH:
    if sect(bar) == "a2":
        S.add("glock", glock.note(VOI[name][-1] + 24, .4), s, pan=.4)
for bar in range(48):
    sc = sect(bar)
    o = bar * B
    if sc == "intro" and bar < 2:
        continue
    S.add("perc", pc.brush[S.rng.integers(4)], o, gain=.6, pan=-.3, ms=4)
    for k in (1, 2):
        S.add("perc", pc.brush[S.rng.integers(4)], o + k, gain=.85, pan=-.3, ms=4)
    if sc in ("b", "a2"):
        S.add("perc", pc.tamb[S.rng.integers(4)], o + 1, gain=.45, pan=.4, ms=4)
        S.add("perc", pc.tamb[S.rng.integers(4)], o + 2, gain=.35, pan=.4, ms=4)

S.finish(
    targets={"mand": -18.5, "acc": -19.0, "acclh": -26.0, "gtr": -24.5, "bass": -19.0, "pad": -27.0, "glock": -28.0, "perc": -28.5},
    sends={"mand": .25, "acc": .25, "acclh": .15, "gtr": .15, "pad": .4, "glock": .45, "perc": .15},
    dsends={"mand": .06},
    ir_t60=2.2, wet_gain=0.45, sc_depth=0.0, delay_beats=1.0, master_rms=-15.5,
    bus_fx={"pad": lambda x: lp(x, 2600), "mand": lambda x: lp(x, 7000), "gtr": lambda x: lp(x, 5000),
            "perc": lambda x: lp(x, 8000)},
    air=0.15,
)
