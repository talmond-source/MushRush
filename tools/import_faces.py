#!/usr/bin/env python3
"""Face portraits for dialogue boxes and versus screens (art/faces/<name>.png, 96x96).
From each character design sheet in tools/portraits.json: the leftmost head close-up in the bottom row (the neutral expression).
The Professor's art is a single full-body picture, so his face is cropped from its top.
Characters with no design sheet get a chunky blow-up of their overworld sprite's head at run time instead (see 40_ui.js)."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__))
from prep_art import remove_bg, remove_bg_strong, ART, ROOT
UP = "/mnt/user-data/uploads/"; S = 96

def square(a, box, top_frac=1.0):
    y0, y1, x0, x1 = box; w = x1 - x0; h = min(y1 - y0, int(w * top_frac))
    cx = (x0 + x1) // 2; side = max(w, h)
    a = a.copy(); px = a.load()
    for yy in range(max(0, y0), min(a.height, y0 + side)):          # keep only this close-up: blank anything beside it (a neighbouring head)
        for xx in list(range(max(0, cx - side // 2), x0)) + list(range(x1, min(a.width, cx - side // 2 + side))): px[xx, yy] = (0, 0, 0, 0)
    c = a.crop((cx - side // 2, y0, cx - side // 2 + side, y0 + side))
    return c.resize((S, S), Image.LANCZOS)

def face(src, spec):
    im = Image.open(UP + src).convert("RGBA"); a = remove_bg_strong(im); al = np.array(a)[..., 3] > 0; H, W = al.shape
    if spec.get("face"):                                   # a hand-picked box (x0, y0, side) on single pictures
        x0, y0, side = spec["face"]; return a.crop((x0, y0, x0 + side, y0 + side)).resize((S, S), Image.LANCZOS)
    low = al.copy(); low[: int(H * spec.get("fcut", 0.56))] = False; low[int(H * spec.get("fbot", 0.87)):] = False
    lab, n = ndimage.label(ndimage.binary_dilation(low, iterations=4))
    boxes = [b for b in ndimage.find_objects(lab) if (b[0].stop - b[0].start) > H * 0.18 and (b[1].stop - b[1].start) > W * 0.08]
    if not boxes: return None
    b = min(boxes, key=lambda b: b[1].start); y0, y1, x0, x1 = b[0].start, b[0].stop, b[1].start, b[1].stop
    if x1 - x0 > (y1 - y0) * 1.2:                                     # neighbouring close-ups touching (big hair, hat brims): split at the emptiest column
        hh = y1 - y0; lo, hi = x0 + int(hh * 0.55), min(x1, x0 + int(hh * 1.25))
        cols = al[y0:y1, lo:hi].sum(axis=0); x1 = lo + int(np.argmin(cols))
    return square(a, (y0, y1, x0, x1))

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(ROOT, "tools", "portraits.json"))); os.makedirs(os.path.join(ART, "faces"), exist_ok=True)
    only = sys.argv[1:]
    for name, spec in cfg.items():
        if only and name not in only: continue
        f = face(spec["src"], spec)
        if f is None: print("no face found:", name); continue
        f.save(os.path.join(ART, "faces", name + ".png")); print("face", name)
