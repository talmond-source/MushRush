// Easter Island (Rapa Nui) and the Battle Tower (Tom, Dec 30-31): open once the Memorial Park finale is won.
// Art: Tom's ChatGPT pictures 233-277 (MushRush-easter-island-tower-art-prompts-Dec31.docx), cut by tools/import_expansion.py.
// The village and the crater follow the layout guides drawn for those prompts tile for tile. The moai on the ahu are scenery
// only: they stand where they belong, facing inland, and nobody climbs them or battles near them.
// Tower rules: 23_tower.js. Scripts: 59h_tower.js.

// ---------------- pieces ----------------
(() => {
  const P = (w, d, ht, color, more) => Object.assign({ w, d, ht, color }, more);
  const C = { counter: true };
  Object.assign(MR.PROPS, {
    b_rnstation: P(6, 3, 3.2, "#7a7a78"), b_rnstore: P(6, 3, 3, "#3ab0a8"), b_rnhouse: P(5, 3, 3, "#f0ece0"), b_twtower: P(7, 5, 8, "#4a4a4c"),
    rn_toromiro: P(4, 2, 4, "#8a9a5a"), rn_ahu: P(9, 2, 4.4, "#8a7a68"), rn_boat: P(3, 1, 1.4, "#3a6ab8"), rn_horse: P(2, 1, 1.6, "#9a5a32"),
    coco_palm: P(2, 1, 3.4, "#5a9a3a"), banana_plant: P(1, 1, 1.6, "#6ab04a"), hibiscus: P(1, 1, 1, "#d83a3a"), rn_grass_tuft: P(1, 1, 0.6, "#b8b060"),
    rn_flower_tuft: P(1, 1, 0.6, "#c8c040"), lava_wall: P(2, 1, 0.8, "#3a3a3a"), rn_lamp: P(1, 1, 2, "#7a5a3a"), rn_bench: P(2, 1, 0.8, "#9a6a3c"), eucalyptus: P(2, 1, 3.6, "#9aa08a"),
    rn_heal_counter: P(3, 1, 1.2, "#b08050", C), rapamycin_case: P(2, 1, 1.2, "#c8a070"), rn_painting: P(2, 1, 1, "#e0c890"), rn_counter: P(3, 1, 1.1, "#b08050", C),
    rn_shelf: P(3, 1, 1.8, "#9a6a3c"), rn_fishing: P(2, 1, 1.4, "#3a6ab8"), rn_table: P(3, 1, 1, "#9a6a3c"), rn_ukulele: P(1, 1, 1.2, "#b07a3a"), rn_sofa: P(3, 1, 1, "#f0e8d8"),
    tw_desk: P(4, 1, 1.2, "#4a4a4c", C), tw_prize_counter: P(4, 1, 1.8, "#4a4a4c", C), tw_lift: P(2, 1, 2.6, "#a8a8b0"), tw_lift_open: P(2, 1, 2.6, "#e8c890"),
    tw_trophies: P(2, 1, 2, "#c8c8c8"), tw_screen: P(3, 1, 1.6, "#2a3a2a"), tw_fern: P(1, 1, 1.6, "#4a8a3a"), tw_bench: P(3, 1, 0.7, "#d8b890"),
    tw_circle: P(2, 1, 0.1, "#7ed957", { pass: true }), tw_banner: P(1, 1, 2.2, "#2a2a2a"),
  });
  // stand-in looks for anyone whose ChatGPT art hasn't been cut yet (art/chars/<key>.png replaces these)
  if (MR.ArtWorld && MR.ArtWorld.PAL) Object.assign(MR.ArtWorld.PAL, {
    tw_master: { skin: "#c8946a", hair: "#d8d8d8", shirt: "#3a3a3c", pants: "#3a3a3c", coat: true },
    tw_receptionist: { skin: "#b07a52", hair: "#1a1410", shirt: "#3a3a3c", pants: "#3a3a3c", long: true },
    tw_clerk: { skin: "#8a5a3a", hair: "#2a1a10", shirt: "#3a3a3c", pants: "#2a6a3a", glasses: true },
    rn_ranger: { skin: "#a06a42", hair: "#1a1410", shirt: "#b8a878", pants: "#5a6a3a", long: true },
    rn_fisher: { skin: "#9a6440", hair: "#2a1a10", shirt: "#3a6ab8", pants: "#7a6a5a" },
    rn_nurse: { skin: "#a06a42", hair: "#1a1410", shirt: "#9ad8a0", pants: "#9ad8a0", coat: true },
    tw_ace_m: { skin: "#7a4a2a", hair: "#1a1410", shirt: "#2a5a3a", pants: "#3a3a2a" },
    tw_ace_f: { skin: "#e0b088", hair: "#c87a2a", shirt: "#2a5a3a", pants: "#3a3a2a", long: true },
    tw_professor: { skin: "#e8c0a0", hair: "#c8c8c8", shirt: "#8a6a4a", pants: "#4a3a2a", glasses: true, long: true },
    tw_researcher: { skin: "#c8946a", hair: "#2a1a10", shirt: "#f4f4f4", pants: "#3a4a6a", coat: true },
    tw_chef: { skin: "#a06a42", hair: "#1a1410", shirt: "#f4f4f4", pants: "#1a1a1a", long: true },
    tw_caver: { skin: "#e0b088", hair: "#6a4a2a", shirt: "#c83a2a", pants: "#c83a2a" },
    tw_surfer: { skin: "#c8946a", hair: "#e8c870", shirt: "#3ab0a8", pants: "#3ab0a8", long: true },
    tw_captain: { skin: "#e8c0a0", hair: "#f0f0f0", shirt: "#2a3a6a", pants: "#2a3a6a" },
  });
})();

// ---------------- maps ----------------
(() => {
  const town = (o) => Object.assign({ outdoor: true, music: "town", warps: [], npcs: [], signs: [], triggers: [], objects: [], props: [], route: true }, o);
  const shellRows = (w, h, wall, doors) => Array.from({ length: h }, (_, y) => (y < wall ? "X".repeat(w) : y < h - 1 ? "_".repeat(w) : [...Array(w)].map((_, x) => (doors.includes(x) ? "E" : "_")).join("")));
  const room = (id, o) => {
    const rows = shellRows(o.w, o.h, o.wall, o.doors), exits = [];
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "E") exits.push([x, y]); }));
    const m = Object.assign({ id, outdoor: false, music: "station", props: [], npcs: [], signs: [], triggers: [], objects: [], bg: "shells/" + id }, o, { rows });
    m.warps = exits.map(([x, y]) => ({ x, y, to: o.out[0], tx: o.out[1], ty: o.out[2], face: "down" })).concat(o.warps || []);
    m.entry = [exits[0][0], exits[0][1] - 1];
    ["out", "w", "h", "wall", "doors"].forEach((k) => delete m[k]); MR.MAPS[id] = m; return m;
  };
  const into = (id) => { const m = MR.MAPS[id]; return { to: id, tx: m.entry[0], ty: m.entry[1], face: "up" }; };
  const door = (x, y, id) => Object.assign({ x, y }, into(id));
  const LAY = { "#": "T", ".": ".", "=": ",", ":": ",", P: ",", B: ".", N: ".", S: ".", w: '"', "~": "~", R: "o" };
  const layout = (rows) => rows.map((r) => [...r].map((c) => LAY[c]).join(""));
  const put = (rows, cells, ch) => cells.forEach(([x, y]) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); });
  const enc = (lo, day, night, rate) => ({ litter: { rate, day: day.map(([sp, w]) => ({ sp, min: lo, max: lo + 4, w })), night: night.map(([sp, w]) => ({ sp, min: lo, max: lo + 4, w })) } });
  // Rapa Nui's open grassland: horse pastures, sea-salted meadows, lava rock with lichens, and its old volcano's crater rim
  const WILD_DAY = [["horse_mushroom", 12], ["crack_top_agaricus", 10], ["giant_puffball", 8], ["fairy_ring", 8], ["hat_thrower", 8], ["space_lichen", 6], ["earth_tongue", 6]];
  const WILD_NIGHT = [["shaggy_mane", 10], ["inky_cap", 10], ["green_parasol", 8], ["horse_mushroom", 8], ["british_soldiers", 8], ["earth_tongue", 6]];
  const T = (name, cls, team, before, after) => ({ name, cls, team, sight: 3, money: 0, before: [].concat(before), after: [].concat(after) });

  // ---- rooms ----
  room("rn_station", { name: "Hanga Roa Ranger Station", w: 15, h: 12, wall: 4, doors: [7], out: ["rn_town", 5, 10], heal: { map: "rn_station", x: 7, y: 8 },
    props: [{ k: "rn_heal_counter", x: 6, y: 6 }, { k: "rapamycin_case", x: 1, y: 6 }, { k: "rn_painting", x: 10, y: 3 }, { k: "tw_fern", x: 0, y: 4 }, { k: "rn_bench", x: 11, y: 9 }],
    npcs: [{ id: "rn_nurse", x: 7, y: 5, sprite: "rn_nurse", dir: "down", move: "still", script: "heal" }],
    objects: [{ id: "rn_pc", x: 13, y: 4, sprite: "pc_terminal", script: "pc" }],
    signs: [{ x: 1, y: 6, text: "A jar of island soil and a vial of white powder. In 1964, scientists took soil samples from all over Rapa Nui." },
      { x: 2, y: 6, text: "In one sample, a soil bacterium was making a new molecule. Scientists named it rapamycin, after Rapa Nui. It was first studied because it stops fungi from growing! Today doctors use it to help people's bodies accept a new kidney." },
      { x: 10, y: 3, text: "A watercolor of the island's green hills rolling down to the sea." }] });
  room("rn_store", { name: "Island Store", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["rn_town", 25, 10],
    props: [{ k: "rn_counter", x: 0, y: 4 }, { k: "rn_shelf", x: 5, y: 3 }, { k: "rn_fishing", x: 10, y: 3 }, { k: "banana_plant", x: 11, y: 6 }],
    npcs: [{ id: "rn_seller", x: 1, y: 3, sprite: "storekeeper", dir: "down", move: "still", script: "shop", arg: ["wicker", "energy_bar", "first_aid", "field_kit", "rain_drop", "antidote", "mister", "wake_bell", "warm_pack", "stim"] }],
    signs: [{ x: 10, y: 3, text: "Fishing rods and hand lines. Tuna is a big part of island cooking." }] });
  room("rn_house", { name: "Family House", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["rn_town", 5, 18],
    props: [{ k: "rn_table", x: 4, y: 5 }, { k: "rn_sofa", x: 8, y: 3 }, { k: "rn_ukulele", x: 11, y: 3 }, { k: "hibiscus", x: 0, y: 3 }],
    npcs: [{ id: "rn_grandpa", x: 2, y: 5, sprite: "j_oldman", dir: "right", move: "still", talk: ["Iorana! Hello! Sit, sit. You came for the tower, I bet.", "Everyone does now. But walk up to the crater too. On a clear day you can see the ocean on both sides."] }],
    signs: [{ x: 4, y: 5, text: "Dinner for the family: raw tuna, sweet potato, and a vase of red hibiscus." }, { x: 11, y: 3, text: "A ukulele and a guitar. Someone here plays every night." }] });

  // the Battle Tower: the lobby, and the two rooms upstairs where the battles happen (59h_tower.js takes you up)
  room("tw_lobby", { name: "Battle Tower", w: 18, h: 13, wall: 4, doors: [8, 9], music: "lab", out: ["rn_town", 24, 20], banner: true,
    props: [{ k: "tw_desk", x: 1, y: 5 }, { k: "tw_prize_counter", x: 13, y: 5 }, { k: "tw_lift", x: 8, y: 3 }, { k: "tw_screen", x: 4, y: 3 },
      { k: "tw_trophies", x: 16, y: 8 }, { k: "tw_bench", x: 1, y: 9 }, { k: "tw_fern", x: 0, y: 8 }, { k: "tw_fern", x: 17, y: 11 }, { k: "tw_banner", x: 7, y: 4 }, { k: "tw_banner", x: 10, y: 4 }],
    npcs: [{ id: "tw_reception", x: 2, y: 4, sprite: "tw_receptionist", dir: "down", move: "still", script: "tw_reception" },
      { id: "tw_prizes", x: 12, y: 4, sprite: "tw_clerk", dir: "down", move: "still", script: "tw_prizes" },
      { id: "tw_fan1", x: 12, y: 9, sprite: "tw_surfer", dir: "left", move: "still", talk: ["I lost on battle six. Six! My Jelly team never saw that Ember mushroom coming.", "Bring a mix of types. You never know who's waiting upstairs."] },
      { id: "tw_fan2", x: 5, y: 10, sprite: "tw_professor", dir: "right", move: "still", talk: ["In the tower, every mushroom is set to level 100. Yours and theirs.", "So it's not about who trained longest. It's about who knows their fungi best."] }],
    // the wall screen shows your records; the lift only goes up with the receptionist
    objects: [4, 5, 6].map((x) => ({ id: "tw_board" + x, x, y: 3, sprite: null, script: "tw_records" }))
      .concat([8, 9].map((x) => ({ id: "tw_liftdoor" + x, x, y: 3, sprite: null, script: "tw_lift" }))),
    signs: [{ x: 16, y: 8, text: "A glass case of gold and silver cups. A plaque: FOR THE FORAGERS WHO BEAT THE TOWER MASTER." }, { x: 17, y: 8, text: "A glass case of gold and silver cups. A plaque: FOR THE FORAGERS WHO BEAT THE TOWER MASTER." }] });
  room("tw_single", { name: "Battle Tower: Single Battle Room", w: 12, h: 12, wall: 3, doors: [5, 6], music: "lab", out: ["tw_lobby", 9, 11] });
  room("tw_double", { name: "Battle Tower: Double Battle Room", w: 16, h: 12, wall: 3, doors: [7, 8], music: "lab", out: ["tw_lobby", 9, 11] });
  // where you and the other trainer stand in each battle room (the glowing marks on the painted court)
  MR.TOWER_SPOTS = { tw_single: { me: [2, 7, "right"], foe: [9, 7, "left"] }, tw_double: { me: [2, 7, "right"], foe: [13, 7, "left"] } };

  // ---- Hanga Roa, the village ----
  {
    const R = layout(["~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "RR~~~~~RRRRRRRRRRRRRRRRRRRRRRRRR",
      "##~~~~~.....SSSSSSSSS.........##", "##~:::~.....SSSSSSSSS.........##", "##............................##", "##.BBBBBB..............BBBBBB.##",
      "##.BBBBBB..............BBBBBB.##", "##.BBBBBB..............BBBBBB.##", "##...::..................::...##", "##...::..................::...##",
      "##==============================", "##==============================", "##......:.....::...::.........##", "##.BBBBB:.....::...::BBBBBBB..##",
      "##.BBBBB:....NNNN..::BBBBBBB..##", "##.BBBBB:....NNNN..::BBBBBBB..##", "##.::::::..........::BBBBBBB..##", "##........wwwwwww..::BBBBBBB..##",
      "##wwwww...wwwwwww..:PPPPPPPPP.##", "##.................:PPPPPPPPP.##", "################################", "################################"]);
    put(R, [[8, 10], [12, 6]], "S");   // signposts: the village board, the ahu
    MR.MAPS.rn_town = town({ id: "rn_town", name: "Hanga Roa, Rapa Nui", bg: "ground/rn_town", rows: R, heal: { map: "rn_station", x: 7, y: 8 },
      tuft: "rn_grass_tuft", tuftAlt: ["rn_flower_tuft"], enc: enc(95, WILD_DAY, WILD_NIGHT, 0.1),
      props: [{ k: "b_rnstation", x: 3, y: 7 }, { k: "b_rnstore", x: 23, y: 7 }, { k: "b_rnhouse", x: 3, y: 15 }, { k: "b_twtower", x: 21, y: 15 },
        { k: "rn_toromiro", x: 13, y: 16 }, { k: "rn_ahu", x: 12, y: 4 }, { k: "rn_boat", x: 3, y: 5 },
        { k: "rn_horse", x: 26, y: 5 }, { k: "rn_horse", x: 9, y: 8 }, { k: "coco_palm", x: 8, y: 4 }, { k: "coco_palm", x: 22, y: 4 }, { k: "eucalyptus", x: 15, y: 9 },
        { k: "banana_plant", x: 21, y: 8 }, { k: "hibiscus", x: 9, y: 15 }, { k: "hibiscus", x: 18, y: 19 }, { k: "rn_bench", x: 10, y: 10 }, { k: "rn_lamp", x: 18, y: 11 },
        { k: "rn_lamp", x: 7, y: 11 }, { k: "lava_wall", x: 26, y: 18 }, { k: "rn_bench", x: 22, y: 10 }],
      warps: [door(5, 9, "rn_station"), door(6, 9, "rn_station"), door(25, 9, "rn_store"), door(26, 9, "rn_store"), door(5, 17, "rn_house"),
        door(23, 19, "tw_lobby"), door(24, 19, "tw_lobby"), door(25, 19, "tw_lobby"),
        { x: 31, y: 12, to: "rn_crater", tx: 1, ty: 10, face: "right" }, { x: 31, y: 13, to: "rn_crater", tx: 1, ty: 11, face: "right" }],
      objects: [0, 1, 2, 3].map((i) => ({ id: "rn_townnode" + i, x: 13 + i, y: 17, sprite: null, script: "node", arg: "rn_town" })),
      npcs: [{ id: "rn_ranger", x: 11, y: 6, sprite: "rn_ranger", dir: "down", move: "still", talk: ["RANGER: Iorana! Welcome to Rapa Nui. That's what the people here call this island.",
          "RANGER: The statues on the platform are moai. Our ancestors carved them, most of them from the stone of one volcano, Rano Raraku.",
          "RANGER: They stand on an ahu, a stone platform, and they face inland, toward the village. They watch over the people.",
          "RANGER: Please don't climb on the ahu or touch the moai. They're sacred to us, and they're very, very old."] },
        { id: "rn_fisher", x: 7, y: 6, sprite: "rn_fisher", dir: "left", move: "still", talk: ["FISHER: The boats go out early for tuna. By noon we're back, and the whole harbor smells like lunch.",
          "FISHER: The tower? Built a few years ago. Foragers come from everywhere now. Good for the store. Bad for my parking spot."] },
        { id: "rn_kid", x: 17, y: 14, sprite: "tw_ace_f", dir: "down", move: "wander", talk: ["I came all the way from Brazil for the Battle Tower!", "They say the Tower Master only comes down to battle after twenty wins in a row."] }],
      signs: [{ x: 8, y: 10, text: "HANGA ROA, RAPA NUI (EASTER ISLAND), CHILE. The ranger station is right here. The Battle Tower is south of the road. EAST: RANO KAU." },
        { x: 12, y: 6, text: "AHU. A sacred platform of the Rapa Nui people. Please stay off the ahu and do not touch the moai." },
        ...[12, 13, 14, 15, 16, 17, 18, 19, 20].map((x) => ({ x, y: 5, text: "Five moai stand on the ahu, facing inland over the village. Their stone is patched with yellow lichen, a partnership of a fungus and an alga, slowly growing on them." }))] });
  }

  // ---- Rano Kau, the crater rim ----
  {
    // rows read off the painting (its crater sits one row higher than the layout guide drew it)
    const R = layout(["################################", "################################", "##wwww....................www.##", "##wwww....................www.##",
      "##wwww.::::::::::::::::::.www.##", "##.....::::::::::::::::::.www.##", "##..RR.::RRRRRRRRRRRRRR::.www.##", "##..RR.::RR~~~~~~~~~~RR::.www.##",
      "##.....::RR~~~~~~~~~~RR::.....##", "##.....::RR~~~~~~~~~~RR::.....##", ":::::::::RR~~~~~~~~~~RR::..RR.##", ":::::::::RR~~~~~~~~~~RR::..RR.##",
      "##.....::RR~~~~~~~~~~RR::.....##", "##.....::RR~~~~~~~~~~RR::.....##", "##wwww.::RR~~~~~~~~~~RR::.www.##", "##wwww.::RRRRRRRRRRRRRR::.www.##",
      "##wwww.::RRRRRRRRRRRRRR::.www.##", "##wwww.::::::::::::::::::.www.##", "##wwww.::::::::::::::::::.www.##", "##.........wwwwwwwwww.........##",
      "##.........wwwwwwwwww.........##", "##............................##", "################################", "################################"]);
    put(R, [[5, 9]], "S");
    MR.MAPS.rn_crater = town({ id: "rn_crater", name: "Rano Kau Crater", music: "route", bg: "ground/rn_crater", rows: R, heal: { map: "rn_station", x: 7, y: 8 },
      tuft: "rn_grass_tuft", tuftAlt: ["rn_flower_tuft"], enc: enc(95, WILD_DAY, WILD_NIGHT, 0.12),
      props: [{ k: "eucalyptus", x: 27, y: 9 }, { k: "lava_wall", x: 2, y: 13 }],
      warps: [{ x: 0, y: 10, to: "rn_town", tx: 30, ty: 12, face: "left" }, { x: 0, y: 11, to: "rn_town", tx: 30, ty: 13, face: "left" }],
      npcs: [{ id: "rnc_t1", x: 6, y: 8, sprite: "tw_surfer", dir: "right", move: "still", trainer: T("Nalu", "Surfer", [["giant_puffball", 96], ["space_lichen", 97]],
          "The waves are flat today, so I came up to see the crater lake. Battle?", "Wiped out. Even up here!") },
        { id: "rnc_t2", x: 25, y: 14, sprite: "tw_ace_m", dir: "left", move: "still", trainer: T("Tane", "Ace Forager", [["horse_mushroom", 97], ["shaggy_mane", 97], ["green_parasol", 98]],
          "I'm warming up for the tower. You'll do nicely!", "Okay. I need more warming up.") }],
      signs: [{ x: 5, y: 9, text: "RANO KAU. An old volcano with a rain-fed lake inside its crater, covered in floating mats of totora reeds. Stay on the trail: the inner walls are steep." }] });
  }

  // a sign on furniture can be read from any side of it; painted ground gets a wooden board on each sign tile
  for (const id of ["rn_station", "rn_house"]) {
    const m = MR.MAPS[id], extra = [];
    m.signs.forEach((sg) => { const p = m.props.find((p) => { const d = MR.PROPS[p.k]; return d && sg.x >= p.x && sg.x < p.x + d.w && sg.y >= p.y && sg.y < p.y + d.d; });
      if (p) for (let y = p.y; y < p.y + MR.PROPS[p.k].d; y++) for (let x = p.x; x < p.x + MR.PROPS[p.k].w; x++) if (!m.signs.some((o) => o.x === x && o.y === y) && !extra.some((o) => o.x === x && o.y === y)) extra.push({ x, y, text: sg.text }); });
    m.signs.push(...extra);
  }
  for (const id of ["rn_town", "rn_crater"]) {
    const m = MR.MAPS[id];
    for (const s of m.signs) if (!m.props.some((p) => { const d = MR.PROPS[p.k]; return s.x >= p.x && s.x < p.x + d.w && s.y >= p.y && s.y < p.y + d.d; })) m.props.push({ k: "wood_sign", x: s.x, y: s.y });
  }
})();

// the network tree in Hanga Roa opens once the Memorial Park finale is won
MR.NODE_EXTRA = (MR.NODE_EXTRA || []).concat([["rn_town", "Rapa Nui", 15, 18, () => MR.flag("finale_done")]]);
MR.BATTLE_BG_ALIAS = MR.BATTLE_BG_ALIAS || {};
// painted battle backdrops (prompts 275-277). Until a picture is cut, its place borrows one that exists (BG_STANDIN).
const BG_STANDIN = { rn_crater: "cape", tw_single: "lab", tw_double: "lab" };
Object.assign(MR.BATTLE_BG_ALIAS, { rn_town: BG_STANDIN.rn_crater || "rn_crater", rn_station: BG_STANDIN.rn_crater || "rn_crater", rn_store: BG_STANDIN.rn_crater || "rn_crater",
  rn_house: BG_STANDIN.rn_crater || "rn_crater", rn_crater: BG_STANDIN.rn_crater || "rn_crater", tw_lobby: BG_STANDIN.tw_single || "tw_single",
  tw_single: BG_STANDIN.tw_single || "tw_single", tw_double: BG_STANDIN.tw_double || "tw_double" });
MR.BATTLE_BG_INDOOR.push("tw_single", "tw_double");
