# Build 3: a wild area in each of the four towns, so every non-starter species can be caught somewhere and wild levels climb
# with the leaders. exec'd inside layouts.py after routes.py. Encounter tiles use '"' (tile key "litter", enc "litter");
# each town supplies its own table and its own tuft art. Species are placed where they really grow (habitat notes in
# src/12_data_species.js). Qingyuan is reached first through the node tree, so its levels bridge the Johnston routes (2-10)
# and Cypress Landing (leader 20-22). No Cordyceps in Qingyuan.
KIND_COLORS["wild"] = (150, 160, 70); KIND_TEXT["wild"] = "tall grass where wild mushrooms hide"
def E(day, night, rate=0.12):
    f = lambda L: "[" + ", ".join(f'{{ sp: "{s}", min: {a}, max: {b}, w: {w} }}' for s, a, b, w in L) + "]"
    return f"{{ litter: {{ rate: {rate},\n      day: {f(day)},\n      night: {f(night)} }} }}"
def wild(t, x0, y0, x1, y1, skip=()):
    S = solid_cells(t); rows = t.rows()
    busy = set(skip) | set(c for cells in getattr(t, "doors", {}).values() for c in cells)
    import re
    for txt in t.npcs: busy.add((int(re.search(r'(?<![a-z])"?x"?: (\d+)', txt).group(1)), int(re.search(r'(?<![a-z])"?y"?: (\d+)', txt).group(1))))
    for w_ in t.warps: m_ = re.search(r'x: (\d+), y: (\d+)', w_); busy.add((int(m_.group(1)), int(m_.group(2))))
    n = 0
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x, y) in S or (x, y) in busy or rows[y][x] != ".": continue
            if any((x, y + 1) == d for d in busy): continue        # keep the square in front of doors and people clear
            t.g[y][x] = '"'; t.kind[y][x] = "wild"; n += 1
    return n

# ---- Qingyuan (Zhejiang): subtropical forest edge and shiitake-log groves. Lv 10-14 ----
t = T["qingyuan"]; t.route, t.tuft, t.tuft_bed = True, "moss_tuft", "#3f6a2c"
t.enc = E([("golden_oyster", 10, 13, 20), ("witchs_butter", 10, 13, 15), ("oyster", 10, 13, 15), ("turkey_tail", 11, 14, 15), ("green_mold", 10, 13, 12), ("lions_mane", 12, 14, 10), ("earthstar", 10, 12, 8), ("shaggy_mane", 10, 12, 5)],
          [("bitter_oyster", 10, 13, 25), ("oyster", 10, 13, 20), ("lions_mane", 12, 14, 15), ("green_mold", 10, 13, 15), ("witchs_butter", 10, 13, 10), ("golden_oyster", 10, 13, 15)])
print("qingyuan wild tiles:", wild(t, 2, 18, 6, 21) + wild(t, 25, 6, 31, 7) + wild(t, 13, 6, 22, 7))

# ---- Cypress Landing (Florida): sawgrass and saw palmetto around the stilt houses. Lv 14-19 ----
t = T["swamp"]; t.route, t.tuft, t.tuft_bed = True, "sawgrass_tuft", "#4f6228"
t.enc = E([("pink_oyster", 14, 17, 20), ("indigo_milkcap", 15, 18, 15), ("earthstar", 14, 17, 14), ("dog_vomit_slime", 14, 17, 14), ("titan_mushroom", 16, 19, 10), ("stinkhorn", 15, 18, 10), ("lobster", 16, 19, 8), ("golden_oyster", 15, 17, 6)],
          [("jack_o_lantern", 15, 18, 25), ("stinkhorn", 15, 18, 20), ("pink_oyster", 14, 17, 20), ("bitter_oyster", 14, 17, 15), ("titan_mushroom", 16, 19, 10), ("indigo_milkcap", 15, 18, 10)])
print("swamp wild tiles:", wild(t, 6, 18, 13, 20) + wild(t, 21, 6, 27, 8))

# ---- Boston: the leaf-littered Common and its lawns and mulch beds. Lv 22-27 ----
t = T["boston"]; t.route, t.tuft, t.tuft_bed = True, "litter_tuft", "#6a4a24"
t.enc = E([("shaggy_mane", 22, 25, 18), ("giant_puffball", 23, 26, 14), ("green_mold", 22, 25, 14), ("turkey_tail", 22, 25, 12), ("birch_polypore", 23, 26, 12), ("dog_vomit_slime", 22, 25, 10), ("fly_agaric", 24, 27, 8), ("morel", 24, 27, 6), ("oyster", 22, 25, 6)],
          [("bitter_oyster", 22, 25, 15), ("jack_o_lantern", 23, 26, 15), ("green_mold", 22, 25, 15), ("oyster", 22, 25, 15), ("stinkhorn", 23, 26, 10), ("birch_polypore", 23, 26, 10), ("destroying_angel", 26, 27, 3)])
print("boston wild tiles:", wild(t, 14, 2, 16, 8) + wild(t, 20, 2, 23, 5))

# ---- Otztal (Copper Age Alps): meadow tussocks under larch and birch. Lv 31-36 ----
t = T["alpine"]; t.route, t.tuft, t.tuft_bed = True, "alpine_tuft", "#4a7a30"
t.enc = E([("tinder_polypore", 31, 35, 18), ("birch_polypore", 31, 35, 18), ("sickener", 32, 35, 12), ("fly_agaric", 32, 35, 12), ("black_trumpet", 32, 35, 10), ("morel", 33, 36, 8), ("giant_puffball", 32, 35, 8), ("lions_mane", 34, 36, 4)],
          [("tinder_polypore", 31, 35, 20), ("birch_polypore", 31, 35, 15), ("black_trumpet", 32, 35, 15), ("witchs_butter", 31, 34, 10), ("lions_mane", 34, 36, 5)])
print("alpine wild tiles:", wild(t, 2, 9, 10, 12) + wild(t, 19, 9, 23, 12) + wild(t, 20, 19, 28, 21))
