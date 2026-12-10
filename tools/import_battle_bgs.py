#!/usr/bin/env python3
"""Import painted battle backdrops. Each upload named bb_<area>.png (any size, ideally 1024x1024 square) becomes
art/battle/<area>.webp at 480x480: centre-cropped to a square, then scaled. The battle scene anchors it to the bottom of
the 480x270 stage, so the web build shows the lower 270 px and the phone app shows 432 px (more sky/ceiling).
Usage: python3 tools/import_battle_bgs.py [area ...]   (default: every bb_*.png in the uploads folder)"""
import glob, os, sys
from PIL import Image
UP = os.environ.get("ART_IN", "/mnt/user-data/uploads/"); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
want = set(sys.argv[1:])
for p in sorted(glob.glob(os.path.join(UP, "**", "bb_*.*"), recursive=True)):
    area = os.path.splitext(os.path.basename(p))[0][3:]
    if want and area not in want: continue
    im = Image.open(p).convert("RGB"); s = min(im.size); x0 = (im.width - s) // 2; y0 = im.height - s   # keep the bottom (ground) if not square
    im = im.crop((x0, y0, x0 + s, y0 + s)).resize((480, 480), Image.LANCZOS)
    out = os.path.join(ROOT, "art", "battle", area + ".webp"); os.makedirs(os.path.dirname(out), exist_ok=True)
    im.save(out, quality=90, method=6); print("battle bg", area, "<-", os.path.basename(p))
