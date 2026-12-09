# Towns 2-4, Cape Canaveral and the Moon Biodome. exec'd inside layouts.py (uses Room/Town/room/station/R/T/P).
KIND_COLORS = {"cypress": (40, 70, 40), "swamp": (60, 90, 70), "boardwalk": (170, 120, 70), "sand": (220, 200, 150),
               "trees": (40, 90, 50), "street": (90, 90, 95), "brick": (180, 110, 90), "harbor": (40, 90, 150), "dock": (140, 100, 60),
               "conifer": (30, 70, 45), "glacier": (220, 235, 245), "meadow": (120, 175, 80), "stream": (70, 150, 210),
               "scrub": (120, 140, 80), "concrete": (200, 200, 195), "ocean": (40, 110, 170),
               "rim": (60, 60, 65), "regolith": (160, 160, 158), "walkway": (110, 120, 135), "crater": (100, 100, 100)}
KIND_TEXT = {"cypress": "thick bald-cypress swamp forest border", "swamp": "dark cypress swamp water with lily pads and cypress knees",
             "boardwalk": "wooden boardwalk on stilts over the water", "grass": "sunny grass and sand with saw palmetto clumps",
             "trees": "dense autumn park trees", "street": "asphalt city street with crosswalk stripes", "brick": "red-brick sidewalk",
             "harbor": "harbor water", "dock": "wooden harbor dock",
             "conifer": "thick larch and spruce forest border", "glacier": "white glacier ice and snow (no one walks there)",
             "meadow": "green alpine meadow with wildflowers", "stream": "a clear mountain stream", "dirt": "trampled dirt path", "bridge": "a small log bridge",
             "scrub": "coastal scrub and palmetto border", "sand": "sandy ground with dune grass", "concrete": "concrete launch pad and roads", "ocean": "Atlantic ocean surf",
             "rim": "jagged grey crater-rim rocks border", "regolith": "grey dusty lunar regolith with footprints and small craters",
             "walkway": "metal grate walkway paths", "crater": "a deep crater (no one walks there)", "forest": "thick forest border"}

def border(t, kind, w=2):
    t.fill(0, 0, t.w - 1, w - 1, "T", kind); t.fill(0, t.h - w, t.w - 1, t.h - 1, "T", kind)
    t.fill(0, 0, w - 1, t.h - 1, "T", kind); t.fill(t.w - w, 0, t.w - 1, t.h - 1, "T", kind)

def node(t, k, x, y, key):
    t.p(k, x, y); yy = y + P[k]["d"] - 1
    t.objects += [f'{{ id: "{key}node{i}", x: {x + i}, y: {yy}, sprite: null, script: "node", arg: "{key}" }}' for i in range(P[k]["w"])]

def arena(id, name, shell, big, small, desc):
    """Tall underground arena: three barriers with alternating gaps; the leader waits at the top."""
    r = room(id, name, 16, 24, shell, music="station", style_ref=shell, desc=desc)
    bw = P[big]["w"]
    for y, gap_right in ((18, True), (13, False), (8, True)):
        xs = range(0, 13, bw) if gap_right else range(3, 16, bw)
        for x in xs:
            if x + bw <= (13 if gap_right else 16): r.p(big, x, y)
        filled = max(x + bw for x in xs if x + bw <= (13 if gap_right else 16))
        for x in range(filled, 13 if gap_right else 16): r.p(small, x, y)
        if not gap_right:
            for x in range(0, 3): pass
    return r

# ============================== Florida: Cypress Landing ==============================
station("s_station", "Cypress Landing Ranger Station", "s_station", "ranger_swamp", "screened-porch windows, white-painted wood walls, a mounted airboat propeller and a stuffed rubber alligator, fishing nets, a lagoon map", "s_station",
        '{ id: "s_st_kid", x: 10, y: 5, sprite: "s_kid", dir: "left", move: "still", talk: ["I log every golden oyster I find on my phone.", "The rangers say photos with GPS help scientists map an invasion."] }')
r = room("s_market", "Boardwalk Farmers' Market", 15, 10, "s_market", style_ref="s_market",
         desc="a breezy farmers' market hall on stilts over a swamp: weathered wooden plank floor, open screened walls showing cypress trees and Spanish moss, ceiling fans, string lights, shelves of grow-kit boxes on the back wall")
r.p("kit_stall", 6, 3).p("grow_shelf", 0, 2).p("grow_shelf", 2, 2).p("kit_stall", 1, 6).p("kit_stall", 11, 6).p("plant_pot", 14, 2)
r = room("s_spore", "Spore Print Workshop", 12, 8, "s_spore", style_ref="s_spore",
         desc="a cozy wooden workshop cabin: pine plank floor, a chalkboard-style wall chart of colored spore prints (no words), shelves of mushroom field guides, a window onto the swamp")
r.p("spore_table", 1, 4).p("spore_table", 7, 4).p("agar_shelf", 0, 2).p("bookshelf", 10, 2).p("plant_pot", 11, 7)
r = room("s_tissue", "Tissue Culture Lab", 12, 8, "s_tissue", style_ref="s_tissue",
         desc="a spotless white clean room: pale grey epoxy floor, white walls, a big window into an air-shower, safety posters with simple symbols only (no words)")
r.p("flow_hood", 1, 2).p("flow_hood", 4, 2).p("agar_shelf", 9, 2).p("lab_bench", 1, 5).p("plant_pot", 11, 5)
r = room("s_lagoon", "Lagoon Restoration Lab", 15, 10, "s_lagoon", style_ref="s_lagoon",
         desc="a bright research lab by the lagoon: blue-grey concrete floor, big windows onto the Indian River Lagoon with seagrass and pelicans, a wall map of the lagoon (no words)")
r.p("lagoon_tank", 1, 2).p("lagoon_tank", 4, 2).p("computer_desk", 8, 2).p("filter_socks", 11, 2).p("filter_socks", 13, 2).p("filter_socks", 1, 6).p("seedling_table", 11, 6)
r = room("s_house", "Stilt House", 12, 8, "s_house", style_ref="s_house",
         desc="a breezy Florida stilt house: pale wood floor, pastel walls, a ceiling fan, a window with a swamp view, a fishing rod and a framed pelican picture on the wall")
r.p("kitchen_counter", 0, 2).p("fridge", 3, 2).p("couch_green", 7, 4).p("dining_set", 1, 4).p("plant_big", 11, 2)
arena("s_arena", "Fruiting Tunnels", "s_arena", "fruiting_chamber", "bag_column",
      "a humid underground mushroom grow facility: wet concrete floor with drains, tunnel walls of hanging clear grow bags sprouting oyster mushrooms, misting pipes along the ceiling, warm grow lights")

t = Town("swamp", "Cypress Landing", 36, 24, style_ref="swamp"); T[t.id] = t
t.fill(2, 2, 33, 21, "~", "swamp"); border(t, "cypress")
for x0, y0, x1, y1 in ((3, 2, 16, 9), (19, 2, 32, 9), (3, 13, 16, 20), (19, 13, 32, 20)): t.fill(x0, y0, x1, y1, ".", "grass")
t.fill(2, 11, 35, 11, ",", "boardwalk"); t.fill(9, 10, 10, 10, ",", "boardwalk"); t.fill(9, 12, 10, 12, ",", "boardwalk")
t.fill(25, 10, 26, 10, ",", "boardwalk"); t.fill(25, 12, 26, 12, ",", "boardwalk"); t.fill(17, 5, 18, 5, ",", "boardwalk"); t.fill(17, 16, 18, 16, ",", "boardwalk")
t.p("b_sstation", 4, 3, door="station").p("b_smarket", 11, 3, door="market").p("b_spore", 20, 3, door="spore").p("b_tissue", 27, 3, door="tissue")
t.p("b_lagoon", 4, 14, door="lagoon").p("b_shouse", 11, 14, door="house").p("bunker", 21, 15, door="arena").p("b_shouse", 27, 14)
node(t, "mangrove_node", 11, 7, "swamp")
t.p("cape_gate", 31, 12).p("oyster_log", 3, 8).p("oyster_log", 20, 7).p("oyster_log", 29, 8).p("oyster_log", 4, 19).p("oyster_log", 14, 19).p("oyster_log", 25, 19)
t.p("cypress", 17, 7).p("cypress", 17, 19).p("cypress", 17, 2).p("live_oak", 28, 17).p("palmetto", 3, 6).p("palmetto", 16, 9).p("palmetto", 19, 9).p("palmetto", 32, 6)
t.p("palmetto", 3, 17).p("palmetto", 19, 18).p("palmetto", 32, 19).p("airboat", 12, 12).p("cypress", 22, 12).p("cypress", 5, 12)
t.warps += ['{ x: 35, y: 11, to: "cape", tx: 1, ty: 7, face: "right" }']
t.extra = {"heal": ("s_station", 7, 5), "triggers": '[{ x: 34, y: 11, if: "!cape_open", script: "cape_gate" }]'}
t.links = {"station": "s_station", "market": "s_market", "spore": "s_spore", "tissue": "s_tissue", "lagoon": "s_lagoon", "house": "s_house", "arena": "s_arena"}

# ============================== Cape Canaveral ==============================
t = Town("cape", "Cape Canaveral", 24, 16, style_ref="cape"); T[t.id] = t
t.fill(0, 0, 23, 15, ".", "sand"); border(t, "scrub"); t.fill(21, 2, 23, 13, "~", "ocean")
t.fill(0, 7, 20, 7, ",", "concrete"); t.fill(13, 3, 20, 8, ",", "concrete"); t.fill(4, 5, 10, 7, ",", "concrete")  # matches the painted pads
t.p("b_mission", 3, 3).p("rocket", 15, 4).p("antenna", 10, 3).p("palmetto", 3, 11).p("palmetto", 9, 12).p("palmetto", 18, 12).p("antenna", 6, 11)
t.objects += [f'{{ id: "rocket{i}", x: {15 + i}, y: 6, sprite: null, script: "launch" }}' for i in range(4)]
t.warps += ['{ x: 0, y: 7, to: "swamp", tx: 33, ty: 11, face: "left" }']
t.extra = {"heal": ("s_station", 7, 5)}
t.links = {}

# ============================== Boston ==============================
station("b_station", "Boston Ranger Station", "b_station", "ranger_boston", "exposed red-brick walls, tall arched windows onto a city street, a vintage subway map style trail map (no words), a radiator, autumn leaves", "b_station",
        '{ id: "b_st_student", x: 10, y: 5, sprite: "b_student", dir: "left", move: "still", talk: ["I study microbiology across the river.", "Fungi are eukaryotes, like us. That\'s why antifungal drugs are so hard to make."] }')
r = room("b_donut", "Duncan's Donuts", 12, 8, "b_donut", style_ref="b_donut",
         desc="a small corner donut and coffee shop: black-and-white tile floor, pink-and-orange walls, a menu board with simple donut and coffee-cup symbols (no words), a big window onto the street, a few fuzzy dark mold patches creeping on one wall")
r.p("donut_counter", 4, 3).p("cafe_table", 0, 5).p("cafe_table", 9, 5).p("plant_pot", 11, 2)
r = room("b_hospital", "Commonwealth General Hospital", 15, 10, "b_hospital", style_ref="b_hospital",
         desc="a bright hospital lobby: polished pale floor tiles, light blue walls with a cross symbol, big windows, a wall clock, framed calm landscape pictures")
r.p("reception_desk", 5, 3).p("med_shelf", 0, 2).p("med_shelf", 12, 2).p("hospital_bed", 1, 5).p("hospital_bed", 12, 5).p("waiting_chairs", 1, 8).p("waiting_chairs", 11, 8)
r = room("b_genetitech", "Genetitech HQ", 18, 12, "b_genetitech", style_ref="b_genetitech",
         desc="a sleek biotech headquarters lab floor: glossy white floor, glass walls with green glowing trim, a big screen showing a DNA double helix and a mushroom (no words), a history wall of framed old photos of moldy petri dishes")
r.p("penicillin_case", 1, 3).p("crispr_bench", 6, 3).p("plastic_tank", 12, 3).p("plastic_tank", 15, 3).p("lab_robot", 1, 7).p("lab_robot", 5, 7).p("crispr_bench", 12, 7).p("plant_pot", 17, 10).p("plant_pot", 0, 10)
r = room("b_harbor", "Harbor Mycoremediation Lab", 15, 10, "b_harbor", style_ref="b_harbor",
         desc="an old brick shipyard warehouse turned lab: worn wooden floor, exposed brick walls, big arched windows onto Boston Harbor, old chains and pulleys, a harbor chart (no words)")
r.p("mycelium_bed", 1, 4).p("mycelium_bed", 1, 7).p("mycelium_bed", 11, 4).p("mycelium_bed", 11, 7).p("lab_bench", 6, 2).p("crates", 0, 2).p("crates", 13, 2)
r = room("b_house", "Rowhouse", 12, 8, "b_house", style_ref="b_house",
         desc="a cozy Boston rowhouse living room: dark wood floor, exposed brick wall, a bay window onto the street, a fireplace with a mantel, framed sports-pennant shapes with no words")
r.p("bookshelf", 0, 2).p("couch_green", 4, 4).p("tv_stand", 5, 2).p("side_lamp", 8, 4).p("plant_big", 11, 2).p("dining_set", 8, 6)
arena("b_arena", "Old T Tunnels", "b_arena", "mycelium_bed", "tile_pillar",
      "an abandoned old subway station deep underground: cracked cream tile walls, old rails along the floor edge, flickering lamps, white mycelium spreading over everything, shallow puddles")

t = Town("boston", "Boston", 36, 24, style_ref="boston"); T[t.id] = t
t.fill(0, 0, 35, 23, ".", "brick"); border(t, "trees"); t.fill(0, 21, 35, 23, "~", "harbor"); t.fill(2, 20, 33, 20, ",", "dock")
t.fill(14, 2, 23, 8, ".", "grass"); t.fill(2, 10, 33, 11, ",", "street"); t.fill(12, 2, 13, 19, ",", "street"); t.fill(24, 2, 25, 19, ",", "street")
t.p("b_donutshop", 3, 5, door="donut").p("b_rowhouse", 8, 4, door="house").p("b_genetitech", 26, 4, door="genetitech").p("b_hospital", 2, 14, door="hospital")
t.p("b_bstation", 26, 13, door="station").p("b_harbor", 27, 17, door="harbor").p("subway", 18, 17, door="arena")
node(t, "node_elm", 17, 3, "boston")
t.p("market_stall", 14, 13).p("mushroom_stand", 18, 13).p("market_stall", 21, 14).p("crates", 15, 15).p("crates", 21, 16)
t.p("street_tree", 2, 8).p("street_tree", 8, 8).p("street_tree", 27, 9).p("street_tree", 31, 9).p("street_tree", 14, 9).p("street_tree", 20, 9).p("street_tree", 9, 18).p("street_tree", 30, 12)
t.p("gas_lamp", 11, 8).p("gas_lamp", 26, 2).p("gas_lamp", 11, 15).p("gas_lamp", 23, 12).p("bollard", 6, 20).p("bollard", 15, 20).p("bollard", 24, 20)
t.extra = {"heal": ("b_station", 7, 5)}
t.links = {"donut": "b_donut", "house": "b_house", "genetitech": "b_genetitech", "hospital": "b_hospital", "station": "b_station", "harbor": "b_harbor", "arena": "b_arena"}

# ============================== Otzi's village, Copper Age ==============================
r = room("a_longhouse", "Family Longhouse", 15, 10, "a_longhouse", style_ref="a_longhouse",
         desc="the inside of a Copper Age timber longhouse: packed earth floor strewn with rushes, wattle-and-daub walls, timber posts, furs and woven grass mats hanging on the walls, smoke drifting to a roof hole, warm firelight")
r.p("hearth", 6, 5).p("fur_bed", 0, 3).p("fur_bed", 13, 3).p("store_basket", 3, 2).p("store_basket", 11, 2).p("fur_rack", 0, 7).p("woodpile", 13, 7)
r = room("a_healer", "Healer's Hut", 12, 8, "a_healer", style_ref="a_healer",
         desc="a small Copper Age healer's hut: packed earth floor, timber and wattle walls hung thickly with bundles of dried herbs and strips of birch polypore mushroom, clay pots on a shelf, warm light")
r.p("herb_rack", 0, 2).p("herb_rack", 9, 2).p("fur_bed", 8, 5).p("store_basket", 3, 2).p("hearth", 1, 5)
r = room("a_copper", "Coppersmith's Workshop", 12, 8, "a_copper", style_ref="a_copper",
         desc="a Copper Age coppersmith's workshop: packed earth floor, timber walls, copper axe heads and stone tools hanging on pegs, a glowing ember light")
r.p("clay_furnace", 1, 2).p("anvil_stone", 4, 4).p("woodpile", 8, 2).p("store_basket", 11, 2).p("store_basket", 0, 6)
r = room("a_tent", "Rift Field Station", 12, 8, "a_tent", style_ref="a_tent",
         desc="the inside of a modern canvas research tent: rubber floor mats over grass, canvas walls, a string of camping lanterns, a whiteboard with a simple metal-binding fungus diagram (no words), a view of a glowing portal through the tent flap")
r.p("camp_table", 4, 3).p("pc_terminal", 10, 2).p("field_crate", 0, 2).p("field_crate", 1, 2).p("bench", 1, 5).p("bench", 9, 5)
r.npcs.append('{ id: "a_tent_ranger", x: 5, y: 2, sprite: "ranger_alpine", dir: "down", move: "still", script: "heal" }')
r.objects.append('{ id: "a_tent_pc", x: 10, y: 2, sprite: null, script: "pc" }'); r.heal = (5, 4)
arena("a_arena", "Glacier Ice Tunnels", "a_arena", "boulder", "ice_pillar",
      "blue glacier ice caves under a mountain: walls of translucent blue ice with glowing mycelium frozen inside, an icy floor with packed snow, icicles hanging from above")

t = Town("alpine", "Otztal Village", 36, 24, style_ref="alpine"); T[t.id] = t
t.fill(0, 0, 35, 23, ".", "meadow"); border(t, "conifer"); t.fill(0, 0, 35, 1, "T", "glacier")
t.fill(30, 2, 31, 21, "~", "stream"); t.fill(2, 8, 29, 8, ",", "dirt"); t.fill(30, 8, 31, 8, "=", "bridge"); t.fill(32, 8, 33, 8, ",", "dirt")  # matches the painted path; t.fill(17, 5, 18, 21, ",", "dirt")
t.p("ice_cave", 16, 3, door="arena").p("b_longhouse", 3, 4, door="longhouse").p("b_tent", 24, 11, door="tent").p("b_healer", 3, 13, door="healer").p("b_copper", 9, 13, door="copper")
node(t, "portal_node", 23, 5, "alpine")
t.p("fire_circle", 20, 15).p("barter_blankets", 21, 18).p("b_hut", 3, 18).p("b_hut", 9, 18).p("fur_rack", 12, 6).p("fur_rack", 14, 16)
t.p("larch", 2, 3).p("larch", 13, 3).p("larch", 32, 4).p("larch", 26, 19).p("birch_tree", 11, 10).p("birch_tree", 28, 15).p("birch_tree", 22, 3).p("boulder", 32, 14).p("boulder", 14, 20).p("woodpile", 7, 10)
t.extra = {"heal": ("a_tent", 5, 4)}
t.links = {"arena": "a_arena", "longhouse": "a_longhouse", "tent": "a_tent", "healer": "a_healer", "copper": "a_copper"}

# ============================== The Moon ==============================
r = room("m_dome", "Fungal Dome", 18, 12, "m_dome", style_ref="m_dome",
         desc="the inside of a huge glass geodesic dome on the Moon, long abandoned: cracked metal deck floor with soil beds, overgrown with alien-looking glowing purple and teal fungi, the black starry sky and Earth visible through the dome glass")
r.p("glow_fungus", 1, 3).p("black_fungus", 5, 2).p("glow_fungus", 12, 2).p("black_fungus", 15, 4).p("glow_fungus", 3, 7).p("holo_projector", 9, 4).p("black_fungus", 13, 8)
r = room("m_lab", "Lab Module", 15, 10, "m_lab", style_ref="m_lab",
         desc="the inside of a rusted 1960s lunar lab module: curved metal walls with rivets and portholes showing the Moon's surface, old metal grate floor, flickering ceiling lights, faded warning stripes")
r.p("console", 1, 2).p("console", 5, 2).p("specimen_tank", 10, 2).p("specimen_tank", 12, 2).p("holo_projector", 7, 5).p("field_crate", 0, 7).p("black_fungus", 12, 7)
r = room("m_core", "Biodome Core", 15, 10, "m_core", style_ref="m_core",
         desc="the reactor chamber at the heart of an abandoned Moon base: a round chamber of dark riveted metal, the floor cracked open with black fungal growth, eerie purple and teal glow")
r.p("core_fungus", 6, 2).p("black_fungus", 1, 3).p("black_fungus", 12, 3).p("glow_fungus", 1, 7).p("glow_fungus", 12, 7)

t = Town("moon", "Lunar Biodome", 36, 24, style_ref="moon"); T[t.id] = t
t.fill(0, 0, 35, 23, ".", "regolith"); border(t, "rim"); t.fill(2, 9, 33, 10, ",", "walkway"); t.fill(7, 7, 8, 13, ",", "walkway"); t.fill(28, 7, 29, 13, ",", "walkway"); t.fill(16, 11, 17, 16, ",", "walkway")  # matches the painted walkways
t.fill(21, 14, 24, 17, "T", "crater"); t.fill(9, 18, 11, 20, "T", "crater")
t.p("dome", 4, 3, door="dome").p("dome", 24, 3).p("lab_module", 5, 14, door="lab").p("lab_module", 26, 14, door="core").p("lunar_lander", 15, 17)
t.p("antenna", 14, 4).p("antenna", 19, 6).p("antenna", 31, 19).p("moon_rock", 3, 19).p("moon_rock", 13, 13).p("moon_rock", 29, 8).p("moon_rock", 20, 20)
t.extra = {"heal": ("m_lab", 7, 6)}
t.links = {"dome": "m_dome", "lab": "m_lab", "core": "m_core"}

# ============================== Qingyuan: Mycelium Cellars (arena) ==============================
arena("q_arena", "Mycelium Cellars", "q_arena", "log_stack", "stone_lantern",
      "cool stone cellar tunnels under tea terraces: grey flagstone floor, stone walls and arches lined with glowing white mycelium, stacks of oak logs resting in the dark, dim lanterns")
