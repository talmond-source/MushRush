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
t.enc = E([("shiitake", 10, 13, 18), ("wood_ear", 10, 13, 14), ("snow_fungus", 11, 14, 10), ("straw_mushroom", 10, 13, 12), ("velvet_foot", 10, 13, 10), ("bamboo_fungus", 11, 14, 8), ("lingzhi", 12, 14, 4), ("matsutake", 13, 14, 2), ("fu_ling", 12, 14, 3), ("golden_oyster", 10, 13, 20), ("witchs_butter", 10, 13, 15), ("oyster", 10, 13, 15), ("turkey_tail", 11, 14, 15), ("green_mold", 10, 13, 12), ("lions_mane", 12, 14, 10), ("earthstar", 10, 12, 8), ("shaggy_mane", 10, 12, 5)],
          [("green_pepe", 10, 13, 25), ("velvet_foot", 10, 13, 12), ("bitter_oyster", 10, 13, 15), ("oyster", 10, 13, 15), ("lions_mane", 12, 14, 12), ("green_mold", 10, 13, 15), ("witchs_butter", 10, 13, 10), ("golden_oyster", 10, 13, 15)])
print("qingyuan wild tiles:", wild(t, 2, 18, 6, 21) + wild(t, 25, 6, 31, 7) + wild(t, 13, 6, 22, 7))

# ---- Cypress Landing (Florida): sawgrass and saw palmetto around the stilt houses. Lv 14-19 ----
t = T["swamp"]; t.route, t.tuft, t.tuft_bed = True, "sawgrass_tuft", "#4f6228"
t.enc = E([("green_parasol", 14, 17, 14), ("cinnabar_polypore", 14, 17, 12), ("earthball", 14, 17, 10), ("column_stinkhorn", 14, 17, 10), ("american_caesars", 15, 18, 6), ("zombie_ant", 16, 19, 5), ("pink_oyster", 14, 17, 20), ("indigo_milkcap", 15, 18, 15), ("earthstar", 14, 17, 14), ("dog_vomit_slime", 14, 17, 14), ("titan_mushroom", 16, 19, 10), ("stinkhorn", 15, 18, 10), ("lobster", 16, 19, 8), ("golden_oyster", 15, 17, 6)],
          [("jack_o_lantern", 15, 18, 25), ("zombie_ant", 16, 19, 12), ("column_stinkhorn", 14, 17, 12), ("stinkhorn", 15, 18, 20), ("pink_oyster", 14, 17, 20), ("bitter_oyster", 14, 17, 15), ("titan_mushroom", 16, 19, 10), ("indigo_milkcap", 15, 18, 10)])
print("swamp wild tiles:", wild(t, 6, 18, 13, 20) + wild(t, 21, 6, 27, 8))

# ---- Boston: the leaf-littered Common and its lawns and mulch beds. Lv 22-27 ----
t = T["boston"]; t.route, t.tuft, t.tuft_bed = True, "litter_tuft", "#6a4a24"
t.enc = E([("inky_cap", 22, 25, 14), ("fairy_ring", 22, 25, 14), ("dryads_saddle", 23, 26, 10), ("artists_conk", 24, 27, 8), ("citric_mold", 22, 25, 10), ("stachybotrys", 22, 25, 8), ("brewers_yeast", 23, 26, 4), ("plastic_eater", 25, 27, 3), ("shaggy_mane", 22, 25, 18), ("giant_puffball", 23, 26, 14), ("green_mold", 22, 25, 14), ("turkey_tail", 22, 25, 12), ("birch_polypore", 23, 26, 12), ("dog_vomit_slime", 22, 25, 10), ("fly_agaric", 24, 27, 8), ("morel", 24, 27, 6), ("oyster", 22, 25, 6)],
          [("inky_cap", 22, 25, 15), ("stachybotrys", 22, 25, 12), ("citric_mold", 22, 25, 10), ("bitter_oyster", 22, 25, 15), ("jack_o_lantern", 23, 26, 15), ("green_mold", 22, 25, 15), ("oyster", 22, 25, 15), ("stinkhorn", 23, 26, 10), ("birch_polypore", 23, 26, 10), ("destroying_angel", 26, 27, 3)])
print("boston wild tiles:", wild(t, 14, 2, 16, 8) + wild(t, 20, 2, 23, 5))

# ---- Otztal (Copper Age Alps): meadow tussocks under larch and birch. Lv 31-36 ----
t = T["alpine"]; t.route, t.tuft, t.tuft_bed = True, "alpine_tuft", "#4a7a30"
t.enc = E([("red_fly_agaric", 31, 35, 14), ("larch_bolete", 31, 35, 14), ("parasol", 31, 35, 12), ("saffron_milkcap", 32, 35, 10), ("amethyst_deceiver", 31, 34, 10), ("chaga", 33, 36, 5), ("ergot", 33, 36, 5), ("charcoal_cup", 31, 34, 6), ("tinder_polypore", 31, 35, 18), ("birch_polypore", 31, 35, 18), ("sickener", 32, 35, 12), ("fly_agaric", 32, 35, 12), ("black_trumpet", 32, 35, 10), ("morel", 33, 36, 8), ("giant_puffball", 32, 35, 8), ("lions_mane", 34, 36, 4)],
          [("chaga", 33, 36, 10), ("charcoal_cup", 31, 34, 8), ("red_fly_agaric", 31, 35, 10), ("tinder_polypore", 31, 35, 20), ("birch_polypore", 31, 35, 15), ("black_trumpet", 32, 35, 15), ("witchs_butter", 31, 34, 10), ("lions_mane", 34, 36, 5)])
print("alpine wild tiles:", wild(t, 2, 9, 10, 12) + wild(t, 19, 9, 23, 12) + wild(t, 20, 19, 28, 21))

# ---- Cape Canaveral: the flooded, overgrown old Mission Control wing (a room). Lv 38-43 ----
r = R["c_hall"]; r.route, r.tuft, r.tuft_bed = True, "moss_tuft", "#3a4a2c"
r.enc = E([("stachybotrys", 38, 41, 16), ("citric_mold", 38, 41, 12), ("wolfs_milk", 38, 41, 10), ("chocolate_tube", 38, 41, 10), ("artists_conk", 39, 42, 10), ("cinnabar_polypore", 39, 42, 10),
           ("pink_oyster", 39, 42, 10), ("inky_cap", 39, 42, 8), ("dog_vomit_slime", 38, 41, 8), ("zombie_ant", 41, 43, 4)],
          [("jack_o_lantern", 39, 42, 18), ("bitter_oyster", 38, 41, 16), ("stachybotrys", 38, 41, 14), ("wolfs_milk", 38, 41, 12), ("chocolate_tube", 38, 41, 12), ("zombie_ant", 41, 43, 8)])
r.wild = {(x, y) for x in range(5, 23) for y in (3, 4, 6, 7) if (x * 7 + y * 3) % 5 != 0} - {(7, 4), (14, 6), (21, 5)}
r.wild -= solid_cells(r); print("c_hall wild tiles:", len(r.wild))

# ---- Lunar Biodome: the overgrown Fungal Dome, the game's highest wild area (a room). Lv 42-47 ----
r = R["m_dome"]; r.route, r.tuft, r.tuft_bed, r.music = True, "glow_tuft", "#2a2440", r.music
r.enc = E([("titan_mushroom", 42, 46, 14), ("lions_mane", 42, 46, 10), ("brewers_yeast", 42, 45, 10), ("shiitake", 42, 46, 10), ("pink_oyster", 42, 45, 8), ("golden_oyster", 42, 45, 8),
           ("lingzhi", 43, 47, 6), ("citric_mold", 42, 45, 8), ("stachybotrys", 42, 45, 8), ("green_pepe", 42, 45, 8), ("destroying_angel", 45, 47, 3), ("matsutake", 45, 47, 2)],
          [("green_pepe", 42, 46, 18), ("jack_o_lantern", 42, 46, 16), ("bitter_oyster", 42, 45, 12), ("titan_mushroom", 42, 46, 10), ("lions_mane", 42, 46, 10), ("stachybotrys", 42, 45, 8), ("destroying_angel", 45, 47, 3)], rate=0.14)
r.wild = {(x, y) for x in list(range(1, 8)) + list(range(11, 17)) for y in range(5, 11)} - {(14, 6), (4, 9), (9, 7)}
r.wild -= solid_cells(r); print("m_dome wild tiles:", len(r.wild))
