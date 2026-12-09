module.exports = (ctx) => {
  const { pg, key, wait, G } = ctx;
  const pos = () => pg.evaluate(() => ({ x: MR.G.x, y: MR.G.y, map: MR.G.map, busy: MR.world && MR.world.busy, battle: MR.game.scene.isActive("Battle") }));
  const kmap = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
  // walk to (x, y) on the current map along a shortest path (only walkable, unblocked tiles); returns final pos
  async function goto(tx, ty) {
    const path = await pg.evaluate(([tx, ty]) => {
      const w = MR.world, p = w.player, D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const k = (x, y) => x + "," + y, prev = new Map([[k(p.x, p.y), null]]), q = [[p.x, p.y]];
      while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break;
        for (const [d, [dx, dy]] of Object.entries(D)) { const nx = x + dx, ny = y + dy, kk = k(nx, ny);
          if (prev.has(kk)) continue; const t = w.tileAt(nx, ny); if (!t || t.solid || w.npcAt(nx, ny) || w.objAt(nx, ny) || (w.propAt(nx, ny) && !(nx === tx && ny === ty))) continue;
          if (w.map.warps.some((q) => q.x === nx && q.y === ny) && !(nx === tx && ny === ty)) continue;
          prev.set(kk, [x, y, d]); q.push([nx, ny]); } }
      if (!prev.has(k(tx, ty))) return null; const out = []; let c = k(tx, ty);
      while (prev.get(c)) { const [x, y, d] = prev.get(c); out.unshift(d); c = k(x, y); } return out;
    }, [tx, ty]);
    if (!path) { console.log("goto: no path to", tx, ty); return pos(); }
    let i = 0; while (i < path.length) { let n = 1; while (path[i + n] === path[i]) n++; await walk(path[i], n); i += n; }
    return pos();
  }
  async function walk(dir, n) {
    let p = await pos();
    for (let i = 0; i < n; i++) {
      const s0 = p; await pg.keyboard.down(kmap[dir]); const t0 = Date.now();
      while (Date.now() - t0 < 700) { if (await pg.evaluate(() => !!(MR.world.player.moving) || MR.world.busy)) break; await wait(5); }
      await pg.keyboard.up(kmap[dir]);
      const t1 = Date.now(); while (Date.now() - t1 < 1500) { if (await pg.evaluate(() => !MR.world.player.moving)) break; await wait(10); }
      await wait(60); p = await pos();
      if (p.map !== s0.map) { await wait(700); p = await pos(); }
      if (p.busy || p.battle || (p.x === s0.x && p.y === s0.y && p.map === s0.map)) break;
    }
    await wait(150); return p;
  }
  async function mash(cond, ms = 30000, k = "KeyZ") { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await cond()) return true; await key(k, 40); await wait(90); } return false; }
  const idle = () => pg.evaluate(() => MR.world && !MR.world.busy && !MR.game.scene.isActive("Battle") && MR.game.scene.isActive("World"));
  const inBattle = () => pg.evaluate(() => MR.game.scene.isActive("Battle"));
  const atCmd = () => pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"); return MR.game.scene.isActive("Battle") && s.tb && s.tb.l2.str.endsWith("do?"); });
  // play a battle: action(stateInfo) -> "fight:<idx>" | "catch" ; text is advanced with Z
  // move a 2-column menu cursor to index i using arrow keys
  async function to(i) { for (let k = 0; k < 6; k++) { const c = await pg.evaluate(() => MR.UI.cur); if (c === i) return; const [cx, cy, tx, ty] = [c % 2, c >> 1, i % 2, i >> 1]; await key(tx !== cx ? (tx > cx ? "ArrowRight" : "ArrowLeft") : (ty > cy ? "ArrowDown" : "ArrowUp")); await wait(60); } }
  async function battle(policy, ms = 120000, onCmd) {
    const t0 = Date.now(); let turns = 0;
    while (Date.now() - t0 < ms) {
      if (!(await inBattle())) return turns;
      if (await atCmd()) {
        turns++; const info = await pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"), f = MR.Battle.mon(s.B, "f"), p = MR.Battle.mon(s.B, "p"); return { fhp: f.hp, fmax: f.stats.hp, php: p.hp, moves: p.moves.map((m) => MR.MOVES[m.id].cat), kind: s.B.kind }; });
        if (onCmd) await onCmd(info, turns);
        const act = policy(info, turns);
        if (act === "catch") { await to(1); await pg.evaluate(() => { MR.Screens.bag.last = 1; }); await key("KeyZ"); await wait(600); await key("KeyZ"); await wait(400); }
        else { const i = +act.split(":")[1]; await to(0); await key("KeyZ"); await wait(350); await to(i); await key("KeyZ"); await wait(300); }
      } else { await key("KeyZ", 40); await wait(80); }
    }
    return turns;
  }
  const bestAttack = (info) => "fight:" + Math.max(0, info.moves.lastIndexOf("S") >= 0 ? info.moves.lastIndexOf("S") : info.moves.indexOf("P"));
  return { pos, walk, goto, mash, idle, inBattle, atCmd, battle, bestAttack };
};
