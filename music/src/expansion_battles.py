"""MushRush expansion battle music (argument: valley | alba | paris | tokyo | transylvania | wild).

Five gym leader battles, each with its town's colour, built like the original gym battle
(intro | A | B | half-time breakdown featuring the town's instrument | A' | bridge), and one shared wild
battle for all five towns whose melody is doubled by a different town instrument in each section.

valley        D hijaz, 160 BPM: oud doubling, darbuka maqsum under the drums, finger cymbals.
alba          G minor, 168 BPM: tarantella-style triplet drive, mandolin tremolo, accordion stabs, tambourine.
paris         A minor, 162 BPM: musette accordion lead, guitar pompe, dark brass.
tokyo         E minor (miyako-bushi on B), 170 BPM: koto doubling and koto arpeggios, heavy taiko, flute breakdown.
transylvania  D minor (Hungarian turns), 172 BPM: harpsichord 16ths, organ, choir, cimbalom tremolo.
wild          B minor, 154 BPM: hand drums and synth; oud, mandolin, koto and cimbalom take turns on the tune.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Pluck, Bass, Lead, Brass, Glock, Drums, Perc, Flute, Zither, supersaw_note, reverse_cymbal, lp, hp)
from synth_ext import (make_oud, make_mandolin, make_harpsichord, make_cimbalom, make_guitar, Accordion, Hand, choir,
                       organ, tremolo)
from songlib import Song, expand, place

V = sys.argv[1] if len(sys.argv) > 1 else "valley"
T = 1 / 3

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
    else:
        ints = [0, 4, 7]
    if "7" in rest:
        ints.append(10)
    bass = r
    if slash:
        bass = NOTE[slash[0]] + (1 if slash[1:2] == "#" else -1 if slash[1:2] == "b" else 0)
    return r % 12, [(r + i) % 12 for i in ints], bass % 12


def voicing(name, lo=57, hi=72):
    _, pcs, _ = parse(name)
    notes = [n for n in range(lo, hi) if n % 12 in pcs]
    return notes[:4]


def bass_note(name, lo=33):
    _, _, b = parse(name)
    return lo + ((b - lo) % 12)


def held(*notes):
    return [n if isinstance(n, list) else [(0, 4, n)] for n in notes]


def shift(mel, k):
    return [[(b, d, m + k) for b, d, m in bar] for bar in mel]


GYM = V != "wild"
TRIP = V == "alba"
FLAV = {}
if V == "valley":
    BPM, SEED, TITLE = 160, 201, "Gym Leader Battle - Valley of the Kings"
    A = ["D", "Eb", "D", "Cm", "D", "Eb", "Cm", "D"]
    PLAN = (["D", "D"] + A + ["Gm", "Cm", "Gm", "D", "Gm", "Cm", "Eb", "D"] + ["D", "D", "Eb", "D", "D", "D", "Eb", "D"]
            + A + ["Gm", "D", "Gm", "D", "Eb", "D"])
    MEL_A = [
        [(0, .5, 74), (.5, .5, 75), (1, .5, 78), (1.5, .5, 79), (2, 1, 81), (3, 1, 78)],
        [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 75), (3, 1, 79)],
        [(0, .5, 81), (.5, .5, 82), (1, .5, 81), (1.5, .5, 79), (2, 1, 78), (3, 1, 74)],
        [(0, 3, 75), (3, .5, 72), (3.5, .5, 75)],
        [(0, .5, 74), (.5, .5, 75), (1, .5, 78), (1.5, .5, 79), (2, 1, 81), (3, 1, 84)],
        [(0, 1.5, 82), (1.5, .5, 81), (2, 1, 79), (3, 1, 82)],
        [(0, 1, 84), (1, 1, 82), (2, 1, 79), (3, 1, 75)], [(0, 4, 78)],
    ]
    MEL_B = [
        [(0, 2, 79), (2, 2, 82)], [(0, 2, 84), (2, 2, 87)], [(0, 1.5, 86), (1.5, .5, 84), (2, 1, 82), (3, 1, 79)], [(0, 4, 78)],
        [(0, 1, 79), (1, 1, 82), (2, 2, 86)], [(0, 1, 84), (1, 1, 87), (2, 2, 84)], [(0, 4, 82)],
        [(0, 2, 81), (2, 1, 78), (3, 1, 75)],
    ]
    MEL_BR = held(82, 81, 82, [(0, 2, 84), (2, 2, 87)], 86, [(0, 2, 84), (2, 1, 81), (3, 1, 78)])
elif V == "alba":
    BPM, SEED, TITLE = 168, 202, "Gym Leader Battle - Alba"
    A = ["Gm", "D7", "Gm", "D7", "Cm", "Gm", "D7", "Gm"]
    PLAN = (["Gm", "D7"] + A + ["Eb", "Bb", "F", "Bb", "Eb", "Bb", "Cm", "D7"] + ["Gm", "D7", "Gm", "D7", "Cm", "Gm", "D7", "D7"]
            + A + ["Cm", "D7", "Cm", "D7", "Eb", "D7"])
    MEL_A = [
        [(0, T, 74), (T, T, 75), (2 * T, T, 74), (1, 1, 79), (2, 2 * T, 82), (2 + 2 * T, T, 81), (3, 1, 79)],
        [(0, 2 * T, 78), (2 * T, T, 79), (1, 2 * T, 81), (1 + 2 * T, T, 78), (2, 2, 74)],
        [(0, T, 74), (T, T, 75), (2 * T, T, 74), (1, 1, 79), (2, 2 * T, 82), (2 + 2 * T, T, 84), (3, 1, 86)],
        [(0, 2, 84), (2, 2 * T, 81), (2 + 2 * T, T, 78), (3, 1, 74)],
        [(0, 2 * T, 75), (2 * T, T, 74), (1, 2 * T, 72), (1 + 2 * T, T, 75), (2, 1, 79), (3, 1, 84)],
        [(0, 2 * T, 82), (2 * T, T, 81), (1, 2 * T, 79), (1 + 2 * T, T, 77), (2, 2, 74)],
        [(0, 2 * T, 72), (2 * T, T, 74), (1, 2 * T, 75), (1 + 2 * T, T, 78), (2, 1, 81), (3, 1, 84)],
        [(0, 3, 79), (3, 2 * T, 74), (3 + 2 * T, T, 78)],
    ]
    MEL_B = [
        [(0, 2, 79), (2, 1, 82), (3, 1, 87)], [(0, 3, 86), (3, 1, 82)], [(0, 2, 84), (2, 1, 81), (3, 1, 77)], [(0, 4, 82)],
        [(0, 2, 79), (2, 1, 82), (3, 1, 87)], [(0, 2, 89), (2, 1, 86), (3, 1, 82)], [(0, 2, 84), (2, 1, 87), (3, 1, 84)],
        [(0, 4, 81)],
    ]
    MEL_BR = held(84, 81, 84, [(0, 2, 86), (2, 2, 90)], 87, [(0, 2, 86), (2, 1, 81), (3, 1, 78)])
elif V == "paris":
    BPM, SEED, TITLE = 162, 203, "Gym Leader Battle - Paris"
    A = ["Am", "E7", "Am", "F", "Dm", "Am", "E7", "Am"]
    PLAN = (["Am", "E7"] + A + ["F", "C", "G", "C", "F", "C", "Dm", "E7"] + ["Am", "Am", "Dm", "Dm", "F", "E7", "Am", "E7"]
            + A + ["Dm", "E7", "Dm", "E7", "F", "E7"])
    MEL_A = shift([
        [(0, .5, 79), (.5, .5, 78), (1, .5, 79), (1.5, .5, 84), (2, 1, 87), (3, 1, 84)],
        [(0, 1.5, 83), (1.5, .5, 84), (2, 1, 86), (3, 1, 79)],
        [(0, .5, 79), (.5, .5, 78), (1, .5, 79), (1.5, .5, 84), (2, 1, 87), (3, 1, 91)],
        [(0, 2, 92), (2, 1, 87), (3, 1, 84)],
        [(0, .5, 80), (.5, .5, 79), (1, .5, 80), (1.5, .5, 84), (2, 1, 89), (3, 1, 87)],
        [(0, 1.5, 84), (1.5, .5, 87), (2, 1, 84), (3, 1, 79)],
        [(0, .5, 77), (.5, .5, 79), (1, .5, 80), (1.5, .5, 83), (2, 1, 86), (3, 1, 83)], [(0, 4, 84)],
    ], -3)
    MEL_B = shift([
        [(0, 2, 84), (2, 2, 80)], [(0, 1, 79), (1, 1, 82), (2, 2, 87)], [(0, 1.5, 86), (1.5, .5, 84), (2, 1, 82), (3, 1, 77)],
        [(0, 4, 79)], [(0, 1, 80), (1, 1, 84), (2, 2, 87)], [(0, 1, 91), (1, 1, 87), (2, 2, 82)],
        [(0, 2, 84), (2, 1, 80), (3, 1, 77)], [(0, 4, 83)],
    ], -3)
    MEL_BR = shift(held(84, 83, 84, [(0, 2, 86), (2, 2, 89)], 87, [(0, 2, 86), (2, 1, 83), (3, 1, 79)]), -3)
elif V == "tokyo":
    BPM, SEED, TITLE = 170, 204, "Gym Leader Battle - Tokyo"
    A = ["Em", "C", "D", "Bm", "Em", "C", "Am", "B7"]
    PLAN = (["Em", "Em"] + A + ["C", "D", "Bm", "Em", "C", "D", "Am", "B7"] + ["Em", "Em", "C", "C", "Am", "Am", "B7", "B7"]
            + A + ["C", "D", "C", "D", "Am", "B7"])
    MEL_A = [
        [(0, .5, 76), (.5, .5, 79), (1, .5, 83), (1.5, .5, 84), (2, 1, 83), (3, 1, 79)],
        [(0, 1.5, 84), (1.5, .5, 83), (2, 1, 79), (3, 1, 76)],
        [(0, .5, 78), (.5, .5, 79), (1, .5, 83), (1.5, .5, 86), (2, 1, 84), (3, 1, 83)],
        [(0, 3, 78), (3, 1, 83)],
        [(0, .5, 88), (.5, .5, 86), (1, .5, 84), (1.5, .5, 83), (2, 1, 84), (3, 1, 88)],
        [(0, 1.5, 91), (1.5, .5, 88), (2, 1, 84), (3, 1, 83)],
        [(0, 1, 84), (1, 1, 83), (2, 1, 81), (3, 1, 76)], [(0, 4, 78)],
    ]
    MEL_B = [
        [(0, 2, 79), (2, 2, 84)], [(0, 2, 81), (2, 2, 86)], [(0, 1.5, 83), (1.5, .5, 86), (2, 2, 90)], [(0, 4, 88)],
        [(0, 1, 84), (1, 1, 88), (2, 2, 91)], [(0, 1, 90), (1, 1, 86), (2, 2, 81)], [(0, 2, 84), (2, 1, 83), (3, 1, 81)],
        [(0, 4, 83)],
    ]
    MEL_BR = held(84, 86, 84, [(0, 2, 86), (2, 2, 90)], 88, [(0, 2, 87), (2, 1, 83), (3, 1, 78)])
elif V == "transylvania":
    BPM, SEED, TITLE = 172, 205, "Gym Leader Battle - Transylvania"
    A = ["Dm", "A7", "Dm", "Bb", "Gm", "Dm", "E7", "A7"]
    PLAN = (["Dm", "A7"] + A + ["Bb", "F", "Gm", "Dm", "Bb", "F", "E7", "A7"] + ["Dm", "Dm", "Gm", "Gm", "Bb", "A7", "Dm", "A7"]
            + A + ["Gm", "A7", "Gm", "A7", "Bb", "A7"])
    MEL_A = [
        [(0, .5, 74), (.5, .5, 77), (1, .5, 81), (1.5, .5, 86), (2, 1, 85), (3, 1, 86)],
        [(0, 1.5, 85), (1.5, .5, 82), (2, 1, 81), (3, 1, 76)],
        [(0, .5, 77), (.5, .5, 81), (1, .5, 86), (1.5, .5, 89), (2, 1, 88), (3, 1, 86)],
        [(0, 3, 82), (3, 1, 86)],
        [(0, .5, 79), (.5, .5, 82), (1, .5, 86), (1.5, .5, 82), (2, 1, 79), (3, 1, 82)],
        [(0, 1.5, 81), (1.5, .5, 77), (2, 1, 74), (3, 1, 77)],
        [(0, .5, 80), (.5, .5, 77), (1, .5, 76), (1.5, .5, 74), (2, 1, 80), (3, 1, 83)], [(0, 4, 81)],
    ]
    MEL_B = [
        [(0, 2, 82), (2, 2, 86)], [(0, 2, 84), (2, 2, 89)], [(0, 1.5, 86), (1.5, .5, 84), (2, 1, 82), (3, 1, 79)], [(0, 4, 81)],
        [(0, 1, 82), (1, 1, 86), (2, 2, 89)], [(0, 1, 91), (1, 1, 89), (2, 2, 84)], [(0, 2, 83), (2, 1, 80), (3, 1, 77)],
        [(0, 4, 85)],
    ]
    MEL_BR = held(82, 81, 82, [(0, 2, 85), (2, 2, 88)], 86, [(0, 2, 85), (2, 1, 81), (3, 1, 76)])
else:  # wild
    BPM, SEED, TITLE = 154, 206, "Wild Battle - Expansion"
    A = ["Bm", "G", "A", "F#"] * 2
    PLAN = ["Bm", "Bm"] + A + ["G", "A", "Bm", "Bm", "G", "A", "F#", "F#"] + A + ["Em", "F#", "Em", "F#", "G", "F#"]
    MEL_A = [
        [(0, .5, 78), (.5, .5, 76), (1, .5, 74), (1.5, .5, 76), (2, 1, 78), (3, 1, 83)],
        [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 74), (3, 1, 71)],
        [(0, .5, 76), (.5, .5, 78), (1, .5, 81), (1.5, .5, 79), (2, 1, 78), (3, 1, 76)],
        [(0, 2, 73), (2, 1, 70), (3, 1, 73)],
        [(0, .5, 78), (.5, .5, 76), (1, .5, 74), (1.5, .5, 76), (2, 1, 78), (3, 1, 81)],
        [(0, 1.5, 83), (1.5, .5, 81), (2, 1, 79), (3, 1, 78)],
        [(0, 1, 76), (1, 1, 81), (2, 1, 79), (3, 1, 76)], [(0, 3, 78), (3, .5, 76), (3.5, .5, 73)],
    ]
    MEL_B = [
        [(0, 1, 74), (1, 1, 79), (2, 2, 83)], [(0, 1, 81), (1, 1, 79), (2, 2, 76)],
        [(0, 1, 78), (1, .5, 79), (1.5, .5, 78), (2, 2, 74)], [(0, 1, 74), (1, 1, 78), (2, 2, 83)],
        [(0, 1.5, 86), (1.5, .5, 83), (2, 2, 79)], [(0, 1, 81), (1, 1, 79), (2, 1, 81), (3, 1, 85)], [(0, 4, 82)],
        [(0, 2, 78), (2, 1, 82), (3, 1, 85)],
    ]
    MEL_BR = held(79, 78, 79, [(0, 2, 82), (2, 2, 85)], 86, [(0, 2, 85), (2, 1, 82), (3, 1, 78)])

if GYM:
    SECTIONS = {0: "intro", 2: "a", 10: "b", 18: "breakdown", 26: "a2", 34: "bridge"}
    LEAD = place(MEL_A, 2) + place(MEL_B, 10) + place(MEL_A, 26) + place(MEL_BR, 34)
    FEATURE = [(18 * 4 + b * 2, d * 2, m) for b, d, m in place(MEL_A[:4], 0)]
    HARM_FROM = 26
else:
    SECTIONS = {0: "intro", 2: "a", 10: "b", 18: "a2", 26: "bridge"}
    LEAD = place(MEL_A, 2) + place(MEL_B, 10) + place(MEL_A, 18) + place(MEL_BR, 26)
    FEATURE = []
    HARM_FROM = 18

S = Song({"wild": "battle_wild_exp"}.get(V, f"battle_gym_{V}"), TITLE, BPM, len(PLAN), seed=SEED)
B = 4
CH = expand(PLAN)


def sect(bar):
    return SECTIONS[max(s for s in SECTIONS if s <= bar)]


def sect_at(beat):
    return sect(int(beat // B))


def chord_at(beat):
    for s, d, name, bar in CH:
        if s <= beat < s + d:
            return name
    return CH[-1][2]


lead = Lead(bright=1.15)
lead2 = Lead(bright=0.85)
brass = Brass(bright=1.3)
pluck = Pluck(width=0.3)
bass = Bass()
glock = Glock()
dr = Drums(seed=SEED)
pc = Perc()
hd = Hand(seed=SEED)
oud = make_oud(seed=SEED)
mand = make_mandolin(seed=SEED)
hpsi = make_harpsichord(seed=SEED)
cimb = make_cimbalom(seed=SEED)
gtr = make_guitar(seed=SEED)
acc = Accordion(wet=True, bright=1.1)
acc_st = Accordion(wet=False, bright=1.0, low_reed=0.0)
koto = Zither()
flute = Flute(breath=0.3)


def strike(inst, bus, m, b, d, vel, pan, trem_from=1.5, rate=.25):
    if d >= trem_from:
        for off, w in tremolo(inst, m, vel * .75, d * .95, S.spb, rate=rate, accent=1.25):
            S.add(bus, w, b + off, pan=pan, ms=2)
    else:
        S.add(bus, inst.note(m, vel, S.sec(d)), b, pan=pan, ms=3)


# ---------------------------------------------------------- lead, harmony, glock
LEAD_GAIN = .55 if V == "paris" else 1.0  # in Paris the accordion carries the tune
for b, d, m in LEAD:
    S.add2("lead", lead.note(m, .9, S.sec(d) * .92), b, gain=LEAD_GAIN)
    if b >= HARM_FROM * B and d >= 1:
        pcs = parse(chord_at(b))[1]
        h = next((c for c in range(m - 3, m - 10, -1) if c % 12 in pcs), None)
        if h:
            S.add2("harm", lead2.note(h, .65, S.sec(d) * .9), b, pan=.35)
    if b >= HARM_FROM * B:
        S.add("glock", glock.note(m + 12, .4), b, pan=-.3)

# ---------------------------------------------------------- the town instrument on the tune
for b, d, m in LEAD:
    sc = sect_at(b)
    if V == "valley" and sc in ("a", "a2", "bridge"):
        strike(oud, "town", m - 12, b, d, .85, -.15)
    elif V == "alba":
        strike(mand, "town", m, b, d, .8, .15, trem_from=.9, rate=T / 2)
    elif V == "paris":
        S.add2("town", acc.note(m - 12, .85, S.sec(d) * .93), b, pan=-.05)
    elif V == "tokyo" and sc in ("a", "a2"):
        bend = 2 if d >= 1.5 and m % 12 in (4, 11) else 0
        S.add("town", koto.note(m - 12 - bend, .9, S.sec(d), bend=bend, bend_at=.06, vib=25 if d >= 2 else 0), b, pan=-.1, ms=3)
    elif V == "tokyo" and sc in ("b", "bridge"):
        S.add("town", flute.note(m - 12, .7, S.sec(d) * .95, scoop=1.0 if d >= 1.5 else 0), b, pan=.15)
    elif V == "transylvania":
        strike(cimb, "town", m - 12, b, d, .8, .15, trem_from=1.5, rate=.25)
    elif V == "wild":
        inst = {"a": oud, "b": mand, "a2": None, "bridge": cimb}.get(sc)
        if sc == "a2":
            S.add("town", koto.note(m - 12, .85, S.sec(d), vib=25 if d >= 2 else 0), b, pan=-.1, ms=3)
        elif inst is not None:
            strike(inst, "town", m - 12 if inst is not mand else m, b, d, .8, -.1, rate=.25 if inst is not mand else 1 / 6)
# breakdown feature: the town instrument alone, half speed
for b, d, m in FEATURE:
    if V == "valley":
        strike(oud, "feat", m - 12, b, d, .9, -.05)
    elif V == "alba":
        S.add2("feat", acc.note(m - 12, .8, S.sec(d) * .95), b)
        strike(mand, "feat", m, b, d, .45, .35, trem_from=.9, rate=T / 2)
    elif V == "paris":
        S.add2("feat", acc_st.note(m - 12, .7, S.sec(d) * .95), b)
    elif V == "tokyo":
        S.add("feat", flute.note(m - 12, .85, S.sec(d) * .95, scoop=1.5 if d >= 2 else .5), b)
    elif V == "transylvania":
        strike(cimb, "feat", m - 12, b, d, .9, .05, trem_from=1.5, rate=.25)

# ---------------------------------------------------------- harmony section
for s, d, name, bar in CH:
    sc = sect(bar)
    voi = voicing(name)
    bn = bass_note(name)
    g = .7 if sc in ("intro", "a", "b") else 1.0
    if V != "transylvania" or sc not in ("breakdown",):
        for n in voi:
            S.add2("strings", supersaw_note(n, S.sec(d), voices=5, spread=13, a=.15, r=.5, vib=6, seed=n + bar), s,
                   gain=g * (.7 if sc == "breakdown" else 1))
    if V == "transylvania":
        S.add("organ", organ(bn + 12, S.sec(d), a=.05, r=.3, bright=.9), s, gain=.9)
        for n in voi:
            S.add("organ", organ(n, S.sec(d), a=.05, r=.3, bright=.7), s, gain=.35)
        if sc in ("a2", "bridge", "breakdown"):
            for n in voi:
                S.add2("choir", choir(n + 12, S.sec(d), a=.3, r=.6, seed=n + bar, vowel=(650, 1100)), s, gain=.8)
    # stabs: brass, or accordion in Alba
    if sc != "breakdown":
        offs = ((0, 1.0), (1.5, .8)) if sc != "intro" else ((0, 1.0), (.75, .8), (1.5, .9), (3, 1.0))
        for off, v in offs:
            for n in voi[1:]:
                if V == "alba":
                    S.add2("stabs", acc_st.note(n, .85 * v, S.sec(.3)), s + off, pan=-.2)
                else:
                    S.add("stabs", brass.note(n, .85 * v, S.sec(.35)), s + off, pan=.2)
    # bass
    if sc == "breakdown":
        S.add("bass", bass.note(bn, .7, S.sec(3.9)), s)
    elif GYM:
        for i in range(16):
            if i % 4 == 3:
                continue
            S.add("bass", bass.note(bn + (12 if i % 8 == 4 else 0), .85 if i % 4 == 0 else .6, S.sec(.22)), s + i * .25)
    else:
        for i in range(8):
            S.add("bass", bass.note(bn + (12 if i % 2 else 0), .85 if i % 2 == 0 else .65, S.sec(.45)), s + i * .5)
    # arpeggio layer
    if sc != "intro":
        tones = [n + 12 for n in voi] + [voi[1] + 24]
        if TRIP:  # tarantella triplets on mandolin
            pat = [0, 1, 2, 3, 2, 1] * 2
            for i in range(12):
                S.add("arp", mand.note(tones[pat[i] % len(tones)] - (12 if sc == "breakdown" else 0), .7 if i % 3 == 0 else .5,
                                       S.sec(T)), s + i * T, pan=.35 if i % 2 else -.2, ms=2)
        else:
            pat = [0, 1, 2, 3, 4, 3, 2, 1] * 2
            inst = {"tokyo": "koto", "transylvania": "hpsi"}.get(V, "pluck")
            for i in range(16):
                n = tones[pat[i] % len(tones)]
                v = .7 if i % 4 == 0 else .5
                if inst == "koto":
                    w = koto.note(n, v, S.sec(.3))
                elif inst == "hpsi":
                    w = hpsi.note(n - 12, v, S.sec(.25))
                else:
                    w = pluck.note(n, .7 if sc != "breakdown" else .5)
                S.add("arp", w, s + i * .25, pan=.35 if i % 2 else -.35, gain=1 if i % 4 == 0 else .75)
    if V == "paris" and sc not in ("intro", "breakdown"):  # guitar pompe on the off-beats
        for k in range(4):
            for i, n in enumerate(voi):
                S.add("gtr", gtr.note(n, .55, S.sec(.18)), s + k + .5 + i * .008, pan=.3)
    if sc == "breakdown":  # string ostinato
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


def hand_groove(bar, sc):
    """Each town's percussion under the kit."""
    if V in ("valley", "wild"):
        S.grid(bar, "..x...x.....x...", lambda bt, v: S.add("hand", hd.tek[S.rng.integers(3)], bt, gain=v * .8, pan=.25, ms=3))
        S.grid(bar, ".o.o.o.o.-.o.o.-", lambda bt, v: S.add("hand", hd.ka[S.rng.integers(3)], bt, gain=v * .6, pan=.3, ms=3))
        if V == "wild" and sc in ("b", "bridge"):
            S.grid(bar, "..o...o...o...o.", lambda bt, v: S.add("hand", pc.tamb[S.rng.integers(4)], bt, gain=v * .7, pan=-.35))
    elif V == "alba":
        for i in range(12):
            S.add("hand", pc.tamb[S.rng.integers(4)], bar * B + i * T, gain=(.8 if i % 3 == 0 else .45), pan=-.35, ms=2)
    elif V == "tokyo":
        S.grid(bar, "X.....x.X.......", lambda bt, v: S.add("hand", pc.taiko, bt, gain=v * .8))
        S.grid(bar, "....x.......x.x.", lambda bt, v: S.add("hand", pc.woodblock[S.rng.integers(2)], bt, gain=v * .5, pan=.35))
    elif V == "transylvania":
        S.grid(bar, "X.......X.......", lambda bt, v: S.add("hand", pc.taiko, bt, gain=v * .7))
    elif V == "paris":
        S.grid(bar, "x.x.x.x.x.x.x.x.", lambda bt, v: S.add("hand", pc.brush[S.rng.integers(4)], bt, gain=v * .5, pan=-.3))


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
            if V in ("valley", "wild"):
                S.add("hand", hd.zill, o, gain=.6, pan=.4)
        if last_of_phrase:
            for i, k in enumerate(["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"]):
                TOM(o + 2 + i * .25, .5 + .4 * i / 8, k)
        continue
    if sc == "breakdown":
        S.grid(bar, "X.......X.......", lambda bt, v: S.kick(D, pc.taiko, bt, v))
        S.grid(bar, "........x.......", SN)
        if V == "valley":
            S.grid(bar, "X.......x.......", lambda bt, v: S.add("hand", hd.dum, bt, gain=v))
            S.grid(bar, "..x...x.....x...", lambda bt, v: S.add("hand", hd.tek[S.rng.integers(3)], bt, gain=v * .8, pan=.25))
        elif V == "alba":
            for i in range(0, 12, 3):
                S.add("hand", pc.tamb[S.rng.integers(4)], o + i * T, gain=.6, pan=-.35)
        elif V == "paris":
            S.grid(bar, "x...x...x...x...", lambda bt, v: S.add(D, pc.tick, bt, gain=v * .7, pan=.4))
        elif V == "tokyo":
            S.grid(bar, "x.......x...x...", lambda bt, v: S.add("hand", pc.woodblock[S.rng.integers(2)], bt, gain=v * .5, pan=.35))
        else:
            S.grid(bar, "x...x...x...x...", lambda bt, v: S.add(D, pc.tick, bt, gain=v * .6, pan=.4))
        if bar == 25:
            S.grid(bar, "-.-.o.o.x.x.xxXX", SN)
            S.add(D, reverse_cymbal(dr.crash, S.sec(2)), bar * B + 2, gain=.8)
        continue
    if bar % 4 == 0:
        S.add(D, dr.crash, o, gain=.85, pan=-.25 if bar % 8 else .25)
        if V in ("valley", "wild") and bar % 8 == 2:
            S.add("hand", hd.zill, o, gain=.5, pan=.4)
    if TRIP:
        S.grid(bar, "X.....x.X.......", K)
        S.grid(bar, "....X.......X...", SN)
        for i in range(12):
            HH(o + i * T, .8 if i % 3 == 0 else .5)
    else:
        S.grid(bar, "X.....x.X.x....." if GYM else "X.......X.x.....", K)
        S.grid(bar, "....X.......X...", SN)
        S.grid(bar, "x-o-x-o-x-o-x-o-", HH)
    if GYM and V not in ("tokyo", "transylvania"):
        S.grid(bar, "X.......X.......", lambda bt, v: S.add(D, pc.taiko, bt, gain=v * .6))
    hand_groove(bar, sc)
    if last_of_phrase:
        for i, k in enumerate(["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"]):
            TOM(o + 2 + i * .25, .5 + .4 * i / 8, k)
        S.add(D, reverse_cymbal(dr.crash, S.sec(2)), o + 2, gain=.8)

TOWN_DB = {"valley": -19.5, "alba": -19.5, "paris": -17.5, "tokyo": -19.5, "transylvania": -19.5, "wild": -20.0}[V]
S.finish(
    targets={"lead": -17.5 if V != "paris" else -21.0, "harm": -23.5, "glock": -27.5, "stabs": -21.5, "strings": -23.0,
             "bass": -18.0, "arp": -23.0, "drums": -15.5, "town": TOWN_DB, "feat": -17.5, "hand": -23.0 if V in ("alba", "wild") else -21.0, "gtr": -23.5,
             "organ": -24.0, "choir": -25.0},
    sends={"lead": .18, "harm": .2, "glock": .35, "stabs": .2, "strings": .3, "arp": .15, "town": .2, "feat": .35,
           "hand": .12, "organ": .35, "choir": .4},
    dsends={"lead": .1, "arp": .2, "feat": .12},
    ir_t60=1.9, wet_gain=0.45, sc_depth=0.25, sc_buses=("strings", "arp", "bass", "organ"), delay_beats=0.75,
    bus_fx={"strings": lambda x: lp(x, 3500), "arp": lambda x: lp(x, 5000 if TRIP else 7000), "town": lambda x: lp(x, 6500 if TRIP else 8000),
            "hand": lambda x: lp(x, 7500 if V in ("alba", "wild") else 12000)},
    air=0.15 if V in ("alba", "wild") else 0.28,
    master_rms=-13.5, glue=(-14, 1.6),
)
