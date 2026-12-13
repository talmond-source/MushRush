#!/usr/bin/env python3
"""Import the new art: room shells, town ground, and object sheets cut into separate props.
tools/layout_art.json maps each upload to what it is:
  {"shells": {"j_house": "<upload>.png"}, "ground": {"johnston": "<upload>.png"}, "sheets": {"j_home_a": "<upload>.png"}}
Objects on a sheet are found as separate blobs on the magenta background, read left-to-right, top-to-bottom, matched to the
sheet's item list (tools/layouts/catalog.py KITS), and scaled so each is exactly its footprint width (32 px per tile)."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(__file__), "layouts"))
from prep_art import remove_bg, ART, ROOT
from catalog import P, KITS
UP = os.environ.get("ART_IN", "/mnt/user-data/uploads/")

def meta():
    return json.load(open("/tmp/layout_meta.json"))

def blobs(img, n_expected):
    a = remove_bg(img); al = np.array(a)[..., 3] > 0
    al[-12:, :] = False                                   # screen captures can carry a sliver of page under the image
    al = ndimage.binary_opening(al, iterations=2)         # drop JPEG specks and 1-px fringes
    for it in (3, 2, 1, 0):                               # separate objects that nearly touch
        lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=it) if it else al)
        big = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 12000]
        if len(big) >= n_expected: break
    sl = ndimage.find_objects(lab); sizes = [((s[0].stop - s[0].start) * (s[1].stop - s[1].start), i) for i, s in enumerate(sl)]
    keep = sorted(sizes, reverse=True)[:n_expected]
    boxes = [sl[i] for _, i in keep]
    # reading order: group into rows by vertical centre
    boxes.sort(key=lambda b: (b[0].start + b[0].stop) / 2)
    rows, cur = [], []
    for b in boxes:
        cy = (b[0].start + b[0].stop) / 2
        if cur and cy - (cur[-1][0].start + cur[-1][0].stop) / 2 > min(c[0].stop - c[0].start for c in cur) * 0.5: rows.append(cur); cur = []
        cur.append(b)
    if cur: rows.append(cur)
    out = [b for r in rows for b in sorted(r, key=lambda b: b[1].start)]
    return a, out

def tidy(a):
    """Crop, then peel off the pink halo that JPEG capture leaves where an object met the magenta background
    (only pixels on the object's outer edge, so purple details inside an object are kept)."""
    a = a.crop(a.getbbox()); x = np.array(a).astype(int)
    for _ in range(3):
        al = x[..., 3] > 0
        edge = al & ~ndimage.binary_erosion(al)
        r, g, b = x[..., 0], x[..., 1], x[..., 2]
        pink = edge & (r - g > 50) & (b - g > 50) & (b > 110)
        if not pink.any(): break
        x[pink, 3] = 0
    return Image.fromarray(x.astype(np.uint8))

def scale_to(a, w_tiles):
    a = tidy(a); s = (w_tiles * 32) / a.width
    sm = a.resize((w_tiles * 32, max(1, round(a.height * s))), Image.LANCZOS)
    al = sm.split()[3].point(lambda v: 255 if v >= 120 else 0); sm.putalpha(al); return sm

def save(im, rel, webp=False):
    p = os.path.join(ART, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    if webp: im.convert("RGB").save(p, quality=88, method=6)
    else: im.save(p)

def fit_shell(im, r):
    """Fit a painted room to its grid: the painted back wall becomes exactly r['wall'] rows and the floor exactly the rest.
    A short painted floor is stretched to fit (the doormat strip at the bottom keeps its size). Never repeat bands of
    floor to pad it out: the band under the wall carries the wall's shadow and baseboard, and repeating it showed up in
    game as back walls that stack on top of each other."""
    W, H, wall = r["w"] * 32, r["h"] * 32, r["wall"]
    if not r.get("wall_px"): return im.resize((W, H), Image.LANCZOS)
    s = W / im.width; we = r["wall_px"]
    top = im.crop((0, 0, im.width, we)).resize((W, wall * 32), Image.LANCZOS)
    fl = im.crop((0, we, im.width, im.height)); fh = round(fl.height * s); fl = fl.resize((W, fh), Image.LANCZOS)
    need = H - wall * 32; keep = min(40, fh // 4)
    body = fl.crop((0, 0, W, fh - keep)).resize((W, need - keep), Image.LANCZOS)
    out = Image.new("RGB", (W, need)); out.paste(body, (0, 0)); out.paste(fl.crop((0, fh - keep, W, fh)), (0, need - keep)); fl = out
    res = Image.new("RGB", (W, H)); res.paste(top, (0, 0)); res.paste(fl, (0, wall * 32)); return res

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(ROOT, "tools", "layout_art.json"))); M = meta()
    shells = {v["shell"]: v for v in M["rooms"].values()}
    for name, src in cfg.get("shells", {}).items():
        r = shells[name]; save(fit_shell(Image.open(UP + src).convert("RGB"), r), f"shells/{name}.webp", True); print("shell", name)
    for name, src in cfg.get("ground", {}).items():
        t = M["towns"][name]; save(Image.open(UP + src).convert("RGB").resize((t["w"] * 32, t["h"] * 32), Image.LANCZOS), f"ground/{name}.webp", True); print("ground", name)
    for kit, src in cfg.get("sheets", {}).items():
        items = KITS[kit]; a, boxes = blobs(Image.open(UP + src).convert("RGBA"), len(items))
        if len(boxes) != len(items): print(f"!! {kit}: found {len(boxes)} objects, expected {len(items)}")
        for k, b in zip(items, boxes):
            save(scale_to(a.crop((b[1].start, b[0].start, b[1].stop, b[0].stop)), P[k]["w"]), f"props/{k}.png")
        print("sheet", kit, [k for k in items[:len(boxes)]])
