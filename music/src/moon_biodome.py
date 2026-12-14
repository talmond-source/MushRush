"""MushRush - "Moon Biodome": sparse, echoing ambient; quiet and a little eerie.
D lydian drifting through Bb and Eb colours, 60 BPM, 24 bars (96 s), no drums.
0-7 drone, slow pads, glass bells | 8-15 theremin-like melody | 16-23 thinner: pings, bells, air hiss."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Glock, Bell, supersaw_note, drone, mtof, lp, hp, secs)
from songlib import Song, expand

S = Song("moon_biodome", "Moon Biodome", 60, 24, tail=9.0, seed=51)
B = 4
PLAN = (["Dl", "Dl", "Bbl", "Bbl", "Gm9", "Gm9", "Ebl", "Ebl"]) * 3
CH = expand(PLAN)
VOI = {"Dl": [57, 61, 64, 68], "Bbl": [57, 62, 64, 65], "Gm9": [57, 58, 62, 67], "Ebl": [55, 58, 62, 69]}
ROOT = {"Dl": 38, "Bbl": 34, "Gm9": 43, "Ebl": 39}

glock = Glock()
bell = Bell(length=8.0, bright=1.3)

# ---------------------------------------------------------- pads (very slow) + drone
for s, d, name, bar in CH:
    if bar % 2:
        continue
    for n in VOI[name]:
        S.add2("pad", supersaw_note(n, S.sec(8), voices=4, spread=6, a=3.5, r=4.0, vib=4, seed=n + bar), s, gain=.8)
    S.add2("drone", drone(ROOT[name] + 12, S.sec(8), seed=bar, cutoff=400, a=3, r=4), s, gain=.7)
# a constant D pedal underneath, built periodic over the loop
L = S.b2s(S.loop_beats)
t = np.arange(L) / SR
f_d = float(mtof(38))
cyc = round(f_d * L / SR)  # whole cycles per loop -> seamless
f_d = cyc * SR / L
ped = np.sin(2 * np.pi * f_d * t) + 0.3 * np.sin(4 * np.pi * f_d * t) + 0.12 * np.sin(6 * np.pi * f_d * t)
ped *= 0.7 + 0.3 * np.sin(2 * np.pi * 3 * t / (L / SR))
pedal = np.zeros((2, S.N))
pedal[0, :L] = ped
pedal[1, :L] = ped
S.extra["pedal"] = pedal

# ---------------------------------------------------------- glass bells, sparse
BELLS = [(1, 86), (6.5, 81), (11, 88), (17, 81), (21.5, 86), (26, 82), (31, 77), (35.5, 86), (41, 89),
         (46, 81), (50.5, 79), (57, 86), (62, 81), (69, 88), (73.5, 76), (78, 82), (82.5, 86), (89, 79), (94, 81)]
for i, (bt, m) in enumerate(BELLS):
    if bt >= 32 and bt < 64 and i % 2:
        continue  # leave room for the melody
    S.add("bells", glock.note(m, .55), bt, pan=-.5 if i % 2 else .5)
for bt, m in [(0, 62), (32, 58), (64, 62)]:
    S.add("bells", bell.note(m, .5), bt, pan=.2)

# ---------------------------------------------------------- theremin-like melody with glides
MEL = [(32, 3, 74), (35, 1, 76), (36, 4, 81), (40, 2, 77), (42, 2, 74), (44, 4, 76), (48, 2, 74), (50, 2, 70),
       (52, 4, 69), (56, 2, 70), (58, 2, 74), (60, 4, 69)]
start = MEL[0][0]
end = MEL[-1][0] + MEL[-1][1]
n = S.b2s(end - start) + secs(2.5)
tt = np.arange(n) / SR
logf = np.zeros(n)
for i, (bt, d, m) in enumerate(MEL):
    a = S.b2s(bt - start)
    logf[a:] = np.log2(float(mtof(m)))
# glide: smooth the step function with a short window
g = secs(0.22)
k = np.hanning(g)
k /= k.sum()
logf = np.convolve(np.pad(logf, (g, g), mode="edge"), k, mode="same")[g:-g]
vib = np.clip((tt % 4) / 1.0, 0, 1) * 0.022 * np.sin(2 * np.pi * 5.6 * tt)
f = 2 ** (logf + vib)
ph = 2 * np.pi * np.cumsum(f) / SR
x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
env = np.clip(tt / 1.5, 0, 1) * np.clip((n / SR - tt) / 2.5, 0, 1)
for bt, d, m in MEL:  # slight swell into each note
    a = S.b2s(bt - start)
    e = np.ones(n)
    seg = np.arange(n - a) / SR
    e[a:] = 0.75 + 0.25 * np.clip(seg / 0.4, 0, 1)
    env *= np.where(np.arange(n) >= a, e, 1)
S.add("theremin", x * env * 0.5, start, pan=-.1)

# ---------------------------------------------------------- telemetry pings + air hiss (periodic)
for bt in (14, 15.5, 78, 79.5, 86):
    pt = np.arange(secs(0.12)) / SR
    ping = np.sin(2 * np.pi * 1760 * pt) * np.exp(-pt / 0.03)
    S.add("pings", ping, bt, pan=.6)
r = np.random.default_rng(8)
spec = np.fft.rfft(r.standard_normal(L))
fr = np.fft.rfftfreq(L, 1 / SR)
spec *= np.exp(-((np.log(np.maximum(fr, 1)) - np.log(3500)) ** 2) / 0.4)
hiss = np.fft.irfft(spec, L) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t / (L / SR)) ** 2)
air = np.zeros((2, S.N))
air[0, :L] = hiss
air[1, :L] = np.roll(hiss, secs(1.3))
S.extra["air"] = air

S.finish(
    targets={"pad": -23.0, "drone": -26.0, "pedal": -26.0, "bells": -24.0, "theremin": -20.0, "pings": -30.0, "air": -36.0},
    sends={"pad": .4, "bells": .7, "theremin": .45, "pings": .8, "drone": .2},
    dsends={"bells": .45, "theremin": .2, "pings": .6},
    ir_t60=4.8, wet_gain=0.75, sc_depth=0.0, delay_beats=0.75, delay_fb=0.55, master_rms=-17.5,
    bus_fx={"pad": lambda x: lp(x, 1800)}, glue=(-18, 1.4), air=0.15,
)
