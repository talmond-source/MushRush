// node test/foe_heals.test.js : wild and trainer mushrooms never have self-healing moves (Tom, Dec 17), the player's own
// mushrooms keep theirs, and a caught mushroom gets its usual moves back.
const MR = require("./load")(), assert = require("assert");
MR.G = MR.newGame("Heals");
const heals = Object.keys(MR.MOVES).filter(MR.isSelfHeal).sort();
assert.deepStrictEqual(heals, ["algal_boost", "biosynthesis", "hyphal_leech", "myco_web", "nutrient_swap", "pathogen_bite", "rehydrate"], "self-healing move list");

// every species at every level, the way every wild and trainer mushroom is made
let changed = 0, checked = 0;
for (const sp of Object.keys(MR.SP)) for (let lv = 1; lv <= 110; lv++) {
  const own = MR.makeMon(sp, lv), before = JSON.stringify(own.moves), m = MR.makeMon(sp, lv); m.uid = own.uid;
  MR.noFoeHeals(m); checked++;
  assert.ok(m.moves.length >= 1, `${sp} Lv ${lv} has a move`);
  assert.ok(!m.moves.some((mv) => MR.isSelfHeal(mv.id)), `${sp} Lv ${lv} foe keeps a healing move`);
  assert.ok(!m.moves.some((mv) => MR.MOVES[mv.id].sig), `${sp} Lv ${lv} foe got a signature move`);
  assert.strictEqual(new Set(m.moves.map((mv) => mv.id)).size, m.moves.length, `${sp} Lv ${lv} duplicate moves`);
  if (m._ownMoves) changed++;
  MR.restoreOwnMoves(m);
  assert.strictEqual(JSON.stringify(m.moves), before, `${sp} Lv ${lv} caught mushroom gets its usual moves back`);
  assert.ok(!("_ownMoves" in m), "no leftover field in the save");
}

// battles: foes are stripped when the battle starts, your own party never is
const party = [MR.makeMon("hemlock_reishi", 60)]; party[0].moves = [{ id: "myco_web", pp: 10 }, { id: "biosynthesis", pp: 10 }, { id: "nutrient_swap", pp: 15 }, { id: "tumble", pp: 35 }];
const foes = Object.keys(MR.SP).map((sp) => MR.makeMon(sp, 70));
const B = MR.Battle.create({ kind: "trainer", foeTeam: foes, trainer: { name: "T" }, party });
assert.ok(foes.every((m) => !m.moves.some((mv) => MR.isSelfHeal(mv.id))), "Battle.create strips the foe team");
assert.deepStrictEqual(party[0].moves.map((mv) => mv.id), ["myco_web", "biosynthesis", "nutrient_swap", "tumble"], "player's moves untouched");
// the foe AI never picks a healing move, even at low HP
for (let i = 0; i < foes.length; i++) { B.foeIdx = i; foes[i].hp = 1; const c = MR.Battle.chooseFoeMove(B); const mv = foes[i].moves[c.idx]; assert.ok(c.idx === "struggle" || !MR.isSelfHeal(mv.id)); }
// E.F. Radiotroph keeps its four set moves
const ef = MR.makeMon("ef_radiotroph", 110); ef.moves = ["nuclear_redirect", "spore_storm", "luciferin_beam", "bioluminate"].map((id) => ({ id, pp: MR.MOVES[id].pp }));   // as MR.makeEF in 59e_reactor.js
 const efMoves = ef.moves.map((mv) => mv.id).join(); MR.noFoeHeals(ef); assert.strictEqual(ef.moves.map((mv) => mv.id).join(), efMoves);

console.log(`foe heals: ${heals.length} self-healing moves; ${checked} species/level combos checked, ${changed} had a healing move swapped out. OK`);
