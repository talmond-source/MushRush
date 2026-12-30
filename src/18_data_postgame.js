// After the Moon: Chornobyl (with Pripyat), the Blue Mountains of Oregon, and the finale in Johnston's Memorial Park.
// Everything for this chapter lives here, in 31b_art_postgame.js (mushroom painters) and 59_postgame.js (scripts), so the
// rest of the game only needed tiny hooks: MR.NODE_EXTRA in the node menu and the "Battle2" double-battle scene.
// Outdoor maps have no painted ground yet: until art/ground/<id>.webp exists they draw with the tile set.

// ---------------- new species (real fungi from the new places) ----------------
MR.SPECIES.push(
  { id: "bay_bolete", name: "Bay Bolete", sci: "Imleria badia", catchRate: 60, xp: [70, 180], time: "day",
    habitat: "Mycorrhizal with pine and spruce, also oak and beech, in sandy acid soil.", season: "Late summer – fall", edible: "edible",
    dex: "A chestnut-capped bolete whose yellow pores bruise blue. Its brown pigments hold on to cesium, so after 1986 it carried more radioactive cesium than most mushrooms. In affected parts of Europe, foragers are still told to have them tested.",
    stages: [
      { name: "Bay Button", types: ["ROOT"], base: [55, 60, 55, 45, 55, 45], evolve: 24, art: { shape: "bolete", cap: "#7a4424" } },
      { name: "Bay Bolete", types: ["ROOT", "SOIL"], base: [80, 90, 85, 70, 85, 65], art: { shape: "bolete", cap: "#6a3a1e" } },
    ],
    learn: [[1, "tumble"], [1, "hyphal_grip"], [8, "litter_toss"], [14, "nutrient_swap"], [20, "humus_blast"], [28, "myco_web"], [36, "root_network"], [44, "taproot_surge"], [52, "topsoil_slam"], [58, "hyphae_hammer"]] },
  { id: "brown_rollrim", name: "Brown Rollrim", sci: "Paxillus involutus", catchRate: 70, xp: [66, 172], time: "any",
    habitat: "Mycorrhizal with birch and many other trees, in woods, parks and heaths.", season: "Summer – fall", edible: "poison",
    dex: "Its rim stays rolled under like a cuff, and its gills bruise brown. People in Eastern Europe ate it for generations, until doctors found it can trigger a rare immune reaction that destroys red blood cells, sometimes fatally, even after years of safe meals.",
    stages: [
      { name: "Rollrim Cuff", types: ["TOXIN"], base: [55, 55, 55, 55, 55, 45], evolve: 26, art: { shape: "funnel", cap: "#8a6a3a" } },
      { name: "Brown Rollrim", types: ["TOXIN", "ROOT"], base: [80, 85, 80, 85, 80, 70], art: { shape: "funnel", cap: "#7a5a30" } },
    ],
    learn: [[1, "bristle"], [1, "toxic_spores"], [10, "hyphal_grip"], [18, "poison_cap"], [26, "nutrient_swap"], [34, "toxin_wave"], [42, "root_network"], [50, "angels_toll"]] },
  { id: "burn_morel", name: "Burn Morel", sci: "Morchella sextelata (group)", catchRate: 50, xp: [170], time: "day",
    habitat: "Burned conifer forest, the first spring or two after a wildfire.", season: "Spring after a fire", edible: "caution",
    dex: "A dark, ridged morel that fruits by the thousands the spring after a forest fire in the American West. Pickers follow the burns. Like every morel it is hollow inside and must be cooked; false morels are stuffed with cotton-like fibers.",
    stages: [
      { name: "Burn Morel", types: ["EMBER", "SOIL"], base: [70, 95, 70, 80, 70, 95], art: { shape: "morel", cap: "#4a4038" } },
    ],
    learn: [[1, "smolder"], [1, "litter_toss"], [10, "tinder_flare"], [18, "humus_blast"], [26, "dry_spell"], [34, "decompose"], [44, "topsoil_slam"], [52, "wildfire"]] },
  { id: "false_truffle", name: "False Truffle", sci: "Rhizopogon vinicolor", catchRate: 55, xp: [168], time: "any",
    habitat: "Underground among Douglas-fir roots; dug up and spread by squirrels and voles.", season: "Spring – fall", edible: "inedible",
    dex: "A lumpy underground fungus that partners with Douglas-fir. In British Columbia, scientists traced its threads and found one big tree linked to 47 others through it. Squirrels dig it up, eat it and spread its spores.",
    stages: [
      { name: "False Truffle", types: ["ROOT", "SPORE"], base: [80, 70, 90, 80, 90, 65], art: { shape: "truffle", cap: "#8a4a2a" } },
    ],
    learn: [[1, "spore_puff"], [1, "hyphal_grip"], [10, "dust_screen"], [18, "nutrient_swap"], [26, "spore_cloud"], [34, "myco_web"], [44, "root_network"], [52, "spore_storm"]] },
  { id: "humongous_fungus", name: "Humongous Fungus", sci: "Armillaria ostoyae", catchRate: 3, xp: [300], time: "any",
    habitat: "Under the Malheur National Forest, Oregon, spreading root to root through the soil.", season: "Fruits in fall; alive all year",
    edible: "caution",
    dex: "One individual under Oregon's Blue Mountains covers about 965 hectares and may be 2,400 to 8,650 years old, one of the largest living things on Earth. It kills conifers by rotting their roots. From the air you can spot it by the patches of dead firs.",
    stages: [
      { name: "Humongous Fungus", types: ["PARASITE", "ROT"], base: [130, 110, 105, 85, 105, 60], art: { shape: "cluster", cap: "#9a6a3a" } },
    ],
    learn: [[1, "rhizomorph_lash"], [1, "hyphal_grip"], [20, "white_rot"], [30, "root_network"], [40, "heartrot"], [50, "host_takeover"], [58, "hyphae_hammer"], [64, "heartwood_crush"], [65, "mycorrhizal_menace"]] },
  // Tom (Dec 16, Dec 30): the only mushroom that can pass Lv. 100. It is met at Lv. 91 under Reactor 4 once all eleven badges
  // are won (just above the last expansion leader), and it can keep growing to Lv. 110 (MR.LEVEL_CAP). Same moves and stats as
  // Radiotroph; a bigger sprite and that higher cap make it mightier.
  // Wild battle rules: no bags, beat it to 0 HP and a cutscene catches it (59e_reactor.js). One-hit KO moves don't work on it.
  { id: "ef_radiotroph", name: "E.F. Radiotroph", sci: "Cladosporium sphaerospermum", catchRate: 3, xp: [400], time: "any", noOhko: true, battleScale: 1.3,
    habitat: "On the Elephant's Foot, in a basement corridor under Reactor 4 at Chornobyl.", season: "Year-round", edible: "inedible",
    dex: "In 1986, melted reactor fuel, sand, concrete and steel flowed into a corridor under Reactor 4 and hardened into the Elephant's Foot. Black fungi really did grow inside the ruined building. This one grew huge on the Foot. It is the only mushroom that can grow past Lv. 100, all the way to Lv. 110.",
    stages: [
      { name: "E.F. Radiotroph", types: ["MOLD", "GLOW"], base: [100, 90, 95, 115, 100, 80], art: { shape: "slime", cap: "#3a2c24" } },
    ],
    learn: [[1, "mold_spot"], [1, "night_glow"], [24, "spoil"], [30, "bioluminate"], [38, "melanin_shield"], [44, "luciferin_beam"], [50, "conidia_blast"], [52, "nuclear_redirect"]] },
);
MR.SPECIES.forEach((s, i) => { s.dexNo = i + 1; MR.SP[s.id] = s; });

// ---------------- themed rooms (Dec 25): each town's rooms, gym and gym entrance get their own pieces ----------------
// Art comes from ChatGPT (prompts in MushRush-art-prompts-Dec25.docx); until a piece arrives it draws as a placeholder block.
Object.assign(MR.PROPS, {
  // Chornobyl museum
  reactor_model: { w: 3, d: 2, ht: 1.6, color: "#8a8e92" }, nsc_model: { w: 3, d: 1, ht: 1.2, color: "#c8d0d8" },
  helmet_case: { w: 2, d: 1, ht: 1.2, color: "#b08a50" }, liquidator_suit: { w: 1, d: 1, ht: 2.0, color: "#6a7a5a" },
  dosimeter_case: { w: 2, d: 1, ht: 1.2, color: "#c8b040" }, evac_case: { w: 2, d: 1, ht: 1.2, color: "#8a5a3a" },
  museum_desk: { w: 2, d: 1, ht: 1.2, color: "#6a4228" }, candle_stand: { w: 1, d: 1, ht: 1.4, color: "#2a2420" },
  museum_bench: { w: 2, d: 1, ht: 0.7, color: "#4a3426" },
  // Chornobyl ranger post, village shop, Zone lab
  rad_portal: { w: 2, d: 1, ht: 2.2, color: "#8a9098" }, zone_map: { w: 2, d: 1, ht: 1.6, color: "#8a6a42" },
  village_counter: { w: 3, d: 1, ht: 0.6, color: "#8a5a32", counter: true }, grocery_shelf: { w: 3, d: 1, ht: 1.8, color: "#9a7048" },
  produce_crates: { w: 2, d: 1, ht: 0.8, color: "#a07040" }, water_jugs: { w: 1, d: 1, ht: 1.2, color: "#6aa0d8" },
  glovebox: { w: 2, d: 1, ht: 1.6, color: "#c8ccd0" }, gamma_counter: { w: 2, d: 1, ht: 1.4, color: "#7a7e82" }, sample_shelf: { w: 2, d: 1, ht: 2.0, color: "#9aa0a8" },
  // Chornobyl gym: the old bomb shelter
  b_chshelter: { w: 4, d: 2, ht: 2, color: "#9a9a92" },
  shelter_wall: { w: 7, d: 1, ht: 0.8, color: "#8a9488" }, shelter_bunks: { w: 3, d: 1, ht: 1.4, color: "#7a8270" },
  shelter_lockers: { w: 2, d: 1, ht: 2.0, color: "#8a9098" }, supply_crates: { w: 1, d: 1, ht: 1.0, color: "#9a7a4a" },
  // Pripyat school
  school_desk: { w: 2, d: 1, ht: 0.9, color: "#8a6a42" }, teacher_desk: { w: 2, d: 1, ht: 1.0, color: "#7a5232" },
  school_piano: { w: 2, d: 1, ht: 1.4, color: "#3a2a22" }, chair_pile: { w: 1, d: 1, ht: 0.9, color: "#8a6a42" },
  // Blue Mountains rooms and gym entrance
  fire_finder: { w: 1, d: 1, ht: 1.3, color: "#c8a040" }, lookout_cot: { w: 2, d: 1, ht: 0.7, color: "#a84a3a" },
  radio_desk: { w: 2, d: 1, ht: 1.3, color: "#7a5232" }, wood_stove: { w: 1, d: 1, ht: 1.5, color: "#2a2a2a" },
  root_display: { w: 3, d: 1, ht: 1.3, color: "#5a3a22" }, soil_core_rack: { w: 2, d: 1, ht: 1.6, color: "#8a6a42" },
  post_counter: { w: 3, d: 1, ht: 0.6, color: "#8a5a32", counter: true }, gear_shelf: { w: 3, d: 1, ht: 1.8, color: "#8a6a42" },
  morel_basket: { w: 1, d: 1, ht: 0.6, color: "#9a7a4a" }, conifer_trays: { w: 2, d: 1, ht: 0.8, color: "#5a8a3a" }, soil_bags: { w: 1, d: 1, ht: 0.8, color: "#7a5a3a" },
  b_oradit: { w: 4, d: 2, ht: 3, color: "#6a5a42" },
});

// ---------------- buildings and big props (placeholder art is borrowed in 59_postgame.js until new art exists) ----------------
Object.assign(MR.PROPS, {
  b_chstation: { w: 6, d: 3, ht: 2.6, color: "#4a7a4a" }, b_chmarket: { w: 6, d: 3, ht: 2.4, color: "#8a6a4a" },
  b_chlab: { w: 6, d: 3, ht: 2.8, color: "#d8dce0" }, b_chmemorial: { w: 6, d: 3, ht: 2.6, color: "#d8d8d0" },
  b_chhouse: { w: 5, d: 3, ht: 2.6, color: "#a8c8c0" },
  b_prapt: { w: 8, d: 3, ht: 3.6, color: "#d8d0c0" }, b_prschool: { w: 10, d: 3, ht: 3.4, color: "#c8b8a0" },
  ferris_wheel: { w: 6, d: 2, ht: 7, color: "#e8d040" },
  // Reactor 4 as it looked after 26 April 1986 (painted in ChatGPT, Dec 16), and the same building far off on Pripyat's skyline
  b_reactor4: { w: 20, d: 4, ht: 12.5, color: "#c8c4c0" }, ch_reactor_far: { w: 3, d: 1, ht: 1.9, color: "#a8b0b4" },
  ef_overworld: { w: 3, d: 1, ht: 2.4, color: "#3a2c24" },
  b_orstation: { w: 6, d: 3, ht: 2.6, color: "#4a7a4a" }, b_orpost: { w: 6, d: 3, ht: 2.6, color: "#c8a060" },
  b_ornursery: { w: 5, d: 3, ht: 2.2, color: "#7a6a4a" }, b_orlab: { w: 6, d: 3, ht: 2.6, color: "#6a9ab0" },
  fire_lookout: { w: 3, d: 2, ht: 5, color: "#8a6a42" }, fungus_heart: { w: 8, d: 2, ht: 4, color: "#9a6a3a" },
  burnt_snag: { w: 1, d: 1, ht: 2.6, color: "#2a2420" }, burnt_snag2: { w: 1, d: 1, ht: 2.4, color: "#2a2420" }, burnt_snag3: { w: 1, d: 1, ht: 2.6, color: "#2a2420" },
  charred_log: { w: 2, d: 1, ht: 0.7, color: "#3a2e24" }, charred_log2: { w: 2, d: 1, ht: 0.7, color: "#3a2e24" },
  summer_tuft: { w: 1, d: 1, ht: 0.6, color: "#6aa83a" }, summer_oak: { w: 4, d: 2, ht: 5.0, color: "#5a8a3a" },
  summer_birch: { w: 2, d: 1, ht: 3.4, color: "#9ac850" }, summer_birch2: { w: 2, d: 1, ht: 3.2, color: "#9ac850" }, seed_tuft: { w: 1, d: 1, ht: 0.7, color: "#8ab04a" },
  fireweed_tuft: { w: 1, d: 1, ht: 0.8, color: "#c86ab0" }, arnica_tuft: { w: 1, d: 1, ht: 0.7, color: "#e8c040" },
});

// ---------------- map helpers ----------------
(() => {
  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  const border = (g) => { const h = g.length, w = g[0].length; fill(g, 0, 0, w - 1, 1, "T"); fill(g, 0, h - 2, w - 1, h - 1, "T"); fill(g, 0, 0, 1, h - 1, "T"); fill(g, w - 2, 0, w - 1, h - 1, "T"); };
  const rows = (g) => g.map((r) => r.join(""));
  const town = (o) => Object.assign({ outdoor: true, music: "town", warps: [], npcs: [], signs: [], triggers: [], objects: [], props: [] }, o);
  // A room built on an existing empty shell: same walls, floor and exits, new furniture and people.
  const room = (id, shell, o) => {
    const s = MR.MAPS[shell], r = JSON.parse(JSON.stringify({ rows: o.rows || s.rows, bg: s.bg }));
    const exits = []; r.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "E") exits.push([x, y]); }));
    const m = Object.assign({ outdoor: false, music: "station", props: [], npcs: [], signs: [], triggers: [], objects: [] }, r, o);
    m.warps = exits.map(([x, y]) => ({ x, y, to: o.out[0], tx: o.out[1], ty: o.out[2], face: "down" })).concat(o.warps || []);
    m.entry = [exits[0][0], exits[0][1] - 1];
    delete m.out; m.id = id; MR.MAPS[id] = m; return m;
  };
  // the walls-and-floor grid of a room whose shell was painted for it: wall rows on top, doormat cells on the bottom row
  const shellRows = (w, h, wall, doors) => Array.from({ length: h }, (_, y) => (y < wall ? "X".repeat(w) : y < h - 1 ? "_".repeat(w) : [...Array(w)].map((_, x) => (doors.includes(x) ? "E" : "_")).join("")));
  const into = (id) => { const m = MR.MAPS[id]; return { to: id, tx: m.entry[0], ty: m.entry[1], face: "up" }; };
  const door = (x, y, id) => Object.assign({ x, y }, into(id));

  // ================= CHORNOBYL =================
  room("ch_station", "b_station", { name: "Chornobyl Ranger Station", bg: "shells/ch_station", rows: shellRows(15, 12, 5, [7]), heal: { map: "ch_station", x: 7, y: 8 }, out: ["chernobyl", 5, 6],
    props: [{ k: "heal_counter", x: 5, y: 6 }, { k: "pc_terminal", x: 13, y: 5 }, { k: "plant_pot", x: 0, y: 5 }, { k: "bench", x: 1, y: 8 }, { k: "zone_map", x: 1, y: 10 }, { k: "rad_portal", x: 11, y: 9 }],
    npcs: [{ id: "ch_nurse", x: 7, y: 5, sprite: "ranger_boston", dir: "down", move: "still", script: "heal" },
      { id: "ch_st_worker", x: 10, y: 8, sprite: "subway_worker", dir: "left", move: "still", talk: ["I drive the bus for the scientists who work in the Zone. Every visitor gets scanned before they leave.",
        "Dust on your boots is the main thing. That's why the rule is simple: stay on the paths, and don't sit on the moss."] }],
    signs: [{ x: 11, y: 9, text: "A radiation scanner you walk through. Green light: clean. Everyone leaving the Zone steps through one of these." },
      { x: 1, y: 10, text: "A map of the Exclusion Zone. The colored patches show where more radioactive dust fell in 1986, in long streaks blown by the wind." }],
    objects: [{ id: "ch_pc", x: 13, y: 5, sprite: null, script: "pc" }] });
  room("ch_market", "j_shop", { name: "Chornobyl Supply Shop", bg: "shells/ch_market", rows: shellRows(12, 9, 4, [5, 6]), music: "town", out: ["chernobyl", 23, 6],
    props: [{ k: "village_counter", x: 0, y: 5 }, { k: "grocery_shelf", x: 5, y: 4 }, { k: "water_jugs", x: 10, y: 4 }, { k: "water_jugs", x: 11, y: 4 }, { k: "produce_crates", x: 10, y: 7 }],
    npcs: [{ id: "ch_vendor", x: 1, y: 4, sprite: "storekeeper", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "stim"] },
      { id: "ch_mk_bio", x: 8, y: 6, sprite: "astro_bio", dir: "left", move: "still", talk: ["Everything here is shipped in from outside the Zone. Nobody sells food grown here.",
        "Cesium-137 from 1986 is still in the soil. It takes about 30 years for half of it to decay, so a lot of it is still here."] }] });
  room("ch_lab", "s_tissue", { name: "Zone Fungi Lab", bg: "shells/ch_lab", rows: shellRows(12, 9, 4, [5, 6]), out: ["chernobyl", 5, 18],
    props: [{ k: "glovebox", x: 1, y: 4 }, { k: "gamma_counter", x: 4, y: 4 }, { k: "sample_shelf", x: 9, y: 4 }, { k: "lab_bench", x: 1, y: 7 }, { k: "water_jugs", x: 11, y: 7 }],
    signs: [{ x: 1, y: 4, text: "A sealed glovebox. You handle the mushrooms through the rubber gloves, so no dust gets out." },
      { x: 4, y: 4, text: "A detector inside a little castle of lead bricks. It counts the gamma rays from cesium in each mushroom sample." },
      { x: 9, y: 4, text: "Jars of dried mushrooms from all over the Zone, each tagged with how much cesium it holds. Bay boletes are near the top." }],
    npcs: [{ id: "ch_bondar", x: 7, y: 5, sprite: "fruit_tech", dir: "down", move: "still", script: "bondar_lab", hideIf: "ch_kit" },
      { id: "ch_lab_student", x: 9, y: 7, sprite: "b_student", dir: "left", move: "still", talk: ["Fungi soak up cesium into their mushrooms. Some people hoped we could use them to clean the soil.",
        "But a fungus can't destroy cesium. It only moves it. You'd have to pick every mushroom and store them safely, forever. So far, nature mostly just holds it in place."] }] });
  room("ch_memorial", "q_museum", { name: "Chornobyl Museum", bg: "shells/ch_memorial", rows: shellRows(18, 13, 5, [8, 9]), music: "town", out: ["chernobyl", 23, 18],
    props: [{ k: "liquidator_suit", x: 0, y: 5 }, { k: "helmet_case", x: 2, y: 5 }, { k: "candle_stand", x: 8, y: 5 }, { k: "candle_stand", x: 9, y: 5 }, { k: "museum_desk", x: 15, y: 5 },
      { k: "dosimeter_case", x: 2, y: 7 }, { k: "reactor_model", x: 7, y: 7 }, { k: "nsc_model", x: 12, y: 7 },
      { k: "evac_case", x: 2, y: 10 }, { k: "museum_bench", x: 4, y: 11 }, { k: "museum_bench", x: 12, y: 11 }],
    npcs: [{ id: "ch_curator", x: 17, y: 6, sprite: "j_oldman", dir: "left", move: "still", talk: ["Welcome. This museum remembers the people of 26 April 1986.",
      "That night Reactor 4 exploded during a safety test. Firefighters climbed onto the burning roof without knowing how deadly the radiation was.",
      "Two plant workers died that night. Within months, 28 more firefighters and workers died of radiation sickness.",
      "Afterward, hundreds of thousands of people, called liquidators, came to clean up and build a shelter over the reactor.",
      "The signs up high are the names of the towns and villages that were emptied. More than 100,000 people had to leave their homes for good. Please walk quietly here."] },
      { id: "ch_mem_kid", x: 5, y: 10, sprite: "j_kid", dir: "up", move: "still", talk: ["My great-grandpa was a liquidator. He drove a truck here for three months.", "His village's sign is up there on the wall. I came to find it."] }],
    signs: [{ x: 8, y: 8, text: "A model of Reactor 4 the morning after the explosion: the roof blown open, the core exposed, and graphite from inside thrown across the roof." },
      { x: 12, y: 7, text: "A model of the New Safe Confinement: a steel arch taller than the Statue of Liberty, slid over the old reactor shelter in 2016." },
      { x: 2, y: 5, text: "A firefighter's helmet and coat, and a photo of the crew from the plant's fire station, 1986." },
      { x: 0, y: 5, text: "A liquidator's protective suit and gas mask. Soldiers, miners, drivers and scientists all wore gear like this during the cleanup." },
      { x: 2, y: 7, text: "Old radiation meters. Most of the ones at the plant that night could only read low levels, so they showed far less than the real radiation." },
      { x: 2, y: 10, text: "A suitcase from Pripyat's evacuation, 27 April 1986. Families were told: \"Take documents and food for three days.\" No one went back." },
      { x: 8, y: 5, text: "Candles for the firefighters and workers who died. Visitors leave red viburnum berries, a symbol of Ukraine." }] });
  // The gym: an old civil-defense bomb shelter under the town. Bondar's chamber at the top sits behind a blast door; the middle
  // is the tray room (push puzzle in 19b_data_puzzles.js); the entry hall at the bottom has two trainers.
  {
    const L = "shelter_lockers", C = "supply_crates", B = "shelter_bunks", W = "shelter_wall";
    room("ch_arena", "s_arena", { name: "Polissya Shelter", bg: "shells/ch_arena", out: ["chernobyl", 11, 18],
      // tall pieces (lockers, bunks) only stand where the cell behind them is blocked too, so they never hide you or a tray
      props: [{ k: L, x: 0, y: 4 }, { k: L, x: 14, y: 4 },
        { k: W, x: 0, y: 8 }, { k: W, x: 9, y: 8 },
        { k: B, x: 0, y: 9 }, { k: L, x: 3, y: 9 }, { k: L, x: 10, y: 9 }, { k: B, x: 12, y: 9 }, { k: C, x: 15, y: 9 },
        ...[10, 11, 12, 13, 14, 15].flatMap((y) => [{ k: L, x: 0, y }, { k: L, x: 14, y }]),
        ...[[4, 10], [10, 10], [4, 11], [7, 11], [8, 11], [10, 11], [8, 12], [4, 13], [5, 13], [8, 13], [11, 13], [8, 14], [11, 14], [2, 15], [3, 15], [4, 15], [5, 15], [13, 15]].map(([x, y]) => ({ k: C, x, y })),
        { k: W, x: 0, y: 16 }, { k: W, x: 9, y: 16 },
        { k: C, x: 1, y: 17 }, { k: C, x: 14, y: 17 }, { k: B, x: 0, y: 22 }, { k: B, x: 13, y: 22 }],
      npcs: [{ id: "cha_t1", x: 12, y: 19, sprite: "cavediver_m", dir: "left", move: "still", trainer: { name: "Andriy", cls: "Cave Diver", team: [["birch_polypore", 52], ["larch_bolete", 53]], sight: 4, money: 1060,
          before: ["This shelter was built in case of war. Now Dr. Bondar keeps her fungi down here."], after: ["You find your way in the dark just fine."] } },
        { id: "cha_t2", x: 3, y: 21, sprite: "cavediver_f", dir: "right", move: "still", trainer: { name: "Yulia", cls: "Cave Diver", team: [["chaga", 53], ["green_mold", 53], ["earthball", 54]], sight: 4, money: 1080,
          before: ["Down here the walls are black with fungi. Want to see what they can do?"], after: ["Not bad. The tray room is just ahead."] } },
        { id: "cha_t3", x: 10, y: 7, sprite: "moldmaster_m", dir: "left", move: "still", trainer: { name: "Taras", cls: "Radioecologist", team: [["sickener", 54], ["amethyst_deceiver", 54]], sight: 3, money: 1100,
          before: ["I measure how radiation moves through soil, mushrooms and animals. Battling helps me think."], after: ["Data says: you win."] } },
        { id: "cha_leader", x: 7, y: 5, sprite: "fruit_tech", dir: "down", move: "still", showIf: "ch_kit", hideIf: "beat_bondar",
          trainer: { name: "Dr. Bondar", cls: "Leader", team: [["brown_rollrim", 56], ["bay_bolete", 57], ["black_mold", 58]], sight: 0, money: 5800, leader: "badge_shield", flag: "beat_bondar", win: "bondar_win",
            before: ["DR. BONDAR: These fungi grew back in a place people had to leave. They are tougher than they look.", "DR. BONDAR: My last partner is a culture from the reactor shelter walls. The same kind of fungus your Moon friend is. Let's begin!"],
            after: ["DR. BONDAR: Strong and careful. Take the Shield Badge."] } },
        { id: "cha_leader_post", x: 7, y: 5, sprite: "fruit_tech", dir: "down", move: "still", showIf: "beat_bondar", script: "bondar_post" }] });
  }

  room("ch_house", "a_healer", { name: "Hanna's House", bg: "shells/ch_house", music: "station", out: ["chernobyl", 27, 10],
    props: [{ k: "brick_stove", x: 0, y: 4 }, { k: "drying_rack", x: 10, y: 4 }, { k: "drying_rack", x: 11, y: 4 }, { k: "bed_green", x: 9, y: 7 },
      { k: "tea_table", x: 4, y: 5 }, { k: "cat_bed", x: 1, y: 8 }, { k: "plant_pot", x: 6, y: 4 }],
    signs: [{ x: 0, y: 4, text: "A big brick stove. In Ukrainian villages one stove heats the house and cooks the soup, and the warm shelf on top is a bed in winter." },
      { x: 10, y: 4, text: "Mushrooms drying on strings. Scientists test mushrooms from the Zone because many still hold radioactive cesium. Hanna says she only keeps them for the smell." },
      { x: 11, y: 4, text: "More mushrooms on strings, and bundles of dill and garlic from the garden." },
      { x: 4, y: 5, text: "Embroidered towels, a jar of honey and a photo of Hanna's grandchildren in Kyiv." },
      { x: 1, y: 8, text: "The cat is fast asleep. It keeps the mice out of the cellar." }] });
  // the town: Chornobyl, 15 km south of the power plant
  {
    const g = grid(32, 24, "."); border(g);
    fill(g, 30, 10, 31, 13, "."); fill(g, 2, 11, 31, 12, ",");                         // main road east toward Pripyat
    fill(g, 15, 5, 16, 20, ",");                                                       // north-south street
    fill(g, 5, 6, 6, 10, ","); fill(g, 23, 6, 24, 10, ",");                            // station, shop
    fill(g, 5, 13, 5, 17, ","); fill(g, 23, 13, 24, 17, ","); fill(g, 11, 13, 12, 17, ",");   // lab, memorial, shelter
    fill(g, 5, 5, 6, 5, "D"); fill(g, 23, 5, 24, 5, "D"); g[17][5] = "D"; fill(g, 23, 17, 24, 17, "D"); g[9][27] = "D";
    fill(g, 18, 19, 27, 20, '"'); fill(g, 3, 19, 9, 20, '"');                          // overgrown gardens (wild)
    g[8][13] = "S"; g[13][28] = "S"; g[9][10] = "S";
    MR.MAPS.chernobyl = town({ id: "chernobyl", name: "Chornobyl", bg: "ground/chernobyl", rows: rows(g), heal: { map: "ch_station", x: 7, y: 8 }, route: true, tuft: "summer_tuft", tuftAlt: ["fireweed_tuft", "arnica_tuft", "seed_tuft"], tuftBed: "#2f5a22",
      enc: { litter: { rate: 0.12,
        day: [{ sp: "king_bolete", min: 48, max: 52, w: 10 }, { sp: "bay_bolete", min: 48, max: 52, w: 16 }, { sp: "brown_rollrim", min: 48, max: 52, w: 14 }, { sp: "saffron_milkcap", min: 48, max: 51, w: 10 },
          { sp: "red_fly_agaric", min: 48, max: 52, w: 10 }, { sp: "birch_polypore", min: 48, max: 52, w: 12 }, { sp: "parasol", min: 48, max: 51, w: 8 }, { sp: "earthball", min: 48, max: 51, w: 8 }, { sp: "sickener", min: 48, max: 51, w: 8 }],
        night: [{ sp: "honey_mushroom", min: 48, max: 52, w: 14 }, { sp: "amethyst_deceiver", min: 48, max: 52, w: 14 }, { sp: "chaga", min: 49, max: 53, w: 8 }, { sp: "bay_bolete", min: 48, max: 52, w: 12 }, { sp: "brown_rollrim", min: 48, max: 52, w: 10 }] } },
      props: [{ k: "b_chstation", x: 3, y: 3 }, { k: "summer_oak", x: 14, y: 3 }, { k: "b_chmarket", x: 21, y: 3 }, { k: "b_chlab", x: 2, y: 15 }, { k: "b_chshelter", x: 10, y: 15 }, { k: "b_chmemorial", x: 21, y: 15 },
        { k: "b_chhouse", x: 25, y: 7 }, { k: "summer_birch", x: 9, y: 6 }, { k: "summer_birch2", x: 11, y: 8 }, { k: "summer_birch", x: 19, y: 8 }, { k: "summer_birch2", x: 27, y: 14 }, { k: "summer_birch", x: 7, y: 14 },
        { k: "lamp_post", x: 14, y: 10 }, { k: "lamp_post", x: 17, y: 13 }, { k: "fence_white_short", x: 25, y: 10 }],
      warps: [door(5, 5, "ch_station"), door(6, 5, "ch_station"), door(23, 5, "ch_market"), door(24, 5, "ch_market"), door(5, 17, "ch_lab"), door(23, 17, "ch_memorial"), door(24, 17, "ch_memorial"), door(27, 9, "ch_house"),
        Object.assign({ x: 11, y: 16, if: "ch_kit" }, into("ch_arena")), Object.assign({ x: 12, y: 16, if: "ch_kit" }, into("ch_arena")),
        { x: 31, y: 11, to: "pripyat", tx: 2, ty: 13, face: "right" }, { x: 31, y: 12, to: "pripyat", tx: 2, ty: 14, face: "right" }],
      objects: [0, 1, 2, 3].map((i) => ({ id: "chnode" + i, x: 14 + i, y: 4, sprite: null, script: "node", arg: "chernobyl" }))
        .concat([11, 12].map((x) => ({ id: "ch_hatch" + x, x, y: 16, sprite: null, script: "locked_door", arg: "The steel door of an old bomb shelter, locked. A note says: SHELTER CLOSED. ASK DR. BONDAR AT THE FUNGI LAB.", hideIf: "ch_kit" }))),
      npcs: [{ id: "ch_guide", x: 18, y: 6, sprite: "ranger_boston", dir: "left", move: "still", script: "ch_guide" },
        { id: "ch_hanna", x: 28, y: 11, sprite: "s_grandma", dir: "left", move: "still", talk: ["I'm Hanna. They moved us all out in 1986. In 1987 I walked back. This is my home.",
          "A few hundred of us old ones came back to our villages. The government let us stay in the end.", "I'd give you an apple, but your guide would scold both of us. Ha!", "Come in and look around my house, if you like. Wipe your feet!"] },
          { id: "ch_dog", x: 10, y: 12, sprite: "j_jogger", dir: "right", move: "wander", talk: ["I volunteer with a group that cares for the stray dogs here. Their families had to leave them behind in 1986.", "These are their great-great-grandpups. Friendly, but no petting. Dust in their fur."] },
          { id: "ch_tr1", x: 20, y: 12, sprite: "mycomaniac_f", dir: "left", move: "still", trainer: { name: "Oksana", cls: "Mycologist", team: [["saffron_milkcap", 50], ["bay_bolete", 51]], sight: 3, money: 1020,
            before: ["I count mushrooms here every autumn and test them for cesium. Want to see my favorites?"], after: ["Look all you like. Just don't eat them!"] } }],
      signs: [{ x: 13, y: 8, text: "CHORNOBYL. A town since the 1100s, 15 km south of the power plant. Today scientists, rangers and a few returning residents live here." },
        { x: 28, y: 13, text: "EAST: PRIPYAT, 3 km from the power plant. Stay on marked roads." },
        { x: 10, y: 9, text: "EXCLUSION ZONE RULES: Stay on paths. Don't pick or eat anything that grows here. Don't sit on moss. Get scanned before you leave." }] });
  }

  // Pripyat: the city built for the power plant's workers, evacuated the day after the explosion
  // the school sits in an old, overgrown hall: broken windows, cracked tiles and moss where the desks stood
  room("pr_school", "c_hall", { name: "Pripyat School No. 3", bg: "shells/pr_school", music: "station", dark: 0.25, out: ["pripyat", 9, 21],
    rows: [...shellRows(18, 5, 5, []),
      "__________________", "__mm__________mm__", "__________________", "_mm____mm_mm____m_",
      "__________________", "_mmm_mm_____mm_mm_", "___mm__________m__", "________EE________"],
    props: [{ k: "bookshelf", x: 0, y: 5 }, { k: "teacher_desk", x: 7, y: 5 }, { k: "school_piano", x: 15, y: 5 },
      { k: "school_desk", x: 2, y: 7 }, { k: "school_desk", x: 5, y: 7 }, { k: "school_desk", x: 11, y: 7 }, { k: "school_desk", x: 14, y: 7 },
      { k: "school_desk", x: 2, y: 9 }, { k: "school_desk", x: 5, y: 9 }, { k: "school_desk", x: 11, y: 9 }, { k: "school_desk", x: 14, y: 9 }, { k: "chair_pile", x: 0, y: 11 }],
    enc: { moss: { rate: 0.12, day: [{ sp: "green_mold", min: 50, max: 53, w: 20 }, { sp: "wolfs_milk", min: 50, max: 53, w: 14 }, { sp: "chocolate_tube", min: 50, max: 53, w: 14 }, { sp: "turkey_tail", min: 50, max: 52, w: 8 }],
      night: [{ sp: "green_mold", min: 50, max: 53, w: 16 }, { sp: "wolfs_milk", min: 50, max: 53, w: 12 }, { sp: "chocolate_tube", min: 50, max: 53, w: 12 }] } },
    tuft: "moss_tuft",
    objects: [{ id: "pr_kit", x: 13, y: 5, sprite: "field_kit", script: "pr_kit", hideIf: "ch_kit_found" }],
    signs: [{ x: 0, y: 5, text: "Children's books, still on the shelf. The calendar on the wall stops at April 1986." },
      { x: 7, y: 5, text: "The teacher's desk. A globe, and a stack of spelling tests that were never handed back." },
      { x: 15, y: 5, text: "An old upright piano. A few keys still play, out of tune." },
      { x: 2, y: 7, text: "Two-seat school desks, the kind every Soviet classroom had. An exercise book is still open on this one." }],
    npcs: [{ id: "pr_sch_t", x: 9, y: 8, sprite: "mycomaniac_m", dir: "down", move: "still", trainer: { name: "Petro", cls: "Mycologist", team: [["amethyst_deceiver", 52], ["sickener", 52], ["bay_bolete", 53]], sight: 2, money: 1060,
      before: ["Slime molds love this old wood floor. Careful where you step!"], after: ["The sample kit? It's by the window. Dr. Bondar's student dropped it during the storm."] } }] });
  room("pr_flat", "b_house", { name: "Apartment, 4th Floor", bg: "shells/pr_flat", music: "station", dark: 0.2, out: ["pripyat", 7, 6],
    props: [{ k: "bookshelf", x: 0, y: 4 }, { k: "couch_green", x: 4, y: 6 }, { k: "tv_stand", x: 5, y: 4 }, { k: "dining_set", x: 8, y: 7 }],
    signs: [{ x: 6, y: 4, text: "An old television. On the table, a family photo and a note: \"Back in three days.\"" }],
    npcs: [{ id: "pr_flat_n", x: 2, y: 7, sprite: "lab_tech", dir: "right", move: "still", talk: ["I document the apartments for a history project. Each one is somebody's home, frozen on one morning in 1986.",
      "Families were told to pack for three days. Almost nobody ever came back to live here.", "Look at the balcony: a birch tree is growing out of it now. Nature took the city back in under 40 years."] }] });
  room("pr_flat2", "b_house", { name: "Apartment, 2nd Floor", bg: "shells/pr_flat", music: "station", dark: 0.3, out: ["pripyat", 17, 6],
    props: [{ k: "bookshelf", x: 0, y: 4 }, { k: "side_lamp", x: 8, y: 4 }, { k: "bed_green", x: 9, y: 4 }, { k: "dining_set", x: 1, y: 7 }],
    signs: [{ x: 0, y: 4, text: "Children's books, and a crayon drawing of a yellow Ferris wheel. Someone wrote on it: \"Opening 1 May!\"" },
      { x: 9, y: 4, text: "A neatly made bed under a layer of dust. Nobody has slept here since April 1986." },
      { x: 2, y: 7, text: "The table legs have dry rot. A fungus, Serpula lacrymans, ate the cellulose in the damp wood and left brown lignin behind, so the wood cracks into little cubes." }] });
  room("pr_flat3", "b_house", { name: "Apartment, 3rd Floor", bg: "shells/pr_flat", music: "station", dark: 0.3, out: ["pripyat", 27, 6],
    props: [{ k: "bed_green", x: 0, y: 4 }, { k: "tv_stand", x: 4, y: 4 }, { k: "kitchen_counter", x: 9, y: 4 }, { k: "couch_green", x: 3, y: 7 }],
    signs: [{ x: 0, y: 4, text: "From this bed you can see the yellow Ferris wheel through the window. It was due to open five days after the evacuation." },
      { x: 4, y: 4, text: "A wall calendar still turned to April 1986." },
      { x: 9, y: 4, text: "Dark mold spots the kitchen wall. Scientists found melanin-rich fungi like this growing on the walls of the ruined reactor. Some seemed to grow toward the radiation." }] });
  {
    const g = grid(36, 28, "."); border(g);
    fill(g, 0, 12, 1, 15, "."); fill(g, 0, 13, 35, 14, ",");                            // Lenin Avenue... now "the main avenue", east to the power plant
    fill(g, 17, 6, 18, 24, ",");                                                        // north-south street
    fill(g, 7, 6, 8, 12, ","); fill(g, 27, 6, 28, 12, ",");
    fill(g, 8, 15, 9, 20, ",");
    fill(g, 7, 5, 8, 5, "D"); fill(g, 8, 20, 9, 20, "D"); fill(g, 17, 5, 18, 5, "D"); fill(g, 27, 5, 28, 5, "D");
    fill(g, 4, 8, 6, 11, '"'); fill(g, 9, 8, 15, 11, '"'); fill(g, 20, 8, 26, 11, '"'); fill(g, 29, 8, 32, 11, '"');      // overgrown courtyards
    fill(g, 20, 21, 32, 25, "m"); fill(g, 2, 22, 6, 25, "m");                           // moss over old car parks
    fill(g, 32, 16, 33, 25, "T");                                                       // Red Forest edge
    g[12][3] = "S"; g[15][20] = "S"; g[20][30] = "S"; g[15][25] = "S";
    MR.MAPS.pripyat = town({ id: "pripyat", name: "Pripyat", music: "route", bg: "ground/pripyat", rows: rows(g), heal: { map: "ch_station", x: 7, y: 8 }, route: true, tuft: "summer_tuft", tuftAlt: ["fireweed_tuft", "arnica_tuft", "seed_tuft"], tuftBed: "#2f5a22",
      enc: { litter: { rate: 0.12,
          day: [{ sp: "birch_polypore", min: 50, max: 54, w: 14 }, { sp: "chaga", min: 51, max: 55, w: 8 }, { sp: "bay_bolete", min: 50, max: 54, w: 14 }, { sp: "brown_rollrim", min: 50, max: 54, w: 14 },
            { sp: "red_fly_agaric", min: 50, max: 54, w: 10 }, { sp: "parasol", min: 50, max: 53, w: 8 }, { sp: "turkey_tail", min: 50, max: 53, w: 8 }],
          night: [{ sp: "honey_mushroom", min: 50, max: 54, w: 16 }, { sp: "amethyst_deceiver", min: 50, max: 54, w: 12 }, { sp: "brown_rollrim", min: 50, max: 54, w: 10 }] },
        moss: { rate: 0.12,
          day: [{ sp: "green_mold", min: 50, max: 54, w: 14 }, { sp: "earthball", min: 50, max: 54, w: 12 }, { sp: "saffron_milkcap", min: 50, max: 54, w: 10 }, { sp: "wolfs_milk", min: 50, max: 53, w: 8 }],
          night: [{ sp: "green_mold", min: 50, max: 54, w: 14 }, { sp: "chocolate_tube", min: 50, max: 53, w: 10 }, { sp: "honey_mushroom", min: 50, max: 54, w: 10 }] } },
      props: [{ k: "b_prapt", x: 4, y: 3 }, { k: "b_prapt", x: 14, y: 3 }, { k: "b_prapt", x: 24, y: 3 }, { k: "b_prschool", x: 4, y: 18 }, { k: "ferris_wheel", x: 23, y: 17 },
        { k: "ch_reactor_far", x: 32, y: 1 }, { k: "summer_birch", x: 12, y: 18 }, { k: "summer_birch2", x: 14, y: 20 }, { k: "summer_birch", x: 21, y: 18 }, { k: "summer_birch2", x: 29, y: 19 }, { k: "summer_birch", x: 2, y: 16 },
        { k: "pine", x: 31, y: 15 }, { k: "pine", x: 30, y: 25 }, { k: "lamp_post", x: 16, y: 12 }, { k: "lamp_post", x: 19, y: 15 }],
      warps: [{ x: 0, y: 13, to: "chernobyl", tx: 29, ty: 11, face: "left" }, { x: 0, y: 14, to: "chernobyl", tx: 29, ty: 12, face: "left" },
        { x: 35, y: 13, to: "pr_plant", tx: 2, ty: 18, face: "right" }, { x: 35, y: 14, to: "pr_plant", tx: 2, ty: 19, face: "right" },
        door(7, 5, "pr_flat"), door(8, 5, "pr_flat"), door(17, 5, "pr_flat2"), door(18, 5, "pr_flat2"), door(27, 5, "pr_flat3"), door(28, 5, "pr_flat3"), door(8, 20, "pr_school"), door(9, 20, "pr_school")],
      npcs: [{ id: "pr_t1", x: 12, y: 13, sprite: "moldmaster_f", dir: "down", move: "still", trainer: { name: "Iryna", cls: "Radioecologist", team: [["birch_polypore", 52], ["chaga", 53]], sight: 3, money: 1060,
          before: ["Wolves, lynx, elk, even wild Przewalski's horses live in the Zone now. Fewer people, more animals."], after: ["The animals aren't all healthy, mind you. We're still studying how radiation affects them."] } },
        { id: "pr_t2", x: 31, y: 14, sprite: "greenthumb_m", dir: "left", move: "still", trainer: { name: "Mykola", cls: "Tree Planter", team: [["bay_bolete", 52], ["brown_rollrim", 53], ["king_bolete", 53]], sight: 3, money: 1060,
          before: ["After 1986, planters put pines all over the sandy soil here to hold it in place. Their roots and fungi keep the dust down."], after: ["Trees and fungi make a good team. Like us!"] } },
        { id: "pr_t3", x: 18, y: 22, sprite: "greenthumb_f", dir: "up", move: "still", trainer: { name: "Svitlana", cls: "Tree Planter", team: [["saffron_milkcap", 53], ["earthball", 53], ["honey_mushroom", 54]], sight: 3, money: 1080,
          before: ["The pines over in the Red Forest died in 1986. Want to battle where the new ones grow?"], after: ["Okay, okay! You're strong."] } },
        { id: "pr_guide", x: 4, y: 14, sprite: "ranger_boston", dir: "right", move: "still", talk: ["Welcome to Pripyat. It was built in 1970 for the families who worked at the power plant. Almost 50,000 people lived here.",
          "On 27 April 1986, the day after the explosion, buses took everyone away. They were told it was only going to be for three days.", "Today it's a ghost city. Please be respectful. People's whole lives are still in these buildings."] }],
      signs: [{ x: 3, y: 12, text: "PRIPYAT, founded 1970. Evacuated April 1986. The old reactor sits a few kilometers away." },
        { x: 20, y: 15, text: "A few apartment stairwells are open for a history project. Please be respectful. These were people's homes." },
        { x: 25, y: 15, text: "AMUSEMENT PARK. The Ferris wheel was due to open on 1 May 1986. It never did." },
        { x: 30, y: 20, text: "RED FOREST. These pines turned red-brown and died from radiation in 1986. Scientists found that dead leaves here rot slowly, because many of the fungi and bugs that break them down are missing." }] });
  }

  // ================= THE POWER PLANT (after all eleven badges) =================
  // Reactor 4 sits at the east end of Pripyat's main avenue. Its door opens once you win the Wing Badge in Transylvania
  // (reactor_open); inside, by the Elephant's Foot, waits the Lv. 91 E.F. Radiotroph. Scripts: 59e_reactor.js.
  room("pr_reactor", "m_core", { name: "Reactor 4: Lower Corridor", bg: "shells/pr_reactor", dark: 0.35, out: ["pr_plant", 16, 15],
    objects: [{ id: "ef_mon", x: 6, y: 5, sprite: "ef_overworld", w: 3, oy: 14, script: "ef_battle", hideIf: "ef_caught" },
      { id: "ef_mon_b", x: 7, y: 5, sprite: null, script: "ef_battle", hideIf: "ef_caught" }, { id: "ef_mon_c", x: 8, y: 5, sprite: null, script: "ef_battle", hideIf: "ef_caught" }],
    signs: [{ x: 2, y: 3, text: "A small plaque: VALERY KHODEMCHUK, 1951-1986. He was a pump operator on duty that night. His body was never found. He lies somewhere inside Reactor 4." },
      { x: 12, y: 3, text: "Old paint on the wall: ROOM 217/2. Workers found the Elephant's Foot in this steam corridor in December 1986. They photographed it from around corners." }] });
  {
    // 34 x 24, painted ground art/ground/pr_plant (Dec 25, ChatGPT; its top six rows of forest were added to fit the reactor)
    const g = grid(34, 24, ".");
    fill(g, 0, 0, 33, 8, "T"); fill(g, 0, 22, 33, 23, "T");                            // pine forest behind and below the plant
    fill(g, 0, 9, 1, 17, "T"); fill(g, 0, 20, 1, 21, "T"); fill(g, 32, 9, 33, 21, "T"); // forest at the sides
    fill(g, 4, 9, 29, 9, "T"); fill(g, 4, 9, 4, 14, "T"); fill(g, 29, 9, 29, 14, "T");  // chain-link fence around the concrete apron
    fill(g, 4, 14, 15, 14, "T"); fill(g, 18, 14, 29, 14, "T");
    fill(g, 0, 18, 24, 19, ","); fill(g, 16, 15, 17, 17, ",");                          // the avenue in from Pripyat, and the walk up to the door
    g[14][16] = "D"; g[14][17] = "D"; g[16][6] = "T"; g[17][27] = "T";                  // reactor door; two lamp posts
    MR.MAPS.pr_plant = town({ id: "pr_plant", name: "Chornobyl Power Plant", music: "route", bg: "ground/pr_plant", rows: rows(g), heal: { map: "ch_station", x: 7, y: 8 }, route: true,
      props: [{ k: "b_reactor4", x: 7, y: 11 }],
      warps: [{ x: 0, y: 18, to: "pripyat", tx: 33, ty: 13, face: "left" }, { x: 0, y: 19, to: "pripyat", tx: 33, ty: 14, face: "left" },
        Object.assign({ x: 16, y: 14, if: "ef_briefed" }, into("pr_reactor")), Object.assign({ x: 17, y: 14, if: "ef_briefed" }, into("pr_reactor"))],
      triggers: [{ x: 16, y: 14, if: "!ef_briefed", script: "reactor_gate" }, { x: 17, y: 14, if: "!ef_briefed", script: "reactor_gate" },
        { x: 3, y: 18, if: "!seen_plant", script: "plant_reveal" }, { x: 3, y: 19, if: "!seen_plant", script: "plant_reveal" }],
      npcs: [{ id: "pl_guard", x: 18, y: 15, sprite: "ranger_boston", dir: "left", move: "still", script: "plant_guard" },
        { id: "pl_bondar", x: 15, y: 16, sprite: "fruit_tech", dir: "right", move: "still", script: "bondar_plant", showIf: "reactor_open" }],
      signs: [{ x: 6, y: 16, text: "A sign on the lamp post: CHORNOBYL NUCLEAR POWER PLANT, REACTOR 4. On 26 April 1986 at 1:23 AM, a safety test went wrong and the reactor exploded." },
        { x: 27, y: 17, text: "In 1986, workers built a concrete shelter over the broken reactor in about 200 days. Today a giant steel arch covers it. Here you see Reactor 4 the way the world first saw it, in 1986." }] });
  }

  // ================= BLUE MOUNTAINS, OREGON =================
  room("or_station", "j_station", { name: "Blue Mountains Ranger Station", bg: "shells/or_station", rows: shellRows(15, 12, 5, [7]), heal: { map: "or_station", x: 7, y: 8 }, out: ["oregon", 5, 6],
    props: [{ k: "heal_counter", x: 5, y: 6 }, { k: "pc_terminal", x: 13, y: 5 }, { k: "bench", x: 1, y: 8 }, { k: "bench", x: 1, y: 10 }, { k: "trail_map", x: 11, y: 10 }],
    npcs: [{ id: "or_nurse", x: 7, y: 5, sprite: "ranger_johnston", dir: "down", move: "still", script: "heal" },
      { id: "or_st_hiker", x: 10, y: 8, sprite: "j_jogger", dir: "left", move: "still", talk: ["See all those dead firs up north, in rings? That's not drought. That's the Humongous Fungus eating their roots.",
        "Most of it is underground. You'd walk right over it and never know."] }],
    objects: [{ id: "or_pc", x: 13, y: 5, sprite: null, script: "pc" }] });
  room("or_post", "j_shop", { name: "Blue Mountain Trading Post", bg: "shells/or_post", rows: shellRows(12, 9, 4, [5, 6]), music: "town", out: ["oregon", 23, 6],
    props: [{ k: "post_counter", x: 0, y: 5 }, { k: "gear_shelf", x: 4, y: 4 }, { k: "gear_shelf", x: 4, y: 6 }, { k: "morel_basket", x: 11, y: 6 }, { k: "morel_basket", x: 11, y: 7 }],
    npcs: [{ id: "or_clerk", x: 1, y: 4, sprite: "storekeeper", dir: "down", move: "still", script: "shop", arg: ["wax_bag", "wicker", "energy_bar", "first_aid", "antidote", "mister", "wake_bell", "warm_pack", "stim"] },
      { id: "or_picker", x: 9, y: 6, sprite: "farmhand", dir: "left", move: "still", talk: ["I pick morels every spring. After a big fire, the burn fills up with them.", "You need a permit to pick in a National Forest. And always cook them! Raw morels make people sick."] }] });
  room("or_nursery", "s_spore", { name: "Fire Recovery Nursery", bg: "shells/or_nursery", rows: shellRows(10, 15, 6, [4, 5]), music: "town", out: ["oregon", 5, 18],
    props: [{ k: "conifer_trays", x: 1, y: 7 }, { k: "conifer_trays", x: 7, y: 7 }, { k: "conifer_trays", x: 1, y: 9 }, { k: "conifer_trays", x: 7, y: 9 }, { k: "conifer_trays", x: 1, y: 11 },
      { k: "soil_bags", x: 0, y: 6 }, { k: "soil_bags", x: 9, y: 6 }, { k: "soil_bags", x: 9, y: 11 }],
    npcs: [{ id: "or_nurse2", x: 4, y: 7, sprite: "greenthumb_f", dir: "down", move: "still", talk: ["After a hot wildfire, the soil can lose most of its living fungi. Tree seedlings struggle without their fungal partners.",
      "So we grow pine and fir seedlings with the right fungi already on their roots, then plant them in the burn.", "Fungi plus trees living symbiotically. That's how a forest heals. Slowly, over many years. Symbiosis is a powerful force!"] }],
    signs: [{ x: 1, y: 7, text: "Tiny pine and fir seedlings in tubes. Their roots were dusted with spores of the fungi they'll partner with in the wild." }] });
  room("or_lab", "lab", { name: "Forest Science Center", bg: "shells/or_lab", rows: shellRows(18, 13, 6, [8, 9]), out: ["oregon", 23, 18],
    props: [{ k: "soil_core_rack", x: 0, y: 6 }, { k: "soil_core_rack", x: 2, y: 6 }, { k: "computer_desk", x: 11, y: 6 }, { k: "soil_core_rack", x: 15, y: 6 }, { k: "lab_bench", x: 1, y: 8 }, { k: "lab_bench", x: 14, y: 8 },
      { k: "root_display", x: 7, y: 9 }, { k: "plant_big", x: 0, y: 12 }, { k: "plant_big", x: 17, y: 12 }],
    npcs: [{ id: "or_sci", x: 10, y: 7, sprite: "lab_tech", dir: "down", move: "still", talk: ["In 1998, scientists took samples from dying trees all over the Malheur National Forest and compared their DNA.",
      "Sample after sample matched. It was one single fungus, spread over about 965 hectares. That's bigger than 1,600 football fields!",
      "From how fast it grows, they guessed it's somewhere between 2,400 and 8,650 years old."] },
      { id: "or_sci2", x: 15, y: 10, sprite: "b_student", dir: "left", move: "still", talk: ["Lots of trees here also trade with helpful fungi, like false truffles under the Douglas-firs.",
        "Scientists still argue about how much trees really share through those links. That's what makes it fun to study!"] }],
    signs: [{ x: 8, y: 9, text: "A cross-section of a fir root, wrapped in black bootlace rhizomorphs. A note: \"Armillaria ostoyae, Malheur N.F.\"" }] });
  // The gym: Dr. Calder's chamber at the top sits behind a plug of dead roots; the middle is the soil where you grow one
  // rhizomorph cord from stump to stump (19b_data_puzzles.js); the entry hall at the bottom has two trainers.
  room("or_arena", "a_arena", { name: "Rhizomorph Tunnels", bg: "shells/or_arena", out: ["oregon", 12, 6],
    rows: MR.MAPS.a_arena.rows.map((r, y) => (y >= 8 && y <= 17 ? "X" + r.slice(1, -1) + "X" : r)),
    props: [{ k: "pz_fallen_fir", x: 1, y: 8 }, { k: "pz_fallen_fir", x: 4, y: 8 }, { k: "pz_fallen_fir", x: 9, y: 8 }, { k: "pz_fallen_fir", x: 12, y: 8 },
      { k: "boulder", x: 2, y: 10 }, { k: "mossy_log", x: 9, y: 11 }, { k: "pz_fallen_fir", x: 4, y: 13 }, { k: "boulder", x: 12, y: 13 }, { k: "pz_fallen_fir", x: 0, y: 15 },
      { k: "pz_fallen_fir", x: 1, y: 17 }, { k: "pz_fallen_fir", x: 4, y: 17 }, { k: "pz_fallen_fir", x: 9, y: 17 }, { k: "pz_fallen_fir", x: 12, y: 17 },
      { k: "mossy_log", x: 0, y: 22 }, { k: "mossy_log", x: 14, y: 22 }],
    npcs: [{ id: "ora_t1", x: 12, y: 20, sprite: "cavediver_f", dir: "left", move: "still", trainer: { name: "June", cls: "Cave Diver", team: [["honey_mushroom", 56], ["false_truffle", 57]], sight: 3, money: 1140,
        before: ["See the black cords on the walls? Rhizomorphs. They're how the big fungus travels from root to root."], after: ["Okay, you can pass."] } },
      { id: "ora_t2", x: 3, y: 21, sprite: "mycomaniac_m", dir: "right", move: "still", trainer: { name: "Wes", cls: "Mycologist", team: [["lobster", 57], ["charcoal_cup", 57], ["larch_bolete", 57]], sight: 3, money: 1140,
        before: ["Lobster mushrooms aren't even one species. It's a mold that took over a russula and turned it red!"], after: ["Nature's weird. I love it. Can't say I love losing, though..."] } },
      { id: "ora_leader", x: 11, y: 6, sprite: "s_oldman", dir: "down", move: "still", hideIf: "beat_calder",
        trainer: { name: "Dr. Calder", cls: "Leader", team: [["false_truffle", 59], ["honey_mushroom", 60], ["artists_conk", 60], ["burn_morel", 61]], sight: 0, money: 6100, leader: "badge_rhizo", flag: "beat_calder", win: "calder_win",
          before: ["DR. CALDER: Forty years I've studied what lives under these mountains. Root rot, fire, the fungi that come back after.", "DR. CALDER: You met the big one up north. Now meet my team!"],
          after: ["DR. CALDER: Ha! Well played. Your team shows signs of symbiosis within itself! Each fungi on your team works hand in hand with the next. The Rhizomorph Badge is yours."] } },
      { id: "ora_leader_post", x: 11, y: 6, sprite: "s_oldman", dir: "down", move: "still", showIf: "beat_calder", script: "calder_post" }] });
  room("or_lookout", "b_house", { name: "Fire Lookout", bg: "shells/or_lookout", music: "route", out: ["malheur", 16, 22],
    props: [{ k: "fire_finder", x: 5, y: 5 }, { k: "radio_desk", x: 9, y: 4 }, { k: "lookout_cot", x: 0, y: 7 }, { k: "wood_stove", x: 0, y: 4 }],
    signs: [{ x: 5, y: 5, text: "A fire finder: a round map of the forest with a sighting ring. Line up the sights on a smoke, and the ring tells you its exact direction." }],
    npcs: [{ id: "or_watcher", x: 7, y: 6, sprite: "ranger_johnston", dir: "down", move: "still", talk: ["I watch for smoke all summer from up here. When a fire starts, I call it in with the exact direction.",
      "Fire is part of this forest. Some pinecones and some fungi even wait for it. Burn morels pop up by the thousands the spring after.", "But giant, super-hot fires are getting more common. Those are much harder for the forest to recover from."] }] });
  {
    const g = grid(32, 24, "."); border(g);
    fill(g, 14, 0, 17, 1, "."); fill(g, 15, 0, 16, 5, ",");                             // north to the Malheur Forest
    fill(g, 2, 11, 29, 12, ","); fill(g, 15, 5, 16, 20, ",");
    fill(g, 5, 6, 6, 10, ","); fill(g, 23, 6, 24, 10, ","); fill(g, 11, 6, 12, 10, ",");
    fill(g, 5, 13, 5, 17, ","); fill(g, 23, 13, 24, 17, ",");
    fill(g, 5, 5, 6, 5, "D"); fill(g, 23, 5, 24, 5, "D"); g[17][5] = "D"; fill(g, 23, 17, 24, 17, "D");
    fill(g, 3, 19, 10, 20, '"'); fill(g, 19, 19, 28, 20, '"');
    g[8][14] = "S"; g[13][19] = "S";
    MR.MAPS.oregon = town({ id: "oregon", name: "Blue Mountains", bg: "ground/oregon", rows: rows(g), heal: { map: "or_station", x: 7, y: 8 }, route: true, tuft: "summer_tuft", tuftAlt: ["fireweed_tuft", "arnica_tuft", "seed_tuft"], tuftBed: "#2f5a22",
      enc: { litter: { rate: 0.12,
        day: [{ sp: "burn_morel", min: 54, max: 57, w: 10 }, { sp: "false_truffle", min: 54, max: 57, w: 10 }, { sp: "lobster", min: 54, max: 57, w: 12 }, { sp: "larch_bolete", min: 54, max: 57, w: 12 },
          { sp: "charcoal_cup", min: 54, max: 57, w: 10 }, { sp: "turkey_tail", min: 54, max: 57, w: 10 }, { sp: "usnea", min: 54, max: 57, w: 8 }, { sp: "shaggy_mane", min: 54, max: 57, w: 8 }],
        night: [{ sp: "honey_mushroom", min: 54, max: 58, w: 16 }, { sp: "witchs_butter", min: 54, max: 57, w: 10 }, { sp: "birds_nest", min: 54, max: 57, w: 10 }, { sp: "false_truffle", min: 54, max: 57, w: 10 }] } },
      props: [{ k: "b_orstation", x: 3, y: 3 }, { k: "node_tree", x: 17, y: 3 }, { k: "b_orpost", x: 21, y: 3 }, { k: "b_oradit", x: 10, y: 4 }, { k: "b_ornursery", x: 4, y: 15 }, { k: "b_orlab", x: 21, y: 15 },
        { k: "pine", x: 9, y: 8 }, { k: "pine", x: 13, y: 15 }, { k: "pine", x: 19, y: 8 }, { k: "larch", x: 27, y: 9 }, { k: "larch", x: 8, y: 14 }, { k: "pine", x: 28, y: 14 }, { k: "pine", x: 18, y: 15 }],
      warps: [door(5, 5, "or_station"), door(6, 5, "or_station"), door(23, 5, "or_post"), door(24, 5, "or_post"), door(5, 17, "or_nursery"), door(23, 17, "or_lab"), door(24, 17, "or_lab"),
        Object.assign({ x: 11, y: 5, if: "or_heart" }, into("or_arena")), Object.assign({ x: 12, y: 5, if: "or_heart" }, into("or_arena")),
        { x: 15, y: 0, to: "malheur", tx: 11, ty: 33, face: "up" }, { x: 16, y: 0, to: "malheur", tx: 12, ty: 33, face: "up" }],
      objects: [0, 1, 2, 3].map((i) => ({ id: "ornode" + i, x: 17 + i, y: 4, sprite: null, script: "node", arg: "oregon" }))
        .concat([11, 12].map((x) => ({ id: "or_cave" + x, x, y: 5, sprite: null, script: "locked_door", arg: "A cave mouth wrapped in black root cords, roped off. A sign: TUNNELS CLOSED WHILE THE CREW SURVEYS THE FUNGUS HEART, NORTH OF TOWN.", hideIf: "or_heart" }))),
      npcs: [{ id: "or_ranger", x: 20, y: 7, sprite: "ranger_johnston", dir: "left", move: "still", script: "or_ranger" },
        { id: "or_kid", x: 9, y: 12, sprite: "j_kid", dir: "right", move: "wander", talk: ["Squirrels dig up false truffles, eat them, and poop out the spores somewhere new. That's how the fungus gets planted!", "I think that's the grossest, coolest thing I've ever heard."] },
        { id: "or_tr1", x: 26, y: 12, sprite: "greenthumb_f", dir: "left", move: "still", trainer: { name: "Willa", cls: "Tree Planter", team: [["larch_bolete", 55], ["false_truffle", 56]], sight: 3, money: 1120,
          before: ["Western larch is a conifer that drops its needles every fall. Bet you didn't know that!"], after: ["You know your stuff."] } }],
      signs: [{ x: 14, y: 8, text: "BLUE MOUNTAINS, OREGON. These mountains are part of the homelands of the Cayuse, Umatilla, Walla Walla, Nez Perce and Northern Paiute peoples, whose nations still care for this land today." },
        { x: 19, y: 13, text: "NORTH: MALHEUR NATIONAL FOREST and the Fungus Heart. Please stay on the trail." }] });
  }
  {
    const g = grid(24, 36, "."); border(g);
    fill(g, 11, 6, 12, 35, ",");                                                         // the trail, up to the Fungus Heart clearing
    // summer tall grass where the old burn is growing back, in rounded patches
    const patch = (x0, y0, x1, y1) => { fill(g, x0, y0, x1, y1, '"'); for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) g[y][x] = "."; };
    patch(3, 11, 9, 17); g[11][4] = "."; g[17][8] = ".";
    patch(14, 10, 20, 15); g[10][19] = ".";
    patch(3, 24, 9, 31); g[24][8] = "."; g[31][4] = ".";
    patch(14, 25, 21, 31); g[25][15] = "."; g[31][20] = ".";
    g[21][16] = "D";
    g[30][13] = "S"; g[8][10] = "S";
    MR.MAPS.malheur = town({ id: "malheur", name: "Malheur Forest", music: "route", bg: "ground/malheur", rows: rows(g), heal: { map: "or_station", x: 7, y: 8 }, route: true, tuft: "summer_tuft", tuftAlt: ["fireweed_tuft", "arnica_tuft", "seed_tuft"], tuftBed: "#2f5a22",
      enc: { litter: { rate: 0.14,
        day: [{ sp: "burn_morel", min: 55, max: 58, w: 18 }, { sp: "charcoal_cup", min: 55, max: 58, w: 12 }, { sp: "false_truffle", min: 55, max: 58, w: 12 }, { sp: "lobster", min: 55, max: 58, w: 10 },
          { sp: "honey_mushroom", min: 55, max: 58, w: 12 }, { sp: "artists_conk", min: 55, max: 58, w: 8 }, { sp: "larch_bolete", min: 55, max: 58, w: 10 }],
        night: [{ sp: "honey_mushroom", min: 55, max: 59, w: 20 }, { sp: "witchs_butter", min: 55, max: 58, w: 10 }, { sp: "false_truffle", min: 55, max: 58, w: 12 }, { sp: "birds_nest", min: 55, max: 58, w: 8 }] } },
      props: [{ k: "fire_lookout", x: 15, y: 20 }, { k: "fungus_heart", x: 8, y: 4 }, { k: "burnt_snag", x: 4, y: 26 }, { k: "burnt_snag3", x: 7, y: 29 }, { k: "burnt_snag2", x: 17, y: 27 }, { k: "burnt_snag", x: 20, y: 30 },
        { k: "hemlock", x: 4, y: 20 }, { k: "hemlock", x: 19, y: 21 }, { k: "hemlock", x: 4, y: 8 }, { k: "hemlock", x: 18, y: 8 }, { k: "burnt_snag2", x: 3, y: 3 }, { k: "burnt_snag3", x: 20, y: 3 }, { k: "burnt_snag", x: 5, y: 14 }, { k: "burnt_snag3", x: 18, y: 12 },
        { k: "charred_log", x: 6, y: 21 }, { k: "charred_log2", x: 18, y: 23 }, { k: "charred_log", x: 7, y: 9 }],
      warps: [{ x: 11, y: 35, to: "oregon", tx: 15, ty: 1, face: "down" }, { x: 12, y: 35, to: "oregon", tx: 16, ty: 1, face: "down" }, door(16, 21, "or_lookout")],
      objects: [10, 11, 12, 13].map((x) => ({ id: "heart" + x, x, y: 5, sprite: null, script: "fungus_heart" })),
      npcs: [{ id: "ml_partner", x: 14, y: 7, sprite: "player_f", dir: "left", move: "still", script: "partner_heart", hideIf: "or_heart" },
        { id: "ml_t1", x: 10, y: 27, sprite: "mycomaniac_f", dir: "right", move: "still", trainer: { name: "Rosa", cls: "Mycologist", team: [["burn_morel", 56], ["charcoal_cup", 56], ["lobster", 57]], sight: 3, money: 1140,
          before: ["This burn is two springs old. The morels were everywhere last year!"], after: ["The black stumps look sad, but the forest is already coming back."] } },
        { id: "ml_t2", x: 13, y: 15, sprite: "greenthumb_m", dir: "left", move: "still", trainer: { name: "Eli", cls: "Tree Planter", team: [["false_truffle", 57], ["honey_mushroom", 57], ["turkey_tail", 58]], sight: 3, money: 1160,
          before: ["I plant seedlings in the burn every spring. Want to see what grows back?"], after: ["You're headed for the Fungus Heart? It's just up the trail."] } }],
      signs: [{ x: 13, y: 30, text: "This forest burned two summers ago. Fire is natural here, but the hottest fires can take decades to heal from." },
        { x: 10, y: 8, text: "Look for rings of dead and dying firs. Beneath them, the Humongous Fungus spreads from root to root." }] });
  }

  // ---------------- the finale in Memorial Park ----------------
  MR.MAPS.trail1.npcs.push(
    { id: "fin_prof", x: 11, y: 30, sprite: "prof", dir: "down", move: "still", script: "finale", showIf: "finale_ready", hideIf: "finale_done" },
    { id: "fin_partner", x: 12, y: 30, sprite: "player_f", dir: "down", move: "still", script: "finale", showIf: "finale_ready", hideIf: "finale_done" });

  // ---------------- painted doors that now open ----------------
  const setTile = (id, x, y, c) => { const r = MR.MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + 1); };
  const openDoor = (id, xs, y, rm) => xs.forEach((x) => { setTile(id, x, y, "D"); MR.MAPS[id].warps.push(door(x, y, rm)); });
  room("m_dome2", "m_dome", { name: "Seed Vault Dome", music: "station", out: ["moon", 28, 7],
    rows: MR.MAPS.m_dome.rows.map((r) => r.replace(/"/g, "_")),
    props: [{ k: "specimen_tank", x: 1, y: 5 }, { k: "specimen_tank", x: 4, y: 5 }, { k: "console", x: 7, y: 5 }, { k: "specimen_tank", x: 12, y: 5 }, { k: "specimen_tank", x: 15, y: 5 },
      { k: "specimen_shelf", x: 1, y: 9 }, { k: "specimen_shelf", x: 15, y: 9 }, { k: "plant_pot", x: 0, y: 12 }, { k: "plant_pot", x: 17, y: 12 }],
    npcs: [{ id: "m_holo_v", x: 9, y: 8, sprite: "holo_botanist", dir: "down", move: "still", talk: ["[FILM LOG, 1969] This dome is our backup. A frozen copy of every seed, spore and culture we brought from Earth.",
      "[FILM LOG, 1969] The cultures sleep in liquid nitrogen at minus 196 degrees. If the greenhouse fails, we can start over.", "[FILM LOG, 1971] The freezers still run on the reactor. I hope someone comes back for them."] }],
    signs: [{ x: 1, y: 5, text: "Frozen seed and spore samples, each in a labeled vial. The frost on the glass never melts." },
      { x: 7, y: 5, text: "The freezer console still reads minus 196 degrees. All systems normal." },
      { x: 15, y: 5, text: "On Earth, the Svalbard Global Seed Vault in Norway keeps over a million seed samples frozen inside a mountain, as a backup for the world's crops." }] });
  openDoor("moon", [27, 28], 6, "m_dome2");
  room("s_house2", "s_house", { name: "Fishing Cabin", music: "station", out: ["swamp", 29, 17],
    props: [{ k: "crates", x: 0, y: 3 }, { k: "bed_green", x: 10, y: 3 }, { k: "oyster_log", x: 1, y: 6 }, { k: "cafe_table", x: 6, y: 4 }],
    npcs: [{ id: "s_cabin_n", x: 8, y: 5, sprite: "s_oldman", dir: "left", move: "still", talk: ["Back from fishing! Come on in, dry off.", "Ever paddle the swamp on a moonless night? Some old logs glow green. Folks call it foxfire. But me? I know better than some ghost fox!",
      "It's fungi in the rotting wood, making their own light: Bioluminescence. Nobody knows for sure why. Maybe to call in bugs that spread their spores."] }],
    signs: [{ x: 1, y: 6, text: "A log of oyster mushrooms, grown at home. Oysters can catch and digest tiny worms in the wood for extra nitrogen!" },
      { x: 0, y: 3, text: "Crates of tomatoes and watermelons from the farm stand down the road." }] });
  MR.MAPS.swamp.objects = MR.MAPS.swamp.objects.filter((o) => o.id !== "s_locked");   // the "gone fishing" note: he's home now
  openDoor("swamp", [29], 16, "s_house2");
  room("a_hut1", "a_longhouse", { name: "Herder's Hut", music: "station", out: ["alpine", 5, 21],
    props: [{ k: "fur_rack", x: 1, y: 5 }, { k: "fur_bed", x: 12, y: 5 }, { k: "hearth", x: 6, y: 7 }, { k: "woodpile", x: 12, y: 10 }, { k: "store_basket", x: 1, y: 10 }],
    npcs: [{ id: "a_herder", x: 4, y: 8, sprite: "alpine_cloak", dir: "right", move: "still", talk: ["I bring the sheep and goats up to the high meadows every summer, like my grandparents did.",
      "Ötzi lived up here 5,300 years ago. He wore leather and fur from the same kinds of animals."] }],
    signs: [{ x: 1, y: 5, text: "A sheepskin coat, goatskin leggings and a brown-bear-fur hat. Ötzi's clothes were made from the very same animals." },
      { x: 1, y: 10, text: "A birch-bark basket. Ötzi carried two of these, and one may have held embers wrapped in maple leaves to start a fire." }] });
  openDoor("alpine", [4, 5], 20, "a_hut1");
  room("a_hut2", "a_copper", { name: "Storage Hut", music: "station", out: ["alpine", 11, 21],
    props: [{ k: "store_basket", x: 0, y: 4 }, { k: "store_basket", x: 1, y: 4 }, { k: "store_basket", x: 10, y: 4 }, { k: "woodpile", x: 0, y: 7 }, { k: "sack_pile", x: 9, y: 7 }],
    signs: [{ x: 0, y: 4, text: "Baskets of einkorn, one of the first kinds of wheat people grew. Ötzi's last meal included einkorn and ibex meat." },
      { x: 9, y: 7, text: "Sacks of dried fungi, wrapped tight to keep out the damp. Ötzi carried birch polypore on a leather strip, maybe as medicine." }] });
  openDoor("alpine", [10, 11], 20, "a_hut2");

  // a sign on a piece of furniture can be read from any side of it
  for (const id of ["pr_flat2", "pr_flat3", "ch_house", "m_dome2", "s_house2", "a_hut1", "a_hut2", "ch_memorial", "ch_station", "ch_lab", "pr_school", "or_lookout"]) {
    const m = MR.MAPS[id], extra = [];
    m.signs.forEach((sg) => { const p = m.props.find((p) => { const d = MR.PROPS[p.k]; return d && sg.x >= p.x && sg.x < p.x + d.w && sg.y >= p.y && sg.y < p.y + d.d; });
      if (p) for (let y = p.y; y < p.y + MR.PROPS[p.k].d; y++) for (let x = p.x; x < p.x + MR.PROPS[p.k].w; x++) if (!m.signs.some((o) => o.x === x && o.y === y) && !extra.some((o) => o.x === x && o.y === y)) extra.push({ x, y, text: sg.text }); });
    m.signs.push(...extra);
  }
  for (const id of ["chernobyl", "pripyat", "pr_plant", "pr_reactor", "oregon", "malheur", "ch_station", "ch_market", "ch_lab", "ch_memorial", "ch_arena", "pr_school", "pr_flat", "pr_flat2", "pr_flat3", "ch_house", "m_dome2", "s_house2", "a_hut1", "a_hut2", "or_station", "or_post", "or_nursery", "or_lab", "or_arena", "or_lookout"]) {
    const m = MR.MAPS[id]; m.id = id; ["warps", "npcs", "signs", "triggers", "objects", "props"].forEach((k) => (m[k] = m[k] || []));
  }
})();

// Battle backdrops for the post-Moon chapter. The two root-tunnel gyms have their own (art/battle/ch_arena, or_arena).
// Malheur has its own burned-forest backdrop (art/battle/malheur). The other places borrow the closest existing scene that is not another town's gym: forest for the Zone, Pripyat's streets
// and the Blue Mountains, and the abandoned Old Mission Wing for Pripyat's empty school and flats. The Blue Mountains
// ranger station and post office use the conifer forest (playthrough review).
Object.assign(MR.BATTLE_BG_ALIAS, { chernobyl: "hollow", pripyat: "hollow", pr_plant: "hollow", pr_reactor: "c_hall", oregon: "hollow",
  ch_station: "hollow", ch_market: "hollow", ch_lab: "lab", ch_memorial: "hollow", pr_school: "c_hall", pr_flat: "c_hall", pr_flat2: "c_hall", pr_flat3: "c_hall", ch_house: "hollow", m_dome2: "m_dome", s_house2: "lab", a_hut1: "alpine", a_hut2: "alpine", or_station: "hollow", or_post: "hollow", or_nursery: "lab", or_lab: "lab", or_lookout: "alpine" });
MR.BATTLE_BG_INDOOR.push("ch_arena", "or_arena");

MR.PROPS.fence_white_short = { w: 2, d: 1, ht: 0.8, color: "#f0f0f0", counter: false };

// Node trees in the new towns: [id, menu name, arrival x, arrival y, open?]
MR.NODE_EXTRA = [
  ["chernobyl", "Chornobyl", 15, 5, () => MR.flag("ch_open")],
  ["oregon", "Blue Mountains", 18, 5, () => MR.G.badges.includes("badge_shield")],
];

// Painted ground has no signposts, so a sign tile was an invisible wall you could read (Tom, Dec 26, Blue Mountains). Stand a small wooden
// sign on every sign tile of a painted outdoor map. Not on the Pripyat plant road (its signs hang on painted lamp posts), the Battle Isles
// (they put a trail map beside each sign), the reactor hall (plaques on the painted wall), or the washed-out steps and rockfall, which are
// barriers you read, not signs.
MR.PROPS.wood_sign = { w: 1, d: 1, ht: 1.25, color: "#8a5e38" };
for (const m of Object.values(MR.MAPS)) {
  if (!m.bg || !(m.signs || []).length || /^isle_/.test(m.id) || ["pr_plant", "pr_reactor", "tea_terraces", "alpine_pass"].includes(m.id)) continue;
  if (!m.bg.startsWith("ground/")) continue;
  m.props = m.props || [];
  for (const s of m.signs) {
    const taken = m.props.some((p) => { const P = MR.PROPS[p.k] || { w: 1, d: 1 }; return s.x >= p.x && s.x < p.x + P.w && s.y >= p.y && s.y < p.y + P.d; });
    if (!taken) m.props.push({ k: "wood_sign", x: s.x, y: s.y });
  }
}
