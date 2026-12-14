"""MushRush - "Johnston BioLab" (adventure-starts theme).

D major, 120 BPM, 48 bars = 96 s seamless loop.
Sections: Intro (0-7) | Theme A (8-15) | Theme A' (16-23) | Bridge (24-31)
          | Climax (32-39) | Tag with bVI-bVII lift back into the intro (40-47)

Run:  python3 johnston_biolab.py <out_dir>
"""
import os
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (SR, Bus, Piano, Glock, Pluck, Bass, Lead, Drums, supersaw_note, riser,
                   reverse_cymbal, make_ir, reverb, pingpong, sidechain_curve, active_rms_db,
                   glue_comp, limiter, lp, hp, write_wav, secs)

BPM = 120
SPB = 60.0 / BPM
BARS = 48
LOOP_BEATS = BARS * 4
TAIL = 5.0
rng = np.random.default_rng(2026)


def b2s(beat):
    return int(round(beat * SPB * SR))


# ------------------------------------------------------------- harmony
CH = {
    "D": (38, [57, 62, 66, 69]),
    "A/C#": (37, [57, 61, 64, 69]),
    "Bm": (35, [59, 62, 66, 71]),
    "G": (43, [59, 62, 67, 71]),
    "D/F#": (42, [57, 62, 66, 69]),
    "Em7": (40, [59, 62, 64, 67]),
    "F#m": (42, [57, 61, 66, 69]),
    "A": (45, [57, 61, 64, 69]),
    "Asus4": (45, [57, 62, 64, 69]),
    "Bb": (46, [58, 62, 65, 70]),
    "C": (48, [60, 64, 67, 72]),
}

INTRO = ["D", "A/C#", "Bm", "G", "D", "A/C#", "G", "Asus4|A"]
THA = ["D", "A/C#", "Bm", "G", "D/F#", "G", "Em7", "Asus4|A"]
THA2 = ["D", "A/C#", "Bm", "G", "Em7", "F#m", "G", "A"]
BRIDGE = ["Bm", "G", "D", "A", "Bm", "G", "Em7", "A"]
CLIMAX = THA2
TAG = ["G", "A", "F#m", "Bm", "G", "A", "Bb", "C"]
PLAN = INTRO + THA + THA2 + BRIDGE + CLIMAX + TAG
SEC = {"intro": 0, "a": 8, "a2": 16, "br": 24, "cl": 32, "tag": 40}


def section(bar):
    for name, start in reversed(list(SEC.items())):
        if bar >= start:
            return name


chords = []  # (start_beat, dur_beats, name, bar)
for bar, c in enumerate(PLAN):
    if "|" in c:
        a, b = c.split("|")
        chords.append((bar * 4, 2, a, bar))
        chords.append((bar * 4 + 2, 2, b, bar))
    else:
        chords.append((bar * 4, 4, c, bar))


# ------------------------------------------------------------- melodies (beat-in-bar, dur, midi)
MEL_A = [
    [(0, 1.5, 78), (1.5, .5, 76), (2, 1, 74), (3, 1, 69)],
    [(0, 1.5, 76), (1.5, .5, 74), (2, 1, 73), (3, 1, 69)],
    [(0, 1.5, 74), (1.5, .5, 73), (2, 1, 71), (3, 1, 66)],
    [(0, 1, 67), (1, 1, 69), (2, 1, 71), (3, 1, 74)],
    [(0, 2, 81), (2, 1, 78), (3, 1, 74)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 74)],
    [(0, .5, 71), (.5, .5, 74), (1, 1, 76), (2, 1, 79), (3, 1, 78)],
    [(0, 1.5, 76), (1.5, 1, 74), (2.5, .5, 73), (3, .5, 69), (3.5, .5, 74)],
]
MEL_A2 = MEL_A[:3] + [
    [(0, 1, 67), (1, 1, 71), (2, 1, 74), (3, 1, 76)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 71)],
    [(0, 1.5, 81), (1.5, .5, 78), (2, 1, 73), (3, 1, 76)],
    [(0, 1, 74), (1, .5, 76), (1.5, .5, 78), (2, 1, 79), (3, 1, 83)],
    [(0, 4, 81)],
]
MEL_CL = MEL_A2[:7] + [[(0, 3, 81), (3, .5, 78), (3.5, .5, 76)]]
MEL_BR = [
    [(0, 2, 78), (2, 1, 74), (3, 1, 71)],
    [(0, 2, 74), (2, 1, 71), (3, 1, 67)],
    [(0, 1, 69), (1, 1, 74), (2, 1, 78), (3, 1, 81)],
    [(0, 2, 79), (2, 1, 76), (3, 1, 73)],
    [(0, 1.5, 78), (1.5, .5, 76), (2, 1, 74), (3, 1, 78)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 74)],
    [(0, 1, 76), (1, 1, 78), (2, 1, 79), (3, 1, 83)],
    [(0, 2, 81), (2, 1.5, 76)],
]
MEL_TAG = [
    [(0, 1, 71), (1, 1, 74), (2, 2, 79)],
    [(0, 1, 73), (1, 1, 76), (2, 2, 81)],
    [(0, 1.5, 81), (1.5, .5, 78), (2, 2, 73)],
    [(0, 1, 74), (1, 1, 76), (2, 2, 78)],
    [(0, 1.5, 79), (1.5, .5, 78), (2, 1, 76), (3, 1, 74)],
    [(0, 1.5, 76), (1.5, .5, 78), (2, 1, 79), (3, 1, 81)],
    [(0, 2, 82), (2, 1, 77), (3, 1, 74)],
    [(0, 2, 79), (2, 1, 76), (3, 1, 79)],
]


def place(mel, bar0):
    return [(bar0 * 4 + b + i * 4, d, m) for i, bar in enumerate(mel) for (b, d, m) in bar]


lead_notes = []  # (beat, dur, midi, vel)
lead_notes += [(7 * 4 + 3, .5, 69, .6), (7 * 4 + 3.5, .5, 74, .65)]  # pickup into theme A
lead_notes += [(b, d, m, .78) for b, d, m in place(MEL_A, 8)]
lead_notes += [(b, d, m, .82) for b, d, m in place(MEL_A2, 16)]
lead_notes += [(31 * 4 + 3, .5, 69, .7), (31 * 4 + 3.5, .5, 74, .75)]  # pickup into climax
lead_notes += [(b, d, m, .9) for b, d, m in place(MEL_CL, 32)]
lead_notes += [(b, d, m, .9) for b, d, m in place(MEL_TAG, 40)]

piano_mel = [(b, d, m) for b, d, m in place(MEL_BR, 24)]


def chord_at(beat):
    for s, d, name, bar in chords:
        if s <= beat < s + d:
            return name
    return chords[-1][2]


def harmony_below(beat, m):
    pcs = {p % 12 for p in CH[chord_at(beat)][1]} | {CH[chord_at(beat)][0] % 12}
    for cand in range(m - 3, m - 10, -1):
        if cand % 12 in pcs:
            return cand
    return None


harm_notes = []
for b, d, m, v in lead_notes:
    if b >= 32 * 4 and d >= 1:
        h = harmony_below(b, m)
        if h:
            harm_notes.append((b, d, h, .55))


# ------------------------------------------------------------- render
N = b2s(LOOP_BEATS) + secs(TAIL)
buses = {k: Bus(N) for k in ["piano", "pad", "strings", "lead", "harm", "glock", "arp", "bass", "drums"]}

piano = Piano()
glock = Glock()
pluck = Pluck()
bassi = Bass()
lead = Lead()
lead2 = Lead(bright=0.7)
dr = Drums()


def hum(beat, ms=6):
    return b2s(beat) + int(rng.normal(0, ms * SR / 1000))


# --- piano
for s, d, name, bar in chords:
    sec = section(bar)
    bassn, voic = CH[name]
    rh = [n + 12 for n in voic]
    end = s + d
    if sec == "intro":
        if s == 0:  # opening chord, lands the loop
            for n in [bassn + 12, bassn + 19] + rh[1:] + [81]:
                buses["piano"].add(piano.note(n, .7, 3.5), hum(0, 3), pan=0.0)
        pat = [0, 1, 2, 3, 2, 1, 2, 1]
        for i in range(int(d * 2)):
            bt = s + i * 0.5
            if s == 0 and i == 0:
                continue
            v = .42 if i % 4 == 0 else .3 + rng.uniform(-.03, .03)
            buses["piano"].add(piano.note(rh[pat[i % 8]], v, end - bt), hum(bt), pan=0.15)
        buses["piano"].add(piano.note(bassn + 12, .45, d), hum(s, 3), pan=-0.2)
    elif sec == "br":
        lh = [bassn + 12, bassn + 19, bassn + 24, bassn + 19]
        for i in range(int(d * 2)):
            bt = s + i * 0.5
            v = .36 if i % 4 == 0 else .27 + rng.uniform(-.03, .03)
            buses["piano"].add(piano.note(lh[i % 4], v, end - bt), hum(bt), pan=-0.2)
    else:
        hits = [(0, 1.5), (1.5, 1.0), (2.5, 1.5)] if d == 4 else [(0, 1.5), (1.5, .5)]
        for off, hd in hits:
            for n in voic[1:]:
                buses["piano"].add(piano.note(n, .34 + rng.uniform(-.03, .03), hd), hum(s + off), pan=0.25)
        buses["piano"].add(piano.note(bassn + 12, .36, d), hum(s, 3), pan=-0.2)

for b, d, m in piano_mel:
    buses["piano"].add(piano.note(m, .66 + rng.uniform(-.04, .04), d + 0.3), hum(b, 4), pan=0.05)
    buses["piano"].add(piano.note(m - 12, .42, d + 0.3), hum(b, 4), pan=0.05)

# --- pad (dark and bright versions, crossfaded by automation)
pad_dark = Bus(N)
pad_bright = Bus(N)
pad_vol = {"intro": .7, "a": .6, "a2": .65, "br": .7, "cl": .7, "tag": .75}
for s, d, name, bar in chords:
    for n in CH[name][1]:
        l, r = supersaw_note(n, d * SPB, voices=3, spread=10, a=0.5, r=1.4, seed=n + bar)
        g = pad_vol[section(bar)]
        pad_dark.add_stereo(l, r, b2s(s), gain=g)
        pad_bright.add_stereo(l, r, b2s(s), gain=g)
    # a soft sub-octave root warms the pad
    l, r = supersaw_note(CH[name][0] + 12, d * SPB, voices=2, spread=5, a=0.5, r=1.2, seed=bar)
    pad_dark.add_stereo(l, r, b2s(s), gain=.35)
    pad_bright.add_stereo(l, r, b2s(s), gain=.35)

# filter openness per bar (0 dark .. 1 bright)
open_pts = [(0, .15), (8, .45), (16, .55), (24, .25), (31.75, 1.0), (32, .75), (40, .8), (48, .8), (49, .8)]
xb = np.array([p[0] for p in open_pts]) * 4
yb = np.array([p[1] for p in open_pts])
tb = np.arange(N) / SR / SPB
w = np.interp(tb, xb, yb)
pd = lp(pad_dark.st(), 900)
pb = lp(pad_bright.st(), 3200)
pad = pd * (1 - w) + pb * w

# --- strings (high ensemble) in bridge end, climax, tag
for s, d, name, bar in chords:
    if bar >= 28:
        sec = section(bar)
        g = .5 if sec == "br" else .8
        voic = [n + 12 for n in CH[name][1]]
        for n in voic[1:]:
            l, r = supersaw_note(n, d * SPB, voices=5, spread=12, a=0.35 if sec != "br" else 1.2, r=1.0, vib=8, seed=n * 7 + bar)
            buses["strings"].add_stereo(l, r, b2s(s), gain=g)

# --- lead + harmony
for b, d, m, v in lead_notes:
    l, r = lead.note(m, v, d * SPB * 0.95)
    buses["lead"].add_stereo(l, r, b2s(b), pan=-0.05)
for b, d, m, v in harm_notes:
    l, r = lead2.note(m, v, d * SPB * 0.92)
    buses["harm"].add_stereo(l, r, b2s(b), pan=0.35)

# --- glock: theme preview in intro, doubles melody an octave up later
for b, d, m in place(MEL_A[:2], 4):
    buses["glock"].add(glock.note(m + 12, .55), b2s(b), pan=0.3)
for b, d, m, v in lead_notes:
    if b >= 16 * 4 and not (24 * 4 <= b < 31 * 4 + 3):
        buses["glock"].add(glock.note(m + 12, .38 if b < 32 * 4 else .5), b2s(b), pan=0.3)
# bridge: a single shimmer per bar
for bar in range(24, 31):
    top = CH[PLAN[bar].split("|")[0]][1][-1] + 24
    buses["glock"].add(glock.note(top, .3), b2s(bar * 4), pan=-0.3)
    buses["glock"].add(glock.note(top - 5 if (top - 5) % 12 in {p % 12 for p in CH[PLAN[bar]][1]} else top - 3, .22), b2s(bar * 4 + 2.5), pan=0.3)

# --- arp
ARP_PAT = [0, 1, 2, 3, 0, 1, 2, 3]
arp_kicks = []
for s, d, name, bar in chords:
    sec = section(bar)
    if sec == "br" or (sec == "intro" and bar < 4):
        continue
    v = {"intro": .35, "a": .42, "a2": .48, "cl": .55, "tag": .58}[sec]
    tones = [n + 12 for n in CH[name][1]]
    for i in range(int(d * 2)):
        bt = s + i * .5
        note = pluck.note(tones[ARP_PAT[i % 8]], v)
        buses["arp"].add(note, b2s(bt), pan=0.35 if i % 2 else -0.35, gain=1.0 if i % 2 == 0 else .8)

# --- bass
for s, d, name, bar in chords:
    sec = section(bar)
    root = CH[name][0]
    if sec == "intro":
        if bar >= 4:
            buses["bass"].add(bassi.note(root, .45, d * SPB), b2s(s))
    elif sec == "br" and bar < 30:
        for i in range(int(d / 2)):
            buses["bass"].add(bassi.note(root, .55, 2 * SPB), b2s(s + 2 * i))
    else:
        pop = sec in ("cl", "tag")
        for i in range(int(d * 2)):
            n = root + 12 if (pop and i % 8 == 6) else root
            v = .75 if i % 4 == 0 else .55
            if sec == "br":
                v *= .8 + .2 * (i / (d * 2))
            buses["bass"].add(bassi.note(n, v, .5 * SPB), b2s(s + i * .5))

# --- drums
kick_times = []
D = buses["drums"]


def K(beat, v=1.0):
    D.add(dr.kick, b2s(beat), gain=v)
    kick_times.append(b2s(beat))


def S(beat, v=1.0, clap=False):
    D.add(dr.snare[rng.integers(4)], hum(beat, 3), pan=0.05, gain=v)
    if clap:
        D.add(dr.clap[rng.integers(3)], hum(beat, 2), pan=-0.05, gain=v * .7)


def H(beat, v, open_=False):
    src = dr.ohat if open_ else dr.hat
    D.add(src[rng.integers(len(src))], hum(beat, 4), pan=0.3, gain=v)


def SH(beat, v):
    D.add(dr.shaker[rng.integers(4)], hum(beat, 5), pan=-0.35, gain=v)


def CR(beat, v=1.0, pan=-0.25):
    D.add(dr.crash, b2s(beat), pan=pan, gain=v)


def fill(bar, start=2.0, kind="toms"):
    seq = ["hi", "hi", "mid", "mid", "lo", "lo", "lo", "lo"] if kind == "toms" else None
    for i in range(int((4 - start) * 4)):
        bt = bar * 4 + start + i * .25
        if kind == "toms":
            D.add(dr.toms[seq[i % 8]], hum(bt, 2), pan=[.3, .3, 0, 0, -.3, -.3, -.3, -.3][i % 8], gain=.55 + .3 * i / 8)
        else:
            S(bt, .25 + .5 * i / 8)


for bar in range(BARS):
    sec = section(bar)
    o = bar * 4
    if sec == "intro":
        if bar >= 4:
            for i in range(8):
                H(o + i * .5, .22 if i % 2 else .3)
            K(o, .55)
            if bar >= 6:
                K(o + 2, .5)
        if bar == 7:
            for i in range(8):
                S(o + 2 + i * .25, .15 + .5 * i / 8)
            D.add(reverse_cymbal(dr.crash, 2 * SPB), b2s(o + 2), pan=0.2)
    elif sec in ("a", "a2", "cl", "tag"):
        if bar % 8 == 0:
            CR(o, .9 if sec != "a" else .8)
        if sec in ("cl", "tag") and bar % 8 == 4:
            CR(o, .6, pan=0.3)
        last = bar % 8 == 7
        K(o)
        K(o + 1.5, .8)
        if not (last and sec != "tag"):
            K(o + 2, .9)
        S(o + 1, .85, clap=sec in ("cl", "tag"))
        if not last:
            S(o + 3, .85, clap=sec in ("cl", "tag"))
        for i in range(8):
            if last and i >= 4:
                break
            if sec in ("cl", "tag") and i % 2:
                H(o + i * .5, .26, open_=True)
            else:
                H(o + i * .5, .34 if i % 2 == 0 else .24, open_=(i == 7 and bar % 2 == 1))
        if sec in ("a2", "cl", "tag"):
            for i in range(16):
                SH(o + i * .25, .2 if i % 2 else .12)
        if last:
            if sec == "tag":
                # heroic hits on the bVII bar, then a tom run into the loop point
                fill(bar, 2.0, "toms")
                D.add(reverse_cymbal(dr.crash, 2 * SPB), b2s(o + 2), pan=-0.2)
            elif sec == "a2":
                fill(bar, 2.0, "snare")
            else:
                fill(bar, 2.0, "toms")
        if sec == "tag" and bar == 46:
            pass
    elif sec == "br":
        if bar == 24:
            CR(o, .6)
        if bar < 30:
            K(o, .8)
            K(o + 2.5, .55)
            S(o + 2, .55)
            for i in range(4):
                H(o + i, .2)
        elif bar == 30:
            for i in range(4):
                K(o + i, .7)
            for i in range(8):
                S(o + i * .5, .25 + .2 * i / 8)
        else:
            for i in range(4):
                K(o + i, .8)
            for i in range(12):
                S(o + i * .25, .35 + .5 * i / 12)
            D.add(reverse_cymbal(dr.crash, 1 * SPB), b2s(o + 3), pan=0.2)
# the loop-point crash lives just past the end and wraps onto bar 0
CR(BARS * 4, .75)
D.add(riser(4 * SPB * 2), b2s(30 * 4), pan=0.0, gain=.9)

# ------------------------------------------------------------- mix
stems = {k: b.st() for k, b in buses.items()}
stems["pad"] = pad
stems["piano"] = lp(stems["piano"], 9000)

targets = {"lead": -17.5, "harm": -24.0, "piano": -20.0, "pad": -24.0, "strings": -25.5,
           "arp": -24.0, "glock": -26.0, "bass": -19.5, "drums": -16.5}
for k, t in targets.items():
    cur = active_rms_db(stems[k])
    stems[k] *= 10 ** ((t - cur) / 20)

sc = sidechain_curve(N, kick_times, depth=0.3, release=0.16)
for k in ("pad", "strings", "arp", "bass"):
    stems[k] = stems[k] * (1 - (1 - sc) * (0.6 if k == "bass" else 1.0))

ir = make_ir(2.3)
sends = {"piano": .30, "pad": .35, "strings": .40, "lead": .22, "harm": .25, "glock": .40, "arp": .22}
rv_in = sum(stems[k].mean(axis=0) * v for k, v in sends.items())
rv_in += stems["drums"].mean(axis=0) * .06
wet = reverb(rv_in, ir) * 0.55

dl_in = stems["arp"].mean(axis=0) * .45 + stems["lead"].mean(axis=0) * .18 + stems["glock"].mean(axis=0) * .25
dly = pingpong(dl_in, 0.75 * SPB, fb=0.4)

mix = sum(stems.values()) + wet + dly

# seamless loop: fold everything that rings past the loop end back onto the start
L = b2s(LOOP_BEATS)
tail = mix[:, L:]
mix = mix[:, :L].copy()
mix[:, : tail.shape[1]] += tail

# master chain on a circularly padded copy so the seam is processed identically
pad_n = secs(2.0)
ext = np.concatenate([mix[:, -pad_n:], mix, mix[:, :pad_n]], axis=1)
ext = hp(ext, 28)
ext = glue_comp(ext, thresh_db=-15, ratio=1.5)
ext = ext + 0.28 * hp(ext, 5000)
cur = active_rms_db(ext[:, pad_n:-pad_n])
ext *= 10 ** ((-14.5 - cur) / 20)
ext = limiter(ext, ceiling=0.89)
out = ext[:, pad_n:-pad_n]

od = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(od, exist_ok=True)
write_wav(os.path.join(od, "johnston_biolab_loop.wav"), out)
# listening preview: once through, then back into the start so the loop point can be heard
extra = secs(30)
prev = np.concatenate([out, out[:, :extra]], axis=1)
fade = secs(8)
prev[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
write_wav(os.path.join(od, "johnston_biolab_preview.wav"), prev)
for k, v in stems.items():
    print(f"{k:8s} active rms {active_rms_db(v):6.1f} dB")
print("peak", np.max(np.abs(out)), "len s", out.shape[1] / SR)
print("seam jump", np.abs(out[:, 0] - out[:, -1]).max(), "typical step", np.median(np.abs(np.diff(out[0]))))
