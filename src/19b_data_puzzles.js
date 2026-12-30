// Gym puzzles (Dec 11 "1.1" tile art in art/props/pz_*.png). Each arena's last gap is closed until you solve its room.
// Switches: talk to all three to set their flags; the gym's "done" flag opens the gate. Ice: floor panels you slide across.
(function () {
  Object.assign(MR.PROPS, {
    pz_log: { w: 1, d: 1, ht: 0.6, color: "#6a4a2a" }, pz_log_on: { w: 1, d: 1, ht: 0.8, color: "#d8c890" },
    pz_node: { w: 1, d: 1, ht: 0.3, color: "#4a3a2a" }, pz_node_on: { w: 1, d: 1, ht: 0.3, color: "#40e0c0" },
    pz_ice: { w: 1, d: 1, ht: 0, color: "#a0d0f0" }, pz_snow: { w: 1, d: 1, ht: 0, color: "#f0f4ff" }, pz_ice_crack: { w: 1, d: 1, ht: 0, color: "#90c0e8" },
    pz_ice_block: { w: 1, d: 1, ht: 1, color: "#b0e0ff" }, pz_door: { w: 1, d: 1, ht: 1.2, color: "#c8b898" }, pz_door_open: { w: 1, d: 1, ht: 1.2, color: "#303030" },
    pz_gate: { w: 3, d: 1, ht: 0.8, color: "#d8b020" }, pz_gate_open: { w: 3, d: 1, ht: 1.5, color: "#707070" }, pz_gate_arm: { w: 3, d: 1, ht: 1.5, color: "#d8b020" },
    // post-Moon gyms (drawn by tools/art/gym_puzzles.py)
    pz_hot: { w: 1, d: 1, ht: 0.2, color: "#9a9ea0" }, pz_hot_on: { w: 1, d: 1, ht: 0.5, color: "#2a2030" },
    pz_plate: { w: 1, d: 1, ht: 0.2, color: "#9a9ea0" }, pz_tray: { w: 1, d: 1, ht: 0.5, color: "#2a2030" }, pz_tray_on: { w: 1, d: 1, ht: 0.5, color: "#2a2030" },
    pz_blast: { w: 2, d: 1, ht: 1.8, color: "#7a8288" }, pz_blast_open: { w: 2, d: 1, ht: 1.8, color: "#303030" }, reset_lever: { w: 1, d: 1, ht: 1.2, color: "#c83a2a" },
    pz_stump: { w: 1, d: 1, ht: 0.8, color: "#7a5a3a" }, pz_stump_food: { w: 1, d: 1, ht: 0.8, color: "#c8923a" }, pz_stump_on: { w: 1, d: 1, ht: 0.8, color: "#c8923a" },
    ...Object.fromEntries(["h", "v", "lu", "ld", "ru", "rd"].map((k) => ["pz_cords_" + k, { w: 1, d: 1, ht: 0, color: "#20140c" }])), pz_roots: { w: 2, d: 1, ht: 1.2, color: "#8a6a4a" },
    pz_root_tip: { w: 1, d: 1, ht: 0.3, color: "#e8d8b0" }, pz_rootwall: { w: 2, d: 1, ht: 1.5, color: "#6a4a2a" }, pz_fallen_fir: { w: 3, d: 1, ht: 0.7, color: "#6a5a3a" }, pz_dead_stump: { w: 1, d: 1, ht: 0.8, color: "#8a8478" },
  });
  // Walking into an unsolved puzzle room from somewhere else puts it back to the start, so a room can't be left in a state
  // you can't get out of (Tom, Dec 30: the koji braziers). map.puzzleReset = { solved: flag, flags: [flags to clear] }.
  // Called by World.loadMap when the map changes; test/puzzle_reset.test.js checks every gym.
  MR.enterPuzzle = (m) => {
    const R = m && m.puzzleReset; if (!R || MR.flag(R.solved)) return false;
    R.flags.forEach((f) => { if (MR.G.flags[f]) delete MR.G.flags[f]; }); return true;
  };
  const sw = (gym, n, x, y, off, on, text, onText, doneText, more) => {
    const flag = gym + "_sw" + n, arg = Object.assign({ flag, group: [1, 2, 3].map((i) => gym + "_sw" + i), done: gym + "_open", text, doneText }, more);
    return [{ id: flag, x, y, sprite: off, script: "pz_switch", arg, hideIf: flag },
            { id: flag + "_on", x, y, sprite: on, script: "pz_say", arg: onText, showIf: flag }];
  };
  const gate = (gym, x, y, locked) => [
    { id: gym + "_gate", x, y, sprite: "pz_gate", w: 3, oy: 15, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate1", x: x + 1, y, sprite: null, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate2", x: x + 2, y, sprite: null, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate_open", x, y, sprite: "pz_gate_open", w: 3, oy: 15, pass: true, showIf: gym + "_open" },
    // the raised arm reaches up over the lane, so it is drawn behind anyone walking through (tools/art/gate_arm.py)
    { id: gym + "_gate_arm", x, y, sprite: "pz_gate_arm", w: 3, oy: 15, pass: true, depth: (y - 2) * 16 + 8, showIf: gym + "_open" }];

  // Cypress Landing: Fruiting Tunnels. Wake three oyster logs.
  MR.MAPS.s_arena.objects.push(
    ...sw("sa", 1, 1, 9, "pz_log", "pz_log_on", ["A bare log, full of oyster mycelium. You splash cold water over it.", "Growers 'shock' logs like this to wake them up. Oyster mushrooms burst out!"], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
    ...sw("sa", 2, 8, 10, "pz_log", "pz_log_on", ["Another sleepy log. You give it a cold splash.", "Pop! A cluster of oysters fans out from the bark."], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
    ...sw("sa", 3, 15, 11, "pz_log", "pz_log_on", ["One more log. You splash it with cold water.", "Oyster mushrooms burst out of the holes!"], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
    ...gate("sa", 13, 8, "A gate blocks the way. The sign says: STAFF ONLY. Get all three logs fruiting first."));

  // Qingyuan: Mycelium Cellars. Light three patches of the network.
  MR.MAPS.q_arena.objects.push(
    ...sw("qa", 1, 1, 9, "pz_node", "pz_node_on", ["A dark patch of mycelium. You press your hand to it.", "Light runs out along the threads!"], "This patch of mycelium is glowing.", "All three patches glow. The signal runs through the network, and the gate ahead opens."),
    ...sw("qa", 2, 9, 11, "pz_node", "pz_node_on", ["Another dark patch. You touch it.", "It flickers, then glows bright."], "This patch of mycelium is glowing.", "All three patches glow. The signal runs through the network, and the gate ahead opens."),
    ...sw("qa", 3, 15, 10, "pz_node", "pz_node_on", ["The last dark patch. You touch it.", "Light spreads through the threads like a message passed hand to hand."], "This patch of mycelium is glowing.", "All three patches glow. The signal runs through the network, and the gate ahead opens."),
    ...gate("qa", 13, 8, "A gate blocks the way. Its lock is woven from mycelium threads. Maybe the network needs waking up."));

  // Boston: Old T Tunnels. Power the lab door from three mycelium patches.
  MR.MAPS.b_arena.props.push({ k: "tile_pillar", x: 13, y: 9 }, { k: "tile_pillar", x: 15, y: 9 });
  MR.MAPS.b_arena.objects.push(
    ...sw("ba", 1, 1, 10, "pz_node", "pz_node_on", ["Genetitech wired this mycelium patch into the door's power line.", "You switch it on. It hums and glows."], "This power patch is on.", "All three power patches are on. Click! The lab door's light turns green."),
    ...sw("ba", 2, 8, 12, "pz_node", "pz_node_on", ["Another wired-up mycelium patch. You switch it on.", "It hums and glows."], "This power patch is on.", "All three power patches are on. Click! The lab door's light turns green."),
    ...sw("ba", 3, 15, 11, "pz_node", "pz_node_on", ["The last power patch. You switch it on.", "It hums and glows."], "This power patch is on.", "All three power patches are on. Click! The lab door's light turns green."),
    { id: "ba_door", x: 14, y: 9, sprite: "pz_door", oy: 15, script: "pz_say", arg: "The door's light is red. A label says: THREE POWER PATCHES. ALL MUST BE ON.", hideIf: "ba_open" },
    { id: "ba_door_open", x: 14, y: 9, sprite: "pz_door_open", oy: 15, pass: true, showIf: "ba_open" });

  // Ötztal: Glacier Ice Tunnels. Slide across the ice to reach the gap by the chief.
  const A = MR.MAPS.a_arena; A.ice = true;
  const blocks = [[4, 10], [6, 11], [6, 12], [10, 12], [11, 11], [12, 10], [13, 11], [14, 12], [15, 10]], isBlock = (x, y) => blocks.some(([bx, by]) => bx === x && by === y);
  for (let y = 10; y <= 12; y++) for (let x = 0; x < 16; x++) {
    if (isBlock(x, y)) A.objects.push({ id: `ai_${x}_${y}`, x, y, sprite: "pz_ice_block", oy: 15, script: "pz_say", arg: "A solid block of glacier ice. It won't budge." });
    else A.objects.push({ id: `ai_${x}_${y}`, x, y, sprite: (x * 7 + y * 3) % 5 === 0 ? "pz_ice_crack" : "pz_ice", floor: true, pass: true, ice: true });
  }
  for (let x = 0; x < 16; x++) A.objects.push({ id: `as_${x}`, x, y: 13, sprite: "pz_snow", floor: true, pass: true });

  // Chornobyl: Polissya Shelter. Push three trays of melanized (black) fungus onto the three hot spots to open the blast door.
  // Melanin soaks up some radiation: black fungi grew on the walls of the wrecked reactor, and a thin layer of one was tested
  // as a shield on the International Space Station. The trays roll one cell per push (52_scene_world.js tryPush) and stay
  // inside the tray room; leaving the room or pulling the lever puts them back. test/puzzles.test.js solves it.
  const CH = MR.MAPS.ch_arena;
  CH.push = { box: [0, 9, 15, 15], plates: [[7, 9], [2, 10], [13, 10]], on: "pz_tray_on", flag: "cha_open", solved: "cha_solved" };
  const trayTalk = ["A heavy steel tray on little wheels, crusted with black fungus. It soaks up some radiation.", "Walk into it to push it. Get one onto each hot spot."];
  CH.objects.push(
    ...CH.push.plates.map(([x, y], i) => ({ id: "cha_plate" + i, x, y, sprite: "pz_plate", floor: true, pass: true, hideIf: "cha_open" })),
    ...[[6, 11], [3, 12], [10, 12]].map(([x, y], i) => ({ id: "cha_tray" + i, x, y, sprite: "pz_tray", oy: 14, push: true, script: "pz_say", arg: trayTalk, hideIf: "cha_open" })),
    ...CH.push.plates.map(([x, y], i) => ({ id: "cha_done" + i, x, y, sprite: "pz_tray_on", oy: 14, script: "pz_say", arg: "A tray of black fungus covers this hot spot. The Geiger counter clicks slowly here now.", showIf: "cha_open" })),
    { id: "cha_lever", x: 6, y: 17, sprite: "reset_lever", oy: 14, script: "push_reset", arg: ["A red lever by the tray room door. A label shows the trays rolling back to the start.", "Pull it?"] },
    { id: "cha_blast", x: 7, y: 8, sprite: "pz_blast", w: 2, oy: 15, script: "pz_say", hideIf: "cha_open",
      arg: ["A round steel blast door. The lamp above it is red, and a Geiger counter beside it clicks fast.", "A note: SHIELD ALL THREE HOT SPOTS IN THE TRAY ROOM, THEN THE DOOR OPENS."] },
    { id: "cha_blast1", x: 8, y: 8, sprite: null, script: "pz_say", hideIf: "cha_open", arg: "The blast door is shut tight." },
    { id: "cha_blast_open", x: 7, y: 8, sprite: "pz_blast_open", w: 2, oy: 15, pass: true, depth: 6 * 16, showIf: "cha_open" });

  // Oregon: Rhizomorph Tunnels. Grow one honey-fungus cord (a rhizomorph) across the soil bed from the living stump. Armillaria
  // spreads by black "bootlace" cords from wood it already lives in to the next root, and a cord can only grow so far before it
  // needs new wood to feed on. So here the cord grows one tile per step, can't cross itself, and can reach 9 tiles past the last
  // stump it fed on (52_scene_world.js cordStep; Tom asked for 9 on Dec 26, it was 7). The moment it has fed on all four dead
  // stumps the fungus is strong enough to rot the plug of dead roots, the cord is done and you walk on freely. The soil bed has
  // its own dark floor (art/shells/or_arena) so it reads apart from the tiled entrance and the leader's end.
  // test/puzzles.test.js solves it; test/push.test.js plays it.
  const O = MR.MAPS.or_arena;
  O.cord = { box: [0, 9, 15, 16], start: [7, 16], from: [7, 17], stumps: [[3, 11], [12, 11], [9, 14], [12, 16]], reach: 9, flag: "ora_open", solved: "ora_solved" };
  O.objects.push(
    { id: "ora_start", x: 7, y: 17, sprite: "pz_stump_food", script: "cord_start",
      arg: ["Honey mushrooms crowd this stump. The fungus lives in this wood.", "Grow a rhizomorph from here? The black cord follows you, one tile per step. It can't cross itself."] },
    ...O.cord.stumps.map(([x, y], i) => ({ id: "ora_stump" + i, x, y, sprite: "pz_dead_stump", script: "pz_say", hideIf: "ora_open",
      arg: ["An old dead stump. If your cord grows right next to it, the fungus can feed on the wood and grow farther."] })),
    ...O.cord.stumps.map(([x, y], i) => ({ id: "ora_stump_on" + i, x, y, sprite: "pz_stump_on", script: "pz_say", showIf: "ora_open", arg: "Honey mushrooms fruit from this stump now." })),
    { id: "ora_plug", x: 7, y: 8, sprite: "pz_rootwall", w: 2, oy: 15, script: "pz_say", hideIf: "ora_open",
      arg: ["A plug of old dead roots fills the tunnel.", "Honey fungus can rot dead roots soft, once it's strong enough. Feed a cord on all four dead stumps in the soil."] },
    { id: "ora_plug1", x: 8, y: 8, sprite: null, script: "pz_say", hideIf: "ora_open", arg: "A plug of old dead roots fills the tunnel." });
})();
