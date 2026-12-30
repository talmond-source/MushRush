// node test/puzzles.test.js : plays every gym puzzle's switches in plain node (dialogue, sound and fades stubbed out).
// Checks each gym opens after its three switches, that the Chornobyl tray room can be solved by pushing (same rules as
// World.tryPush), that the Oregon cord can be grown to the plug in one stump order (World.cordStep),
// and that every puzzle sprite has its art file.
const MR = require("./load")((f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f) || f === "54_scripts.js" || f === "59b_puzzles.js" || f === "59f_expansion.js"), fs = require("fs");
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
  // stays in the box, at most `reach` tiles past the last stump it fed on). Feeding on the last stump solves it (Tom, Dec 26:
  // 9 tiles a leg, and done once all four are joined). It must be solvable in more than one way, so it isn't a hunt for one path.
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
      if (order.length === P.stumps.length) { sols++; const k = order.join(">"); orders.set(k, (orders.get(k) || 0) + 1); return; }
      if (e === 0) return;
      for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy, k = nx + "," + ny; if (seen.has(k) || solid(nx, ny)) continue;
        const fed = P.stumps.map((s, i) => i).filter((i) => !order.includes(i) && Math.abs(P.stumps[i][0] - nx) + Math.abs(P.stumps[i][1] - ny) === 1);
        seen.add(k); path.push([nx, ny]); order.push(...fed); rec(fed.length ? P.reach : e - 1); order.length -= fed.length; path.pop(); seen.delete(k); }
    };
    rec(P.reach);
    ok(!P.goals && P.reach === 9, "or_arena: 9 tiles a leg, and no plug to reach");
    ok(sols > 1, "or_arena: the cord can feed on all four stumps, more than one way");
    if (process.argv.includes("-v")) console.log("or_arena cord solutions:", sols, "stump order:", [...orders.keys()][0]);
    MR.G = MR.newGame("Puzzle"); const w2 = Object.assign({}, w, { cordClear() {}, map: { id: "or_arena" } }); await MR.Scripts.ora_solved(w2, P); ok(MR.flag("ora_open"), "or_arena: joining the last stump opens the way");
  }
  for (const m of ["s_arena", "q_arena", "b_arena", "ch_arena", "or_arena", "a_arena"]) for (const o of MR.MAPS[m].objects)
    if (o.sprite && MR.PROPS[o.sprite]) ok(fs.existsSync(`${__dirname}/../art/props/${o.sprite}.png`), `${m}: art for ${o.sprite}`);
  // ---------- the expansion gyms (19c_data_expansion_puzzles.js) ----------
  {
    // Valley mirrors: try every way the six stands can face, with the dusty one wiped or not. Exactly one way lights the mold
    // door, it needs the dusty mirror cleaned, and the room doesn't start solved.
    const m = MR.MAPS.eg_arena, P = m.mirror, n = P.mirrors.length, wins = [];
    for (let k = 0; k < 1 << (n + 1); k++) { const F = (f) => { if (!f) return true; const c = /^ega_c(\d)$/.exec(f), t = /^ega_m(\d)$/.exec(f); return c ? !!(k >> n & 1) : t ? !!(k >> +t[1] & 1) : false; };
      const B = MR.mirrorBeam(m, F); if (B.solved) wins.push([k, B.hits.join(" ")]); }
    const ways = new Set(wins.map(([, h]) => h));   // a stand the beam never touches can face either way
    ok(ways.size === 1 && wins.every(([k]) => k >> n & 1), `eg_arena: one way to aim the mirrors lights the mold door (${ways.size})`);
    ok(!MR.mirrorBeam(m, (f) => !f).solved, "eg_arena: the mirrors don't start solved");
    // Alba: every paw print is on open ground, each trail ends next to its truffle, and the dog stands beside it
    const A = MR.MAPS.al_arena, D = A.dog, ag = MR.buildTileGrid(A.rows), free = (x, y) => !MR.TILES[ag[y][x]].solid
      && !(A.props || []).some((p) => { const d = MR.PROPS[p.k]; return !d.pass && x >= p.x && x < p.x + d.w && y >= p.y && y < p.y + d.d; })
      && !D.targets.concat(D.decoys).some(([a, b]) => a === x && b === y);
    D.trails.forEach((t, s) => { ok(t.every(([x, y]) => free(x, y)), `al_arena: trail ${s} runs over open ground`);
      const [ex, ey] = t[t.length - 1], [tx, ty] = D.targets[s]; ok(Math.abs(ex - tx) + Math.abs(ey - ty) === 1, `al_arena: trail ${s} ends next to its truffle`);
      ok(Math.abs(D.dogs[s][0] - tx) + Math.abs(D.dogs[s][1] - ty) === 1, `al_arena: Tartufo waits beside truffle ${s}`); });
    MR.G = MR.newGame("Puzzle"); const wa = Object.assign({}, w, { map: A });
    for (let s = 0; s < 3; s++) await MR.Scripts.al_dig(wa, { arg: { stage: s } });
    ok(MR.flag("ala_open"), "al_arena: three truffles open the gate");
    // Paris: the black line is one unbroken walk from the entrance to the gate, over open tunnel only
    const Pm = MR.MAPS.pa_arena.maze, op = new Set(Pm.open);
    ok(Pm.path.length > 12 && Pm.path.every((c, i) => op.has(c.join()) && (!i || Math.abs(c[0] - Pm.path[i - 1][0]) + Math.abs(c[1] - Pm.path[i - 1][1]) === 1)), `pa_arena: the line runs unbroken through the tunnels (${Pm.path.length} tiles)`);
    ok(Pm.path[0].join() === "7,22" && Pm.path[Pm.path.length - 1].join() === "7,9", "pa_arena: the line starts at the entrance and ends at the gate");
    ok(Pm.path.length >= 60 && Pm.forks.length >= 6, `pa_arena: a long walk with forks where you can go the wrong way (${Pm.path.length} tiles, ${Pm.forks.length} forks)`);
    ok(Pm.forks.every((i) => Pm.worn.includes(i)), "pa_arena: the line is worn away at every fork");
    ok(Pm.open.filter((k) => { const [x, y] = k.split(",").map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => op.has((x + dx) + "," + (y + dy))).length === 1; }).length >= 4, "pa_arena: the tunnels have dead ends");
    MR.G = MR.newGame("Puzzle"); await MR.Scripts.pa_line_end(Object.assign({}, w, { map: MR.MAPS.pa_arena })); ok(MR.flag("paa_open"), "pa_arena: the end of the line opens the gate");
    // Tokyo koji: exactly one set of lit braziers makes every tray just right, and it isn't all of them or none
    const K = MR.MAPS.tk_arena.koji, nb = K.braziers.length, ks = [];
    for (let k = 0; k < 1 << nb; k++) { const lit = K.braziers.map((_, i) => !!(k >> i & 1)); if (MR.kojiCount(K, lit).every((c) => c === 1)) ks.push(k); }
    ok(ks.length === 1, `tk_arena: one set of braziers makes perfect koji (${ks.length})`);
    ok(K.trays.filter((_, i) => K.braziers.filter(([bx, by]) => Math.abs(bx - K.trays[i][0]) + Math.abs(by - K.trays[i][1]) === 1).length >= 2).length >= 3, "tk_arena: several trays sit between two braziers");
    MR.G = MR.newGame("Puzzle"); const wt = Object.assign({}, w, { map: MR.MAPS.tk_arena, objs: [] });
    K.braziers.forEach((_, i) => { if (ks[0] >> i & 1) MR.setFlag("tka_b" + i, true); });
    const last = K.braziers.findIndex((_, i) => ks[0] >> i & 1); MR.setFlag("tka_b" + last, false);
    await MR.Scripts.koji_brazier(wt, { arg: last }); ok(MR.flag("tka_open"), "tk_arena: the last right brazier opens the door");
    // Transylvania bats: a quiet stone way from the entrance to the gate, with dead ends; every plank creaks, and the stone never does
    const TB = MR.MAPS.tr_arena, Tb = TB.bats, top = new Set(Tb.open);
    ok(Tb.path.length > 12 && Tb.path.every((c, i) => top.has(c.join()) && (!i || Math.abs(c[0] - Tb.path[i - 1][0]) + Math.abs(c[1] - Tb.path[i - 1][1]) === 1)), `tr_arena: a quiet stone way runs unbroken (${Tb.path.length} tiles)`);
    ok(Tb.path[0].join() === "7,16" && Tb.path[Tb.path.length - 1].join() === "7,9", "tr_arena: the stone way starts at the entrance and ends at the gate");
    ok(Tb.open.filter((k) => { const [x, y] = k.split(",").map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => top.has((x + dx) + "," + (y + dy))).length === 1; }).length >= 4, "tr_arena: the stone way has dead ends");
    let creaky = 0, quietOk = true;
    for (let y = 9; y <= 16; y++) for (let x = 1; x <= 14; x++) { const t = TB.triggers.find((q) => q.x === x && q.y === y && q.script === "tr_creak");
      if (top.has(x + "," + y)) { if (t) quietOk = false; } else if (t) creaky++; else quietOk = false; }
    ok(quietOk && creaky > 40, `tr_arena: every plank creaks and no stone does (${creaky} planks)`);
    MR.G = MR.newGame("Puzzle"); await MR.Scripts.tr_cave_end(Object.assign({}, w, { map: TB })); ok(MR.flag("tra_open"), "tr_arena: reaching the gate quietly opens it");
    for (const id of ["eg_arena", "al_arena", "pa_arena", "tk_arena", "tr_arena"]) for (const o of MR.MAPS[id].objects.concat(MR.MAPS[id].props.map((p) => ({ sprite: p.k }))))
      if (o.sprite && MR.PROPS[o.sprite]) ok(fs.existsSync(`${__dirname}/../art/props/${o.sprite}.png`), `${id}: art for ${o.sprite}`);
  }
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
