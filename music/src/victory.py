"""Victory: a short brass fanfare that plays once, then a gentle loop while the battle wraps up.

D major, 126 BPM. Bars 0-1 are the fanfare (they play once): a triplet pickup on D, then the rising
D-F#-A-D call and a held high D under a crash. Bars 2-9 loop: a light, happy version of the
Johnston BioLab tune's opening (piano, pluck arp, soft strings, brushes).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (Piano, Pluck, Bass, Lead, Brass, Glock, Drums, Perc, supersaw_note, lp)
from songlib import Song, expand, place

S = Song("victory", "Victory", 126, 10, seed=91, intro_bars=2)
B = 4
PLAN = ["D", "D", "D", "A/C#", "Bm", "G", "Em", "A", "D", "A"]
VOI = {"D": [62, 66, 69, 74], "A/C#": [61, 64, 69, 73], "Bm": [62, 66, 71, 74], "G": [62, 67, 71, 74],
       "Em": [64, 67, 71, 76], "A": [61, 64, 69, 76]}
ROOT = {"D": 38, "A/C#": 37, "Bm": 35, "G": 31, "Em": 40, "A": 33}

FANFARE = [(0, 1 / 3, 74), (1 / 3, 1 / 3, 74), (2 / 3, 1 / 3, 74), (1, 1, 78), (2, 1, 81), (3, 1, 86), (4, 4, 86)]
# the loop: the Johnston tune's first phrase, relaxed, with its own close
MEL = [
    [(0, 1.5, 78), (1.5, .5, 76), (2, 1, 74), (3, 1, 69)],
    [(0, 1.5, 76), (1.5, .5, 74), (2, 1, 73), (3, 1, 69)],
    [(0, 1.5, 74), (1.5, .5, 73), (2, 1, 71), (3, 1, 66)],
    [(0, 1, 67), (1, 1, 71), (2, 1, 74), (3, 1, 79)],
    [(0, 1.5, 78), (1.5, .5, 79), (2, 1, 81), (3, 1, 78)],
    [(0, 1, 76), (1, 1, 74), (2, 1, 73), (3, 1, 76)],
    [(0, 3, 74), (3, 1, 69)],
    [(0, 1, 71), (1, 1, 73), (2, 1, 76), (3, 1, 73)],
]

piano = Piano(seed=3)
lead = Lead(bright=0.9)
brass = Brass(bright=1.3)
arp = Pluck(width=0.3)
bass = Bass()
glock = Glock()
dr = Drums(seed=91)
pc = Perc()

# ---- fanfare
for b, d, m in FANFARE:
    S.add("brass", brass.note(m, .95, S.sec(d) * .95), b, pan=-.15)
    S.add("brass", brass.note(m - 12, .85, S.sec(d) * .95), b, pan=.15)
for b, d, m in FANFARE[3:]:
    S.add("glock", glock.note(m + 12, .5), b)
for i in range(12):  # taiko roll into the downbeat of bar 1
    S.add("drums", pc.taiko, i / 3, gain=.25 + .5 * i / 12)
S.add("drums", dr.crash, 4, gain=1.0)
S.kick("drums", dr.kick, 4, 1.0)
for n in [62, 66, 69, 74, 78]:
    S.add2("strings", supersaw_note(n, S.sec(4), voices=5, spread=12, a=.05, r=1.0, vib=6, seed=n), 4, gain=.6)
    S.add("stabs", brass.note(n, .9, S.sec(3.5)), 4, pan=.2, gain=.5)
S.add("bass", bass.note(38, .9, S.sec(3.5)), 4)
for n in [50, 62]:
    S.add("piano", piano.note(n, .8, S.sec(3.5)), 4)

# ---- loop
CH = expand(PLAN)
for s, d, name, bar in CH:
    if bar < 2:
        continue
    voi = VOI[name]
    for n in voi[:3]:
        S.add2("strings", supersaw_note(n, S.sec(d), voices=4, spread=10, a=.4, r=.8, seed=n + bar), s, gain=.45)
    S.add("bass", bass.note(ROOT[name], .7, S.sec(1.8)), s)
    S.add("bass", bass.note(ROOT[name] + 7, .55, S.sec(1.8)), s + 2)
    tones = [n + 12 for n in voi]
    for i in range(8):
        S.add("arp", arp.note(tones[[0, 1, 2, 3, 2, 1, 2, 3][i]], .6), s + i * .5, pan=.3 if i % 2 else -.3)
    for off in (1, 3):  # off-beat piano chords
        for n in voi[1:]:
            S.add("piano", piano.note(n, .45, S.sec(.5)), s + off, pan=.15, ms=3)
    S.grid(bar, "X.......x.......", lambda bt, v: S.kick("drums", dr.kick, bt, v * .7))
    S.grid(bar, "....x.......x...", lambda bt, v: S.add("drums", dr.snare[S.rng.integers(4)], bt, gain=v * .5, ms=3))
    S.grid(bar, "x-x-x-x-x-x-x-x-", lambda bt, v: S.add("drums", dr.shaker[S.rng.integers(4)], bt, gain=v * .7, pan=.3, ms=4))
for b, d, m in place(MEL, 2):
    S.add2("lead", lead.note(m, .75, S.sec(d) * .9), b)
    S.add("piano", piano.note(m, .6, S.sec(d)), b, pan=-.05)

S.finish(
    targets={"brass": -16.5, "stabs": -23.0, "glock": -26.0, "lead": -19.0, "piano": -21.0, "arp": -24.0,
             "strings": -23.0, "bass": -20.5, "drums": -19.0},
    sends={"brass": .3, "glock": .35, "lead": .2, "piano": .25, "strings": .3, "arp": .15},
    dsends={"arp": .2},
    ir_t60=2.0, wet_gain=0.5, sc_depth=0.15, sc_buses=("strings",), delay_beats=0.75,
    bus_fx={"strings": lambda x: lp(x, 4000)},
    master_rms=-15.0, glue=(-15, 1.5), preview_extra=16.0,
)
