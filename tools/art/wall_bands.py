# Ember Temple (and Glacier Ice Tunnels) wall fix (code only, no new painting).
# Usage: python3 tools/art/wall_bands.py art/shells/a_temple.webp out.png   (add --no-tree for art/shells/a_arena.webp). Run once on the original paintings.
# The painted shell repeats one ~23 px strip of snowy ledge three times (rows ~131-200), which reads in game as stacked bands.
# We drop two of the repeats and stretch the unique upper wall down to fill the space, so the floor line stays where the
# map expects it. The birch with the tinder fungus is painted into the shell, so it is lifted out first and put back unchanged.
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
HAS_TREE = '--no-tree' not in sys.argv   # the Glacier Ice Tunnels (a_arena) wall has the same repeats and no tree
CUT, KEEP = 131, 177            # rows 0..CUT are unique wall; rows KEEP.. are the last ledge strip, snowbank and floor
o = np.asarray(Image.open(src).convert('RGB')).astype(float); H, W, _ = o.shape
r, g, b = o[..., 0], o[..., 1], o[..., 2]
# the tree: warm pixels (leaves, birch bark, fungus) inside the tree's box; ice and snow are blue
box = np.zeros((H, W), bool); box[85:232, 140:270] = True
tree = box & (r >= b - 8)
# keep only the tree itself: the biggest warm blob (the glowing mycelium veins nearby are warm too, but separate)
lab = np.zeros((H, W), int); best, bestn, k = 0, 0, 0
for y0, x0 in zip(*np.nonzero(tree)):
    if lab[y0, x0]: continue
    k += 1; st = [(y0, x0)]; lab[y0, x0] = k; n = 0
    while st:
        y, x = st.pop(); n += 1
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and tree[yy, xx] and not lab[yy, xx]: lab[yy, xx] = k; st.append((yy, xx))
    if n > bestn: best, bestn = k, n
tree = lab == best
if not HAS_TREE: tree = np.zeros((H, W), bool)
# grow the mask by 1 px for the dark outline
t = tree.copy()
for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)): t |= np.roll(np.roll(tree, dy, 0), dx, 1) & box
tree = t
# background without the tree: fill the hole by repeated neighbour averaging
bg = o.copy(); hole = tree.copy(); bg[hole] = 0; known = ~hole
for _ in range(400):
    acc = np.zeros_like(bg); cnt = np.zeros((H, W))
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        acc += np.roll(np.roll(bg * known[..., None], dy, 0), dx, 1); cnt += np.roll(np.roll(known, dy, 0), dx, 1)
    fill = hole & (cnt > 0); bg[fill] = acc[fill] / cnt[fill][:, None]; known = known | fill
bgim = Image.fromarray(bg.clip(0, 255).astype(np.uint8))
top = bgim.crop((0, 0, W, CUT)).resize((W, KEEP), Image.LANCZOS)
out = bgim.copy(); out.paste(top, (0, 0))
a = np.asarray(out).astype(float)
# soften the join at KEEP over 3 rows
for i, w in enumerate((0.25, 0.5, 0.75)):
    a[KEEP + i] = a[KEEP - 1] * (1 - w) + a[KEEP + i] * w
a[tree] = o[tree]
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(dst)
