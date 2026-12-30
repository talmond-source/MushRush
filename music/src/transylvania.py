"""MushRush - "Transylvania": a spooky minor-key waltz for harpsichord and cimbalom.
D minor with Hungarian-minor turns (G#, C#), 3/4, 108 BPM, 40 bars.
0-3 intro (clock ticks, low organ, church bell, harpsichord ostinato) | 4-19 cimbalom melody over harpsichord
| 20-27 harpsichord melody with a choir and organ, cimbalom arpeggios | 28-35 everything: cimbalom tune with a violin,
low strings and drums | 36-39 outro, the harpsichord alone with the clock."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Bell, Perc, supersaw_note, drone, lp, hp, secs)
from synth_ext import make_harpsichord, make_cimbalom, Hand, choir, organ, tremolo
from songlib import Song, expand, place

S = Song("transylvania", "Transylvania", 108, 40, beats_per_bar=3, tail=8.0, seed=141)
B = 3
A = ["Dm", "Dm", "A7", "A7", "Dm", "Dm", "Gm", "Gm", "Bb", "Bb", "E7", "E7", "Dm", "Gm", "A7", "A7"]
PLAN = (["Dm", "Dm", "Dm", "A7"] + A + ["Bb", "Bb", "Gm", "Gm", "Dm", "Dm", "E7", "A7"] + A[:8]
        + ["Dm", "Gm", "A7", "A7"])
CH = expand(PLAN, 3)
VOI = {"Dm": [50, 57, 62, 65], "A7": [45, 52, 55, 61], "Gm": [43, 50, 55, 58], "Bb": [46, 53, 58, 62], "E7": [40, 47, 50, 56]}
PAD = {"Dm": [57, 62, 65, 69], "A7": [55, 57, 61, 64], "Gm": [55, 58, 62, 67], "Bb": [53, 58, 62, 65], "E7": [56, 59, 62, 64]}
ROOT = {"Dm": 38, "A7": 33, "Gm": 31, "Bb": 34, "E7": 28}


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 20 else "b" if bar < 28 else "a2" if bar < 36 else "outro"


MEL_A = [
    [(0, 1, 74), (1, 1, 77), (2, 1, 81)], [(0, 2, 82), (2, 1, 81)], [(0, 1, 80), (1, 1, 81), (2, 1, 76)], [(0, 3, 73)],
    [(0, 1, 74), (1, 1, 77), (2, 1, 81)], [(0, 1, 86), (1, 1, 85), (2, 1, 86)], [(0, 2, 82), (2, 1, 79)], [(0, 3, 74)],
    [(0, 1, 77), (1, 1, 74), (2, 1, 70)], [(0, 1, 74), (1, 1, 77), (2, 1, 82)], [(0, 2, 80), (2, 1, 77)],
    [(0, 1, 76), (1, 1, 74), (2, 1, 71)], [(0, 1, 77), (1, 1, 76), (2, 1, 74)], [(0, 1, 70), (1, 1, 74), (2, 1, 79)],
    [(0, 2, 77), (2, 1, 76)], [(0, 1, 73), (1, 1, 76), (2, 1, 79)],
]
MEL_B = [
    [(0, 2, 77), (2, 1, 74)], [(0, 3, 70)], [(0, 1, 70), (1, 1, 74), (2, 1, 79)], [(0, 2, 77), (2, 1, 74)],
    [(0, 1, 77), (1, 1, 81), (2, 1, 86)], [(0, 2, 84), (2, 1, 81)], [(0, 1, 80), (1, 1, 77), (2, 1, 76)], [(0, 3, 73)],
]

hpsi = make_harpsichord(seed=31)
cimb = make_cimbalom(seed=32)
bell = Bell(length=10.0, bright=0.6)
pc = Perc()
hd = Hand(seed=33)


def cimb_line(events, vel=.85, pan=.15, bus="cimb"):
    for b, d, m in events:
        if d >= 2:
            for off, w in tremolo(cimb, m, vel * .7, d * .95, S.spb, rate=1 / 6, accent=1.3):
                S.add(bus, w, b + off, pan=pan, ms=2)
        else:
            S.add(bus, cimb.note(m, vel, S.sec(d)), b, pan=pan, ms=3)


cimb_line(place(MEL_A, 4, 3))
cimb_line(place(MEL_A[:8], 28, 3), vel=.9)
for b, d, m in place(MEL_B, 20, 3):
    S.add("hmel", hpsi.note(m, .9, S.sec(d)), b, pan=-.1, ms=3)
    S.add("hmel", hpsi.note(m - 12, .55, S.sec(d)), b, pan=-.2, ms=3)
for b, d, m in place(MEL_A[:8], 28, 3):  # the violin joins the cimbalom in A'
    S.add2("violin", supersaw_note(m, S.sec(d) * .97, voices=3, spread=5, a=.08, r=.5, vib=18, seed=m * 3), b, gain=1.0)

# ---------------------------------------------------------- harpsichord ostinato (8ths), cimbalom arpeggios in B
PAT = [0, 1, 2, 3, 2, 1]
for s, d, name, bar in CH:
    sc = sect(bar)
    v = VOI[name]
    if sc == "b":
        for k in range(6):
            S.add("cimbacc", cimb.note(v[PAT[k]] + 12, .5 if k else .65, S.sec(.6)), s + k * .5, pan=.35, ms=3)
        continue
    vel = {"intro": .55, "a": .6, "a2": .7, "outro": .55}[sc]
    if sc == "intro" and bar < 1:
        continue
    for k in range(6):
        S.add("hacc", hpsi.note(v[PAT[k]], vel * (1 if k == 0 else .8), S.sec(.45)), s + k * .5, pan=-.3, ms=3)

# ---------------------------------------------------------- organ, choir, low strings
for s, d, name, bar in CH:
    sc = sect(bar)
    if sc in ("intro", "outro") or (sc == "a" and bar % 2 == 0):
        S.add("organ", organ(ROOT[name] + 12, S.sec(d * (2 if sc == "a" else 1)), a=.4, r=1.0, bright=.4), s, gain=.8)
    if sc == "b":
        S.add("organ", organ(ROOT[name] + 12, S.sec(d), a=.2, r=.8, bright=.8), s, gain=.9)
        for n in PAD[name]:
            S.add2("choir", choir(n, S.sec(d), a=.6, r=1.2, seed=n + bar, vowel=(650, 1100)), s, gain=.8)
            S.add("organ", organ(n, S.sec(d), a=.2, r=.8, bright=.6), s, gain=.3)
    if sc == "a2":
        S.add2("lowstr", supersaw_note(ROOT[name] + 12, S.sec(d), voices=3, spread=6, a=.3, r=.8, seed=bar), s)
        S.add2("lowstr", supersaw_note(ROOT[name], S.sec(d), voices=2, spread=4, a=.3, r=.8, seed=bar + 9), s, gain=.6)
        for n in PAD[name]:
            S.add2("choir", choir(n, S.sec(d), a=.5, r=1.0, seed=n + bar + 99, vowel=(450, 800)), s, gain=.45)
S.add2("drone", drone(26, S.sec(4 * B * S.spb / S.spb), seed=3, cutoff=200, a=2, r=3), 0, gain=.8)
S.add2("drone", drone(26, S.sec(4 * B), seed=4, cutoff=200, a=2, r=3), 36 * B, gain=.8)

# ---------------------------------------------------------- clock, bells, drums
D = "perc"
for bar in range(40):
    sc = sect(bar)
    o = bar * B
    if sc in ("intro", "outro"):
        for k in range(3):
            S.add(D, pc.tick if k % 2 == 0 else pc.rim * .5, o + k, gain=.6, pan=.45)
    if sc == "a2":
        S.kick(D, pc.taiko, o, gain=.8 if bar % 2 == 0 else .55)
        S.add(D, hd.tek[S.rng.integers(3)], o + 1, gain=.4, pan=.3, ms=3)
        S.add(D, hd.tek[S.rng.integers(3)], o + 2, gain=.4, pan=.3, ms=3)
        if bar == 35:
            for i in range(6):
                S.add(D, pc.taiko, o + i * .5, gain=.3 + .4 * i / 6)
    if sc == "a" and bar % 4 == 0:
        S.add(D, hd.frame, o, gain=.5)
for bar in (0, 2, 36, 38):
    S.add("bells", bell.note(50, .8), bar * B, pan=-.3)
S.add("bells", bell.note(50, .6), 20 * B, pan=-.3)

# ---------------------------------------------------------- night wind
L = S.b2s(S.loop_beats)
rng = np.random.default_rng(25)
spec = np.fft.rfft(rng.standard_normal(L))
f = np.fft.rfftfreq(L, 1 / SR)
spec *= np.exp(-((np.log(np.maximum(f, 1)) - np.log(600)) ** 2) / 0.35)
w = np.fft.irfft(spec, L)
t = np.arange(L) / L
wind = np.zeros((2, S.N))
wind[0, :L] = w * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * t) ** 2)
wind[1, :L] = np.roll(w, secs(0.5)) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * t + 1) ** 2)
S.extra["wind"] = wind

S.finish(
    targets={"cimb": -18.0, "hmel": -19.0, "violin": -21.0, "hacc": -21.5, "cimbacc": -23.0, "organ": -25.0, "choir": -25.0,
             "lowstr": -24.0, "drone": -27.0, "perc": -22.0, "bells": -24.0, "wind": -33.0},
    sends={"cimb": .25, "hmel": .25, "violin": .3, "hacc": .2, "cimbacc": .25, "organ": .5, "choir": .5, "lowstr": .2,
           "perc": .3, "bells": .5},
    dsends={"cimb": .06},
    ir_t60=3.6, wet_gain=0.6, sc_depth=0.0, delay_beats=1.0, master_rms=-15.5,
    bus_fx={"lowstr": lambda x: lp(x, 800), "violin": lambda x: lp(x, 5000), "choir": lambda x: lp(x, 4000)},
)
