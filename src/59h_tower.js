// The Battle Tower on Easter Island: the receptionist, the climb, the battles, the prize counter and the records.
// The rules are in 23_tower.js; the island and the rooms in 18d_data_easter.js. The team pick screen is the same one
// nearby link battles use (MR.LinkUI.pickTeam, 60_link_ui.js). All dialogue here is a first draft for Tom to look over.
(() => {
  const S = MR.Scripts, state = () => MR.Tower.state();
  const NAME = { single: "SINGLE", double: "DOUBLE" };
  const rcp = (lines) => MR.sayAll([].concat(lines).map((l) => "RECEPTIONIST: " + l), { face: "tw_receptionist" });
  const RULES = ["In the Battle Tower, you battle trainers one after another, in sets of seven.",
    "Choose SINGLE and bring three mushrooms, or DOUBLE and bring four. In doubles, two of them battle at once.",
    "Every mushroom fights at level 100, yours and theirs. Your team is healed before every battle.",
    "Items can't be used, and your mushrooms don't gain Exp. Whatever happens upstairs, your team comes back exactly as it went up.",
    "Each win adds to your winning streak and earns Battle Points, or BP. A loss ends the streak.",
    "Spend BP at the prize counter. And if your streak gets long enough... the Tower Master may come down to meet you."];

  // the shared team pick screen, with the tower's name on it
  async function pick(fmt) {
    const st = new MR.LinkUI.Stage(MR.ui); st.title.setText("BATTLE TOWER");
    try { const r = await MR.LinkUI.pickTeam(st, fmt); return Array.isArray(r) && r.length ? r : null; }
    finally { st.destroy(); MR.Input.clear(); }
  }

  S.tw_reception = async function (w) {
    if (!MR.flag("tw_intro")) {
      MR.setFlag("tw_intro");
      await rcp(["Iorana, and welcome to the Battle Tower! Foragers come here from all over the world to test their teams.", ...RULES]);
    }
    const T = state();
    if (T.run) return resume(w, T);
    while (true) {
      await MR.say("RECEPTIONIST: Which challenge would you like to take?", { keep: true, face: "tw_receptionist" });
      const items = ["SINGLE: bring 3", "DOUBLE: bring 4", "RULES", "CANCEL"];
      const i = await MR.UI.menu(MR.ui, { items, x: MR.W - 170, y: 24, w: 166 }); MR.ui.box.hide();
      if (i < 0 || i === 3) return rcp("We hope to see you again!");
      if (i === 2) { await rcp(RULES); continue; }
      const fmt = i === 0 ? "single" : "double";
      if (!MR.Link.canPlay(fmt, MR.G.party.length)) { await rcp("A DOUBLE challenge needs at least two mushrooms on your team."); continue; }
      const picks = await pick(fmt);
      if (!picks) continue;
      const mons = picks.map((k) => MR.G.party[k]);
      MR.Tower.start(fmt, mons); MR.autosave();
      await rcp([`Your ${NAME[fmt]} team is registered: ${mons.map((m) => MR.monName(m)).join(", ")}.`, "The elevator will take you up. Good luck!"]);
      return climb(w, fmt, mons);
    }
  };

  // a streak that was saved between sets (or with REST): carry on with the same team, or end it
  async function resume(w, T) {
    const run = T.run, mons = MR.Tower.runTeam(run);
    if (!mons) {
      await rcp([`Your ${NAME[run.fmt]} team has changed since your last battle, so your streak of ${run.wins} has ended.`, "Every challenge starts with a team on your belt, and that team has to stay together!"]);
      MR.Tower.retire(); MR.autosave(); return;
    }
    await MR.say(`RECEPTIONIST: Welcome back! Your ${NAME[run.fmt]} streak is ${run.wins} win${run.wins === 1 ? "" : "s"}. Shall we continue?`, { keep: true, face: "tw_receptionist" });
    const i = await MR.UI.menu(MR.ui, { items: ["CONTINUE", "END STREAK", "LATER"], x: MR.W - 150, y: 24, w: 146 }); MR.ui.box.hide();
    if (i === 0) { await rcp("Right this way!"); return climb(w, run.fmt, mons); }
    if (i === 1 && (await MR.ask(`RECEPTIONIST: End your streak of ${run.wins}? Your BP stay yours.`))) {
      MR.Tower.retire(); MR.autosave(); return rcp("All done. Come back for a new challenge any time!");
    }
    return rcp("Take your time. Your streak will be waiting.");
  }

  async function backToLobby(w) {
    MR.Audio.sfx("door"); await MR.fade(1, 300);
    w.loadMap("tw_lobby", 2, 6, "up"); await MR.fade(0, 300);
  }

  // up in the elevator, then one battle after another until the set is done, you rest, or you lose
  async function climb(w, fmt, mons) {
    const room = fmt === "single" ? "tw_single" : "tw_double", spot = MR.TOWER_SPOTS[room];
    MR.Audio.sfx("door"); await MR.fade(1, 300);
    await MR.say("The elevator hums up, and up, and up...");
    w.loadMap(room, spot.me[0], spot.me[1], spot.me[2]); await MR.fade(0, 300);
    while (true) {
      const T = state(), run = T.run; if (!run) return backToLobby(w);
      const n = run.wins + 1, inSet = ((n - 1) % MR.Tower.SET) + 1;
      const tr = MR.Tower.trainerFor(n, fmt, null, run.recent || []);
      run.recent = [tr.classId].concat(run.recent || []).filter(Boolean).slice(0, 3);
      await MR.say(`Battle ${inSet} of ${MR.Tower.SET}. Winning streak: ${run.wins}.`);
      // the other trainer steps onto their mark
      const foe = w.makeActor(tr.sprite, spot.foe[0], spot.foe[1], spot.foe[2]); foe.spr.setAlpha(0);
      if (tr.master) { MR.Audio.play("final"); await MR.say("The lights dim. The doors open, and someone walks in slowly, leaning on a carved stick..."); }
      await MR.tween(w, { targets: foe.spr, alpha: 1, duration: 450 });
      await MR.say(`${tr.cls.toUpperCase()} ${tr.name.toUpperCase()}: ${tr.lines[0]}`, { face: tr.sprite });
      const res = await towerBattle(w, fmt, mons, tr);
      await MR.tween(w, { targets: foe.spr, alpha: 0, duration: 350 }); foe.spr.destroy();
      MR.Audio.play(w.map.music);
      if (res !== "win") {
        const was = run.wins; MR.Tower.record("lose"); MR.autosave();
        await MR.say(`Your winning streak ended at ${was}.`);
        await backToLobby(w);
        return rcp([`A streak of ${was}. ${was >= 7 ? "That's something to be proud of!" : "Every streak starts somewhere."}`, "Your team is just as it was. Come back any time!"]);
      }
      const bp = MR.Tower.record("win"); MR.Audio.sfx("levelup");
      await MR.say(`You earned ${bp} BP! You have ${state().bp} BP now.`);
      if (tr.master) {
        const id = `tower_${tr.master}_${fmt}`;
        if (!MR.G.bag[id]) { MR.addItem(id, 1); MR.Audio.sfx("catch"); await MR.say(`The Tower Master handed you the ${MR.ITEMS[id].name}!`); }
      }
      MR.autosave();
      if (run.wins % MR.Tower.SET === 0) {
        await MR.say(`You won all ${MR.Tower.SET} battles in this set!`);
        await backToLobby(w);
        return rcp([`Congratulations on ${run.wins} wins in a row!`, "Your streak continues. Talk to me when you're ready for the next set."]);
      }
      await MR.say("What would you like to do?", { keep: true });
      const i = await MR.UI.menu(MR.ui, { items: ["KEEP GOING", "REST AND SAVE", "END STREAK"], x: MR.W - 170, y: 24, w: 166 }); MR.ui.box.hide();
      if (i === 1) { MR.autosave(); await MR.say("Your streak is saved. Talk to the receptionist to pick up where you left off."); return backToLobby(w); }
      if (i === 2 && (await MR.ask(`End your streak of ${run.wins}? Your BP stay yours.`))) { MR.Tower.retire(); MR.autosave(); return backToLobby(w); }
    }
  }

  // One tower battle with copies of the team: Lv. 100, healed, no Exp., no money, no items, no blackout, no move
  // offers. The save keeps the real team the whole time (MR.Link.realParty, 20_state.js).
  async function towerBattle(w, fmt, mons, tr) {
    const G = MR.G, mine = MR.Tower.battleCopies(mons, fmt); if (!mine) return "lose";
    const opts = { kind: "trainer", tower: true, noExp: true, noMoney: true, noBag: "Items can't be used in the Battle Tower!", noBlackout: true,
      double: fmt === "double", solo: fmt === "double", music: tr.master ? "final" : "trainer", foeTeam: MR.Tower.foeMons(tr),
      trainer: { name: tr.name, cls: tr.cls, sprite: tr.sprite, money: 0, after: [tr.lines[1]] } };
    MR.Link.realParty = G.party; G.party = mine;
    try {
      MR.Audio.play(opts.music);
      await MR.UI.versus(MR.ui, { foe: tr.sprite, me: MR.playerSprite(), name: tr.name, cls: tr.cls, leader: !!tr.master });
      for (let k = 0; k < 3; k++) { await MR.fade(0.8, 70, 0xffffff); await MR.fade(0, 70, 0xffffff); }
      await MR.fade(1, 250);
      opts.bg = "indoor"; opts.bgArt = MR.battleBgFor(w.map.id);
      return await new Promise((done) => { w.scene.launch(opts.double ? "Battle2" : "Battle", { opts, done }); w.scene.sleep(); });
    } finally { G.party = MR.Link.realParty; MR.Link.realParty = null; }
  }

  S.tw_prizes = async function () {
    const CL = (l) => MR.say("PRIZE CLERK: " + l, { face: "tw_clerk" });
    if (!MR.flag("tw_prize_intro")) { MR.setFlag("tw_prize_intro"); await CL("Welcome to the prize counter! Win battles upstairs, earn BP, and trade them here for things you can't buy anywhere else."); }
    let sel = 0;
    while (true) {
      const T = state(), list = MR.Tower.PRIZES;
      await MR.say(`PRIZE CLERK: You have ${T.bp} BP. What would you like?`, { keep: true, face: "tw_clerk" });
      const i = await MR.UI.menu(MR.ui, { items: list.map((p) => ({ label: MR.ITEMS[p.id].name, right: p.bp + " BP" })).concat([{ label: "CANCEL" }]), x: MR.W - 230, y: 8, w: 226, start: sel });
      MR.ui.box.hide();
      if (i < 0 || i === list.length) return CL("Come back after a few more wins!");
      sel = i; const p = list[i], it = MR.ITEMS[p.id];
      await MR.say(it.desc);
      if (T.bp < p.bp) { await CL(`That one costs ${p.bp} BP. You need ${p.bp - T.bp} more.`); continue; }
      if (await MR.ask(`PRIZE CLERK: Trade ${p.bp} BP for a ${it.name}?`)) { MR.Tower.buy(p.id); MR.Audio.sfx("select"); MR.autosave(); await CL(`Here you go! You have ${state().bp} BP left.`); }
    }
  };

  S.tw_records = async function () {
    const T = state(), run = T.run;
    const lines = [`The screen glows with your records. BEST SINGLE STREAK: ${T.best.single}. BEST DOUBLE STREAK: ${T.best.double}. BATTLE POINTS: ${T.bp}.`];
    if (run) lines.push(`CURRENT ${NAME[run.fmt]} STREAK: ${run.wins}.`);
    if (T.trophies.length) lines.push(`TROPHIES: ${T.trophies.map((t) => MR.ITEMS[t] ? MR.ITEMS[t].name : t).join(", ")}.`);
    return MR.sayAll(lines);
  };
  S.tw_lift = async function () { MR.Audio.sfx("bump"); return MR.say("The elevator only goes up for challengers. Talk to the receptionist at the desk."); };

  // after the finale, the Professor's last call points to Rapa Nui
  const finale = S.finale;
  S.finale = async function (w) {
    const r = await finale.apply(this, arguments);
    if (MR.flag("finale_done") && !MR.flag("tower_call")) {
      MR.setFlag("tower_call");
      MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond again!");
      await MR.sayAll(["PROF. ALMOND: I almost forgot! A friend of mine runs a place called the Battle Tower, on Rapa Nui. You might know it as Easter Island.",
        "PROF. ALMOND: The strongest foragers in the world go there. The node tree in Hanga Roa just woke up on my network map. Go and see!"]);
    }
    return r;
  };
  const objective = MR.objective;
  MR.objective = () => {
    if (!MR.flag("finale_done") || !MR.flag("beat_champion") || !MR.flag("ef_caught")) return objective();   // old saves finish the expansion first
    if (!(MR.G.nodes || []).includes("rn_town")) return "Touch any node tree and travel the network to Rapa Nui (Easter Island) to find the Battle Tower.";
    if (!MR.flag("tw_intro")) return "Visit the Battle Tower in Hanga Roa, south of the road.";
    return objective();
  };
})();
