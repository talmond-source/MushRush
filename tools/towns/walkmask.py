"""Measure where the floor is in a painted room/town: region-grow from seed tiles over blocks whose colour
matches the seed floor palette, then call a tile walkable when most of it is floor. Manual edits finish the job."""
import numpy as np
from PIL import Image, ImageDraw
from skimage.color import rgb2lab
from collections import deque
B = 8  # block size in image px (32 px per tile -> 4x4 blocks)

def block_means(img):
    a = rgb2lab(np.asarray(img.convert("RGB")) / 255.0)
    h, w = a.shape[0] // B, a.shape[1] // B
    return a[:h * B, :w * B].reshape(h, B, w, B, 3).mean((1, 3))

def grow(img, seeds, t_pal=14.0, t_step=12.0, extra=()):
    m = block_means(img); h, w, _ = m.shape
    pal = []
    for (tx, ty) in list(seeds) + list(extra):
        pal += [m[ty * 4 + j, tx * 4 + i] for j in range(4) for i in range(4)]
    pal = np.array(pal)
    def near_pal(c): return np.min(np.linalg.norm(pal - c, axis=1)) < t_pal
    floor = np.zeros((h, w), bool); q = deque()
    for (tx, ty) in seeds:
        for j in range(4):
            for i in range(4): floor[ty * 4 + j, tx * 4 + i] = True; q.append((ty * 4 + j, tx * 4 + i))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not floor[ny, nx] and np.linalg.norm(m[ny, nx] - m[y, x]) < t_step and near_pal(m[ny, nx]):
                floor[ny, nx] = True; q.append((ny, nx))
    return floor

def tiles(floor, tw, th, thr=0.75):
    g = [["X"] * tw for _ in range(th)]
    for ty in range(th):
        for tx in range(tw):
            if floor[ty * 4:ty * 4 + 4, tx * 4:tx * 4 + 4].mean() >= thr: g[ty][tx] = "_"
    return g

def overlay(img, g, out, floor=None, scale=2):
    im = img.convert("RGB"); d = ImageDraw.Draw(im, "RGBA"); th, tw = len(g), len(g[0])
    for y in range(th):
        for x in range(tw):
            c = g[y][x]
            if c == "X": d.rectangle([x*32, y*32, x*32+31, y*32+31], fill=(120, 0, 0, 120))
            elif c == "_": d.rectangle([x*32+3, y*32+3, x*32+28, y*32+28], fill=(0, 255, 90, 95))
            elif c == "E": d.rectangle([x*32, y*32, x*32+31, y*32+31], fill=(0, 120, 255, 130))
            elif c == "C": d.rectangle([x*32, y*32, x*32+31, y*32+31], fill=(255, 200, 0, 110))
            d.rectangle([x*32, y*32, x*32+31, y*32+31], outline=(255, 255, 255, 60))
    for x in range(tw): d.text((x*32+2, 1), str(x), fill=(255, 255, 0))
    for y in range(th): d.text((1, y*32+2), str(y), fill=(255, 255, 0))
    im.resize((im.width * scale, im.height * scale), Image.NEAREST).save(out)
