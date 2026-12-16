const ART_SRC = require("fs").readdirSync(__dirname + "/../src").filter((f) => f.startsWith("31")).map((f) => require("fs").readFileSync(__dirname + "/../src/" + f, "utf8")).join("\n");   // painters can live in 31b_* files too
// node test/logic.test.js : validates all game data and simulates thousands of battles.
const MR = require("./load")();
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log("FAIL:", msg); } };

// ---- data checks ----
for (const [id, m] of Object.entries(MR.MOVES)) {
  ok(m.type === null || MR.TYPES[m.type], `move ${id} bad type ${m.type}`);
  ok(["P", "S", "X"].includes(m.cat), `move ${id} bad cat`);
  if (m.cat !== "X") ok(m.pow > 0, `move ${id} needs power`);
  if (m.eff.status) ok(MR.STATUS[m.eff.status], `move ${id} bad status`);
  if (m.eff.weather) ok(MR.WEATHER[m.eff.weather], `move ${id} bad weather`);
}
for (const s of MR.SPECIES) {
  ok(s.stages.length >= 1 && s.stages.length <= 3, `${s.id} stages`);
  ok(s.xp.length === s.stages.length, `${s.id} xp array length ${s.xp.length} != ${s.stages.length}`);
  ok(MR.EDIBLE_LABEL[s.edible], `${s.id} edible label ${s.edible}`);
  s.stages.forEach((st, i) => {
    ok(st.base.length === 6, `${s.id} stage ${i} base`);
    st.types.forEach((t) => ok(MR.TYPES[t], `${s.id} type ${t}`));
    if (i < s.stages.length - 1) ok(st.evolve > 1, `${s.id} stage ${i} needs evolve level`);
    else ok(!st.evolve, `${s.id} last stage should not evolve`);
    ok(st.art && typeof st.art === "object" && ART_SRC.includes(`D.${s.id} = `), `${s.id} stage ${i} art`);   // every species has its own painter
  });
  ok(s.learn.filter(([l]) => l === 1).length >= 1, `${s.id} needs level-1 moves`);
  s.learn.forEach(([l, mv]) => ok(MR.MOVES[mv], `${s.id} learns unknown move ${mv}`));
  ok(s.dex && s.habitat && s.season && s.sci, `${s.id} field-guide text`);
}
for (const t of MR.TYPE_ORDER) for (const d of Object.keys(MR.CHART[t] || {})) ok(MR.TYPES[d], `chart ${t}->${d}`);
// every type should have at least one weakness and one super-effective target
for (const t of MR.TYPE_ORDER) {
  ok(Object.values(MR.CHART[t]).some((v) => v === 2), `type ${t} hits nothing super-effectively`);
  ok(MR.TYPE_ORDER.some((a) => MR.CHART[a][t] === 2), `type ${t} has no weakness`);
}
// starter triangle
const [b, c, h] = MR.STARTERS.map((id) => MR.SP[id].stages[0].types[0]);
ok(MR.typeEff(b, [c]) === 2 && MR.typeEff(c, [h]) === 2 && MR.typeEff(h, [b]) === 2, `starter triangle ${b}>${c}>${h}>${b}`);

// maps
for (const [id, m] of Object.entries(MR.MAPS)) {
  const w = m.rows[0].length;
  m.rows.forEach((r, y) => ok(r.length === w, `map ${id} row ${y} length ${r.length} != ${w}`));
  let grid; try { grid = MR.buildTileGrid(m.rows); } catch (e) { ok(false, `map ${id}: ${e.message}`); continue; }
  const solid = (x, y) => y < 0 || y >= grid.length || x < 0 || x >= w || !!MR.TILES[grid[y][x]].solid;
  // trees aligned in 2x2 blocks
  if (!m.bg) m.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "T") { const bx = x & ~1, by = y & ~1; ok(m.rows[by][bx] === "T" && m.rows[by][bx + 1] === "T" && m.rows[by + 1] && m.rows[by + 1][bx] === "T" && m.rows[by + 1][bx + 1] === "T", `map ${id} tree at ${x},${y} not in an aligned 2x2 block`); } }));
  for (const wp of m.warps) {
    ok(MR.MAPS[wp.to], `map ${id} warp to unknown ${wp.to}`);
    if (!MR.MAPS[wp.to]) continue;
    const tg = MR.buildTileGrid(MR.MAPS[wp.to].rows);
    ok(tg[wp.ty] && tg[wp.ty][wp.tx] !== undefined && !MR.TILES[tg[wp.ty][wp.tx]].solid, `map ${id} warp lands on solid ${wp.to} ${wp.tx},${wp.ty}`);
    // landing on a doormat warp is fine: warps fire on stepping, and stepping down off the mat leaves
  }
  for (const n of m.npcs) {
    ok(!solid(n.x, n.y), `map ${id} npc ${n.id} on solid tile`);
    if (n.trainer) n.trainer.team.forEach(([sp]) => ok(MR.SP[sp], `trainer ${n.id} unknown species ${sp}`));
  }
  if (m.enc) for (const [k, z] of Object.entries(m.enc)) for (const e of [...z.day, ...(z.night || [])]) ok(MR.SP[e.sp], `map ${id} enc ${k} unknown ${e.sp}`);
  // legendaries (catch rate under 10) are story encounters only: never in wild tables or trainer teams
  if (m.enc) for (const [k, z] of Object.entries(m.enc)) for (const e of [...z.day, ...(z.night || [])]) ok(!(MR.SP[e.sp] && MR.SP[e.sp].catchRate < 10), `map ${id} enc ${k} has legendary ${e.sp}`);
  for (const n of m.npcs || []) if (n.trainer) for (const t of n.trainer.team) ok(!(MR.SP[t[0]] && MR.SP[t[0]].catchRate < 10), `map ${id} trainer ${n.trainer.name} has legendary ${t[0]}`);
  if (m.enc) for (const k of Object.keys(m.enc)) ok(grid.some((r) => r.some((t) => MR.TILES[t].enc === k)), `map ${id} has table ${k} but no tiles`);
  // every warp reachable from every other warp (flood fill on walkable tiles; ledges count as walkable)
  const start = m.warps[0]; if (!start) continue;
  const seen = new Set([start.x + "," + start.y]), q = [[start.x, start.y]];
  const blocked = new Set(m.npcs.map((n) => n.x + "," + n.y));
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + "," + ny; if (!seen.has(k) && !solid(nx, ny) && !blocked.has(k)) { seen.add(k); q.push([nx, ny]); } } }
  for (const wp of m.warps) ok(seen.has(wp.x + "," + wp.y), `map ${id}: warp ${wp.x},${wp.y} unreachable from first warp`);
}

// ---- mon creation and stats ----
const kb = MR.makeMon("king_bolete", 5);
ok(kb.stage === 0 && kb.moves.length === 2 && kb.hp === kb.stats.hp, "starter mon");
ok(MR.makeMon("king_bolete", 40).stage === 2, "auto stage at 40");
ok(MR.makeMon("fly_agaric", 30).moves.length === 4, "4 moves at 30");
{ // Nuclear Redirect: Radiotroph's signature move at 52, never handed to trainers' or wild ones, offered once to an older save's
  const r = MR.makeMon("black_mold", 58), lv = MR.SP.black_mold.learn.find(([, id]) => id === "nuclear_redirect");
  ok(lv && lv[0] === 52, "Radiotroph learns Nuclear Redirect at 52");
  ok(!r.moves.some((s) => s.id === "nuclear_redirect") && r.moves.length === 4, "trainer/wild Radiotroph doesn't get Nuclear Redirect for free");
  ok(MR.missedSigMoves(r).join() === "nuclear_redirect", "a Lv 58 Radiotroph without it is offered Nuclear Redirect");
  MR.markOffered(r, "nuclear_redirect"); ok(!MR.missedSigMoves(r).length, "offered only once, even if turned down");
  const low = MR.makeMon("black_mold", 50); ok(!MR.missedSigMoves(low).length && MR.movesAtLevel(low, 52).join() === "nuclear_redirect", "a Lv 50 Radiotroph learns it on reaching 52");
}

// ---- simulated battles ----
MR.G = MR.newGame("Test");
let turns = 0, battles = 0, catches = 0, errors = 0;
for (let i = 0; i < 3000; i++) {
  try {
    const a = MR.pick(MR.SPECIES), d = MR.pick(MR.SPECIES);
    const party = [MR.makeMon(a.id, MR.rint(3, 50))];
    const foe = [MR.makeMon(d.id, MR.rint(3, 50)), MR.makeMon(MR.pick(MR.SPECIES).id, MR.rint(3, 50))];
    const B = MR.Battle.create({ kind: i % 2 ? "wild" : "trainer", foeTeam: foe, party });
    for (let t = 0; t < 200; t++) {
      const pm = party[B.meIdx], fm = foe[B.foeIdx];
      const usable = pm.moves.map((s, k) => k).filter((k) => pm.moves[k].pp > 0);
      const ev = MR.Battle.runTurn(B, { type: "move", idx: usable.length ? MR.pick(usable) : "struggle" }, MR.Battle.chooseFoeMove(B));
      turns++;
      for (const e of ev) { if (e.t === "msg") ok(!/undefined|NaN/.test(e.s), "bad msg " + e.s); if (e.t === "dmg") ok(Number.isFinite(e.hp) && e.hp >= 0, "bad hp"); }
      ok(pm.hp >= 0 && pm.hp <= pm.stats.hp && fm.hp >= 0 && fm.hp <= fm.stats.hp, "hp in range");
      if (pm.hp <= 0) break;
      if (fm.hp <= 0) { const nx = foe.findIndex((m) => m.hp > 0); if (nx < 0) break; MR.Battle.switchIn(B, "f", nx); }
      if (B.kind === "wild" && t === 2) { const r = MR.Battle.tryCatch(B, "paper_bag"); if (r.caught) { catches++; break; } }
    }
    battles++;
  } catch (e) { errors++; if (errors < 5) console.log(e.stack); }
}
ok(errors === 0, `${errors} battle errors`);
// damage sanity: lvl 5 starter tackle vs lvl 5 starter should be a few HP, super effective doubles
{
  const p = [MR.makeMon("king_bolete", 5)], f = [MR.makeMon("chicken_woods", 5)];
  const B = MR.Battle.create({ kind: "wild", foeTeam: f, party: p });
  const r1 = MR.Battle.calcDamage(B, "p", MR.MOVES.tumble, { noCrit: true, noRandom: true });
  const r2 = MR.Battle.calcDamage(B, "p", MR.MOVES.hyphal_grip, { noCrit: true, noRandom: true });
  ok(r1.dmg >= 3 && r1.dmg <= 9, "tumble dmg " + r1.dmg);
  ok(r2.eff === 2 && r2.dmg > r1.dmg * 2, `hyphal grip STAB+SE ${r2.dmg} vs ${r1.dmg}`);
  console.log(`  L5 Bolete vs L5 Chicken (HP ${f[0].stats.hp}): Tumble ${r1.dmg}, Hyphal Grip ${r2.dmg}`);
}
// legendary signature moves: one-hit KO, never miss, ignore types (even PARASITE into SLIME), 3 PP, learned by level, never on trainers
{
  const sigs = { black_mold: ["nuclear_redirect", 52], tinder_polypore: ["ember_hurricane", 50], humongous_fungus: ["mycorrhizal_menace", 65] };
  for (const [sp, [id, lv]] of Object.entries(sigs)) {
    const mv = MR.MOVES[id];
    ok(mv.sig && mv.eff.ohko && mv.acc === null && mv.pp === 3, `${id} should be a 3 PP never-miss one-hit KO`);
    ok(MR.SP[sp].learn.some(([l, m]) => l === lv && m === id), `${sp} learns ${id} at ${lv}`);
    ok(!MR.makeMon(sp, 100).moves.some((s) => s.id === id), `${sp} from makeMon never knows ${id}`);
    for (let i = 0; i < 200; i++) {
      const me = MR.makeMon(sp, lv); me.moves = [{ id, pp: 3 }];
      const foe = MR.makeMon(i % 2 ? "dog_vomit_slime" : "chicken_woods", 100);
      const B = MR.Battle.create({ kind: "wild", foeTeam: [foe], party: [me] });
      B.vol.f.st.eva = 6;
      const ev = MR.Battle.runTurn(B, { type: "move", idx: 0 }, { type: "none" });
      if (foe.hp !== 0 || !ev.some((e) => e.t === "msg" && e.s === "It's a one-hit KO!")) { ok(false, `${id} failed to KO (try ${i})`); break; }
      ok(me.moves[0].pp === 2, `${id} uses 1 PP`);
    }
  }
}
// catch rates: full-HP common with paper bag vs low HP
{
  const trials = (hpFrac, item, sp) => { let c = 0; for (let i = 0; i < 4000; i++) { const f = [MR.makeMon(sp, 5)]; f[0].hp = Math.max(1, Math.floor(f[0].stats.hp * hpFrac)); const B = MR.Battle.create({ kind: "wild", foeTeam: f, party: [MR.makeMon("king_bolete", 5)] }); if (MR.Battle.tryCatch(B, item).caught) c++; } return (c / 40).toFixed(0) + "%"; };
  console.log(`  catch shaggy_mane (rate 150): full HP paper ${trials(1, "paper_bag", "shaggy_mane")}, 10% HP paper ${trials(0.1, "paper_bag", "shaggy_mane")}, 10% HP wicker ${trials(0.1, "wicker", "shaggy_mane")}`);
  console.log(`  catch destroying_angel (rate 15): 10% HP paper ${trials(0.1, "paper_bag", "destroying_angel")}, wicker ${trials(0.1, "wicker", "destroying_angel")}`);
}
// Dad's HM Set + Mom's gift + Exp. Share
{
  const mk = () => { const p = [MR.makeMon("king_bolete", 30)], f = [MR.makeMon("turkey_tail", 30)]; p[0].moves = [{ id: "haunted_spores", pp: 10 }, { id: "hyphae_hammer", pp: 1 }, { id: "biosynthesis", pp: 10 }]; f[0].moves = [{ id: "harden_cap", pp: 30 }]; return MR.Battle.create({ kind: "wild", foeTeam: f, party: p }); };
  let B = mk(), F = B.foeTeam[0], full = F.stats.hp;
  MR.Battle.runTurn(B, { type: "move", idx: 1 }, { type: "none" });
  ok(F.hp === 1, `Hyphae Hammer leaves foe at 1 HP (got ${F.hp}/${full})`);
  B = mk(); F = B.foeTeam[0]; full = F.stats.hp;
  MR.Battle.runTurn(B, { type: "move", idx: 0 }, { type: "none" });
  ok(F.status === "SLP" && F.hp === full - Math.floor(full / 2), `Haunted Spores: asleep and halved (status ${F.status}, ${F.hp}/${full})`);
  let acted = 0; for (let t = 0; t < 3; t++) { const ev = MR.Battle.runTurn(B, { type: "none" }, { type: "move", idx: 0 }); if (ev.some((e) => e.t === "use" && e.side === "f")) acted++; }
  ok(acted === 0, `Haunted foe sleeps 3 more turns (acted ${acted})`);
  const ev4 = MR.Battle.runTurn(B, { type: "none" }, { type: "move", idx: 0 });
  ok(ev4.some((e) => e.t === "use" && e.side === "f"), "Haunted foe wakes on turn 4");
  B = mk(); const P = B.party[0]; P.hp = 1; const miss = P.stats.hp - 1;
  MR.Battle.runTurn(B, { type: "move", idx: 2 }, { type: "none" });
  ok(P.hp === 1 + Math.floor(miss * 0.9), `Biosynthesis restores 90% of missing HP (${P.hp}/${P.stats.hp})`);
  MR.G = MR.newGame("T"); MR.G.bag.paper_bag = 3; MR.addItem("paper_bag", -1); ok(MR.G.bag.paper_bag === 2, "bags normally run out");
  MR.setFlag("mom_gift"); MR.addItem("paper_bag", -1); MR.addItem("trail_mix", -1); MR.G.bag.wax_bag = 1; MR.addItem("wax_bag", -1);
  ok(MR.G.bag.paper_bag === 2 && MR.G.bag.trail_mix === 2 && !MR.G.bag.wax_bag, "Mom's gift: paper bags + trail mix unlimited, wax bags still run out");
  ok(!MR.expShareOn(), "no Exp. Share before Prof gives it"); MR.addItem("exp_share"); ok(MR.expShareOn(), "Exp. Share on by default"); MR.G = null;
}
console.log(`  ${battles} battles, ${turns} turns, ${catches} catches`);
console.log(`  ${MR.SPECIES.length} species, ${MR.SPECIES.reduce((s, x) => s + x.stages.length, 0)} stages, ${Object.keys(MR.MOVES).length} moves, ${Object.keys(MR.MAPS).length} maps`);
console.log(fails ? `${fails} FAILURES` : "ALL LOGIC TESTS PASSED");
process.exit(fails ? 1 : 0);
