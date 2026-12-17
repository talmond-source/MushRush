"""Write the painted-art maps (towns + rooms) into src/15_data_maps.js from the hand-authored grids."""
import json, re
R = json.load(open("/tmp/rooms_grids.json")); T = json.load(open("/tmp/towns_grids.json"))
LEG = {"X": "X", "_": "_", "C": "C", "E": "E"}
def rows(g): return "    rows: [\n" + "".join(f'      "{r}",\n' for r in g) + "    ],\n"
def mats(g): return [(x, y) for y, r in enumerate(g) for x, c in enumerate(r) if c == "E"]
def js(v): return json.dumps(v).replace('"x":', 'x: ').replace('"y":', 'y: ')
M = {}
def room(id, name, bg, town, land, music="town", npcs=(), objects=(), heal=None, extra_warps=()):
    g = R[bg]; ws = [f'{{ x: {x}, y: {y}, to: "{town}", tx: {land[0]}, ty: {land[1]}, face: "down" }}' for (x, y) in mats(g)] + list(extra_warps)
    s = f'  {id}: {{\n    name: "{name}", music: "{music}", outdoor: false, bg: "rooms/{bg}",' + (f' heal: {{ map: "{id}", x: {heal[0]}, y: {heal[1]} }},' if heal else "") + "\n" + rows(g)
    s += "    warps: [\n      " + ",\n      ".join(ws) + ",\n    ],\n"
    if npcs: s += "    npcs: [\n" + "".join(f"      {n},\n" for n in npcs) + "    ],\n"
    if objects: s += "    objects: [\n" + "".join(f"      {o},\n" for o in objects) + "    ],\n"
    M[id] = s + "  },\n"

def town(id, name, bg, doors, heal, extra=""):
    g = T[bg]; ws = []
    for (dx, dy), (to, mat) in doors: ws.append(f'{{ x: {dx}, y: {dy}, to: "{to}", tx: {mat[0]}, ty: {mat[1]}, face: "up" }}')
    s = f'  {id}: {{\n    name: "{name}", music: "town", outdoor: true, bg: "towns/{bg}", heal: {{ map: "{heal[0]}", x: {heal[1]}, y: {heal[2]} }},\n' + rows(g)
    s += "    warps: [\n      " + ",\n      ".join(ws) + ",\n" + extra
    M[id] = s + "  },\n"

def mid(g):  # arrival mat: middle E tile of a room
    m = mats(R[g]); return m[len(m) // 2]

# ---------------- Johnston rooms ----------------
room("home", "Home", "j_home1", "johnston", (12, 36),
     npcs=['{ id: "mom", x: 7, y: 6, sprite: "j_mom", dir: "down", move: "still", script: "mom" }'],
     extra_warps=['{ x: 15, y: 4, to: "home2", tx: 13, ty: 5, face: "down" }', '{ x: 16, y: 4, to: "home2", tx: 13, ty: 5, face: "down" }'])
M["home"] = M["home"]  # mats lead outside; stairs lead up
room("home2", "Your Room", "j_home2", "home", (15, 5), extra_warps=['{ x: 13, y: 4, to: "home", tx: 15, ty: 5, face: "down" }'])
M["home2"] = M["home2"].replace("    warps: [\n      ,\n", "    warps: [\n")
room("fern_house", "Fern's House", "j_rival", "johnston", (63, 36),
     npcs=['{ id: "fern_dad", x: 11, y: 10, sprite: "j_jogger", dir: "left", move: "still", talk: ["Fern left early to see Professor Almond.", "That kid has been reading field guides since before breakfast."] }'])
room("lab", "Rhode Island BioLab", "j_lab", "johnston", (36, 26),
     objects=[f'{{ id: "basket{i}", x: {x}, y: 6, sprite: null, script: "starter", arg: {i}, hideIf: "got_starter" }}' for i, x in enumerate((7, 9, 11))],
     npcs=['{ id: "prof", x: 13, y: 7, sprite: "prof", dir: "left", move: "still", script: "prof" }',
           '{ id: "fern_lab", x: 5, y: 8, sprite: "rival", dir: "right", move: "still", script: "fern_lab", hideIf: "fern_lab_done" }',
           '{ id: "aide", x: 2, y: 10, sprite: "mycomaniac_f", dir: "right", move: "still", talk: ["We sort every specimen by its life stage: button, young, mature.", "Same species, same DNA. It just grows up!"] }'])
room("j_station", "Johnston Ranger Station", "j_station", "johnston", (66, 25), music="station", heal=(9, 8),
     npcs=['{ id: "ranger", x: 9, y: 5, sprite: "ranger_johnston", dir: "down", move: "still", script: "heal" }',
           '{ id: "js_old", x: 14, y: 9, sprite: "j_oldman", dir: "left", move: "still", talk: ["That computer stores extra specimens.", "You can carry six mushrooms. The rest go into storage."] }'],
     objects=['{ id: "j_pc", x: 15, y: 5, sprite: null, script: "pc" }'])
room("j_shop", "Johnston General Store", "j_store", "johnston", (13, 25), music="station",
     npcs=['{ id: "j_clerk", x: 4, y: 4, sprite: "storekeeper", dir: "down", move: "still", script: "shop", arg: ["paper_bag", "trail_mix", "antidote", "mister", "wake_bell"] }',
           '{ id: "j_kid", x: 12, y: 10, sprite: "j_kid", dir: "left", move: "still", talk: ["I\'m saving up for a wax bag.", "Paper bags are fine, but wax bags keep mushrooms fresher!"] }'])
# ---------------- Qingyuan rooms ----------------
room("q_station", "Qingyuan Ranger Station", "q_station", "qingyuan", (59, 22), music="station", heal=(9, 8),
     npcs=['{ id: "q_ranger", x: 9, y: 5, sprite: "ranger_qingyuan", dir: "down", move: "still", script: "heal" }',
           '{ id: "q_st_grandma", x: 13, y: 9, sprite: "q_grandma", dir: "left", move: "still", talk: ["My grandson says these cabinets keep mushrooms comfy in a cool mist.", "Just like the cellars where we rest the shiitake logs!"] }'],
     objects=['{ id: "q_pc", x: 14, y: 5, sprite: null, script: "pc" }'])
room("q_market", "Morning Market", "q_market", "qingyuan", (41, 33),
     npcs=['{ id: "q_vendor", x: 9, y: 4, sprite: "q_farmer", dir: "down", move: "still", script: "shop", arg: ["paper_bag", "wax_bag", "trail_mix", "antidote", "mister", "wake_bell"] }'])
room("q_renewal", "Forest Renewal Station", "q_renewal", "qingyuan", (11, 17),
     npcs=['{ id: "q_composter", x: 9, y: 6, sprite: "q_farmer", dir: "left", move: "still", talk: ["After a few years, a shiitake log is used up. We call it spent substrate.", "We compost the old logs and sawdust blocks. Fungi already broke down the tough wood, so it turns into rich soil fast.", "That soil rebuilds the eroded terraces on the hillside. Nothing goes to waste!"] }'])
room("q_museum", "Shiitake Cultivation Museum", "q_museum", "qingyuan", (39, 22),
     npcs=['{ id: "q_curator", x: 13, y: 8, sprite: "q_elder", dir: "left", move: "still", talk: ["Welcome! This hall tells the story of xianggu, the fragrant mushroom you call shiitake.", "Over 800 years ago, Wu Sangong noticed shiitake sprouting from cuts in fallen logs. He began chopping slits on purpose, and cultivation was born.", "Later, growers moved to sawdust blocks in plastic bags. That\'s how most shiitake is grown today."] }'])
room("q_pharmacy", "Herbal Pharmacy", "q_pharmacy", "qingyuan", (17, 27),
     npcs=['{ id: "lan_ying", x: 7, y: 6, sprite: "lan_ying", dir: "down", move: "still", script: "lan_ying" }',
           '{ id: "q_pharm_app", x: 13, y: 10, sprite: "apprentice_pharm", dir: "left", move: "still", talk: ["Those drawers hold hundreds of ingredients. Lingzhi, fu ling and shiitake are some of the fungi among them.", "Scientists are still studying which traditional uses hold up in clinical trials. Medicine is always being tested."] }'])
room("q_teahouse", "Mountain Teahouse", "q_teahouse", "qingyuan", (23, 37),
     npcs=['{ id: "q_tea_grandma", x: 12, y: 7, sprite: "q_grandma", dir: "down", move: "still", talk: ["Sit, sit! The tea grows on the same misty slopes as our mushroom logs.", "My mother hauled logs to the cellars every spring. Back-breaking work, but the shiitake were worth it."] }'])
room("q_home", "House", "q_home", "qingyuan", (66, 29),
     npcs=['{ id: "q_home_kid", x: 12, y: 8, sprite: "q_student", dir: "down", move: "still", talk: ["We dry shiitake on those racks. Sunlight makes them richer in vitamin D!"] }'])
room("q_home2", "House", "q_home", "qingyuan", (55, 38),
     npcs=['{ id: "q_home2_elder", x: 3, y: 10, sprite: "q_elder", dir: "right", move: "still", talk: ["When I was young, we walked the logs up from the valley on our backs.", "Now the young folks use sawdust blocks. Same mushroom, new tricks."] }'])
room("q_cellar0", "Mycelium Cellars", "q_cellar0", "qingyuan", (69, 13),
     objects=[f'{{ id: "cellar_door{i}", x: {x}, y: 5, sprite: null, script: "cellar_door" }}' for i, x in enumerate((8, 9, 10))])

# ---------------- towns ----------------
jd = T["johnston_doors"]
jdoors = [((x, y), ("home", mid("j_home1"))) for x, y in jd["home"]] + [((x, y), ("fern_house", mid("j_rival"))) for x, y in jd["fern"]] + \
         [((x, y), ("lab", mid("j_lab"))) for x, y in jd["lab"]] + [((x, y), ("j_station", mid("j_station"))) for x, y in jd["station"]] + \
         [((x, y), ("j_shop", mid("j_store"))) for x, y in jd["shop"]]
jextra = '''      { x: 10, y: 0, to: "trail1", tx: 12, ty: 21, face: "up" }, { x: 11, y: 0, to: "trail1", tx: 12, ty: 21, face: "up" }, { x: 12, y: 0, to: "trail1", tx: 13, ty: 21, face: "up" },
    ],
    signs: [{ x: 9, y: 3, text: "MEMORIAL PARK\\nForage trail. Watch the leaf litter!" }],
    triggers: [10, 11, 12].map((x) => ({ x, y: 3, if: "!got_starter", script: "need_starter" })),
    objects: [36, 37, 38, 39, 40].map((x, i) => ({ id: "oak" + i, x, y: 8, sprite: null, script: "node", arg: "johnston" })),
    npcs: [
      { id: "kid1", x: 14, y: 12, sprite: "j_kid", dir: "down", move: "wander", talk: ["Mushrooms are only the fruit! The real fungus is a web of threads underground."] },
      { id: "old1", x: 30, y: 29, sprite: "j_oldman", dir: "left", move: "still", talk: ["After a good rain, Memorial Park is full of mushrooms.", "Follow the west trail into the woods. That's where they hide."] },
      { id: "jog1", x: 62, y: 6, sprite: "j_jogger", dir: "left", move: "wander", talk: ["See that giant oak? Folks say its roots glow at night.", "Professor Almond says the whole forest is wired together underground."] },
    ],
'''
town("johnston", "Johnston", "johnston", jdoors, ("home", 8, 9), jextra)
qd = T["qingyuan_doors"]; qmap = {"renewal": "q_renewal", "museum": "q_museum", "market": "q_market", "pharmacy": "q_pharmacy", "teahouse": "q_teahouse", "station": "q_station", "cellar": "q_cellar0", "home": "q_home", "home2": "q_home2"}
qbg = {"q_home2": "q_home"}
qdoors = [((x, y), (qmap[k], mid(qbg.get(qmap[k], qmap[k])))) for k, v in qd.items() for x, y in v]
qextra = '''    ],
    objects: [33, 34, 35, 36, 37].map((x, i) => ({ id: "qnode" + i, x, y: 7, sprite: null, script: "node", arg: "qingyuan" })),
    npcs: [
      { id: "q_logfarmer", x: 28, y: 11, sprite: "apprentice_log", dir: "down", move: "still", talk: ["These oak logs are stacked in an A-frame so air flows through them.", "In the 1200s, Wu Sangong learned to cut slits in fallen logs so shiitake would grow. That's how cultivation began, right here in Qingyuan!"] },
      { id: "q_student", x: 40, y: 27, sprite: "q_student", dir: "left", move: "wander", talk: ["The museum up the steps tells the whole shiitake story.", "The UN named our forest-mushroom farming a Globally Important Agricultural Heritage System!"] },
      { id: "q_elder_t", x: 45, y: 34, sprite: "q_elder", dir: "left", move: "still", talk: ["That glowing cave on the hill is the Mycelium Cellars.", "Lan Ying keeps it sealed. She says challengers must understand their team first."] },
    ],
'''
town("qingyuan", "Qingyuan", "qingyuan", qdoors, ("q_station", 9, 8), qextra)

src = open("src/15_data_maps.js").read()
for id, body in M.items():
    m = re.search(r"\n  %s: \{\n" % id, src)
    if m:
        i = m.start() + 1; j = src.index("\n  },\n", i) + len("\n  },\n"); src = src[:i] + body + src[j:]
    else:
        k = src.index("\n};\nfor (const [id, m]"); src = src[:k] + "\n" + body.rstrip("\n") + src[k:]
src = re.sub(r'to: "johnston", tx: \d+, ty: 1, face: "down" \}, \{ x: 13, y: 23, to: "johnston", tx: \d+, ty: 1', 'to: "johnston", tx: 11, ty: 1, face: "down" }, { x: 13, y: 23, to: "johnston", tx: 12, ty: 1', src)
open("src/15_data_maps.js", "w").write(src)
print("wrote", len(M), "maps")
