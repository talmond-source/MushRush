"""Pixel-art encounter tufts for the town wild areas (32 px wide, same scale as litter_tuft/moss_tuft): art/props/<name>.png"""
import math, random
from PIL import Image
def blade(px, x0, y0, ang, L, col, dark, w=1):
    for i in range(L):
        t = i / L; x = x0 + math.sin(ang) * i + math.sin(ang) * t * t * 3; y = y0 - math.cos(ang) * i * (1 - t * 0.15)
        for k in range(w if t < 0.6 else 1):
            c = col if (i % 4) else dark
            px(int(round(x)) + k, int(round(y)), c)
def make(name, W, H, draw, seed):
    random.seed(seed); im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); P = im.load()
    def px(x, y, c):
        if 0 <= x < W and 0 <= y < H: P[x, y] = c + (255,) if len(c) == 3 else c
    draw(px, W, H)
    # 1px dark outline on transparent neighbours (matches the painted tufts)
    O = im.copy(); Q = O.load()
    for y in range(H):
        for x in range(W):
            if P[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < W and 0 <= yy < H and P[xx, yy][3] and P[xx, yy][:3] != (0, 0, 0):
                    r, g, b, _ = P[xx, yy]; Q[x, y] = (int(r * .3), int(g * .3), int(b * .35), 255); break
    O.save(f"art/props/{name}.png"); print(name, O.size)

def sawgrass(px, W, H):
    # saw palmetto + sawgrass: stiff fanned blades, olive to yellow-green, a few dead brown ones, a fan frond in the middle
    G = [(118, 140, 52), (142, 162, 64), (96, 118, 44), (170, 182, 86)]; D = (62, 80, 34); B = [(150, 112, 60), (120, 88, 48)]
    for i in range(18):
        x0 = 8 + random.random() * 16; ang = (x0 - 16) / 8 * 0.75 + (random.random() - 0.5) * 0.4; L = 14 + int(random.random() * 10)
        col = random.choice(B) if random.random() < 0.15 else random.choice(G)
        blade(px, x0, H - 2, ang, L, col, D, 2)
    cx, cy = 16, H - 9   # palmetto fan
    for k in range(-5, 6):
        a = k * 0.26; 
        for i in range(3, 14): px(int(cx + math.sin(a) * i * 1.2), int(cy - math.cos(a) * i * 0.9), (150, 170, 70) if i % 3 else (88, 112, 44))
    for x in range(6, 27): px(x, H - 1, (88, 104, 46)); px(x, H - 2, (110, 128, 54))

def alpine(px, W, H):
    # alpine meadow tussock: fine grass with gentian blue, white and yellow flowers
    G = [(110, 160, 70), (130, 180, 80), (90, 140, 60), (150, 190, 96)]; D = (60, 100, 44)
    for i in range(34):
        x0 = 3 + random.random() * 26; ang = (x0 - 16) / 16 * 0.7 + (random.random() - 0.5) * 0.6; L = 6 + int(random.random() * 9)
        blade(px, x0, H - 2, ang, L, random.choice(G), D)
    for (x, y, c) in [(8, 6, (60, 90, 210)), (9, 6, (80, 110, 230)), (21, 4, (245, 245, 235)), (20, 5, (245, 245, 235)), (22, 5, (245, 245, 235)), (21, 5, (240, 200, 60)),
                      (14, 8, (240, 210, 60)), (15, 8, (250, 230, 90)), (25, 9, (70, 100, 220)), (5, 10, (245, 240, 230)), (17, 3, (200, 120, 200))]:
        px(x, y, c); px(x, y + 1, (40, 90, 40))
    for x in range(5, 28): px(x, H - 1, (80, 120, 52)); px(x, H - 2, (98, 140, 60))

make("sawgrass_tuft", 32, 28, sawgrass, 3)
make("alpine_tuft", 32, 22, alpine, 5)
