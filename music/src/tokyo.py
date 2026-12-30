"""MushRush - "Tokyo": a koto-style melody over a soft city beat.
D minor (melody in the miyako-bushi scale A Bb D E F), 84 BPM, 32 bars.
0-3 intro (electric piano, city sounds, koto glissando) | 4-11 koto melody, beat comes in
| 12-19 shakuhachi-style flute melody, koto arpeggios | 20-27 koto and flute together, fuller beat
| 28-31 outro, beat drops out, crosswalk chirps."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Zither, Flute, Bass, Bell, supersaw_note, lp, hp, secs)
from synth_ext import EP, SoftKit, Hand
from songlib import Song, expand, place

S = Song("tokyo", "Tokyo", 84, 32, tail=6.0, seed=131)
B = 4
A = ["Dm9", "Bbmaj7", "Gm9", "A7sus", "Dm9", "Bbmaj7", "Gm9", "A7"]
PLAN = (["Dm9", "Bbmaj7", "Gm9", "A7sus"] + A + ["Bbmaj7", "C", "Am7", "Dm9", "Gm9", "A7sus", "Bbmaj7", "A7"] + A
        + ["Dm9", "Bbmaj7", "Gm9", "A7sus"])
CH = expand(PLAN)
VOI = {"Dm9": [53, 57, 60, 64], "Bbmaj7": [53, 57, 58, 62], "Gm9": [50, 53, 57, 58], "A7sus": [52, 55, 57, 62],
       "A7": [52, 55, 57, 61], "C": [52, 55, 60, 64], "Am7": [52, 55, 57, 60]}
ROOT = {"Dm9": 38, "Bbmaj7": 34, "Gm9": 43, "A7sus": 33, "A7": 33, "C": 36, "Am7": 33}
MIYAKO = [n for n in range(50, 100) if n % 12 in (9, 10, 2, 4, 5)]


def sect(bar):
    return "intro" if bar < 4 else "a" if bar < 12 else "b" if bar < 20 else "a2" if bar < 28 else "outro"


koto = Zither()
shaku = Flute(breath=0.34)
ep = EP(bright=0.8)
bass = Bass()
bell = Bell(length=4.0, bright=1.1)
kit = SoftKit(seed=5)
hd = Hand(seed=6)

# (beat, dur, midi, press bend in semitones from below)
MEL_A = [
    [(0, 1.5, 74, 0), (1.5, .5, 76, 0), (2, 1, 77, 0), (3, 1, 76, 0)], [(0, 2, 74, 1), (2, 1, 70, 0), (3, 1, 69, 0)],
    [(0, 1, 70, 0), (1, 1, 74, 0), (2, 1.5, 76, 2), (3.5, .5, 74, 0)], [(0, 4, 69, 0)],
    [(0, 1, 81, 0), (1, 1, 77, 0), (2, 1, 76, 0), (3, 1, 74, 0)], [(0, 1.5, 77, 1), (1.5, .5, 76, 0), (2, 2, 74, 0)],
    [(0, 1, 70, 0), (1, .5, 69, 0), (1.5, .5, 70, 0), (2, 2, 74, 2)], [(0, 3, 76, 2), (3, 1, 73, 0)],
]
MEL_B = [
    [(0, 3, 74), (3, 1, 72)], [(0, 2, 76), (2, 2, 67)], [(0, 3, 69), (3, 1, 72)], [(0, 4, 74)],
    [(0, 2, 70), (2, 1, 72), (3, 1, 74)], [(0, 3, 76), (3, 1, 74)], [(0, 2, 77), (2, 2, 74)], [(0, 4, 73)],
]


def koto_line(bar0, vel=.9, oct=0):
    for i, bar in enumerate(MEL_A):
        for b, d, m, bend in bar:
            S.add("koto", koto.note(m - bend + oct, vel, S.sec(d), bend=bend, bend_at=0.08, vib=30 if d >= 2 else 0),
                  (bar0 + i) * B + b, pan=-.1, ms=5)


def gliss(beat, lo=62, hi=88, span=.7, v=.45, down=False):
    notes = [n for n in MIYAKO if lo <= n <= hi]
    if down:
        notes = notes[::-1]
    for i, n in enumerate(notes):
        S.add("kacc", koto.note(n, v * (.5 + .5 * i / len(notes)), .6), beat + span * i / len(notes), pan=-.4 + .8 * i / len(notes))


koto_line(4)
koto_line(20, vel=.95)
for b, d, m in place(MEL_B, 12):
    S.add("shaku", shaku.note(m, .85, S.sec(d) * .95, scoop=1.5 if d >= 2 else .5), b, pan=.1)
for i, m in enumerate([69, 70, 74, 69, 74, 77, 70, 76]):  # flute long-tone counterline in A'
    S.add("shaku", shaku.note(m - 12 if m > 72 else m, .45, S.sec(3.6), scoop=1.0), (20 + i) * B, pan=.35)
for beat in (3 * B + 2.5, 11 * B + 3.2, 27 * B + 3, 30 * B):
    gliss(beat)
gliss(31 * B + 2, down=True, v=.35)
# koto arpeggios in B
for s, d, name, bar in CH:
    if sect(bar) == "b":
        tones = sorted({n for n in MIYAKO if 62 <= n <= 77 and n % 12 in {v % 12 for v in VOI[name]} | {2, 9}})[:5]
        for k in range(8):
            S.add("kacc", koto.note(tones[[0, 2, 1, 3, 2, 4, 3, 1][k] % len(tones)], .45 if k % 2 else .55, S.sec(.9)),
                  s + k * .5 + (.06 if k % 2 else 0), pan=-.35, ms=4)

# ---------------------------------------------------------- electric piano chords, sub bass
for s, d, name, bar in CH:
    sc = sect(bar)
    v = {"intro": .55, "a": .6, "b": .55, "a2": .65, "outro": .5}[sc]
    hits = [(0, 1.4), (1.5, .45), (2.5, 1.4)] if sc in ("a", "b", "a2") else [(0, 3.8)]
    for off, ln in hits:
        for i, n in enumerate(VOI[name]):
            S.add2("ep", ep.note(n, v * (1 if off == 0 else .8), S.sec(ln)), s + off + i * .015, gain=1)
    if sc in ("a", "b", "a2"):
        r = ROOT[name] + 12 if ROOT[name] < 36 else ROOT[name]
        for off, ln in ((0, 1.4), (1.75, .2), (2.5, 1.2)):
            S.add("bass", bass.note(r, .6, S.sec(ln)), s + off)
    else:
        S.add("bass", bass.note(ROOT[name] + 12 if ROOT[name] < 36 else ROOT[name], .4, S.sec(3.8)), s)
# soft high strings in A'
for s, d, name, bar in CH:
    if sect(bar) == "a2":
        for n in VOI[name]:
            S.add2("pad", supersaw_note(n + 12, S.sec(d), voices=4, spread=9, a=1.0, r=1.5, vib=5, seed=n + bar), s, gain=.5)

# ---------------------------------------------------------- soft city beat (lightly swung 8ths)
D = "drums"
SW = .07


def hat(bt, v):
    sw = SW if round(bt * 2) % 2 else 0
    S.add(D, kit.hat[S.rng.integers(5)], bt + sw, gain=v * .9, pan=.3, ms=4)


for bar in range(32):
    sc = sect(bar)
    if sc in ("intro", "outro"):
        continue
    S.grid(bar, "X.........x.....", lambda bt, v: S.kick(D, kit.kick, bt, gain=v))
    if bar % 2 == 1:
        S.grid(bar, ".......o........", lambda bt, v: S.kick(D, kit.kick, bt + SW, gain=v * .7))
    S.grid(bar, "....x.......x...", lambda bt, v: S.add(D, kit.snare[S.rng.integers(3)] if sc == "a2" else kit.rim[S.rng.integers(2)],
                                                       bt, gain=v, ms=4))
    S.grid(bar, "x.o.x.o.x.o.x.oo" if sc == "a2" else "o.-.o.-.o.-.o.-.", hat, step=.25)
    if sc == "a2" and bar % 4 == 3:
        S.add(D, kit.ohat, bar * B + 3.5 + SW, gain=.6, pan=.3)
    if sc in ("b", "a2"):
        S.grid(bar, "......-.......-.", lambda bt, v: S.add(D, hd.shaker[S.rng.integers(4)], bt, gain=v, pan=-.4))

# ---------------------------------------------------------- city: crosswalk chirps, temple bell, vinyl dust
def chirp(f0, f1, dur=.09):
    t = np.arange(secs(dur)) / SR
    f = np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) * .3


cw = np.concatenate([chirp(2600, 3400), np.zeros(secs(.05)), chirp(2600, 3400)])
for bar in (0, 2, 28, 30):
    for k in range(3):
        S.add("city", cw, bar * B + 1 + k * 1.0, pan=.55, gain=.6)
S.add("city", bell.note(62, .6), 0, pan=-.4)
S.add("city", bell.note(62, .5), 28 * B, pan=-.4)
L = S.b2s(S.loop_beats)
rng = np.random.default_rng(9)
dust = np.zeros(L)
idx = rng.integers(0, L, 900)
dust[idx] = rng.uniform(-1, 1, 900) * rng.uniform(.1, 1, 900) ** 3
dust = hp(dust, 1500) + 0.08 * lp(rng.standard_normal(L), 4000)
city = np.zeros((2, S.N))
city[0, :L] = dust
city[1, :L] = np.roll(dust, 997)
S.extra["dust"] = city

S.finish(
    targets={"koto": -18.0, "kacc": -23.0, "shaku": -19.0, "ep": -22.0, "bass": -21.0, "pad": -28.0, "drums": -20.5,
             "city": -30.0, "dust": -40.0},
    sends={"koto": .25, "kacc": .3, "shaku": .35, "ep": .2, "pad": .4, "drums": .08, "city": .4},
    dsends={"koto": .1, "shaku": .15, "kacc": .12},
    ir_t60=2.6, wet_gain=0.55, sc_depth=0.15, sc_buses=("ep", "pad"), delay_beats=0.75, master_rms=-15.5,
    bus_fx={"ep": lambda x: lp(x, 4500), "pad": lambda x: lp(x, 3000)},
)
