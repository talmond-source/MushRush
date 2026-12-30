// node test/gym_trainers.test.js : in each expansion gym you can't reach the leader without walking into every
// gym trainer's line of sight (Tom, Dec 30: "gyms need to have trainers you have to fight prior to the gym leader").
// Walks from the entrance with the puzzle taken as solved (gates gone), treating each trainer's sight line as a wall
// in turn: if the leader can still be reached with that trainer's sight blocked off, that trainer can be skipped.
const MR = require("./load")();
MR.G = MR.newGame("Gyms");
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
let fails = 0;
for (const id of ["eg_arena", "al_arena", "pa_arena", "tk_arena", "tr_arena"]) {
  const m = MR.MAPS[id], grid = MR.buildTileGrid(m.rows), h = grid.length, w = grid[0].length;
  const tile = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : MR.TILES[grid[y][x]]);
  const props = (m.props || []).filter((p) => !p.hideIf).map((p) => Object.assign({ x: p.x, y: p.y }, MR.PROPS[p.k]));
  const objs = (m.objects || []).filter((o) => !o.hideIf && !o.showIf && !o.pass);
  const npcs = (m.npcs || []).filter((n) => !n.hideIf && n.move !== "wander");
  const solid = (x, y) => { const t = tile(x, y); return !t || t.solid || t.key === "exit" || props.some((p) => !p.pass && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.d)
    || objs.some((o) => o.x === x && o.y === y) || npcs.some((n) => n.x === x && n.y === y); };
  const trainers = npcs.filter((n) => n.trainer && !n.trainer.leader && n.trainer.sight);
  const leader = (m.npcs || []).find((n) => n.trainer && n.trainer.leader);
  const sight = (n) => { const out = [], [dx, dy] = DIRS[n.dir]; for (let k = 1; k <= n.trainer.sight; k++) { const x = n.x + dx * k, y = n.y + dy * k; if (solid(x, y)) break; out.push(x + "," + y); } return out; };
  const reach = (wall) => { const [sx, sy] = m.entry, seen = new Set([sx + "," + sy]), q = [[sx, sy]];
    while (q.length) { const [x, y] = q.shift(); if (Math.abs(x - leader.x) + Math.abs(y - leader.y) === 1) return true;
      for (const [dx, dy] of N4) { const k = (x + dx) + "," + (y + dy); if (!seen.has(k) && !wall.has(k) && !solid(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    return false; };
  if (!reach(new Set())) { console.log(`FAIL ${id}: leader can't be reached at all`); fails++; continue; }
  if (trainers.length < 2) { console.log(`FAIL ${id}: only ${trainers.length} gym trainers`); fails++; }
  for (const t of trainers) {
    const s = sight(t);
    if (m.entry + "" === s.find((c) => c === m.entry + "")) continue;
    if (reach(new Set(s))) { console.log(`FAIL ${id}: ${t.trainer.name} (${t.x},${t.y} facing ${t.dir}, sight ${t.trainer.sight}) can be walked around`); fails++; }
  }
}
if (fails) { console.log(fails + " problem(s)"); process.exit(1); } else console.log("ok: every gym trainer stands in the way");
