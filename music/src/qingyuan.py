"""MushRush - "Qingyuan": guzheng-style zither and dizi-style flute over gentle percussion.
D major pentatonic, 92 BPM, 32 bars.
0-3 intro (zither arpeggios, glissando) | 4-11 flute melody | 12-19 zither melody with bends, flute counterline
| 20-27 flute + zither together, fuller | 28-31 outro, glissando back to the top."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Zither, Flute, Bass, Bell, Perc, supersaw_note, lp)
from songlib import Song, expand, place

S = Song("qingyuan", "Qingyuan", 92, 32, seed=31)
B = 4
PLAN = (["D", "D", "Bm", "A"] + ["D", "Bm", "G", "A", "D", "Bm", "Em7", "A"]
        + ["G", "A", "F#m7", "Bm", "G", "A", "Bm", "A"] + ["D", "Bm", "G", "A", "D", "Bm", "Em7", "A"]
        + ["D", "Bm", "G", "A"])
CH = expand(PLAN)
ACC = {"D": [50, 57, 62, 64, 66], "Bm": [47, 54, 59, 62, 66], "G": [43, 50, 55, 59, 62], "A": [45, 52, 57, 59, 64],
       "Em7": [40, 47, 50, 55, 59], "F#m7": [42, 49, 54, 57, 61]}
PAD = {"D": [57, 62, 66, 69], "Bm": [59, 62, 66, 69], "G": [59, 62, 67, 71], "A": [57, 59, 64, 69],
       "Em7": [59, 62, 64, 67], "F#m7": [57, 61, 64, 66]}
PENTA = [n for n in range(50, 90) if n % 12 in (2, 4, 6, 9, 11)]


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 12 else "b" if bar < 20 else "a2" if bar < 28 else "outro"


zh = Zither()
dizi = Flute(membrane=0.25, breath=0.16)
bass = Bass()
bell = Bell(length=3.0, bright=1.2)
pc = Perc()

# ---------------------------------------------------------- zither accompaniment + glissandi
ARP = [0, 1, 2, 3, 4, 3, 2, 1]
for s, d, name, bar in CH:
    sc = sect(bar)
    v = {"intro": .6, "a": .45, "b": .35, "a2": .5, "outro": .55}[sc]
    for i in range(8):
        n = ACC[name][ARP[i]] + (12 if sc in ("intro", "outro") and i % 2 else 0)
        S.add("zacc", zh.note(n, v * (1 if i % 4 == 0 else .8), S.sec(1.5)), s + i * .5, pan=-0.25 + 0.1 * (i % 3), ms=6)


def gliss(beat, lo=62, hi=88, span=.6, v=.5):
    notes = [n for n in PENTA if lo <= n <= hi]
    for i, n in enumerate(notes):
        S.add("zacc", zh.note(n, v * (.5 + .5 * i / len(notes)), .6), beat + span * i / len(notes), pan=-0.3 + 0.6 * i / len(notes))


for beat in (3 * B + 3, 11 * B + 3.3, 19 * B + 3, 31 * B + 3):
    gliss(beat)

# ---------------------------------------------------------- melodies
MEL_A = [
    [(0, 2, 74), (2, .5, 76), (2.5, .5, 78), (3, 1, 81)], [(0, 1.5, 78), (1.5, .5, 76), (2, 2, 74)],
    [(0, 1, 71), (1, 1, 74), (2, 1, 76), (3, 1, 74)], [(0, 3, 76), (3, .5, 74), (3.5, .5, 71)],
    [(0, 1.5, 69), (1.5, .5, 71), (2, 1, 74), (3, 1, 78)], [(0, 2, 81), (2, 1, 78), (3, 1, 76)],
    [(0, 1, 74), (1, 1, 76), (2, .5, 74), (2.5, .5, 71), (3, 1, 69)], [(0, 4, 76)],
]
# (beat, dur, midi, press-bend from a tone below?)
MEL_B = [
    [(0, 1, 71, 0), (1, 1, 74, 0), (2, 2, 78, 2)], [(0, 1, 76, 0), (1, 1, 74, 0), (2, 2, 69, 0)],
    [(0, 1, 69, 0), (1, 1, 73, 2), (2, 2, 76, 0)], [(0, 2, 74, 2), (2, 1, 71, 0), (3, 1, 69, 0)],
    [(0, 1, 71, 0), (1, 1, 74, 0), (2, 1, 78, 0), (3, 1, 81, 0)], [(0, 2, 83, 2), (2, 1, 81, 0), (3, 1, 76, 0)],
    [(0, 1.5, 78, 0), (1.5, .5, 76, 0), (2, 1, 74, 0), (3, 1, 71, 0)], [(0, 4, 76, 2)],
]
for bar0, vel in ((4, .85), (20, .9)):
    for b, d, m in place(MEL_A, bar0):
        S.add("dizi", dizi.note(m, vel, S.sec(d) * .95, scoop=1.0 if d >= 1.5 else 0), b, pan=0.1)
for b, d, m in place(MEL_A, 20):  # zither doubles an octave down in A'
    S.add("zmel", zh.note(m - 12, .7, S.sec(d), vib=25 if d >= 1.5 else 0), b, pan=-0.1, ms=4)
for i, bar in enumerate(MEL_B):
    for b, d, m, bend in bar:
        start = m - bend
        S.add("zmel", zh.note(start, .95, S.sec(d), bend=bend, bend_at=0.06, vib=35 if d >= 2 else 0), (12 + i) * B + b, pan=-0.05, ms=4)
for i, m in enumerate([74, 73, 69, 66, 71, 73, 74, 76]):
    S.add("dizi", dizi.note(m, .5, S.sec(3.8)), (12 + i) * B, pan=0.35)

# ---------------------------------------------------------- pad + bass
for s, d, name, bar in CH:
    sc = sect(bar)
    g = {"intro": .5, "a": .55, "b": .6, "a2": .75, "outro": .5}[sc]
    for n in PAD[name]:
        S.add2("pad", supersaw_note(n, S.sec(d), voices=3, spread=8, a=1.0, r=1.4, vib=5, seed=n + bar), s, gain=g)
    if 4 <= bar < 28:
        for k in range(2):
            S.add("bass", bass.note(ACC[name][0], .4, S.sec(1.9)), s + 2 * k)

# ---------------------------------------------------------- gentle percussion
D = "perc"
for bar in range(32):
    sc = sect(bar)
    if bar % 4 == 0:
        S.add(D, bell.note(93, .35), bar * B, pan=0.4)
    if sc in ("intro", "outro"):
        S.grid(bar, "....o.......o...", lambda bt, v: S.add(D, pc.woodblock[0], bt, gain=v * .6, pan=.3))
        continue
    S.grid(bar, "....x.......x...", lambda bt, v: S.add(D, pc.woodblock[1], bt, gain=v * .7, pan=.3, ms=3))
    S.grid(bar, "X.....o.x...-.o.", lambda bt, v: S.add(D, pc.smalldrum, bt, gain=v * .7, pan=-.2, ms=4))
    if sc in ("b", "a2"):
        S.grid(bar, "X.......o.......", lambda bt, v: S.kick(D, pc.taiko, bt, gain=v * .55))
        S.grid(bar, "--o---o---o---o-", lambda bt, v: S.add(D, pc.brush[S.rng.integers(4)], bt, gain=v, pan=-.35, ms=5))

S.finish(
    targets={"zacc": -22.0, "zmel": -18.5, "dizi": -18.5, "pad": -27.0, "bass": -23.0, "perc": -21.0},
    sends={"zacc": .3, "zmel": .3, "dizi": .35, "pad": .4, "perc": .25},
    dsends={"dizi": .12, "zmel": .1},
    ir_t60=2.8, wet_gain=0.6, sc_depth=0.0, master_rms=-15.5,
    bus_fx={"pad": lambda x: lp(x, 2200)},
)
