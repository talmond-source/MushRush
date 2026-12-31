// node test/tower.test.js : the Battle Tower's rules (23_tower.js) and Easter Island's maps (18d_data_easter.js).
const MR = require("./load")();
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fails++; console.log("FAIL", msg); } };
MR.G = MR.newGame("Tower");
const Tw = MR.Tower, L = MR.Link;

// ---------- formats: the same as nearby link battles ----------
ok(L.FORMATS.single.pick === 3 && L.FORMATS.double.pick === 4, "SINGLE brings 3, DOUBLE brings 4");
ok(Tw.LEVEL === 100, "everyone fights at Lv. 100");

// ---------- tower trainers ----------
const pool = Tw.pool();
ok(pool.length > 100, `the tower draws from ${pool.length} species`);
ok(!pool.some((sp) => Tw.isLegend(sp)), "no legendary in the tower trainers' pool");
ok(["tinder_polypore", "black_mold", "ef_radiotroph", "humongous_fungus"].every((sp) => Tw.isLegend(sp) && L.isLegend(sp)), "the four legendaries (Radiotroph too) count as legendary in the tower and over the link");
const rng = L.rng(12345), avg = (t) => t.team.reduce((a, sp) => a + Tw.bst(sp), 0) / t.team.length;
const tiers = [1, 10, 20, 35].map((b) => { let s = 0; for (let k = 0; k < 40; k++) s += avg(Tw.trainerFor(b === 20 && k % 2 ? 22 : b, "single", rng)); return s / 40; });
ok(tiers[0] < tiers[1] && tiers[1] < tiers[2] && tiers[2] < tiers[3], `teams get stronger as the streak grows (${tiers.map(Math.round).join(" < ")})`);
for (const fmt of ["single", "double"]) for (let b = 1; b <= 60; b++) {
  const t = Tw.trainerFor(b, fmt, rng), mons = Tw.foeMons(t);
  if (Tw.masterAt(b)) continue;
  ok(t.team.length === L.FORMATS[fmt].pick && new Set(t.team).size === t.team.length, `${fmt} battle ${b}: ${t.team.length} different mushrooms`);
  ok(mons.every((m) => m.lvl === 100 && m.moves.length && m.moves.every((mv) => !MR.MOVES[mv.id].sig)), `${fmt} battle ${b}: all Lv. 100, no signature moves`);
  ok(t.name && t.cls && t.sprite && t.lines.length === 2, `${fmt} battle ${b}: a named trainer with a line before and after`);
}
const chef = Tw.CLASSES.find((c) => c.id === "chef");
for (let k = 0; k < 20; k++) ok(Tw.teamFor(chef, 1 + k, "double", rng).every((sp) => ["choice", "edible"].includes(MR.SP[sp].edible)), "the Mushroom Chef only brings edible mushrooms");
const noRepeat = Array.from({ length: 30 }, () => Tw.trainerFor(3, "single", rng, ["ace_m", "ace_f", "chef"]).classId);
ok(!noRepeat.some((c) => ["ace_m", "ace_f", "chef"].includes(c)), "the last few trainer classes don't come straight back");
// self-healing moves are swapped out when the battle starts (21_battle_logic.js create -> MR.noFoeHeals)
const B = MR.Battle.create({ kind: "trainer", foeTeam: Tw.foeMons(Tw.trainerFor(30, "single", rng)), trainer: { name: "x", cls: "y" }, party: [MR.makeMon("king_bolete", 50)] });
ok(B.foeTeam.every((m) => !m.moves.some((mv) => MR.isSelfHeal(mv.id))), "tower trainers' mushrooms can't heal themselves");

// ---------- the Tower Master ----------
for (const fmt of ["single", "double"]) {
  const s = Tw.trainerFor(21, fmt), g = Tw.trainerFor(49, fmt);
  ok(s.master === "silver" && g.master === "gold" && s.sprite === "tw_master", `${fmt}: the Tower Master at battles 21 and 49`);
  ok(s.team.length === L.FORMATS[fmt].pick && g.team.length === L.FORMATS[fmt].pick, `${fmt}: the Tower Master brings the format's number`);
  ok(avg(g) > avg(s), `${fmt}: gold is tougher than silver`);
}

// ---------- your team: copies at Lv. 100, the real team never changes ----------
const ef = MR.makeMon("ef_radiotroph", 108), kb = MR.makeMon("king_bolete", 40), ch = MR.makeMon("chanterelle", 22), tp = MR.makeMon("turkey_tail", 30);
MR.G.party = [ef, kb, ch, tp];
const before = JSON.stringify(MR.G.party);
const copies = Tw.battleCopies([ef, kb, ch], "single");
ok(copies && copies.length === 3 && copies.every((m) => m.lvl === 100 && m.hp === m.stats.hp), "SINGLE: three healed copies, all Lv. 100");
ok(copies[0].sp === "ef_radiotroph" && copies[0].lvl === 100, "the E.F. Radiotroph is allowed, and capped at Lv. 100");
ok(!copies.some((c) => MR.G.party.includes(c)) && copies.every((c, i) => c.uid !== [ef, kb, ch][i].uid), "the copies are new mushrooms, not your team");
copies[1].hp = 0; copies[1].moves[0].pp = 0;
ok(JSON.stringify(MR.G.party) === before, "what happens to the copies never touches your team");
ok(Tw.battleCopies([ef, kb], "single") && !Tw.battleCopies([ef, kb, ch, tp], "single"), "SINGLE takes at most 3");
ok(Tw.battleCopies([ef, kb, ch, tp], "double").length === 4 && !Tw.battleCopies([ef], "double"), "DOUBLE takes 2 to 4");

// ---------- streaks, BP, trophies ----------
let T = Tw.state();
ok(T.bp === 0 && T.best.single === 0 && !T.run, "a new save starts with no BP and no streak");
Tw.start("single", [ef, kb, ch]);
let bp = 0; for (let k = 0; k < 7; k++) bp += Tw.record("win");
ok(bp === 7 + 5 && Tw.state().bp === 12, `a set of 7 wins earns 7 BP and a 5 BP bonus (${bp})`);
ok(Tw.state().run && Tw.state().run.wins === 7, "the streak goes on after a set");
ok(Tw.runTeam(Tw.state().run).length === 3, "a saved streak finds its team on your belt");
MR.G.party = [kb, ch, tp];
ok(Tw.runTeam(Tw.state().run) === null, "a saved streak can't go on if a mushroom left the team");
MR.G.party = [ef, kb, ch, tp];
for (let k = 0; k < 14; k++) Tw.record("win");
ok(Tw.state().run.wins === 21 && Tw.state().trophies.includes("tower_silver_single"), "21 wins in SINGLE earns the silver trophy");
ok(Tw.winBP(21) === 3 + 5 + 10 && Tw.winBP(49) === 3 + 5 + 20 && Tw.winBP(8) === 2, "BP per win: 1, 2, then 3, plus set and Tower Master bonuses");
Tw.record("lose");
ok(!Tw.state().run && Tw.state().best.single === 21, "a loss ends the streak and keeps the best");
Tw.start("double", [ef, kb]); Tw.record("win"); Tw.retire();
ok(!Tw.state().run && Tw.state().best.double === 1, "ending a streak keeps the best too");

// ---------- the prize counter ----------
const P = (id) => Tw.PRIZES.find((p) => p.id === id);
ok(Tw.PRIZES.every((p) => MR.ITEMS[p.id] && p.bp > 0), "every prize is a real item with a BP price");
MR.Tower.state().bp = 20;
ok(Tw.buy("growth_medium") && MR.G.bag.growth_medium === 1 && Tw.state().bp === 20 - P("growth_medium").bp, "buying a prize takes its BP");
ok(!Tw.buy("spore_jar") && !MR.G.bag.spore_jar, "you can't buy what you can't afford");
const g = MR.makeMon("oyster", 19), lv = g.lvl, r = MR.growthMedium(g);
ok(r.ok && g.lvl === lv + 1 && g.stage === 1, "Growth Medium: one level up, and a mushroom at its next life stage grows into it (" + r.msg + ")");
ok(!MR.growthMedium(MR.makeMon("ef_radiotroph", 110)).ok, "Growth Medium can't go past a mushroom's level cap");
ok(MR.ITEMS.mycelium_mat.kind === "revive" && MR.ITEMS.mycelium_mat.frac === 1, "Mycelium Mat revives to full HP");

// ---------- Easter Island ----------
for (const id of ["rn_town", "rn_crater", "rn_station", "rn_store", "rn_house", "tw_lobby", "tw_single", "tw_double"]) ok(MR.MAPS[id], id + " exists");
const node = MR.nodeTowns().find((t) => t.id === "rn_town");
MR.G = MR.newGame("Tower2");
ok(node && !node.open(), "Rapa Nui is closed before the finale");
MR.setFlag("finale_done");
ok(node.open(), "Rapa Nui opens after the finale");
ok(MR.GLOBE_PINS.some((p) => p.id === "rn_town" && p.after === "finale_done"), "Rapa Nui has a pin on the globe");
const ahu = MR.MAPS.rn_town.props.find((p) => p.k === "rn_ahu");
ok(ahu && MR.MAPS.rn_town.signs.filter((s) => s.y === ahu.y + 1 && s.x >= ahu.x && s.x < ahu.x + 9).length === 9, "the moai can be read about from in front of the ahu");
ok(!MR.MAPS.rn_town.npcs.concat(MR.MAPS.rn_crater.npcs).some((q) => q.trainer && Math.abs(q.y - ahu.y) < 3 && q.x >= ahu.x - 2 && q.x <= ahu.x + 10), "no battles by the ahu");
const wild = Object.values(MR.MAPS.rn_crater.enc).flatMap((z) => [...z.day, ...z.night]);
ok(wild.every((e) => MR.SP[e.sp] && !Tw.isLegend(e.sp) && e.min >= 95 && e.max <= 100), "Rano Kau's wild mushrooms are Lv. 95-99, none legendary");

console.log(fails ? `tower: ${fails} of ${n} checks failed` : `tower: ${n}/${n} checks passed`);
if (fails) process.exit(1);
