"""MushRush battle music (argument: wild | trainer | gym | final).

wild    A minor, 150 BPM: light, driving synth battle.
trainer C minor, 156 BPM: heroic, brass-led.
gym     E minor, 164 BPM: intense; taiko, drive bass, orchestral stabs, half-time breakdown.
final   D major, 160 BPM: the final double battle. Opens on Johnston's D chord, a B minor battle
        groove built on the Johnston motif, then the Johnston theme itself at battle speed, its
        Bb-C lift, a key change up to E, and the lift back into the top.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Pluck, Bass, Lead, Brass, Glock, Drums, Perc, supersaw_note, reverse_cymbal, lp, hp)
from songlib import Song, expand, place

V = sys.argv[1] if len(sys.argv) > 1 else "wild"

# ---------------------------------------------------------- chord parsing and auto voicing
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def parse(name):
    main, _, slash = name.partition("/")
    r = NOTE[main[0]]
    rest = main[1:]
    if rest[:1] in ("#", "b"):
        r += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    if rest.startswith("m"):
        ints = [0, 3, 7]
        rest = rest[1:]
    elif rest.startswith("sus4"):
        ints = [0, 5, 7]
        rest = rest[4:]
    else:
        ints = [0, 4, 7]
    if "7" in rest:
        ints.append(10)
    bass = r
    if slash:
        bass = NOTE[slash[0]] + (1 if slash[1:2] == "#" else -1 if slash[1:2] == "b" else 0)
    return r % 12, [(r + i) % 12 for i in ints], bass % 12


def voicing(name, lo=57, hi=72):
    r, pcs, _ = parse(name)
    notes = [n for n in range(lo, hi) if n % 12 in pcs]
    return notes[:4] if len(notes) >= 4 else notes


def bass_note(name, lo=33):
    _, _, b = parse(name)
    n = lo + ((b - lo) % 12)
    return n


# ---------------------------------------------------------- per-variant score
JOHN_A2 = [
    [(0, 1.5, 78), (1.5, .5, 76), (2, 1, 74), (3, 1, 69)], [(0, 1.5, 76), (1.5, .5, 74), (2, 1, 73), (3, 1, 69)],
    [(0, 1.5, 74), (1.5, .5, 73), (2, 1, 71), (3, 1, 66)], [(0, 1, 67), (1, 1, 71), (2, 1, 74), (3, 1, 76)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 71)], [(0, 1.5, 81), (1.5, .5, 78), (2, 1, 73), (3, 1, 76)],
    [(0, 1, 74), (1, .5, 76), (1.5, .5, 78), (2, 1, 79), (3, 1, 83)], [(0, 4, 81)],
]
JOHN_TAG = [
    [(0, 1, 71), (1, 1, 74), (2, 2, 79)], [(0, 1, 73), (1, 1, 76), (2, 2, 81)], [(0, 1.5, 81), (1.5, .5, 78), (2, 2, 73)],
    [(0, 1, 74), (1, 1, 76), (2, 2, 78)], [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 74)],
    [(0, 1.5, 76), (1.5, .5, 78), (2, 1, 79), (3, 1, 81)], [(0, 2, 82), (2, 1, 77), (3, 1, 74)],
    [(0, 2, 79), (2, 1, 76), (3, 1, 79)],
]


def held(*notes):
    """bars of held notes: each arg is a list of (beat, dur, midi) or a single midi for a whole bar."""
    return [n if isinstance(n, list) else [(0, 4, n)] for n in notes]


if V == "wild":
    BPM, SEED = 150, 81
    PLAN = (["Am", "Am"] + ["Am", "F", "G", "E"] * 2 + ["F", "G", "Am", "Am", "F", "G", "E", "E"]
            + ["Am", "F", "G", "E"] * 2 + ["Dm", "E", "Dm", "E", "F", "E"])
    MEL_A = [
        [(0, .5, 76), (.5, .5, 74), (1, .5, 72), (1.5, .5, 74), (2, 1, 76), (3, 1, 81)],
        [(0, 1.5, 77), (1.5, .5, 76), (2, 1, 72), (3, 1, 69)],
        [(0, .5, 74), (.5, .5, 76), (1, .5, 79), (1.5, .5, 77), (2, 1, 76), (3, 1, 74)],
        [(0, 2, 71), (2, 1, 68), (3, 1, 71)],
        [(0, .5, 76), (.5, .5, 74), (1, .5, 72), (1.5, .5, 74), (2, 1, 76), (3, 1, 79)],
        [(0, 1.5, 81), (1.5, .5, 79), (2, 1, 77), (3, 1, 76)],
        [(0, 1, 74), (1, 1, 79), (2, 1, 77), (3, 1, 74)],
        [(0, 3, 76), (3, .5, 74), (3.5, .5, 71)],
    ]
    MEL_B = [
        [(0, 1, 72), (1, 1, 77), (2, 2, 81)], [(0, 1, 79), (1, 1, 77), (2, 2, 74)],
        [(0, 1, 76), (1, .5, 77), (1.5, .5, 76), (2, 2, 72)], [(0, 1, 72), (1, 1, 76), (2, 2, 81)],
        [(0, 1.5, 84), (1.5, .5, 81), (2, 2, 77)], [(0, 1, 79), (1, 1, 77), (2, 1, 79), (3, 1, 83)],
        [(0, 4, 80)], [(0, 2, 76), (2, 1, 80), (3, 1, 83)],
    ]
    MEL_BR = held(77, 76, 77, [(0, 2, 80), (2, 2, 83)], 84, [(0, 2, 83), (2, 1, 80), (3, 1, 76)])
    LEAD = place(MEL_A, 2) + place(MEL_B, 10) + place(MEL_A, 18) + place(MEL_BR, 26)
    HARM_FROM, BRASS_MEL, STRONG = 18, [], {"brass": .5, "taiko": 0.0, "drivebass": False, "strings": .6}
    SECTIONS = {0: "intro", 2: "a", 10: "b", 18: "a2", 26: "bridge"}
elif V == "trainer":
    BPM, SEED = 156, 82
    PLAN = (["Cm", "Cm"] + ["Cm", "Ab", "Bb", "G"] * 2 + ["Ab", "Bb", "Cm", "Cm", "Ab", "Bb", "G", "G"]
            + ["Cm", "Ab", "Bb", "G"] * 2 + ["Fm", "G", "Fm", "G", "Ab", "G"])
    MEL_A = [
        [(0, 1.5, 79), (1.5, 1, 75), (2.5, .5, 77), (3, 1, 79)], [(0, 1.5, 80), (1.5, 1, 79), (2.5, 1.5, 75)],
        [(0, 1.5, 77), (1.5, 1, 74), (2.5, .5, 75), (3, 1, 77)], [(0, 3, 74), (3, .5, 71), (3.5, .5, 74)],
        [(0, 1.5, 79), (1.5, 1, 75), (2.5, .5, 77), (3, 1, 79)], [(0, 1.5, 84), (1.5, 1, 82), (2.5, 1.5, 80)],
        [(0, 1, 82), (1, 1, 80), (2, 1, 79), (3, 1, 77)], [(0, 4, 79)],
    ]
    MEL_B = [
        [(0, 1, 72), (1, 1, 75), (2, 2, 80)], [(0, 1, 74), (1, 1, 77), (2, 2, 82)],
        [(0, 1.5, 84), (1.5, .5, 82), (2, 1, 79), (3, 1, 75)], [(0, 4, 79)],
        [(0, 1, 80), (1, 1, 84), (2, 2, 84)], [(0, 1, 82), (1, 1, 86), (2, 2, 82)], [(0, 4, 83)],
        [(0, 2, 79), (2, 1, 83), (3, 1, 86)],
    ]
    MEL_BR = held(80, 79, 80, [(0, 2, 83), (2, 2, 86)], 84, [(0, 2, 83), (2, 1, 79), (3, 1, 74)])
    LEAD = place(MEL_A, 2) + place(MEL_B, 10) + place(MEL_A, 18) + place(MEL_BR, 26)
    HARM_FROM, STRONG = 10, {"brass": .9, "taiko": 0.0, "drivebass": False, "strings": .8}
    BRASS_MEL = [(b, d, m - 12) for b, d, m in place(MEL_B, 10)]
    SECTIONS = {0: "intro", 2: "a", 10: "b", 18: "a2", 26: "bridge"}
elif V == "gym":
    BPM, SEED = 164, 83
    PLAN = (["Em", "Em"] + ["Em", "C", "D", "B"] * 2 + ["C", "D", "Em", "Em", "C", "D", "B", "B"]
            + ["Am", "Em", "Am", "B", "C", "B", "C", "B"] + ["Em", "C", "D", "B"] * 2
            + ["Am", "B", "Am", "B", "C", "B"])
    MEL_A = [
        [(0, .75, 76), (.75, .75, 79), (1.5, .5, 83), (2, 1, 81), (3, 1, 79)], [(0, 1.5, 79), (1.5, .5, 78), (2, 2, 76)],
        [(0, .75, 74), (.75, .75, 78), (1.5, .5, 81), (2, 1, 79), (3, 1, 78)], [(0, 3, 75), (3, 1, 78)],
        [(0, .75, 76), (.75, .75, 79), (1.5, .5, 83), (2, 1, 84), (3, 1, 83)], [(0, 1.5, 81), (1.5, .5, 79), (2, 1, 76), (3, 1, 79)],
        [(0, 1, 78), (1, 1, 81), (2, 1, 86), (3, 1, 84)], [(0, 4, 83)],
    ]
    MEL_B = [
        [(0, 2, 79), (2, 2, 84)], [(0, 2, 81), (2, 2, 86)], [(0, 1.5, 83), (1.5, .5, 81), (2, 1, 79), (3, 1, 78)],
        [(0, 4, 76)], [(0, 1, 76), (1, 1, 79), (2, 2, 84)], [(0, 1, 78), (1, 1, 81), (2, 2, 86)], [(0, 4, 83)],
        [(0, 2, 78), (2, 2, 83)],
    ]
    MEL_BR = held(81, 83, 84, [(0, 2, 87), (2, 2, 83)], 84, [(0, 2, 83), (2, 1, 78), (3, 1, 75)])
    LEAD = place(MEL_A, 2) + place(MEL_B, 10) + place(MEL_A, 26) + place(MEL_BR, 34)
    BRASS_MEL = [(18 * 4 + i * 4, 4, m - 12) for i, m in enumerate([69, 71, 72, 75, 76, 75, 79, 78])]
    HARM_FROM, STRONG = 26, {"brass": 1.0, "taiko": 1.0, "drivebass": True, "strings": 1.0}
    SECTIONS = {0: "intro", 2: "a", 10: "b", 18: "breakdown", 26: "a2", 34: "bridge"}
else:  # final
    BPM, SEED = 160, 84
    E_THEME = ["E", "B/D#", "C#m", "A", "F#m", "G#m", "A", "B"]
    PLAN = (["D", "D", "Bm", "A"] + ["Bm", "G", "D", "A"] * 2 + ["Em", "F#m", "G", "A"] * 2
            + ["D", "A/C#", "Bm", "G", "Em", "F#m", "G", "A"] + ["G", "A", "F#m", "B"] + E_THEME
            + ["G", "A", "Bb", "C"])
    GROOVE = [
        [(0, .5, 78), (.5, .5, 76), (1, .5, 74), (1.5, .5, 71), (2, 1, 74), (3, 1, 78)],
        [(0, .5, 79), (.5, .5, 78), (1, .5, 76), (1.5, .5, 74), (2, 2, 71)],
        [(0, .5, 74), (.5, .5, 76), (1, .5, 78), (1.5, .5, 81), (2, 1, 79), (3, 1, 78)],
        [(0, 3, 76), (3, .5, 73), (3.5, .5, 76)],
        [(0, .5, 78), (.5, .5, 76), (1, .5, 74), (1.5, .5, 71), (2, 1, 74), (3, 1, 78)],
        [(0, .5, 79), (.5, .5, 81), (1, .5, 83), (1.5, .5, 81), (2, 2, 79)],
        [(0, 1, 78), (1, 1, 81), (2, 1, 86), (3, 1, 85)],
        [(0, 4, 81)],
    ]
    BUILD = held(76, 78, 79, [(0, 2, 81), (2, 2, 85)], 83, 85, 86, [(0, 2, 88), (2, 2, 85)])
    TAG_FIRST = JOHN_TAG[:3] + [[(0, 1, 75), (1, 1, 78), (2, 2, 83)]]
    E_MEL = [[(b, d, m + 2) for b, d, m in bar] for bar in JOHN_A2]
    LEAD = (place(GROOVE, 4) + place(BUILD, 12) + place(JOHN_A2, 20) + place(TAG_FIRST, 28) + place(E_MEL, 32)
            + place(JOHN_TAG[4:], 40))
    BRASS_MEL = [(b, d, m - 12) for b, d, m in place(JOHN_A2, 20) + place(E_MEL, 32)]
    HARM_FROM, STRONG = 20, {"brass": 1.0, "taiko": .8, "drivebass": False, "strings": 1.0}
    SECTIONS = {0: "intro", 4: "a", 12: "b", 20: "a2", 28: "tag", 32: "a2", 40: "tag"}

S = Song(f"battle_{V}", {"wild": "Wild Battle", "trainer": "Trainer Battle", "gym": "Gym Battle",
                         "final": "Final Battle"}[V], BPM, len(PLAN), seed=SEED)
B = 4
CH = expand(PLAN)


def sect(bar):
    k = max(s for s in SECTIONS if s <= bar)
    return SECTIONS[k]


def chord_at(beat):
    for s, d, name, bar in CH:
        if s <= beat < s + d:
            return name
    return CH[-1][2]


lead = Lead(bright=1.2)
lead2 = Lead(bright=0.85)
brass = Brass(bright=1.3)
arp = Pluck(width=0.3)
bass = Bass()
glock = Glock()
dr = Drums(seed=SEED)
pc = Perc()

# ---------------------------------------------------------- lead, harmony, glock, brass melody
for b, d, m in LEAD:
    S.add2("lead", lead.note(m, .9, S.sec(d) * .92), b)
    if b >= HARM_FROM * B and d >= 1:
        pcs = parse(chord_at(b))[1]
        h = next((c for c in range(m - 3, m - 10, -1) if c % 12 in pcs), None)
        if h:
            S.add2("harm", lead2.note(h, .65, S.sec(d) * .9), b, pan=.35)
    if b >= HARM_FROM * B:
        S.add("glock", glock.note(m + 12, .45), b, pan=-.3)
for b, d, m in BRASS_MEL:
    S.add("brass", brass.note(m, .8, S.sec(d) * .95), b, pan=-.2)

# ---------------------------------------------------------- harmony section
for s, d, name, bar in CH:
    sc = sect(bar)
    voi = voicing(name)
    bn = bass_note(name)
    # pads / strings
    g = STRONG["strings"] * (1.0 if sc in ("a2", "tag", "breakdown") else .7)
    for n in voi:
        S.add2("strings", supersaw_note(n, S.sec(d), voices=5, spread=13, a=.15, r=.5, vib=6, seed=n + bar), s, gain=g)
    # brass stabs on the chord change and the "and" of 2
    if STRONG["brass"] and sc not in ("breakdown",):
        for off, v in ((0, 1.0), (1.5, .8)) if sc != "intro" else ((0, 1.0), (.75, .8), (1.5, .9), (3, 1.0)):
            for n in voi[1:]:
                S.add("stabs", brass.note(n, .85 * v, S.sec(.35)), s + off, pan=.2, gain=STRONG["brass"])
    # bass
    if sc == "breakdown":
        S.add("bass", bass.note(bn, .7, S.sec(3.9)), s)
    elif STRONG["drivebass"]:
        for i in range(16):  # galloping 16ths
            if i % 4 == 3:
                continue
            S.add("bass", bass.note(bn + (12 if i % 8 == 4 else 0), .85 if i % 4 == 0 else .6, S.sec(.22)), s + i * .25)
    else:
        for i in range(8):
            S.add("bass", bass.note(bn + (12 if i % 2 else 0), .85 if i % 2 == 0 else .65, S.sec(.45)), s + i * .5)
    # 16th arp
    if sc not in ("intro",):
        tones = [n + 12 for n in voi] + [voi[1] + 24]
        pat = [0, 1, 2, 3, 4, 3, 2, 1] * 2
        for i in range(16):
            S.add("arp", arp.note(tones[pat[i] % len(tones)], .7 if sc != "breakdown" else .5), s + i * .25,
                  pan=.35 if i % 2 else -.35, gain=1 if i % 4 == 0 else .7)
    # string ostinato in breakdown
    if sc == "breakdown":
        for i in range(8):
            S.add2("strings", supersaw_note(voi[0] - 12 + (7 if i % 2 else 0), S.sec(.45), voices=3, spread=8, a=.01, r=.1, seed=i),
                   s + i * .5, gain=.8)

# ---------------------------------------------------------- drums
D = "drums"


def K(bt, v):
    S.kick(D, dr.kick, bt, v)


def SN(bt, v):
    S.add(D, dr.snare[S.rng.integers(4)], bt, gain=v, ms=2)
    if v > .7:
        S.add(D, dr.clap[S.rng.integers(3)], bt, gain=v * .5, ms=2)


def HH(bt, v):
    S.add(D, dr.hat[S.rng.integers(6)], bt, pan=.3, gain=v, ms=3)


def TOM(bt, v, k):
    S.add(D, dr.toms[k], bt, gain=v, pan={"hi": .3, "mid": 0, "lo": -.3}[k])


nbars = len(PLAN)
for bar in range(nbars):
    sc = sect(bar)
    o = bar * B
    last_of_phrase = (bar + 1) in SECTIONS or bar == nbars - 1
    if sc == "intro":
        S.grid(bar, "X..X..X.....X...", K)
        S.grid(bar, "X..x..X.....X...", lambda bt, v: S.add(D, pc.taiko, bt, gain=v * .8))
        if bar == 0:
            S.add(D, dr.crash, o, gain=.9)
        if last_of_phrase:
            for i, k in enumerate(["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"]):
                TOM(o + 2 + i * .25, .5 + .4 * i / 8, k)
        continue
    if sc == "breakdown":
        S.grid(bar, "X.......X.......", lambda bt, v: S.kick(D, pc.taiko, bt, v))
        S.grid(bar, "........x.......", SN)
        S.grid(bar, "x.x.x.x.x.x.x.x.", HH)
        if bar == 25:
            S.grid(bar, "-.-.o.o.x.x.xxXX", SN)
            S.add(D, reverse_cymbal(dr.crash, S.sec(2)), bar * B + 2, gain=.8)
        continue
    if bar % 4 == 0:
        S.add(D, dr.crash, o, gain=.85, pan=-.25 if bar % 8 else .25)
    S.grid(bar, "X.....x.X.x.....", K)
    S.grid(bar, "....X.......X...", SN)
    S.grid(bar, "x-o-x-o-x-o-x-o-", HH)
    if STRONG["taiko"]:
        S.grid(bar, "X.......X.......", lambda bt, v: S.add(D, pc.taiko, bt, gain=v * STRONG["taiko"] * .7))
    if last_of_phrase:
        for i, k in enumerate(["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"]):
            TOM(o + 2 + i * .25, .5 + .4 * i / 8, k)
        S.add(D, reverse_cymbal(dr.crash, S.sec(2)), o + 2, gain=.8)
# (bar 0 already has its crash)

S.finish(
    targets={"lead": -17.0, "harm": -23.5, "glock": -27.0, "brass": -20.0, "stabs": -21.5, "strings": -23.0,
             "bass": -18.0, "arp": -23.0, "drums": -15.5},
    sends={"lead": .18, "harm": .2, "glock": .35, "brass": .25, "stabs": .2, "strings": .3, "arp": .15},
    dsends={"lead": .1, "arp": .25},
    ir_t60=1.9, wet_gain=0.45, sc_depth=0.25, sc_buses=("strings", "arp", "bass"), delay_beats=0.75,
    bus_fx={"strings": lambda x: lp(x, 3500)},
    master_rms=-13.5, glue=(-14, 1.6),
)
