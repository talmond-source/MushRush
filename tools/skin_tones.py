#!/usr/bin/env python3
"""Skin tone variants of both protagonists, recolored from the original art (no new drawing).
Writes <dir>/player_{m,f}_s{1..5}[...].png next to each original for chars/, trainers/ (front + back) and faces/.
Tone 0 is the original art. Only skin pixels change: hair, eyes, clothes and outlines keep their colors, so every tone has
the same eyes (test/skin_eyes.test.js checks that, and that the eyes stand out from every tone's skin).
  python3 tools/skin_tones.py            -> write all variants
  python3 tools/skin_tones.py --mask     -> also write /tmp/skin_masks/*.png (skin painted magenta) for checking"""
import os, sys, json, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(ROOT, "art")

# Base (lit mid-face) color of each tone, light to deep. Tone 0 is measured from the art itself.
TONES = [None, (232, 178, 132), (204, 146, 100), (170, 112, 72), (130, 82, 52), (92, 56, 36)]
FILES = ["chars/{k}.png", "trainers/{k}.png", "trainers/{k}_back.png", "faces/{k}.png"]

def srgb_to_lab(rgb):
    c = rgb / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def lab_to_srgb(lab):
    fy = (lab[..., 0] + 16) / 116; fx = fy + lab[..., 1] / 500; fz = fy - lab[..., 2] / 200
    f = np.stack([fx, fy, fz], -1); xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    M = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = np.clip(xyz @ M.T, 0, 1); c = np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(np.round(c * 255), 0, 255).astype(np.uint8)

def hsv(rgb):
    r, g, b = [rgb[..., i].astype(float) / 255 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0); d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, s, mx, (r > g) & (g > b)

def skin_mask(rgb, alpha, kind, grow=3):
    """Lit skin first (the bright peach the art is painted in), then its shading: darker skin-hued pixels
    count only when they touch lit skin, so tan logos, seams and boots elsewhere stay as they are."""
    h, s, v, warm = hsv(rgb); op = alpha > 0
    core = op & warm & (h >= 20) & (h <= 36) & (s >= 0.22) & (s <= 0.50) & (v >= 0.86)
    cand = op & warm & (h >= 8) & (h <= 38) & (s >= 0.14) & (s <= 0.78) & (v >= 0.34)
    m = core.copy()
    for _ in range(grow):
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
        m = n & (cand | core)
    # drop the cream stem of the mushroom print on the tee (skin-colored but walled in by white shirt) and lone stray pixels
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    white = op & (s < 0.14) & (v > 0.72)
    for i in range(1, n + 1):
        c = lab == i; size = c.sum()
        ring = ndimage.binary_dilation(c, iterations=1) & ~c & op
        if size < 3 or (ring.sum() and (white & ring).sum() / ring.sum() > 0.3): m &= ~c
    return m

def boots_cut(path, H):
    """Rows (from the bottom of each figure) where boots live; skin never reaches them."""
    return None

# The overworld sheets are flat pixel art with a handful of exact colors, so their skin is picked by exact color.
# (The hue-based mask also grabbed the grey-brown eye pixels next to the face and turned them into skin, so the
# eyes vanished on the deeper tones.)
CHAR_SKIN = {"player_m": ["f9c590", "d9ac7d", "b48866"], "player_f": ["f7c39a", "d49676"]}

def hexes(rgb):
    return np.array(["%02x%02x%02x" % tuple(p) for p in rgb.reshape(-1, 3)]).reshape(rgb.shape[:2])

# Eyes on the overworld sheets (12 frames of 40x58). The eye pixels are the non-skin pixels inside the face: close and fill the
# skin of each frame's head, then keep the holes in the rows where the eyes sit. They are never recolored, so every tone
# has the very same eyes. tools/player_eyes.json lists them for test/skin_eyes.test.js.
EYE_ROWS = {"player_m": (20, 28), "player_f": (15, 23)}
FW, FH = 40, 58

def eye_mask(a, key):
    rgb, al = a[..., :3], a[..., 3]
    sk = np.isin(hexes(rgb), CHAR_SKIN[key]) & (al > 0)
    hole = np.zeros_like(sk)
    for y0 in range(0, a.shape[0], FH):
        for x0 in range(0, a.shape[1], FW):
            S = sk[y0:y0 + 34, x0:x0 + FW]
            hole[y0:y0 + 34, x0:x0 + FW] = ndimage.binary_fill_holes(ndimage.binary_closing(S, np.ones((5, 5)), border_value=0))
    r0, r1 = EYE_ROWS[key]; rows = np.arange(a.shape[0]) % FH
    return hole & ~sk & (al > 0) & ((rows >= r0) & (rows <= r1))[:, None]

# Her overworld eyes were a dark red-brown that matched the deeper tones, so they vanished there. Each eye now has a near-black
# lash (it reads on light skin) over an amber iris (the amber of her portrait) whose top pixel is a bright catchlight (it reads on
# deep skin), like the light glint in his grey eyes. The same eyes on every tone, light one included.
F_IRIS, F_GLINT, F_LASH = "c8642c", "f0a050", "1c0a0c"

def fix_female_eyes(a):
    hx = hexes(a[..., :3]); eye = eye_mask(a, "player_f")
    iris = eye & np.isin(hx, ["a0443e", F_IRIS, F_GLINT])
    above = np.zeros_like(iris); above[:-1] = iris[1:]
    lash = eye & ~iris & (np.isin(hx, ["6d2324", F_LASH]) | above)
    glint = iris & lash_above(lash)
    b = a.copy()
    for m, c in ((iris, F_IRIS), (glint, F_GLINT), (lash, F_LASH)): b[m, :3] = [int(c[i:i + 2], 16) for i in (0, 2, 4)]
    return b

def lash_above(lash):
    m = np.zeros_like(lash); m[1:] = lash[:-1]; return m

def recolor(path, tones, write=True, maskdir=None):
    im = Image.open(path).convert("RGBA"); a = np.array(im); rgb = a[..., :3]; al = a[..., 3]
    rel = os.path.relpath(path, ART); key = os.path.splitext(os.path.basename(path))[0]
    if rel.startswith("chars/") and key in CHAR_SKIN:
        m = np.isin(hexes(rgb), CHAR_SKIN[key]) & (al > 0)
    else:
        m = skin_mask(rgb, al, path, grow=8 if rel.startswith("faces/") else 3)
    # keep the work boots of the male protagonist out: they share the skin's hue. Boots sit in the bottom 14% of each figure.
    if "player_m" in rel or rel.startswith("chars/"):
        fh = 58 if rel.startswith("chars/") else a.shape[0]
        rows = np.arange(a.shape[0]) % fh if rel.startswith("chars/") else np.arange(a.shape[0])
        if not rel.startswith("faces/"): m &= (rows < fh * 0.80)[:, None]
    # the female overworld sprite paints her tee in a peach close to skin: keep the front-facing chest as shirt
    if rel == "chars/player_f.png":
        fw, fh = a.shape[1] // 3, a.shape[0] // 4
        for c in range(3): m[30:fh, c * fw + 14:c * fw + 26] = False
    if maskdir:
        mm = a.copy(); mm[m] = (255, 0, 255, 255); os.makedirs(maskdir, exist_ok=True)
        Image.fromarray(mm).save(os.path.join(maskdir, rel.replace("/", "_")))
    lab = srgb_to_lab(rgb.astype(float)); base = srgb_to_lab(np.array([[254, 204, 154]], float))[0]
    out = []
    for t in tones:
        tb = srgb_to_lab(np.array([t], float))[0]
        L = lab[..., 0]; dL = L - base[0]
        k = 0.6 + 0.4 * tb[0] / base[0]             # darker skin: slightly flatter shading ramp, so shadows don't go black
        nl = lab.copy()
        nl[..., 0] = np.clip(tb[0] + dL * k, 0, 100)
        nl[..., 1] = tb[1] + (lab[..., 1] - base[1]) * 0.8
        nl[..., 2] = tb[2] + (lab[..., 2] - base[2]) * 0.8
        nrgb = lab_to_srgb(nl); b = a.copy(); b[m, :3] = nrgb[m]
        out.append(Image.fromarray(b))
    return out

def write_eye_list():
    """tools/player_eyes.json: the eye pixels [x, y] of each overworld sheet, for test/skin_eyes.test.js."""
    out = {}
    for k in CHAR_SKIN:
        a = np.array(Image.open(os.path.join(ART, f"chars/{k}.png")).convert("RGBA"))
        ys, xs = np.nonzero(eye_mask(a, k)); out[k] = [[int(x), int(y)] for x, y in zip(xs, ys)]
    with open(os.path.join(ROOT, "tools", "player_eyes.json"), "w") as f:
        f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + "\n}\n")

if __name__ == "__main__":
    maskdir = "/tmp/skin_masks" if "--mask" in sys.argv else None
    for k in ["player_m", "player_f"]:
        for pat in FILES:
            p = os.path.join(ART, pat.format(k=k))
            if not os.path.exists(p): continue
            if pat == "chars/{k}.png" and k == "player_f":           # her eyes first, so tone 0 has the same eyes as the rest
                a = np.array(Image.open(p).convert("RGBA")); b = fix_female_eyes(a)
                if (a != b).any(): Image.fromarray(b).save(p, optimize=True)
            vs = recolor(p, TONES[1:], maskdir=maskdir)
            for i, v in enumerate(vs, 1):
                q = os.path.join(ART, pat.format(k=f"{k}_s{i}")); v.save(q, optimize=True)
            print("tones", pat.format(k=k))
    write_eye_list(); print("eyes tools/player_eyes.json")
