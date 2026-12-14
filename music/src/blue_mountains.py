"""MushRush - "Blue Mountains" and "Malheur" (argument blue_mountains | malheur).
G major. Big open-range strings and fingerpicked acoustic guitar.
0-3 guitar intro | 4-11 violins carry the tune | 12-19 horn melody, strings swell, low drums
| 20-27 full strings tutti | 28-31 outro back to the top.
Malheur: same theme slower and darker, melody down an octave on a cello-like voice, with a deep
mossy drone under everything."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Plucked, guitar_body, Brass, Perc, Bass, supersaw_note, drone, lp)
from songlib import Song, expand, place

VARIANT = sys.argv[1] if len(sys.argv) > 1 else "blue_mountains"
MAL = VARIANT == "malheur"
S = Song(VARIANT, "Malheur" if MAL else "Blue Mountains", 80 if MAL else 96, 32, tail=7.0, seed=71 + MAL)
B = 4
PLAN = (["G", "C/G", "G", "D"] + ["G", "D/F#", "Em", "C", "G", "D", "C", "D"]
        + ["Em", "C", "G", "D", "Em", "C", "Am7", "D"] + ["G", "D/F#", "Em", "C", "G", "D", "C", "G"]
        + ["C", "G", "Am7", "D"])
CH = expand(PLAN)
GT = {  # bass, alternate bass, trebles, string voicing, low root
    "G": (43, 50, [59, 62, 67], [55, 59, 62, 67], 31), "C/G": (43, 52, [60, 64, 67], [55, 60, 64, 67], 31),
    "D": (38, 45, [57, 62, 66], [54, 57, 62, 66], 38), "D/F#": (42, 45, [57, 62, 66], [54, 57, 62, 66], 30),
    "Em": (40, 47, [59, 64, 67], [55, 59, 64, 67], 40), "C": (48, 55, [60, 64, 67], [55, 60, 64, 67], 36),
    "Am7": (45, 52, [60, 64, 67], [57, 60, 64, 67], 33),
}
MEL_A = [
    [(0, 1, 71), (1, 1, 74), (2, 2, 79)], [(0, 1.5, 78), (1.5, .5, 76), (2, 2, 74)],
    [(0, 1, 71), (1, 1, 74), (2, 1, 76), (3, 1, 79)], [(0, 3, 76), (3, 1, 72)],
    [(0, 1, 71), (1, 1, 74), (2, 2, 79)], [(0, 1.5, 81), (1.5, .5, 79), (2, 2, 78)],
    [(0, 1, 76), (1, 1, 79), (2, 1, 76), (3, 1, 72)], [(0, 4, 74)],
]
MEL_A2 = MEL_A[:7] + [[(0, 4, 79)]]
MEL_B = [
    [(0, 2, 71), (2, 1, 67), (3, 1, 71)], [(0, 2, 72), (2, 2, 67)], [(0, 1, 71), (1, 1, 74), (2, 2, 79)],
    [(0, 3, 78), (3, 1, 74)], [(0, 2, 76), (2, 1, 74), (3, 1, 71)], [(0, 2, 72), (2, 1, 76), (3, 1, 79)],
    [(0, 2, 81), (2, 1, 79), (3, 1, 76)], [(0, 4, 78)],
]


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 12 else "b" if bar < 20 else "a2" if bar < 28 else "outro"


gtr = Plucked(t60=3.5 if not MAL else 2.2, bright=0.55 if not MAL else 0.35, pick=0.16, excite_lp=6500 if not MAL else 3500,
              body=guitar_body, maxdur=4.0, damp=0.12, seed=13)
horn = Brass(bright=0.7 if not MAL else 0.45)
pc = Perc()
bass = Bass()

# ---------------------------------------------------------- fingerpicked guitar
for s, d, name, bar in CH:
    b1, b2, tr, voi, low = GT[name]
    sc = sect(bar)
    seq = [b1, tr[0], b2, tr[1], b1, tr[2], b2, tr[1]]
    v = {"intro": .8, "a": .65, "b": .55, "a2": .7, "outro": .75}[sc]
    for i, n in enumerate(seq):
        dur = S.sec(2.0 if i % 2 == 0 else 1.0)
        S.add("gtr", gtr.note(n, v * (1.0 if i % 2 == 0 else .75), dur), s + i * .5, pan=-.3, ms=7)
    if sc == "a2" and not MAL:  # a second guitar strums on 1 and the "and" of 2
        for off, sv in ((0, .7), (1.5, .5), (2.5, .55)):
            for k, n in enumerate([b1 + 12] + tr):
                S.add("gtr", gtr.note(n, sv, S.sec(1.4)), s + off + k * 0.012, pan=.4)

# ---------------------------------------------------------- strings bed, low strings, mossy drone
for s, d, name, bar in CH:
    b1, b2, tr, voi, low = GT[name]
    sc = sect(bar)
    g = {"intro": .45, "a": .7, "b": .95, "a2": 1.0, "outro": .6}[sc]
    for n in voi:
        S.add2("strings", supersaw_note(n - (12 if MAL else 0), S.sec(d), voices=5, spread=11, a=.9, r=1.5, vib=6, seed=n + bar), s, gain=g)
    S.add2("lowstr", supersaw_note(low + 12, S.sec(d), voices=3, spread=6, a=.7, r=1.2, seed=bar), s, gain=g)
if MAL:
    for bar in range(0, 32, 4):
        S.add2("moss", drone(31, S.sec(4 * B * S.spb / S.spb), seed=bar, cutoff=260, voices=4, spread=9, a=3, r=4), bar * B, gain=1.0)
        S.add2("moss", drone(38, S.sec(4 * B), seed=bar + 1, cutoff=200, voices=3, spread=6, a=4, r=4), bar * B + 1, gain=.5)
    for s, d, name, bar in CH:
        if bar >= 4:
            S.add("bass", bass.note(GT[name][4] + 12, .35, S.sec(3.8)), s)


# ---------------------------------------------------------- melodies
def bow(m, d, vib=14, a=.18, voices=5):
    return supersaw_note(m, S.sec(d) * .97, voices=voices, spread=8, a=a, r=.8, vib=vib, seed=m * 5)


shift = -12 if MAL else 0
for b, d, m in place(MEL_A, 4):
    S.add2("melody", bow(m + shift, d, voices=3 if MAL else 5), b, pan=.1)
for b, d, m in place(MEL_B, 12):
    S.add("horn", horn.note(m - 12, .8, S.sec(d) * .97), b, pan=-.15)
    if MAL:
        S.add2("melody", bow(m - 12, d, voices=3, a=.3), b, pan=.2, gain=.4)
for b, d, m in place(MEL_A2, 20):
    S.add2("melody", bow(m + shift, d, voices=3 if MAL else 5), b, pan=.1)
    S.add2("melody", bow(m + shift - 12, d, voices=3), b, pan=-.2, gain=.6)
    if not MAL:
        S.add2("melody", bow(m + 12, d, a=.25), b, pan=.3, gain=.35)

# ---------------------------------------------------------- percussion
D = "perc"
for bar in range(32):
    sc = sect(bar)
    if sc in ("intro", "outro", "a"):
        if sc == "a":
            S.grid(bar, "--o---o---o---o-", lambda bt, v: S.add(D, pc.brush[S.rng.integers(4)], bt, gain=v, pan=.35, ms=5))
        continue
    if MAL:
        S.grid(bar, "--o---o---o---o-", lambda bt, v: S.add(D, pc.brush[S.rng.integers(4)], bt, gain=v * .8, pan=.35, ms=5))
        S.grid(bar, "X...............", lambda bt, v: S.add(D, pc.taiko, bt, gain=v * .45))
        continue
    S.grid(bar, "X.......x.....o.", lambda bt, v: S.add(D, pc.taiko, bt, gain=v * .75))
    S.grid(bar, "--o---o---o---o-", lambda bt, v: S.add(D, pc.brush[S.rng.integers(4)], bt, gain=v, pan=.35, ms=5))
    S.grid(bar, "....x.......x...", lambda bt, v: S.add(D, pc.rim, bt, gain=v * .5, pan=-.2, ms=3))
    if bar in (19, 27):
        S.grid(bar, "........o.o.x.xx", lambda bt, v: S.add(D, pc.smalldrum, bt, gain=v * .6, pan=-.1))

if MAL:
    targets = {"gtr": -21.0, "strings": -24.0, "lowstr": -24.0, "melody": -19.5, "horn": -21.0, "moss": -21.5,
               "bass": -26.0, "perc": -25.0}
else:
    targets = {"gtr": -20.0, "strings": -22.5, "lowstr": -24.0, "melody": -18.0, "horn": -19.0, "perc": -21.0}
S.finish(
    targets=targets,
    sends={"gtr": .2, "strings": .4, "lowstr": .2, "melody": .35, "horn": .35, "perc": .25, "moss": .15},
    ir_t60=3.0, wet_gain=0.6, sc_depth=0.0, master_rms=-15.0 if not MAL else -16.5,
    bus_fx={"strings": lambda x: lp(x, 3400 if not MAL else 1600), "lowstr": lambda x: lp(x, 700),
            "melody": lambda x: lp(x, 4200 if not MAL else 2200)},
    glue=(-16, 1.5), air=0.25 if not MAL else 0.1,
)
