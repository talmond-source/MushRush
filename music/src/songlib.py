"""Shared song framework: timing, buses, drum grids, mixdown, seamless loop folding,
mastering and export (loop wav, preview wav, preview mp4 with a title card)."""
import os
import subprocess
from collections import defaultdict

import numpy as np

from synth import (SR, Bus, secs, lp, hp, make_ir, reverb, pingpong, sidechain_curve, active_rms_db,
                   glue_comp, limiter, write_wav)

TMP = "/tmp/mr"
MUSIC_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Song:
    def __init__(self, slug, title, bpm, bars, beats_per_bar=4, tail=6.0, seed=1, intro_bars=0):
        """intro_bars > 0: the first bars play once, then the rest loops (for jingles with a fanfare)."""
        self.slug = slug
        self.title = title
        self.bpm = bpm
        self.spb = 60.0 / bpm
        self.bpb = beats_per_bar
        self.bars = bars
        self.intro_beats = intro_bars * beats_per_bar
        self.loop_beats = (bars - intro_bars) * beats_per_bar
        self.N = self.b2s(self.intro_beats + self.loop_beats) + secs(tail)
        self.buses = defaultdict(lambda: Bus(self.N))
        self.extra = {}  # pre-rendered stereo stems
        self.kicks = []
        self.rng = np.random.default_rng(seed)

    # ---- timing
    def b2s(self, beat):
        return int(round(beat * self.spb * SR))

    def hum(self, beat, ms=5.0):
        return max(0, self.b2s(beat) + int(self.rng.normal(0, ms * SR / 1000)))

    def sec(self, beats):
        return beats * self.spb

    # ---- placing
    def add(self, bus, x, beat, pan=0.0, gain=1.0, ms=0.0):
        s = self.hum(beat, ms) if ms else self.b2s(beat)
        self.buses[bus].add(x, s, pan=pan, gain=gain)

    def add2(self, bus, lr, beat, pan=0.0, gain=1.0, ms=0.0):
        s = self.hum(beat, ms) if ms else self.b2s(beat)
        self.buses[bus].add_stereo(lr[0], lr[1], s, pan=pan, gain=gain)

    def kick(self, bus, x, beat, gain=1.0):
        self.add(bus, x, beat, gain=gain)
        self.kicks.append(self.b2s(beat))

    def grid(self, bar, pattern, fn, step=0.25):
        """pattern like 'X.x.o.x.' ; X=1.0 x=.8 o=.55 -=.35 ; fn(beat, vel)."""
        vmap = {"X": 1.0, "x": .8, "o": .55, "-": .35}
        for i, ch in enumerate(pattern.replace(" ", "")):
            if ch in vmap:
                fn(bar * self.bpb + i * step, vmap[ch])

    # ---- mixdown
    def finish(self, targets, sends=None, dsends=None, drum_send=0.06, ir_t60=2.3, wet_gain=0.55,
               delay_beats=0.75, delay_fb=0.4, sc_depth=0.3, sc_buses=("pad",), master_rms=-14.5,
               bus_fx=None, glue=(-15, 1.5), air=0.28, preview_extra=24.0, title_sub="MushRush soundtrack"):
        stems = {k: b.st() for k, b in self.buses.items()}
        stems.update(self.extra)
        if bus_fx:
            for k, f in bus_fx.items():
                if k in stems:
                    stems[k] = f(stems[k])
        for k, t in targets.items():
            if k in stems and np.any(stems[k]):
                stems[k] = stems[k] * 10 ** ((t - active_rms_db(stems[k])) / 20)
        if self.kicks and sc_depth:
            sc = sidechain_curve(self.N, self.kicks, depth=sc_depth, release=0.16)
            for k in sc_buses:
                if k in stems:
                    stems[k] = stems[k] * sc
        mix = sum(stems.values())
        if sends:
            rv = sum(stems[k].mean(axis=0) * v for k, v in sends.items() if k in stems)
            if "drums" in stems:
                rv = rv + stems["drums"].mean(axis=0) * drum_send
            mix = mix + reverb(rv, make_ir(ir_t60)) * wet_gain
        if dsends:
            dl = sum(stems[k].mean(axis=0) * v for k, v in dsends.items() if k in stems)
            mix = mix + pingpong(dl, delay_beats * self.spb, fb=delay_fb)
        I = self.b2s(self.intro_beats)
        L = self.b2s(self.intro_beats + self.loop_beats)
        tail = mix[:, L:]
        mix = mix[:, :L].copy()
        mix[:, I: I + tail.shape[1]] += tail
        pad_n = secs(2.0)
        head = mix[:, -pad_n:] if I == 0 else np.zeros((2, pad_n))
        ext = np.concatenate([head, mix, mix[:, I: I + pad_n]], axis=1)
        ext = hp(ext, 30)
        if glue:
            ext = glue_comp(ext, thresh_db=glue[0], ratio=glue[1])
        if air:
            ext = ext + air * hp(ext, 5000)
        cur = active_rms_db(ext[:, pad_n:-pad_n])
        ext *= 10 ** ((master_rms - cur) / 20)
        ext = limiter(ext, ceiling=0.89)
        out = ext[:, pad_n:-pad_n]
        self.stems = stems
        return self.export(out, preview_extra, title_sub)

    def export(self, out, preview_extra, title_sub):
        os.makedirs(TMP, exist_ok=True)
        loop_wav = os.path.join(TMP, f"{self.slug}_loop.wav")
        write_wav(loop_wav, out)
        I = self.b2s(self.intro_beats)
        extra = secs(min(preview_extra, (out.shape[1] - I) / SR))
        prev = np.concatenate([out, out[:, I: I + extra]], axis=1)
        fade = secs(7)
        prev[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
        prev_wav = os.path.join(TMP, f"{self.slug}_preview.wav")
        write_wav(prev_wav, prev)
        mp4 = make_mp4(prev_wav, self.title, title_sub, os.path.join(MUSIC_DIR, "previews", f"{self.slug}.mp4"))
        dur = out.shape[1] / SR
        print(f"{self.slug}: loop {dur:.1f}s intro {I / SR:.2f}s peak {np.max(np.abs(out)):.2f} seam {np.abs(out[:, I] - out[:, -1]).max():.3f}")
        for k, v in self.stems.items():
            print(f"   {k:9s} {active_rms_db(v):6.1f} dB")
        return loop_wav, mp4


def make_card(title, sub, path):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), (24, 30, 38))
    d = ImageDraw.Draw(img)
    for y in range(H):  # soft vertical gradient
        c = int(24 + 26 * y / H)
        d.line([(0, y), (W, y)], fill=(c, c + 12, c + 4))
    # a simple mushroom mark
    cx, cy = W // 2, 250
    d.pieslice([cx - 110, cy - 90, cx + 110, cy + 90], 180, 360, fill=(196, 62, 52))
    for dx, dy, rr in [(-55, -45, 16), (10, -62, 13), (60, -30, 14), (-15, -25, 9)]:
        d.ellipse([cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr], fill=(245, 235, 220))
    d.rounded_rectangle([cx - 38, cy, cx + 38, cy + 95], radius=18, fill=(238, 226, 205))
    f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 64)
    f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 32)
    for text, font, y, col in [(title, f1, 430, (245, 240, 230)), (sub, f2, 520, (170, 190, 180))]:
        w = d.textlength(text, font=font)
        d.text(((W - w) / 2, y), text, font=font, fill=col)
    img.save(path)


def make_mp4(wav, title, sub, out):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    card = os.path.join(TMP, os.path.basename(out) + ".png")
    make_card(title, sub, card)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-framerate", "1", "-i", card, "-i", wav,
                    "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", "1",
                    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], check=True)
    return out


# ---- music helpers
def expand(plan, bpb=4):
    """plan: list of bar strings, 'A|B' splits a bar. returns [(beat, dur, name, bar)]."""
    out = []
    for bar, c in enumerate(plan):
        parts = c.split("|")
        d = bpb / len(parts)
        for i, p in enumerate(parts):
            out.append((bar * bpb + i * d, d, p, bar))
    return out


def place(mel, bar0, bpb=4):
    return [(bar0 * bpb + b + i * bpb, d, m) for i, bar in enumerate(mel) for (b, d, m) in bar]
