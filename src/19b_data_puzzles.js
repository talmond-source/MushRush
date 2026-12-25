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
  });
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

  // Oregon: Rhizomorph Tunnels. Grow the honey fungus's network stump to stump, in order, until it reaches the dead roots
  // plugging the tunnel and rots them away. Armillaria spreads through the soil by black "bootlace" cords called
  // rhizomorphs, from wood it already lives in to the next root. That is how one fungus here covers a whole mountainside.
  const O = MR.MAPS.or_arena;
  const orDone = ["The rhizomorphs reach the plug of dead roots. The honey fungus rots the old wood soft, and it crumbles away!",
    "That's how the Humongous Fungus grew so big: cord by cord, root by root."];
  const orNot = "An old stump. No rhizomorph reaches it yet. Rhizomorphs grow out from wood the fungus already lives in.";
  O.objects.push(
    ...sw("ora", 1, 2, 16, "pz_stump_food", "pz_stump_on", ["Honey mushrooms crowd the base of this stump. The fungus already lives in this wood.",
      "You rake away the dead needles. Black cords called rhizomorphs push out through the soil, toward the next stump!"], "Black rhizomorph cords run out from this stump.", orDone),
    ...sw("ora", 2, 6, 11, "pz_stump", "pz_stump_on", ["A rhizomorph from the first stump has reached this one.",
      "You clear the needles. The black cord wraps the old roots, and honey mushrooms pop up. It grows on toward the next stump."],
      "Black rhizomorph cords run out from this stump.", orDone, { needs: "ora_sw1", notYet: orNot }),
    ...sw("ora", 3, 12, 11, "pz_stump", "pz_stump_on", ["Another cord has made it here.", "You clear the way. Honey mushrooms sprout, and the rhizomorph pushes on toward the dead roots blocking the tunnel!"],
      "Black rhizomorph cords run out from this stump.", orDone, { needs: "ora_sw2", notYet: orNot }),
    { id: "ora_roots", x: 14, y: 9, sprite: "pz_roots", w: 2, oy: 16, script: "pz_say", hideIf: "ora_open",
      arg: ["A plug of old dead roots fills the tunnel.", "Honey fungus can rot dead roots soft, but its rhizomorphs don't reach this far yet. They grow out stump to stump."] },
    { id: "ora_roots1", x: 15, y: 9, sprite: null, script: "pz_say", hideIf: "ora_open", arg: "A plug of old dead roots fills the tunnel." });
  // the network you grew shows on the floor: a trail of cords from each stump to the next, and from the last one to the gap
  // path runs from one stump (first cell) to the next stump or the gap (last cell); the cells between get cord tiles that join up
  const side = ([x, y], [nx, ny]) => (nx < x ? "l" : nx > x ? "r" : ny < y ? "u" : "d");
  const TILE = { lr: "h", rl: "h", ud: "v", du: "v", lu: "lu", ul: "lu", ld: "ld", dl: "ld", ru: "ru", ur: "ru", rd: "rd", dr: "rd" };
  const trail = (flag, path) => path.slice(1, -1).forEach((c, i) => O.objects.push({ id: `ora_c_${c[0]}_${c[1]}`, x: c[0], y: c[1], floor: true, pass: true, showIf: flag,
    sprite: "pz_cords_" + TILE[side(c, path[i]) + side(c, path[i + 2])] }));
  trail("ora_sw1", [[2, 16], [2, 15], [2, 14], [2, 13], [2, 12], [2, 11], [3, 11], [4, 11], [5, 11], [6, 11]]);
  trail("ora_sw2", [[6, 11], [7, 11], [8, 11], [9, 11], [10, 11], [11, 11], [12, 11]]);
  trail("ora_sw3", [[12, 11], [13, 11], [14, 11], [14, 10], [14, 9], [14, 8]]);
})();
