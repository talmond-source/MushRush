// node test/reach.test.js [-v] : walks the whole game from a new save and checks that every door, warp,
// person and interactive object can actually be reached. Catches soft-locks like a building whose front
// door sits in a pocket you can't walk into.
//
// How it walks (mirrors World.tryMove / blocked / interact in 52_scene_world.js):
// - a cell is blocked by a solid tile, by a prop's footprint (except on warp cells), by an object (not "pass"),
//   or by a person who stands still. Ledges can only be jumped in their direction.
// - stepping onto a warp takes it. Story-gated warps, props and objects are taken as eventually open
//   (anything with hideIf counts as gone, anything with showIf counts as there), so this checks the map
//   layout, not the story order.
// - teleports that live in scripts are added by hand below: node trees, the cellar door, the rocket and back.
// - a person or object counts as reachable when you can stand next to it and face it, or face it across a counter.
const MR = require("./load")();
MR.G = MR.newGame("Reach");
const verbose = process.argv.includes("-v");
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// ---------- per-map static walkability ----------
let cache = {}, NPC_SOLID = true;   // the second walk (below) lets you walk through people, to find ground they cut off
function info(id) {
  if (cache[id]) return cache[id];
  const m = MR.MAPS[id], grid = MR.buildTileGrid(m.rows), h = grid.length, w = grid[0].length;
  const tile = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : MR.TILES[grid[y][x]]);
  const props = (m.props || []).filter((p) => !p.hideIf).map((p) => Object.assign({ x: p.x, y: p.y, k: p.k }, MR.PROPS[p.k]));
  const propAt = (x, y) => props.find((p) => !p.pass && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.d);
  const objs = (m.objects || []).filter((o) => !o.hideIf);
  const objAt = (x, y) => objs.find((o) => o.x === x && o.y === y && !o.pass);
  const npcs = (m.npcs || []).filter((n) => !n.hideIf && n.move !== "wander");
  const npcAt = (x, y) => NPC_SOLID && npcs.find((n) => n.x === x && n.y === y);
  const isWarp = (x, y) => m.warps.some((q) => q.x === x && q.y === y);
  const blocked = (x, y) => { const t = tile(x, y); return !t || t.solid || !!npcAt(x, y) || !!objAt(x, y) || (!!propAt(x, y) && !isWarp(x, y)); };
  return (cache[id] = { m, w, h, tile, propAt, objAt, npcAt, blocked });
}

// ---------- teleports that scripts do ----------
// node trees open the globe (57b_globe.js), which reaches every node town (MR.nodeTowns, 19c_data_globe.js) and, after the first flight, the Moon
const NODE_DESTS = MR.nodeTowns().map((t) => [t.id, t.x, t.y]).concat([["moon", MR.GLOBE_MOON.x, MR.GLOBE_MOON.y]]);
const qa = MR.MAPS.q_arena.rows, qy = qa.findIndex((r) => r.includes("E"));
const SCRIPT_TP = { node: NODE_DESTS, cellar_door: [["q_arena", qa[qy].indexOf("E"), qy - 1]], launch: [["moon", 17, 20]], commander_moon: [["cape", 17, 7]],
  spore_gate: [["egypt", 10, 8]], tw_reception: [["tw_single", 2, 7], ["tw_double", 3, 7]], tk_ferry: [["tk_glow", 2, 11]], tr_tour: [["tr_castle", 8, 11]] };   // the expansion: the BioLab's Spore Gate to 1922, the Tokyo ferry, the castle tour

// ---------- walk the whole game ----------
const key = (id, x, y) => id + ":" + x + ":" + y;
let seen = new Set(), queue = [], met = new Map();   // met: "map:kind:index" -> how it was reached
function visit(id, x, y) {
  const k = key(id, x, y); if (seen.has(k)) return; seen.add(k); queue.push([id, x, y]);
}
function arrive(id, x, y) {   // stand on a cell; a warp under you fires at once
  const I = info(id), wp = I.m.warps.find((q) => q.x === x && q.y === y);
  visit(id, x, y);
  if (wp && MR.MAPS[wp.to]) visit(wp.to, wp.tx, wp.ty);
}
function touch(id, kind, i, def) {
  const k = id + ":" + kind + ":" + i; if (met.has(k)) return; met.set(k, true);
  (SCRIPT_TP[def.script] || []).forEach(([to, x, y]) => visit(to, x, y));
}
function walkAll() {
visit(MR.G.map, MR.G.x, MR.G.y);
while (queue.length) {
  const [id, x, y] = queue.shift(), I = info(id), m = I.m;
  for (const [d, [dx, dy]] of Object.entries(DIRS)) {
    const nx = x + dx, ny = y + dy, t = I.tile(nx, ny);
    // look at what's in front (and across a counter)
    let fx = nx, fy = ny;
    const front = (fx, fy) => {
      let any = false;   // several story versions of a person or object can share a cell: touch them all
      m.objects.forEach((o, i) => { if (o.x === fx && o.y === fy && !o.pass) { touch(id, "obj", i, o); any = true; } });
      m.npcs.forEach((n, i) => { if (n.x === fx && n.y === fy) { touch(id, "npc", i, n); any = true; } });
      return any;
    };
    if (!front(fx, fy)) { const pr = I.propAt(fx, fy); if ((t && t.counter) || (pr && pr.counter)) front(fx + dx, fy + dy); }
    // move
    if (!t) { if (m.warps.some((q) => q.x === x && q.y === y)) arrive(id, x, y); continue; }
    if (t.ledge === d) { if (!I.blocked(nx + dx, ny + dy)) arrive(id, nx + dx, ny + dy); continue; }
    if (t.ledge) continue;
    if (!I.blocked(nx, ny)) arrive(id, nx, ny);
  }
}

}
walkAll();
// ---------- people in the way ----------
// Walk again as if nobody stood anywhere. Any ground you could reach that way but not with everyone in place is cut off by
// a person standing in a gap (Tom, Dec 30: two people blocking the only way into the Paris tunnels). A person may stand in
// front of one cell of their own (a shopkeeper's corner behind the counter), not more.
const solidSeen = seen, solidMet = met;
NPC_SOLID = false; cache = {}; seen = new Set(); queue = []; met = new Map(); walkAll();
const openSeen = seen; seen = solidSeen; met = solidMet; NPC_SOLID = true; cache = {};
const cutOff = {};
for (const k of openSeen) { if (solidSeen.has(k)) continue; const [id, x, y] = k.split(":"); const I = info(id);
  if (I.npcAt(+x, +y)) continue;                                     // the person's own cell
  (cutOff[id] = cutOff[id] || []).push(x + "," + y); }
// ---------- report ----------
const problems = [];
for (const [id, cells] of Object.entries(cutOff)) if (cells.length > 1)
  problems.push(`${id}: people standing in a gap cut off ${cells.length} cells (${cells.slice(0, 6).join(" ")}${cells.length > 6 ? " ..." : ""})`);
const reachedMaps = new Set([...seen].map((k) => k.split(":")[0]));
for (const id of Object.keys(MR.MAPS)) {
  const I = info(id), m = I.m;
  if (!reachedMaps.has(id)) { problems.push(`${id}: the whole map is never reached`); continue; }
  // doors and warps: group neighbouring cells that go to the same place
  const groups = [];
  m.warps.forEach((wp) => { const g = groups.find((g) => g.to === wp.to && g.cells.some(([a, b]) => Math.abs(a - wp.x) + Math.abs(b - wp.y) === 1)); if (g) g.cells.push([wp.x, wp.y]); else groups.push({ to: wp.to, cells: [[wp.x, wp.y]], if: wp.if }); });
  for (const g of groups) {
    const ok = g.cells.some(([a, b]) => seen.has(key(id, a, b)));
    if (!ok) problems.push(`${id}: the way into ${g.to} at ${g.cells.map((c) => c.join(",")).join(" / ")} can't be reached`);
  }
  m.warps.forEach((wp) => { if (!MR.MAPS[wp.to]) return; const T = info(wp.to); if (T.blocked(wp.tx, wp.ty)) problems.push(`${id} -> ${wp.to}: you arrive at ${wp.tx},${wp.ty}, which is inside something solid`); });
  m.npcs.forEach((n, i) => { if (!(n.script || n.talk || n.trainer)) return; if (!met.has(id + ":npc:" + i)) problems.push(`${id}: can't reach ${n.id} at ${n.x},${n.y}${n.script ? " (" + n.script + ")" : ""}`); });
  m.objects.forEach((o, i) => { if (!o.script || o.pass) return; if (!met.has(id + ":obj:" + i)) problems.push(`${id}: can't reach object ${o.id} at ${o.x},${o.y} (${o.script})`); });
}
if (verbose) console.log(`walked ${seen.size} cells across ${reachedMaps.size} of ${Object.keys(MR.MAPS).length} maps`);
problems.forEach((p) => console.log("FAIL:", p));
console.log(problems.length ? `${problems.length} reachability problem(s)` : "reach: every door, warp, person and object can be reached");
process.exit(problems.length ? 1 : 0);
