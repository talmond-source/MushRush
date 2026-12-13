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
t.p("cypress", 17, 7).p("cypress", 17, 19).p("cypress", 17, 2).p("live_oak", 21, 19).p("palmetto", 3, 6).p("palmetto", 16, 9).p("palmetto", 19, 9).p("palmetto", 32, 6)
t.p("palmetto", 3, 17).p("palmetto", 19, 18).p("palmetto", 32, 19).p("airboat", 12, 12).p("cypress", 22, 12).p("cypress", 5, 12)
t.warps += ['{ x: 35, y: 11, to: "cape", tx: 1, ty: 7, face: "right" }']
t.extra = {"heal": ("s_station", 7, 5), "triggers": '[{ x: 34, y: 11, if: "!cape_open", script: "cape_gate" }]'}
t.objects += ['{ id: "s_locked", x: 29, y: 16, sprite: null, script: "locked_door", arg: "The door is locked. A note on it reads: GONE FISHING." }']
t.links = {"station": "s_station", "market": "s_market", "spore": "s_spore", "tissue": "s_tissue", "lagoon": "s_lagoon", "house": "s_house", "arena": "s_arena"}

# ============================== Cape Canaveral ==============================
t = Town("cape", "Cape Canaveral", 24, 16, style_ref="cape"); T[t.id] = t
t.fill(0, 0, 23, 15, ".", "sand"); border(t, "scrub"); t.fill(21, 2, 23, 13, "~", "ocean")
t.fill(0, 7, 20, 7, ",", "concrete"); t.fill(13, 3, 20, 8, ",", "concrete"); t.fill(4, 5, 10, 7, ",", "concrete")  # matches the painted pads
t.p("b_mission", 3, 3, door="hall").p("rocket", 15, 4).p("antenna", 10, 3).p("palmetto", 3, 11).p("palmetto", 9, 12).p("palmetto", 18, 12).p("antenna", 6, 11)
t.objects += [f'{{ id: "rocket{i}", x: {15 + i}, y: 6, sprite: null, script: "launch" }}' for i in range(4)]
t.links = {"hall": "c_hall"}
# Build 3: the abandoned 1960s wing of Mission Control, flooded and overgrown: a shortcut from the gate side to the launch pad, with wild mushrooms
r = room("c_hall", "Old Mission Wing", 26, 9, "c_hall", music="woods", mats=[(2, 8), (3, 8)], style_ref="m_lab",
         desc="a long abandoned 1960s NASA office corridor in Florida, roof partly collapsed: water-stained drywall with black mold, cracked linoleum floor with puddles, moss and ferns and palmetto sprouting through the floor, sunlight through ceiling holes, old consoles and filing cabinets")
r.p("console", 5, 2).p("console", 15, 2).p("field_crate", 0, 2).p("field_crate", 24, 2).p("palmetto", 9, 6).p("palmetto", 20, 3).p("oyster_log", 12, 7)
r.warps += ['{ x: 25, y: 5, to: "cape", tx: 19, ty: 9, face: "down" }', '{ x: 25, y: 6, to: "cape", tx: 19, ty: 9, face: "down" }']
t.warps += ['{ x: 0, y: 7, to: "swamp", tx: 33, ty: 11, face: "left" }']
t.extra = {"heal": ("s_station", 7, 5)}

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
t.fill(0, 0, 35, 23, ".", "brick"); border(t, "trees"); t.fill(0, 20, 35, 23, "~", "harbor"); t.fill(2, 19, 33, 19, ",", "dock")   # matches the painted waterfront: boardwalk row 19, harbor below
t.fill(14, 2, 23, 8, ".", "grass"); t.fill(2, 10, 33, 11, ",", "street"); t.fill(12, 2, 13, 19, ",", "street"); t.fill(24, 2, 25, 19, ",", "street")
t.p("b_donutshop", 3, 5, door="donut").p("b_rowhouse", 8, 4, door="house").p("b_genetitech", 26, 4, door="genetitech").p("b_hospital", 2, 14, door="hospital")
t.p("b_bstation", 14, 14, door="station").p("b_harbor", 27, 16, door="harbor").p("subway", 18, 17, door="arena")
node(t, "node_elm", 17, 3, "boston")
t.p("market_stall", 20, 13).p("mushroom_stand", 20, 15).p("crates", 21, 17).p("park_bench", 28, 13).p("park_bench", 31, 14)
t.p("street_tree", 2, 8).p("street_tree", 8, 8).p("street_tree", 27, 9).p("street_tree", 31, 9).p("street_tree", 14, 9).p("street_tree", 20, 9).p("street_tree", 9, 18).p("street_tree", 30, 12)
t.p("gas_lamp", 11, 8).p("gas_lamp", 26, 2).p("gas_lamp", 11, 15).p("gas_lamp", 23, 12)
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

t = Town("alpine", "Ötztal Village", 36, 24, style_ref="alpine"); T[t.id] = t
t.fill(0, 0, 35, 23, ".", "meadow"); border(t, "conifer"); t.fill(0, 0, 35, 1, "T", "glacier")
t.fill(30, 2, 31, 21, "~", "stream"); t.fill(2, 8, 29, 8, ",", "dirt"); t.fill(30, 8, 31, 8, "=", "bridge"); t.fill(32, 8, 33, 8, ",", "dirt")  # matches the painted path; t.fill(17, 5, 18, 21, ",", "dirt")
t.p("ice_cave", 16, 3, door="arena").p("b_longhouse", 3, 4, door="longhouse").p("b_tent", 24, 11, door="tent").p("b_healer", 3, 13, door="healer").p("b_copper", 9, 13, door="copper")
node(t, "portal_node", 23, 5, "alpine")
t.p("fire_circle", 20, 15).p("barter_blankets", 21, 18).p("b_hut", 3, 18).p("b_hut", 9, 18).p("fur_rack", 12, 6).p("fur_rack", 14, 16)
t.p("larch", 2, 3).p("larch", 13, 3).p("larch", 32, 2).p("larch", 26, 19).p("birch_tree", 11, 10).p("birch_tree", 28, 15).p("birch_tree", 22, 3).p("boulder", 32, 21).p("boulder", 14, 20).p("woodpile", 7, 10)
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

# ======================================================================================================
# Story: people, trainers, quests. Coordinates are in each room's own grid before any back-wall growth
# (the wall code below moves everything down together), and in town grids as laid out above.
# ======================================================================================================
import json as _json
def _js(d): return _json.dumps(d, ensure_ascii=False)
def NPC(id, x, y, sprite, dir="down", move="still", talk=None, script=None, arg=None, show=None, hide=None, trainer=None):
    d = {"id": id, "x": x, "y": y, "sprite": sprite, "dir": dir, "move": move}
    for k, v in (("talk", talk), ("script", script), ("arg", arg), ("showIf", show), ("hideIf", hide), ("trainer", trainer)):
        if v is not None: d[k] = v
    return _js(d)
def TR(name, cls, team, sight=3, money=None, before=None, after=None, defeated=None, leader=None, flag=None, win=None):
    lv = max(l for _, l in team); d = {"name": name, "cls": cls, "team": [list(t) for t in team], "sight": sight, "money": money or lv * 24,
         "before": before or ["Let's battle!"], "after": after or ["Good match!"]}
    for k, v in (("defeated", defeated), ("leader", leader), ("flag", flag), ("win", win)):
        if v is not None: d[k] = v
    return d
def OBJ(id, x, y, script, arg=None, show=None, hide=None, sprite=None):
    d = {"id": id, "x": x, "y": y, "sprite": sprite, "script": script}
    for k, v in (("arg", arg), ("showIf", show), ("hideIf", hide)):
        if v is not None: d[k] = v
    return _js(d)
def objs_on(m, k, x, y, script, arg=None, show=None, hide=None, idp=None):
    """invisible interaction spots over every footprint cell of the prop k at (x, y)"""
    return [OBJ(f"{idp or k}_{x}_{y}_{i}", x + i, y + P[k]["d"] - 1, script, arg, show, hide) for i in range(P[k]["w"])]
def gate(t, door, flag, script):
    t.gates = getattr(t, "gates", {}); t.gates[door] = (flag, script)

# ---------------------------------------------- Florida ----------------------------------------------
t = T["swamp"]
t.npcs += [
    NPC("s_intro", 14, 9, "ranger_swamp", "left", script="swamp_intro"),
    NPC("s_captain", 13, 13, "s_oldman", "down", talk=["Forty years I've run airboats in these swamps. Never saw yellow mushrooms like these till a few summers back.",
        "Somebody dumped a pile of used grow kits out by the canal. Now that yellow stuff is on every log."]),
    NPC("s_gt1", 6, 9, "greenthumb_m", "right", trainer=TR("Theo", "Green Thumb", [("earthstar", 15), ("golden_oyster", 16)], 3,
        before=["Whoa, you've got a field guide too? Battle me and let's compare notes!"], after=["You know your mushrooms!"],
        defeated=["Golden oysters taste great, but they don't belong out here. Grow native pink oysters instead!"])),
    NPC("s_mm1", 24, 13, "mycomaniac_f", "left", trainer=TR("Priya", "MycoManiac", [("oyster", 16), ("stinkhorn", 17)], 3,
        before=["I cloned this oyster myself! Want to see what it can do?"], after=["Clean technique, clean win."],
        defeated=["Cloning only copies a mushroom if you keep everything sterile. One speck of mold and the plate's ruined."])),
    NPC("s_gt2", 22, 9, "greenthumb_f", "left", trainer=TR("Sunny", "Green Thumb", [("shaggy_mane", 16), ("titan_mushroom", 17)], 2,
        before=["Titan mushrooms pop up on lawns down here. Biggest gilled mushroom in the Americas!"], after=["Big isn't everything, I guess."])),
]
logs = [(3, 8), (20, 7), (29, 8), (4, 19), (14, 19), (25, 19)]
t.props = [p for p in t.props if p[0] != "oyster_log"]
for i, (x, y) in enumerate(logs):
    t.p("oyster_log", x, y, hide=f"slog{i}")
    t.objects += [OBJ(f"slog{i}_{j}", x + j, y, "golden_log", i, hide=f"slog{i}") for j in range(2)]
gate(t, "arena", "swamp_clear", "swamp_gate")
R["s_market"].npcs.append(NPC("s_vendor", 7, 2, "s_vendor", "down", script="shop", arg=["paper_bag", "wax_bag", "trail_mix", "energy_bar", "antidote", "mister", "wake_bell"]))
R["s_spore"].npcs.append(NPC("s_teacher", 5, 3, "greenthumb_f", "down", script="spore_quiz"))
R["s_spore"].objects += objs_on(R["s_spore"], "spore_table", 1, 4, "exhibit", "Mushroom caps rest gills-down on paper, half black and half white, under little cups. Tomorrow there'll be a print.")
R["s_tissue"].npcs.append(NPC("s_cloner", 7, 3, "mycomaniac_m", "down", script="clone_lab"))
R["s_tissue"].objects += objs_on(R["s_tissue"], "flow_hood", 1, 2, "exhibit", "A laminar flow hood blows filtered air across the work area, so floating mold spores can't land on the plates.")
R["s_lagoon"].npcs.append(NPC("s_engineer", 7, 4, "s_woman", "down", script="gift", arg={"flag": "gift_lagoon", "item": "mister", "n": 3, "text": [
    "Hi! I'm an engineer at the Cape, but on weekends I volunteer here.",
    "The Indian River Lagoon has suffered algae blooms and lost a lot of its seagrass. Runoff from lawns and roads carries in extra nutrients.",
    "So we stuff burlap socks with mushroom mycelium and wood chips and lay them in drainage ditches. That's mycofiltration.",
    "The mycelium traps and breaks down some of what's in the water before it reaches the lagoon. Take these Misters for your team!"]}))
R["s_lagoon"].objects += objs_on(R["s_lagoon"], "filter_socks", 1, 6, "exhibit", "Filter socks: burlap tubes packed with wood chips and living mycelium, ready for the storm drains.")
R["s_house"].npcs.append(NPC("s_grandma", 5, 5, "s_grandma", "down", talk=["Have a slice of key lime pie, sugar! Real Key limes, little and yellow.",
    "My grandson takes photos of every mushroom he finds and uploads them. Says scientists use them to track the invasion!"]))
r = R["s_arena"]
r.npcs += [
    NPC("sa_t1", 12, 17, "farmhand", "right", trainer=TR("Gus", "Farmhand", [("oyster", 17), ("golden_oyster", 18)], 3,
        before=["Every bag in this room was inoculated by hand. Mind the misters!"], after=["Back to bagging sawdust, I guess."])),
    NPC("sa_t2", 3, 12, "fruit_tech", "left", trainer=TR("Lena", "Fruiting Tech", [("lions_mane", 18), ("pink_oyster", 18)], 3,
        before=["Humidity: 90 percent. Fresh air: on. Challenger: detected!"], after=["You've got good conditions for winning."])),
    NPC("sa_t3", 12, 7, "cavediver_f", "right", trainer=TR("Rae", "Cave Diver", [("black_trumpet", 18), ("stinkhorn", 19)], 3,
        before=["These tunnels are nothing like a real cave. Too clean! Let's make it messy."], after=["Ha! Good one."])),
    NPC("sa_leader", 7, 3, "swamp_leader", "down", trainer=TR("Marisol", "Leader", [("pink_oyster", 20), ("oyster", 20), ("titan_mushroom", 22)], 0, 2400,
        before=["So you're the one who cleared those golden oyster logs. Good.", "I've grown mushrooms for thirty years. The first rule: grow natives, not imports.",
                "Show me your team is as healthy as a clean culture!"],
        after=["Sharp work. You've earned the Native Badge."], leader="badge_native", flag="beat_marisol",
        defeated=["Pink oysters are Florida natives. Golden oysters escaped from grow kits and now crowd out our own wood-decay fungi.",
                  "That's the whole lesson: what you grow can get out. The Cape gate opens for trainers with four badges. Keep going."])),
]

# ---------------------------------------------- Cape Canaveral ----------------------------------------------
t = T["cape"]
t.npcs += [
    NPC("c_tech", 6, 10, "lab_tech", "right", trainer=TR("Nadia", "Launch Tech", [("cinnabar_polypore", 40), ("zombie_ant", 41)], 3,
        before=["T-minus nothing! The rocket's fueled, but nobody launches without a final systems check. That's you."], after=["All systems... no-go."],
        defeated=["The old Mission Control wing is flooded and overgrown. Explorers cut through it to reach the pad."])),
    NPC("c_guard", 18, 11, "subway_worker", "up", trainer=TR("Hank", "Pad Crew", [("titan_mushroom", 41), ("column_stinkhorn", 41), ("green_parasol", 42)], 3,
        before=["Mushrooms are cracking the concrete out here. Salt air, rain, heat: fungi love it."], after=["Back to sweeping spores, I guess."])),

    NPC("c_commander", 12, 8, "commander", "down", script="commander"),
    NPC("c_fern", 14, 7, "rival", "right", script="fern_battle", arg={"lv": 46, "flag": "fern_cape_done", "text": [
        "FERN: There you are! I got my fourth badge two days ago, so I've been waiting.",
        "FERN: Nobody's flying to the Moon until they've beaten me one more time!"]}, hide="fern_cape_done"),
]

R["c_hall"].npcs += [
    NPC("ch_ex1", 7, 4, "cavediver_f", "right", trainer=TR("Rosa", "Urban Explorer", [("stachybotrys", 40), ("wolfs_milk", 41)], 4,
        before=["This wing has been empty since the 1970s. Now the mold runs it."], after=["Okay, okay, you can explore too."],
        defeated=["Black mold only grows where a building stays wet for days. Fix the leak and it stops."])),
    NPC("ch_ex2", 14, 6, "mycomaniac_m", "up", trainer=TR("Dex", "Mycomaniac", [("artists_conk", 41), ("citric_mold", 41), ("chocolate_tube", 42)], 3,
        before=["Conks on the door frames! Slime molds on the carpet! This place is paradise!"], after=["Paradise lost..."])),
    NPC("ch_ex3", 21, 5, "greenthumb_f", "left", trainer=TR("Opal", "Greenthumb", [("pink_oyster", 42), ("cinnabar_polypore", 42), ("inky_cap", 43)], 4,
        before=["Sunlight through the roof, rain on the floor: nature always takes the building back."], after=["The jungle wins anyway."])),
]

# ---------------------------------------------- Boston ----------------------------------------------
t = T["boston"]
t.npcs += [
    NPC("b_vendor", 23, 13, "newsboy", "down", script="shop", arg=["paper_bag", "wax_bag", "wicker", "trail_mix", "energy_bar", "antidote", "field_kit"]),
    NPC("b_jogger", 10, 19, "j_jogger", "right", "wander", talk=["Boston Harbor used to be one of the dirtiest harbors in the country.",
        "A huge cleanup started in the 1980s. Now people swim off the beaches again!"]),
    NPC("b_park", 20, 6, "b_student", "down", "wander", talk=["That old elm's roots are glowing. Is that... mycelium?"]),
    NPC("b_mm", 10, 13, "moldmaster_f", "down", trainer=TR("Agatha", "Mold Master", [("green_mold", 24), ("dog_vomit_slime", 25)], 3,
        before=["*cough* You smell that? Spores, child. Spores everywhere."], after=["*wheeze* Well fought."],
        defeated=["Molds made the first antibiotic. Respect the mold!"])),
    NPC("b_my", 32, 13, "mycomaniac_m", "left", trainer=TR("Dev", "MycoManiac", [("green_mold", 25), ("caterpillar_club", 26)], 3,
        before=["I just got out of a lab shift. Battle me before I fall asleep!"], after=["Okay, now I'm awake."])),
    NPC("b_gt", 22, 7, "greenthumb_f", "left", trainer=TR("Rowan", "Green Thumb", [("turkey_tail", 25), ("shaggy_mane", 26)], 3,
        before=["Turkey tail grows all over the Emerald Necklace parks. Want to meet mine?"], after=["You're good!"],
        defeated=["In Japan, a turkey tail extract called PSK has been used along with cancer treatment. It's not a cure, but it's studied a lot."])),
    NPC("b_fern", 19, 19, "rival", "up", script="fern_battle", arg={"lv": 28, "flag": "fern_boston_done", "text": [
        "FERN: Hey! Going into the old T tunnels? I already toured Genetitech, and I'm not letting you beat me to the badge!"]},
        show="boston_tour", hide="fern_boston_done"),
]
gate(t, "arena", "boston_tour", "boston_gate")
r = R["b_donut"]
r.npcs += [NPC("b_owner", 5, 2, "b_donut", "down", script="donut_owner"),
           NPC("b_cust", 2, 6, "b_student", "right", talk=["They closed for mold? Ugh. Where am I supposed to study now?"])]
r.objects += [OBJ(f"bmold{i}", x, y, "mold_patch", i, hide=f"bmold{i}", sprite="mold_spot") for i, (x, y) in enumerate(((1, 2), (10, 2), (11, 7)))]
r = R["b_hospital"]
r.npcs += [NPC("b_pharm", 7, 2, "b_nurse", "down", script="pharmacist"),
           NPC("b_pat0", 3, 6, "j_oldman", "left", script="patient", arg=0),
           NPC("b_pat1", 11, 6, "j_mom", "right", script="patient", arg=1)]
r = R["b_genetitech"]
r.npcs.append(NPC("b_pres", 9, 5, "genetitech_pres", "down", script="gt_president", hide="boston_tour"))
EX = {"penicillin_case": "In 1928, Alexander Fleming saw a Penicillium mold killing bacteria. Howard Florey and Ernst Chain turned it into a drug, and a moldy cantaloupe from Peoria, Illinois gave a high-yield strain for mass production.",
      "crispr_bench": "CRISPR gene editing works in fungi too, so scientists can design new strains. Engineered yeast already makes much of the world's insulin.",
      "plastic_tank": "Pestalotiopsis microspora, found in the Ecuadorian Amazon by a Yale student team, can break down polyurethane plastic.",
      "lab_robot": "A screening robot tests thousands of fungal compounds against germs. Cyclosporine (from Tolypocladium) made organ transplants possible, and lovastatin, the first statin, came from Aspergillus terreus."}
for k, x, y in list(r.props):
    if k in EX: r.objects += objs_on(r, k, x, y, "exhibit", EX[k], idp=f"gt_{k}")
R["b_harbor"].npcs.append(NPC("b_scientist", 7, 4, "mycomaniac_f", "down", talk=[
    "This old shipyard soil is soaked with oil and fuel. We're cleaning it with oyster mushroom mycelium.",
    "Oyster mycelium releases enzymes that can break down some of the petroleum compounds. Using fungi like this is called mycoremediation.",
    "It's slow, but it costs far less than digging up the whole shore!"]))
R["b_house"].npcs.append(NPC("b_home", 7, 5, "b_fisherman", "left", talk=["Off the boat for the day. I've been fishing these waters since the harbor was brown.",
    "Look at it now. People did that. Never let anyone tell you a mess can't be cleaned up."]))
r = R["b_arena"]
r.npcs += [
    NPC("ba_t1", 12, 17, "lab_tech", "right", trainer=TR("Kim", "Lab Tech", [("green_mold", 27), ("lions_mane", 28)], 3,
        before=["Pipette ready. Plates ready. Let's run the experiment!"], after=["Result: you win. Reproducible, too."])),
    NPC("ba_t2", 3, 12, "subway_worker", "left", trainer=TR("Sal", "Tunnel Worker", [("jack_o_lantern", 28), ("black_trumpet", 28)], 3,
        before=["Nobody's ridden this line in fifty years. The mushrooms took it over. Watch your step!"], after=["You'd make a good tunnel rat."],
        defeated=["See that glow? Jack-o'-lantern mushrooms are bioluminescent. Some fungi make their own light!"])),
    NPC("ba_t3", 12, 7, "moldmaster_m", "right", trainer=TR("Edmund", "Mold Master", [("green_mold", 28), ("sickener", 29)], 3,
        before=["*wheeze* The deeper you go, the older the spores..."], after=["*cough* Go on, then."])),
    NPC("ba_leader", 7, 3, "genetitech_pres", "down", trainer=TR("Dr. Vale", "Leader", [("turkey_tail", 30), ("green_mold", 31), ("lions_mane", 32)], 0, 3200,
        before=["Fungi can make us sick, and fungi can make us well. That's the duality of mycelium.", "Let's see which side of it your team is on!"],
        after=["Impressive. Take the Helix Badge."], leader="badge_helix", flag="beat_vale",
        defeated=["Antifungal drugs are hard to make because fungi are eukaryotes, like us. Most of their cell parts match ours.",
                  "So we aim at the few fungus-only targets: ergosterol in their membranes, and their cell walls. Resistance is growing, so the work never stops."])),
]

# ---------------------------------------------- Otzi's village ----------------------------------------------
t = T["alpine"]
t.npcs += [
    NPC("a_otzi", 33, 18, "otzi", "up", script="otzi_meet", hide="otzi_found"),   # lost in the woods across the stream
    NPC("a_trader", 25, 18, "barter_trader", "left", script="shop", arg=["paper_bag", "wax_bag", "trail_mix", "energy_bar", "warm_pack", "field_kit"]),
    NPC("a_hunter", 12, 10, "hunter_beard", "down", trainer=TR("Bern", "Hunter", [("birch_polypore", 33), ("morel", 33)], 3,
        before=["You walked out of the glowing stones! Are you a spirit? Spirits still have to battle me."], after=["You are no spirit. You are a hunter."])),
    NPC("a_fire", 19, 14, "alpine_cloak", "down", script="heal_free", arg="Sit by the fire. The smoke keeps the flies away, and the warmth mends tired mushrooms."),
]
gate(t, "arena", "alpine_story", "alpine_gate")
t.trig = getattr(t, "trig", []) + ['{ x: 6, y: 7, if: "otzi_found", script: "otzi_arrive" }']
R["a_longhouse"].npcs += [NPC("a_wife", 9, 4, "otzi_wife", "down", script="otzi_wife"),
                          NPC("a_otzi_home", 5, 4, "otzi", "down", script="otzi_home", show="otzi_home")]
R["a_healer"].npcs.append(NPC("a_healer", 5, 3, "alpine_cloak", "down", script="heal_free",
    arg="Hold still. Strips of birch polypore, a little smoke... Many of us carry this fungus. Ötzi carries some on leather strips."))
R["a_copper"].objects += objs_on(R["a_copper"], "clay_furnace", 1, 2, "exhibit", "A clay furnace glows. Copper ore is heated with charcoal until the metal runs out. Copper Age smelting also released heavy metals into the soil and streams.") \
                       + objs_on(R["a_copper"], "anvil_stone", 4, 4, "exhibit", "A fresh copper axe head, like the one Ötzi carried. Copper was precious: only important people owned axes like this.")
R["a_tent"].npcs.append(NPC("a_scientist", 9, 4, "mycomaniac_f", "left", talk=[
    "Professor Almond's team! Welcome to the Rift Field Station. Yes, we're really about 5,300 years in the past.",
    "The stream below the smelting site carries copper and other metals. Some fungi can bind metals out of water. It's called biosorption.",
    "We're testing it with mycelium mats. Fungi have been cleaning up after people since the Copper Age!"]))
r = R["a_arena"]
r.npcs += [
    NPC("aa_t1", 12, 17, "hunter_beard", "right", trainer=TR("Tor", "Hunter", [("fly_agaric", 34), ("birch_polypore", 35)], 3,
        before=["The chief says no one reaches the deep ice without passing me!"], after=["The chief will like you."])),
    NPC("aa_t2", 3, 12, "ice_guide", "left", trainer=TR("Ula", "Ice Guide", [("tinder_conk", 35), ("black_trumpet", 35)], 3,
        before=["Keep your torch close. The ice remembers everything that ever froze in it."], after=["You walk the ice well."])),
    NPC("aa_leader", 7, 3, "chief_hunter", "down", trainer=TR("Chief Arak", "Leader", [("fly_agaric", 36), ("birch_polypore", 37), ("tinder_conk", 38)], 0, 3800,
        before=["You brought Ötzi home. My people owe you a debt.", "But in these caves, only strength speaks. Show me yours!"],
        after=["You fought like the mountain wind. Take the Ember Badge."], leader="badge_ember", flag="beat_arak", win="arak_door",
        defeated=["Deep in the ice lives the fungus that keeps fire alive. We call it the ember-keeper.",
                  "If you are ready, it waits beyond me."])),
]
r.objects.append(OBJ("tinder_legend", 13, 3, "tinder_legend", show="beat_arak", hide="tinder_done"))

# ---------------------------------------------- Qingyuan arena ----------------------------------------------
r = R["q_arena"]
r.npcs += [
    NPC("qa_t1", 12, 17, "apprentice_log", "right", trainer=TR("Wei", "Log Farmer", [("oyster", 40), ("lions_mane", 40)], 3,
        before=["These cellars rested shiitake logs for generations. Now they rest challengers!"], after=["You split my defense like an old log."])),
    NPC("qa_t2", 3, 12, "apprentice_pharm", "left", trainer=TR("Mei", "Apprentice", [("hemlock_reishi", 41), ("turkey_tail", 41)], 3,
        before=["Lan Ying says a team is like a formula. Let me test your proportions!"], after=["Balanced... I see why she let you in."],
        defeated=["Traditional remedies are being studied in clinical trials. Some uses hold up, some don't. That's how medicine learns."])),
    NPC("qa_leader", 7, 3, "lan_ying", "down", trainer=TR("Lan Ying", "Leader", [("hemlock_reishi", 43), ("turkey_tail", 43), ("lions_mane", 44), ("honey_mushroom", 45)], 0, 5000,
        before=["You came back with three badges. You learned what fungi can do: grow, heal, harm, and remember.",
                "Now show me that you know each partner on your team, and how they balance one another."],
        after=["Balance. You understand your team. Take the Balance Badge."], leader="badge_balance", flag="beat_lanying",
        defeated=["Four badges. The gate at Cape Canaveral will open for you.", "Whatever waits up there has grown alone for a very long time. Be careful."])),
]

# ---------------------------------------------- The Moon ----------------------------------------------
t = T["moon"]
t.npcs += [
    NPC("m_cmd", 19, 20, "commander", "left", script="commander_moon"),
    NPC("m_a1", 13, 11, "astro_engineer", "up", trainer=TR("Jo", "Astronaut", [("titan_mushroom", 46), ("earthstar", 46)], 2,
        before=["Base camp secure! Now, let's test your team in one-sixth gravity!"], after=["Houston, we have a problem."])),
    NPC("m_a2", 22, 8, "astro_bio", "down", trainer=TR("Imani", "Astronaut", [("jack_o_lantern", 47), ("destroying_angel", 47)], 2,
        before=["My sample case is full of glowing fungi from the domes. Want to see them up close?"], after=["Fascinating. Truly."],
        defeated=["These fungi are full of melanin, the same dark pigment in our skin. Some fungi may use it to turn radiation into energy."])),
    NPC("m_a3", 6, 12, "astro_rookie", "right", trainer=TR("Sam", "Rookie", [("giant_puffball", 46), ("morel", 46)], 2,
        before=["I-I'm not scared of an abandoned Moon base! Battle me so I stop shaking!"], after=["Okay, now I'm scared."])),
]
r = R["m_dome"]
r.npcs += [NPC("m_holo_b", 14, 6, "holo_botanist", "down", talk=["[HOLOGRAM LOG, 1968] The fungi are thriving under the dome. Faster than any Earth strain.",
               "[STATIC] ...we never planned for them to keep growing without us..."]),
           NPC("m_holo_a", 4, 9, "holo_assistant", "right", talk=["[HOLOGRAM LOG, 1969] Dr. Reyes says not to worry about the black mold in the reactor room.",
               "I'm worried about the black mold in the reactor room."]),
           NPC("m_ghost", 9, 7, "astro_ghost", "down", trainer=TR("???", "Ghost", [("jack_o_lantern", 48), ("honey_mushroom", 48)], 3,
               before=["...visitors... it's been so long... let's play..."], after=["...thank you... it was lonely..."]))]
r = R["m_lab"]
r.npcs += [NPC("m_holo_d", 3, 4, "holo_director", "down", talk=["[HOLOGRAM LOG, 1966] Project Biodome begins. Our goal: fungi that can feed and shield a Moon colony.",
               "[HOLOGRAM LOG, 1971] Funding cut. Base ordered closed. The cultures cannot be moved."]),
           NPC("m_holo_g", 11, 5, "holo_geneticist", "down", talk=["[HOLOGRAM LOG, 1970] Our melanized strain grows toward the reactor, not away from it.",
               "On Earth, fungi like this are found growing in reactor ruins. Here, it has the whole Moon's radiation to drink."])]
r.objects += objs_on(r, "holo_projector", 7, 5, "heal_free", "The old projector hums. A soft blue light washes over your team. They feel rested!")
r = R["m_core"]
r.npcs.append(NPC("m_last", 7, 5, "last_scientist", "down", trainer=TR("Dr. Reyes", "Last Scientist", [("destroying_angel", 49), ("tinder_conk", 49), ("titan_mushroom", 50)], 0, 6000,
    before=["You... you're real. After fifty years, a real person.", "They told us to leave. I couldn't leave the cultures. I couldn't leave HER, my Radiotroph.",
            "The heart has grown around the old reactor. It drinks the radiation and it is still growing. I won't let you hurt it!"],
    after=["...You're right. It was never mine to keep."], flag="beat_reyes",
    defeated=["Go on. Meet the heart. Treat it gently. It's only doing what fungi have always done: surviving."])))
r.objects += objs_on(r, "core_fungus", 6, 2, "core_heart", show="beat_reyes", hide="moon_done")
R["q_arena"].warps += ['{ x: 7, y: 23, to: "q_cellar0", tx: 5, ty: 3, face: "down" }', '{ x: 8, y: 23, to: "q_cellar0", tx: 6, ty: 3, face: "down" }']
