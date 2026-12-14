# Art for the two post-Moon gym puzzles, drawn in code from simple shapes and the game's own props (no new painting).
#   Polissya Root Tunnels (Chornobyl): pz_hot (a floor plate over a hot spot, radiation sign), pz_hot_on (shielded by a tray of black, melanized fungus)
#   Rhizomorph Tunnels (Oregon): pz_stump_food / pz_stump (stumps), pz_stump_on (reached by the fungus), pz_cords_* (floor tiles of
#   black rhizomorph cords that grow from stump to stump), pz_roots (a plug of dead roots)
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(ROOT, 'art', 'props') + '/'
OUT = sys.argv[1] if len(sys.argv) > 1 else P
S = 4   # draw at 4x, then shrink
def shrink(im, w, h): return im.resize((w, h), Image.LANCZOS)
def outline(im, col=(28, 20, 16, 255)):
    a = im.split()[3].point(lambda v: 255 if v > 90 else 0); grown = a.filter(ImageFilter.MaxFilter(3))
    edge = Image.new('RGBA', im.size, col); edge.putalpha(grown); edge.alpha_composite(im); return edge
def save(im, name): im.save(os.path.join(OUT, name + '.png'))

# ---- Chornobyl: hot-spot floor plate ----
def plate(with_tray):
    W, H = 32 * S, 26 * S; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((2*S, 9*S, 30*S, 25*S), radius=3*S, fill=(96, 100, 104, 255))           # steel plate (seen at a slant)
    d.rounded_rectangle((3*S, 10*S, 29*S, 23*S), radius=3*S, fill=(150, 154, 156, 255))
    for x, y in ((5, 12), (27, 12), (5, 21), (27, 21)): d.ellipse(((x-1)*S, (y-1)*S, (x+1)*S, (y+1)*S), fill=(80, 82, 86, 255))
    cx, cy, R = 16*S, 16.5*S, 6*S
    d.ellipse((cx-R, cy-R*0.62, cx+R, cy+R*0.62), fill=(242, 196, 40, 255), outline=(40, 32, 10, 255), width=S//2)   # yellow disc
    for k in range(3):                                                                                               # trefoil blades
        a0 = -90 + k * 120 - 30
        pts = [(cx, cy)] + [(cx + math.cos(math.radians(a)) * R * 0.85, cy + math.sin(math.radians(a)) * R * 0.85 * 0.62) for a in range(a0, a0 + 61, 6)]
        d.polygon(pts, fill=(24, 20, 16, 255))
    d.ellipse((cx-R*0.28, cy-R*0.18, cx+R*0.28, cy+R*0.18), fill=(242, 196, 40, 255)); d.ellipse((cx-R*0.16, cy-R*0.1, cx+R*0.16, cy+R*0.1), fill=(24, 20, 16, 255))
    if with_tray:
        d.ellipse((5*S, 9*S, 27*S, 23*S), fill=(70, 74, 80, 255)); d.ellipse((6*S, 10*S, 26*S, 21*S), fill=(120, 126, 132, 255))   # tray rim
        im = shrink(im, 32, 26)
        f = Image.open(P + 'black_fungus.png').convert('RGBA'); f = f.resize((24, round(f.height * 24 / f.width)), Image.LANCZOS)
        im.alpha_composite(f, (4, 19 - f.height + 2)); return im
    return shrink(im, 32, 26)
save(outline(plate(False)), 'pz_hot'); save(plate(True), 'pz_hot_on')

# ---- Oregon: stumps, rhizomorphs, honey mushrooms ----
stump = Image.open(P + 'stump_conk.png').convert('RGBA')   # 32x26
def honey(d, x, y, s):   # one honey mushroom cap (Armillaria): tan-gold cap, darker scaly centre, pale stem
    d.rectangle((x - s*0.18, y, x + s*0.18, y + s*0.9), fill=(232, 214, 170, 255))
    d.ellipse((x - s*0.6, y - s*0.35, x + s*0.6, y + s*0.3), fill=(204, 150, 58, 255), outline=(92, 58, 20, 255), width=max(1, S//2))
    d.ellipse((x - s*0.22, y - s*0.15, x + s*0.22, y + s*0.08), fill=(150, 98, 36, 255))
def cords(d, rng, starts):   # black "bootlace" rhizomorphs creeping over the ground
    for (x0, y0, ang) in starts:
        x, y = x0, y0
        for _ in range(9):
            ang += rng.uniform(-20, 20); nx, ny = x + math.cos(math.radians(ang)) * 1.8*S, y + math.sin(math.radians(ang)) * 0.7*S
            ny = min(ny, 25.2*S)
            d.line((x, y, nx, ny), fill=(16, 10, 8, 255), width=int(1.8*S)); d.line((x, y - S*0.4, nx, ny - S*0.4), fill=(96, 70, 50, 255), width=max(1, S//3)); x, y = nx, ny
def stump_art(food, on):
    W, H = 32 * S, 26 * S; base = Image.new('RGBA', (32, 26), (0, 0, 0, 0)); base.alpha_composite(stump)
    if on:   # cords run out from the stump's foot, over the ground, to both sides and toward you
        top = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top); rng = random.Random(7 if food else 11)
        cords(d, rng, [(9*S, 23*S, 185), (23*S, 23*S, -5), (12*S, 24.5*S, 160), (20*S, 24.5*S, 20), (16*S, 24*S, 90)])
        base.alpha_composite(shrink(top, 32, 26))
    if food:
        top = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
        for x, y, s in ((7, 19, 5.5), (11, 21, 6.5), (24, 20, 5.5), (21, 22, 6)): honey(d, x*S, y*S, s*S)
        base.alpha_composite(shrink(top, 32, 26))
    return base
save(stump_art(True, False), 'pz_stump_food'); save(stump_art(False, False), 'pz_stump'); save(stump_art(True, True), 'pz_stump_on')
# floor tiles of rhizomorph cords: a trail of these grows from stump to stump as you connect them. Each tile's cords run
# from the middle of one edge to the middle of another, so neighbouring tiles join: h (left-right), v (up-down), and corners.
def cord_tile(ends, seed):
    t = Image.new('RGBA', (32 * S, 32 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(t); rng = random.Random(seed)
    pts = {'l': (0, 16), 'r': (32, 16), 'u': (16, 0), 'd': (16, 32)}
    for k in range(2):   # two cords side by side, wandering a little
        (ax, ay), (bx, by) = pts[ends[0]], pts[ends[1]]; off = (k - 0.5) * 5
        path = []
        for i in range(13):
            f = i / 12; mx, my = 16 + (1 - f) * 0, 16
            x = (1 - f) ** 2 * ax + 2 * (1 - f) * f * 16 + f * f * bx; y = (1 - f) ** 2 * ay + 2 * (1 - f) * f * 16 + f * f * by
            j = 0 if i in (0, 12) else rng.uniform(-1.2, 1.2)
            path.append(((x + (off if ends in ('ud', 'du') else 0) + j) * S, (y + (off if ends not in ('ud', 'du') else 0) + j) * S))
        d.line(path, fill=(16, 10, 8, 240), width=int(2.2 * S), joint='curve'); d.line([(x - 0.4*S, y - 0.5*S) for x, y in path], fill=(112, 82, 58, 240), width=max(1, S // 2))
    return shrink(t, 32, 32)
for name, ends in (('h', 'lr'), ('v', 'ud'), ('lu', 'lu'), ('ld', 'ld'), ('ru', 'ru'), ('rd', 'rd')): save(cord_tile(ends, len(name) * 7 + ord(ends[0])), 'pz_cords_' + name)

# ---- Oregon: a plug of dead roots across a 2-tile gap ----
W, H = 64 * S, 44 * S; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); rng = random.Random(3)
for i in range(16):
    x0 = rng.uniform(-6, 70) * S; y0 = rng.uniform(4, 40) * S; ang = rng.choice((rng.uniform(-35, 35), rng.uniform(145, 215), rng.uniform(60, 120)))
    w = rng.uniform(3.2, 6.5) * S; x, y = x0, y0
    for _ in range(14):
        ang += rng.uniform(-22, 22); nx, ny = x + math.cos(math.radians(ang)) * 3*S, y + math.sin(math.radians(ang)) * 1.6*S
        d.line((x, y, nx, ny), fill=(44, 30, 20, 255), width=int(w + 2*S)); x, y = nx, ny; w = max(1.5*S, w * 0.93)
mound = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(mound).ellipse((2*S, 10*S, 62*S, 44*S), fill=(58, 40, 28, 255)); mound.alpha_composite(im); im = mound
im2 = im.copy(); d2 = ImageDraw.Draw(im2); rng = random.Random(3)
for i in range(16):   # same strokes again, lighter and thinner, for the bark
    x0 = rng.uniform(-6, 70) * S; y0 = rng.uniform(4, 40) * S; ang = rng.choice((rng.uniform(-35, 35), rng.uniform(145, 215), rng.uniform(60, 120)))
    w = rng.uniform(3.2, 6.5) * S; x, y = x0, y0; tone = ((168, 150, 122), (190, 172, 140), (146, 128, 104))[i % 3]   # dead, bleached roots
    for _ in range(14):
        ang += rng.uniform(-22, 22); nx, ny = x + math.cos(math.radians(ang)) * 3*S, y + math.sin(math.radians(ang)) * 1.6*S
        d2.line((x, y, nx, ny), fill=tone + (255,), width=int(w)); d2.line((x, y - w*0.25, nx, ny - w*0.25), fill=tuple(min(255, c + 40) for c in tone) + (255,), width=max(1, int(w*0.3))); x, y = nx, ny; w = max(1.5*S, w * 0.93)
mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).ellipse((-2*S, 6*S, 66*S, 46*S), fill=255)   # keep it to the tunnel gap
mask = mask.filter(ImageFilter.GaussianBlur(3*S)).point(lambda v: 255 if v > 128 else 0)
im2.putalpha(Image.composite(im2.split()[3], Image.new('L', (W, H), 0), mask))
save(outline(shrink(im2, 64, 44)), 'pz_roots')
print('ok')
