#!/usr/bin/env python3
"""Paint out the flat, lighter "building pad" rectangles that ChatGPT left in a painted town ground (Valley of the Kings).
Where a building doesn't cover its pad exactly, or a pad has nothing on it, it shows as a hard-edged pale patch.
Each pad keeps its own pebbles and gets the sand's grain from an open part of the map, and its colour is matched to the sand in a ring around it, over a soft edge.
  python3 tools/fix_ground_pads.py            (rewrites art/ground/egypt.webp; the original is ChatGPT picture 001)"""
import os, numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIX = {"egypt": {"grain": (552, 202, 652, 300), "pads": [(3.6, 3.1, 8.7, 5.8), (21.2, 3.2, 26.5, 5.7), (25.2, 7.1, 29.8, 9.8), (3.8, 15.2, 7.8, 17.8), (21.2, 15.2, 26.8, 17.8)]}}
def fix(name, cfg):
    p = os.path.join(ROOT, "art", "ground", name + ".webp")
    a = np.array(Image.open(p).convert("RGB")).astype(float)
    gx0, gy0, gx1, gy1 = cfg["grain"]; g = a[gy0:gy1, gx0:gx1]; grain = g - ndimage.gaussian_filter(g, (6, 6, 0))   # the sand's fine grain and pebbles
    for i, (tx0, ty0, tx1, ty1) in enumerate(cfg["pads"]):
        X0, Y0, X1, Y1 = int(tx0 * 32) - 6, int(ty0 * 32) - 6, int(tx1 * 32) + 6, int(ty1 * 32) + 6
        inner = np.zeros(a.shape[:2], bool); inner[Y0:Y1, X0:X1] = True
        ring = ndimage.binary_dilation(inner, iterations=24) & ~ndimage.binary_dilation(inner, iterations=6)
        src, ref = a[inner], a[ring]
        gr = grain[:, ::-1] if i % 2 else grain; h, w = Y1 - Y0, X1 - X0
        gt = np.tile(gr, (h // gr.shape[0] + 1, w // gr.shape[1] + 1, 1))[:h, :w].reshape(-1, 3)
        out = src - np.median(src, 0) + np.median(ref, 0) + 0.8 * gt   # same sand colour as the ground around it, with its grain
        new = a.copy(); new[inner] = out
        m = ndimage.gaussian_filter(inner.astype(float), 5)[..., None]
        a = a * (1 - m) + new * m
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=88, method=6); print("fixed", name, len(cfg["pads"]), "pads")
if __name__ == "__main__":
    for n, c in FIX.items(): fix(n, c)
