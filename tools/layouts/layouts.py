"""Single source of truth for the rebuilt maps: room shells + towns, with every piece of furniture, building and tree
placed as a separate prop on an exact tile footprint. Outputs:
  src/17_data_layouts.js   (MR.PROPS + the maps)
  docs/guides/<map>.png     (layout guides to attach to the ChatGPT prompts)
  /tmp/prev_<map>.png       (placeholder preview for checking)"""
import json, os, sys
from collections import deque
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__)); from catalog import P
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MAPS = {}

def door_cols(x, w): return [x + w // 2] if w % 2 else [x + w // 2 - 1, x + w // 2]

class Room:
    def __init__(s, id, name, w, h, shell, music="town", mats=None, stairs=(), style_ref=None, desc=""):
        s.id, s.name, s.w, s.h, s.shell, s.music, s.desc, s.style_ref = id, name, w, h, shell, music, desc, style_ref
        s.mats = mats if mats is not None else [(x, h - 1) for x in door_cols(0, w)]
        s.stairs = list(stairs); s.props = []; s.npcs = []; s.objects = []; s.warps = []; s.heal = None; s.extra = {}; s.wall = 2; s.wild = set()
    def p(s, k, x, y): s.props.append((k, x, y)); return s
    def rows(s):
        g = [["X"] * s.w for _ in range(s.wall)] + [["_"] * s.w for _ in range(s.h - s.wall)]
        for x, y in s.mats: g[y][x] = "E"
        for x, y in s.wild: g[y][x] = '"'                               # indoor wild patches (overgrown rooms)
        return ["".join(r) for r in g]

class Town:
    def __init__(s, id, name, w, h, style_ref=None):
        s.id, s.name, s.w, s.h, s.style_ref = id, name, w, h, style_ref
        s.g = [["."] * w for _ in range(h)]; s.kind = [["grass"] * w for _ in range(h)]
        s.props = []; s.npcs = []; s.objects = []; s.warps = []; s.doors = {}; s.extra = {}; s.music = "town"; s.hides = {}; s.links = {}
    def fill(s, x0, y0, x1, y1, ch, kind):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < s.w and 0 <= y < s.h: s.g[y][x] = ch; s.kind[y][x] = kind
    def p(s, k, x, y, door=None, ddx=0, hide=None):
        s.props.append((k, x, y))
        if hide: s.hides[(k, x, y)] = hide
        if door:
            d = P[k]; cols = [c + ddx for c in door_cols(x, d["w"])]; yy = y + d["d"] - 1
            s.doors[door] = [(c, yy) for c in cols]
        return s
    def rows(s):
        g = [r[:] for r in s.g]
        for cells in s.doors.values():
            for x, y in cells: g[y][x] = "D"
        return ["".join(r) for r in g]

# ============================== ROOMS ==============================
R = {}
def room(*a, **k): r = Room(*a, **k); R[r.id] = r; return r

r = room("home", "Home", 12, 8, "j_house", stairs=[(10, 2), (11, 2)], style_ref="j_home1",
         desc="the ground floor of a cozy New England family home: kitchen tiles on the left half of the floor, warm wood planks on the right, a braided rug in the middle, window with an orange maple outside, framed pictures, a wall clock, coat hooks, and a wooden staircase going UP in the top-right corner")
r.p("kitchen_counter", 0, 2).p("fridge", 3, 2).p("tv_stand", 6, 2).p("plant_big", 8, 2)
r.p("dining_set", 1, 4).p("couch_green", 6, 4).p("side_lamp", 9, 4).p("plant_big", 0, 7)
r.npcs.append('{ id: "mom", x: 2, y: 3, sprite: "j_mom", dir: "down", move: "still", script: "mom" }')
r.warps += ['{ x: 10, y: 2, to: "home2", tx: 10, ty: 3, face: "down" }', '{ x: 11, y: 2, to: "home2", tx: 11, ty: 3, face: "down" }']

r = room("home2", "Your Room", 12, 8, "j_bedroom", mats=[], stairs=[(10, 2), (11, 2)], style_ref="j_home2",
         desc="a teenager's bedroom: wood plank floor, a round mushroom-print rug in the middle, mushroom posters, a window with autumn trees, and a wooden staircase going DOWN in the top-right corner")
r.p("bed_green", 0, 2).p("desk_pc", 3, 2).p("bookshelf", 6, 2).p("plant_big", 8, 2).p("game_tv", 0, 6).p("terrarium", 9, 6)
r.warps += ['{ x: 10, y: 2, to: "home", tx: 10, ty: 3, face: "down" }', '{ x: 11, y: 2, to: "home", tx: 11, ty: 3, face: "down" }']

r = room("fern_house", "Fern's House", 12, 8, "j_house2", stairs=[(0, 2), (1, 2)], style_ref="j_rival",
         desc="a busy outdoorsy family home: wood plank floor, a corkboard of mushroom photos and a big wall map of New England drawn as simple shapes on the back wall, coat hooks with a hiking backpack, and a wooden staircase going UP in the top-left corner")
r.p("trophy_shelf", 2, 2).p("bookshelf", 4, 2).p("guitar", 6, 2).p("kitchen_counter", 9, 2)
r.p("couch_green", 1, 4).p("kitchen_island", 7, 4).p("cat_bed", 0, 7).p("plant_big", 11, 7)
r.npcs.append('{ id: "fern_dad", x: 8, y: 6, sprite: "j_jogger", dir: "left", move: "still", talk: ["Fern left early to see Professor Almond.", "That kid has been reading field guides since before breakfast."] }')

r = room("lab", "Johnston BioLab", 18, 12, "j_lab", style_ref="j_lab",
         desc="Professor Almond's modern research lab: pale wood floor, a whiteboard with mushroom diagrams (no words), a big window, mushroom charts, and a glass greenhouse wall on the right side of the back wall")
r.p("specimen_shelf", 0, 2).p("specimen_shelf", 2, 2).p("computer_desk", 11, 2).p("water_cooler", 13, 2).p("grow_rack", 14, 2).p("grow_rack", 16, 2)
r.p("lab_bench", 1, 5).p("lab_bench", 1, 8).p("starter_table", 7, 5).p("lab_bench", 14, 5).p("grow_rack", 15, 8).p("plant_big", 0, 11).p("plant_big", 17, 11)
# Build 2 opening (after Hoenn's "save the professor"): the lab is empty until you rescue Professor Almond in Memorial Park
r.npcs += ['{ id: "prof", x: 10, y: 5, sprite: "prof", dir: "left", move: "still", script: "prof", showIf: "prof_saved" }',
           '{ id: "fern_lab", x: 5, y: 6, sprite: "rival", dir: "right", move: "still", script: "fern_lab", showIf: "prof_saved", hideIf: "fern_lab_done" }',
           '{ id: "aide", x: 13, y: 9, sprite: "mycomaniac_f", dir: "left", move: "still", script: "aide" }']
r.lab_trigger = "lab_empty"

r = room("j_shop", "Johnston General Store", 12, 8, "j_store", music="station", style_ref="j_store",
         desc="a small-town country store: black-and-white checkered floor, wooden wall shelves along the back wall, a window and a bell over the door")
r.p("shop_counter", 0, 3).p("drink_cooler", 9, 2).p("snack_shelf", 5, 3).p("snack_shelf", 5, 5).p("apple_barrel", 11, 5).p("bag_rack", 11, 6)
r.npcs += ['{ id: "j_clerk", x: 1, y: 2, sprite: "storekeeper", dir: "down", move: "still", script: "shop", arg: ["paper_bag", "trail_mix", "antidote", "mister", "wake_bell"] }',
           '{ id: "j_kid", x: 9, y: 4, sprite: "j_kid", dir: "left", move: "still", talk: ["I\'m saving up for a wax bag.", "Paper bags are fine, but wax bags keep mushrooms fresher!"] }']

def station(id, name, shell, ranger, decor, ref, npc):
    r = room(id, name, 15, 10, shell, music="station", style_ref=ref,
             desc=f"a ranger station that heals mushroom companions. Against the back wall in the middle: a tall glass misting cabinet with six slots for mesh bags, with first-aid shelves on each side of it. A trail map and a bulletin board on the back wall. Decor: {decor}")
    r.p("heal_counter", 5, 3).p("pc_terminal", 13, 2).p("plant_pot", 0, 2).p("plant_pot", 14, 6).p("bench", 1, 5).p("bench", 1, 7).p("bench", 11, 7)
    r.npcs += [f'{{ id: "{id}_ranger", x: 7, y: 2, sprite: "{ranger}", dir: "down", move: "still", script: "heal" }}', npc]
    r.objects.append(f'{{ id: "{id}_pc", x: 13, y: 2, sprite: null, script: "pc" }}')
    r.heal = (7, 5)
station("j_station", "Johnston Ranger Station", "j_station", "ranger_johnston", "log-cabin walls, a wood stove in the back-left corner, national-park green and tan, maple leaves", "j_station",
        '{ id: "js_old", x: 10, y: 5, sprite: "j_oldman", dir: "left", move: "still", talk: ["That computer stores extra specimens.", "You can carry six mushrooms. The rest go into storage."] }')
station("q_station", "Qingyuan Ranger Station", "q_station", "ranger_qingyuan", "dark timber beams, white plaster walls, a gray stone tile floor, red paper lanterns, a mountain scroll painting with no writing. Chinese style only: no tatami, no sliding paper screens", "q_station",
        '{ id: "q_st_grandma", x: 10, y: 5, sprite: "q_grandma", dir: "left", move: "still", talk: ["My grandson says these cabinets keep mushrooms comfy in a cool mist.", "Just like the cellars where we rest the shiitake logs!"] }')

Q = "Chinese mountain-village style: dark timber, white plaster, gray stone tile floor. No tatami mats, no sliding paper screens."
r = room("q_market", "Morning Market", 15, 10, "q_market", style_ref="q_market", desc=f"a covered timber market hall: shelves of ceramic jars and paper-wrapped packets along the back wall, strings of dried mushrooms hanging from the beams. {Q}")
r.p("vendor_counter", 5, 3).p("basket_table", 1, 5).p("basket_table", 1, 7).p("basket_table", 11, 5).p("basket_table", 11, 7).p("handcart", 12, 2)
r.npcs.append('{ id: "q_vendor", x: 7, y: 2, sprite: "q_farmer", dir: "down", move: "still", script: "shop", arg: ["paper_bag", "wax_bag", "trail_mix", "antidote", "mister", "wake_bell"] }')
r = room("q_renewal", "Forest Renewal Station", 15, 10, "q_renewal", style_ref="q_renewal", desc="an open timber composting shed: packed-earth floor, tool racks and shelves of sample jars on the back wall, forest visible between the posts")
r.p("compost_bin", 1, 2).p("compost_bin", 4, 2).p("compost_bin", 7, 2).p("sack_pile", 12, 2).p("seedling_table", 0, 5).p("seedling_table", 0, 7).p("terrace_model", 5, 5).p("sack_pile", 12, 7)
r.npcs.append('{ id: "q_composter", x: 10, y: 4, sprite: "q_farmer", dir: "left", move: "still", talk: ["After a few years, a shiitake log is used up. We call it spent substrate.", "We compost the old logs and sawdust blocks. Fungi already broke down the tough wood, so it turns into rich soil fast.", "That soil rebuilds the eroded terraces on the hillside. Nothing goes to waste!"] }')
for hid, npc in [("q_home", '{ id: "q_home_kid", x: 8, y: 5, sprite: "q_student", dir: "down", move: "still", talk: ["We dry shiitake on those racks. Sunlight makes them richer in vitamin D!"] }'),
                 ("q_home2", '{ id: "q_home2_elder", x: 3, y: 6, sprite: "q_elder", dir: "right", move: "still", talk: ["When I was young, we walked the logs up from the valley on our backs.", "Now the young folks use sawdust blocks. Same mushroom, new tricks."] }')]:
    r = room(hid, "House", 12, 8, "q_house", style_ref="q_home", desc=f"a rural Zhejiang village home: whitewashed walls with dark timber beams, a window showing misty green terraces, a red paper lantern. {Q}")
    r.p("brick_stove", 0, 2).p("carved_cabinet", 6, 2).p("bamboo_pot", 11, 2).p("table_benches", 4, 4).p("drying_rack", 11, 5).p("drying_rack", 0, 6)
    r.npcs.append(npc)
r = room("q_museum", "Shiitake Cultivation Museum", 18, 12, "q_museum", style_ref="q_museum",
         desc=f"a quiet museum hall: polished wood floor, a red carpet runner up the middle, and along the back wall a mural of misty mountains plus a diorama of a forester cutting slits into a fallen log. {Q}")
r.p("farmer_statue", 0, 2).p("museum_case", 3, 5).p("museum_case", 13, 5).p("giant_shiitake_case", 8, 5).p("park_bench", 3, 9).p("park_bench", 13, 9).p("curator_desk", 15, 2).p("bamboo_pot", 17, 6)
r.npcs.append('{ id: "q_curator", x: 16, y: 4, sprite: "q_elder", dir: "left", move: "still", talk: ["Welcome! This hall tells the story of xianggu, the fragrant mushroom you call shiitake.", "Over 800 years ago, Wu Sangong noticed shiitake sprouting from cuts in fallen logs. He began chopping slits on purpose, and cultivation was born.", "Later, growers moved to sawdust blocks in plastic bags. That\'s how most shiitake is grown today."] }')
r = room("q_pharmacy", "Herbal Pharmacy", 12, 8, "q_pharmacy", style_ref="q_pharmacy",
         desc=f"a traditional Chinese herbal pharmacy: the whole back wall is a huge wooden cabinet of many small square drawers with brass pulls and no labels, red lanterns, a painted scroll of a mushroom. {Q}")
r.p("pharmacy_counter", 3, 3).p("display_case", 8, 5).p("tea_table", 1, 5).p("bamboo_pot", 0, 2).p("bamboo_pot", 11, 2)
r.npcs += ['{ id: "lan_ying", x: 5, y: 2, sprite: "lan_ying", dir: "down", move: "still", script: "lan_ying" }',
           '{ id: "q_pharm_app", x: 10, y: 4, sprite: "apprentice_pharm", dir: "left", move: "still", talk: ["Those drawers hold hundreds of ingredients. Lingzhi, fu ling and shiitake are some of the fungi among them.", "Scientists are still studying which traditional uses hold up in clinical trials. Medicine is always being tested."] }']
r = room("q_teahouse", "Mountain Teahouse", 15, 10, "q_teahouse", style_ref="q_teahouse",
         desc=f"a wooden teahouse: plank floor, a mountain scroll painting with no writing, hanging plants, and the right side of the back wall open to a balcony view of green tea terraces. {Q}")
r.p("kettle_stove", 0, 2).p("tea_shelf", 2, 2).p("tea_table", 2, 4).p("tea_table", 7, 4).p("tea_table", 2, 7).p("tea_table", 11, 7).p("bamboo_pot", 14, 2)
r.npcs.append('{ id: "q_tea_grandma", x: 10, y: 5, sprite: "q_grandma", dir: "down", move: "still", talk: ["Sit, sit! The tea grows on the same misty slopes as our mushroom logs.", "My mother hauled logs to the cellars every spring. Back-breaking work, but the shiitake were worth it."] }')
r = room("q_cellar0", "Mycelium Cellars", 12, 8, "q_cellar", style_ref="q_cellar0",
         desc="the entrance cellar of an underground arena: cool gray stone floor, glowing white mycelium in the cracks, and in the middle of the back wall a large round wooden door barred with a thick beam and a bronze lock, between two carved mushroom pillars")
r.p("log_stack", 0, 3).p("log_stack", 10, 3).p("log_stack", 0, 6).p("log_stack", 10, 6)
r.objects += [f'{{ id: "cellar_door{i}", x: {x}, y: 1, sprite: null, script: "cellar_door" }}' for i, x in enumerate((5, 6))]

# ============================== TOWNS ==============================
T = {}
t = Town("johnston", "Johnston", 36, 24, style_ref="johnston"); T[t.id] = t
t.fill(0, 0, 35, 1, "T", "forest"); t.fill(0, 22, 35, 23, "T", "forest"); t.fill(0, 0, 1, 23, "T", "forest"); t.fill(34, 0, 35, 23, "T", "forest")
t.fill(4, 0, 5, 7, ",", "dirt"); t.fill(4, 6, 31, 6, ",", "dirt"); t.fill(30, 6, 31, 9, ",", "dirt"); t.fill(4, 7, 5, 9, ",", "dirt")
t.fill(2, 14, 33, 15, ",", "road"); t.fill(11, 9, 12, 21, ",", "road"); t.fill(24, 9, 25, 21, ",", "road"); t.fill(2, 21, 33, 21, ",", "road")
t.fill(4, 9, 5, 13, ",", "road"); t.fill(30, 9, 31, 13, ",", "road")
t.fill(13, 12, 22, 13, ",", "plaza"); t.fill(14, 16, 21, 20, ",", "plaza")
t.fill(6, 13, 6, 13, ",", "plaza"); t.fill(6, 20, 6, 20, ",", "plaza"); t.fill(29, 20, 29, 20, ",", "plaza"); t.fill(28, 13, 29, 13, ",", "plaza")
t.p("great_oak", 16, 3); t.objects += [f'{{ id: "oak{i}", x: {16 + i}, y: 4, sprite: null, script: "node", arg: "johnston" }}' for i in range(4)]
for x in (6, 10, 14, 18, 22, 26): t.p("stone_wall", x, 8)
for x in (2, 3, 32, 33): t.p("pine", x, 8)
t.p("maple", 8, 3).p("maple", 25, 3).p("pine", 3, 3).p("pine", 32, 4).p("maple", 12, 2).p("park_bench", 22, 4).p("park_bench", 9, 4).p("maple", 28, 2)
t.p("b_biolab", 13, 9, door="lab", ddx=-1).p("b_store", 4, 10, door="shop").p("b_station", 26, 10, door="station")
t.p("b_home", 4, 17, door="home").p("b_rival", 27, 17, door="fern")
t.p("lamp_post", 13, 13).p("lamp_post", 22, 13).p("lamp_post", 10, 16).p("lamp_post", 26, 16)
t.p("maple", 17, 18).p("flower_bed", 15, 17).p("flower_bed", 19, 17).p("maple", 9, 18).p("maple", 22, 18)
t.p("mailbox", 7, 20).p("fence_white", 8, 20).p("fence_white", 3, 20).p("fence_white", 26, 20).p("mailbox", 30, 20).p("fence_white", 31, 20)
t.npcs += ['{ id: "kid1", x: 14, y: 6, sprite: "j_kid", dir: "down", move: "wander", talk: ["Mushrooms are only the fruit! The real fungus is a web of threads underground."] }',
           '{ id: "old1", x: 20, y: 15, sprite: "j_oldman", dir: "left", move: "still", talk: ["After a good rain, Memorial Park is full of mushrooms.", "Follow the trail out the top-left corner of town. That\'s where they hide."] }',
           '{ id: "jog1", x: 27, y: 6, sprite: "j_jogger", dir: "left", move: "wander", talk: ["See that giant oak? Folks say its roots glow at night.", "Professor Almond says the whole forest is wired together underground."] }']
t.warps += ['{ x: 4, y: 0, to: "trail1", tx: 11, ty: 34, face: "up" }', '{ x: 5, y: 0, to: "trail1", tx: 12, ty: 34, face: "up" }']
t.extra = {"heal": ("home", 6, 5), "signs": '[{ x: 3, y: 5, text: "MEMORIAL PARK\\nForage trail ahead. Watch the leaf litter!" }]',
           "triggers": '[4, 5].map((x) => ({ x, y: 2, if: "!heard_prof", script: "need_starter" }))'}
t.links = {"lab": "lab", "shop": "j_shop", "station": "j_station", "home": "home", "fern": "fern_house"}

t = Town("qingyuan", "Qingyuan", 36, 24, style_ref="qingyuan"); T[t.id] = t
t.fill(0, 0, 35, 1, "T", "bamboo"); t.fill(0, 22, 35, 23, "T", "bamboo"); t.fill(0, 0, 1, 23, "T", "bamboo"); t.fill(34, 0, 35, 23, "T", "bamboo")
t.fill(2, 2, 3, 13, "T", "terrace"); t.fill(32, 12, 33, 21, "T", "terrace")
t.fill(7, 11, 8, 21, "~", "water"); t.fill(7, 17, 8, 17, "=", "bridge")  # matches the painted stream
t.fill(10, 4, 31, 5, ",", "stone"); t.fill(11, 4, 12, 13, ",", "stone"); t.fill(23, 4, 24, 13, ",", "stone"); t.fill(6, 6, 10, 6, ",", "stone"); t.fill(10, 6, 10, 6, ",", "stone")
t.fill(11, 11, 31, 13, ",", "plaza"); t.fill(6, 5, 10, 5, ",", "stone"); t.fill(25, 11, 31, 11, ",", "plaza")
t.fill(6, 11, 10, 11, ",", "stone"); t.fill(10, 11, 10, 19, ",", "stone"); t.fill(3, 17, 6, 17, ",", "stone"); t.fill(9, 17, 10, 17, ",", "stone")
t.fill(11, 14, 31, 14, ",", "stone"); t.fill(10, 19, 31, 19, ",", "stone"); t.fill(29, 14, 29, 19, ",", "stone"); t.fill(14, 15, 14, 19, ",", "stone"); t.fill(20, 15, 20, 19, ",", "stone")
t.fill(29, 4, 30, 4, ",", "stone"); t.fill(28, 11, 29, 11, ",", "stone"); t.fill(27, 18, 28, 18, ",", "stone")
t.fill(32, 2, 33, 3, "T", "bamboo")   # sealed-off corner behind the camphor
t.p("node_tree", 16, 2); t.objects += [f'{{ id: "qnode{i}", x: {16 + i}, y: 3, sprite: null, script: "node", arg: "qingyuan" }}' for i in range(4)]
t.p("b_museum", 13, 8, door="museum").p("b_pharmacy", 4, 8, door="pharmacy").p("b_renewal", 4, 2, door="renewal").p("cellar_cave", 28, 2, door="cellar")
t.p("b_qstation", 26, 8, door="station").p("b_market", 25, 15, door="market").p("b_qhouse", 12, 15, door="home").p("b_qhouse", 18, 15, door="home2").p("b_teahouse", 2, 14, door="teahouse")
t.p("a_frame_logs", 10, 2).p("a_frame_logs", 12, 2).p("a_frame_logs", 21, 2).p("a_frame_logs", 23, 2).p("a_frame_logs", 25, 2)
t.p("stone_lantern", 15, 4).p("stone_lantern", 20, 4).p("bonsai_pot", 14, 11).p("bonsai_pot", 21, 11)
t.p("cherry_tree", 2, 20).p("camphor", 32, 4).p("camphor", 12, 20).p("camphor", 22, 20).p("cherry_tree", 32, 9)
# put the museum steps in front of its doors and the plaza in front of the station
t.npcs += ['{ id: "q_logfarmer", x: 11, y: 3, sprite: "apprentice_log", dir: "down", move: "still", talk: ["These oak logs are stacked in an A-frame so air flows through them.", "In the 1200s, Wu Sangong learned to cut slits in fallen logs so shiitake would grow. That\'s how cultivation began, right here in Qingyuan!"] }',
           '{ id: "q_student", x: 18, y: 12, sprite: "q_student", dir: "left", move: "wander", talk: ["The museum up the steps tells the whole shiitake story.", "The UN named our forest-mushroom farming a Globally Important Agricultural Heritage System!"] }',
           '{ id: "q_elder_t", x: 25, y: 13, sprite: "q_elder", dir: "left", move: "still", talk: ["That glowing cave on the hill is the Mycelium Cellars.", "Lan Ying keeps it sealed. She says challengers must understand their team first."] }']
t.extra = {"heal": ("q_station", 7, 5)}
t.links = {"museum": "q_museum", "pharmacy": "q_pharmacy", "renewal": "q_renewal", "cellar": "q_cellar0", "station": "q_station", "market": "q_market", "home": "q_home", "home2": "q_home2", "teahouse": "q_teahouse"}

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "towns2.py")).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "routes.py")).read())

# ============================== back-wall height ==============================
# The painted shells came back with taller back walls than the guides asked for. Rather than squash the art, rooms whose
# wall is ~3 or ~4 rows tall get that many wall rows: the room grows by the extra rows and everything in it moves down.
# WALL_PX = where the painted wall ends in the 1536x1024 source image (measured), used by tools/import_layout_art.py.
WALL = {"s_station": 4, "s_market": 3, "s_spore": 3, "s_tissue": 3, "s_lagoon": 3, "s_house": 3, "b_station": 4, "b_donut": 4, "b_hospital": 4, "b_genetitech": 5, "b_harbor": 4, "b_house": 4, "b_arena": 3, "a_longhouse": 5, "a_healer": 4, "a_copper": 4, "a_tent": 4, "a_arena": 3, "m_dome": 5, "m_lab": 5, "m_core": 4, "j_lab": 3, "j_station": 4, "q_station": 4, "q_market": 4, "q_renewal": 4, "q_teahouse": 4, "q_house": 3, "q_museum": 3, "q_pharmacy": 3, "q_cellar": 3}
WALL_PX = {"s_station": 390, "s_market": 288, "s_spore": 300, "s_tissue": 333, "s_lagoon": 312, "s_house": 347, "s_arena": 150, "b_station": 400, "b_donut": 432, "b_hospital": 387, "b_genetitech": 395, "b_harbor": 387, "b_house": 445, "b_arena": 270, "a_longhouse": 453, "a_healer": 440, "a_copper": 448, "a_tent": 440, "a_arena": 253, "m_dome": 400, "m_lab": 448, "m_core": 427, "q_arena": 185, "j_house": 252, "j_bedroom": 280, "j_house2": 268, "j_store": 290, "j_lab": 292, "j_station": 375, "q_station": 392, "q_market": 388,
           "q_renewal": 448, "q_teahouse": 410, "q_house": 396, "q_museum": 292, "q_pharmacy": 408, "q_cellar": 444}
import re as _re
def _shift_txt(t, dy): return _re.sub(r'(?<![a-z])("?)y\1: (\d+)', lambda m: f"{m.group(1)}y{m.group(1)}: {int(m.group(2)) + dy}", t)
SHIFTED = {}
for m in R.values():
    dy = WALL.get(m.shell, 2) - 2
    if not dy: continue
    m.wall += dy; m.h += dy; SHIFTED[m.id] = dy
    m.props = [(k, x, y + dy) for k, x, y in m.props]; m.mats = [(x, y + dy) for x, y in m.mats]; m.stairs = [(x, y + dy) for x, y in m.stairs]
    m.npcs = [_shift_txt(t, dy) for t in m.npcs]; m.objects = [_shift_txt(t, dy) for t in m.objects]
    if m.heal: m.heal = (m.heal[0], m.heal[1] + dy)
for t in T.values():
    hm, hx, hy = t.extra["heal"]; t.extra["heal"] = (hm, hx, hy + SHIFTED.get(hm, 0))

# ============================== arena back walls ==============================
# The painted arena shells have tall back walls (grow bags, station tiles, ice, cellar shelves). Make those rows solid and
# stand each leader on the floor just in front of them, not up on the painting. (wall rows, leader y) in final coordinates.
ARENA_FIX = {"s_arena": (4, 5), "b_arena": (6, 7), "a_arena": (6, 7), "q_arena": (5, 6)}
for rid, (wall, ly) in ARENA_FIX.items():
    m = R[rid]; m.wall = wall
    m.npcs = [_re.sub(r'"y": \d+', f'"y": {ly}', t, count=1) if '_leader"' in t else t for t in m.npcs]
# Glacier Ice Tunnels: once Chief Arak falls, an ice door opens behind him onto the ember-keeper's temple.
m = R["a_arena"]
m.objects = [o for o in m.objects if "tinder_legend" not in o]
m.npcs = [t.replace('"trainer"', '"hideIf": "beat_arak", "trainer"', 1) if 'aa_leader"' in t else t for t in m.npcs]
m.npcs.append(NPC("aa_leader_post", 5, 7, "chief_hunter", "right", show="beat_arak",
                  talk=["CHIEF ARAK: The ice door is open. The ember-keeper waits in the temple beyond.",
                        "My people have carried its fire across these mountains for a thousand winters."]))
m.objects.append('{ id: "ice_door", x: 7, y: 6, sprite: "ui/ice_door", script: null, pass: true, showIf: "beat_arak" }')
m.warps.append('{ x: 7, y: 6, to: "a_temple", tx: 6, ty: 8, face: "up", if: "beat_arak" }')
tp = room("a_temple", "Ember Temple", 12, 10, "a_temple", music="station", style_ref="a_arena",
          desc="a small ice temple cut from the glacier, with a lone birch tree growing from a ring of stones")
tp.wall = 6; tp.mats = [(6, 9)]
tp.p("ice_pillar", 2, 6).p("ice_pillar", 9, 6)   # the birch and its glowing bracket are painted into the temple art
tp.objects.append(OBJ("tinder_legend", 6, 6, "tinder_legend", hide="tinder_done"))
tp.objects.append(OBJ("birch_trunk", 6, 6, "birch_note"))
tp.warps.append('{ x: 6, y: 9, to: "a_arena", tx: 7, ty: 7, face: "down" }')

# ============================== link doors <-> rooms ==============================
for t in T.values():
    for name, room_id in t.links.items():
        cells = t.doors[name]; rm = R[room_id]; mats = rm.mats
        out = cells[0][0], cells[0][1] + 1
        g = getattr(t, "gates", {}).get(name)
        for i, (x, y) in enumerate(cells):
            mx, my = mats[min(i, len(mats) - 1)]
            t.warps.append(f'{{ x: {x}, y: {y}, to: "{room_id}", tx: {mx}, ty: {my}, face: "up"' + (f', if: "{g[0]}"' if g else "") + ' }')
            if g: t.trig = getattr(t, "trig", []) + [f'{{ x: {x}, y: {y}, if: "!{g[0]}", script: "{g[1]}" }}']
        for (mx, my) in mats:
            rm.warps.append(f'{{ x: {mx}, y: {my}, to: "{t.id}", tx: {out[0]}, ty: {out[1]}, face: "down" }}')
            if getattr(rm, "lab_trigger", None): rm.trig = getattr(rm, "trig", []) + [f'{{ x: {mx}, y: {my - 1}, if: "!heard_prof", script: "{rm.lab_trigger}" }}']

# ============================== checks ==============================
def solid_cells(m):
    rows = m.rows(); S = set()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in "XT~": S.add((x, y))
    for k, x, y in m.props:
        d = P[k]
        for yy in range(y, y + d["d"]):
            for xx in range(x, x + d["w"]):
                if (xx, yy) in S and not (rows[yy][xx] in "XT" and isinstance(m, Room)): print(f"  {m.id}: {k} at {x},{y} overlaps solid {xx},{yy}")
                S.add((xx, yy))
    return S
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wild.py")).read())
problems = 0
for m in list(R.values()) + list(T.values()):
    S = solid_cells(m); rows = m.rows(); W, H = len(rows[0]), len(rows)
    doors = set(c for cells in getattr(m, "doors", {}).values() for c in cells)
    for c in doors: S.discard(c)
    import re
    spots = []
    for txt in m.npcs:
        x, y = int(re.search(r'(?<![a-z])"?x"?: (\d+)', txt).group(1)), int(re.search(r'(?<![a-z])"?y"?: (\d+)', txt).group(1))
        if (x, y) in S: print(f"  {m.id}: npc on solid {x},{y}"); problems += 1
        spots.append((x, y))
    start = (m.mats[0] if isinstance(m, Room) and m.mats else (m.stairs[0] if isinstance(m, Room) else next(iter(doors)) if doors else (4, 1)))
    seen = {start}; q = deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if 0 <= n[0] < W and 0 <= n[1] < H and n not in seen and n not in S: seen.add(n); q.append(n)
    need = list(doors) + (list(m.mats) + list(m.stairs) if isinstance(m, Room) else []) + spots
    for c in need:
        if c not in seen: print(f"  {m.id}: unreachable {c}"); problems += 1
print("problems:", problems)

# ============================== outputs ==============================
def js_rows(rows): return "    rows: [\n" + "".join(f'      {json.dumps(r)},\n' for r in rows) + "    ],\n"
def js_props(props, hides={}): return "    props: [" + ", ".join(f'{{ k: "{k}", x: {x}, y: {y}' + (f', hideIf: "{hides[(k, x, y)]}"' if (k, x, y) in hides else "") + ' }' for k, x, y in props) + "],\n"
out = ["// GENERATED by tools/layouts/layouts.py: rebuilt maps with separately drawn furniture, buildings and trees.",
       "MR.PROPS = " + json.dumps({k: {kk: v[kk] for kk in ("w", "d", "ht", "color", "counter")} for k, v in P.items()}) + ";"]
for m in R.values():
    s = f'MR.MAPS.{m.id} = {{\n    id: "{m.id}", name: "{m.name}", music: "{m.music}", outdoor: false, bg: "shells/{m.shell}",' + (f' heal: {{ map: "{m.id}", x: {m.heal[0]}, y: {m.heal[1]} }},' if m.heal else "") + "\n"
    if getattr(m, "route", False): s += f'    route: true, tuft: "{m.tuft}",' + (f' tuftBed: "{m.tuft_bed}",' if getattr(m, "tuft_bed", None) else "") + (f' dark: {m.dark},' if getattr(m, "dark", 0) else "") + f'\n    enc: {m.enc},\n'
    s += js_rows(m.rows()) + js_props(m.props) + "    warps: [" + ", ".join(m.warps) + "],\n"
    s += "    npcs: [\n" + "".join(f"      {n},\n" for n in m.npcs) + "    ],\n    objects: [" + ", ".join(m.objects) + "], signs: [], triggers: [" + ", ".join(getattr(m, "trig", [])) + "],\n};"
    out.append(s)
for t in T.values():
    hm, hx, hy = t.extra["heal"]
    s = f'MR.MAPS.{t.id} = {{\n    id: "{t.id}", name: "{t.name}", music: "{t.music}", outdoor: true, bg: "ground/{t.id}", heal: {{ map: "{hm}", x: {hx}, y: {hy} }},\n'
    if getattr(t, "route", False): s += f'    route: true, tuft: "{t.tuft}",' + (f' tuftBed: "{t.tuft_bed}",' if getattr(t, "tuft_bed", None) else "") + (f' dark: {t.dark},' if getattr(t, "dark", 0) else "") + f'\n    enc: {t.enc},\n'
    s += js_rows(t.rows()) + js_props(t.props, t.hides) + "    warps: [" + ", ".join(t.warps) + "],\n"
    s += "    npcs: [\n" + "".join(f"      {n},\n" for n in t.npcs) + "    ],\n    objects: [" + ", ".join(t.objects) + "],\n"
    trig = t.extra.get("triggers", "[]")
    if getattr(t, "trig", None): trig = "[" + ", ".join(t.trig) + "].concat(" + trig + ")"
    s += f'    signs: {t.extra.get("signs", "[]")}, triggers: {trig},\n}};'
    out.append(s)
open(os.path.join(ROOT, "src", "17_data_layouts.js"), "w").write("\n".join(out) + "\n")

# guides (for ChatGPT) and previews (for me)
GC = {"wall": (196, 160, 120), "floorA": (222, 196, 150), "floorB": (210, 182, 136), "mat": (230, 120, 40), "stairs": (140, 140, 150),
      "forest": (30, 80, 40), "bamboo": (60, 120, 50), "terrace": (110, 150, 70), "grass": (110, 180, 80), "dirt": (196, 160, 100), "road": (150, 150, 150),
      "plaza": (200, 200, 190), "stone": (170, 170, 160), "water": (60, 140, 200), "bridge": (150, 100, 60)}
GC.update(KIND_COLORS)
os.makedirs(os.path.join(ROOT, "docs", "guides"), exist_ok=True)
def guide(m, T32=32):
    rows = m.rows(); W, H = len(rows[0]), len(rows); im = Image.new("RGB", (W * T32, H * T32)); d = ImageDraw.Draw(im)
    for y in range(H):
        for x in range(W):
            if isinstance(m, Room):
                c = GC["wall"] if y < m.wall else GC["floorA" if (x + y) % 2 else "floorB"]
                if (x, y) in m.mats: c = GC["mat"]
                if (x, y) in m.stairs: c = GC["stairs"]
            else:
                c = GC[m.kind[y][x]]
            d.rectangle([x * T32, y * T32, x * T32 + T32 - 1, y * T32 + T32 - 1], fill=c)
    if isinstance(m, Room):
        for (x, y) in m.stairs:
            for i in range(4): d.line([(x * T32, y * T32 + i * 8), (x * T32 + T32, y * T32 + i * 8)], fill=(90, 90, 100), width=2)
    return im
def preview(m, out):
    im = guide(m).convert("RGBA"); d = ImageDraw.Draw(im, "RGBA")
    items = sorted(m.props, key=lambda p: p[2] + P[p[0]]["d"])
    for k, x, y in items:
        p = P[k]; top = (y - p["ht"]) * 32; bot = (y + p["d"]) * 32; c = tuple(int(p["color"][i:i + 2], 16) for i in (1, 3, 5))
        d.rectangle([x * 32 + 1, top, (x + p["w"]) * 32 - 2, bot - 1], fill=c + (230,), outline=(0, 0, 0, 255), width=2)
        d.rectangle([x * 32 + 1, y * 32, (x + p["w"]) * 32 - 2, bot - 1], outline=(255, 0, 0, 255), width=2)
        d.text((x * 32 + 4, top + 3), k[:12], fill=(0, 0, 0))
    for txt in m.npcs:
        import re; x, y = int(re.search(r'(?<![a-z])"?x"?: (\d+)', txt).group(1)), int(re.search(r'(?<![a-z])"?y"?: (\d+)', txt).group(1))
        d.ellipse([x * 32 + 6, y * 32 + 2, x * 32 + 26, y * 32 + 30], fill=(255, 255, 255, 230), outline=(0, 0, 255))
    for cells in getattr(m, "doors", {}).values():
        for x, y in cells: d.rectangle([x * 32 + 4, y * 32 + 4, x * 32 + 27, y * 32 + 27], outline=(0, 120, 255), width=3)
    im.save(out)
for m in list(R.values()) + list(T.values()):
    if isinstance(m, Room) and m.id == "q_home2": continue
    name = m.shell if isinstance(m, Room) else m.id
    guide(m).save(os.path.join(ROOT, "docs", "guides", f"{name}.png")); preview(m, f"/tmp/prev_{m.id}.png")
json.dump({"rooms": {k: dict(shell=v.shell, w=v.w, h=v.h, wall=v.wall, wall_px=WALL_PX.get(v.shell), ref=v.style_ref, desc=v.desc, props=sorted(set(p[0] for p in v.props))) for k, v in R.items()},
           "towns": {k: dict(w=v.w, h=v.h, kinds=sorted(set(c for row in v.kind for c in row)), ref=v.style_ref, props=sorted(set(p[0] for p in v.props))) for k, v in T.items()}}, open("/tmp/layout_meta.json", "w"), indent=1)
print("maps:", len(R) + len(T))
