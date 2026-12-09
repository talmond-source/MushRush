"""Hand-authored walk grids for every painted room. X = blocked, _ = floor, C = counter (talk across), E = doormat.
Run: python3 tools/towns/rooms.py  -> /tmp/rooms_grids.json + /tmp/rc_<room>.png check overlays."""
import json, sys
sys.path.insert(0, "tools/towns"); from walkmask import overlay
from PIL import Image
R = {}
def room(name, w, h):
    g = [["X"] * w for _ in range(h)]
    def f(ch):
        def put(x0, y0, x1=None, y1=None):
            x1 = x0 if x1 is None else x1; y1 = y0 if y1 is None else y1
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    if 0 <= x < w and 0 <= y < h: g[y][x] = ch
        return put
    R[name] = g; return f("_"), f("X"), f("C"), f("E")

# ---------------- Johnston ----------------
W, B, C, E = room("j_home1", 18, 12)
W(1, 5, 16, 11); W(15, 4, 16, 4)                       # floor; bottom stair step (warp)
B(2, 6, 5, 9); B(1, 9, 1, 10); B(10, 5, 13, 7); B(10, 8, 11, 9); B(15, 6, 16, 8); B(16, 9, 16, 10)
E(8, 11, 9, 11)
W, B, C, E = room("j_home2", 15, 12)
W(1, 5, 13, 11); W(13, 4)                              # floor; top of the stairs (warp)
B(1, 4, 4, 6); B(12, 6, 13, 8); B(11, 8, 13, 11); B(1, 7, 4, 10); B(0, 10, 1, 11); B(5, 10)
W, B, C, E = room("j_lab", 18, 12)
W(1, 5, 14, 11)
B(1, 5, 4, 9); B(0, 9, 1, 11); B(13, 5); B(6, 6, 12, 6); C(6, 7, 12, 7)
E(7, 11, 10, 11)
W, B, C, E = room("j_rival", 18, 12)
W(1, 5, 16, 11)
B(1, 5, 4, 7); B(6, 5, 8, 5); B(2, 8, 6, 9); B(0, 8, 1, 10); B(3, 10, 6, 10); B(9, 6, 13, 9); B(15, 4, 17, 9); B(16, 10, 17, 11)
E(8, 11, 9, 11)
W, B, C, E = room("j_store", 18, 12)
W(3, 5, 14, 11); C(2, 5, 7, 5); W(4, 4)                 # clerk behind the counter at (4,4)
B(0, 5, 2, 11); B(4, 7, 4, 10); B(7, 6, 11, 9); B(13, 7, 14, 9); B(14, 5, 14, 6); B(15, 5, 17, 11)
E(8, 11, 9, 11)
W, B, C, E = room("j_station", 18, 12)
W(1, 6, 15, 11); C(6, 6, 13, 6); W(9, 5)               # ranger behind the counter
B(0, 6, 2, 10); B(3, 6, 5, 10); B(6, 9, 7, 10); B(11, 9, 12, 10); B(16, 5, 17, 11)
E(8, 11, 10, 11)

# ---------------- Qingyuan ----------------
W, B, C, E = room("q_station", 18, 12)
W(1, 6, 15, 11); C(6, 6, 13, 6); W(9, 5)
B(0, 6, 2, 10); B(3, 7, 5, 10); B(6, 9, 7, 10); B(11, 9, 11, 10); B(15, 7, 17, 11); B(16, 5, 17, 6)
E(8, 11, 10, 11)
W, B, C, E = room("q_market", 18, 12)
W(1, 6, 16, 11); C(5, 5, 13, 5); W(9, 4)
B(0, 5, 1, 11); B(2, 6, 7, 10); B(10, 6, 15, 10); B(15, 5, 17, 8)
E(7, 11, 10, 11)
W, B, C, E = room("q_renewal", 18, 12)
W(1, 6, 16, 11)
B(1, 4, 4, 6); B(5, 6, 6, 6); B(12, 6, 13, 6); B(14, 4, 17, 7); B(1, 7, 4, 10); B(6, 7, 11, 10); B(13, 7, 17, 10)
E(7, 11, 9, 11)
W, B, C, E = room("q_home", 16, 12)
W(1, 6, 14, 11)
B(1, 5, 4, 6); B(13, 6, 14, 10); B(0, 7, 2, 10); B(5, 7, 10, 9); B(6, 6, 9, 6)
E(6, 11, 8, 11)
W, B, C, E = room("q_museum", 20, 12)
W(3, 6, 17, 11); W(1, 11, 18, 11)
B(4, 7, 5, 9); B(8, 6, 11, 9); B(14, 7, 15, 9); B(16, 7, 19, 10); B(6, 10, 7, 11); B(12, 10, 12, 11)
E(8, 11, 10, 11)
W, B, C, E = room("q_pharmacy", 16, 12)
W(7, 8, 8, 9); W(7, 10, 14, 10); W(1, 11, 14, 11); C(5, 7, 9, 7); W(7, 6)   # Lan Ying behind the counter
E(7, 11, 9, 11)
W, B, C, E = room("q_teahouse", 18, 12)
W(1, 6, 16, 11)
B(1, 6, 4, 6); B(1, 7, 2, 8); B(3, 7, 7, 9); B(15, 6); B(5, 10); B(7, 6, 10, 7); B(10, 8, 14, 9); B(11, 10, 12, 10); B(16, 6, 17, 11); B(12, 5, 13, 5)
E(7, 11, 10, 11)
W, B, C, E = room("q_cellar0", 18, 12)
W(3, 5, 13, 11); B(4, 5, 6, 5); B(12, 5, 13, 5)
E(7, 11, 9, 11)

json.dump({k: ["".join(r) for r in g] for k, g in R.items()}, open("/tmp/rooms_grids.json", "w"))
for k, g in R.items(): overlay(Image.open(f"art/rooms/{k}.webp"), g, f"/tmp/rc_{k}.png", scale=1)
print("ok", len(R))
