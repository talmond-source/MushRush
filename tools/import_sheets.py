#!/usr/bin/env python3
"""Batch-import Tom's ChatGPT sheets (see tools/sheets.json): walking sheets, standing lineups, rooms, title art."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from prep_art import remove_bg, ART, ROOT
UP = "/mnt/user-data/uploads/"
FW, FH = 40, 58          # frame size in game pixels (1 px = 1 screen px at world zoom 2, drawn at scale 0.5)
NOQUANT = set()   # sprites captured from screenshots: the palette squeeze washes their colors out
SWAPLR = set()    # source sheets drawn with the right-facing row above the left-facing one (Otzi, Johnston ranger)
MIRRORR = set()   # source sheets whose right-facing view turns away from the camera: use the left view mirrored
SCALE = None             # image px -> sprite px, set from the Professor's sheet so every character matches him

def cells(im, cols, rows):
    cw, ch = im.width / cols, im.height / rows
    return [[im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))) for c in range(cols)] for r in range(rows)]

def defringe(a):
    """Transparent pixels take the outline colour (so resizing can't bleed magenta in), and magenta-tinted edge pixels become outline."""
    x = np.array(a).astype(np.int32); clear = x[..., 3] == 0
    x[clear, :3] = (34, 22, 28)
    near = np.zeros_like(clear); near[1:] |= clear[:-1]; near[:-1] |= clear[1:]; near[:, 1:] |= clear[:, :-1]; near[:, :-1] |= clear[:, 1:]
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    pinky = (r > 120) & (b > 110) & (g < r - 50) & (g < b - 40) & (np.abs(r - b) < 80)
    for _ in range(3):
        m = near & pinky & ~clear; x[m, :3] = (34, 22, 28)
        grow = m.copy(); grow[1:] |= m[:-1]; grow[:-1] |= m[1:]; grow[:, 1:] |= m[:, :-1]; grow[:, :-1] |= m[:, 1:]; near = grow
    return Image.fromarray(x.astype(np.uint8))

def shrink(cell):
    a = defringe(remove_bg(cell)); bb = a.getbbox()
    if not bb: return Image.new("RGBA", (FW, FH))
    a = a.crop(bb); s = SCALE
    if a.height * s > FH - 1: s = (FH - 1) / a.height
    if a.width * s > FW: s = FW / a.width
    nw, nh = max(1, round(a.width * s)), max(1, round(a.height * s))
    sm = a.resize((nw, nh), Image.BOX)
    al = sm.split()[3].point(lambda v: 255 if v >= 110 else 0)
    rgb = sm.convert("RGB")
    out = Image.new("RGBA", (FW, FH)); out.paste(Image.merge("RGBA", (*rgb.split(), al)), ((FW - nw) // 2, FH - 1 - nh))
    return out

def quant(sheet, n=28):
    al = sheet.split()[3]
    rgb = sheet.convert("RGB").quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    return Image.merge("RGBA", (*rgb.split(), al))

def save(im, rel):
    p = os.path.join(ART, rel); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p)

def walk(src, name):
    g = cells(Image.open(UP + src).convert("RGBA"), 3, 4)
    fr = [[shrink(g[r][c]) for c in range(3)] for r in range(4)]
    for r in (0, 1): fr[r][2] = fr[r][1].transpose(Image.FLIP_LEFT_RIGHT)   # ChatGPT draws the same step twice: mirror for the other foot
    for r in (2, 3): fr[r][2] = fr[r][1]                                     # side views: one stride frame reads fine
    if name in SWAPLR: fr[2], fr[3] = fr[3], fr[2]                          # game rows are down, up, left, right
    if name in MIRRORR: fr[3] = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr[2]]
    sh = Image.new("RGBA", (FW * 3, FH * 4))
    for r in range(4):
        for c in range(3): sh.paste(fr[r][c], (c * FW, r * FH))
    save(sh if name in NOQUANT else quant(sh), f"chars/{name}.png")

def stand(src, names):
    g = cells(Image.open(UP + src).convert("RGBA"), 4, 4)
    for r, name in enumerate(names):
        if not name: continue
        sh = Image.new("RGBA", (FW * 3, FH * 4))
        for d in range(4):
            f = shrink(g[r][d])
            for c in range(3): sh.paste(f, (c * FW, d * FH))
        save(quant(sh), f"chars/{name}.png")

def room(src, name, tw, th):
    im = Image.open(UP + src).convert("RGB").resize((tw * 32, th * 32), Image.LANCZOS)   # backgrounds ship as WebP (5x smaller)
    p = os.path.join(ART, f"rooms/{name}.webp"); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=88, method=6)

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(ROOT, "tools", "sheets.json")))
    prof = remove_bg(cells(Image.open(UP + cfg["walk"]["prof"]).convert("RGBA"), 3, 4)[0][0]); bb = prof.getbbox()
    SCALE = 50 / (bb[3] - bb[1]); NOQUANT.update(cfg.get("noquant", [])); SWAPLR.update(cfg.get("swaplr", [])); MIRRORR.update(cfg.get("mirrorright", []))
    only = sys.argv[1:]
    for name, src in cfg["walk"].items():
        if not only or name in only: walk(src, name)
    for src, names in cfg["stand"].items():
        if not only or any(n in only for n in names): stand(src, names)
    for name, (src, tw, th) in cfg["rooms"].items():
        if not only or name in only: room(src, name, tw, th)
    print("done; scale", round(SCALE, 4))
