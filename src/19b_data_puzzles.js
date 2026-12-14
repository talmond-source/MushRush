// Gym puzzles (Dec 11 "1.1" tile art in art/props/pz_*.png). Each arena's last gap is closed until you solve its room.
// Switches: talk to all three to set their flags; the gym's "done" flag opens the gate. Ice: floor panels you slide across.
(function () {
  Object.assign(MR.PROPS, {
    pz_log: { w: 1, d: 1, ht: 0.6, color: "#6a4a2a" }, pz_log_on: { w: 1, d: 1, ht: 0.8, color: "#d8c890" },
    pz_node: { w: 1, d: 1, ht: 0.3, color: "#4a3a2a" }, pz_node_on: { w: 1, d: 1, ht: 0.3, color: "#40e0c0" },
    pz_ice: { w: 1, d: 1, ht: 0, color: "#a0d0f0" }, pz_snow: { w: 1, d: 1, ht: 0, color: "#f0f4ff" }, pz_ice_crack: { w: 1, d: 1, ht: 0, color: "#90c0e8" },
    pz_ice_block: { w: 1, d: 1, ht: 1, color: "#b0e0ff" }, pz_door: { w: 1, d: 1, ht: 1.2, color: "#c8b898" }, pz_door_open: { w: 1, d: 1, ht: 1.2, color: "#303030" },
    pz_gate: { w: 3, d: 1, ht: 0.8, color: "#d8b020" }, pz_gate_open: { w: 3, d: 1, ht: 1.5, color: "#707070" },
  });
  const sw = (gym, n, x, y, off, on, text, onText, doneText) => {
    const flag = gym + "_sw" + n, arg = { flag, group: [1, 2, 3].map((i) => gym + "_sw" + i), done: gym + "_open", text, doneText };
    return [{ id: flag, x, y, sprite: off, script: "pz_switch", arg, hideIf: flag },
            { id: flag + "_on", x, y, sprite: on, script: "pz_say", arg: onText, showIf: flag }];
  };
  const gate = (gym, x, y, locked) => [
    { id: gym + "_gate", x, y, sprite: "pz_gate", w: 3, oy: 15, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate1", x: x + 1, y, sprite: null, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate2", x: x + 2, y, sprite: null, script: "pz_say", arg: locked, hideIf: gym + "_open" },
    { id: gym + "_gate_open", x, y, sprite: "pz_gate_open", w: 3, oy: 15, pass: true, showIf: gym + "_open" }];

  // Cypress Landing: Fruiting Tunnels. Wake three oyster logs.
  MR.MAPS.s_arena.objects.push(
    ...sw("sa", 1, 1, 9, "pz_log", "pz_log_on", ["A bare log, full of oyster mycelium. You splash cold water over it.", "Growers 'shock' logs like this to wake them up. Oyster mushrooms burst out!"], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
    ...sw("sa", 2, 8, 10, "pz_log", "pz_log_on", ["Another sleepy log. You give it a cold splash.", "Pop! A cluster of oysters fans out from the bark."], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
    ...sw("sa", 3, 15, 12, "pz_log", "pz_log_on", ["One more log. You splash it with cold water.", "Oyster mushrooms burst out of the holes!"], "Oyster mushrooms are fruiting from this log.", "All three logs are fruiting! Up ahead, the gate swings open."),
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
})();
