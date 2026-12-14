"""MushRush - "Cypress Landing": banjo swamp rock. E, 104 BPM, 32 bars.
0-3 riff intro | 4-11 riff full band + banjo rolls | 12-23 12-bar blues, banjo lead + slide answers
| 24-31 banjo breakdown, turnaround (A7, B7) back into the riff."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Plucked, banjo_body, guitar_body, Zither, Bass, Drums, Perc, mtof, env_adsr, lp, hp, bp, secs)
from songlib import Song, expand

S = Song("cypress_landing", "Cypress Landing", 104, 32, seed=11)
B = S.bpb

PLAN = ["E"] * 12 + ["E7"] * 4 + ["A7"] * 2 + ["E7"] * 2 + ["B7", "A7", "E7", "B7"] + ["E7"] * 4 + ["A7"] * 2 + ["B7"] * 2
CH = expand(PLAN)
ROOT = {"E": 40, "E7": 40, "A7": 45, "B7": 47}
TONES = {"E": [0, 4, 7, 12], "E7": [0, 4, 7, 10], "A7": [0, 4, 7, 10], "B7": [0, 4, 7, 10]}

banjo = Plucked(t60=0.9, bright=0.82, pick=0.12, excite_lp=9000, body=banjo_body, maxdur=2.0, damp=0.05, seed=3)
gtr = Plucked(t60=3.0, bright=0.6, pick=0.15, excite_lp=7000, maxdur=3.0, damp=0.04, seed=5)
slide = Zither()
bass = Bass()
dr = Drums(seed=4)
pc = Perc()

# ---------------------------------------------------------- guitar riff (2 bars) and bass doubling
RIFF = [
    [(0, .5, 40), (.5, .5, 40), (1, .5, 43), (1.5, .5, 45), (2, .5, 40), (2.5, .5, 40), (3, .5, 47), (3.5, .5, 45)],
    [(0, .5, 40), (.5, .5, 40), (1, .5, 43), (1.5, .5, 45), (2, .75, 46), (2.75, .25, 45), (3, .5, 43), (3.5, .5, 40)],
]
for bar in range(12):
    for b, d, m in RIFF[bar % 2]:
        beat = bar * B + b
        v = .9 if b in (0, 2) else .7
        S.add("gtr", gtr.note(m + 12, v, S.sec(d) * .9), beat, pan=-0.35, ms=4)
        if b in (0, 2) and m == 40:  # power-chord fifth on the strong E's
            S.add("gtr", gtr.note(m + 19, v * .8, S.sec(d) * .9), beat, pan=-0.35, ms=4)
        if bar >= 4:
            S.add("bass", bass.note(m, .8 if b in (0, 2) else .6, S.sec(d) * .9), beat)
    if bar >= 8:  # second guitar doubles an octave up, panned right
        for b, d, m in RIFF[bar % 2]:
            S.add("gtr", gtr.note(m + 24, .55, S.sec(d) * .9), bar * B + b, pan=0.45, ms=6)

# ---------------------------------------------------------- blues + breakdown: boogie comp, walking bass, organ
for s, d, name, bar in CH:
    if bar < 12:
        continue
    r = ROOT[name]
    if bar < 24 or bar >= 28:
        for i in range(8):
            sixth = (i // 2) % 2 == 1
            beat = s + i * .5
            for n in (r + 12, r + 12 + (9 if sixth else 7)):
                S.add("gtr", gtr.note(n, .75 if i % 2 == 0 else .6, S.sec(.45)), beat, pan=-0.35, ms=4)
        walk = [0, 4, 7, 9, 10, 9, 7, 4]
        for i, iv in enumerate(walk):
            S.add("bass", bass.note(r + iv, .8 if i % 2 == 0 else .62, S.sec(.45)), s + i * .5)
    else:  # breakdown: bass holds, guitar rests
        S.add("bass", bass.note(r, .6, S.sec(3.8)), s)


def organ(m, dur, vel=.5):
    env = env_adsr(dur, 0.02, 1.0, 1.0, 0.15)
    L = len(env)
    t = np.arange(L) / SR
    f = float(mtof(m))
    x = np.zeros(L)
    for h, a in [(.5, .5), (1, 1), (1.5, .4), (2, .6), (3, .25), (4, .2)]:
        x += a * np.sin(2 * np.pi * f * h * t + h)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 6.2 * t)
    return x * env * trem * vel * .3


for s, d, name, bar in CH:
    if bar >= 12:
        r = ROOT[name] + 24
        for iv in TONES[name][1:]:
            S.add("organ", organ(r + iv - (12 if iv > 7 else 0), S.sec(d)), s, pan=0.3)

# ---------------------------------------------------------- banjo rolls
ROLL = [0, 1, 2, 0, 1, 2, 0, 2, 0, 1, 2, 0, 1, 2, 3, 2]


def roll_bar(bar, name, vel=.55):
    r = ROOT[name] % 12 + 64  # roll voicing around E4..E5
    if r > 70:
        r -= 12
    tones = [r + TONES[name][1], r + TONES[name][2], r + 12, r + TONES[name][3] if TONES[name][3] != 12 else r + 16]
    for i in range(16):
        beat = bar * B + i * .25
        v = vel * (1.0 if i % 4 == 0 else .75)
        S.add("banjo", banjo.note(tones[ROLL[i]], v, S.sec(.5)), beat, pan=0.4 if i % 2 else 0.25, ms=3)


for bar in range(8, 12):
    roll_bar(bar, "E", .45)
for s, d, name, bar in CH:
    if 24 <= bar < 32:
        roll_bar(bar, name, .7 if bar < 28 else .5)

# ---------------------------------------------------------- banjo lead (12-bar blues) + slide answers
LEAD = {
    12: [(0, .5, 71), (.5, .5, 73), (1, 1, 76), (2, .5, 74), (2.5, .5, 73), (3, 1, 71)],
    13: [(0, .5, 68), (.5, .5, 71), (1, .5, 73), (1.5, 1.5, 71)],
    14: [(0, 1, 76), (1, .5, 79), (1.5, .5, 76), (2, 1, 74), (3, 1, 71)],
    15: [(0, 2, 73), (2, .5, 71), (2.5, .5, 68)],
    16: [(0, .5, 69), (.5, .5, 73), (1, 1, 76), (2, .5, 79), (2.5, .5, 76), (3, 1, 73)],
    17: [(0, 1, 79), (1, .5, 76), (1.5, .5, 73), (2, 1, 69)],
    18: [(0, .5, 71), (.5, .5, 73), (1, 1, 76), (2, 1, 74), (3, 1, 71)],
    19: [(0, 1, 68), (1, 1, 71), (2, 1, 64)],
    20: [(0, 1, 75), (1, .5, 78), (1.5, .5, 75), (2, 1, 71), (3, 1, 69)],
    21: [(0, 1, 73), (1, .5, 76), (1.5, .5, 73), (2, 1, 69)],
    22: [(0, 1, 68), (1, 1, 71), (2, 1, 74), (3, 1, 76)],
    23: [(0, 2, 75), (2, 1, 74), (3, 1, 71)],
}
for bar, notes in LEAD.items():
    for b, d, m in notes:
        beat = bar * B + b
        S.add("banjo", banjo.note(m, .95, S.sec(d)), beat, pan=0.05, ms=3)
        if d >= 1:  # banjo tremolo-ish repeat to sustain long notes
            for k in range(1, int(d * 2)):
                S.add("banjo", banjo.note(m, .45, S.sec(.5)), beat + k * .5, pan=0.05, ms=3)

SLIDE = [(13, 3, .5, 74, 2), (13, 3.5, .5, 71, 0), (15, 3, 1, 74, 2), (17, 2.5, .5, 72, 1), (17, 3, 1, 69, 0),
         (19, 2.5, .5, 67, 1), (19, 3, 1, 64, 0), (21, 3, 1, 69, 2), (23, 3, 1, 70, 1)]
for bar, b, d, m, bend in SLIDE:
    S.add("slide", slide.note(m - 12, .9, S.sec(d) + .2, bend=bend, bend_at=0.04, vib=25), bar * B + b, pan=-0.15, ms=4)

# ---------------------------------------------------------- drums
D = "drums"


def K(beat, v):
    S.kick(D, dr.kick, beat, v)


def SN(beat, v):
    S.add(D, dr.snare[S.rng.integers(4)], beat, gain=v, ms=3)


def HH(beat, v):
    S.add(D, dr.hat[S.rng.integers(6)], beat, pan=0.3, gain=v, ms=4)


def TB(beat, v):
    S.add(D, pc.tamb[S.rng.integers(4)], beat, pan=-0.4, gain=v, ms=5)


for bar in range(32):
    if bar < 4:
        S.grid(bar, "X.......X.......", K)
        S.grid(bar, "....x.......x...", TB)
        if bar == 3:
            S.grid(bar, "........-.o.x.X.", SN)
        continue
    if 24 <= bar < 28:  # stop-time under the banjo
        S.grid(bar, "X.......x.......", K)
        S.grid(bar, "X...............", lambda bt, v: S.add(D, dr.crash, bt, gain=.35, pan=-.3))
        S.grid(bar, "....-.......-...", SN)
        S.grid(bar, "x...x...x...x...", HH)
        continue
    S.grid(bar, "X.....x.X.......", K)
    S.grid(bar, "....X.......X...", SN)
    S.grid(bar, "x.o.x.o.x.o.x.o.", HH)
    S.grid(bar, "..o...o...o...o.", TB)
    if bar in (4, 12, 28):
        S.add(D, dr.crash, bar * B, gain=.8, pan=-.25)
    if bar in (11, 23, 31):
        S.grid(bar, "........o.x.X.XX", SN)

S.finish(
    targets={"gtr": -19.5, "bass": -19.0, "banjo": -19.0, "slide": -22.0, "organ": -27.0, "drums": -16.5},
    sends={"banjo": .2, "slide": .3, "organ": .25, "gtr": .1},
    dsends={"slide": .2},
    ir_t60=1.8, wet_gain=0.5, sc_depth=0.0,
    bus_fx={
        "gtr": lambda x: hp(lp(np.tanh(5 * x / (np.max(np.abs(x)) + 1e-9)), 3800), 90),
        "slide": lambda x: lp(np.tanh(3 * x / (np.max(np.abs(x)) + 1e-9)), 4500),
    },
)
