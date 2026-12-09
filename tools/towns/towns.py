"""Hand-authored walk grids for the painted towns (78 x 44 tiles, 32 px each).
Order matters: walkable areas first, then solid things on top, then doors (E)."""
import json, sys
sys.path.insert(0, "tools/towns"); from walkmask import overlay
from PIL import Image
OUT = {}
def town(name, w=78, h=44):
    g = [["X"] * w for _ in range(h)]
    def f(ch):
        def put(x0, y0, x1=None, y1=None):
            x1 = x0 if x1 is None else x1; y1 = y0 if y1 is None else y1
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    if 0 <= x < w and 0 <= y < h: g[y][x] = ch
        return put
    OUT[name] = g; return f("_"), f("X"), f("E")

# ======================= JOHNSTON =======================
W, B, E = town("johnston")
# --- Memorial Park edge (north) ---
W(10, 0, 12, 4)                       # west trail into the woods (warp to the forage area)
W(9, 4, 30, 14); W(23, 8, 45, 10); W(36, 10, 40, 14); W(40, 4, 75, 14)
B(0, 4, 8, 14); B(10, 9, 12, 14); B(11, 5, 16, 7); B(16, 3, 22, 9); B(21, 8, 23, 9)    # big trees, pine, rock, maple, bench
B(25, 10, 34, 14); B(35, 13, 35, 14); B(23, 3, 30, 6)                                    # two maples, lamp, tree line
B(30, 0, 45, 7); B(36, 8, 40, 8)                                                         # the great oak (front roots = node)
B(48, 4, 56, 11); B(44, 10, 48, 11); B(50, 11, 53, 12); B(58, 10, 66, 13); B(66, 9, 77, 14); B(70, 4, 77, 9); B(43, 12, 48, 14)
B(40, 4, 47, 5)
# stone wall with two gaps
B(0, 15, 77, 16); W(16, 15, 18, 16); W(57, 15, 60, 16)
W(4, 17, 18, 18); W(55, 17, 61, 18)
# --- streets ---
W(1, 17, 4, 30); W(19, 20, 23, 30); W(53, 19, 58, 30); W(73, 19, 77, 43)
W(0, 28, 77, 30); W(26, 30, 31, 43); W(42, 30, 46, 43); W(35, 37, 37, 43); W(0, 43, 77, 43)
B(31, 30, 42, 36); B(31, 37, 34, 42); B(38, 37, 42, 42); W(31, 30, 42, 30); W(31, 37, 37, 37)  # roundabout bed + planters, ring road
B(24, 28, 32, 28)
# general store
W(4, 26, 18, 27); W(13, 25, 14, 25); B(5, 25, 12, 26); B(16, 25, 17, 26); E(13, 24); E(14, 24)
# BioLab front plaza
W(33, 25, 40, 28); B(31, 24, 32, 28); B(22, 24, 23, 27); B(40, 25, 47, 28); E(35, 25); E(36, 25); E(37, 25); W(35, 26, 37, 26)
# ranger station
W(57, 26, 73, 28); B(57, 26, 61, 27); B(70, 26, 73, 27); W(64, 25, 68, 25); E(66, 24); E(67, 24)
# your house (west) and Fern's house (east)
W(12, 36, 13, 43); E(12, 35); E(13, 35)
W(62, 36, 64, 43); E(63, 35)
OUT["johnston_doors"] = {"home": [(12, 35), (13, 35)], "fern": [(63, 35)], "lab": [(35, 25), (36, 25), (37, 25)], "station": [(66, 24), (67, 24)], "shop": [(13, 24), (14, 24)], "trail": [(10, 0), (11, 0), (12, 0)]}

# ======================= QINGYUAN =======================
W, B, E = town("qingyuan")
# node grove and the upper forest paths
W(28, 7, 42, 9); W(38, 9, 40, 13); W(27, 9, 29, 10); W(24, 10, 28, 13); W(23, 13, 27, 22); W(40, 7, 48, 9)
B(31, 0, 45, 6); B(33, 7, 37, 7)                                       # great tree + glowing roots (node)
B(38, 10, 39, 12); W(40, 10, 40, 13)                                    # stone lantern
# Forest Renewal yard
W(5, 17, 24, 19); B(6, 13, 16, 16); B(17, 12, 24, 16); B(9, 18, 19, 19); B(4, 17, 7, 19); E(11, 16); E(12, 16)
W(24, 17, 26, 19)
# museum, plaza, market
B(27, 13, 52, 23); E(39, 21); E(40, 21); W(39, 22, 41, 22)
W(25, 22, 56, 29); B(31, 22, 33, 23); B(46, 22, 48, 23); B(33, 26, 34, 27); B(45, 26, 46, 27); B(28, 27, 31, 28); B(49, 27, 53, 28)
B(30, 29, 52, 32); E(41, 32); E(42, 32)
W(25, 23, 27, 36); W(24, 33, 49, 34); W(24, 35, 40, 36); W(12, 27, 27, 29)    # left stairs, market lane, pharmacy terrace
# herbal pharmacy (west)
B(10, 20, 24, 26); E(17, 26); E(18, 26)
# covered bridge -> teahouse
W(23, 37, 35, 38); W(24, 34, 28, 37); E(22, 37); E(22, 38)
# ranger station (green roof), the cave arena stairs
B(53, 15, 65, 21); E(59, 21); W(52, 22, 63, 24)
W(67, 13, 71, 15); W(65, 15, 69, 20); W(62, 20, 66, 22); E(69, 12); E(70, 12)
# white houses (east): stairs down the left side, lane under them
B(58, 24, 63, 29); B(64, 22, 75, 27); W(60, 21, 63, 23); B(64, 27, 75, 29); E(66, 28); W(65, 29, 67, 32)
W(55, 24, 57, 33); W(55, 32, 68, 33); W(49, 33, 57, 33)
# lower house: reached from the yard in front of it
B(51, 34, 62, 37); E(55, 37); W(49, 34, 50, 40); W(51, 38, 58, 40); W(53, 41, 56, 43)
OUT["qingyuan_doors"] = {"renewal": [(11, 16), (12, 16)], "museum": [(39, 21), (40, 21)], "market": [(41, 32), (42, 32)], "pharmacy": [(17, 26), (18, 26)],
  "teahouse": [(22, 37), (22, 38)], "station": [(59, 21)], "cellar": [(69, 12), (70, 12)], "home": [(66, 28)], "home2": [(55, 37)]}

if __name__ == "__main__":
    for n in ("johnston", "qingyuan"):
        overlay(Image.open(f"/tmp/{n}_big.png"), OUT[n], f"/tmp/tc_{n}.png", scale=1)
        im = Image.open(f"/tmp/tc_{n}.png"); im.resize((im.width * 3 // 5, im.height * 3 // 5)).save(f"/tmp/tc_{n}_s.png")
        for qi, (x0, y0) in enumerate([(0, 0), (38, 0), (0, 21), (38, 21)]):
            im.crop((x0*32, y0*32, (x0+40)*32, (y0+23)*32)).save(f"/tmp/tc_{n}_q{qi}.png")
    json.dump({k: (["".join(r) for r in v] if isinstance(v, list) else v) for k, v in OUT.items()}, open("/tmp/towns_grids.json", "w"))
    print("ok")
