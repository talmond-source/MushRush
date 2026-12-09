#!/usr/bin/env python3
"""Turn ChatGPT images into game-ready MushRush art. Drop results in art/ and rebuild; the game uses them automatically.

  species   python3 tools/prep_art.py species IMG king_bolete 2          -> art/species/king_bolete_2_front.png (96x96)
            python3 tools/prep_art.py species IMG king_bolete 2 --back   -> ..._back.png
            python3 tools/prep_art.py species SHEET king_bolete --stages  -> one image with every stage left-to-right, split evenly
  chars     python3 tools/prep_art.py chars IMG player                   -> art/chars/player.png (3 cols x 4 rows of 32x32: down, up, left, right)
  trainer   python3 tools/prep_art.py trainer IMG prof                   -> art/trainers/prof.png (96x96 battle portrait)
  tile      python3 tools/prep_art.py tile IMG grass                     -> paints that tile into art/tiles.png (trees: a 2x2 tile image)
  item      python3 tools/prep_art.py item IMG paper_bag                 -> art/items/paper_bag.png (16x16)

Backgrounds: ask ChatGPT for a flat solid magenta (#FF00FF) background, or a transparent PNG. Either is removed here.
Options: --colors N (palette size, default 32)  --keep-bg (no background removal)  --smooth (no pixel snapping)
"""
import argparse, os, sys, json, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "art")

def tile_index():
    src = open(os.path.join(ROOT, "src", "14_data_tiles.js"), encoding="utf-8").read()
    keys = re.findall(r'\{ key: "([a-zA-Z0-9_]+)"', src)
    return {k: i for i, k in enumerate(keys)}

def remove_bg(im, tol=48):
    """Flood-fill the background from the image border (flat color or magenta), returning RGBA."""
    a = np.array(im.convert("RGBA")).astype(np.int32)
    if (a[..., 3] < 250).mean() > 0.05:          # already transparent
        a[..., 3] = np.where(a[..., 3] < 128, 0, 255); return Image.fromarray(a.astype(np.uint8))
    border = np.concatenate([a[0, :, :3], a[-1, :, :3], a[:, 0, :3], a[:, -1, :3]])
    bg = np.median(border, axis=0)
    close = np.sqrt(((a[..., :3] - bg) ** 2).sum(-1)) < tol
    magenta = (a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200)
    close |= magenta
    region = np.zeros(close.shape, bool); region[0, :] = close[0, :]; region[-1, :] = close[-1, :]; region[:, 0] = close[:, 0]; region[:, -1] = close[:, -1]
    while True:
        grow = region.copy()
        grow[1:] |= region[:-1]; grow[:-1] |= region[1:]; grow[:, 1:] |= region[:, :-1]; grow[:, :-1] |= region[:, 1:]
        grow &= close
        if (grow == region).all(): break
        region = grow
    region |= magenta  # magenta trapped inside shapes too
    a[..., 3] = np.where(region, 0, 255)
    return Image.fromarray(a.astype(np.uint8))

def crop(im):
    bb = im.getbbox(); return im.crop(bb) if bb else im

def fit(im, w, h, anchor="bottom", pad=2, smooth=False, colors=32):
    im = crop(im); s = min((w - pad * 2) / im.width, (h - pad * 2) / im.height)
    nw, nh = max(1, round(im.width * s)), max(1, round(im.height * s))
    small = im.resize((nw, nh), Image.LANCZOS if smooth else Image.BOX)
    if not smooth:
        alpha = small.split()[3].point(lambda v: 255 if v >= 128 else 0)
        rgb = small.convert("RGB").quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
        small = Image.merge("RGBA", (*rgb.split(), alpha))
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    x = (w - nw) // 2; y = h - nh - pad if anchor == "bottom" else (h - nh) // 2
    out.paste(small, (x, y), small); return out

def save(im, rel):
    p = os.path.join(ART, rel); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p); print("wrote art/" + rel, im.size)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("kind", choices=["species", "chars", "trainer", "tile", "item"]); ap.add_argument("image"); ap.add_argument("name"); ap.add_argument("stage", nargs="?", default="0")
    ap.add_argument("--back", action="store_true"); ap.add_argument("--stages", action="store_true"); ap.add_argument("--colors", type=int, default=32)
    ap.add_argument("--keep-bg", action="store_true"); ap.add_argument("--smooth", action="store_true")
    o = ap.parse_args()
    im = Image.open(o.image).convert("RGBA")
    clean = (lambda x: x) if o.keep_bg else remove_bg
    if o.kind == "species":
        if o.stages:
            spec = open(os.path.join(ROOT, "src", "12_data_species.js"), encoding="utf-8").read()
            block = spec[spec.index(f'id: "{o.name}"'):]; block = block[:block.index("learn:")]
            n = block.count("base:"); w = im.width // n
            for i in range(n): save(fit(clean(im.crop((i * w, 0, (i + 1) * w, im.height))), 96, 96, smooth=o.smooth, colors=o.colors), f"species/{o.name}_{i}_front.png")
        else:
            save(fit(clean(im), 96, 96, smooth=o.smooth, colors=o.colors), f"species/{o.name}_{o.stage}_{'back' if o.back else 'front'}.png")
    elif o.kind == "trainer":
        save(fit(clean(im), 96, 96, smooth=o.smooth, colors=o.colors), f"trainers/{o.name}.png")
    elif o.kind == "item":
        save(fit(clean(im), 16, 16, anchor="center", pad=0, colors=16), f"items/{o.name}.png")
    elif o.kind == "chars":
        cw, ch = im.width / 3, im.height / 4; out = Image.new("RGBA", (96, 128), (0, 0, 0, 0))
        for r in range(4):
            for c in range(3):
                cell = clean(im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))))
                out.paste(fit(cell, 32, 32, pad=1, colors=16), (c * 32, r * 32))
        save(out, f"chars/{o.name}.png")
    elif o.kind == "tile":
        idx = tile_index(); base_p = os.path.join(ART, "tiles.png")
        base = Image.open(base_p).convert("RGBA") if os.path.exists(base_p) else Image.open(os.path.join(ROOT, "tools", "base_tiles.png")).convert("RGBA")
        def put(img, key):
            i = idx[key]; base.paste(img, ((i % 16) * 16, (i // 16) * 16))
        if o.name == "tree":
            t = im.convert("RGBA").resize((32, 32), Image.BOX)
            for n, k in enumerate(["tree_tl", "tree_tr", "tree_bl", "tree_br"]): put(t.crop(((n % 2) * 16, (n // 2) * 16, (n % 2) * 16 + 16, (n // 2) * 16 + 16)), k)
        else:
            if o.name not in idx: sys.exit("unknown tile. choose from: " + ", ".join(idx))
            put(im.convert("RGBA").resize((16, 16), Image.BOX), o.name)
        base.save(base_p); print("updated art/tiles.png tile", o.name)

if __name__ == "__main__":
    main()

def remove_bg_strong(im, tol=48, trapped_tol=24, shadow_tol=80):
    """remove_bg, plus: background trapped inside the figure (between legs, under arms) and the soft floor shadow
    ChatGPT paints under the feet. Trapped pockets must be close to the background colour and fairly large."""
    from scipy import ndimage
    a = np.array(remove_bg(im, tol)).astype(np.int32); rgb = np.array(im.convert("RGB")).astype(np.int32)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]); bg = np.median(border, axis=0)
    d = np.sqrt(((rgb - bg) ** 2).sum(-1)); clear = a[..., 3] == 0
    lab, n = ndimage.label((d < trapped_tol) & ~clear)
    if n:
        sizes = ndimage.sum(np.ones_like(d), lab, range(1, n + 1))
        sd = ndimage.standard_deviation(d, lab, range(1, n + 1))
        big = np.isin(lab, [i + 1 for i, (s, v) in enumerate(zip(sizes, sd)) if s >= max(60, d.size * 0.0004) and v < 7])
        clear |= big
    # floor shadows: background-tinted, low-contrast pixels in the bottom band of each figure, touching the cleared area
    ys, xs = np.nonzero(~clear)
    if len(ys):
        lab2, n2 = ndimage.label(ndimage.binary_dilation(~clear, iterations=3))
        for sl in ndimage.find_objects(lab2):
            y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop; h = y1 - y0
            if h < 20: continue
            band = np.zeros_like(clear); band[max(y0, y1 - int(h * 0.12)):y1, x0:x1] = True
            # a shadow is the background colour, only darker: same tint (or none, on grey backgrounds), never the black outline.
            # The figure's outline walls the growth out of shoes and clothes even when they share the colour.
            chroma = rgb - rgb.mean(-1, keepdims=True); bch = bg - bg.mean(); bn = np.linalg.norm(bch)
            cn = np.linalg.norm(chroma, axis=-1)
            same = ((chroma @ bch) / (cn * bn + 1e-6) > 0.85) if bn > 6 else (cn < 14)
            cand = band & ~clear & same & (rgb.min(-1) > 70) & (rgb.mean(-1) < bg.mean() + 4)
            grown = clear.copy()
            for _ in range(40):
                nxt = ndimage.binary_dilation(grown) & cand
                if not (nxt & ~grown).any(): break
                grown |= nxt
            clear |= grown
    a[..., 3] = np.where(clear, 0, 255)
    return Image.fromarray(a.astype(np.uint8))
