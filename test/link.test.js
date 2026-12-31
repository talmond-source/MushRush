// node test/link.test.js : nearby play (22_link.js). Two separate copies of the game, linked by a fake connection,
// trade and battle each other: no iPhone needed. Checks trades never lose or copy a mushroom (even when the link drops
// mid-trade) and link battles stay identical on both devices, turn by turn.
const load = require("./load");
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log("FAIL:", msg); } };

function player(name, team) {
  const ls = { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; } };
  const MR = load(undefined, { localStorage: ls, clearTimeout, setInterval, clearInterval, BroadcastChannel }); MR.G = MR.newGame(name); MR.__ls = ls;
  for (const [sp, lvl] of team) MR.addMon(MR.makeMon(sp, lvl));
  return MR;
}
function link(A, B, o = {}) {
  const [ta, tb] = A.Link.fakePair(o);
  return [new A.Link.Session(ta, {}), new B.Link.Session(tb, {}), ta, tb];
}
const allMons = (MR) => [...MR.G.party, ...(MR.G.boxes || []).flat().filter(Boolean)];
const sig = (m) => `${m.sp}/${m.stage}/${m.lvl}/${m.moves.map((x) => x.id).join(",")}`;

(async () => {
  // ---- mushrooms over the link ----
  {
    const MR = player("Ana", [["king_bolete", 30]]);
    const m = MR.G.party[0]; m.nick = "Boletus"; m.hp = 3;
    const u = MR.Link.unpack(JSON.parse(JSON.stringify(MR.Link.pack(m))));
    ok(u && u.sp === m.sp && u.lvl === 30 && u.nick === "Boletus" && u.hp === u.stats.hp && u.uid !== m.uid, "pack/unpack keeps the mushroom, heals it, gives it a new id");
    ok(!MR.Link.unpack({ sp: "nope", stage: 0, lvl: 5, moves: [{ id: "tumble", pp: 5 }] }), "unknown species is refused");
    ok(!MR.Link.unpack(Object.assign(MR.Link.pack(m), { lvl: 101 })), "a level above the cap is refused");
    ok(!MR.Link.unpack(Object.assign(MR.Link.pack(m), { moves: [] })), "no moves is refused");
    ok(!MR.Link.unpack(Object.assign(MR.Link.pack(m), { moves: [{ id: "tumble" }, { id: "tumble" }] })), "the same move twice is refused");
    const t = MR.Link.battleTeam([MR.Link.pack(m)], 100);
    ok(t[0].lvl === 100 && t[0].hp === t[0].stats.hp && MR.G.party[0].lvl === 30, "battle copies are Lv 100 and the real one is unchanged");
    const ef = MR.makeMon("ef_radiotroph", 108);
    ok(MR.Link.battleTeam([MR.Link.pack(ef)], 100)[0].lvl === 100, "E.F. Radiotroph is capped at Lv 100 in link battles");
  }

  // ---- hello: exactly one host ----
  {
    const A = player("Ana", [["king_bolete", 12]]), B = player("Ben", [["fly_agaric", 12]]);
    const [sa, sb] = link(A, B, { latency: 2 });
    const [ra, rb] = await Promise.all([sa.hello(), sb.hello()]);
    ok(ra === "ok" && rb === "ok", `hello ok (${ra}, ${rb})`);
    ok(sa.host !== sb.host, "exactly one host");
    ok(sa.peer.name === "Ben" && sb.peer.name === "Ana", "names exchanged");
    // both ask at once: one ask wins, the other side answers it
    const pa = sa.request("trade"), pb = sb.request("battle");
    const g = await (sa.host ? pb : pa), gs = sa.host ? sb : sa;
    ok(g && g.incoming && g.incoming.what === (sa.host ? "trade" : "battle"), "when both ask at once, the guest gets the host's ask instead");
    gs.answer(g.incoming, true);
    const w = await (sa.host ? pa : pb); ok(w && w.yes && w.key, "the host's ask is answered");
  }

  // ---- a trade ----
  {
    const A = player("Ana", [["king_bolete", 20], ["chanterelle", 18]]), B = player("Ben", [["fly_agaric", 25]]);
    const [sa, sb] = link(A, B, { latency: 1 });
    await Promise.all([sa.hello(), sb.hello()]);
    const a0 = sig(A.G.party[1]), b0 = sig(B.G.party[0]);
    const ui = (i) => ({ pick: async () => i, confirm: async () => true });
    const [ra, rb] = await Promise.all([A.Link.trade(sa, ui(1), "t1"), B.Link.trade(sb, ui(0), "t1")]);
    ok(ra.result === "done" && rb.result === "done", `trade done (${ra.result}, ${rb.result})`);
    ok(sig(A.G.party[1]) === b0 && sig(B.G.party[0]) === a0, "the two mushrooms swapped places");
    ok(A.G.party.length === 2 && B.G.party.length === 1, "nobody gained or lost a mushroom");
    ok(A.G.dex.fly_agaric === 2 && B.G.dex.chanterelle === 2, "the new mushroom is in each Mushdex");
    ok(!(A.G.linkPending || []).length && !(B.G.linkPending || []).length, "nothing left pending");
    ok(JSON.parse(A.__ls.getItem("mushrush_save_v1")).party.some((m) => m.sp === "fly_agaric"), "the trade was saved");
    // one side says no
    const [c1, c2] = await Promise.all([A.Link.trade(sa, ui(0), "t2"), B.Link.trade(sb, { pick: async () => 0, confirm: async () => false }, "t2")]);
    ok(c1.result === "theycancel" && c2.result === "cancel" && A.G.party[0].sp === "king_bolete", "a declined trade changes nothing");
    // a mushroom from a version that doesn't exist here
    const C = player("Cal", [["king_bolete", 10]]), D = player("Dee", [["king_bolete", 10]]);
    const [sc, sd] = link(C, D); await Promise.all([sc.hello(), sd.hello()]);
    D.G.party[0].sp = "future_shroom"; D.SP.future_shroom = D.SP.king_bolete;   // only D knows it
    const [e1, e2] = await Promise.all([C.Link.trade(sc, ui(0), "t3"), D.Link.trade(sd, ui(0), "t3")]);
    ok(e1.result === "bad" && e2.result === "theycancel" && C.G.party[0].sp === "king_bolete", "an unknown mushroom is refused and nothing changes");
  }

  // ---- the link drops in the middle of a trade ----
  for (const drop of ["a", "b", "both"]) {
    const A = player("Ana", [["king_bolete", 20]]), B = player("Ben", [["fly_agaric", 25]]);
    let tr;
    const tap = (from, s) => { const o = JSON.parse(s); if (o.t === "accept" && (drop === "both" || drop === from)) { tr.forEach((t) => (t.open = false)); setTimeout(() => tr.forEach((t) => t.onClose && t.onClose()), 5); } };
    const [ta, tb] = A.Link.fakePair({ latency: 3, tap }); tr = [ta, tb];
    const sa = new A.Link.Session(ta, {}), sb = new B.Link.Session(tb, {});
    await Promise.all([sa.hello(), sb.hello()]);
    const ui = { pick: async () => 0, confirm: async () => true };
    const r = await Promise.all([A.Link.trade(sa, ui, "t4"), B.Link.trade(sb, ui, "t4")]);
    const before = [A.G.party.map((m) => m.sp).join(), B.G.party.map((m) => m.sp).join()];
    // link up again later: the trade gets finished on both sides
    const [sa2, sb2] = link(A, B, { latency: 1 });
    await Promise.all([sa2.hello(), sb2.hello()]);
    const spA = A.G.party.map((m) => m.sp).join(), spB = B.G.party.map((m) => m.sp).join();
    ok((spA === "fly_agaric" && spB === "king_bolete") || (spA === "king_bolete" && spB === "fly_agaric"),
      `drop ${drop}: after relinking both sides agree (${spA} / ${spB}; was ${before.join(" / ")}; ${r.map((x) => x.result)})`);
    ok(!(A.G.linkPending || []).length && !(B.G.linkPending || []).length, `drop ${drop}: nothing left pending`);
    const total = allMons(A).length + allMons(B).length;
    ok(total === 2, `drop ${drop}: still exactly two mushrooms between them (${total})`);
  }

  // ---- legendaries can't be traded (Tom, Dec 31) ----
  {
    const A = player("Ana", [["tinder_polypore", 50], ["king_bolete", 20]]);
    ok(A.Link.cantTrade(A.G.party[0]) && !A.Link.cantTrade(A.G.party[1]), "a legendary can't be offered, an ordinary mushroom can");
    for (const sp of ["tinder_polypore", "black_mold", "humongous_fungus", "ef_radiotroph"]) ok(A.Link.isLegend(sp), sp + " counts as legendary");
    const B = player("Ben", [["fly_agaric", 25]]);
    const [sa, sb] = link(A, B); await Promise.all([sa.hello(), sb.hello()]);
    const [r1, r2] = await Promise.all([A.Link.trade(sa, { pick: async () => 0, confirm: async () => true }, "L1"), B.Link.trade(sb, { pick: async () => 0, confirm: async () => true }, "L1")]);
    ok(r2.result === "bad" && A.G.party[0].sp === "tinder_polypore" && B.G.party[0].sp === "fly_agaric", "a legendary sent anyway is refused by the other side");
  }

  // ---- link battles: singles (bring 3) and doubles (bring 4) ----
  const teams = [
    [["king_bolete", 40], ["fly_agaric", 35], ["chanterelle", 45], ["tinder_polypore", 50], ["fly_agaric", 20]],
    [["humongous_fungus", 60], ["ef_radiotroph", 105], ["chanterelle", 20], ["king_bolete", 33]],
  ];
  let battles = 0, rounds = 0, wins = 0;
  for (let n = 0; n < 80; n++) {
    const format = n % 2 ? "double" : "single", F = { single: 3, double: 4 }[format];
    const A = player("Ana", teams[n % 2]), B = player("Ben", teams[(n + 1) % 2]);
    const [sa, sb] = link(A, B, { latency: n % 3 });
    await Promise.all([sa.hello(), sb.hello()]);
    const pick = (MR) => { const idx = MR.G.party.map((m, i) => i).sort(() => Math.random() - 0.5); return idx.slice(0, MR.Link.pickCount(format, idx.length)); };
    const pa = pick(A), pb = pick(B);
    const [EA, EB] = await Promise.all([A.Link.battleSetup(sa, "b" + n, format, pa), B.Link.battleSetup(sb, "b" + n, format, pb)]);
    ok(EA && EB, `battle ${n} set up on both`);
    if (!EA || !EB) continue;
    ok(EA.team("p").length === Math.min(F, teams[n % 2].length) && EA.team("p")[0].sp === A.G.party[pa[0]].sp, `battle ${n}: the picked team, in the picked order`);
    ok(EA.team("p").every((m) => m.lvl === 100), `battle ${n}: everyone at Lv 100`);
    if (format === "double") ok(EA.mon("p2") && EA.mon("f2") && EA.mon("p") !== EA.mon("p2"), `battle ${n}: two out on each side`);
    if (n === 7) EB.B.foeTeam[0].hp = 1;   // something goes wrong on one side: the host's copy fixes it
    let gaveUp = false;
    const choose = (E) => {
      const need = E.needs("p"), taken = [];
      if (n === 11 && E.round >= 3 && E === EA && E.phase === "turn") { gaveUp = true; return [{ type: "forfeit" }]; }
      return need.map((s) => {
        const sw = E.bench("p").filter((i) => !taken.includes(i));
        if (E.phase === "rep" || (sw.length && Math.random() < 0.12)) { const i = sw[Math.floor(Math.random() * sw.length)]; taken.push(i); return { type: "switch", i }; }
        const m = E.mon(s), mv = m.moves.map((x, i) => i).filter((i) => m.moves[i].pp > 0);
        return mv.length ? { type: "move", idx: mv[Math.floor(Math.random() * mv.length)], target: Math.random() < 0.5 ? 0 : 1 } : { type: "move", idx: "struggle", target: 0 };
      });
    };
    let same = true, legal = true;
    while (!EA.over && !EB.over && EA.round < 500) {
      const ca = choose(EA), cb = choose(EB);
      if (!EA.legal("p", ca) || !EB.legal("p", cb)) legal = false;
      const [ea, eb] = await Promise.all([A.Link.round(sa, EA, ca), B.Link.round(sb, EB, cb)]);
      if (!ea || !eb) { ok(false, "a battle round was lost"); break; }
      rounds++;
      if (EA.hash() !== EB.hash()) { same = false; break; }
      if (ea.filter((e) => e.t === "dmg").length !== eb.filter((e) => e.t === "dmg").length) { same = false; break; }
    }
    ok(legal, `battle ${n}: the test's choices were all legal`);
    ok(same, `battle ${n} (${format}): both devices saw the same battle`);
    const mirror = { win: "lose", lose: "win", draw: "draw" };
    ok(EA.over && mirror[EA.over] === EB.over, `battle ${n}: results match (${EA.over} / ${EB.over})`);
    if (n === 7) ok(EA.resyncs + EB.resyncs === 1, "a device that got out of step was put back in step");
    if (n === 11) ok(gaveUp && EA.over === "lose" && EB.over === "win", "giving up loses");
    ok(A.G.party.every((m, i) => m.lvl === teams[n % 2][i][1] && m.hp === m.stats.hp), "the real team is untouched");
    battles++; if (EA.over === "win") wins++;
  }
  ok(wins > 5 && wins < battles - 5, `both sides can win (${wins}/${battles})`);
  // the format rules the battle tower will use too
  {
    const MR = player("Ana", [["king_bolete", 30], ["fly_agaric", 20]]);
    ok(MR.Link.pickCount("single", 6) === 3 && MR.Link.pickCount("double", 6) === 4 && MR.Link.pickCount("double", 2) === 2, "bring 3 in singles, 4 in doubles");
    ok(MR.Link.canPlay("double", 2) && !MR.Link.canPlay("double", 1) && MR.Link.canPlay("single", 1), "doubles need two mushrooms");
    const t = MR.Link.formatTeam([MR.G.party[1], MR.G.party[0]], "single");
    ok(t && t[0].sp === "fly_agaric" && t.every((m) => m.lvl === 100), "formatTeam keeps the order and sets Lv 100");
    ok(!MR.Link.formatTeam([MR.G.party[0]], "double"), "doubles with one mushroom is refused");
  }

  // the battle messages name the other player
  {
    const MR = player("Ana", [["king_bolete", 30]]);
    const E = MR.Link.engine({ mine: MR.Link.battleTeam([MR.Link.pack(MR.G.party[0])], 100), theirs: MR.Link.battleTeam([MR.Link.pack(MR.G.party[0])], 100), host: true, seed: 5, foeName: "Ben" });
    const ev = E.resolve([{ type: "move", idx: 0 }], [{ type: "move", idx: 0 }]);
    ok(ev.some((e) => e.t === "msg" && /^Ben's /.test(e.s)) && !ev.some((e) => e.t === "msg" && /foe/.test(e.s)), "messages say Ben's mushroom, not the foe's");
  }
  // link battles never use the foe accuracy handicap or swap out a friend's healing moves
  {
    const MR = player("Ana", [["king_bolete", 30]]);
    const healer = Object.keys(MR.SP).map((k) => MR.makeMon(k, 60)).find((m) => m.moves.some((x) => MR.isSelfHeal(x.id)));
    const theirs = MR.Link.battleTeam([MR.Link.pack(healer)], 100);
    const E = MR.Link.engine({ mine: MR.Link.battleTeam([MR.Link.pack(MR.G.party[0])], 100), theirs, host: false, seed: 9, foeName: "Ben" });
    ok(E.B.foeTeam[0].moves.some((x) => MR.isSelfHeal(x.id)), "a friend's mushroom keeps its healing moves");
  }

  // ---- finding each other: two browser tabs (the same steps the iPhone app's connection takes) ----
  {
    const A = player("Ana", [["king_bolete", 20]]), B = player("Ben", [["fly_agaric", 25]]);
    A.LINK_LOCAL = B.LINK_LOCAL = true;
    const NA = A.Link.nearby(), NB = B.Link.nearby();
    ok(NA === A.Link.Local && NB === B.Link.Local, "dev builds use the two-tab connection");
    await NA.start("Ana"); await NB.start("Ben");
    const until = async (f, ms = 5000) => { const end = Date.now() + ms; while (!f() && Date.now() < end) await new Promise((r) => setTimeout(r, 20)); return f(); };
    ok(await until(() => [...NA.peers.values()].some((p) => p.name === "Ben")), "Ana sees Ben nearby");
    const bKey = [...NA.peers.values()].find((p) => p.name === "Ben").key;
    await NA.invite(bKey);
    ok(await until(() => NB.invites.length), "Ben gets Ana's invitation");
    const inv = NB.invites.shift(); ok(inv.name === "Ana", "the invitation says it's from Ana");
    await NB.answer(inv.key, true);
    ok(await until(() => NA.link && NB.link), "both are linked");
    const sb = new B.Link.Session(NB.link, {}), hb = sb.hello();
    await new Promise((r) => setTimeout(r, 150));   // Ben says hello before Ana's side is ready
    const sa = new A.Link.Session(NA.link, {});
    const h = await Promise.all([sa.hello(), hb]);
    ok(h[0] === "ok" && h[1] === "ok", "hello over the two-tab link");
    const ui = { pick: async () => 0, confirm: async () => true };
    const r = await Promise.all([A.Link.trade(sa, ui, "x1"), B.Link.trade(sb, ui, "x1")]);
    ok(r[0].result === "done" && A.G.party[0].sp === "fly_agaric" && B.G.party[0].sp === "king_bolete", "a trade over the two-tab link");
    // B gives up waiting while Ana is still choosing: nothing changes
    const slow = { pick: () => new Promise((res) => setTimeout(() => res(0), 200)), confirm: async () => true };
    const quit = { pick: async () => 0, confirm: async () => true, wait: (p, cancel) => { if (cancel) setTimeout(cancel, 20); return p; } };
    const r2 = await Promise.all([A.Link.trade(sa, slow, "x2"), B.Link.trade(sb, quit, "x2")]);
    ok(r2[1].result === "cancel" && r2[0].result === "theycancel" && A.G.party[0].sp === "fly_agaric", `stopping while waiting cancels the trade (${r2.map((x) => x.result)})`);
    // an ask nobody answers runs out and is taken back
    const q = await sa.request("battle", 100);
    await new Promise((r) => setTimeout(r, 100));
    ok(q === "timeout" && sb.incoming() === null, "an unanswered ask runs out and is taken back");
    sa.leave();
    ok(await until(() => sb.closed), "leaving closes the link on the other side");
    await NA.stop(); await NB.stop();
  }

  console.log(`link: ${checks - fails}/${checks} checks passed (${battles} battles, ${rounds} rounds)`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

