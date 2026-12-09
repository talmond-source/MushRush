#!/usr/bin/env python3
"""Battle/cutscene portraits from Tom's full-body design sheets (not the tiny walking sprites).
Finds the figures in the sheet's top row: the leftmost is the front view, the rightmost is the back view."""
import json, sys, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__))
from prep_art import remove_bg, remove_bg_strong, ART, ROOT
UP = "/mnt/user-data/uploads/"
H = 112   # portrait height in game pixels

def figures(im, cut=0.56):
    a = remove_bg_strong(im); al = np.array(a)[..., 3] > 0
    top = al.copy(); top[int(al.shape[0] * cut):] = False           # turnaround row only
    lab, n = ndimage.label(ndimage.binary_dilation(top, iterations=6))
    boxes = [b for b in ndimage.find_objects(lab) if (b[0].stop - b[0].start) > al.shape[0] * 0.25]
    boxes.sort(key=lambda b: b[1].start)
    return a, boxes

def shrink(a):
    x = np.array(a); m = x[..., 3] > 0                         # drop stray bits (props from the row below)
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=3))
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v >= sizes.max() * 0.08])
        x[~keep, 3] = 0; a = Image.fromarray(x)
    a = a.crop(a.getbbox()); s = H / a.height
    sm = a.resize((max(1, round(a.width * s)), H), Image.BOX)
    al = sm.split()[3].point(lambda v: 255 if v >= 110 else 0)
    rgb = sm.convert("RGB")   # no palette squeeze: it was washing out small accents like the rival's green hair
    return Image.merge("RGBA", (*rgb.split(), al))

def save(im, rel):
    p = os.path.join(ART, rel); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p)

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(ROOT, "tools", "portraits.json")))
    only = sys.argv[1:]
    for name, spec in cfg.items():
        if only and name not in only: continue
        im = Image.open(UP + spec["src"]).convert("RGBA")
        if spec.get("single"):
            a = remove_bg_strong(im); save(shrink(a), f"trainers/{name}.png"); continue
        a, boxes = figures(im, spec.get("cut", 0.56))
        if not boxes: print("no figures found:", name); continue
        f = boxes[0]; save(shrink(a.crop((f[1].start, f[0].start, f[1].stop, f[0].stop))), f"trainers/{name}.png")
        if spec.get("back"):
            b = boxes[-1]; save(shrink(a.crop((b[1].start, b[0].start, b[1].stop, b[0].stop))), f"trainers/{spec['back']}.png")
        print(name, len(boxes), "figures")
