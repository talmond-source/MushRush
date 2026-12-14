"""Boston: a high-stakes city theme in the style of a dramatic champion battle.

F minor, 144 BPM, 36 bars (60 s). Original melody and harmony; only the style is borrowed:
solo piano opening with cascading minor-key runs, then driving strings, brass and urgent drums,
a quiet piano breakdown, a full climax, and a turnaround that drops back to the solo piano.

intro 0-3       solo piano: falling arpeggio cascades, left-hand octaves (Fm Db Bbm C)
A 4-11          strings melody over 16th ostinato, piano runs, drums (Fm Eb/G Ab Db Bbm C/E Fm C)
B 12-19         brass takes the tune, climbing (Db Eb Cm Fm Bbm Eb Ab C)
breakdown 20-23 piano and low strings, taiko pulses (Fm Db Bbm C)
climax 24-31    A again with brass in octaves, harmony and full drums
turn 32-35      Db C Db C hits and rising piano runs back to the top
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Piano, Bass, Lead, Brass, Glock, Drums, Perc, supersaw_note, reverse_cymbal, riser, lp, hp)
from songlib import Song, expand, place

S = Song("boston", "Boston", 144, 36, seed=61)
B = 4
PLAN = (["Fm", "Db", "Bbm", "C"]
        + ["Fm", "Eb/G", "Ab", "Db", "Bbm", "C/E", "Fm", "C"]
        + ["Db", "Eb", "Cm", "Fm", "Bbm", "Eb", "Ab", "C"]
        + ["Fm", "Db", "Bbm", "C"]
        + ["Fm", "Eb/G", "Ab", "Db", "Bbm", "C/E", "Fm", "C"]
        + ["Db", "C", "Db", "C"])
SECT = {0: "intro", 4: "a", 12: "b", 20: "down", 24: "climax", 32: "turn"}

TONES = {"Fm": [5, 8, 0], "Db": [1, 5, 8], "Bbm": [10, 1, 5], "C": [0, 4, 7, 10], "Eb/G": [3, 7, 10], "Ab": [8, 0, 3],
         "C/E": [0, 4, 7, 10], "Eb": [3, 7, 10], "Cm": [0, 3, 7]}
BASS = {"Fm": 29, "Db": 37 - 12, "Bbm": 34, "C": 36, "Eb/G": 31, "Ab": 32, "C/E": 28, "Eb": 27 + 12, "Cm": 36}


def sect(bar):
    return SECT[max(k for k in SECT if k <= bar)]


def chord_tones(name, lo, hi):
    return [n for n in range(lo, hi + 1) if n % 12 in TONES[name]]


MEL_A = [
    [(0, 1.5, 72), (1.5, .5, 77), (2, 1, 80), (3, .5, 79), (3.5, .5, 77)],
    [(0, 2, 79), (2, 1, 75), (3, 1, 70)],
    [(0, 1.5, 72), (1.5, .5, 75), (2, 1, 80), (3, 1, 84)],
    [(0, 2, 80), (2, .5, 77), (2.5, .5, 80), (3, 1, 85)],
    [(0, 1.5, 84), (1.5, .5, 82), (2, 1, 77), (3, 1, 73)],
    [(0, 1, 76), (1, 1, 79), (2, 1, 82), (3, 1, 79)],
    [(0, 1.5, 80), (1.5, .5, 79), (2, 1, 77), (3, 1, 72)],
    [(0, 2, 76), (2, 1, 79), (3, 1, 72)],
]
MEL_B = [
    [(0, 1, 77), (1, 1, 80), (2, 2, 85)],
    [(0, 1, 79), (1, 1, 82), (2, 2, 87)],
    [(0, 1.5, 84), (1.5, .5, 82), (2, 1, 79), (3, 1, 75)],
    [(0, 4, 77)],
    [(0, 1, 77), (1, 1, 82), (2, 2, 85)],
    [(0, 1, 82), (1, 1, 87), (2, 1, 84), (3, 1, 82)],
    [(0, 2, 84), (2, 2, 87)],
    [(0, 2, 88), (2, 1, 84), (3, 1, 79)],
]

piano = Piano(seed=7)
lead = Lead(bright=1.0)
lead2 = Lead(bright=0.8)
brass = Brass(bright=1.25)
bass = Bass()
glock = Glock()
dr = Drums(seed=61)
pc = Perc()
CH = expand(PLAN)


def chord_at(beat):
    for s, d, name, bar in CH:
        if s <= beat < s + d:
            return name
    return CH[-1][2]


# ---------------------------------------------------------- piano
def cascade(bar, name, top, vel=.75, octaves=2):
    """a falling figure in 16ths: each beat is four chord tones going down, and each beat starts one
    chord tone lower than the last (two octaves); accents grouped 3+3+2 against the beat."""
    tones = chord_tones(name, top - 40, top)[::-1]
    step = 1 if octaves == 2 else 0.5
    for i in range(16):
        k, j = i // 4, i % 4
        n = tones[int(k * step) + j]
        acc = 1.0 if i in (0, 3, 6, 8, 11, 14) else .8
        S.add("piano", piano.note(n, vel * acc, S.sec(.4)), bar * B + i * .25, pan=.1 - .2 * i / 16, ms=2)


def rising(bar, name, low, vel=.7):
    tones = chord_tones(name, low, low + 40)
    for i in range(16):
        k, j = i // 4, i % 4
        n = tones[k + j]
        S.add("piano", piano.note(n, vel * (.75 + .25 * i / 16), S.sec(.35)), bar * B + i * .25, pan=-.1 + .2 * i / 16, ms=2)


def lh(bar, name, vel=.7, beats=(0, 2)):
    root = BASS[name] + 12
    for bt in beats:
        S.add("piano", piano.note(root, vel, S.sec(1.8)), bar * B + bt, pan=-.25)
        S.add("piano", piano.note(root - 12, vel * .9, S.sec(1.8)), bar * B + bt, pan=-.3)


for s, d, name, bar in CH:
    sc = sect(bar)
    if sc in ("intro", "down"):
        cascade(bar, name, 96 if bar % 2 == 0 else 92, vel=.7 if sc == "intro" else .78)
        lh(bar, name, .8)
        if bar % 4 == 3:  # the last bar climbs back up instead
            pass
    elif sc == "turn":
        rising(bar, name, 60 if bar % 2 == 0 else 64, vel=.75)
    else:
        # quieter runs under the band, every other bar falling, the others rising
        if bar % 2 == 0:
            cascade(bar, name, 88, vel=.55, octaves=1)
        else:
            rising(bar, name, 65, vel=.5)

# ---------------------------------------------------------- melody
mel = place(MEL_A, 4) + place(MEL_B, 12) + place(MEL_A, 24)
for b, d, m in mel:
    bar = int(b // B)
    sc = sect(bar)
    if sc == "b":
        S.add("brass", brass.note(m - 12, .9, S.sec(d) * .95), b, pan=-.1)
        S.add2("lead", lead2.note(m, .6, S.sec(d) * .92), b, gain=.55)
    else:
        S.add2("lead", lead.note(m, .85, S.sec(d) * .92), b)
        S.add2("strings", supersaw_note(m - 12, S.sec(d), voices=5, spread=10, a=.04, r=.3, vib=7, seed=m), b, gain=.45)
    if sc == "climax":
        S.add("brass", brass.note(m - 12, .9, S.sec(d) * .95), b, pan=-.15)
        if d >= 1:
            pcs = TONES[chord_at(b)]
            h = next((c for c in range(m - 3, m - 10, -1) if c % 12 in pcs), None)
            if h:
                S.add2("harm", lead2.note(h, .6, S.sec(d) * .9), b, pan=.35)
        S.add("glock", glock.note(m + 12, .4), b, pan=.3)

# ---------------------------------------------------------- strings, bass, brass stabs
for s, d, name, bar in CH:
    sc = sect(bar)
    voi = chord_tones(name, 53, 67)[:4]
    if sc in ("a", "b", "climax"):
        g = 1.0 if sc == "climax" else .75
        for n in voi:
            S.add2("strings", supersaw_note(n, S.sec(d), voices=5, spread=13, a=.2, r=.5, vib=6, seed=n + bar), s, gain=.55 * g)
        root = BASS[name]
        for i in range(16):  # urgent 16th ostinato on the low strings
            n = root + 12 + (7 if i % 4 == 2 else 0)
            S.add2("strings", supersaw_note(n, S.sec(.2), voices=3, spread=8, a=.005, r=.06, seed=i), s + i * .25,
                   gain=(.6 if i % 4 == 0 else .4) * g)
        for i in range(8):
            S.add("bass", bass.note(root + (12 if i % 2 else 0), .85 if i % 2 == 0 else .6, S.sec(.45)), s + i * .5)
        if sc != "b":
            for off in (0, 2.5):
                for n in voi[1:]:
                    S.add("stabs", brass.note(n, .8, S.sec(.4)), s + off, pan=.2)
    elif sc in ("intro", "down"):
        for n in chord_tones(name, 41, 55)[:3]:
            S.add2("strings", supersaw_note(n, S.sec(d), voices=4, spread=9, a=1.0 if sc == "intro" else .5, r=1.0, seed=n),
                   s, gain=.35 if sc == "intro" else .5)
        S.add("bass", bass.note(BASS[name], .5, S.sec(3.8)), s)
    else:  # turn: hits on 1 and the "and" of 2, building
        for off in (0, 1.5, 3):
            for n in voi:
                S.add("stabs", brass.note(n, .9, S.sec(.35)), s + off, pan=.2)
            S.add("bass", bass.note(BASS[name], .9, S.sec(.4)), s + off)
        for n in voi:
            S.add2("strings", supersaw_note(n + 12, S.sec(d), voices=5, spread=13, a=1.5, r=.4, seed=n), s, gain=.6)
        for i in range(16):  # the ostinato keeps driving under the hits, getting louder
            S.add2("strings", supersaw_note(BASS[name] + 12, S.sec(.2), voices=3, spread=8, a=.005, r=.06, seed=i), s + i * .25,
                   gain=(.55 + .35 * (bar - 32) / 3) * (1 if i % 4 == 0 else .7))

# ---------------------------------------------------------- drums
D = "drums"


def K(bt, v):
    S.kick(D, dr.kick, bt, v)


def SN(bt, v):
    S.add(D, dr.snare[S.rng.integers(4)], bt, gain=v, ms=2)
    if v > .7:
        S.add(D, dr.clap[S.rng.integers(3)], bt, gain=v * .45, ms=2)


def HH(bt, v):
    S.add(D, dr.hat[S.rng.integers(6)], bt, pan=.3, gain=v, ms=3)


def TAIKO(bt, v):
    S.add(D, pc.taiko, bt, gain=v * .8)


def fill(bar):
    for i, k in enumerate(["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"]):
        S.add(D, dr.toms[k], bar * B + 2 + i * .25, gain=.5 + .4 * i / 8, pan={"hi": .3, "mid": 0, "lo": -.3}[k])


for bar in range(36):
    sc = sect(bar)
    o = bar * B
    if sc == "intro":
        if bar == 3:
            S.add(D, riser(S.sec(4)), o, gain=.7)
            S.add(D, reverse_cymbal(dr.crash, S.sec(2)), o + 2, gain=.8)
        continue
    if sc == "down":
        S.grid(bar, "X.......X.......", TAIKO)
        if bar == 23:
            S.grid(bar, "........x.x.xxXX", SN)
            S.add(D, reverse_cymbal(dr.crash, S.sec(2)), o + 2, gain=.8)
        continue
    if sc == "turn":
        S.grid(bar, "X.....X.....X...", K)
        S.grid(bar, "X.....X.....X...", TAIKO)
        S.grid(bar, "x-x-x-x-x-x-x-x-", HH)
        if bar in (32, 34):
            S.add(D, dr.crash, o, gain=.9)
        if bar == 35:
            S.grid(bar, "....x.x.xxxxXXXX", SN)
        continue
    if bar % 4 == 0:
        S.add(D, dr.crash, o, gain=.85, pan=-.25 if bar % 8 else .25)
    S.grid(bar, "X..x..X.X..x....", K)
    S.grid(bar, "....X.......X...", SN)
    S.grid(bar, "x-o-x-o-x-o-x-o-", HH)
    if sc == "climax":
        S.grid(bar, "X.......X.......", TAIKO)
    if (bar + 1) in SECT:
        fill(bar)
# bar 0 is solo piano: the turnaround ends on a reverse swell rather than a crash
S.add(D, reverse_cymbal(dr.crash, S.sec(1.5)), 35 * B + 2.5, gain=.7)

S.finish(
    targets={"piano": -18.5, "lead": -18.0, "harm": -24.0, "glock": -28.0, "brass": -20.0, "stabs": -22.0,
             "strings": -21.0, "bass": -19.0, "drums": -16.0},
    sends={"piano": .3, "lead": .2, "harm": .2, "glock": .35, "brass": .25, "stabs": .2, "strings": .3},
    dsends={"lead": .1},
    ir_t60=2.2, wet_gain=0.5, sc_depth=0.2, sc_buses=("strings", "bass"), delay_beats=0.75,
    bus_fx={"strings": lambda x: lp(x, 4200), "piano": lambda x: x + 0.15 * hp(x, 3000)},
    master_rms=-14.0, glue=(-14, 1.6),
)
