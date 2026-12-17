"""Every separately drawn object: footprint (w x d tiles on the floor), visual height (ht tiles above the footprint,
used for placeholders and in the prompts), placeholder colour, and how it's described to ChatGPT."""
P = {}
def prop(k, w, d, ht, color, desc, counter=False, kit=None):
    P[k] = dict(w=w, d=d, ht=ht, color=color, desc=desc, counter=counter, kit=kit)

# ---------- Johnston home kit ----------
K = "j_home"
prop("kitchen_counter", 3, 1, 1.2, "#b07a48", "kitchen counter run: stove with a pot, sink, cupboards below", kit=K)
prop("fridge", 1, 1, 2.0, "#e8e4d8", "tall cream fridge with a few magnets", kit=K)
prop("dining_set", 3, 2, 0.8, "#9a6a3c", "wooden dining table with four chairs and a vase of autumn leaves", kit=K)
prop("couch_green", 3, 1, 1.0, "#5f8a4f", "green couch with orange pillows and a knitted throw, facing the viewer", kit=K)
prop("tv_stand", 2, 1, 1.3, "#6b4a2e", "wooden TV stand with a boxy TV on top", kit=K)
prop("bookshelf", 2, 1, 2.2, "#7a5232", "tall wooden bookshelf full of books", kit=K)
prop("plant_big", 1, 1, 1.6, "#3f8f3f", "big potted fern in a clay pot", kit=K)
prop("side_lamp", 1, 1, 1.2, "#d9b25f", "small side table with a lamp", kit=K)
prop("bed_green", 2, 2, 0.8, "#6a9a5a", "single bed with a green checkered quilt, headboard at the top", kit=K)
prop("desk_pc", 2, 1, 1.5, "#8a5a32", "wooden desk with a computer, a toy microscope and a chair", kit=K)
prop("terrarium", 2, 1, 1.1, "#7fb09a", "glass terrarium with tiny mushrooms on a low wooden stand", kit=K)
prop("kitchen_island", 3, 1, 1.0, "#c49060", "kitchen island with three bar stools in front", kit=K)
prop("trophy_shelf", 2, 1, 2.0, "#8a6a3a", "shelf with trophies and medals", kit=K)
prop("guitar", 1, 1, 1.4, "#b5632e", "acoustic guitar on a stand", kit=K)
prop("cat_bed", 1, 1, 0.5, "#d68a5a", "round cat bed with a sleeping orange cat", kit=K)
prop("game_tv", 1, 1, 1.0, "#444466", "small TV with a game console on a low table", kit=K)
# ---------- Johnston lab / store kit ----------
K = "j_lab"
prop("lab_bench", 3, 1, 1.5, "#d8dce0", "white lab bench with two microscopes and sample jars", kit=K)
prop("specimen_shelf", 2, 1, 2.2, "#7a5232", "tall shelf of glass specimen jars with dried mushrooms", kit=K)
prop("starter_table", 3, 1, 0.9, "#9a6a3c", "long wooden table, plain and empty on top", counter=True, kit=K)
prop("computer_desk", 2, 1, 1.5, "#8a5a32", "desk with a big computer monitor and a rolling chair", kit=K)
prop("water_cooler", 1, 1, 1.6, "#a8d0e8", "office water cooler with a blue jug", kit=K)
prop("grow_rack", 2, 1, 2.0, "#5a8a5a", "metal grow rack of potted plants and mossy logs", kit=K)
prop("shop_counter", 3, 1, 1.2, "#9a6a3c", "shop counter with an old cash register", counter=True, kit=K)
prop("snack_shelf", 3, 1, 1.6, "#a07848", "store shelf of trail mix, snacks and supplies", kit=K)
prop("drink_cooler", 2, 1, 2.0, "#7aa8c8", "glass-door drinks cooler", kit=K)
prop("apple_barrel", 1, 1, 0.9, "#b04a32", "wooden barrel full of red apples", kit=K)
prop("bag_rack", 1, 1, 1.6, "#c8b070", "rack of mesh foraging bags", kit=K)
for i, c in enumerate(("red", "orange", "brown")):
    prop(f"basket{i}", 1, 1, 0.5, ["#c83a2a", "#e88a2a", "#8a5a32"][i], f"small woven foraging basket lined with {c} cloth", kit=K)
# ---------- Ranger Station kit (every town) ----------
K = "station"
prop("heal_counter", 5, 1, 1.2, "#6a8a5a", "long ranger-station service counter with a bell and a small first-aid box", counter=True, kit=K)
prop("pc_terminal", 1, 1, 1.6, "#4a5a6a", "storage computer terminal on a stand", kit=K)
prop("bench", 2, 1, 0.8, "#8a6a42", "wooden waiting bench", kit=K)
prop("plant_pot", 1, 1, 1.4, "#3f8f3f", "potted plant", kit=K)
# ---------- Qingyuan kit ----------
K = "q"
prop("brick_stove", 2, 1, 1.6, "#9a5a42", "brick wood-fired stove with a big wok", kit=K)
prop("carved_cabinet", 2, 1, 2.2, "#7a3a2a", "tall carved dark-wood cabinet", kit=K)
prop("table_benches", 3, 2, 0.8, "#8a5a32", "square wooden table with a bench on each side", kit=K)
prop("drying_rack", 1, 1, 1.8, "#c8a060", "bamboo rack of round baskets of drying shiitake", kit=K)
prop("bamboo_pot", 1, 1, 1.8, "#4f9a4f", "tall potted bamboo in a blue-and-white pot", kit=K)
prop("basket_table", 3, 1, 0.9, "#a07040", "low wooden market table with round baskets of dried mushrooms", kit=K)
prop("vendor_counter", 5, 1, 1.2, "#8a4a2a", "wooden market counter with a red runner and a brass bell", counter=True, kit=K)
prop("handcart", 2, 1, 1.0, "#8a6a42", "wooden handcart", kit=K)
prop("pharmacy_counter", 5, 1, 1.2, "#7a3a2a", "herbal pharmacy counter with a brass balance scale and a stone grinder", counter=True, kit=K)
prop("display_case", 3, 1, 1.2, "#c8a060", "glass display case of red lingzhi, fu ling and dried shiitake", kit=K)
prop("tea_table", 2, 1, 0.8, "#8a5a32", "low tea table with a clay teapot and two stools", kit=K)
prop("tea_shelf", 3, 1, 2.0, "#7a4a2a", "shelf of tea tins and clay teapots", kit=K)
prop("kettle_stove", 1, 1, 1.4, "#8a8a8a", "small stone charcoal stove with a steaming kettle", kit=K)
prop("museum_case", 2, 1, 1.2, "#c8b080", "glass museum case of antique hatchets and tools", kit=K)
prop("giant_shiitake_case", 2, 2, 1.4, "#c89a60", "glass case on a red plinth holding one giant dried shiitake", kit=K)
prop("farmer_statue", 1, 1, 2.2, "#b0a898", "stone statue of a robed Song dynasty farmer holding a hatchet", kit=K)
prop("curator_desk", 2, 1, 1.2, "#7a4a2a", "curator's desk with a green lamp", kit=K)
prop("compost_bin", 2, 1, 1.2, "#7a5a3a", "wooden compost bin full of dark soil", kit=K)
prop("seedling_table", 2, 1, 1.0, "#8a6a42", "table of tree seedlings in trays", kit=K)
prop("terrace_model", 4, 2, 0.8, "#8aa060", "sandbox table with a model of an eroded hillside terrace", kit=K)
prop("sack_pile", 2, 1, 1.0, "#c8a878", "pile of burlap compost sacks", kit=K)
prop("log_stack", 2, 1, 2.0, "#7a5a3a", "leaning stack of oak logs sprouting shiitake", kit=K)

# ---------- town objects ----------
K = "j_town"
prop("b_biolab", 10, 3, 3.5, "#a85a3a", "the Rhode Island BioLab in Johnston: brick building with a glass atrium, a mushroom emblem over glass double doors, a glass greenhouse wing", kit=K)
prop("b_store", 5, 3, 2.5, "#7a9a6a", "small New England general store with a red-and-white striped awning and crates out front", kit=K)
prop("b_station", 6, 3, 2.6, "#4a7a4a", "log-cabin ranger station with a green roof, a tree emblem over the door and a radio antenna", kit=K)
prop("b_home", 5, 3, 2.8, "#e8e4d8", "white colonial house with black shutters and a red front door", kit=K)
prop("b_rival", 5, 3, 2.8, "#e8d8a0", "pale yellow colonial house with green shutters and a green front door", kit=K)
prop("great_oak", 4, 2, 5.0, "#a85a2a", "the great oak: an enormous ancient autumn oak whose roots glow gold-and-teal with mycelium", kit=K)
prop("maple", 2, 1, 3.0, "#d86a2a", "autumn maple tree in orange and red", kit=K)
prop("pine", 1, 1, 2.8, "#2f6a3f", "small pine tree", kit=K)
prop("stone_wall", 4, 1, 0.8, "#9a9a9a", "section of New England fieldstone wall", kit=K)
prop("lamp_post", 1, 1, 2.2, "#3a4a3a", "dark green street lamp post", kit=K)
prop("park_bench", 2, 1, 0.8, "#8a6a42", "park bench", kit=K)
prop("flower_bed", 2, 1, 0.5, "#e8a040", "small stone-edged flower bed of mums", kit=K)
prop("mailbox", 1, 1, 1.2, "#c83a2a", "red mailbox on a post", kit=K)
prop("fence_white", 3, 1, 0.8, "#f0f0f0", "section of white picket fence", kit=K)
K = "q_town"
prop("b_museum", 10, 3, 3.6, "#5a5a6a", "grand Chinese hall: white plaster walls, dark timber, sweeping gray-tile roof, a shiitake emblem over the doors, red lanterns", kit=K)
prop("b_pharmacy", 6, 3, 2.8, "#6a6a7a", "Chinese herbal pharmacy: open shop front with drawer cabinets, red lanterns, gray-tile roof", kit=K)
prop("b_market", 6, 3, 2.4, "#8a6a4a", "covered timber market hall with an open front, cloth awnings and baskets", kit=K)
prop("b_qstation", 6, 3, 2.6, "#4a7a4a", "ranger station: timber cabin with a green roof and a tree emblem (same style as the Johnston one)", kit=K)
prop("b_qhouse", 5, 3, 2.6, "#d8d8d0", "white-walled village house with a gray-tile roof and a red lantern", kit=K)
prop("b_teahouse", 5, 3, 2.6, "#8a5a3a", "two-story wooden teahouse on short stilts with red lanterns", kit=K)
prop("b_renewal", 5, 3, 2.2, "#7a6a4a", "open timber composting shed with bins of soil and a small greenhouse beside it", kit=K)
prop("cellar_cave", 4, 2, 3.0, "#6a6a6a", "carved stone cave entrance in a hillside with a mushroom relief and two torches", kit=K)
prop("node_tree", 4, 2, 5.0, "#5a8a3a", "an enormous ancient camphor tree whose roots glow gold with mycelium", kit=K)
prop("a_frame_logs", 2, 1, 1.6, "#7a5a3a", "A-frame stack of oak logs sprouting shiitake", kit=K)
prop("stone_lantern", 1, 1, 1.6, "#9a9a8a", "Chinese stone lantern", kit=K)
prop("bonsai_pot", 1, 1, 1.2, "#3f7a3f", "potted bonsai tree in a stone planter", kit=K)
prop("cherry_tree", 2, 1, 3.0, "#e8a0b8", "pink blossoming tree", kit=K)
prop("osmanthus_tree", 2, 1, 3.0, "#d8a030", "sweet osmanthus tree with small golden flower clusters", kit=K)
prop("tea_bush", 1, 1, 0.9, "#4a8a2a", "clipped Chinese tea bush", kit=K)
prop("penjing", 1, 1, 1.2, "#7a8a6a", "penjing: small tree and scholar rock in a key-fret stone tray", kit=K)
prop("camphor", 2, 1, 3.2, "#3f7a3a", "leafy green broadleaf tree", kit=K)

KITS = {'j_home_a': ['kitchen_counter', 'fridge', 'dining_set', 'couch_green', 'tv_stand', 'bookshelf', 'plant_big', 'side_lamp'], 'j_home_b': ['bed_green', 'desk_pc', 'terrarium', 'game_tv', 'kitchen_island', 'trophy_shelf', 'guitar', 'cat_bed'], 'j_lab': ['lab_bench', 'specimen_shelf', 'starter_table', 'computer_desk', 'water_cooler', 'grow_rack', 'basket0', 'basket1', 'basket2'], 'j_store': ['shop_counter', 'snack_shelf', 'drink_cooler', 'apple_barrel', 'bag_rack', 'heal_counter', 'pc_terminal', 'bench', 'plant_pot'], 'q_home': ['brick_stove', 'carved_cabinet', 'table_benches', 'drying_rack', 'bamboo_pot', 'basket_table', 'vendor_counter', 'handcart'], 'q_shop': ['pharmacy_counter', 'display_case', 'tea_table', 'tea_shelf', 'kettle_stove', 'museum_case', 'giant_shiitake_case', 'farmer_statue', 'curator_desk'], 'q_work': ['compost_bin', 'seedling_table', 'terrace_model', 'sack_pile', 'log_stack', 'a_frame_logs', 'stone_lantern', 'bonsai_pot'], 'q_trees': ['cherry_tree', 'camphor'], 'j_town': ['maple', 'pine', 'stone_wall', 'lamp_post', 'park_bench', 'flower_bed', 'mailbox', 'fence_white'], 'j_bld1': ['b_biolab'], 'j_bld2': ['b_store', 'b_station'], 'j_bld3': ['b_home', 'b_rival'], 'j_oak': ['great_oak'], 'q_bld1': ['b_museum'], 'q_bld2': ['b_pharmacy', 'b_market'], 'q_bld3': ['b_qstation', 'b_qhouse'], 'q_bld4': ['b_teahouse', 'b_renewal'], 'q_bld5': ['node_tree', 'cellar_cave']}
for _k, _items in KITS.items():
    for _i in _items: P[_i]['kit'] = _k
for _k in ('heal_counter','shop_counter','vendor_counter','pharmacy_counter','starter_table'): P[_k]['ht'] = 0.6
for _k in ('bookshelf','specimen_shelf','trophy_shelf','carved_cabinet','drink_cooler','grow_rack','tea_shelf'): P[_k]['ht'] = 1.8
assert all(v['kit'] in KITS for v in P.values()), [k for k,v in P.items() if v['kit'] not in KITS]

# ======================= Towns 2-4, Cape Canaveral and the Moon (added for Build 1) =======================
# ---------- Florida swamp town ----------
K = "s_bld1"
prop("b_sstation", 6, 3, 2.8, "#4a7a4a", "wooden ranger station on short stilts with a green metal roof, a screened porch and a tree emblem over the door", kit=K)
prop("b_smarket", 6, 3, 2.4, "#e0a060", "open-fronted farmers' market pavilion on stilts with striped orange-and-white awnings and crates of mushroom grow kits", kit=K)
prop("b_shouse", 5, 3, 2.6, "#a8c8c0", "small pastel-blue Florida cracker house on stilts with a tin roof and a screened porch", kit=K)
K = "s_bld2"
prop("b_spore", 5, 3, 2.4, "#c89a60", "small wooden spore-print workshop cabin with a big mushroom-cap emblem over the door", kit=K)
prop("b_tissue", 5, 3, 2.6, "#e8eef0", "clean white tissue-culture lab building with blue trim and a petri-dish emblem over the door", kit=K)
prop("b_lagoon", 6, 3, 2.4, "#6a9ab0", "lagoon restoration lab: a low teal research building with solar panels, burlap filter socks piled beside it", kit=K)
K = "s_out"
prop("bunker", 4, 2, 2.0, "#9a9a92", "concrete bunker entrance with a heavy steel door leading underground, grow-bag vents on top", kit=K)
prop("mangrove_node", 4, 2, 3.2, "#5a8a5a", "a giant mangrove tree whose arching roots glow gold-and-teal with mycelium", kit=K)
prop("cape_gate", 4, 1, 1.8, "#b0b0b0", "section of tall chain-link fence with a locked double gate", kit=K)
prop("cypress", 2, 1, 3.4, "#4a6a3a", "bald cypress tree draped in Spanish moss, with knobby cypress knees at its base", kit=K)
prop("live_oak", 3, 1, 3.0, "#3f6a3a", "wide live oak tree draped in grey Spanish moss", kit=K)
prop("palmetto", 1, 1, 1.2, "#5a8a3a", "clump of saw palmetto fronds", kit=K)
prop("oyster_log", 2, 1, 0.8, "#e0c030", "fallen log completely covered in bright yellow clustered golden oyster mushrooms", kit=K)
prop("airboat", 3, 1, 1.4, "#c8c8c0", "small airboat with a big caged fan at the back", kit=K)
K = "s_in"
prop("grow_shelf", 2, 1, 2.2, "#d8d8d0", "wire shelving full of clear grow bags of white mycelium", kit=K)
prop("flow_hood", 2, 1, 1.8, "#e8eef0", "laminar flow hood: a white steel clean-air cabinet with a glass front and an alcohol lamp", kit=K)
prop("spore_table", 3, 1, 1.0, "#c8a070", "wooden worktable with mushroom caps resting on sheets of black and white paper", kit=K)
prop("agar_shelf", 2, 1, 2.0, "#c8d8e0", "shelf of stacked petri dishes with white and orange mycelium growing on agar", kit=K)
prop("filter_socks", 2, 1, 0.8, "#b89a68", "pile of long burlap filter socks stuffed with mushroom mycelium and wood chips", kit=K)
prop("kit_stall", 3, 1, 1.2, "#d89a60", "market table of pink oyster mushroom grow kits, each box stamped with a green checkmark", counter=True, kit=K)
prop("lagoon_tank", 2, 1, 1.4, "#5aa0c0", "aquarium tank of lagoon water with seagrass and a small fish", kit=K)
prop("bag_column", 1, 1, 2.6, "#e8e0c8", "tall column of hanging grow bags sprouting pale oyster mushrooms", kit=K)
prop("fruiting_chamber", 3, 1, 2.0, "#a8c8c0", "glass fruiting chamber full of pink and yellow oyster mushroom clusters with misting nozzles", kit=K)
# ---------- Boston ----------
K = "b_bld1"
prop("b_genetitech", 8, 4, 6.0, "#7ab0c8", "tall modern glass biotech tower with a green mushroom-shaped emblem on the roof and glass entrance doors", kit=K)
prop("b_hospital", 8, 3, 3.6, "#d8d0c0", "large hospital building of pale stone with a red cross-shaped symbol and an ambulance bay entrance", kit=K)
K = "b_bld2"
prop("b_donutshop", 5, 3, 2.4, "#e8a0a0", "small corner donut and coffee shop with a pink-and-orange striped awning and a giant donut on the roof", kit=K)
prop("b_bstation", 6, 3, 2.8, "#8a4a3a", "red-brick ranger station with a green copper roof and a tree emblem over the door", kit=K)
prop("b_harbor", 6, 3, 2.4, "#8a9aa8", "harbor-side research lab in an old brick shipyard warehouse with big loading doors", kit=K)
K = "b_bld3"
prop("b_rowhouse", 4, 3, 3.2, "#a84a3a", "red-brick Boston rowhouse with a bay window, black shutters and stone front steps", kit=K)
prop("subway", 3, 2, 1.4, "#3a6a4a", "old subway station entrance: stairs going down behind a green iron railing with a round lamp", kit=K)
prop("node_elm", 4, 2, 4.6, "#c86a2a", "huge old park elm in autumn colors whose roots glow gold-and-teal with mycelium across the lawn", kit=K)
K = "b_out"
prop("market_stall", 3, 1, 1.8, "#c84a3a", "open-air produce stall with a striped canopy and crates of fruit and vegetables", counter=True, kit=K)
prop("mushroom_stand", 3, 1, 1.8, "#a87a4a", "market stand with a green canopy and baskets of oyster and shiitake mushrooms", counter=True, kit=K)
prop("street_tree", 2, 1, 3.0, "#d8702a", "city street tree in orange autumn leaves inside an iron tree guard", kit=K)
prop("gas_lamp", 1, 1, 2.2, "#2a2a2a", "black gas-style street lamp", kit=K)
prop("crates", 2, 1, 0.9, "#a8804a", "stack of wooden produce crates", kit=K)
prop("bollard", 1, 1, 0.6, "#4a4a4a", "iron harbor mooring bollard with a coil of rope", kit=K)
K = "b_in1"
prop("donut_counter", 4, 1, 1.3, "#e8a8a8", "coffee shop counter with a glass donut display case and an espresso machine", counter=True, kit=K)
prop("cafe_table", 2, 1, 0.9, "#8a6a4a", "small round cafe table with two chairs", kit=K)
prop("hospital_bed", 2, 2, 1.0, "#e0e8f0", "hospital bed with white sheets and a heart monitor beside it", kit=K)
prop("med_shelf", 3, 1, 2.0, "#e8e8e8", "white pharmacy shelf of medicine boxes and bottles", kit=K)
prop("reception_desk", 4, 1, 1.2, "#c8c0b0", "curved reception desk with a computer", counter=True, kit=K)
prop("waiting_chairs", 3, 1, 0.9, "#5a7aa8", "row of three connected blue waiting-room chairs", kit=K)
K = "b_in2"
prop("penicillin_case", 3, 1, 1.4, "#c8b080", "museum glass case holding an old petri dish of blue-green Penicillium mold and a vintage microscope", kit=K)
prop("crispr_bench", 3, 1, 1.6, "#d8dce0", "modern lab bench with a DNA sequencer and pipettes", kit=K)
prop("plastic_tank", 2, 1, 1.6, "#9ac8a8", "glass tank where white fungus grows over shredded plastic", kit=K)
prop("lab_robot", 2, 1, 1.6, "#c8c8d0", "liquid-handling lab robot with rows of sample plates", kit=K)
prop("mycelium_bed", 3, 1, 0.6, "#7a6a4a", "raised bed of oily dark soil covered by white mycelium mats", kit=K)
prop("tile_pillar", 1, 1, 2.6, "#c8c0a8", "old subway pillar covered in cream tiles with mycelium creeping up it", kit=K)
# ---------- Otzi's village (Copper Age) ----------
K = "a_bld1"
prop("b_longhouse", 7, 3, 3.0, "#8a6a42", "large Copper Age timber longhouse with a steep thatched roof and smoke rising from a roof hole", kit=K)
prop("b_healer", 5, 3, 2.6, "#7a6a4a", "small healer's hut with a thatched roof, bundles of dried herbs and mushrooms hanging under the eaves", kit=K)
prop("b_copper", 5, 3, 2.4, "#8a5a3a", "coppersmith's workshop: a timber shed with a thatched roof and a small clay furnace glowing beside it", kit=K)
K = "a_bld2"
prop("b_tent", 5, 3, 2.2, "#c8b890", "modern canvas research tent outpost with scientific instruments and a small antenna", kit=K)
prop("portal_node", 4, 2, 3.0, "#7ac8d8", "a glowing swirling blue-green portal ringed by mossy standing stones, mycelium glowing between them", kit=K)
prop("ice_cave", 4, 2, 2.6, "#a8d8f0", "blue glacier ice-cave entrance with icicles and frozen glowing mycelium in the ice", kit=K)
prop("b_hut", 4, 3, 2.4, "#8a7a52", "small Copper Age timber hut with a steep thatched roof", kit=K)
K = "a_out"
prop("fire_circle", 3, 2, 0.8, "#9a5a3a", "ring of stones around a crackling campfire with log seats", kit=K)
prop("barter_blankets", 4, 2, 0.5, "#a87a4a", "woven blankets laid on the ground covered with furs, flint, copper pieces, dried mushrooms and herbs", kit=K)
prop("fur_rack", 2, 1, 1.6, "#8a6a42", "wooden drying rack hung with furs and strips of mushrooms", kit=K)
prop("larch", 2, 1, 3.4, "#7a9a4a", "tall larch tree", kit=K)
prop("birch_tree", 1, 1, 3.0, "#e8e8e0", "white birch tree with a few birch polypore brackets on its trunk", kit=K)
prop("boulder", 2, 1, 1.0, "#9a9a92", "mossy granite boulder", kit=K)
prop("woodpile", 2, 1, 0.9, "#8a6a3a", "neat pile of split firewood", kit=K)
K = "a_in"
prop("hearth", 3, 2, 0.6, "#9a5a3a", "central stone hearth with glowing embers and a clay pot", kit=K)
prop("fur_bed", 2, 2, 0.5, "#a88a62", "sleeping place of furs and woven grass mats", kit=K)
prop("herb_rack", 2, 1, 2.0, "#8a7a4a", "rack hung with dried herbs and strips of birch polypore on leather cords", kit=K)
prop("clay_furnace", 2, 1, 1.6, "#a86a42", "small clay smelting furnace with a glowing opening and leather bellows", kit=K)
prop("anvil_stone", 1, 1, 0.9, "#8a8a82", "flat stone anvil with a copper axe head on it", kit=K)
prop("store_basket", 1, 1, 0.9, "#b89a62", "tall woven grass storage basket", kit=K)
prop("camp_table", 3, 1, 1.1, "#a0a8a8", "folding field table with a microscope, a laptop and sample jars", counter=True, kit=K)
prop("field_crate", 1, 1, 0.8, "#6a7a5a", "green plastic field equipment case", kit=K)
prop("ice_pillar", 1, 1, 2.6, "#a8d8f0", "pillar of blue glacier ice with glowing mycelium frozen inside", kit=K)
# ---------- Cape Canaveral and the Moon ----------
K = "c_bld"
prop("b_mission", 6, 3, 2.4, "#d8d8d0", "1960s-style white mission control building with a big satellite dish on the roof", kit=K)
prop("rocket", 4, 3, 8.0, "#e8e8e8", "vintage-style white rocket standing on its launch pad with a red-and-white gantry beside it", kit=K)
prop("lunar_lander", 4, 3, 3.0, "#c8c0a8", "landed spacecraft on four legs with gold foil and a ladder down", kit=K)
prop("antenna", 2, 1, 2.2, "#b0b0b0", "old rusty antenna dish on a tripod", kit=K)
K = "m_bld"
prop("dome", 8, 4, 4.0, "#7ab0b8", "large glass geodesic dome full of an overgrown glowing purple and teal fungal forest, with a round airlock door", kit=K)
prop("lab_module", 5, 3, 2.4, "#b0a890", "rusted retro-futuristic cylindrical lab module with a round hatch door and porthole windows", kit=K)
prop("moon_rock", 2, 1, 1.0, "#8a8a8a", "grey moon boulder", kit=K)
K = "m_in"
prop("glow_fungus", 2, 1, 2.2, "#4ac8c8", "cluster of giant alien-looking fungi glowing teal", kit=K)
prop("black_fungus", 2, 1, 1.8, "#3a2a4a", "mass of black melanin-rich fungus with a faint purple shine", kit=K)
prop("console", 3, 1, 1.6, "#a8a890", "1960s computer console with tape reels, dials and blinking lights", kit=K)
prop("specimen_tank", 2, 1, 2.0, "#7ab8a8", "cracked glass specimen tank with a glowing fungus floating inside", kit=K)
prop("holo_projector", 1, 1, 1.0, "#8ac8e8", "round hologram projector pad glowing blue", kit=K)
prop("core_fungus", 2, 2, 3.0, "#5a3a6a", "huge pulsing purple-black fungal heart wrapped around an old reactor core", kit=K)
# kits for the Build 1 additions: one sheet each, objects in the order they're defined
for _k, _v in P.items():
    if _v["kit"] not in KITS: KITS[_v["kit"]] = []
    if _v["kit"] in ("s_bld1", "s_bld2", "s_out", "s_in", "b_bld1", "b_bld2", "b_bld3", "b_out", "b_in1", "b_in2", "a_bld1", "a_bld2", "a_out", "a_in", "c_bld", "m_bld", "m_in") and _k not in KITS[_v["kit"]]:
        KITS[_v["kit"]].append(_k)
# ---------- Build 2: Memorial Park and Hemlock Hollow ----------
K = "p_out"
prop("war_memorial", 4, 2, 2.6, "#9a9a98", "granite war memorial: a tall grey stone obelisk on a three-step base with a bronze plaque, small American flags and a wreath of red flowers at its foot", kit=K)
prop("white_oak", 3, 2, 4.0, "#7a8a3a", "big spreading oak tree in early autumn, green leaves turning gold", kit=K)
prop("trail_map", 2, 1, 1.5, "#8a6a42", "wooden trail-map sign board with a little shingled roof (no readable words)", kit=K)
prop("picnic_table", 2, 1, 0.8, "#9a7048", "wooden picnic table with attached benches", kit=K)
prop("cattails", 1, 1, 1.3, "#7a8a4a", "clump of cattails and reeds growing at the water's edge", kit=K)
prop("litter_tuft", 1, 1, 0.6, "#b0703a", "low clump of tall grass full of fallen orange and brown leaves, exactly one floor tile wide and shorter than a person's knees", kit=K)
prop("mossy_log", 2, 1, 0.7, "#6a5a3a", "fallen mossy log with a few small mushrooms on it", kit=K)
prop("park_maple", 2, 1, 3.2, "#c8502a", "autumn red maple tree", kit=K)
K = "h_out"
prop("hemlock", 2, 1, 4.0, "#24503a", "tall dark-green eastern hemlock tree with soft drooping branches", kit=K)
prop("hemlock_big", 3, 2, 5.0, "#1e4632", "huge old eastern hemlock tree with a thick furrowed trunk", kit=K)
prop("moss_tuft", 1, 1, 0.6, "#3a7a5a", "low clump of ferns and cushion moss, exactly one floor tile wide and shorter than a person's knees", kit=K)
prop("fern", 1, 1, 0.9, "#4a8a3a", "clump of green ferns", kit=K)
prop("stump_conk", 1, 1, 0.9, "#7a5a3a", "old tree stump with shelf fungi growing on its side", kit=K)
prop("rock_ledge", 3, 1, 1.3, "#7a7a78", "grey granite rock outcrop with moss and ferns on top", kit=K)
for _k, _v in P.items():
    if _v["kit"] in ("p_out", "h_out"):
        KITS.setdefault(_v["kit"], [])
        if _k not in KITS[_v["kit"]]: KITS[_v["kit"]].append(_k)
# ---------- Build 3 wild-area tufts: drawn in code by tools/make_tufts.py, not painted ----------
prop("sawgrass_tuft", 1, 1, 0.75, "#8aa040", "clump of Florida sawgrass with a small saw palmetto fan", kit="code")
prop("alpine_tuft", 1, 1, 0.6, "#7ab050", "alpine meadow tussock with gentian, edelweiss and buttercup flowers", kit="code")
prop("glow_tuft", 1, 1, 0.5, "#9a5ae6", "cluster of tiny glowing purple and teal moon-dome mushrooms", kit="code")
