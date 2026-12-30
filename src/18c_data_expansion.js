// The expansion (Tom, Dec 29), right after the Oregon gym since Dec 30: Valley of the Kings in 1922, Alba, Paris, Tokyo and Transylvania.
// Art: Tom's ChatGPT pictures from MushRush-expansion-art-prompts-Dec29.docx, cut by tools/import_expansion.py. The town maps follow
// the layout guides drawn for those prompts tile for tile, so each map's rows below are that same layout.
// Wild mushrooms and trainer teams use the expansion's own species (19d_data_expansion_species.js). Still placeholders: the
// dialogue is a first draft. Gym puzzles: 19c_data_expansion_puzzles.js. Scripts: 59f_expansion.js.
// Nothing here can be reached before the Rhizomorph Badge (exp_open: the Spore Gate in the BioLab, then the node trees).

// ---------------- pieces ----------------
(() => {
  const P = (w, d, ht, color, more) => Object.assign({ w, d, ht, color }, more);
  const C = { counter: true };
  Object.assign(MR.PROPS, {
    // Valley of the Kings, 1922
    b_egdig: P(6, 3, 3, "#e8e0d0"), b_egtent: P(6, 3, 2.6, "#e8d8b0"), b_eghouse: P(5, 3, 3, "#d8c8a0"), b_eglabtomb: P(6, 3, 3.2, "#d8b880"),
    b_eggym: P(4, 2, 2.6, "#c8a870"), eg_figtree: P(4, 2, 4, "#6a8a3a"), mine_cart: P(2, 1, 1, "#6a5a4a"), donkey: P(2, 1, 1.4, "#8a8a8a"),
    date_palm: P(2, 1, 3, "#7a9a3a"), tamarisk: P(1, 1, 1.2, "#7a9a5a"), rockrose_tuft: P(1, 1, 0.6, "#c8c040"), desert_grass_tuft: P(1, 1, 0.6, "#c8b070"),
    sand_sieve: P(2, 1, 1, "#9a7a4a"), basket_stack: P(1, 1, 0.8, "#b08a50"), lantern_pole: P(1, 1, 1.8, "#6a5a4a"), limestone_pile: P(1, 1, 0.7, "#e0d0a8"), water_jars: P(1, 1, 1.2, "#b86a3a"),
    camp_cot: P(2, 1, 0.7, "#c8b890"), medicine_chest: P(2, 1, 1, "#8a5a32", C), scope_table: P(2, 1, 1.2, "#8a6a42"), wash_basin: P(1, 1, 1.3, "#e8e8e8"),
    tent_counter: P(3, 1, 1, "#9a7a4a", C), supply_shelf: P(3, 1, 1.4, "#8a6a42"), brass_tray: P(1, 1, 0.9, "#c8a040"), mud_bench: P(3, 1, 0.8, "#c8a070"),
    plate_camera: P(1, 1, 1.6, "#4a3a2a"), pottery_table: P(3, 1, 1, "#9a7a4a"),
    funeral_couch: P(3, 1, 1.2, "#e0b030"), food_boxes: P(1, 1, 1.2, "#f0e8d8"), chariot_parts: P(2, 1, 1.4, "#e0b030"), guardian_statue: P(1, 1, 2.2, "#2a2420"),
    alabaster_vases: P(1, 1, 1.1, "#f0ead8"), gilded_shrine: P(4, 2, 2, "#e0b030"), sarcophagus: P(3, 1, 1, "#e0c890"), hunt_chest: P(2, 1, 1.2, "#e0c060"),
    sealed_door: P(2, 1, 2, "#e0d0b0"), spore_cloud: P(2, 1, 1, "#c8d070", { pass: true }), bat_ledge: P(2, 1, 1, "#9a8a6a"), moldy_bread: P(1, 1, 0.8, "#a08a40"),
    mold_dishes: P(2, 1, 1.1, "#a07040"), spotted_wall: P(2, 1, 1.2, "#e0c890"), mask_tray: P(1, 1, 0.5, "#9a7a4a"), evidence_board: P(2, 1, 1.6, "#9a7a4a"),
    spore_gate: P(3, 1, 3, "#c89a40"), spore_gate_on: P(3, 1, 3, "#60c0f0"), arrival_ring: P(2, 2, 0.2, "#a0e0f0", { pass: true }),
    // Alba
    b_alstation: P(6, 3, 3.4, "#c86a3a"), b_almarket: P(7, 3, 3, "#b85a3a"), b_altower: P(3, 3, 5.4, "#b85a3a"), b_alhouse: P(5, 3, 3.4, "#e0a040"),
    b_algym: P(4, 2, 2.4, "#8a8a7a"), al_oak: P(4, 2, 4, "#c86a2a"), al_fountain: P(2, 1, 1, "#c8c0b0"), cafe_set: P(2, 1, 1.6, "#c83a3a"),
    hazel_bush: P(1, 1, 1, "#6a8a3a"), poplar: P(1, 1, 2.8, "#e0b040"), young_oak: P(2, 1, 2.2, "#d0702a"), linden: P(2, 1, 2.2, "#e0c040"), vine_row: P(3, 1, 1.2, "#7a4a6a"),
    oakleaf_tuft: P(1, 1, 0.6, "#a0a040"), crocus_tuft: P(1, 1, 0.6, "#9a70c8"), iron_lamp: P(1, 1, 2, "#2a2a2a"), herb_pots: P(1, 1, 0.8, "#c86a3a"), bicycle: P(1, 1, 0.9, "#6a3a6a"),
    truffle_counter: P(3, 1, 1.2, "#6a4228", C), jar_shelf: P(3, 1, 1.6, "#7a4a2a"), truffle_case: P(2, 1, 1.2, "#7a4a2a"), vineyard_painting: P(2, 1, 1, "#c8902a"),
    dog_bed: P(1, 1, 0.5, "#a06a3a"), pasta_table: P(3, 1, 1, "#9a6a3c"), iron_stove: P(2, 1, 1.8, "#3a3a3a"), al_heal_counter: P(3, 1, 1.2, "#7a4a2a", C), hazel_barrels: P(2, 1, 1.2, "#8a5a32"),
    // Paris
    b_pastation: P(6, 3, 3.6, "#e0d8c0"), b_pacheese: P(6, 3, 3.6, "#2a3a6a"), b_painstitute: P(7, 3, 3.6, "#b85a3a"), b_pahouse: P(6, 3, 4.2, "#e0d8c0"),
    b_pagym: P(4, 2, 3, "#e0d0b0"), pa_plane: P(4, 2, 4.2, "#8a9a5a"), pa_fountain: P(3, 1, 2.2, "#e0d0b0"), metro_entrance: P(3, 1, 2.2, "#3a6a4a"),
    plane_young: P(2, 1, 2.6, "#8aa04a"), paris_lamp: P(1, 1, 2.6, "#2a4a3a"), pa_bench: P(2, 1, 0.8, "#3a6a4a"), cafe_wicker: P(2, 1, 1, "#c8a870"),
    flower_cart: P(2, 1, 1.4, "#5a8a4a"), iron_railing: P(2, 1, 0.9, "#2a2a2a"), dandelion_tuft: P(1, 1, 0.5, "#e0d040"), daisy_tuft: P(1, 1, 0.5, "#f0f0f0"), green_chair: P(1, 1, 0.9, "#3a6a4a"),
    cheese_counter: P(3, 1, 1.2, "#6a5a3a", C), cheese_rack: P(2, 1, 1.8, "#8a5a32"), swan_bench: P(3, 1, 1.4, "#7a4a2a"), brass_scope: P(1, 1, 1.4, "#c8a040"),
    mold_cabinet: P(2, 1, 2, "#6a4228"), grand_piano: P(2, 1, 1.6, "#1a1a1a"), marble_fireplace: P(2, 1, 1.8, "#e8e0d8"), tall_bookcase: P(2, 1, 2.2, "#6a4228"), pa_heal_counter: P(3, 1, 1.2, "#6a4228", C),
    // Tokyo
    b_tkstation: P(6, 3, 3.6, "#e8e8e8"), b_tkmiso: P(6, 3, 3.6, "#6a4a2a"), b_tkbrewery: P(7, 3, 3.6, "#e8e8e0"), b_tkhouse: P(5, 3, 4, "#d8d0b8"),
    b_tkgym: P(4, 2, 3.2, "#c8b090"), tk_ginkgo: P(4, 2, 4, "#e8c030"), torii: P(3, 1, 2.6, "#e04a2a"), ferry_pier: P(4, 1, 2.2, "#8a6a42"),
    ginkgo_young: P(2, 1, 2.2, "#e8c030"), red_maple: P(2, 1, 2.2, "#c83a2a"), tk_stone_lantern: P(1, 1, 1.4, "#9a9a8a"), vending: P(1, 1, 1.8, "#c83a3a"), tree_fern: P(2, 1, 2, "#4a8a3a"),
    fallen_log: P(2, 1, 0.7, "#6a5a3a"), ginkgo_tuft: P(1, 1, 0.6, "#8aa040"), fern_tuft: P(1, 1, 0.6, "#4a8a3a"), plant_steps: P(1, 1, 1, "#8a6a42"), paper_lantern: P(1, 1, 1.8, "#e04a2a"),
    miso_barrels: P(3, 1, 1.2, "#8a5a32"), koji_shelf: P(2, 1, 1.6, "#c8a070"), tk_counter: P(3, 1, 1, "#d8b080", C), sake_tank: P(2, 1, 2.4, "#a07040"),
    rice_steamer: P(2, 1, 1.8, "#a05a3a"), tatami_table: P(2, 1, 0.8, "#c8b870"), futon_shelf: P(2, 1, 0.9, "#e8e0d0"), tk_heal_counter: P(3, 1, 1.2, "#e0c8a0", C), brew_tools: P(2, 1, 1.6, "#8a6a42"),
    // Transylvania
    b_trstation: P(6, 3, 3.6, "#b8d8a8"), b_trmarket: P(6, 3, 3.2, "#e8d070"), b_trchurch: P(6, 3, 4.4, "#e8e0d0"), b_trhouse: P(5, 3, 3.6, "#a8c8e0"),
    b_trgym: P(4, 2, 2.6, "#9a9a8a"), tr_castle: P(8, 3, 4.6, "#e0d8c8"), tr_beech: P(4, 2, 4, "#c8c040"), hay_cart: P(3, 1, 1.4, "#8a6a42"),
    beech_young: P(2, 1, 2.4, "#c8c040"), dark_fir: P(2, 1, 2.8, "#2a5a3a"), haystack: P(1, 1, 1.6, "#d8b860"), tr_well: P(1, 1, 1.6, "#9a8a7a"), wicker_fence: P(2, 1, 0.9, "#8a6a42"),
    garlic_stand: P(1, 1, 1.3, "#e8e0d0"), beechleaf_tuft: P(1, 1, 0.6, "#a0a040"), crocus_fern_tuft: P(1, 1, 0.6, "#6a8a3a"), tr_lantern: P(1, 1, 2, "#2a2a2a"), beech_log: P(2, 1, 0.7, "#8a7a5a"),
    market_counter: P(3, 1, 1.1, "#7a4a2a", C), garlic_shelf: P(2, 1, 1.4, "#8a5a32"), banquet_table: P(3, 1, 1, "#4a2e1e"), armor_stand: P(1, 1, 2.2, "#a8a8b0"),
    candelabra: P(1, 1, 1.8, "#2a2a2a"), bat_desk: P(2, 1, 1.2, "#7a4a2a"), tile_stove: P(1, 1, 2, "#3a7a3a"), folk_chest: P(2, 1, 1, "#e8d8b0"), tr_heal_counter: P(3, 1, 1.2, "#5a3a22", C),
  });
})();

// ---------------- maps ----------------
(() => {
  const town = (o) => Object.assign({ outdoor: true, music: "town", warps: [], npcs: [], signs: [], triggers: [], objects: [], props: [] }, o);
  // a painted room: wall rows on top, doormat cells on the bottom row, everything else floor
  const shellRows = (w, h, wall, doors) => Array.from({ length: h }, (_, y) => (y < wall ? "X".repeat(w) : y < h - 1 ? "_".repeat(w) : [...Array(w)].map((_, x) => (doors.includes(x) ? "E" : "_")).join("")));
  const room = (id, o) => {
    const rows = o.rows || shellRows(o.w, o.h, o.wall, o.doors), exits = [];
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "E") exits.push([x, y]); }));
    const m = Object.assign({ id, outdoor: false, music: "station", props: [], npcs: [], signs: [], triggers: [], objects: [], bg: "shells/" + id }, o, { rows });
    m.warps = exits.map(([x, y]) => ({ x, y, to: o.out[0], tx: o.out[1], ty: o.out[2], face: "down" })).concat(o.warps || []);
    m.entry = [exits[0][0], exits[0][1] - 1];
    ["out", "w", "h", "wall", "doors"].forEach((k) => delete m[k]); MR.MAPS[id] = m; return m;
  };
  const into = (id) => { const m = MR.MAPS[id]; return { to: id, tx: m.entry[0], ty: m.entry[1], face: "up" }; };
  const door = (x, y, id, more) => Object.assign({ x, y }, into(id), more);
  // the layout guides' letters -> map letters: borders are solid, roads and paths walkable, wild patches have mushrooms
  const LAY = { "#": "T", ".": ".", "=": ",", ":": ",", P: ",", B: ".", N: ".", A: ".", S: ",", w: '"', "~": "~", R: "o", m: "o" };
  const layout = (rows) => rows.map((r) => [...r].map((c) => LAY[c]).join(""));
  const put = (rows, cells, ch) => cells.forEach(([x, y]) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); });
  const span = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);
  const enc = (lo, day, night, rate = 0.12) => ({ litter: { rate, day: day.map(([sp, w]) => ({ sp, min: lo, max: lo + 4, w })), night: night.map(([sp, w]) => ({ sp, min: lo, max: lo + 4, w })) } });
  const node = (id, x, y) => [0, 1, 2, 3].map((i) => ({ id: id + "node" + i, x: x + i, y, sprite: null, script: "node", arg: id }));
  const T = (name, cls, team, money, before, after) => ({ name, cls, team, sight: 3, money, before: [].concat(before), after: [].concat(after) });
  const station = (id, name, out, nurse, counter, more = {}) => room(id, Object.assign({ name, w: 15, h: 12, wall: 4, doors: [7], heal: { map: id, x: 7, y: 8 }, out,
    props: [{ k: counter, x: 6, y: 6 }].concat(more.props || []),
    npcs: [{ id: id + "_nurse", x: 7, y: 5, sprite: nurse, dir: "down", move: "still", script: "heal" }].concat(more.npcs || []),
    objects: [{ id: id + "_pc", x: 13, y: 4, sprite: "pc_terminal", script: "pc" }].concat(more.objects || []) }, more.o || {}));
  MR.PROPS.pc_terminal = MR.PROPS.pc_terminal || { w: 1, d: 1, ht: 1.6, color: "#4a5a6a" };

  // ---------------- the five gyms (puzzles in 19c_data_expansion_puzzles.js) ----------------
  // Each is a tall painted hall: the leader at the top, the puzzle in the middle (rows 9-16), the entrance hall with two trainers at the bottom.
  const gym = (id, name, out, o) => room(id, Object.assign({ name, w: 16, h: 24, wall: 4, doors: [7, 8], music: "station", out }, o));
  gym("eg_arena", "Tomb Hall", ["egypt", 10, 19], { dark: 0.15,
    props: [{ k: "guardian_statue", x: 0, y: 8 }, { k: "spotted_wall", x: 1, y: 8 }, { k: "spotted_wall", x: 3, y: 8 }, { k: "spotted_wall", x: 5, y: 8 },
      { k: "spotted_wall", x: 9, y: 8 }, { k: "spotted_wall", x: 11, y: 8 }, { k: "spotted_wall", x: 13, y: 8 }, { k: "guardian_statue", x: 15, y: 8 },
      { k: "alabaster_vases", x: 0, y: 4 }, { k: "alabaster_vases", x: 15, y: 4 }, { k: "food_boxes", x: 0, y: 18 }, { k: "food_boxes", x: 15, y: 18 }],
    npcs: [{ id: "ega_t1", x: 12, y: 19, sprite: "eg_archaeologist", dir: "left", move: "still", trainer: T("Arthur", "Archaeologist", [["desert_shaggy_mane", 68], ["desert_truffle", 69]], 1360,
        "I've read every curse story in the London newspapers. Not one of them has any evidence!", "Fine. The evidence says you win. You can pass.") },
      { id: "ega_t2", x: 3, y: 21, sprite: "eg_digger", dir: "right", move: "still", trainer: T("Omar", "Digger", [["aspergillus_flavus", 69], ["histoplasma", 69], ["aspergillus_fumigatus", 70]], 1380,
        "Dr. Nour asked me to guard the mirrors. Battle first!", "Turn the mirrors. Let the sun do the work.") },
      { id: "ega_leader", x: 7, y: 5, sprite: "eg_samira", dir: "down", move: "still", showIf: "eg_gym_open", hideIf: "beat_samira",
        trainer: { name: "Dr. Samira Nour", cls: "Leader", team: [["aspergillus_flavus", 72], ["histoplasma", 72], ["aspergillus_fumigatus", 73], ["desert_shaggy_mane", 73], ["desert_truffle", 74]], sight: 0, money: 7400, leader: "badge_scarab", flag: "beat_samira",
          before: ["DR. NOUR: You found the real causes: mold spores, bat droppings and spoiled food. No curse needed.", "DR. NOUR: A good doctor tests every idea. Now let's test your team!"],
          after: ["DR. NOUR: Careful, curious and strong. The Scarab Badge is yours."] } },
      { id: "ega_leader_post", x: 7, y: 5, sprite: "eg_samira", dir: "down", move: "still", showIf: "beat_samira", talk: ["DR. NOUR: The newspapers will print curse stories for a hundred years. Scary stories sell papers.",
        "DR. NOUR: But scientists keep finding molds like Aspergillus in old tombs. So wear a mask, let fresh air in, and wash your hands."] }] });
  gym("al_arena", "Nonna Rosa's Truffle Grove", ["alba", 4, 18], { dark: 0.1,
    props: [...[0, 1, 2, 3, 4, 5, 6].map((x) => ({ k: x % 3 === 1 ? "poplar" : "hazel_bush", x, y: 8 })), ...[9, 10, 11, 12, 13, 14, 15].map((x) => ({ k: x % 3 === 1 ? "poplar" : "hazel_bush", x, y: 8 })),
      { k: "iron_lamp", x: 0, y: 4 }, { k: "iron_lamp", x: 15, y: 4 }, { k: "dog_bed", x: 10, y: 5 }, { k: "iron_lamp", x: 0, y: 17 }, { k: "iron_lamp", x: 15, y: 17 }],
    npcs: [{ id: "ala_t1", x: 12, y: 19, sprite: "al_hunter_m", dir: "left", move: "still", trainer: T("Piero", "Truffle Hunter", [["summer_truffle", 72], ["black_truffle", 73]], 1440,
        "Nonna Rosa taught me everything. Well, almost everything.", "She'd say I'm not ready yet.") },
      { id: "ala_t2", x: 3, y: 20, sprite: "al_hunter_f", dir: "right", move: "still", trainer: T("Sofia", "Truffle Hunter", [["caesars_amanita", 73], ["noble_rot", 73], ["white_truffle", 74]], 1460,
        "At night, you hunt with your nose and your dog's nose.", "Follow Tartufo. He knows.") },
      { id: "ala_leader", x: 7, y: 5, sprite: "al_rosa", dir: "down", move: "still", hideIf: "beat_rosa",
        trainer: { name: "Nonna Rosa", cls: "Leader", team: [["summer_truffle", 75], ["caesars_amanita", 75], ["noble_rot", 76], ["black_truffle", 76], ["white_truffle", 77]], sight: 0, money: 7700, leader: "badge_truffle", flag: "beat_rosa",
          before: ["NONNA ROSA: Ah, you followed my Tartufo all the way here. Good! Most people give up at the second mound.", "NONNA ROSA: Seventy years I've hunted these hills. Let's see what you've got!"],
          after: ["NONNA ROSA: Brava! Here, the Truffle Badge. Don't tell anyone where you got it."] } },
      { id: "ala_leader_post", x: 7, y: 5, sprite: "al_rosa", dir: "down", move: "still", showIf: "beat_rosa", talk: ["NONNA ROSA: Farmers have tried to grow white truffles for over a hundred years. Only a few have ever managed even a handful.",
        "NONNA ROSA: So we protect the old woods. No oaks and poplars, no truffles."] }] });
  gym("pa_arena", "Catacomb Hall", ["paris", 15, 18], { dark: 0.45,
    npcs: [{ id: "paa_t1", x: 12, y: 19, sprite: "pa_quarryguide", dir: "left", move: "still", trainer: T("Hugo", "Quarry Guide", [["button_mushroom", 76], ["lascaux_mold", 77]], 1540,
        "Long ago, a black line was painted on the ceilings so visitors with candles could find the way out. Bastien painted his on the floor!", "Just follow the line.") },
      { id: "paa_t2", x: 3, y: 21, sprite: "pa_cheesemaker", dir: "right", move: "still", trainer: T("Margot", "Cheese Maker", [["roquefort_mold", 77], ["camembert_mold", 77], ["white_cheese_polypore", 78]], 1560,
        "My cheeses age down here too. It's the perfect cellar!", "Off you go. Mind the dead ends.") },
      { id: "paa_leader", x: 7, y: 5, sprite: "pa_bastien", dir: "down", move: "still", hideIf: "beat_bastien",
        trainer: { name: "Bastien", cls: "Leader", team: [["button_mushroom", 79], ["roquefort_mold", 79], ["camembert_mold", 80], ["lascaux_mold", 80], ["giant_polypore", 81]], sight: 0, money: 8100, leader: "badge_quarry", flag: "beat_bastien",
          before: ["BASTIEN: You didn't get lost! My great-great-grandfather grew champignons in these very tunnels in the 1800s.", "BASTIEN: Dark, damp and always about 14 degrees Celsius. Perfect for mushrooms. And for battles!"],
          after: ["BASTIEN: Bravo! The Quarry Badge. You've earned it."] } },
      { id: "paa_leader_post", x: 7, y: 5, sprite: "pa_bastien", dir: "down", move: "still", showIf: "beat_bastien", talk: ["BASTIEN: Every white button mushroom you've ever eaten is a cousin of the ones farmed down here.",
        "BASTIEN: Brown cremini and big portobellos? Same species, Agaricus bisporus. Cremini are a brown strain, and portobellos are cremini left to grow big."] }] });
  gym("tk_arena", "Koji Room", ["tokyo", 12, 16], {
    props: [{ k: "koji_shelf", x: 0, y: 8 }, { k: "koji_shelf", x: 2, y: 8 }, { k: "koji_shelf", x: 4, y: 8 }, { k: "paper_lantern", x: 6, y: 8 },
      { k: "paper_lantern", x: 9, y: 8 }, { k: "koji_shelf", x: 10, y: 8 }, { k: "koji_shelf", x: 12, y: 8 }, { k: "koji_shelf", x: 14, y: 8 },
      { k: "brew_tools", x: 0, y: 4 }, { k: "rice_steamer", x: 14, y: 4 }, { k: "miso_barrels", x: 0, y: 18 }, { k: "sake_tank", x: 14, y: 18 }],
    npcs: [{ id: "tka_t1", x: 12, y: 20, sprite: "tk_brewer", dir: "left", move: "still", trainer: T("Daichi", "Brewer", [["koji", 80], ["nameko", 81]], 1620,
        "Koji likes it warm and damp, like a summer day. Too hot, and it all goes wrong!", "Hot, hot! Okay, you win.") },
      { id: "tka_t2", x: 3, y: 21, sprite: "tk_kojimaker", dir: "right", move: "still", trainer: T("Mei", "Koji Maker", [["koji", 81], ["shimeji", 81], ["weeping_milkcap", 82]], 1640,
        "Each tray needs one warm brazier. No more, no less!", "Just right. Like good koji.") },
      { id: "tka_leader", x: 7, y: 5, sprite: "tk_haruka", dir: "down", move: "still", hideIf: "beat_haruka",
        trainer: { name: "Haruka Mori", cls: "Leader", team: [["koji", 83], ["nameko", 83], ["shimeji", 84], ["tsukiyotake", 84], ["lux_coeli", 85]], sight: 0, money: 8500, leader: "badge_koji", flag: "beat_haruka",
          before: ["HARUKA: Every tray just right! You have a brewer's patience.", "HARUKA: Koji makes miso, soy sauce and sake. Now let's see what it makes in a battle!"],
          after: ["HARUKA: Wonderful! Here is the Koji Badge."] } },
      { id: "tka_leader_post", x: 7, y: 5, sprite: "tk_haruka", dir: "down", move: "still", showIf: "beat_haruka", talk: ["HARUKA: People in Japan have grown koji for over a thousand years. Spore makers called moyashi kept the best strains alive, and some still do.",
        "HARUKA: Koji comes from a wild mold that can make toxins. Over centuries of careful growing, our koji lost that ability. It's a tamed mold, like a dog is a tamed wolf!"] }] });

  // ======================= VALLEY OF THE KINGS, WINTER 1922 =======================
  // The Spore Gate in the BioLab reads the ancient spores of the Humongous Fungus and opens a path to the day a royal tomb was first opened.
  // Everyone blames a pharaoh's curse when the crew falls sick. Dr. Samira Nour, the dig's doctor, wants proof of what's really in there.
  room("eg_dighouse", { name: "Dig House Infirmary", w: 15, h: 12, wall: 4, doors: [7], heal: { map: "eg_dighouse", x: 7, y: 8 }, out: ["egypt", 5, 6],
    props: [{ k: "camp_cot", x: 0, y: 5 }, { k: "camp_cot", x: 0, y: 7 }, { k: "camp_cot", x: 0, y: 9 }, { k: "wash_basin", x: 3, y: 4 }, { k: "medicine_chest", x: 6, y: 6 },
      { k: "scope_table", x: 11, y: 4 }, { k: "evidence_board", x: 13, y: 4 }, { k: "mask_tray", x: 11, y: 7 }, { k: "water_jars", x: 14, y: 9 }],
    npcs: [{ id: "eg_samira_inf", x: 9, y: 7, sprite: "eg_samira", dir: "left", move: "still", script: "eg_samira", hideIf: "eg_gym_open" },
      { id: "eg_patient", x: 2, y: 8, sprite: "eg_digger", dir: "right", move: "still", talk: ["Cough... cough... I only carried baskets of rubble out of the tomb for two days.", "The men say the king is angry with us. Dr. Nour says kings don't make people cough. Dust does."], hideIf: "eg_gym_open" }],
    objects: [{ id: "eg_rest", x: 7, y: 6, sprite: null, script: "heal_free", arg: "You lie down on a camp cot while the dig's nurse looks after your mushrooms." }],
    signs: [{ x: 11, y: 4, text: "A brass microscope, glass slides and Dr. Nour's notebook. Tiny round spores are sketched on every page." },
      { x: 13, y: 4, text: "A board of sketches: the tomb's rooms, the baskets of food left for the king, and arrows that all point to one big question mark." },
      { x: 11, y: 7, text: "Cloth face masks and cotton gloves. Dr. Nour wants everyone who goes into the tomb to wear them." }] });
  room("eg_tent", { name: "Supply Tent", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["egypt", 24, 6],
    props: [{ k: "tent_counter", x: 0, y: 4 }, { k: "supply_shelf", x: 5, y: 3 }, { k: "water_jars", x: 10, y: 3 }, { k: "water_jars", x: 11, y: 3 }, { k: "brass_tray", x: 9, y: 6 }, { k: "basket_stack", x: 0, y: 7 }],
    npcs: [{ id: "eg_keeper", x: 1, y: 3, sprite: "eg_merchant", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "stim"] }] });
  room("eg_house", { name: "Village House", w: 12, h: 9, wall: 3, doors: [5, 6], out: ["egypt", 24, 18],
    props: [{ k: "mud_bench", x: 0, y: 3 }, { k: "brass_tray", x: 5, y: 5 }, { k: "water_jars", x: 11, y: 3 }, { k: "basket_stack", x: 10, y: 6 }],
    npcs: [{ id: "eg_house_n", x: 8, y: 4, sprite: "eg_grandma", dir: "down", move: "still", talk: ["My grandson Karim carries water for the diggers. Now people say the tomb is cursed, and his mother wants him to stay home!",
      "Curses... In my kitchen, bread left out too long grows green fur. Nobody calls that a curse. We call it mold."] }],
    signs: [{ x: 5, y: 5, text: "Small glasses of strong, sweet tea with fresh mint leaves. Still warm." }] });
  room("eg_labtomb", { name: "Lab Tomb", w: 14, h: 10, wall: 3, doors: [6, 7], dark: 0.1, out: ["egypt", 4, 18],
    props: [{ k: "plate_camera", x: 1, y: 3 }, { k: "pottery_table", x: 3, y: 3 }, { k: "mold_dishes", x: 9, y: 3 }, { k: "scope_table", x: 11, y: 3 }, { k: "pottery_table", x: 9, y: 6 }],
    npcs: [{ id: "eg_photo", x: 6, y: 5, sprite: "eg_photographer_m", dir: "down", move: "still", talk: ["This empty side tomb makes a perfect darkroom and lab. Cool, quiet, and no sand in the photographs!",
      "Every object in the royal tomb gets photographed, numbered and drawn before anyone moves it. It will take years. Maybe ten!"] }],
    signs: [{ x: 9, y: 3, text: "Glass dishes with round yellow-green mold colonies. A label in Dr. Nour's handwriting: \"Swab from the tomb doorway, day 3.\"" },
      { x: 3, y: 3, text: "Broken pottery being glued back together, piece by piece." }, { x: 1, y: 3, text: "A big wooden plate camera on a tripod. The photographer hides under a black cloth to focus it." }] });
  // the royal tomb: a sloping corridor, the antechamber full of treasure, and the burial chamber behind a plastered doorway
  room("eg_corridor", { name: "Royal Tomb: Corridor", w: 8, h: 16, wall: 3, doors: [3, 4], dark: 0.3, out: ["egypt", 16, 18],
    warps: [{ x: 3, y: 3, to: "eg_ante", tx: 8, ty: 10, face: "up" }, { x: 4, y: 3, to: "eg_ante", tx: 9, ty: 10, face: "up" }],
    props: [{ k: "spore_cloud", x: 5, y: 8 }, { k: "limestone_pile", x: 0, y: 12 }, { k: "limestone_pile", x: 7, y: 6 }],
    // clues: the A button works on the thing itself, from any side, and a twinkle marks each one until it's written down
    objects: [{ id: "eg_clue1", x: 5, y: 8, sprite: null, script: "eg_clue", arg: 1, glint: "eg_clue1", gx: 5.5, goy: 2 }, { id: "eg_clue1b", x: 6, y: 8, sprite: null, script: "eg_clue", arg: 1 }] });
  room("eg_burial", { name: "Royal Tomb: Burial Chamber", w: 16, h: 12, wall: 4, doors: [7, 8], dark: 0.3, out: ["eg_ante", 8, 5],
    props: [{ k: "gilded_shrine", x: 6, y: 4 }, { k: "sarcophagus", x: 1, y: 8 }, { k: "bat_ledge", x: 13, y: 4 }, { k: "spotted_wall", x: 1, y: 4 }, { k: "hunt_chest", x: 12, y: 8 }],
    objects: [{ id: "eg_clue3", x: 13, y: 5, sprite: null, script: "eg_clue", arg: 3, glint: "eg_clue3", gx: 13.5, gy: 4, goy: -4 }, { id: "eg_clue3b", x: 14, y: 5, sprite: null, script: "eg_clue", arg: 3 },
      { id: "eg_clue3c", x: 13, y: 4, sprite: null, script: "eg_clue", arg: 3 }, { id: "eg_clue3d", x: 14, y: 4, sprite: null, script: "eg_clue", arg: 3 }],
    signs: [{ x: 1, y: 4, text: "The painted walls are covered in small dark brown spots. Something grew here long ago, then died when the tomb dried out. The spots are still there today." },
      { x: 2, y: 4, text: "The painted walls are covered in small dark brown spots. Something grew here long ago, then died when the tomb dried out. The spots are still there today." },
      { x: 6, y: 5, text: "A gilded shrine as big as a room, covered in gold and blue faience. Inside it waits another shrine, and another, and another." },
      { x: 1, y: 8, text: "A stone sarcophagus of yellow quartzite. Nobody has lifted its heavy lid yet." }] });
  room("eg_ante", { name: "Royal Tomb: Antechamber", w: 18, h: 12, wall: 4, doors: [8, 9], dark: 0.25, out: ["eg_corridor", 3, 4],
    props: [{ k: "funeral_couch", x: 1, y: 4 }, { k: "food_boxes", x: 5, y: 4 }, { k: "guardian_statue", x: 7, y: 4 }, { k: "sealed_door", x: 8, y: 4 }, { k: "guardian_statue", x: 10, y: 4 },
      { k: "chariot_parts", x: 12, y: 4 }, { k: "alabaster_vases", x: 16, y: 4 }, { k: "alabaster_vases", x: 17, y: 4 }, { k: "hunt_chest", x: 1, y: 8 }, { k: "food_boxes", x: 14, y: 8 }, { k: "moldy_bread", x: 15, y: 8 }],
    warps: [door(8, 4, "eg_burial"), door(9, 4, "eg_burial")],
    objects: [{ id: "eg_clue2", x: 15, y: 8, sprite: null, script: "eg_clue", arg: 2, glint: "eg_clue2", goy: -2 }],   // on the moldy bread basket itself
    signs: [{ x: 1, y: 4, text: "A long gilded couch with sides shaped like tall animals. It has waited in the dark for more than 3,000 years." },
      { x: 12, y: 4, text: "The pieces of golden chariots, taken apart so they would fit down the corridor." },
      { x: 5, y: 4, text: "White wooden boxes of food for the king's journey: bread, meat and fruit. Sealed for over 3,000 years, then suddenly opened to warm, damp air." },
      { x: 7, y: 4, text: "A life-size guardian statue, black and gold, standing watch beside the sealed doorway." }] });
  {
    const R = layout(["################################", "################################", "##............NNNN............##", "##.BBBBBB.....NNNN....BBBBBB..##",
      "##.BBBBBB......==.....BBBBBB..##", "##.BBBBBB......==.....BBBBBB..##", "##...::........==.......::....##", "##...::..AA....==.......::....##", "##...::..AA....==.......::....##",
      "##...::........==.......::....##", "##...::........==.......::....##", "##==============================", "##==============================", "##..::....::...::.........:...##",
      "##..::....::...::.........:...##", "##BB::BB..::..SSSSS.....BB:BB.##", "##BBBBBB..::..SSSSS.....BBBBB.##", "##BBBBBB.BBBB.SSSSS.....BBBBB.##",
      "##.......BBBB.SSSSS...........##", "##..................wwwwwwwww.##", "##.wwwww............wwwwwwwww.##", "##............................##", "################################", "################################"]);
    put(R, [...span(14, 18, 15), [14, 16], [14, 17], [14, 18], [18, 16], [18, 17], [18, 18]], "o");   // the stairwell's walls; you go down the middle
    MR.MAPS.egypt = town({ id: "egypt", name: "Valley of the Kings, 1922", bg: "ground/egypt", rows: R, heal: { map: "eg_dighouse", x: 7, y: 8 }, route: true,
      tuft: "rockrose_tuft", tuftAlt: ["desert_grass_tuft"],
      enc: enc(62, [["aspergillus_flavus", 12], ["desert_truffle", 10], ["desert_shaggy_mane", 12], ["histoplasma", 6], ["aspergillus_fumigatus", 8]], [["histoplasma", 12], ["aspergillus_fumigatus", 10], ["desert_shaggy_mane", 8], ["aspergillus_flavus", 8]]),
      props: [{ k: "b_egdig", x: 3, y: 3 }, { k: "b_egtent", x: 22, y: 3 }, { k: "eg_figtree", x: 14, y: 2 }, { k: "b_eglabtomb", x: 2, y: 15 }, { k: "b_eggym", x: 9, y: 17 }, { k: "b_eghouse", x: 22, y: 15 },
        { k: "arrival_ring", x: 9, y: 7 }, { k: "date_palm", x: 2, y: 9 }, { k: "date_palm", x: 27, y: 8 }, { k: "tamarisk", x: 12, y: 5 }, { k: "tamarisk", x: 19, y: 8 },
        { k: "water_jars", x: 9, y: 5 }, { k: "lantern_pole", x: 14, y: 10 }, { k: "lantern_pole", x: 17, y: 13 }, { k: "mine_cart", x: 19, y: 13 }, { k: "donkey", x: 21, y: 9 },
        { k: "sand_sieve", x: 12, y: 13 }, { k: "basket_stack", x: 12, y: 14 }, { k: "limestone_pile", x: 19, y: 16 }, { k: "limestone_pile", x: 13, y: 19 }],
      warps: [door(5, 5, "eg_dighouse"), door(6, 5, "eg_dighouse"), door(24, 5, "eg_tent"), door(25, 5, "eg_tent"), door(4, 17, "eg_labtomb"), door(5, 17, "eg_labtomb"), door(24, 17, "eg_house"),
        door(15, 16, "eg_corridor"), door(16, 16, "eg_corridor"), door(17, 16, "eg_corridor"), door(10, 18, "eg_arena", { if: "eg_gym_open" }), door(11, 18, "eg_arena", { if: "eg_gym_open" }),
        { x: 31, y: 11, to: "eg_wadi", tx: 1, ty: 11, face: "right" }, { x: 31, y: 12, to: "eg_wadi", tx: 1, ty: 12, face: "right" }],
      triggers: [{ x: 9, y: 7, script: "eg_ring" }, { x: 10, y: 7, script: "eg_ring" }],
      objects: node("egypt", 14, 3).concat([10, 11].map((x) => ({ id: "eg_gymlock" + x, x, y: 18, sprite: null, script: "locked_door", hideIf: "eg_gym_open",
        arg: "A heavy wooden gate in the cliff, tied shut. A note says: TOMB HALL CLOSED. SEE DR. NOUR AT THE DIG HOUSE." }))),
      npcs: [{ id: "eg_director", x: 18, y: 6, sprite: "eg_director", dir: "down", move: "still", script: "eg_director" },
        { id: "eg_foreman", x: 11, y: 14, sprite: "eg_foreman", dir: "right", move: "still", talk: ["REIS MAHMOUD: I am the reis, the foreman of the diggers. My crew cleared the steps of this tomb. Sixteen steps down, then a sealed door.",
          "REIS MAHMOUD: They say a water boy found the very first step. Now half my men are coughing, and the other half won't go in.", "REIS MAHMOUD: Dr. Nour tells us: bring me what you see, not what you fear. I like that."] },
        { id: "eg_karim", x: 8, y: 13, sprite: "eg_waterboy", dir: "down", move: "wander", talk: ["KARIM: Water! Cool water for the diggers! Want some?", "KARIM: People say I found the first step of the tomb. I only tripped on it! Now I carry water to everyone who goes down."] },
        { id: "eg_tr1", x: 28, y: 13, sprite: "eg_digger", dir: "left", move: "still", trainer: T("Yusuf", "Digger", [["desert_truffle", 66], ["desert_shaggy_mane", 67]], 1300,
          "We dig with baskets and soft brushes, very gently. Battling is the opposite!", "Gently, I said! Ha. You win.") },
        { id: "eg_tr2", x: 7, y: 20, sprite: "eg_photographer_f", dir: "up", move: "still", trainer: T("Evelyn", "Photographer", [["histoplasma", 66], ["aspergillus_flavus", 67], ["desert_shaggy_mane", 67]], 1300,
          "Hold still, I need a photograph of your team for the record. Actually... let's battle!", "That one's going in the album.") }],
      signs: [{ x: 13, y: 6, text: "VALLEY OF THE KINGS, EGYPT. WINTER, 1922. For about 500 years, the kings of ancient Egypt were buried in tombs cut into these cliffs." },
        { x: 20, y: 13, text: "EAST: EAST: THE DRY WADI. Rock-rose and desert scrub grow in the old stream bed." }] });
    MR.MAPS.egypt.signs.forEach((s) => { const r = MR.MAPS.egypt.rows; r[s.y] = r[s.y].slice(0, s.x) + "S" + r[s.y].slice(s.x + 1); });
  }
  {
    const R = layout(["################################", "################################", "##............................##", "##.wwwwwwww...................##",
      "##.wwwwwwww...........RRR.....##", "##.wwwwwwww...........RRR.....##", "##............................##", "##....::::::::::::............##", "##....::::::::::::............##",
      "##....::........::..wwwwwwww..##", "##....::........::..wwwwwwww..##", "::::::::........::..wwwwwwww..##", "::::::::..RRRR..::..wwwwwwww..##", "##........RRRR..::............##",
      "##........RRRR..::............##", "##..............::::::::::::::##", "##..............::::::::::::::##", "##..wwwwwwwww.................##", "##..wwwwwwwww.................##",
      "##..wwwwwwwww......wwwww.RRR..##", "##..wwwwwwwww......wwwww.RRR..##", "##............................##", "################################", "################################"]);
    MR.MAPS.eg_wadi = town({ id: "eg_wadi", name: "Dry Wadi", music: "route", bg: "ground/eg_wadi", rows: R, heal: { map: "eg_dighouse", x: 7, y: 8 }, route: true,
      tuft: "rockrose_tuft", tuftAlt: ["desert_grass_tuft"],
      enc: enc(64, [["desert_truffle", 12], ["desert_shaggy_mane", 14], ["aspergillus_flavus", 10], ["aspergillus_fumigatus", 8]], [["histoplasma", 14], ["desert_shaggy_mane", 10], ["aspergillus_fumigatus", 10]]),
      props: [{ k: "date_palm", x: 26, y: 2 }, { k: "tamarisk", x: 18, y: 6 }, { k: "tamarisk", x: 4, y: 13 }, { k: "limestone_pile", x: 29, y: 15 }, { k: "basket_stack", x: 9, y: 7 }],
      warps: [{ x: 0, y: 11, to: "egypt", tx: 30, ty: 11, face: "left" }, { x: 0, y: 12, to: "egypt", tx: 30, ty: 12, face: "left" }],
      npcs: [{ id: "egw_t1", x: 17, y: 13, sprite: "eg_cameldriver", dir: "left", move: "still", trainer: T("Hassan", "Camel Driver", [["desert_shaggy_mane", 67], ["desert_truffle", 68]], 1340,
          "My camels carry the dig's supplies from the Nile. They don't like mold either.", "Even my camels saw that coming.") },
        { id: "egw_t2", x: 23, y: 16, sprite: "eg_botanist", dir: "up", move: "still", trainer: T("Clara", "Botanist", [["aspergillus_flavus", 67], ["aspergillus_fumigatus", 68], ["histoplasma", 68]], 1360,
          "Everything out here hides from the sun. Even the molds hide in the shade of the rocks!", "Back to my plant press, then.") }],
      signs: [{ x: 8, y: 6, text: "A dry stream bed, called a wadi. It may rain here only once every few years, and then the water floods through all at once." }] });
    put(MR.MAPS.eg_wadi.rows, [[8, 6]], "S");
  }

  // ======================= ALBA, PIEDMONT =======================
  station("al_station", "Alba Ranger Station", ["alba", 5, 6], "al_nurse", "al_heal_counter", {
    props: [{ k: "hazel_barrels", x: 0, y: 4 }, { k: "dog_bed", x: 2, y: 8 }, { k: "herb_pots", x: 12, y: 9 }],
    npcs: [{ id: "al_st_hiker", x: 10, y: 8, sprite: "al_hiker", dir: "left", move: "still", talk: ["Truffles grow underground, on the roots of oaks, hazels, poplars and lindens.", "You can't see them. You have to smell them. Or bring a very good dog."] }] });
  room("al_market", { name: "Truffle Market", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["alba", 25, 6],
    props: [{ k: "truffle_counter", x: 0, y: 4 }, { k: "jar_shelf", x: 5, y: 3 }, { k: "hazel_barrels", x: 10, y: 3 }, { k: "hazel_barrels", x: 10, y: 6 }],
    npcs: [{ id: "al_seller", x: 1, y: 3, sprite: "al_seller", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "warm_pack", "stim"] },
      { id: "al_buyer", x: 8, y: 6, sprite: "al_chef", dir: "left", move: "still", talk: ["CHEF: White truffles almost never grow on farms. Nearly every one is found wild, by a hunter and a dog.", "CHEF: That's why one the size of an egg can cost more than a bicycle!"] }] });
  room("al_tower", { name: "Truffle Museum", w: 12, h: 12, wall: 4, doors: [5, 6], out: ["alba", 15, 6],
    props: [{ k: "truffle_case", x: 0, y: 4 }, { k: "vineyard_painting", x: 3, y: 4 }, { k: "truffle_case", x: 0, y: 7 }, { k: "dog_bed", x: 10, y: 9 }, { k: "truffle_case", x: 8, y: 6 }],
    npcs: [{ id: "al_curator", x: 6, y: 6, sprite: "al_curator", dir: "down", move: "still", talk: ["These towers were built by rich families hundreds of years ago. People used to call Alba the city of a hundred towers!", "Hunters used to take pigs to find truffles. Pigs love truffles... a little too much. They eat them! Dogs are easier to train, and they share."] }],
    signs: [{ x: 0, y: 4, text: "A small truffle spade, an oil lantern and a leather leash. Hunters often go out at night, so nobody can follow them to their secret spots." },
      { x: 3, y: 4, text: "A painting of the Langhe hills: rows of grapevines, hazel groves and oak woods." },
      { x: 0, y: 7, text: "A truffle is a fungus that partners with tree roots, like a mushroom that never comes up. It smells strong so animals will dig it up, eat it and spread its spores." },
      { x: 8, y: 6, text: "A plaster copy of a giant white truffle, Tuber magnatum. The biggest ones ever found weighed more than a kilogram." }] });
  room("al_house", { name: "Farmhouse Kitchen", w: 12, h: 9, wall: 3, doors: [5, 6], out: ["alba", 26, 18],
    props: [{ k: "iron_stove", x: 0, y: 3 }, { k: "pasta_table", x: 4, y: 5 }, { k: "hazel_barrels", x: 10, y: 3 }, { k: "dog_bed", x: 10, y: 7 }],
    npcs: [{ id: "al_cook", x: 7, y: 4, sprite: "al_chef", dir: "down", move: "still", talk: ["CHEF: Fresh egg pasta, butter, and a white truffle shaved over the top. That's all you need!", "CHEF: Heat would ruin the smell, so we shave it on raw, right at the table."] }],
    signs: [{ x: 4, y: 5, text: "Fresh yellow pasta on a wooden board, ready to cut into thin ribbons called tajarin." }] });
  {
    const R = layout(["################################", "################################", "##............................##", "##.BBBBBB.....BBB.....BBBBBBB.##",
      "##.BBBBBB.....BBB.....BBBBBBB.##", "##.BBBBBB.....BBB.....BBBBBBB.##", "##...::........==.......::....##", "##...::........==.......::....##", "##...::....PPPPPPPPPP...::....##",
      "##...::....PPPPPPPPPP...::....##", "##...::....PPPPPPPPPP...::....##", "##=========PPPPPPPPPP===========", "##=========PPPPPPPPPP===========", "##..::.....PPPPPPPPPP.....:...##",
      "##..::.....PPPPPPPPPP.....:...##", "##..::.....PPPPPPPPPP...BBBBB.##", "##.BBBB..www...::.......BBBBB.##", "##.BBBB..www...::.......BBBBB.##",
      "##............NNNN............##", "##............NNNN............##", "##wwwwwwwwww........wwwwwwwwww##", "##wwwwwwwwww........wwwwwwwwww##", "################################", "################################"]);
    MR.MAPS.alba = town({ id: "alba", name: "Alba", bg: "ground/alba", rows: R, heal: { map: "al_station", x: 7, y: 8 }, route: true, tuft: "oakleaf_tuft", tuftAlt: ["crocus_tuft"],
      enc: enc(68, [["summer_truffle", 12], ["caesars_amanita", 10], ["red_cage", 10], ["noble_rot", 10], ["hat_thrower", 10], ["lasso_fungus", 6]], [["noble_rot", 10], ["red_cage", 10], ["lasso_fungus", 10], ["summer_truffle", 8]]),
      props: [{ k: "b_alstation", x: 3, y: 3 }, { k: "b_altower", x: 14, y: 3 }, { k: "b_almarket", x: 22, y: 3 }, { k: "b_algym", x: 3, y: 16 }, { k: "b_alhouse", x: 24, y: 15 }, { k: "al_oak", x: 14, y: 18 },
        { k: "al_fountain", x: 15, y: 9 }, { k: "cafe_set", x: 12, y: 14 }, { k: "cafe_set", x: 18, y: 14 }, { k: "iron_lamp", x: 10, y: 10 }, { k: "iron_lamp", x: 21, y: 13 },
        { k: "young_oak", x: 9, y: 6 }, { k: "linden", x: 19, y: 6 }, { k: "poplar", x: 2, y: 7 }, { k: "poplar", x: 29, y: 8 }, { k: "hazel_bush", x: 8, y: 13 }, { k: "hazel_bush", x: 23, y: 13 },
        { k: "vine_row", x: 7, y: 9 }, { k: "herb_pots", x: 22, y: 6 }, { k: "bicycle", x: 9, y: 4 }, { k: "young_oak", x: 26, y: 9 }],
      warps: [door(5, 5, "al_station"), door(6, 5, "al_station"), door(25, 5, "al_market"), door(15, 5, "al_tower"), door(26, 17, "al_house"),
        door(4, 17, "al_arena"), door(5, 17, "al_arena"), { x: 31, y: 11, to: "al_woods", tx: 1, ty: 11, face: "right" }, { x: 31, y: 12, to: "al_woods", tx: 1, ty: 12, face: "right" }],
      objects: node("alba", 14, 19),
      npcs: [{ id: "al_guide", x: 13, y: 12, sprite: "al_guide", dir: "down", move: "still", talk: ["Benvenuto! Welcome to Alba, the white truffle town.", "Every autumn the whole town smells like truffles. The truffle market is up north, and Nonna Rosa's walled grove is in the southwest corner."] },
        { id: "al_chef_town", x: 19, y: 10, sprite: "al_chef", dir: "left", move: "wander", talk: ["CHEF: Did you know truffle hunters keep their spots secret their whole lives?", "CHEF: Nonna Rosa won't even tell her own grandchildren!"] },
        { id: "al_tr1", x: 25, y: 19, sprite: "al_hunter_m", dir: "left", move: "still", trainer: T("Marco", "Truffle Hunter", [["summer_truffle", 70], ["caesars_amanita", 71]], 1420,
          "My dog found three truffles this morning. Now I'm looking for a battle!", "My dog is better at this than I am.") },
        { id: "al_tr2", x: 8, y: 19, sprite: "al_mycologist", dir: "right", move: "still", trainer: T("Giulia", "Mycologist", [["red_cage", 70], ["lasso_fungus", 71], ["hat_thrower", 71]], 1440,
          "The woods east of town are full of porcini this year. Want to see what else grows here?", "Okay, okay. Go see Nonna Rosa.") }],
      signs: [{ x: 13, y: 6, text: "ALBA, PIEDMONT, ITALY. A town of red brick towers, hazelnuts and the famous white truffle." },
        { x: 7, y: 15, text: "NONNA ROSA'S TRUFFLE GROVE. Night visits only. Bring a good nose." }, { x: 28, y: 13, text: "EAST: EAST: THE TRUFFLE WOODS." }] });
    put(MR.MAPS.alba.rows, [[13, 6], [7, 15], [28, 13]], "S");
  }
  {
    const R = layout(["################################", "################################", "##............................##", "##.wwww..................wwwww##",
      "##.wwww..................wwwww##", "##.wwww.::::::::::::::::.wwwww##", "##.wwww.::::::::::::::::.wwwww##", "##.wwww.::............::.wwwww##", "##.wwww.::............::.wwwww##",
      "##.wwww.::..~~.wwwwww.::.wwwww##", "##......::..~~.wwwwww.::.wwwww##", "::::::::::..::.wwwwww.::.wwwww##", "::::::::::..::.wwwwww.::......##", "##..........~~.wwwwww.::......##",
      "##..........~~.wwwwww.::......##", "##.wwwwwwww.~~........::......##", "##.wwwwwwww.~~........::......##", "##.wwwwwwww.~~........::::::::##", "##.wwwwwwww.~~.wwwwww.::::::::##",
      "##.wwwwwwww.~~.wwwwww.........##", "##.wwwwwwww.~~.wwwwww.........##", "##..........~~................##", "################################", "################################"]);
    MR.MAPS.al_woods = town({ id: "al_woods", name: "Truffle Woods", music: "route", bg: "ground/al_woods", rows: R, heal: { map: "al_station", x: 7, y: 8 }, route: true, tuft: "oakleaf_tuft", tuftAlt: ["crocus_tuft"],
      enc: enc(70, [["white_truffle", 4], ["black_truffle", 8], ["summer_truffle", 12], ["caesars_amanita", 10], ["hat_thrower", 8], ["lasso_fungus", 8]], [["black_truffle", 8], ["white_truffle", 4], ["red_cage", 10], ["lasso_fungus", 10]]),
      props: [{ k: "young_oak", x: 9, y: 3 }, { k: "linden", x: 17, y: 3 }, { k: "poplar", x: 24, y: 9 }, { k: "hazel_bush", x: 3, y: 12 }, { k: "hazel_bush", x: 26, y: 21 }, { k: "young_oak", x: 26, y: 14 }],
      warps: [{ x: 0, y: 11, to: "alba", tx: 30, ty: 11, face: "left" }, { x: 0, y: 12, to: "alba", tx: 30, ty: 12, face: "left" }],
      npcs: [{ id: "alw_t1", x: 16, y: 7, sprite: "al_hunter_m", dir: "down", move: "still", trainer: T("Beppe", "Truffle Hunter", [["black_truffle", 71], ["summer_truffle", 72]], 1460,
          "Shh! My dog is working. Fine, a quick battle.", "Don't follow me home. My spots are secret!") },
        { id: "alw_t2", x: 27, y: 17, sprite: "al_hazelfarmer", dir: "left", move: "still", trainer: T("Chiara", "Hazel Farmer", [["caesars_amanita", 71], ["noble_rot", 72], ["red_cage", 72]], 1460,
          "Hazel trees and truffles help each other underground. The tree shares sugar, and the truffle brings water and minerals. Like my team!", "My hazels are still the best.") }],
      signs: [] });
  }

  // ======================= PARIS =======================
  station("pa_station", "Paris Ranger Station", ["paris", 5, 6], "pa_nurse", "pa_heal_counter", {
    props: [{ k: "pa_bench", x: 0, y: 8 }, { k: "green_chair", x: 12, y: 8 }],
    npcs: [{ id: "pa_st_n", x: 10, y: 8, sprite: "pa_student", dir: "left", move: "still", talk: ["The white button mushroom in every supermarket has a French name: champignon de Paris, the Paris mushroom.", "In the 1800s, growers farmed it in the old stone quarries under the city. Cool, dark and damp all year round!"] }] });
  room("pa_cheese", { name: "Cheese Shop", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["paris", 24, 6],
    props: [{ k: "cheese_counter", x: 0, y: 4 }, { k: "cheese_rack", x: 9, y: 3 }, { k: "cheese_rack", x: 9, y: 6 }],
    npcs: [{ id: "pa_cheesemonger", x: 1, y: 3, sprite: "pa_cheesemonger", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "stim"] }],
    signs: [{ x: 9, y: 3, text: "Wheels of cheese aging on wooden boards. The blue veins in blue cheese are a mold, Penicillium roqueforti. The soft white rind on Camembert is another, Penicillium camemberti." }] });
  room("pa_institute", { name: "Spore Institute", w: 18, h: 13, wall: 3, doors: [8, 9], out: ["paris", 5, 17],
    props: [{ k: "swan_bench", x: 1, y: 4 }, { k: "brass_scope", x: 5, y: 4 }, { k: "mold_cabinet", x: 11, y: 3 }, { k: "tall_bookcase", x: 15, y: 3 }, { k: "swan_bench", x: 1, y: 8 }, { k: "swan_bench", x: 13, y: 8 }],
    npcs: [{ id: "pa_sci", x: 8, y: 6, sprite: "pa_scientist", dir: "down", move: "still", talk: ["In the 1860s, scientists still argued: do germs and molds appear out of nothing, or do they only come from other germs?",
      "Louis Pasteur boiled broth in flasks with long, curving necks. Air could get in, but dust and spores got stuck in the bend.", "The broth stayed clear. Tip a flask so the broth touches the dusty neck, and it goes cloudy in days! Some of his flasks are still clear today."] }],
    signs: [{ x: 1, y: 4, text: "Swan-neck flasks of broth, still clear. Their long curved necks catch dust and spores before they reach the broth." },
      { x: 11, y: 3, text: "Glass dishes of molds from cheese cellars and old quarries, each one labeled with where it was found." }, { x: 5, y: 4, text: "A brass microscope. Under it, a blue cheese mold shows tiny brushes of spores. Penicillium means \"little paintbrush\" in Latin." }] });
  room("pa_house", { name: "Apartment", w: 12, h: 9, wall: 3, doors: [5, 6], out: ["paris", 26, 17],
    props: [{ k: "marble_fireplace", x: 1, y: 3 }, { k: "grand_piano", x: 8, y: 4 }, { k: "tall_bookcase", x: 4, y: 3 }],
    npcs: [{ id: "pa_house_n", x: 6, y: 6, sprite: "pa_resident", dir: "down", move: "still", talk: ["My great-grandfather grew mushrooms in the quarries under this very street.", "Then the city dug the Metro, and the tunnels got too warm and dry. Most growers moved out to old caves in the Loire Valley."] }],
    signs: [{ x: 8, y: 4, text: "A shiny black grand piano with a book of songs open on it." }] });
  {
    const R = layout(["################################", "################################", "##............NNNN............##", "##.BBBBBB.....NNNN....BBBBBB..##",
      "##.BBBBBB......==.....BBBBBB..##", "##.BBBBBB......==.....BBBBBB..##", "##...::........==.......::....##", "##...::....PPPPPPPPPP...::....##", "##...::....PPPPPPPPPP...::....##",
      "##...::....PPPPPPPPPP...::....##", "##...::........==.......::....##", "##==============================", "##==============================", "##...:.....PPPPPPPPPP.....::..##",
      "##BBBBBBB..PPPPPPPPPP...BBBBBB##", "##BBBBBBB..PPPPPPPPPP...BBBBBB##", "##BBBBBBB.....BBBB......BBBBBB##", "##.......wwww.BBBB.wwww.......##",
      "##.......wwww......wwww.......##", "##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "################################", "################################"]);
    put(R, [[30, 19], [31, 19], [30, 20], [31, 20], [30, 21], [31, 21]], "T");
    MR.MAPS.paris = town({ id: "paris", name: "Paris", bg: "ground/paris", rows: R, heal: { map: "pa_station", x: 7, y: 8 }, route: true, tuft: "dandelion_tuft", tuftAlt: ["daisy_tuft"],
      enc: enc(72, [["horse_mushroom", 12], ["crack_top_agaricus", 12], ["cannonball", 10], ["zombie_fly", 10], ["giant_polypore", 8], ["dutch_elm", 6]], [["zombie_fly", 10], ["white_cheese_polypore", 10], ["cannonball", 8], ["giant_polypore", 8]]),
      props: [{ k: "b_pastation", x: 3, y: 3 }, { k: "b_pacheese", x: 23, y: 3 }, { k: "pa_plane", x: 14, y: 2 }, { k: "b_painstitute", x: 2, y: 14 }, { k: "b_pagym", x: 14, y: 16 }, { k: "b_pahouse", x: 24, y: 14 },
        { k: "flower_cart", x: 18, y: 8 }, { k: "pa_fountain", x: 18, y: 14 }, { k: "cafe_wicker", x: 11, y: 14 },
        { k: "paris_lamp", x: 10, y: 10 }, { k: "paris_lamp", x: 21, y: 10 }, { k: "paris_lamp", x: 10, y: 13 }, { k: "paris_lamp", x: 22, y: 13 },
        { k: "plane_young", x: 7, y: 7 }, { k: "plane_young", x: 27, y: 8 }, { k: "pa_bench", x: 3, y: 18 }, { k: "pa_bench", x: 25, y: 18 }, { k: "iron_railing", x: 6, y: 18 }, { k: "iron_railing", x: 22, y: 18 }],
      warps: [door(5, 5, "pa_station"), door(6, 5, "pa_station"), door(24, 5, "pa_cheese"), door(5, 16, "pa_institute"), door(26, 16, "pa_house"), door(27, 16, "pa_house"),
        door(15, 17, "pa_arena"), door(16, 17, "pa_arena"), { x: 31, y: 11, to: "pa_quarry", tx: 1, ty: 10, face: "right" }, { x: 31, y: 12, to: "pa_quarry", tx: 1, ty: 11, face: "right" }],
      objects: node("paris", 14, 3),
      npcs: [{ id: "pa_guide", x: 18, y: 17, sprite: "pa_guide", dir: "left", move: "still", talk: ["The little stone building there leads down into the old quarries. Bastien grows his mushrooms down there, the old way.",
          "There are about 300 kilometers of tunnels under Paris. Builders dug out the limestone to build the city above!", "In the 1780s, the bones of millions of people were moved down there from crowded cemeteries. That part is called the Catacombs. Please be respectful down there."] },
        { id: "pa_kid", x: 9, y: 12, sprite: "pa_kid", dir: "right", move: "wander", talk: ["Fairy rings pop up in the park after rain. Mama says never to eat them. Some look-alikes are poisonous."] },
        { id: "pa_tr1", x: 25, y: 8, sprite: "pa_cheesemaker", dir: "left", move: "still", trainer: T("Amélie", "Cheese Maker", [["roquefort_mold", 74], ["camembert_mold", 75]], 1500,
          "Good cheese needs good mold. Want to see mine?", "Magnifique! You win.") },
        { id: "pa_tr2", x: 6, y: 9, sprite: "pa_microbiologist", dir: "right", move: "still", trainer: T("Louis", "Microbiologist", [["zombie_fly", 74], ["dutch_elm", 75], ["cannonball", 75]], 1500,
          "I keep my flasks spotless. Let's see if your team is as tidy.", "Germs come from germs, and wins come from training!") }],
      signs: [{ x: 13, y: 6, text: "PARIS, FRANCE. The city that gave the button mushroom its name, and where swan-neck flasks showed that germs come from germs." },
        { x: 19, y: 16, text: "THE QUARRIES. Mushroom farm and Catacombs below. Follow the black line!" }, { x: 29, y: 13, text: "EAST: TO THE OLD QUARRY TUNNELS." }] });
    put(MR.MAPS.paris.rows, [[13, 6], [19, 16], [29, 13]], "S");
  }
  {
    // walkable tiles traced from the painted tunnels (Dec 30 rework: every passage at least 2 tiles wide, the beds in the side room only)
    const R = layout(["################################", "################################", "################################", "################################", "####........................####", "####.....................www####", "####..#######...#########www####", "####..#######...#########www####", "####..#######...#########www####", "####..#######...#########www####", "SS....###www.....mmmm.###...####", "SS....###www..........###...####", "####..###www.....mmmm.###...####", "####ww#######...#########...####", "####ww#######...#########...####", "####ww#######...#########...####", "####ww#######...#########...####", "####ww......................####", "#####......................#####", "################################", "################################", "################################", "################################", "################################"]);
    MR.MAPS.pa_quarry = town({ id: "pa_quarry", name: "Old Quarry Tunnels", music: "route", bg: "ground/pa_quarry", rows: R, heal: { map: "pa_station", x: 7, y: 8 }, route: true, dark: 0.2, outdoor: false, banner: true,
      enc: enc(74, [["button_mushroom", 14], ["roquefort_mold", 10], ["camembert_mold", 10], ["lascaux_mold", 6], ["white_cheese_polypore", 8]], [["button_mushroom", 12], ["lascaux_mold", 10], ["roquefort_mold", 8], ["camembert_mold", 8]]),
      warps: [{ x: 0, y: 10, to: "paris", tx: 30, ty: 11, face: "left" }, { x: 0, y: 11, to: "paris", tx: 30, ty: 12, face: "left" }],
      npcs: [{ id: "paq_farmer", x: 15, y: 11, sprite: "pa_grower", dir: "right", move: "still", talk: ["These long beds are horse manure and straw. Mushroom growers piled them up down here about 150 years ago.", "Button mushrooms love it: dark, damp and the same temperature in summer and winter."] },
        { id: "paq_t1", x: 13, y: 14, sprite: "pa_cataphile_m", dir: "right", move: "still", trainer: T("Théo", "Cataphile", [["button_mushroom", 75], ["white_cheese_polypore", 76]], 1520,
          "Explorers like me map the old tunnels. It's easy to get lost down here!", "I'd better check my map.") },
        { id: "paq_t2", x: 27, y: 12, sprite: "pa_cataphile_f", dir: "left", move: "still", trainer: T("Inès", "Cataphile", [["lascaux_mold", 75], ["crack_top_agaricus", 76], ["horse_mushroom", 76]], 1520,
          "Slime molds love these damp walls. So do I!", "Back to mapping, then.") }],
      signs: [] });
  }

  // ======================= TOKYO =======================
  station("tk_station", "Tokyo Ranger Station", ["tokyo", 5, 6], "tk_nurse", "tk_heal_counter", {
    props: [{ k: "plant_steps", x: 0, y: 4 }, { k: "vending", x: 1, y: 4 }],
    npcs: [{ id: "tk_st_n", x: 10, y: 8, sprite: "tk_traveler", dir: "left", move: "still", talk: ["In 2006, Japan's brewing society named a mold its national fungus: koji, Aspergillus oryzae.", "Miso, soy sauce, sake, rice vinegar... koji helps make all of them!"] }] });
  room("tk_miso", { name: "Miso & Koji Shop", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["tokyo", 24, 6],
    props: [{ k: "tk_counter", x: 0, y: 4 }, { k: "miso_barrels", x: 5, y: 3 }, { k: "koji_shelf", x: 10, y: 3 }, { k: "miso_barrels", x: 9, y: 6 }],
    npcs: [{ id: "tk_grandma", x: 1, y: 3, sprite: "tk_grandma", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "stim"] }],
    signs: [{ x: 5, y: 3, text: "Big cedar barrels of miso, weighed down with river stones. Soybeans, salt and koji rice, left to ferment for months or even years." },
      { x: 10, y: 3, text: "Trays of steamed rice covered in fluffy white koji mold. It breaks starch into sugar and protein into savory flavor." }] });
  room("tk_brewery", { name: "Sake Brewery", w: 18, h: 13, wall: 3, doors: [8, 9], out: ["tokyo", 5, 17],
    props: [{ k: "sake_tank", x: 1, y: 3 }, { k: "sake_tank", x: 4, y: 3 }, { k: "rice_steamer", x: 8, y: 3 }, { k: "brew_tools", x: 14, y: 3 }, { k: "koji_shelf", x: 14, y: 7 }, { k: "sake_tank", x: 1, y: 8 }],
    npcs: [{ id: "tk_brewer", x: 10, y: 6, sprite: "tk_brewer", dir: "down", move: "still", talk: ["Sake needs two fungi. Koji mold turns the rice starch into sugar. Then yeast turns the sugar into alcohol.", "Both happen in the same tank at the same time. Brewers call it multiple parallel fermentation."] }],
    signs: [{ x: 1, y: 3, text: "A giant cedar tank, taller than a person. A ladder leans against its side." },
      { x: 14, y: 3, text: "Old wooden paddles and buckets, and a ball of cedar branches called a sugidama. Breweries hang a green one outside when the new sake is made. It turns brown as the sake ages." }] });
  room("tk_house", { name: "House", w: 12, h: 9, wall: 3, doors: [5, 6], out: ["tokyo", 27, 17],
    props: [{ k: "tatami_table", x: 4, y: 5 }, { k: "futon_shelf", x: 0, y: 3 }],
    npcs: [{ id: "tk_house_n", x: 8, y: 5, sprite: "tk_grandpa", dir: "left", move: "still", talk: ["Breakfast here is rice, miso soup and natto. Koji made the miso. Natto is made by a bacterium instead!", "The glowing mushrooms on Hachijo-jima? I saw them once. Little green lamps in the rain."] }],
    signs: [{ x: 4, y: 5, text: "A low table with a teapot and two cups of green tea." }] });
  {
    const R = layout(["################################", "################################", "##............NNNN............##", "##.BBBBBB.....NNNN....BBBBBB..##",
      "##.BBBBBB......PP.....BBBBBB..##", "##.BBBBBB......PP.....BBBBBB..##", "##...::........PP.......::....##", "##...::........PP.......::....##", "##...::........PP.......::....##",
      "##...::........PP.......::....##", "##...::........PP.......::....##", "##============================##", "##============================##", "##...:......::............:...##",
      "##BBBBBBB..BBBB..wwwww..BBBBB.##", "##BBBBBBB..BBBB..wwwww..BBBBB.##", "##BBBBBBB........wwwww..BBBBB.##", "##............................##",
      "##wwwwwwwwwwww....wwwwwwwwwwww##", "##~~~~~~~~~~~~~==~~~~~~~~~~~~~##", "##~~~~~~~~~~~~~==~~~~~~~~~~~~~##", "##~~~~~~~~~~~~~==~~~~~~~~~~~~~##", "################################", "################################"]);
    MR.MAPS.tokyo = town({ id: "tokyo", name: "Tokyo", bg: "ground/tokyo", rows: R, heal: { map: "tk_station", x: 7, y: 8 }, route: true, tuft: "ginkgo_tuft", tuftAlt: ["fern_tuft"],
      enc: enc(76, [["shimeji", 12], ["nameko", 12], ["koji", 10], ["green_cracking_russula", 10], ["weeping_milkcap", 10], ["split_gill", 10]], [["physarum", 10], ["split_gill", 10], ["nameko", 10], ["frog_chytrid", 6]]),
      props: [{ k: "b_tkstation", x: 3, y: 3 }, { k: "b_tkmiso", x: 22, y: 3 }, { k: "tk_ginkgo", x: 14, y: 2 }, { k: "b_tkbrewery", x: 2, y: 14 }, { k: "b_tkgym", x: 11, y: 14 }, { k: "b_tkhouse", x: 24, y: 14 },
        { k: "torii", x: 11, y: 8 }, { k: "ferry_pier", x: 13, y: 21 }, { k: "tk_stone_lantern", x: 13, y: 4 }, { k: "tk_stone_lantern", x: 18, y: 4 }, { k: "red_maple", x: 9, y: 7 }, { k: "ginkgo_young", x: 20, y: 7 },
        { k: "vending", x: 9, y: 5 }, { k: "paper_lantern", x: 21, y: 13 }, { k: "paper_lantern", x: 10, y: 13 }, { k: "plant_steps", x: 29, y: 16 }, { k: "red_maple", x: 27, y: 9 }],
      warps: [door(5, 5, "tk_station"), door(6, 5, "tk_station"), door(24, 5, "tk_miso"), door(25, 5, "tk_miso"), door(5, 16, "tk_brewery"), door(6, 16, "tk_brewery"), door(27, 16, "tk_house"), door(28, 16, "tk_house"),
        door(12, 15, "tk_arena"), door(13, 15, "tk_arena")],
      objects: node("tokyo", 14, 3).concat([15, 16].map((x) => ({ id: "tk_ferry" + x, x, y: 21, sprite: null, script: "tk_ferry" }))),
      npcs: [{ id: "tk_guide_town", x: 17, y: 12, sprite: "tk_townguide", dir: "down", move: "still", talk: ["Welcome to Tokyo! This old neighborhood still has a miso shop and a sake brewery.", "Haruka Mori grows the brewery's koji. Her koji room is the gym, right next to the brewery.", "The ferry at the pier goes to Hachijo-jima. It's part of Tokyo, even though it's an island almost 300 kilometers out at sea!"] },
        { id: "tk_tr1", x: 23, y: 12, sprite: "tk_farmer", dir: "left", move: "still", trainer: T("Yui", "Mushroom Farmer", [["shimeji", 78], ["nameko", 79]], 1580,
          "I grow shiitake on oak logs in my backyard! Want to see what they can do?", "I'll stick to growing them.") },
        { id: "tk_tr2", x: 9, y: 13, sprite: "tk_brewer", dir: "right", move: "still", trainer: T("Kenji", "Brewer", [["koji", 78], ["split_gill", 79], ["green_cracking_russula", 79]], 1580,
          "Molds and yeasts working together. That's brewing!", "Kanpai! You win.") }],
      signs: [{ x: 13, y: 10, text: "TOKYO, JAPAN. Koji is Japan's national fungus. You can taste it in miso, soy sauce and sake." },
        { x: 17, y: 18, text: "FERRY PIER. Ferry to Hachijo-jima, the island of glowing mushrooms." }] });
    put(MR.MAPS.tokyo.rows, [[13, 10], [17, 18]], "S"); put(MR.MAPS.tokyo.rows, [[13, 21], [14, 21], [15, 21], [16, 21]], ",");
  }
  {
    const R = layout(["################################", "################################", "##......................~~~~~.##", "##.www..................~~~~~.##",
      "##.www.::::::::::::::...~~~~~.##", "##.www.::::::::::::::...~~~~~.##", "##.www.::..........::.........##", "##.www.::.wwwwwwww.::.wwwwwww.##", "##.www.::..........::.wwwwwww.##",
      "##.www.::...RRRR...::.wwwwwww.##", "##.....::...RRRR...::.....RRR.##", ":::::::::...RRRR...::.....RRR.##", ":::::::::..........::.....RRR.##", "##........wwwwwwww.::.........##",
      "##........wwwwwwww.::.........##", "##........wwwwwwww.::.........##", "##........wwwwwwww.::.........##", "##........wwwwwwww.::::::::::.##", "##.RRR....wwwwwwww.::::::::::.##",
      "##.RRR........................##", "##....................wwwwwww.##", "##....................wwwwwww.##", "################################", "################################"]);
    MR.MAPS.tk_glow = town({ id: "tk_glow", name: "Hachijo-jima Glow Forest", music: "route", bg: "ground/tk_glow", rows: R, heal: { map: "tk_station", x: 7, y: 8 }, route: true, tuft: "fern_tuft", tuftAlt: ["ginkgo_tuft"],
      enc: enc(78, [["poison_fire_coral", 4], ["physarum", 10], ["frog_chytrid", 8], ["green_cracking_russula", 8], ["weeping_milkcap", 8]], [["lux_coeli", 10], ["tsukiyotake", 12], ["physarum", 8], ["frog_chytrid", 8], ["poison_fire_coral", 3]]),
      props: [{ k: "tree_fern", x: 22, y: 5 }, { k: "tree_fern", x: 7, y: 19 }, { k: "fallen_log", x: 12, y: 6 }, { k: "fallen_log", x: 24, y: 13 }, { k: "tree_fern", x: 28, y: 18 }],
      warps: [{ x: 0, y: 11, to: "tokyo", tx: 15, ty: 20, face: "up" }, { x: 0, y: 12, to: "tokyo", tx: 16, ty: 20, face: "up" }],
      npcs: [{ id: "tk_nightguide", x: 21, y: 11, sprite: "tk_guide", dir: "left", move: "still", talk: ["Come back after dark! In the rainy season, little mushrooms on the dead palm leaves here glow green.",
          "Locals call them hato-no-hi, pigeon's fire. Another kind grows on old chinquapin logs. Scientists named it Mycena lux-coeli: light of heaven.", "Nobody knows for sure why they glow. Maybe the light calls in insects that carry their spores around."] },
        { id: "tkg_t1", x: 9, y: 4, sprite: "tk_nighthiker", dir: "down", move: "still", trainer: T("Aoi", "Night Hiker", [["lux_coeli", 79], ["tsukiyotake", 80]], 1620,
          "Lights off, eyes open! The mushrooms are the only lamps out here.", "Even in the dark, you shine.") },
        { id: "tkg_t2", x: 25, y: 16, sprite: "tk_ranger", dir: "left", move: "still", trainer: T("Ren", "Island Ranger", [["physarum", 79], ["frog_chytrid", 80], ["poison_fire_coral", 80]], 1620,
          "I protect this forest. Battling keeps me sharp.", "Please stay on the path, okay?") }],
      signs: [] });
  }

  // ======================= TRANSYLVANIA =======================
  // A Saxon village under a castle crag, an old beech forest with a bat cave, and a bat scientist who dresses like a stage vampire.
  // The real story here is the bats: a cold-loving fungus, Pseudogymnoascus destructans, grows on them while they hibernate.
  gym("tr_arena", "Bat Cave", ["transylvania", 25, 9], { dark: 0.3,
    npcs: [{ id: "tra_t1", x: 12, y: 19, sprite: "tr_batbiologist", dir: "left", move: "still", trainer: T("Ioana", "Bat Biologist", [["white_nose", 85], ["dead_mans_fingers", 86]], 1720,
        "Shh! Battles are loud. Let's keep this one quick.", "Okay. Now tiptoe, please.") },
      { id: "tra_t2", x: 3, y: 21, sprite: "cavediver_m", dir: "right", move: "still", trainer: T("Andrei", "Caver", [["devils_fingers", 85], ["white_nose", 86], ["spotted_bolete", 86]], 1720,
        "Wooden planks creak. Stone doesn't. Remember that in there!", "Mind your step past the sleepers.") },
      { id: "tra_leader", x: 7, y: 5, sprite: "tr_mirela", dir: "down", move: "still", hideIf: "beat_mirela",
        trainer: { name: "Dr. Mirela Lupu", cls: "Leader", team: [["white_nose", 87], ["death_cap", 87], ["dead_mans_fingers", 88], ["devils_fingers", 88], ["beefsteak_fungus", 89]], sight: 0, money: 8900, leader: "badge_wing", flag: "beat_mirela",
          before: ["DR. LUPU: Goooood evening... Ha! Don't worry. The cape is for the tourists. I'm a bat scientist.", "DR. LUPU: You crossed my cave without waking a single bat. They thank you. Now, let's battle!"],
          after: ["DR. LUPU: Splendid! The Wing Badge is yours. Wear it with a dramatic swish."] } },
      { id: "tra_leader_post", x: 7, y: 5, sprite: "tr_mirela", dir: "down", move: "still", showIf: "beat_mirela", talk: [
        "DR. LUPU: The bats in these caves carry a cold-loving fungus, Pseudogymnoascus destructans. It grows on their noses and wings while they hibernate.",
        "DR. LUPU: In North America it causes white-nose syndrome, which has killed millions of bats since 2006. Here in Europe, bats carry it too, but most of them survive.",
        "DR. LUPU: Why? That's what I'm trying to find out. So when you visit a cave, clean your boots and gear. Spores travel on people too."] }] });
  station("tr_station", "Transylvania Ranger Station", ["transylvania", 4, 6], "tr_nurse", "tr_heal_counter", {
    props: [{ k: "tile_stove", x: 0, y: 4 }, { k: "bat_desk", x: 10, y: 4 }, { k: "folk_chest", x: 1, y: 9 }],
    npcs: [{ id: "tr_st_n", x: 10, y: 7, sprite: "tr_batresearcher", dir: "up", move: "still", talk: ["Every winter we count the bats sleeping in the caves. Quietly, with our headlamps on red light.",
      "One bat can eat hundreds of insects in a night, like moths and mosquitoes. The farmers here are glad to have them."] }],
    o: { signs: [{ x: 10, y: 4, text: "A bat detector, a headlamp, notebooks and a box of tiny numbered rings. The detector turns bat calls, too high for people to hear, into clicks." }] } });
  room("tr_market", { name: "Village Market", w: 12, h: 9, wall: 3, doors: [5, 6], music: "town", out: ["transylvania", 15, 6],
    props: [{ k: "market_counter", x: 0, y: 4 }, { k: "garlic_shelf", x: 5, y: 3 }, { k: "folk_chest", x: 10, y: 6 }, { k: "haystack", x: 11, y: 3 }],
    npcs: [{ id: "tr_keeper", x: 1, y: 3, sprite: "tr_shopkeeper", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "stim"] }],
    signs: [{ x: 5, y: 3, text: "Braids of garlic, strings of red peppers and bunches of dried herbs. Everything here was grown in the village." }] });
  room("tr_castle", { name: "Castle Great Hall", w: 18, h: 13, wall: 4, doors: [8, 9], out: ["transylvania", 24, 6],
    props: [{ k: "armor_stand", x: 1, y: 4 }, { k: "armor_stand", x: 16, y: 4 }, { k: "candelabra", x: 5, y: 6 }, { k: "candelabra", x: 12, y: 6 },
      { k: "banquet_table", x: 2, y: 8 }, { k: "banquet_table", x: 13, y: 8 }, { k: "folk_chest", x: 15, y: 11 }],
    npcs: [{ id: "tr_keeper2", x: 11, y: 5, sprite: "tr_guide", dir: "down", move: "still", talk: ["GUIDE: Welcome to the great hall! Knights, feasts, a huge fireplace. And, of course, the bats in the attic.",
      "GUIDE: Everyone asks about vampires. The truth is cooler: some bats live more than 30 years, and they find food in the dark by listening to echoes."] }],
    signs: [{ x: 1, y: 4, text: "Old armor that once belonged to the castle's guards. Very heavy, and very drafty." },
      { x: 2, y: 8, text: "A long oak banquet table set with pewter plates. Tonight's menu, says a card: cabbage rolls, sausages and mushroom soup." },
      { x: 8, y: 3, text: "A woven wall hanging of a beech forest at night, full of tiny bats." }] });
  room("tr_house", { name: "Saxon House", w: 12, h: 9, wall: 3, doors: [5, 6], out: ["transylvania", 27, 18],
    props: [{ k: "tile_stove", x: 0, y: 3 }, { k: "folk_chest", x: 9, y: 3 }, { k: "banquet_table", x: 4, y: 5 }],
    npcs: [{ id: "tr_house_n", x: 8, y: 6, sprite: "tr_grandma", dir: "left", move: "still", talk: ["Our church has walls as thick as a castle's. In the old days, the whole village sheltered inside when raiders came.",
      "Now we only hide from tourists asking about vampires! Have some cake."] }],
    signs: [{ x: 9, y: 3, text: "A wooden chest painted with red tulips and blue flowers. It holds the family's best tablecloths." },
      { x: 0, y: 3, text: "A tall stove covered in green tiles. It stays warm all night." }] });
  {
    const R = layout(["################################", "#####################RBBBBBBBBR#", "##.......~~..........RBBBBBBBBR#", "##BBBBBB.~~..BBBBBB..RBBBBBBBBR#",
      "##BBBBBB.~~..BBBBBB..RRRRRRRRRR#", "##BBBBBB.~~..BBBBBB..RRRRRRRRRR#", "##..::...~~....::.............##", "##..::...~~....::.......BBBB..##", "##..::...~~.PPPPPPPP....BBBB..##",
      "##..::...~~.PPPPPPPP.....::...##", "##..::...~~.PPPPPPPP.....::...##", "##==========PPPPPPPP============", "##==========PPPPPPPP============", "##.::....~~.PPPPPPPP......:...##",
      "##.::....~~.PPPPPPPP......:...##", "##.::....~~.PPPPPPPP....BBBBB.##", "##NNNN...~~....::.......BBBBB.##", "##NNNN...~~..BBBBBB.....BBBBB.##", "##.......~~..BBBBBB...........##",
      "##.......~~..BBBBBB...........##", "##wwwwww.~~..........wwwwwwww.##", "##wwwwww.~~..........wwwwwwww.##", "################################", "################################"]);
    MR.MAPS.transylvania = town({ id: "transylvania", name: "Transylvania", bg: "ground/transylvania", rows: R, heal: { map: "tr_station", x: 7, y: 8 }, route: true,
      tuft: "beechleaf_tuft", tuftAlt: ["crocus_fern_tuft"],
      enc: enc(82, [["garlic_parachute", 12], ["platterful", 10], ["red_cracking_bolete", 10], ["blood_red_russula", 10], ["spiny_puffball", 10], ["beefsteak_fungus", 8]], [["dead_mans_fingers", 10], ["devils_fingers", 8], ["white_nose", 8], ["platterful", 8]]),
      props: [{ k: "b_trstation", x: 2, y: 3 }, { k: "b_trmarket", x: 13, y: 3 }, { k: "tr_castle", x: 22, y: 1 }, { k: "b_trgym", x: 24, y: 7 }, { k: "tr_beech", x: 2, y: 16 },
        { k: "b_trchurch", x: 13, y: 17 }, { k: "b_trhouse", x: 24, y: 15 },
        { k: "hay_cart", x: 16, y: 9 }, { k: "tr_well", x: 13, y: 14 }, { k: "garlic_stand", x: 20, y: 8 }, { k: "haystack", x: 7, y: 14 }, { k: "tr_lantern", x: 11, y: 10 },
        { k: "tr_lantern", x: 20, y: 14 }, { k: "beech_young", x: 6, y: 7 }, { k: "dark_fir", x: 28, y: 9 }, { k: "wicker_fence", x: 6, y: 19 }, { k: "beech_log", x: 14, y: 20 }],
      warps: [door(4, 5, "tr_station"), door(5, 5, "tr_station"), door(15, 5, "tr_market"), door(16, 5, "tr_market"), door(25, 8, "tr_arena"), door(26, 8, "tr_arena"),
        door(27, 17, "tr_house"), door(28, 17, "tr_house"),
        { x: 31, y: 11, to: "tr_forest", tx: 1, ty: 11, face: "right" }, { x: 31, y: 12, to: "tr_forest", tx: 1, ty: 12, face: "right" }],
      objects: node("transylvania", 2, 17),
      npcs: [{ id: "tr_guide", x: 22, y: 8, sprite: "tr_guide", dir: "down", move: "still", script: "tr_tour" },
        { id: "tr_farmer", x: 21, y: 9, sprite: "tr_farmer", dir: "left", move: "still", talk: ["FARMER: Garlic keeps vampires away? Ha! I grow it because it sells.",
          "FARMER: In the beech woods grows a little mushroom that smells just like garlic. The garlic parachute! My grandmother put it in soup.",
          "FARMER: Dr. Lupu? She runs the gym in the cave below the castle. Dresses like a vampire, talks like a professor."] },
        { id: "tr_tr1", x: 21, y: 13, sprite: "hunter_beard", dir: "left", move: "still", trainer: T("Radu", "Shepherd", [["garlic_parachute", 82], ["platterful", 83]], 1660,
          "My sheep graze on the hills all summer. My mushrooms graze on old logs!", "Back to the flock, then.") },
        { id: "tr_tr2", x: 7, y: 18, sprite: "greenthumb_f", dir: "up", move: "still", trainer: T("Elena", "Forager", [["blood_red_russula", 83], ["red_cracking_bolete", 83], ["spiny_puffball", 84]], 1680,
          "The beech woods are full of mushrooms in autumn. Let me show you mine!", "Good hunting out there.") }],
      signs: [{ x: 11, y: 13, text: "TRANSYLVANIA, ROMANIA. Old beech forests, painted Saxon villages, and castles on rocky hills." },
        { x: 29, y: 10, text: "EAST: EAST: THE BEECH FOREST. The bat cave is closed to visitors from October to April." },
        { x: 15, y: 19, text: "A fortified church. Saxon villagers built thick walls around their churches so the whole village could shelter inside." },
        { x: 16, y: 19, text: "A fortified church. Saxon villagers built thick walls around their churches so the whole village could shelter inside." }] });
    put(MR.MAPS.transylvania.rows, [[11, 13], [29, 10]], "S");
  }
  {
    const R = layout(["###########RRRRRRRRRR###########", "###########RRRRRRRRRR###########", "##.........RRRRRRRRRR.....~~..##", "##.www.....RRRRmmRRRR.....~~ww##",
      "##.www.....RRRRmmRRRR.....~~ww##", "##.www:::::::::::.........~~ww##", "##.www:::::::::::.........~~ww##", "##.www::............::....~~ww##", "##.www::..wwwwwwww..::....~~ww##",
      "##....::..wwwwwwww..::....~~..##", "##....::..wwwwwwww..::....~~..##", "::::::::..wwwwwwww..::::::::::##", "::::::::..wwwwwwww..::::::::::##", "##........wwwwwwww..::....~~..##",
      "##........wwwwwwww..::....~~..##", "##..................::.www~~..##", "##..................::.www~~..##", "##....::::::::::::::::.www~~..##", "##....::::::::::::::::.www~~..##",
      "##.....................www~~..##", "##.wwwwwwwwww..........www~~..##", "##.wwwwwwwwww.............~~..##", "################################", "################################"]);
    MR.MAPS.tr_forest = town({ id: "tr_forest", name: "Carpathian Beech Forest", music: "route", bg: "ground/tr_forest", rows: R, heal: { map: "tr_station", x: 7, y: 8 }, route: true,
      tuft: "beechleaf_tuft", tuftAlt: ["crocus_fern_tuft"],
      enc: enc(84, [["death_cap", 6], ["panther_cap", 8], ["spotted_bolete", 10], ["beefsteak_fungus", 10], ["devils_fingers", 8], ["spiny_puffball", 8]], [["white_nose", 10], ["dead_mans_fingers", 10], ["death_cap", 6], ["garlic_parachute", 8]]),
      props: [{ k: "beech_young", x: 3, y: 13 }, { k: "dark_fir", x: 17, y: 19 }, { k: "beech_log", x: 13, y: 15 }, { k: "beech_young", x: 22, y: 9 }, { k: "dark_fir", x: 8, y: 2 }],
      warps: [{ x: 0, y: 11, to: "transylvania", tx: 30, ty: 11, face: "left" }, { x: 0, y: 12, to: "transylvania", tx: 30, ty: 12, face: "left" }],
      npcs: [{ id: "trf_ranger", x: 19, y: 7, sprite: "tr_ranger", dir: "down", move: "still", talk: ["RANGER: Some of these beech trees are hundreds of years old. Old forests like this are rare in Europe now.",
          "RANGER: See that red, tongue-shaped thing on the old oak by the stream? Beefsteak fungus. Cut it, and it even oozes red juice.", "RANGER: Tourists think it's a vampire's dinner. It's just a fungus, slowly rotting the oak's heartwood."] },
        { id: "trf_t1", x: 12, y: 6, sprite: "farmhand", dir: "up", move: "still", trainer: T("Mihai", "Woodcutter", [["beefsteak_fungus", 84], ["dead_mans_fingers", 85]], 1700,
          "I only cut the trees the forest service marks. The old giants stay!", "Timber! Oh, that was me falling.") },
        { id: "trf_t2", x: 22, y: 15, sprite: "mycomaniac_f", dir: "left", move: "still", trainer: T("Ana", "Bat Counter", [["white_nose", 84], ["panther_cap", 85], ["death_cap", 85]], 1700,
          "I count bats leaving the cave at dusk. Last night: 1,204. Now, battle!", "1,205... Sorry, I lost count.") }],
      signs: [{ x: 15, y: 4, text: "BAT CAVE. Bats are hibernating. Please do not enter from October to April. Every time a bat wakes up, it burns fat it needs to survive the winter." }, { x: 16, y: 4, text: "BAT CAVE. Bats are hibernating. Please do not enter from October to April. Every time a bat wakes up, it burns fat it needs to survive the winter." },
        { x: 16, y: 4, text: "BAT CAVE. Bats are hibernating. Please do not enter from October to April. Every time a bat wakes up, it burns fat it needs to survive the winter." }] });
  }

  // ---------------- tidy up, travel, battle backdrops ----------------
  // a sign on furniture can be read from any side of it
  for (const id of ["eg_dighouse", "eg_labtomb", "eg_ante", "eg_burial", "al_tower", "al_house", "pa_cheese", "pa_institute", "pa_house", "tk_miso", "tk_brewery", "tk_house", "eg_house", "tr_station", "tr_market", "tr_castle", "tr_house", "transylvania"]) {
    const m = MR.MAPS[id], extra = [];
    m.signs.forEach((sg) => { const p = m.props.find((p) => { const d = MR.PROPS[p.k]; return d && sg.x >= p.x && sg.x < p.x + d.w && sg.y >= p.y && sg.y < p.y + d.d; });
      if (p) for (let y = p.y; y < p.y + MR.PROPS[p.k].d; y++) for (let x = p.x; x < p.x + MR.PROPS[p.k].w; x++) if (!m.signs.some((o) => o.x === x && o.y === y) && !extra.some((o) => o.x === x && o.y === y)) extra.push({ x, y, text: sg.text }); });
    m.signs.push(...extra);
  }
  MR.EXPANSION_MAPS = Object.keys(MR.MAPS).filter((k) => /^(eg_|egypt$|al_|alba$|pa_|paris$|tk_|tokyo$|tr_|transylvania$)/.test(k));
  // painted ground has no signposts: stand a wooden sign on each sign tile, as on the other painted towns
  for (const id of ["egypt", "eg_wadi", "alba", "paris", "tokyo", "transylvania"]) {
    const m = MR.MAPS[id];
    for (const s of m.signs) if (!m.props.some((p) => { const d = MR.PROPS[p.k]; return s.x >= p.x && s.x < p.x + d.w && s.y >= p.y && s.y < p.y + d.d; })) m.props.push({ k: "wood_sign", x: s.x, y: s.y });
  }
})();

// The Spore Gate in the Rhode Island BioLab, once the Oregon gym is beaten (exp_open): the way to 1922
MR.MAPS.lab.objects.push({ id: "lab_gate", x: 5, y: 3, sprite: "spore_gate", w: 3, oy: 15, script: "spore_gate", showIf: "exp_open" },
  { id: "lab_gate1", x: 6, y: 3, sprite: null, script: "spore_gate", showIf: "exp_open" }, { id: "lab_gate2", x: 7, y: 3, sprite: null, script: "spore_gate", showIf: "exp_open" });

// Node trees: [id, menu name, arrival x, arrival y, open?]. The Valley is 1922, but its old fig tree still joins the network.
// Each new town opens with the badge before it, in the order Tom set: Valley, Alba, Paris, Tokyo, Transylvania.
MR.NODE_EXTRA = (MR.NODE_EXTRA || []).concat([
  ["egypt", "Valley of Kings", 15, 4, () => MR.flag("eg_arrived")],
  ["alba", "Alba", 15, 20, () => MR.G.badges.includes("badge_scarab")],
  ["paris", "Paris", 15, 4, () => MR.G.badges.includes("badge_truffle")],
  ["tokyo", "Tokyo", 15, 4, () => MR.G.badges.includes("badge_quarry")],
  ["transylvania", "Transylvania", 3, 18, () => MR.G.badges.includes("badge_koji")],
]);
// painted battle backdrops: each place's wild area, the tomb, and the five gyms (art/battle/<id>.webp); the towns and rooms borrow their area's
Object.assign(MR.BATTLE_BG_ALIAS, {
  egypt: "eg_wadi", eg_dighouse: "eg_wadi", eg_tent: "eg_wadi", eg_house: "eg_wadi", eg_labtomb: "eg_tomb", eg_corridor: "eg_tomb", eg_ante: "eg_tomb", eg_burial: "eg_tomb",
  alba: "al_woods", al_station: "al_woods", al_market: "al_woods", al_tower: "al_woods", al_house: "al_woods",
  paris: "pa_quarry", pa_station: "pa_quarry", pa_cheese: "pa_quarry", pa_institute: "pa_quarry", pa_house: "pa_quarry",
  tokyo: "tk_glow", tk_station: "tk_glow", tk_miso: "tk_glow", tk_brewery: "tk_glow", tk_house: "tk_glow",
  transylvania: "tr_forest", tr_station: "tr_forest", tr_market: "tr_forest", tr_castle: "tr_forest", tr_house: "tr_forest",
});
MR.BATTLE_BG_INDOOR.push("eg_arena", "al_arena", "pa_arena", "tk_arena", "tr_arena", "eg_tomb", "pa_quarry");
