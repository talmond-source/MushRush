"""MushRush - "Cape Canaveral": driving synth arpeggios with a countdown feel.
B minor, 128 BPM, 40 bars.
0-7 ticking clock + arp opening up | 8-15 theme on lead synth, four-on-the-floor
| 16-23 countdown: ten falling brass stabs, riser, snare roll | 24-31 launch: full theme with harmony
| 32-39 orbit: half-time, gentler melody, back to the clock."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Pluck, Bass, Lead, Brass, Glock, Drums, Perc, supersaw_note, riser, reverse_cymbal, lp)
from songlib import Song, expand, place

S = Song("cape_canaveral", "Cape Canaveral", 128, 40, seed=41)
B = 4
PROG = ["Bm", "G", "D", "A", "Bm", "G", "Em", "F#"]
PLAN = PROG * 4 + ["G", "A", "Bm", "Bm", "G", "A", "F#", "F#"]
CH = expand(PLAN)
VOI = {"Bm": [59, 62, 66, 71], "G": [59, 62, 67, 71], "D": [57, 62, 66, 69], "A": [57, 61, 64, 69],
       "Em": [59, 64, 67, 71], "F#": [58, 61, 66, 70]}
ROOT = {"Bm": 35, "G": 31, "D": 38, "A": 33, "Em": 40, "F#": 30}


def sect(bar):
    return "intro" if bar < 8 else "theme" if bar < 16 else "count" if bar < 24 else "launch" if bar < 32 else "orbit"


arp = Pluck(width=0.25)
bass = Bass()
lead = Lead(bright=1.15)
lead2 = Lead(bright=0.8)
brass = Brass(bright=1.2)
glock = Glock()
dr = Drums(seed=7)
pc = Perc()

# ---------------------------------------------------------- arp (16ths), brightness rises like an opening filter
PAT = [0, 1, 2, 3, 2, 3, 1, 2, 0, 1, 2, 3, 4, 3, 2, 1]
for s, d, name, bar in CH:
    sc = sect(bar)
    if sc == "intro":
        v = .3 + .5 * bar / 7
    elif sc == "count":
        v = .5 + .5 * (bar - 16) / 7
    else:
        v = {"theme": .65, "launch": .95, "orbit": .5}[sc]
    tones = [n + 12 for n in VOI[name]] + [VOI[name][1] + 24]
    for i in range(16):
        S.add("arp", arp.note(tones[PAT[i]], round(min(v, 1.0), 1)), s + i * .25, pan=.3 if i % 2 else -.3,
              gain=1.0 if i % 4 == 0 else .75)

# ---------------------------------------------------------- pads and bass
for s, d, name, bar in CH:
    sc = sect(bar)
    g = {"intro": .45, "theme": .6, "count": .9, "launch": .8, "orbit": .7}[sc]
    for n in VOI[name]:
        S.add2("pad", supersaw_note(n, S.sec(d), voices=5, spread=14, a=.4, r=1.0, seed=n + bar), s, gain=g)
    r = ROOT[name]
    if sc == "intro":
        if bar >= 4:
            S.add("bass", bass.note(r + 12, .5, S.sec(3.9)), s)
    elif sc == "count" and bar < 21:
        S.add("bass", bass.note(r + 12, .7, S.sec(3.9)), s)
    elif sc == "orbit":
        for k in range(4):
            S.add("bass", bass.note(r + 12, .6, S.sec(.9)), s + k)
    else:
        for i in range(8):
            S.add("bass", bass.note(r + (12 if i % 2 else 0), .8 if i % 2 == 0 else .65, S.sec(.45)), s + i * .5)

# ---------------------------------------------------------- melodies
THEME = [
    [(0, 1.5, 78), (1.5, 1.5, 74), (3, 1, 71)], [(0, .5, 71), (.5, .5, 74), (1, 1, 79), (2, 2, 78)],
    [(0, 1.5, 81), (1.5, .5, 79), (2, 1, 78), (3, 1, 74)], [(0, 3, 76), (3, .5, 73), (3.5, .5, 76)],
    [(0, 1.5, 78), (1.5, 1.5, 74), (3, 1, 71)], [(0, .5, 71), (.5, .5, 74), (1, 1, 79), (2, 1, 83), (3, 1, 81)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 79)], [(0, 4, 78)],
]
ORBIT = [
    [(0, 1, 71), (1, 1, 74), (2, 2, 79)], [(0, 1, 73), (1, 1, 76), (2, 2, 81)], [(0, 3, 78), (3, 1, 74)], [(0, 4, 71)],
    [(0, 1, 74), (1, 1, 79), (2, 2, 83)], [(0, 1.5, 81), (1.5, .5, 79), (2, 2, 76)], [(0, 2, 78), (2, 2, 82)], [(0, 4, 78)],
]


def chord_at(beat):
    for s, d, name, bar in CH:
        if s <= beat < s + d:
            return name
    return CH[-1][2]


def harm_below(beat, m):
    pcs = {n % 12 for n in VOI[chord_at(beat)]}
    for c in range(m - 3, m - 10, -1):
        if c % 12 in pcs:
            return c


for bar0, v, harm in ((8, .8, False), (24, .95, True)):
    for b, d, m in place(THEME, bar0):
        S.add2("lead", lead.note(m, v, S.sec(d) * .95), b)
        if harm and d >= 1:
            h = harm_below(b, m)
            S.add2("harm", lead2.note(h, .6, S.sec(d) * .92), b, pan=.35)
        if harm:
            S.add("glock", glock.note(m + 12, .4), b, pan=-.3)
for b, d, m in place(ORBIT, 32):
    S.add2("lead", lead2.note(m, .7, S.sec(d) * .95), b, gain=.8)
    S.add("glock", glock.note(m + 12, .35), b, pan=.3)

# countdown: ten falling brass stabs, one every half note
for i, m in enumerate([83, 81, 79, 78, 76, 74, 73, 71, 69, 66]):
    beat = 16 * B + i * 2
    for n in (m, m - 12):
        S.add("brass", brass.note(n, .7 + .03 * i, S.sec(.9)), beat, pan=-.1)

# ---------------------------------------------------------- drums and the clock
D = "drums"


def K(bt, v):
    S.kick(D, dr.kick, bt, v)


def SN(bt, v, clap=True):
    S.add(D, dr.snare[S.rng.integers(4)], bt, gain=v, ms=2)
    if clap:
        S.add(D, dr.clap[S.rng.integers(3)], bt, gain=v * .6, ms=2)


def HH(bt, v):
    S.add(D, dr.hat[S.rng.integers(6)], bt, pan=.3, gain=v, ms=3)


def OH(bt, v):
    S.add(D, dr.ohat[S.rng.integers(2)], bt, pan=-.2, gain=v)


def TK(bt, v):
    S.add(D, pc.tick, bt, pan=.45, gain=v)


for bar in range(40):
    sc = sect(bar)
    o = bar * B
    if sc == "intro":
        S.grid(bar, "X-o-x-o-x-o-x-o-", TK)
        if bar >= 4:
            S.grid(bar, "x...............", K)
        if bar == 7:
            S.grid(bar, "........-.o.x.XX", SN)
    elif sc in ("theme", "launch"):
        if bar % 4 == 0:
            S.add(D, dr.crash, o, gain=.85, pan=-.25)
        S.grid(bar, "X...X...X...X...", K)
        S.grid(bar, "....x.......x...", SN)
        S.grid(bar, "..x...x...x...x.", OH)
        S.grid(bar, "-o-o-o-o-o-o-o-o", HH)
        if bar % 8 == 7:
            S.grid(bar, "........o.o.x.XX", lambda bt, v: SN(bt, v, False))
    elif sc == "count":
        S.grid(bar, "X-o-x-o-X-o-x-o-", TK)
        if bar < 21:
            S.grid(bar, "X...............", K)
        else:
            S.grid(bar, "X...X...X...X...", K)
            pat = {21: "-.-.-.-.o.o.o.o.", 22: "o-o-o-o-x-x-x-x-", 23: "xxxxxxxxXXXXXXXX"}[bar]
            S.grid(bar, pat, lambda bt, v: SN(bt, v * .8, False))
    else:  # orbit
        if bar == 32:
            S.add(D, dr.crash, o, gain=.7, pan=.25)
        if bar < 39:
            S.grid(bar, "X.........x.....", K)
            S.grid(bar, "........x.......", lambda bt, v: SN(bt, v, False))
            S.grid(bar, "x-o-x-o-x-o-x-o-", HH)
        S.grid(bar, "o-o-o-o-o-o-o-o-", TK)
S.add(D, riser(S.sec(12)), 21 * B, gain=1.0)
S.add(D, reverse_cymbal(dr.crash, S.sec(4)), 23 * B, gain=1.0)

S.finish(
    targets={"arp": -21.5, "pad": -24.0, "bass": -18.5, "lead": -17.5, "harm": -24.0, "glock": -27.0, "brass": -18.5, "drums": -16.0},
    sends={"arp": .2, "pad": .35, "lead": .2, "harm": .25, "glock": .4, "brass": .3},
    dsends={"arp": .35, "lead": .15, "glock": .2},
    ir_t60=2.2, wet_gain=0.5, sc_depth=0.35, sc_buses=("pad", "arp", "bass"),
    bus_fx={"pad": lambda x: lp(x, 2800)},
)
