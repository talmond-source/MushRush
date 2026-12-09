"""Tiny helper: paint a walkability grid with rectangles, print it as map rows, and draw a check overlay."""
from PIL import Image, ImageDraw
class Grid:
    def __init__(s, w, h, fill="X"): s.w, s.h = w, h; s.g = [[fill] * w for _ in range(h)]
    def r(s, x0, y0, x1, y1, ch="_"):
        for y in range(max(0, y0), min(s.h, y1 + 1)):
            for x in range(max(0, x0), min(s.w, x1 + 1)): s.g[y][x] = ch
        return s
    def rows(s): return ["".join(r) for r in s.g]
    def overlay(s, img, out, marks=()):
        im = Image.open(img).convert("RGB"); d = ImageDraw.Draw(im, "RGBA")
        for y in range(s.h):
            for x in range(s.w):
                c = s.g[y][x]
                if c == "X": d.rectangle([x*32, y*32, x*32+31, y*32+31], fill=(255, 0, 0, 80))
                elif c == "E": d.rectangle([x*32, y*32, x*32+31, y*32+31], fill=(0, 120, 255, 120))
        for (x, y, col) in marks: d.rectangle([x*32+4, y*32+4, x*32+27, y*32+27], outline=col, width=3)
        im.save(out)
