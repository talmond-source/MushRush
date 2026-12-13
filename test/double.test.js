// node test/double.test.js : simulates double battles (the finale) with the shared battle logic, no graphics.
const MR = require("./load")();
const { Battle } = MR;
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL: " + msg); } };
const ids = MR.SPECIES.filter((s) => s.catchRate >= 10).map((s) => s.id);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let turns = 0, wins = 0;
for (let n = 0; n < 600; n++) {
  const party = Array.from({ length: 4 }, () => MR.makeMon(pick(ids), 55 + Math.floor(Math.random() * 10)));
  MR.G = MR.newGame("T"); MR.G.party = party;
  const B = Battle.create({ kind: "trainer", foeTeam: [MR.makeMon(pick(ids), 62), MR.makeMon(pick(ids), 63)], trainer: { name: "A" }, party });
  B.foeTeam2 = [MR.makeMon(pick(ids), 62), MR.makeMon(pick(ids), 64)]; B.foeIdx2 = 0; B.meIdx2 = 1; B.participants.add(1);
  B.vol.p2 = Battle.newVol(); B.vol.f2 = Battle.newVol();
  const team = { p: () => B.party, p2: () => B.party, f: () => B.foeTeam, f2: () => B.foeTeam2 };
  const idxKey = { p: "meIdx", p2: "meIdx2", f: "foeIdx", f2: "foeIdx2" };
  const alive = (s) => { const m = Battle.mon(B, s); return !!(m && m.hp > 0); };
  const left = (side) => (side === "f" ? ["f", "f2"] : ["p", "p2"]).some(alive) || (side === "f" ? B.foeTeam.concat(B.foeTeam2) : B.party).some((m) => m.hp > 0);
  let t = 0;
  while (left("f") && left("p") && t < 600) {
    t++; B.turn++; B.slots = ["p", "f", "p2", "f2"].filter((s) => Battle.mon(B, s));
    for (const s of B.slots) B.vol[s].protect = false;
    const acts = B.slots.filter(alive).map((s) => { const m = Battle.mon(B, s), opp = (s[0] === "p" ? ["f", "f2"] : ["p", "p2"]).filter(alive);
      const usable = m.moves.map((mv, i) => (mv.pp > 0 ? i : -1)).filter((i) => i >= 0); return { side: s, idx: usable.length ? pick(usable) : "struggle", target: pick(opp) || "f", s: Battle.effSpeed(B, s) }; });
    acts.sort((a, b) => b.s - a.s); B._acted = new Set(); B._first = acts[0] && acts[0].side; const ev = [];
    for (const a of acts) {
      if (!alive(a.side)) continue;
      const opp = (a.side[0] === "p" ? ["f", "f2"] : ["p", "p2"]).filter(alive); if (!opp.length) break;
      B._tgt = { [a.side]: opp.includes(a.target) ? a.target : opp[0] };
      try { Battle.useMove(B, a.side, a.idx, ev); } catch (e) { ok(false, "useMove threw: " + e.stack); break; }
      B._acted.add(a.side);
    }
    B._tgt = null; B._acted = null;
    try { Battle.endOfTurn(B, ev); } catch (e) { ok(false, "endOfTurn threw: " + e.stack); }
    for (const s of ["p", "p2", "f", "f2"]) { const m = Battle.mon(B, s); if (m) ok(m.hp >= 0 && m.hp <= m.stats.hp, `hp out of range ${m.sp} ${m.hp}`); }
    // replace fainted slots with the next healthy mushroom that isn't already out
    for (const s of ["p", "p2", "f", "f2"]) if (!alive(s)) {
      const other = s === "p" ? B.meIdx2 : s === "p2" ? B.meIdx : null, i = team[s]().findIndex((m, k) => m.hp > 0 && k !== other);
      if (i >= 0) Battle.switchIn(B, s, i); else if (s.length === 2) B[idxKey[s]] = null;
    }
  }
  ok(t < 600, "double battle did not finish"); turns += t; if (left("p")) wins++;
}
console.log(`  600 double battles, ${turns} turns, player won ${wins}`);
console.log(fails ? fails + " FAILURES" : "ALL DOUBLE-BATTLE TESTS PASSED"); process.exit(fails ? 1 : 0);
