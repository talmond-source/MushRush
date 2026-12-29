#!/usr/bin/env python3
"""Small pieces the expansion gyms need, made from Tom's ChatGPT pieces (run after tools/import_expansion.py):
- pz_beam_h / pz_beam_v: the Valley sunbeam as full floor tiles (the painted beam is one long strip)
- pz_skylight: the shaft of light in warm sunlight colours (it came out magenta-pink next to the magenta background)
- pz_bone1: one tile of the Paris bone wall, to build tunnel walls of any shape
- pz_bl_*: limestone floor tiles with a bold black guide line (h, v, the four corners, the four T joins and the end post),
  drawn on the stone of the painted line tile, since the painted line is too thin to read at game size."""
import os
import numpy as np
from PIL import Image, ImageDraw
P = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "art", "props")
op = lambda k: Image.open(os.path.join(P, k + ".png")).convert("RGBA")
sv = lambda im, k: im.save(os.path.join(P, k + ".png"))

# sunbeam: take the colour across the painted strip and lay it as a 12 px band through the middle of a tile
strip = np.array(op("pz_beam_v")); mid = strip[strip.shape[0] // 2]; cols = mid[mid[:, 3] > 0][:, :3]
band = np.array(Image.fromarray(cols[None].astype(np.uint8)).resize((12, 1), Image.LANCZOS))[0]
v = np.zeros((32, 32, 4), np.uint8)
for i, c in enumerate(band):
    a = 235 if 2 <= i <= 9 else 150
    v[:, 10 + i, :3] = c; v[:, 10 + i, 3] = a
sv(Image.fromarray(v), "pz_beam_v"); sv(Image.fromarray(v).rotate(90), "pz_beam_h")

# skylight: magenta-pink light becomes warm sunlight
s = np.array(op("pz_skylight")).astype(int); r, g, b = s[..., 0], s[..., 1], s[..., 2]
pink = (r > 170) & (b > 120) & (g < r - 30)
k = (r[pink] + g[pink] + b[pink]) / 3 / 255
s[pink, 0] = 255; s[pink, 1] = (200 + 50 * k).astype(int); s[pink, 2] = (110 + 80 * k).astype(int); s[pink, 3] = np.minimum(s[pink, 3], 190)
sv(Image.fromarray(s.astype(np.uint8)), "pz_skylight")

# one tile of bone wall
bw = op("pz_bonewall"); sv(bw.crop((32, 0, 64, bw.height)), "pz_bone1")

# guide line tiles: stone from the painted tile, minus its thin line (blur it out), plus a bold line
base = np.array(op("pz_line_h").convert("RGB")).astype(int)
row = base[8].copy()
for y in range(13, 19): base[y] = base[y - 8]          # paint over the thin line with stone from above it
stone = Image.fromarray(base.astype(np.uint8)).convert("RGBA")
INK = (26, 20, 18, 255)
def tile(name, arms, post=False):
    im = stone.copy(); d = ImageDraw.Draw(im); c = 15.5
    for a in arms:
        if a == "l": d.rectangle([0, 14, 17, 17], fill=INK)
        if a == "r": d.rectangle([14, 14, 31, 17], fill=INK)
        if a == "u": d.rectangle([14, 0, 17, 17], fill=INK)
        if a == "d": d.rectangle([14, 14, 17, 31], fill=INK)
    if post: d.ellipse([10, 10, 21, 21], fill=INK)
    sv(im, "pz_bl_" + name)
for name, arms in {"h": "lr", "v": "ud", "lu": "lu", "ld": "ld", "ru": "ru", "rd": "rd", "tl": "lud", "tr": "rud", "tu": "lru", "td": "lrd"}.items(): tile(name, arms)
tile("end", "d", post=True)
# mirror stands: ChatGPT's two stands only differ by a faint sheen, so draw the way each one faces as a bright bar across the plate
for k, up in (("pz_mirror_a", True), ("pz_mirror_b", False)):
    im = op(k); a = np.array(im)[..., 3] > 0; h = im.height; d = ImageDraw.Draw(im)
    top, bot = 3, int(h * 0.55)                                    # the bronze plate sits in the upper half of the stand
    p0, p1 = ((7, bot), (25, top)) if up else ((7, top), (25, bot))
    d.line([p0, p1], fill=(70, 40, 20, 255), width=5); d.line([p0, p1], fill=(255, 246, 190, 255), width=3)
    sv(im, k)
print("expansion pieces done")
