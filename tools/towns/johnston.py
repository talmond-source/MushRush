import sys, json; sys.path.insert(0, "tools/towns"); from grid import Grid
G = Grid(52, 29)
W = lambda *a: G.r(*a, "_"); B = lambda *a: G.r(*a, "X")
# --- north park (Memorial Park edge) ---
W(7, 0, 8, 3); W(7, 4, 8, 5); W(8, 6, 12, 6); W(9, 6, 16, 8); W(15, 3, 21, 6); W(11, 7, 12, 12)   # west trail, clearing, wall gap
B(14, 5, 15, 5)                                                    # bench
W(22, 5, 31, 9); W(25, 9, 26, 11); B(24, 9, 24, 10); B(27, 9, 27, 10)  # oak lawn, gate stairs
B(22, 0, 30, 4); B(25, 5, 26, 5)                                   # the great oak (roots row 5 = node)
W(31, 2, 48, 9); B(33, 3, 36, 6); B(33, 7, 34, 7); B(37, 7, 43, 8); B(44, 5, 47, 9); B(47, 6, 48, 9); B(43, 3, 44, 3)
W(38, 9, 40, 12)                                                   # east wall gap down to the road
B(0, 10, 51, 10); W(11, 10, 12, 10); W(25, 10, 26, 10); W(38, 10, 40, 10)   # stone walls with three gaps
W(13, 11, 37, 11)                                                  # strip behind the BioLab
# --- streets ---
W(1, 13, 3, 18); W(12, 12, 15, 18); W(0, 18, 51, 20)               # west block ring + main street
W(36, 12, 38, 19); W(36, 12, 51, 13); W(49, 12, 51, 28)            # east roads
W(17, 20, 20, 28); W(29, 20, 31, 28); W(0, 28, 51, 28); W(23, 25, 25, 28)
B(21, 20, 28, 24); W(20, 20, 20, 24); W(28, 20, 28, 24)            # roundabout bed, ring road
W(20, 24, 29, 24)
B(20, 25, 22, 27); B(26, 25, 28, 27)                               # planter beds
# --- buildings & yards (block) ---
B(4, 12, 11, 17); W(9, 17, 10, 17); G.r(9, 17, 9, 17, "E")         # general store, door
B(16, 12, 35, 17); W(22, 17, 25, 17); G.r(23, 17, 24, 17, "E")     # BioLab + greenhouse, front doors
B(17, 18, 21, 18); B(26, 18, 31, 18); B(15, 15, 15, 17); B(35, 15, 35, 18)  # planters, lamps
B(39, 12, 48, 17); W(43, 17, 45, 17); G.r(44, 17, 44, 17, "E")     # ranger station
B(1, 21, 16, 27); W(8, 25, 9, 27); G.r(8, 24, 8, 24, "E")          # your house block, walkway, door
B(32, 21, 48, 27); W(41, 25, 42, 27); G.r(42, 24, 42, 24, "E")     # Fern's house block
B(17, 21, 17, 23); B(31, 21, 31, 23)                               # street lamps
B(50, 14, 51, 27)                                                  # east edge trees
rows = G.rows(); json.dump(rows, open("/tmp/johnston_rows.json", "w"))
G.overlay("/tmp/johnston_full.png", "/tmp/jcheck.png")
print("\n".join(rows))
