#!/usr/bin/env python3
"""Dad's art, made from the player's own sprites (no new drawing): same spiky hair gone ash grey, a short grey beard,
a green forager's flannel over a tan tee, and brown work pants. One sheet per player skin tone, so Dad's skin matches
the tone the player picked (dad, dad_s1..dad_s5 in art/chars and art/faces).
  python3 tools/make_dad.py"""
import os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(ROOT, "art")
FW, FH = 40, 58

def hx(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.uint8)
def hexes(rgb): return np.array(["%02x%02x%02x" % tuple(p) for p in rgb.reshape(-1, 3)]).reshape(rgb.shape[:2])

GREYS = ["f7f0ea", "f5eee7", "f2e9e2", "d3cac2", "b0a6a1", "948e87", "80756c"]
HAIR = dict(zip(GREYS, ["b3aca4", "a69f97", "a09992", "8a847d", "746e68", "5f5a55", "4d4844"]))
TEE = dict(zip(GREYS, ["e3d3b0", "dccba6", "d6c5a0", "c2ae88", "a99572", "8c7a5c", "75644b"]))
PANTS = dict(zip(GREYS, ["a08868", "988062", "917a5c", "86704f", "7a6448", "67533b", "564431"]))
REDS = {"b5372c": "56813f", "7c2b24": "3b5f2c", "571e25": "2a4622", "301517": "172815"}
BEARD = ["a69f97", "8a847d", "6e6862", "5a3a2c"]   # light, mid, dark, mouth

def recolor(a, mask, table):
    h = hexes(a[..., :3])
    for k, v in table.items():
        m = mask & (h == k) & (a[..., 3] > 0); a[m, :3] = hx(v)

def sheet_masks(base):
    """Per-pixel region masks worked out once on the original sheet: hair / tee / pants / beard."""
    h = hexes(base[..., :3]); op = base[..., 3] > 0
    H, W = h.shape
    hair = np.zeros((H, W), bool); tee = hair.copy(); pants = hair.copy(); beard = np.full((H, W), -1, int)
    skin = np.isin(h, ["f9c590", "d9ac7d", "b48866", "f0d5ba"]) & op
    red = np.isin(h, list(REDS)) & op
    for r in range(4):
        for c in range(3):
            y0, x0 = r * FH, c * FW; sl = (slice(y0, y0 + FH), slice(x0, x0 + FW))
            rows = np.where(red[sl].sum(1) >= 4)[0]; top, bot = rows.min(), rows.max()   # stray dark-red outline pixels in the hair do not count
            yy = np.arange(FH)[:, None] + np.zeros((1, FW), int)
            hair[sl] = yy < top; tee[sl] = (yy >= top) & (yy <= bot); pants[sl] = yy > bot
            face = skin[sl] & (yy < top)
            if r == 1: continue                       # back view: no face
            fr = np.where(face.any(1))[0]
            if not len(fr): continue
            fb = fr.max()
            for y in range(fb - 2, fb + 1):
                xs = np.where(face[y])[0]
                if not len(xs): continue
                lo, hi = xs.min(), xs.max()
                for x in xs:
                    if y == fb: beard[y0 + y, x0 + x] = 2
                    elif y == fb - 1: beard[y0 + y, x0 + x] = 2 if x in (lo, hi) else 1
                    else:                             # top row: jaw only, cheeks stay bare
                        side = (x - lo < 3 or hi - x < 3) if r == 0 else ((hi - x < 3) if r == 2 else (x - lo < 3))
                        if side: beard[y0 + y, x0 + x] = 0
                if y == fb - 1 and r == 0:            # a little mouth in the beard
                    mid = (lo + hi) // 2; beard[y0 + y, x0 + mid] = 3; beard[y0 + y, x0 + mid + 1] = 3
            for y in range(fb - 4, fb - 2):           # sideburns
                xs = np.where(face[y])[0]
                if len(xs) < 4: continue
                pick = [xs.min(), xs.max()] if r == 0 else ([xs.max()] if r == 2 else [xs.min()])
                for x in pick: beard[y0 + y, x0 + x] = 1
    # the player's eyes (listed in tools/player_eyes.json) keep their whites; everything else grey up top is hair
    import json
    for x, y in json.load(open(os.path.join(ROOT, "tools/player_eyes.json")))["player_m"]: hair[y, x] = False
    return hair, tee, pants, beard

def make_sheet(src, masks):
    a = np.array(Image.open(src).convert("RGBA")); hair, tee, pants, beard = masks
    recolor(a, hair, HAIR); recolor(a, tee, TEE); recolor(a, pants, PANTS); recolor(a, np.ones(hair.shape, bool), REDS)
    for s in range(4): a[beard == s, :3] = hx(BEARD[s])
    return Image.fromarray(a)

def face_masks(f):
    """The 96x96 close-up: near-white low-saturation pixels above the shoulders are hair; skin below the eyes is beard,
    keeping the smile and a little skin under the eyes."""
    rgb = f[..., :3].astype(float) / 255; op = f[..., 3] > 0
    mx, mn = rgb.max(-1), rgb.min(-1); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    yy, xx = np.mgrid[0:f.shape[0], 0:f.shape[1]]
    hair = op & (s < 0.12) & (mx > 0.45) & (yy < 80)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    red = op & (r > 0.35) & (r > g * 1.6) & (r > b * 1.6) & (yy > 78)
    skin = op & (r > g) & (g > b) & (s > 0.15) & (s < 0.6) & (mx > 0.55) & (yy > 55) & (yy < 92)
    return hair, red, skin

def make_face(src, base_masks):
    f = np.array(Image.open(src).convert("RGBA")); hair, red, skin = base_masks
    a = f.astype(float)
    lum = a[..., :3].mean(-1, keepdims=True)
    grey = np.concatenate([lum * 0.66, lum * 0.63, lum * 0.60], -1)    # ash grey, a touch warm
    a[hair, :3] = grey[hair]
    rr = a[..., :3].copy(); l2 = rr.mean(-1)
    green = np.stack([l2 * 0.55, l2 * 1.05, l2 * 0.55], -1)
    a[red, :3] = np.clip(green[red], 0, 255)
    # beard: skin in the lower face except the smile line, with a light-to-dark ramp and a few stray hairs for texture
    yy, xx = np.mgrid[0:96, 0:96]
    rng = np.random.default_rng(7)
    # the face is the skin the outline walls off from the neck: grow it from the cheek
    face = np.zeros_like(skin); stack = [(70, 36)]
    while stack:
        y, x = stack.pop()
        if 0 <= y < 96 and 0 <= x < 96 and skin[y, x] and not face[y, x]:
            face[y, x] = True; stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    lum = f[..., :3].max(-1)
    chin = yy >= 79
    jaw = (yy >= 70) & ((xx < 31) | (xx > 65))
    stache = (yy >= 72) & (yy <= 74) & (xx >= 41) & (xx <= 56)
    bm = face & (lum > 185) & (chin | jaw | stache)
    tone = 172 - np.clip(yy - 70, 0, 20) * 2.6 + rng.integers(-16, 17, size=yy.shape)
    beard = np.stack([tone * 1.03, tone * 0.99, tone * 0.94], -1)
    a[bm, :3] = np.clip(beard[bm], 60, 215)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def main():
    base = np.array(Image.open(os.path.join(ART, "chars/player_m.png")).convert("RGBA"))
    masks = sheet_masks(base)
    fbase = np.array(Image.open(os.path.join(ART, "faces/player_m.png")).convert("RGBA"))
    fm = face_masks(fbase)
    for t in range(6):
        sfx = "" if t == 0 else "_s%d" % t
        cs = os.path.join(ART, "chars/player_m%s.png" % sfx)
        if os.path.exists(cs): make_sheet(cs, masks).save(os.path.join(ART, "chars/dad%s.png" % sfx))
        fs = os.path.join(ART, "faces/player_m%s.png" % sfx)
        if os.path.exists(fs): make_face(fs, fm).save(os.path.join(ART, "faces/dad%s.png" % sfx))
    print("wrote art/chars/dad*.png and art/faces/dad*.png")

if __name__ == "__main__":
    main()
