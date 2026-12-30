// Battle Isles: MushRush's version of the Elite Four, after all eleven badges and the E.F. Radiotroph, before the Memorial Park finale.
// A chain of four islands joined by walking bridges, one for each member of the Triple Threat and one for the champion
// (the forager of the other gender, MR.partner()). Scripts and story hooks: 59c_isles.js.
// Outdoor maps draw with the tile set until art/ground/<id>.webp exists (painted in ChatGPT, approved by Tom).

Object.assign(MR.PROPS, {
  isle_kiosk: { w: 5, d: 2, ht: 2.2, color: "#3a8aa0" },          // dockside heal + supply kiosk
  dock_post: { w: 1, d: 1, ht: 1.0, color: "#7a5a3a" },
  luchador_ring: { w: 6, d: 4, ht: 1.0, color: "#8a3ab8", pass: true },   // Liana's ring: flat, walkable mat
  toxic_barrel: { w: 1, d: 1, ht: 1.2, color: "#6a9a3a" },
  glow_lab: { w: 6, d: 3, ht: 2.6, color: "#2a4a5a" },
  glow_lamp: { w: 1, d: 1, ht: 2.0, color: "#7ed957" },
  lava_rock: { w: 2, d: 1, ht: 1.0, color: "#3a2a28" },
  amp_stack: { w: 2, d: 1, ht: 1.8, color: "#2a2a2a" },
  prototaxites: { w: 1, d: 1, ht: 5.0, color: "#c8b898" },
  prototaxites_big: { w: 2, d: 1, ht: 7.0, color: "#b8a888" },
  cooksonia: { w: 1, d: 1, ht: 0.6, color: "#6a9a4a" },
});

(() => {
  const W = 24, H = 24;
  const grid = () => Array.from({ length: H }, () => Array(W).fill("~"));
  const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  // an oval island in the middle of the sea; bridges run north (and south, after the first island) along x 11-12
  const island = (g, cx, cy, rx, ry) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) g[y][x] = "."; } };
  const rows = (g) => g.map((r) => r.join(""));
  const town = (o) => Object.assign({ outdoor: true, music: "town", warps: [], npcs: [], signs: [], triggers: [], objects: [], props: [], banner: true }, o);
  const next = { isle_toxic: "isle_glow", isle_glow: "isle_ember", isle_ember: "isle_proto" };
  const prev = { isle_glow: "isle_toxic", isle_ember: "isle_glow", isle_proto: "isle_ember" };
  const TOP = 3, BOT = 20;   // the island spans y 4..19; bridges run off its north and south tips

  const build = (id, name, o) => {
    const g = grid(); island(g, 12, 12, 10.4, 8);
    fill(g, 11, TOP + 1, 12, BOT - 1, ",");
    if (o.signAt) g[o.signAt[1]][o.signAt[0]] = "S";                                    // the path straight across the island
    if (next[id]) fill(g, 11, 0, 12, TOP, "=");                                // bridge north to the next island
    if (prev[id]) fill(g, 11, BOT, 12, H - 1, "=");                            // bridge south, back to the last island
    (o.grass || []).forEach(([x0, y0, x1, y1]) => fill(g, x0, y0, x1, y1, '"'));
    (o.edit || []).forEach((f) => f(g));
    const warps = [];
    if (next[id]) [11, 12].forEach((x) => warps.push({ x, y: 0, to: next[id], tx: x, ty: H - 2, face: "up" }));
    if (prev[id]) [11, 12].forEach((x) => warps.push({ x, y: H - 1, to: prev[id], tx: x, ty: 1, face: "down" }));
    // the bridge north stays closed until this island's member is beaten
    const gate = next[id] ? [11, 12].map((x) => ({ id: id + "_gate" + x, x, y: TOP, sprite: null, script: "isle_gate", arg: o.gateText, hideIf: o.flag })) : [];
    MR.MAPS[id] = town(Object.assign({ id, name, rows: rows(g), route: true, warps,
      objects: gate.concat(o.objects || []) }, o.map));
  };

  // ================= ISLAND 1: TOXIC (Liana) =================
  build("isle_toxic", "Battle Isles: Toxic Isle", { flag: "beat_lucy",
    gateText: "A chain stretched across the bridge, with a purple lucha mask hanging from it. A tag says: BEAT LIANA TO CROSS.",
    grass: [[4, 13, 7, 16], [16, 13, 19, 16]],
    edit: [(g) => { fill(g, 3, 9, 8, 10, ","); g[10][3] = "S"; }],
    objects: [0, 1, 2, 3].map((i) => ({ id: "isnode" + i, x: 4 + i, y: 8, sprite: null, script: "node", arg: "isle_toxic" }))
      .concat([{ id: "is_pc", x: 19, y: 9, sprite: null, script: "pc" }]),
    map: {
      heal: { map: "isle_toxic", x: 17, y: 10 },
      enc: { litter: { rate: 0.12,
        day: [{ sp: "green_parasol", min: 89, max: 93, w: 12 }, { sp: "stachybotrys", min: 89, max: 93, w: 10 }, { sp: "inky_cap", min: 89, max: 93, w: 10 }, { sp: "earthball", min: 89, max: 93, w: 10 }, { sp: "red_fly_agaric", min: 90, max: 94, w: 8 }],
        night: [{ sp: "jack_o_lantern", min: 89, max: 93, w: 12 }, { sp: "ergot", min: 89, max: 93, w: 10 }, { sp: "sickener", min: 89, max: 93, w: 10 }, { sp: "brown_rollrim", min: 90, max: 94, w: 8 }] } },
      props: [{ k: "node_tree", x: 4, y: 6 }, { k: "isle_kiosk", x: 15, y: 7 }, { k: "luchador_ring", x: 9, y: 11 },
        { k: "toxic_barrel", x: 8, y: 7 }, { k: "toxic_barrel", x: 15, y: 17 }, { k: "dock_post", x: 3, y: 12 }, { k: "dock_post", x: 20, y: 12 }],
      npcs: [{ id: "is_nurse", x: 17, y: 9, sprite: "ranger_swamp", dir: "down", move: "still", script: "heal" },
        { id: "is_clerk", x: 19, y: 10, sprite: "storekeeper", dir: "left", move: "still", script: "shop", arg: ["wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "warm_pack", "stim"] },
        { id: "is_guide", x: 9, y: 9, sprite: "ranger_alpine", dir: "down", move: "still", script: "isle_guide" },
        { id: "is_lucy", x: 12, y: 12, sprite: "tt_lucy", dir: "down", move: "still", script: "isle_member", arg: "lucy", hideIf: "beat_lucy" },
        { id: "is_lucy_post", x: 12, y: 12, sprite: "tt_lucy", dir: "down", move: "still", script: "isle_member_post", arg: "lucy", showIf: "beat_lucy" }],
      signs: [{ x: 3, y: 10, text: "BATTLE ISLES. Home of the TRIPLE THREAT. Beat all three, then face the Champion. North across the bridges." }] } });

  // ================= ISLAND 2: GLOW (Doc Lumen) =================
  build("isle_glow", "Battle Isles: Glow Isle", { flag: "beat_lumen", signAt: [10, 18],
    gateText: "A wall of glowing green light hums across the bridge. A note in neat handwriting: LIGHT RESTORED AFTER DOC LUMEN IS BEATEN.",
    grass: [[4, 9, 7, 13], [16, 9, 19, 13]],
    map: {
      enc: { litter: { rate: 0.12,
        day: [{ sp: "honey_mushroom", min: 90, max: 94, w: 8 }, { sp: "bitter_oyster", min: 90, max: 94, w: 12 }, { sp: "giant_puffball", min: 90, max: 94, w: 10 }, { sp: "turkey_tail", min: 90, max: 94, w: 10 }],
        night: [{ sp: "green_pepe", min: 90, max: 94, w: 14 }, { sp: "jack_o_lantern", min: 90, max: 94, w: 12 }, { sp: "bitter_oyster", min: 90, max: 94, w: 12 }, { sp: "honey_mushroom", min: 91, max: 95, w: 8 }] } },
      props: [{ k: "glow_lab", x: 14, y: 14 }, { k: "glow_lamp", x: 10, y: 7 }, { k: "glow_lamp", x: 13, y: 7 }, { k: "glow_lamp", x: 6, y: 16 }, { k: "glow_fungus", x: 4, y: 15 }, { k: "glow_fungus", x: 18, y: 7 }],
      npcs: [{ id: "ig_lumen", x: 13, y: 8, sprite: "tt_lumen", dir: "down", move: "still", script: "isle_member", arg: "lumen", hideIf: "beat_lumen" },
        { id: "ig_lumen_post", x: 13, y: 8, sprite: "tt_lumen", dir: "down", move: "still", script: "isle_member_post", arg: "lumen", showIf: "beat_lumen" },
        { id: "ig_tech", x: 9, y: 15, sprite: "lab_tech", dir: "right", move: "still", talk: ["I was Doc Lumen's lab assistant. One night a culture of glowing fungus spilled, and the Doc... started glowing too.",
          "It's not real science, of course. Real fungi can't turn a person into light! But the Doc says it feels wonderful."] }],
      signs: [{ x: 10, y: 18, text: "GLOW ISLE. Over 100 kinds of fungi make their own light. Most glow green, and only in their living cells." }] } });

  // ================= ISLAND 3: EMBER (Lit Lucy) =================
  build("isle_ember", "Battle Isles: Ember Isle", { flag: "beat_litlucy", signAt: [10, 18],
    gateText: "Speakers and a smoking amp block the bridge. A set list taped to it says: ENCORE ONLY AFTER YOU BEAT LIT LUCY.",
    grass: [[4, 9, 7, 13], [16, 13, 19, 16]],
    map: {
      enc: { litter: { rate: 0.12,
        day: [{ sp: "burn_morel", min: 91, max: 95, w: 12 }, { sp: "charcoal_cup", min: 91, max: 95, w: 12 }, { sp: "chaga", min: 91, max: 95, w: 10 }, { sp: "tinder_conk", min: 91, max: 95, w: 10 }],
        night: [{ sp: "charcoal_cup", min: 91, max: 95, w: 12 }, { sp: "chaga", min: 91, max: 95, w: 10 }, { sp: "birch_polypore", min: 91, max: 95, w: 10 }, { sp: "burn_morel", min: 91, max: 95, w: 10 }] } },
      props: [{ k: "amp_stack", x: 9, y: 7 }, { k: "amp_stack", x: 14, y: 7 }, { k: "lava_rock", x: 4, y: 15 }, { k: "lava_rock", x: 17, y: 9 }, { k: "lava_rock", x: 7, y: 17 }, { k: "burnt_snag", x: 18, y: 17 }],
      npcs: [{ id: "ie_litlucy", x: 13, y: 9, sprite: "tt_litlucy", dir: "down", move: "still", script: "isle_member", arg: "litlucy", hideIf: "beat_litlucy" },
        { id: "ie_litlucy_post", x: 13, y: 9, sprite: "tt_litlucy", dir: "down", move: "still", script: "isle_member_post", arg: "litlucy", showIf: "beat_litlucy" },
        { id: "ie_fan", x: 9, y: 14, sprite: "j_jogger", dir: "right", move: "still", talk: ["I've been to every Lit Lucy show! She plays this island every night.",
          "Her whole act is about fungi that love fire. Some only fruit after a burn, like the morels and cup fungi growing right here."] }],
      signs: [{ x: 10, y: 18, text: "EMBER ISLE. Fire-loving fungi are called pyrophilous fungi. Some fruit by the millions in the first spring after a forest fire." }] } });

  // ================= ISLAND 4: PROTOTAXITES (the Champion) =================
  build("isle_proto", "Battle Isles: Champion's Isle", { flag: "beat_champion", signAt: [10, 18],
    grass: [[4, 9, 7, 13], [16, 9, 19, 13]],
    map: {
      enc: { litter: { rate: 0.12,
        day: [{ sp: "titan_mushroom", min: 93, max: 97, w: 6 }, { sp: "artists_conk", min: 93, max: 97, w: 12 }, { sp: "lingzhi", min: 93, max: 97, w: 8 }, { sp: "giant_puffball", min: 93, max: 97, w: 12 }, { sp: "usnea", min: 93, max: 97, w: 10 }],
        night: [{ sp: "artists_conk", min: 93, max: 97, w: 12 }, { sp: "dog_vomit_slime", min: 93, max: 97, w: 10 }, { sp: "british_soldiers", min: 93, max: 97, w: 10 }, { sp: "honey_mushroom", min: 94, max: 98, w: 8 }] } },
      props: [{ k: "prototaxites_big", x: 8, y: 6 }, { k: "prototaxites_big", x: 14, y: 6 }, { k: "prototaxites", x: 5, y: 8 }, { k: "prototaxites", x: 18, y: 8 },
        { k: "prototaxites", x: 4, y: 15 }, { k: "prototaxites", x: 19, y: 15 }, { k: "prototaxites", x: 8, y: 17 }, { k: "prototaxites", x: 15, y: 17 },
        { k: "cooksonia", x: 9, y: 14 }, { k: "cooksonia", x: 14, y: 14 }, { k: "cooksonia", x: 10, y: 16 }, { k: "cooksonia", x: 13, y: 16 }],
      npcs: [{ id: "ip_champ", x: 12, y: 7, sprite: "player_f", dir: "down", move: "still", script: "isle_champion", hideIf: "beat_champion" }],
      signs: [{ x: 10, y: 18, text: "CHAMPION'S ISLE. About 400 million years ago, Prototaxites towered up to 8 meters tall, the biggest living things on land." },
        { x: 9, y: 14, text: "Cooksonia: one of the first plants on land, about as tall as your finger. Prototaxites stood over it like a skyscraper." }] } });
  // the champion is whoever the player didn't pick on the title screen (art and name follow MR.partner())
  const ch = MR.MAPS.isle_proto.npcs.find((n) => n.id === "ip_champ");
  Object.defineProperty(ch, "sprite", { get: () => (MR.partner ? MR.partner().sprite : "player_f"), enumerable: true });

  for (const id of ["isle_toxic", "isle_glow", "isle_ember", "isle_proto"]) {
    const m = MR.MAPS[id]; ["warps", "npcs", "signs", "triggers", "objects", "props"].forEach((k) => (m[k] = m[k] || []));
    m.bg = "ground/" + id;   // painted ground (water, island, bridges, grass); the tile set draws until it exists
    // the painted ground has no signposts, so each sign tile gets a small board beside it
    for (const sg of m.signs) if (m.rows[sg.y][sg.x] === "S" && m.rows[sg.y][sg.x - 1] === ".") m.props.push({ k: "trail_map", x: sg.x - 1, y: sg.y });
  }
})();

// The Triple Threat and the champion: levels 93-99 (Dec 30 story order), a few above the Lv. 91 E.F. Radiotroph and the
// last expansion leader (Lv. 89), and just under the level 100 finale. Wild mushrooms here are Lv. 89-98.
MR.ISLES = {
  // Liana the luchador (was Lucy until Dec 16). Her id, flag and art keys stay "lucy" so older saves still load.
  lucy: { name: "Liana", cls: "Triple Threat", sprite: "tt_lucy", flag: "beat_lucy", money: 7000, music: "gym",
    team: [["ergot", 93], ["stachybotrys", 93], ["brown_rollrim", 94], ["green_parasol", 94], ["red_fly_agaric", 95], ["destroying_angel", 95]] },
  lumen: { name: "Doc Lumen", cls: "Triple Threat", sprite: "tt_lumen", flag: "beat_lumen", money: 7400, music: "gym",
    team: [["green_pepe", 94], ["bitter_oyster", 94], ["witchs_butter", 95], ["jack_o_lantern", 95], ["honey_mushroom", 96], ["black_mold", 96]] },
  litlucy: { name: "Lit Lucy", cls: "Triple Threat", sprite: "tt_litlucy", flag: "beat_litlucy", money: 7800, music: "gym",
    team: [["charcoal_cup", 95], ["scarlet_cup", 95], ["chaga", 96], ["burn_morel", 96], ["tinder_conk", 97], ["tinder_polypore", 97]] },
  // the champion ends with the starter that neither forager picked
  champion: { cls: "Champion", flag: "beat_champion", money: 12000, music: "final",
    team: [["usnea", 96], ["giant_puffball", 97], ["american_caesars", 97], ["titan_mushroom", 98], ["humongous_fungus", 98]], aceLv: 99 },
};

MR.BATTLE_BG_ALIAS = MR.BATTLE_BG_ALIAS || {};
Object.assign(MR.BATTLE_BG_ALIAS, { isle_toxic: "cape", isle_glow: "cape", isle_ember: "cape", isle_proto: "cape" });

// Node tree on the first island: [id, menu name, arrival x, arrival y, open?]. Opens once the E.F. Radiotroph is caught
// (isles_open, 59g_story_order.js).
MR.NODE_EXTRA = (MR.NODE_EXTRA || []).concat([["isle_toxic", "Battle Isles", 5, 9, () => MR.flag("isles_open")]]);
