// node test/puzzle_reset.test.js : a puzzle room whose half-done state is kept in flags (the Valley mirrors, the koji
// braziers) starts over when you walk back in, until it's solved (Tom, Dec 30). Rooms that keep nothing between visits
// (the Chornobyl trays, the Oregon cord, the ice, the planks, the switches) need no reset. A solved room never resets.
const MR = require("./load")();
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } };
const src = require("fs").readFileSync(__dirname + "/../src/52_scene_world.js", "utf8");
ok(/MR\.enterPuzzle\(MR\.MAPS\[id\]\)/.test(src), "World.loadMap calls MR.enterPuzzle when the map changes");
for (const [id, solved, pre] of [["eg_arena", "ega_open", "ega_m"], ["tk_arena", "tka_open", "tka_b"]]) {
  const m = MR.MAPS[id]; ok(m.puzzleReset && m.puzzleReset.flags.length, `${id}: has a reset`);
  MR.G = MR.newGame("R"); m.puzzleReset.flags.forEach((f) => MR.setFlag(f));
  MR.enterPuzzle(m); ok(m.puzzleReset.flags.every((f) => !MR.flag(f)), `${id}: walking in puts the puzzle back to the start`);
  m.puzzleReset.flags.forEach((f) => MR.setFlag(f)); MR.setFlag(solved);
  MR.enterPuzzle(m); ok(m.puzzleReset.flags.every((f) => MR.flag(f)), `${id}: a solved room is left alone`);
  ok(m.puzzleReset.flags.every((f) => f.startsWith(pre)), `${id}: only the puzzle's own switches are reset`);
}
// every other gym puzzle: nothing about its half-done state is kept in flags, other than the switch gyms, which only add up
const flagged = ["eg_arena", "tk_arena"];
for (const id of Object.keys(MR.MAPS).filter((k) => /_arena$/.test(k) && !flagged.includes(k))) {
  const m = MR.MAPS[id]; ok(!m.koji && !m.mirror, `${id}: no flag-kept puzzle without a reset`);
}
if (fails) process.exit(1); console.log("ok: half-done puzzle rooms reset when you walk back in");
