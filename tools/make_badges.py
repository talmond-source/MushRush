#!/usr/bin/env python3
"""Draws the six gym badges for the Forager License (trainer card) as 32x32 pixel art.

    python3 tools/make_badges.py            -> art/ui/badges/<badge id>.png
    python3 tools/make_badges.py --sheet F  -> also a preview sheet of all six, enlarged, at F

Each badge matches its gym's town and story:
  badge_native  Marisol, Cypress Landing  pink oyster caps on a palmetto frond fan
  badge_helix   Dr. Vale, Boston          a DNA double helix in a steel hexagon (Genetitech)
  badge_ember   Chief Arak, Ötztal        a flame rising from a tinder polypore (Ötzi carried one)
  badge_balance Lan Ying, Qingyuan        a jade yin-yang disc with a red lingzhi cap
  badge_shield  Dr. Bondar, Chornobyl     a black melanin shield over a radiation trefoil
  badge_rhizo   Dr. Calder, Blue Mountains honey mushrooms over black bootlace rhizomorphs
Drawn without anti-aliasing, lit from the top left, with the game's dark outline.
"""
import math, os, sys
from PIL import Image

S = 32
OUT = os.path.join(os.path.dirname(__file__), "..", "art", "ui", "badges")
OUTLINE = (26, 20, 24, 255)


def hexc(h, a=255):
    h = h.lstrip("#"); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


class Canvas:
    def __init__(self):
        self.px = [[None] * S for _ in range(S)]

    def set(self, x, y, c):
        if 0 <= x < S and 0 <= y < S: self.px[y][x] = c

    def get(self, x, y):
        return self.px[y][x] if 0 <= x < S and 0 <= y < S else None

    def fill(self, inside, color):
        """inside(x, y) -> bool tested at pixel centres; color is a colour or a function (x, y) -> colour."""
        for y in range(S):
            for x in range(S):
                if inside(x + 0.5, y + 0.5): self.set(x, y, color(x, y) if callable(color) else color)

    def outline(self, color=OUTLINE):
        add = []
        for y in range(S):
            for x in range(S):
                if self.px[y][x] is None and any(self.get(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: self.px[y][x] = color

    def image(self):
        im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        for y in range(S):
            for x in range(S):
                if self.px[y][x]: im.putpixel((x, y), self.px[y][x])
        return im


# ---------- shape helpers ----------
def circle(cx, cy, r): return lambda x, y: (x - cx) ** 2 + (y - cy) ** 2 <= r * r
def ellipse(cx, cy, rx, ry): return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
def ring(cx, cy, r0, r1): return lambda x, y: r0 * r0 < (x - cx) ** 2 + (y - cy) ** 2 <= r1 * r1
def poly(pts):
    def inside(x, y):
        n, c = len(pts), False
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
        return c
    return inside
def both(a, b): return lambda x, y: a(x, y) and b(x, y)
def minus(a, b): return lambda x, y: a(x, y) and not b(x, y)
def lit(light, dark, cx=16, cy=16):
    """Two-tone metal: the top-left half catches the light."""
    return lambda x, y: light if (x - cx) + (y - cy) < 0 else dark


def fill_edged(cv, shape, color, edge):
    """Fill shape, giving its own border pixels the edge colour, so overlapping parts stay readable."""
    for y in range(S):
        for x in range(S):
            if shape(x + 0.5, y + 0.5):
                on_edge = any(not shape(x + dx + 0.5, y + dy + 0.5) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                cv.set(x, y, hexc(edge) if on_edge else (color(x, y) if callable(color) else color))


def inset(shape, d):
    """Pixels of shape at least d pixels (Chebyshev) from its edge: used to cut a rim."""
    def f(x, y):
        return all(shape(x + dx, y + dy) for dx in range(-d, d + 1) for dy in range(-d, d + 1))
    return f


def sparkle(cv, x, y):
    cv.set(x, y, hexc("ffffff")); cv.set(x + 1, y, hexc("ffffff", 200)); cv.set(x, y + 1, hexc("ffffff", 200))


# ---------- the badges ----------
def native():
    """Marisol: native pink oysters on a palmetto fan, gold rim."""
    cv = Canvas(); cx, cy = 16, 23
    fan = both(circle(cx, cy, 15.5), lambda x, y: y <= cy + 1)
    cv.fill(fan, lit(hexc("f2d264"), hexc("c08a2c"), cx, cy - 6))
    inner = inset(fan, 2)
    cv.fill(inner, lambda x, y: hexc("6cba52") if (x - cx) + (y - cy) < -8 else hexc("4c9a42"))
    # the palmetto frond: dark folds radiating from the base
    for a in range(12, 180, 22):
        for r in range(2, 14):
            x, y = cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))
            if inner(int(x) + 0.5, int(y) + 0.5): cv.set(int(x), int(y), hexc("2c6a30"))
            x2 = cx + r * math.cos(math.radians(a + 6)); y2 = cy - r * math.sin(math.radians(a + 6))
            if r > 4 and inner(int(x2) + 0.5, int(y2) + 0.5) and cv.get(int(x2), int(y2)) != hexc("2c6a30"): cv.set(int(x2), int(y2), hexc("9cdc78"))
    # gold base bar
    cv.fill(poly([(5, cy + 1), (27, cy + 1), (25, cy + 5), (7, cy + 5)]), lit(hexc("f2d264"), hexc("b07a24"), 16, cy + 3))
    for x in range(8, 25, 4): cv.set(x, cy + 3, hexc("fff0a8"))
    # a cluster of pink oysters: shell-shaped caps, back to front, gills fanning from where they meet the log
    for (ox, oy, rx, ry) in ((10.5, 21, 4.0, 3.0), (21.5, 21, 4.0, 3.0), (16, 20, 4.8, 3.8)):
        cap = both(ellipse(ox, oy, rx, ry), lambda x, y, oy=oy: y <= oy + 1.1)
        def col(x, y, ox=ox, oy=oy):
            t = (x - ox) * 0.6 + (y - oy)
            if y > oy: return hexc("d86890") if (x + y) % 2 else hexc("f4aac2")
            return hexc("ffe4ee") if t < -2.6 else hexc("f8acc4") if t < -0.6 else hexc("ec8aac")
        fill_edged(cv, cap, col, "a83a64")
    cv.outline(); sparkle(cv, 9, 9)
    return cv


def helix():
    """Dr. Vale: a DNA double helix in a steel hexagon."""
    cv = Canvas(); cx, cy, r = 16, 16, 15
    hexs = poly([(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(-90, 270, 60)])
    cv.fill(hexs, lit(hexc("e6edf4"), hexc("8e9aaa")))
    core = inset(hexs, 2)
    cv.fill(core, lambda x, y: hexc("4f86c8") if y < 10 else hexc("3d6fb4") if y < 20 else hexc("2c5592"))
    # glossy band across the top of the glass
    cv.fill(both(core, lambda x, y: 6 < y < 9 and x < 20), hexc("6c9edb"))
    strand = lambda y, ph: cx + 5.5 * math.sin(y * 0.52 + ph)
    for y in range(4, 28):
        a, b = strand(y, 0), strand(y, math.pi)
        front_a = math.cos(y * 0.52) > 0
        if y % 3 == 0 and abs(a - b) > 2.5:  # base-pair rungs
            for x in range(int(min(a, b)) + 1, int(max(a, b))): cv.set(x, y, hexc("a8dcff"))
        for xx, col_f, col_b, front in ((a, "ffd24a", "b8902a", front_a), (b, "ff7aa8", "b44e74", not front_a)):
            col = col_f if front else col_b
            if core(xx + 0.5, y + 0.5): cv.set(int(xx), y, hexc(col)); cv.set(int(xx) + 1, y, hexc(col))
    cv.outline(); sparkle(cv, 10, 4)
    return cv


def ember():
    """Chief Arak: a flame rising from a hoof-shaped tinder polypore."""
    cv = Canvas()
    flame = poly([(16, 0), (19, 5), (23, 3), (24, 9), (26, 13), (25, 19), (21, 24), (11, 24), (7, 19), (6, 13), (8, 8), (10, 10), (12, 4)])
    cv.fill(flame, hexc("d8381e"))
    mid = poly([(16, 6), (19, 11), (21, 9), (22, 15), (21, 20), (18, 23), (14, 23), (11, 20), (10, 15), (12, 12), (14, 13)])
    cv.fill(mid, hexc("ff8a24"))
    core = poly([(16, 12), (18, 16), (19, 20), (17, 23), (15, 23), (13, 20), (14, 16)])
    cv.fill(core, hexc("ffd84a"))
    cv.fill(ellipse(16, 20.5, 1.6, 2.2), hexc("fff6c8"))
    # the tinder polypore: a grey-brown hoof with growth bands and a pale pore edge
    hoof = both(ellipse(16, 31, 11.5, 8), lambda x, y: y <= 30.6)
    top = lambda x: 31 - 8 * math.sqrt(max(0.0, 1 - ((x - 16) / 11.5) ** 2))
    def layers(x, y):
        k = int(y - top(x)); light = x < 16
        if y >= 29.5: return hexc("eadfc4") if y < 30.5 else hexc("c8b890")      # pale pore surface underneath
        if y >= 28.5: return hexc("94603a")                                     # brown growing margin
        return hexc([("c4beb2", "a8a296"), ("8c867c", "767066"), ("4e4640", "403a34"), ("8a8478", "706a60"), ("4e4640", "403a34"), ("968e82", "7c766a")][min(k, 5)][0 if light else 1])
    cv.fill(hoof, layers)
    cv.outline(); sparkle(cv, 12, 8)
    return cv


def balance():
    """Lan Ying: a jade yin-yang disc in a gold rim, with a red lingzhi cap below."""
    cv = Canvas(); cx, cy, r = 16, 14, 13.5
    cv.fill(circle(cx, cy, r), lit(hexc("f2d264"), hexc("b88228"), cx, cy))
    disc, rr = circle(cx, cy, r - 2), r - 2
    def yy(x, y):
        dx, dy = x - cx, y - cy
        upper, lower = (dx ** 2 + (dy + rr / 2) ** 2) <= (rr / 2) ** 2, (dx ** 2 + (dy - rr / 2) ** 2) <= (rr / 2) ** 2
        light = (dx < 0 or upper) and not lower
        if (dx ** 2 + (dy + rr / 2) ** 2) <= 2.2: light = False
        if (dx ** 2 + (dy - rr / 2) ** 2) <= 2.2: light = True
        if light: return hexc("c8f4d8") if dx + dy < -5 else hexc("8ad8aa")
        return hexc("23704e") if dx + dy < 3 else hexc("124a32")
    cv.fill(disc, yy)
    # lingzhi: a glossy kidney-shaped cap with a pale growing edge, overlapping the bottom of the disc
    cap = ellipse(16, 26.8, 8.5, 4.6)
    def lz(x, y):
        d = math.sqrt(((x - 16) / 8.5) ** 2 + ((y - 26.8) / 4.6) ** 2)
        if d > 0.7: return hexc("f6dc84")          # pale growing edge
        if 0.42 < d < 0.56: return hexc("7a1e12")   # growth ridge
        if (x - 16) * 0.4 + (y - 26.8) < -1.4 and d <= 0.42: return hexc("f6946e")  # lacquer shine
        return hexc("c83c22") if d <= 0.42 else hexc("b0321c")
    fill_edged(cv, cap, lz, "5a160c")
    cv.outline(); sparkle(cv, 8, 6)
    return cv


def shield():
    """Dr. Bondar: a black melanin shield (dark fungi soak up radiation) over a yellow trefoil."""
    cv = Canvas()
    pts = [(4, 3), (16, 2), (28, 3), (28, 13)] + [(16 + 12 * math.cos(math.radians(a)), 13 + 17 * math.sin(math.radians(a))) for a in range(10, 171, 20)] + [(4, 13)]
    sh = poly(pts)
    cv.fill(sh, lit(hexc("b8e890"), hexc("4e7a40"), 16, 12))
    inner = inset(sh, 2)
    cv.fill(inner, lambda x, y: hexc("4a3e52") if (x - 16) + (y - 12) < -9 else hexc("2c2432") if (x - 16) + (y - 12) < 6 else hexc("1e1824"))
    # trefoil, the radiation warning sign, in the middle
    tx, ty = 16, 13.5
    def tre(x, y):
        dx, dy = x - tx, y - ty; d = math.hypot(dx, dy)
        if d <= 1.7: return True
        if not (3.0 <= d <= 8.0): return False
        a = (math.degrees(math.atan2(dy, dx)) - 60) % 120
        return a < 60
    cv.fill(tre, lambda x, y: hexc("ffe04a") if (x - tx) + (y - ty) < 0 else hexc("e0b020"))
    # black hyphae creeping over the lower shield
    for (x, y) in ((8, 20), (9, 21), (10, 21), (11, 22), (12, 22), (13, 23), (20, 22), (21, 22), (22, 21), (23, 20), (24, 19), (16, 25), (16, 26), (15, 24), (17, 24)):
        if inner(x + 0.5, y + 0.5): cv.set(x, y, hexc("0c080e"))
    cv.outline(); sparkle(cv, 7, 5)
    return cv


def rhizo():
    """Dr. Calder: honey mushrooms over black bootlace rhizomorphs, in a copper diamond."""
    cv = Canvas()
    dia = poly([(16, 0.5), (31, 16), (16, 31.5), (1, 16)])
    cv.fill(dia, lit(hexc("e8a060"), hexc("9a5426")))
    inner = inset(dia, 2)
    cv.fill(inner, lambda x, y: hexc("4a7a4e") if y < 17 else hexc("7a5634") if y < 24 else hexc("64442a"))
    cv.fill(both(inner, lambda x, y: y < 17 and (x - 16) + (y - 16) < -10), hexc("4e8054"))
    # bootlace rhizomorphs branching down through the soil
    def path(pts):
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            n = max(abs(x2 - x1), abs(y2 - y1))
            for i in range(n + 1):
                x, y = round(x1 + (x2 - x1) * i / n), round(y1 + (y2 - y1) * i / n)
                if inner(x + 0.5, y + 0.5): cv.set(x, y, hexc("120c0a"))
                if inner(x + 1.5, y + 0.5): cv.set(x + 1, y, hexc("2a1a10") if (x + y) % 3 else hexc("8a5a30"))
    for p in (((16, 18), (16, 22), (14, 25), (13, 28)), ((16, 20), (19, 23), (22, 24), (25, 22)), ((15, 21), (11, 22), (8, 20)), ((19, 23), (19, 27)), ((11, 22), (10, 25))):
        path(p)
    # three honey mushrooms: golden caps with dark scales, pale stems with a ring
    for (ox, oy, rx) in ((9.5, 13.5, 4.2), (22.5, 14, 4.0), (16, 9.5, 4.8)):
        cv.fill(both(ellipse(ox, oy + 4, 1.6, 2.8), lambda x, y, oy=oy: y > oy), hexc("f2e2b8"))
        cv.set(int(ox) - 1, int(oy + 4), hexc("fff2cc")); cv.set(int(ox) + 1, int(oy + 4), hexc("d8c49a"))
        cap = both(ellipse(ox, oy + 1.5, rx, 4.0), lambda x, y, oy=oy: y < oy + 2.2)
        fill_edged(cv, cap, lambda x, y, ox=ox, oy=oy: hexc("fad47a") if (x - ox) + (y - oy) < -1.5 else hexc("dca03a"), "8a5418")
        cv.set(int(ox), int(oy - 1), hexc("7a4a18"))
        cv.set(int(ox) - 2, int(oy), hexc("9a6420")); cv.set(int(ox) + 2, int(oy), hexc("9a6420"))
    cv.outline(); sparkle(cv, 12, 4)
    return cv


BADGES = {"badge_native": native, "badge_helix": helix, "badge_ember": ember, "badge_balance": balance, "badge_shield": shield, "badge_rhizo": rhizo}


def main():
    os.makedirs(OUT, exist_ok=True)
    ims = {}
    for k, f in BADGES.items():
        ims[k] = f().image(); ims[k].save(os.path.join(OUT, k + ".png"))
    if "--sheet" in sys.argv:
        dest, z = sys.argv[sys.argv.index("--sheet") + 1], 8
        sheet = Image.new("RGBA", (len(ims) * (S + 4) * z, (S + 4) * z), (244, 232, 200, 255))
        for i, im in enumerate(ims.values()): sheet.paste(im.resize((S * z, S * z), Image.NEAREST), (i * (S + 4) * z + 2 * z, 2 * z), im.resize((S * z, S * z), Image.NEAREST))
        sheet.save(dest)
    print("wrote", len(ims), "badges to", os.path.normpath(OUT))


if __name__ == "__main__":
    main()
