#!/usr/bin/env python3
"""Some walking sheets were drawn with the right-facing row turned three-quarters away from the camera, so a
character who turns right to talk to you shows the back of their head. For those sheets the right row is
replaced with the left row mirrored. The list lives in tools/sheets.json ("mirrorright"); import_sheets.py
applies the same fix when a sheet is imported again.
usage: python3 tools/mirror_side.py [name ...]   (no names: every sheet in the list)"""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FW, FH = 40, 58   # frame size; rows are down, up, left, right

def mirror_right(path):
    im = Image.open(path).convert("RGBA")
    fw, fh = im.width // 3, im.height // 4
    for c in range(3):
        left = im.crop((c * fw, 2 * fh, (c + 1) * fw, 3 * fh)).transpose(Image.FLIP_LEFT_RIGHT)
        im.paste(Image.new("RGBA", (fw, fh)), (c * fw, 3 * fh)); im.paste(left, (c * fw, 3 * fh))
    im.save(path)

if __name__ == "__main__":
    names = sys.argv[1:] or json.load(open(os.path.join(ROOT, "tools", "sheets.json"))).get("mirrorright", [])
    for n in names:
        mirror_right(os.path.join(ROOT, "art", "chars", n + ".png")); print("mirrored right row:", n)
