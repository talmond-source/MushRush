import sys, json; sys.path.insert(0, "tools/towns"); from grid import Grid
G = Grid(52, 29)
W = lambda *a: G.r(*a, "_"); B = lambda *a: G.r(*a, "X"); E = lambda x, y: G.r(x, y, x, y, "E")
# walkable areas first ...
W(22, 5, 30, 6); W(25, 6, 28, 8)                                   # node lawn + lantern stairs
W(14, 6, 24, 6); W(15, 6, 16, 12); W(18, 8, 33, 8)                 # west path; strip above the hall
W(29, 8, 43, 9); W(44, 9, 47, 15)                                  # east path; cave stairs down past the station
W(4, 10, 15, 11); W(13, 12, 14, 13); W(13, 13, 18, 13); W(16, 13, 18, 17)   # renewal yard, stairs, lane to plaza
W(25, 15, 28, 15); W(18, 16, 38, 18)                               # museum steps, plaza
W(38, 14, 44, 15); W(43, 19, 44, 21)                               # station porch; white-house steps
W(8, 18, 18, 18); W(17, 18, 18, 22)                                # pharmacy terrace, stairs down
W(18, 22, 46, 22); W(18, 23, 32, 23); W(36, 18, 37, 21)            # market lane, east stairs
W(26, 23, 28, 28); W(23, 23, 24, 24); W(14, 25, 24, 25)            # south stairs, bridge
W(35, 26, 36, 27); W(28, 27, 42, 27); W(28, 28, 36, 28); W(29, 24, 32, 26)
# ... then everything solid inside them
B(24, 7, 24, 8); B(28, 7, 28, 7)                                   # lanterns
B(5, 10, 10, 10); B(12, 10, 15, 10)                                # renewal shed and greenhouse fronts
B(31, 16, 32, 16); B(29, 17, 30, 18)                               # potted bonsai
B(20, 19, 35, 21); B(33, 23, 42, 25)                               # market stalls, lower house
# doors
E(8, 10); E(26, 14); E(27, 14); E(39, 13); E(44, 19); E(36, 25); E(11, 17); E(12, 17); E(26, 21); E(13, 25); E(46, 8)
rows = G.rows(); json.dump(rows, open("/tmp/qingyuan_rows.json", "w"))
G.overlay("/tmp/qingyuan_full.png", "/tmp/qcheck.png")
