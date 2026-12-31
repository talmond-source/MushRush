// NEARBY (pause menu, iPhone/iPad app only): find a friend in the same room, then trade mushrooms or have a link battle.
// The rules and the sync are in 22_link.js; the connection is the app's NearbyPlugin. Uses the game's usual menus and
// text boxes (no new art).
MR.LinkUI = {
  // the pause menu shows NEARBY only where it can work: the iPhone/iPad app, once you have a mushroom
  shown() { return !!(MR.Link && MR.Link.nearby() && MR.G && MR.G.party.length); },

  async open(world) {
    const N = MR.Link.nearby();
    if (!N) { await MR.say("Nearby play works in the MushRush app on iPhone and iPad."); return; }
    if (!MR.G.flags.link_intro) {
      await MR.sayAll(["NEARBY lets you trade mushrooms and battle a friend in the same room.",
        "You both open NEARBY on your iPhones or iPads. They find each other by themselves, with no internet needed.",
        "In a link battle, every mushroom fights at Lv. 100 and is healed before and after. Nothing changes on your team."]);
      MR.setFlag("link_intro");
    }
    if (!(await N.start(MR.G.name))) { await MR.say("Nearby play couldn't start on this device."); return; }
    try {
      const tr = await this.lobby(N);
      if (tr) await this.linked(world, tr);
    } finally { await N.stop(); MR.autosave(); }
  },

  async waitUntil(fn, ms, cancel) {
    const end = performance.now() + ms; let r;
    while (!(r = fn())) { if (performance.now() > end) return null; if (cancel && MR.Input.pressed.b) { MR.Input.clear(); return null; } await MR.Wait.frame(); }
    return r;
  },

  // ---------- finding each other ----------
  async lobby(N) {
    while (true) {
      if (N.link) return N.link;
      if (N.invites.length) {
        const inv = N.invites.shift();
        const yes = await MR.ask(`${inv.name} wants to link up. OK?`);
        await N.answer(inv.key, yes);
        if (!yes) continue;
        await MR.say(`Linking up with ${inv.name}...`, { keep: true });
        const t = await this.waitUntil(() => N.link, 15000); MR.ui.box.hide();
        if (t) return t;
        await MR.say(`Couldn't link up with ${inv.name}. Try again from NEARBY.`); continue;
      }
      const peers = [...N.peers.values()], ch0 = N.changed;
      await MR.say(peers.length ? "Choose a friend to link up with." : "Looking for friends nearby... They need NEARBY open too.", { keep: true });
      const items = peers.map((p) => p.name).concat(["HELP", "CANCEL"]);
      const i = await MR.UI.menu(MR.ui, { items, x: MR.W - 150, y: 4, w: 146, abort: () => N.changed !== ch0 || N.invites.length > 0 || !!N.link });
      MR.ui.box.hide();
      if (i === -2) continue;
      if (i < 0 || items[i] === "CANCEL") return null;
      if (items[i] === "HELP") {
        await MR.sayAll(["Both of you open NEARBY. Your friend's name shows up here in a few seconds.",
          "Keep the devices close, with Bluetooth and Wi-Fi on. You don't need the internet.",
          "If nobody shows up, open Settings, then Privacy & Security, then Local Network, and switch MushRush on."]);
        continue;
      }
      const p = peers[i]; N.dropped = null;
      await N.invite(p.key);
      await MR.say(`Waiting for ${p.name} to answer... (B to stop)`, { keep: true });
      const t = await this.waitUntil(() => N.link || N.dropped === p.key, 35000, true); MR.ui.box.hide();
      if (t && N.link) return N.link;
      await MR.say(`${p.name} didn't link up this time.`);
    }
  },

  // ---------- linked: trade or battle ----------
  async linked(world, tr) {
    const S = new MR.Link.Session(tr, {});
    await MR.say("Linking up...", { keep: true });
    const h = await S.hello(); MR.ui.box.hide();
    if (h === "version") { await MR.say(`${S.peer.name}'s MushRush is a different version. Update the game on both devices, then try again.`); S.leave(); return; }
    if (h !== "ok") { await MR.say("The link didn't work this time. Try again from NEARBY."); S.leave(); return; }
    const name = S.peer.name;
    MR.Audio.sfx("save");
    if (S.settled && S.settled.length) await MR.say(`A trade with ${name} that got cut off last time is finished now!`);
    while (true) {
      if (S.closed) { await MR.say(S.bye ? `${name} said goodbye.` : `The link to ${name} was lost.`); return; }
      const inc = S.incoming(); if (inc) { await this.incoming(world, S, inc); continue; }
      await MR.say(`Linked with ${name}! What would you like to do?`, { keep: true });
      const i = await MR.UI.menu(MR.ui, { items: ["TRADE", "BATTLE", "LEAVE"], x: MR.W - 100, y: 4, w: 96, abort: () => S.closed || S.peek("req") });
      MR.ui.box.hide();
      if (i === -2) continue;
      if (i < 0 || i === 2) { S.leave(); await MR.say(`You said goodbye to ${name}.`); return; }
      const what = i === 0 ? "trade" : "battle";
      await MR.say(`Asking ${name}...`, { keep: true });
      const r = await S.request(what); MR.ui.box.hide();
      if (r === "lost") continue;
      if (r === "timeout") { await MR.say(`${name} didn't answer.`); continue; }
      if (r === "no") { await MR.say(`${name} said no this time.`); continue; }
      if (r.incoming) { await this.incoming(world, S, r.incoming); continue; }
      await this.run(world, S, what, r.key);
    }
  },
  async incoming(world, S, req) {
    const what = req.what === "battle" ? "battle" : "trade";
    const yes = await MR.ask(`${S.peer.name} wants to ${what === "trade" ? "trade mushrooms" : "have a link battle"}. OK?`);
    const key = S.answer(req, yes);
    if (yes) await this.run(world, S, what, key);
  },
  run(world, S, what, key) { return what === "trade" ? this.trade(S, key) : this.battle(world, S, key); },

  // ---------- trading ----------
  async trade(S, key) {
    const name = S.peer.name;
    const ui = {
      pick: async () => {
        while (true) {
          const i = await MR.Screens.team(MR.ui, { mode: "pick", prompt: `Trade which mushroom with ${name}?` });
          if (i < 0) return -1;
          const why = MR.Link.cantTrade(MR.G.party[i]); if (!why) return i;
          await MR.say(why);
        }
      },
      confirm: async (mine, theirs) => {
        while (true) {
          await MR.say(`${name} offers ${MR.monName(theirs)} (Lv. ${theirs.lvl}) for your ${MR.monName(mine)}.`, { keep: true });
          const c = await MR.UI.menu(MR.ui, { items: ["TRADE", "CHECK IT", "CANCEL"], x: MR.W - 110, y: 4, w: 106 });
          MR.ui.box.hide();
          if (c === 1) { await MR.Screens.summary(MR.ui, 0, [theirs]); continue; }
          if (c === 0) return MR.ask(`Trade ${MR.monName(mine)} for ${MR.monName(theirs)}?`);
          return false;
        }
      },
      waiting: () => {},
      wait: async (p, cancel) => {
        let done = false, v; p.then((x) => { done = true; v = x; });
        await MR.say(`Waiting for ${name}...${cancel ? " (B to stop)" : ""}`, { keep: true });
        while (!done) { if (cancel && MR.Input.pressed.b) { MR.Input.clear(); cancel(); } await MR.Wait.frame(); }
        MR.ui.box.hide(); return v;
      },
    };
    const r = await MR.Link.trade(S, ui, key);
    if (r.result === "done") {
      const isNew = r.fresh;
      MR.Audio.sfx("catch");
      await MR.say(`You sent ${MR.monName(r.gave)} to ${name}.`);
      await MR.say(`${name} sent over ${MR.monName(r.got)}! Take good care of it.`);
      if (isNew && MR.flag("got_dex")) await MR.Screens.dexEntry(MR.ui, MR.SP[r.got.sp]);
    } else if (r.result === "theycancel") await MR.say(`${name} stopped the trade.`);
    else if (r.result === "bad") await MR.say(`${name}'s mushroom can't come to this game. Update MushRush on both devices.`);
    else if (r.result === "lost") await MR.say(`The link was lost. If the trade was cut off, it finishes the next time you link up with ${name}.`);
  },

  // ---------- link battles ----------
  async battle(world, S, key) {
    await MR.say("Getting ready to battle...", { keep: true });
    const E = await MR.Link.battleSetup(S, key); MR.ui.box.hide();
    if (!E) { if (!S.closed) await MR.say("The battle couldn't start. Try again."); return; }
    MR.Audio.play("trainer");
    for (let i = 0; i < 3; i++) { await MR.fade(0.8, 70, 0xffffff); await MR.fade(0, 70, 0xffffff); }
    await MR.fade(1, 250);
    const opts = { kind: "link", S, E, B: E.B, bg: "meadow", bgArt: world && world.map ? MR.battleBgFor(world.map.id) : null };
    MR.Link.realParty = MR.G.party; MR.G.party = E.B.party;   // the team screen shows the battle copies; the save keeps the real team (20_state.js)
    let res;
    try { res = await new Promise((done) => { world.scene.launch("LinkBattle", { opts, done }); world.scene.sleep(); }); }
    finally { MR.G.party = MR.Link.realParty; MR.Link.realParty = null; }
    if (world && world.map) MR.Audio.play(world.map.music);
    return res;
  },
};

// The link battle: the usual battle scene, with both players' choices going over the link (MR.Link.round).
MR.LinkBattleScene = class extends MR.BattleScene {
  constructor() { super("LinkBattle"); }
  async flow() {
    const B = this.B, o = this.opts, E = o.E, S = o.S, name = B.foeName;
    const back = this.add.image(-80, this.ME.y + 2, MR.Tex.ensure(this, "trainers/player_back")).setOrigin(0.5, 1).setDepth(28);
    await MR.fade(0, 200);
    await MR.tween(this, { targets: back, x: this.ME.x, duration: 700, ease: "Quad.out" });
    await this.say(`Link battle with ${name}!`, 0);
    await this.say(`${name} sent out ${MR.monName(MR.Battle.mon(B, "f"))}!`, 500);
    await this.sendOut("f");
    this.foeRow = MR.PartyRow.attach(this, B.foeTeam, 20, 62, "f"); this.foeRow.show();
    await this.say(`Go! ${MR.monName(MR.Battle.mon(B, "p"))}!`, 400);
    await MR.tween(this, { targets: back, x: -90, duration: 350 }); back.destroy();
    await this.sendOut("p");
    let lost = false;
    while (!E.over) {
      const act = E.needs("p") ? await this.choose(E, S) : { type: "none" };
      if (S.closed) { lost = true; break; }
      this.tb.set(`Waiting for ${name}...`);
      const ev = await MR.Link.round(S, E, act);
      if (!ev) { lost = true; break; }
      await this.playLink(ev);
    }
    await this.finishLink(lost ? "lost" : E.over);
  }
  // this player's choice for the round: a move, a switch, or giving up
  async choose(E, S) {
    const B = this.B;
    if (E.phase === "rep") {
      this.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "force", prompt: "Choose the next mushroom.", active: B.meIdx }); this.tb.show();
      return { type: "switch", i };
    }
    while (true) {
      const me = MR.Battle.mon(B, "p");
      this.tb.set(`What will ${MR.monName(me)} do?`);
      const cmd = await MR.UI.menu(this, { items: ["FIGHT", "BAG", "TEAM", "RUN"], cols: 2, x: MR.W - 200, y: MR.H - 56, w: 196, h: 52, depth: 600, cancel: false, start: this.lastCmd || 0,
        abort: () => S.closed, panel: { kind: "cmd", prompt: `What will ${MR.monName(me)} do?`, mon: me } });
      if (cmd === -2) return { type: "none" };
      this.lastCmd = cmd;
      if (cmd === 0) {
        if (!me.moves.some((s) => s.pp > 0)) { await this.say(`${MR.monName(me)} has no moves left!`); return { type: "move", idx: "struggle" }; }
        const mi = await this.moveMenu(me); if (mi < 0) continue;
        if (me.moves[mi].pp <= 0) { await this.say("There's no PP left for this move!", 0); continue; }
        return { type: "move", idx: mi };
      }
      if (cmd === 1) { await this.say("Items stay in the bag during a link battle.", 0); continue; }
      if (cmd === 2) {
        this.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "switch", active: B.meIdx }); this.tb.show();
        if (i < 0) continue;
        return { type: "switch", i };
      }
      if (await this.ask("Give up this battle?")) return { type: "forfeit" };
    }
  }
  async playLink(ev) {
    const name = this.B.foeName; let chunk = [];
    const flush = async () => { if (chunk.length) { const c = chunk; chunk = []; await this.play(c); } };
    for (const e of ev) {
      if (e.t === "switch") {
        await flush();
        const spr = this.sprOf(e.side), m = MR.Battle.mon(this.B, e.side);
        if (spr.visible) { await this.say(e.side === "p" ? "Come back!" : `${name} called back their mushroom.`, 500); await this.recall(e.side); }
        await this.say(e.side === "p" ? `Go! ${MR.monName(m)}!` : `${name} sent out ${MR.monName(m)}!`, 400);
        await this.sendOut(e.side); this.disp[e.side] = e.hp; this.refreshInfo(e.side);
      } else if (e.t === "forfeit") { await flush(); await this.say(e.side === "p" ? "You gave up the battle." : `${name} gave up the battle!`, 0); }
      else chunk.push(e);
    }
    await flush();
  }
  async finishLink(result) {
    const name = this.B.foeName;
    if (result === "win") { MR.Audio.play("victory"); await this.say(`You beat ${name}!`, 0); }
    else if (result === "lose") await this.say(`${name} won the battle! Good game!`, 0);
    else if (result === "draw") await this.say("Both teams wilted at once. It's a draw!", 0);
    else await this.say(this.opts.S.bye ? `${name} left. The battle is over.` : `The link to ${name} was lost. The battle is over.`, 0);
    await this.say("Your team is back to how it was before the battle.", 0);
    await MR.fade(1, 300);
    const done = this.done; this.scene.stop(); this.scene.wake("World");
    await MR.fade(0, 300);
    done(result);
  }
};
