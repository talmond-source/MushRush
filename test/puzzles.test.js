// node test/puzzles.test.js : plays every gym puzzle's switches in plain node (dialogue, sound and fades stubbed out).
// Checks each gym opens after its three switches, that the Chornobyl tray room can be solved by pushing (same rules as
// World.tryPush), that the Oregon cord can be grown to the plug in one stump order (World.cordStep),
// and that every puzzle sprite has its art file.
const MR = require("./load")((f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f) || f === "54_scripts.js" || f === "59b_puzzles.js"), fs = require("fs");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } };
const said = []; MR.say = async (t) => { said.push(t); }; MR.sayAll = async (l) => { said.push(...[].concat(l)); };
MR.fade = async () => {}; MR.Audio = Object.assign({}, MR.Audio, { sfx() {}, play() {} });
const w = { player: { x: 0, y: 0, face: "up" }, map: { id: "" }, loadMap() {} };
const run = async (gym, mapId, order) => {
  MR.G = MR.newGame("Puzzle"); w.map.id = mapId;
  const sw = (n) => MR.MAPS[mapId].objects.find((o) => o.id === `${gym}_sw${n}`);
  for (const n of order) await MR.Scripts.pz_switch(w, sw(n));
  return MR.flag(gym + "_open");
};
(async () => {
  for (const [gym, mapId] of [["sa", "s_arena"], ["qa", "q_arena"], ["ba", "b_arena"]]) {
    ok(await run(gym, mapId, [3, 1, 2]), `${mapId}: any order opens the way`);
    ok(!(await run(gym, mapId, [1, 2])), `${mapId}: two switches are not enough`);
  }
  // Chornobyl shelter: breadth-first search over tray positions, with World.blocked / tryPush rules (solid tiles, prop
  // footprints, people and objects block; trays stay inside push.box). It must be solvable from the start, and not by
  // pushing a tray straight onto a plate without walking around it.
  {
    const m = MR.MAPS.ch_arena, P = m.push, grid = MR.buildTileGrid(m.rows), H = grid.length, W = grid[0].length;
    const solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H || MR.TILES[grid[y][x]].solid
      || (m.props || []).some((p) => { const d = MR.PROPS[p.k]; return !d.pass && x >= p.x && x < p.x + d.w && y >= p.y && y < p.y + d.d; })
      || m.objects.some((o) => !o.pass && !o.push && !o.showIf && o.x === x && o.y === y) || m.npcs.some((n) => !n.showIf && n.x === x && n.y === y);
    const inBox = (x, y) => x >= P.box[0] && y >= P.box[1] && x <= P.box[2] && y <= P.box[3];
    const trays0 = m.objects.filter((o) => o.push).map((o) => [o.x, o.y]), start = [7, 22];
    const K = (t) => t.map(([x, y]) => x + "," + y).sort().join(";"), D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const reach = (p, t) => { const has = new Set(t.map(([x, y]) => x + "," + y)), seen = new Set([p.join()]), q = [p];
      while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy, k = nx + "," + ny; if (!seen.has(k) && !solid(nx, ny) && !has.has(k)) { seen.add(k); q.push([nx, ny]); } } }
      return seen; };
    const norm = (p, t) => [...reach(p, t)].sort()[0];
    const goal = K(P.plates); let q = [[start, trays0, 0]], seenS = new Set([norm(start, trays0) + "|" + K(trays0)]), best = -1;
    while (q.length && best < 0) { const nq = [];
      for (const [p, t, n] of q) { if (K(t) === goal) { best = n; break; } const R = reach(p, t), has = new Set(t.map(([x, y]) => x + "," + y));
        t.forEach(([x, y], i) => D.forEach(([dx, dy]) => { const tx = x + dx, ty = y + dy;
          if (!R.has((x - dx) + "," + (y - dy)) || solid(tx, ty) || has.has(tx + "," + ty) || !inBox(tx, ty)) return;
          const nt = t.map((c, j) => (j === i ? [tx, ty] : c)), k = norm([x, y], nt) + "|" + K(nt); if (seenS.has(k)) return; seenS.add(k); nq.push([[x, y], nt, n + 1]); })); }
      q = nq; }
    ok(best >= 8, `ch_arena: the tray room can be solved (fewest pushes ${best})`); if (process.argv.includes("-v")) console.log("ch_arena fewest pushes:", best);
    MR.G = MR.newGame("Puzzle"); await MR.Scripts.cha_solved(w, P); ok(MR.flag("cha_open"), "ch_arena: covering the last plate opens the blast door");
  }
  // Oregon Rhizomorph Tunnels: depth-first search over cord paths with World.cordStep rules (one tile per step, no crossing,
  // stays in the box, at most `reach` tiles past the last stump it fed on). It must be solvable, and every solution must feed
  // on the stumps in the same order, so the nearest stump first is a dead end.
  {
    const m = MR.MAPS.or_arena, P = m.cord, grid = MR.buildTileGrid(m.rows);
    const solid = (x, y) => x < P.box[0] || y < P.box[1] || x > P.box[2] || y > P.box[3] || MR.TILES[grid[y][x]].solid
      || (m.props || []).some((p) => { const d = MR.PROPS[p.k]; return !d.pass && x >= p.x && x < p.x + d.w && y >= p.y && y < p.y + d.d; })
      || m.objects.some((o) => !o.pass && !o.showIf && o.x === x && o.y === y);
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], orders = new Map(); let sols = 0, nodes = 0;
    const path = [P.start], seen = new Set([P.start.join()]), order = [];
    const rec = (e) => {
      if (++nodes > 3e6) return;
      const [x, y] = path[path.length - 1];
      if (P.goals.some(([gx, gy]) => gx === x && gy === y) && order.length === P.stumps.length) { sols++; const k = order.join(">"); orders.set(k, (orders.get(k) || 0) + 1); return; }
      if (e === 0) return;
      for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy, k = nx + "," + ny; if (seen.has(k) || solid(nx, ny)) continue;
        const fed = P.stumps.map((s, i) => i).filter((i) => !order.includes(i) && Math.abs(P.stumps[i][0] - nx) + Math.abs(P.stumps[i][1] - ny) === 1);
        seen.add(k); path.push([nx, ny]); order.push(...fed); rec(fed.length ? P.reach : e - 1); order.length -= fed.length; path.pop(); seen.delete(k); }
    };
    rec(P.reach);
    ok(sols > 0, "or_arena: the cord can reach the plug after feeding on every stump");
    ok(orders.size === 1, `or_arena: every solution feeds on the stumps in one order (${[...orders.keys()].join(" | ")})`);
    if (process.argv.includes("-v")) console.log("or_arena cord solutions:", sols, "stump order:", [...orders.keys()][0]);
    MR.G = MR.newGame("Puzzle"); const w2 = Object.assign({}, w, { cordClear() {}, map: { id: "or_arena" } }); await MR.Scripts.ora_solved(w2, P); ok(MR.flag("ora_open"), "or_arena: the cord reaching the plug opens the way");
  }
  for (const m of ["s_arena", "q_arena", "b_arena", "ch_arena", "or_arena", "a_arena"]) for (const o of MR.MAPS[m].objects)
    if (o.sprite && MR.PROPS[o.sprite]) ok(fs.existsSync(`${__dirname}/../art/props/${o.sprite}.png`), `${m}: art for ${o.sprite}`);
  // No puzzle line leaves a scrap (one short line alone on its own text box page), measured like the game's text box.
  const g = MR.FONTS.main.glyphs, measure = (t) => { let n = 0; for (const c of String(t)) n += g[c] ? g[c][4] : 6; return n; };
  for (const [id, map] of Object.entries(MR.MAPS)) for (const o of map.objects || []) {
    if (!/^pz_/.test(o.script || "")) continue;
    const a = o.arg, lines = [].concat(typeof a === "string" ? a : [], Array.isArray(a) ? a : [], (a && a.text) || [], (a && a.doneText) || [], (a && a.notYet) || []);
    for (const t of lines.filter((t) => typeof t === "string")) {
      const L = MR.wrap(t, MR.W - 8 - 30, measure);
      ok(!(L.length > 1 && L.length % 2 === 1 && L[L.length - 1].length < 25), `${id} ${o.id}: "${L[L.length - 1]}" alone on its own text box`);
    }
  }
  // Every open gate's raised arm is drawn behind someone walking through the gap (two rows up and below).
  for (const [id, map] of Object.entries(MR.MAPS)) for (const o of map.objects || []) if (/_gate_open$/.test(o.id)) {
    const arm = map.objects.find((q) => q.id === o.id.replace(/_open$/, "_arm"));
    ok(arm && arm.depth < (o.y - 2) * 16 + 16 && arm.showIf === o.showIf && arm.pass, `${id}: ${o.id} has its arm drawn behind the player`);
  }
  console.log(fails ? `${fails} FAILED` : "puzzles: ALL PASSED"); process.exit(fails ? 1 : 0);
})();
