// The finale's double battle: two of your mushrooms against Professor Almond and the forager you didn't choose to be.
// It is the only double battle in MushRush. It reuses the single battle scene (53_scene_battle.js) for messages, HP
// animation, level-ups and evolution, and the battle rules in 21_battle_logic.js, which know the slots "p2" and "f2".
// opts: { kind: "trainer", double: true, foeTeam, foeTeam2, trainer: {name, cls, sprite, money, after}, trainer2: {name, sprite} }
MR.DoubleBattleScene = class extends MR.BattleScene {
  constructor(key) { super(key || "Battle2"); }
  create() {
    const o = this.opts, party = MR.G.party;
    if (o.B) this.B = o.B;   // a link battle in doubles (22_link.js) brings its own, already set up
    else {
      this.B = MR.Battle.create({ kind: "trainer", foeTeam: o.foeTeam, trainer: o.trainer, party });
      const B = this.B;
      // o.solo: one trainer sends out two at a time from one team (the Battle Tower's DOUBLE, bring 4)
      if (o.solo) { B.foeTeam2 = B.foeTeam; B.foeIdx2 = 1; } else { B.foeTeam2 = o.foeTeam2; B.foeTeam2.forEach(MR.noFoeHeals); B.foeIdx2 = 0; }
      const second = party.findIndex((m, i) => m.hp > 0 && i !== B.meIdx);
      B.meIdx2 = second >= 0 ? second : null; if (second >= 0) B.participants.add(second);
      B.vol.p2 = MR.Battle.newVol(); B.vol.f2 = MR.Battle.newVol();
    }
    // where each mushroom stands: the painted backdrops have one dirt pad per side, so the pair shares it
    this.POS = { f: { x: 296, y: 136 }, f2: { x: 420, y: 126 }, p: { x: 96, y: 212 }, p2: { x: 224, y: 214 } };   // above the text box
    this.FOE = this.POS.f; this.ME = this.POS.p;
    this.OY = MR.H - MR.BH; this.cameras.main.setScroll(0, -this.OY);
    if (o.bgArt && this.textures.exists(o.bgArt)) this.drawArtBackground(o.bgArt); else this.drawBackground(o.bg);
    if (o.bgArt && this.textures.exists(o.bgArt)) this.add.graphics().setDepth(1).fillStyle(0x000000, 0.2).fillEllipse(this.POS.f2.x, this.POS.f2.y - 1, 96, 18);
    if (o.bgArt && this.textures.exists(o.bgArt)) this.groundShadow(this.POS.p2);
    if (!this.textures.exists("px")) { const g = this.make.graphics({ add: false }); g.fillStyle(0xffffff).fillRect(0, 0, 4, 4); g.generateTexture("px", 4, 4); g.clear().fillStyle(0xffffff).fillCircle(6, 6, 6); g.generateTexture("orb", 12, 12); g.destroy(); }
    this.spr = {}; this.sway = {};
    for (const [k, d] of [["f2", 18], ["f", 20], ["p", 30], ["p2", 31]]) {
      this.spr[k] = this.add.image(this.POS[k].x, this.POS[k].y, "__DEFAULT").setOrigin(0.5, 1).setVisible(false).setDepth(d);
      const foe = k[0] === "f";
      this.sway[k] = this.tweens.add({ targets: this.spr[k], angle: { from: foe ? 1.4 : -1.2, to: foe ? -1.4 : 1.2 }, duration: 1500 + (k.length - 1) * 260 + (foe ? 300 : 0), yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
    this.meSpr = this.spr.p; this.foeSpr = this.spr.f;
    this.weatherFx = []; this.weatherTint = this.add.rectangle(0, -this.OY, MR.W, MR.H, 0x000000, 0).setOrigin(0).setDepth(60);
    this.fast = !!(MR.G && MR.G.opts && MR.G.opts.fastAnim);
    this.info = { f: this.makeInfo("f"), f2: this.makeInfo("f2"), p: this.makeInfo("p"), p2: this.makeInfo("p2") };
    this.disp = { p: 0, p2: 0, f: 0, f2: 0 };
    this.tb = new MR.UI.TextBox(this, { y: MR.H - 56, h: 52, depth: 500, noFace: true });
    this.leveled = new Set();
    this.events.once("shutdown", () => { this.tb.destroy(); });
    this.flow().catch((e) => { console.error(e); this.finish("lose"); });
  }
  // ---------- slots ----------
  slotMon(side) { return MR.Battle.mon(this.B, side); }
  alive(side) { const m = this.slotMon(side); return !!(m && m.hp > 0 && this.spr[side].visible); }
  foeSlots() { return ["f", "f2"].filter((s) => this.alive(s)); }
  mySlots() { return ["p", "p2"].filter((s) => this.alive(s)); }
  sprOf(side) { return this.spr[side]; }
  baseOf(spr) { const k = Object.keys(this.spr).find((s) => this.spr[s] === spr); return this.POS[k || "p"]; }
  swayOf(spr) { const k = Object.keys(this.spr).find((s) => this.spr[s] === spr); return this.sway[k]; }
  teamOf(side) { return side === "f2" ? this.B.foeTeam2 : this.B.foeTeam; }
  trainerOf(side) { return side === "f2" && !this.opts.solo ? this.opts.trainer2 : this.opts.trainer; }
  // ---------- info boxes: four small ones ----------
  makeInfo(side) {
    const P = side[0] === "p", two = side.length > 1, x = P ? 300 : 6, y = P ? (two ? 160 : 124) : (two ? 44 : 4), w = 174, h = 36;   // your second box ends above the move info window
    const c = this.add.container(0, 0).setDepth(400).setVisible(false), g = this.add.graphics(); c.add(g);
    MR.UI.windowG(this, x, y, w, h, "default", g);
    const name = MR.UI.text(this, x + 8, y + 4, ""), nameS = MR.UI.text(this, x + 8, y + 6, "", { font: "small" }), lv = MR.UI.text(this, x + w - 8, y + 6, "", { font: "small", align: "right" });
    const st = MR.UI.text(this, x + 8, y + 22, "", { font: "small", color: 0xc03030 }), hpTxt = MR.UI.text(this, x + w - 8, y + 21, "", { font: "small", align: "right" });
    const bar = this.add.graphics(); c.add([name, nameS, lv, st, hpTxt, bar]);
    return { c, x, y, w, h, name, nameS, lv, st, hpTxt, bar, side };
  }
  refreshInfo(side) {
    const I = this.info[side], m = this.slotMon(side); if (!I || !m) return;
    const nm = MR.monName(m), small = MR.UI.measure(nm) > I.w - 22 - MR.UI.measure("Lv" + m.lvl, "small");   // long names drop to the small font so they clear "Lv"
    I.name.setText(small ? "" : nm); I.nameS.setText(small ? nm : ""); I.lv.setText("Lv" + m.lvl); I.st.setText(m.status ? MR.STATUS[m.status].name : "");
    I.bar.clear(); const bw = side[0] === "p" ? 84 : 128;
    MR.UI.hpBar(I.bar, I.x + 38, I.y + 24, bw, Math.max(0, this.disp[side]) / m.stats.hp);
    I.bar.fillStyle(0x303030, 1).fillRect(I.x + 22, I.y + 22, 16, 10);
    I.hpTxt.setText(side[0] === "p" ? `${Math.round(this.disp[side])}/${m.stats.hp}` : "");
  }
  // ---------- sending out ----------
  async sendOut(side, idx) {
    if (idx !== undefined) MR.Battle.switchIn(this.B, side, idx);
    const m = this.slotMon(side), spr = this.spr[side], P = side[0] === "p", pos = this.POS[side];
    const sc = (P ? 0.9 : 0.86) * MR.battleScale(m);
    spr.setTexture(MR.Tex.species(this, m, P ? "back" : "front")).setVisible(true).setAlpha(1).clearTint().setPosition(pos.x, pos.y);
    if (!P) MR.seen(m.sp);
    spr.setScale(0.1); spr.setTintFill(0xffffff); MR.Audio.sfx("throw");
    await MR.tween(this, { targets: spr, scale: sc, duration: 260, ease: "Back.out" }); spr.clearTint();
    this.disp[side] = m.hp; this.refreshInfo(side); this.info[side].c.setVisible(true);
    this.B.vol[side] = this.B.vol[side] || MR.Battle.newVol();
    this.setWeatherFx();
  }
  async recall(side) {
    const spr = this.spr[side]; spr.setTintFill(0xffffff);
    await MR.tween(this, { targets: spr, scale: 0.05, duration: 220 }); spr.setVisible(false).clearTint(); this.info[side].c.setVisible(false);
  }
  // ---------- main flow ----------
  async flow() {
    const B = this.B, o = this.opts;
    if (o.solo) return this.soloFlow();
    const t1 = this.add.image(560, this.POS.f.y, MR.Tex.ensure(this, "trainers/" + (o.trainer.sprite || "prof"))).setOrigin(0.5, 1).setDepth(25);
    const t2 = this.add.image(620, this.POS.f2.y, MR.Tex.ensure(this, "trainers/" + (o.trainer2.sprite || "rival"))).setOrigin(0.5, 1).setDepth(24);
    const bk = MR.Tex.ensure(this, "trainers/player_back"), back = this.add.image(-80, this.POS.p.y + 2, bk).setOrigin(0.5, 1).setDepth(28).setScale(MR.ASSETS[bk] ? 1 : 1.2);
    this.trainerImgs = [t1, t2];
    await MR.fade(0, 200);
    await Promise.all([MR.tween(this, { targets: t1, x: this.POS.f.x - 30, duration: 700, ease: "Quad.out" }), MR.tween(this, { targets: t2, x: Math.min(this.POS.f2.x - 16, MR.W - 4 - t2.displayWidth / 2), duration: 760, ease: "Quad.out" }),
      MR.tween(this, { targets: back, x: this.POS.p.x + 40, duration: 700, ease: "Quad.out" })]);
    await this.say(`${o.trainer.cls} ${o.trainer.name} and ${o.trainer2.name} would like to battle!`, 0);
    await this.say("It's a DOUBLE BATTLE! Two mushrooms on each side.", 0);
    await Promise.all([MR.tween(this, { targets: t1, x: 600, duration: 400 }), MR.tween(this, { targets: t2, x: 640, duration: 400 })]);
    await this.say(`${o.trainer.name} sent out ${MR.monName(B.foeTeam[0])}! ${o.trainer2.name} sent out ${MR.monName(B.foeTeam2[0])}!`, 600);
    await Promise.all([this.sendOut("f"), this.sendOut("f2")]);
    this.foeRows = [MR.PartyRow.attach(this, B.foeTeam, 190, 22, "f", { r: 5, gap: 12 }), MR.PartyRow.attach(this, B.foeTeam2, 190, 62, "f2", { r: 5, gap: 12 })]; this.foeRows.forEach((r) => r.show());
    const n2 = B.meIdx2 !== null ? MR.monName(MR.G.party[B.meIdx2]) : null;
    await this.say(n2 ? `Go! ${MR.monName(this.slotMon("p"))} and ${n2}!` : `Go! ${MR.monName(this.slotMon("p"))}!`, 400);
    await MR.tween(this, { targets: back, x: -90, duration: 350 }); back.destroy();
    await Promise.all([this.sendOut("p"), n2 ? this.sendOut("p2") : null]);
    let result = null;
    while (!result) result = await this.turn();
    await this.finish(result);
  }
  // one trainer, two of their mushrooms out at once (the Battle Tower's DOUBLE)
  async soloFlow() {
    const B = this.B, o = this.opts;
    const t1 = this.add.image(560, this.POS.f.y, MR.Tex.ensure(this, "trainers/" + (o.trainer.sprite || "camper"))).setOrigin(0.5, 1).setDepth(25);
    const bk = MR.Tex.ensure(this, "trainers/player_back"), back = this.add.image(-80, this.POS.p.y + 2, bk).setOrigin(0.5, 1).setDepth(28).setScale(MR.ASSETS[bk] ? 1 : 1.2);
    this.trainerImgs = [t1];
    await MR.fade(0, 200);
    await Promise.all([MR.tween(this, { targets: t1, x: (this.POS.f.x + this.POS.f2.x) / 2, duration: 700, ease: "Quad.out" }), MR.tween(this, { targets: back, x: this.POS.p.x + 40, duration: 700, ease: "Quad.out" })]);
    await this.say(`${o.trainer.cls} ${o.trainer.name} would like to battle!`, 0);
    await this.say("It's a DOUBLE BATTLE! Two mushrooms on each side.", 0);
    await MR.tween(this, { targets: t1, x: 620, duration: 400 });
    await this.say(`${o.trainer.cls} ${o.trainer.name} sent out ${MR.monName(B.foeTeam[0])} and ${MR.monName(B.foeTeam[1])}!`, 600);
    await Promise.all([this.sendOut("f"), this.sendOut("f2")]);
    this.foeRows = [MR.PartyRow.attach(this, B.foeTeam, 190, 22, "f", { r: 5, gap: 12 })]; this.foeRows.forEach((r) => r.show());
    const n2 = B.meIdx2 !== null ? MR.monName(MR.G.party[B.meIdx2]) : null;
    await this.say(n2 ? `Go! ${MR.monName(this.slotMon("p"))} and ${n2}!` : `Go! ${MR.monName(this.slotMon("p"))}!`, 400);
    await MR.tween(this, { targets: back, x: -90, duration: 350 }); back.destroy();
    await Promise.all([this.sendOut("p"), n2 ? this.sendOut("p2") : null]);
    let result = null;
    while (!result) result = await this.turn();
    await this.finish(result);
  }
  // ---------- choosing actions ----------
  async chooseFor(side, taken) {
    const B = this.B, me = this.slotMon(side);
    while (true) {
      this.tb.set(`What will ${MR.monName(me)} do?`); this.tb.l1.setText("What will"); this.tb.l2.setText(`${MR.monName(me)} do?`);
      const cmd = await MR.UI.menu(this, { items: ["FIGHT", "BAG", "TEAM", side === "p2" ? "BACK" : "RUN"], cols: 2, x: MR.W - 200, y: MR.H - 56, w: 196, h: 52, depth: 600, cancel: side === "p2", start: 0,
        panel: { kind: "cmd", prompt: `What will ${MR.monName(me)} do?`, mon: me } });
      if (cmd === -1 || (cmd === 3 && side === "p2")) return "back";
      if (cmd === 0) {
        if (!me.moves.some((s) => s.pp > 0)) { await this.say(`${MR.monName(me)} has no moves left!`); return { type: "move", idx: "struggle", target: this.foeSlots()[0] }; }
        const mi = await this.moveMenu(me, side); if (mi < 0) continue;
        if (me.moves[mi].pp <= 0) { await this.say("There's no PP left for this move!", 0); continue; }
        const mv = MR.MOVES[me.moves[mi].id], e = mv.eff;
        const hitsFoe = mv.cat !== "X" || !!(e.status || e.leech || e.confuse || e.haunt || (e.stat && e.stat.target === "foe"));
        let target = this.foeSlots()[0];
        if (hitsFoe && this.foeSlots().length > 1) {
          this.tb.set("Which one?");
          const opts = this.foeSlots(), i = await MR.UI.menu(this, { items: opts.map((s) => `${MR.monName(this.slotMon(s))} (${this.trainerOf(s).name})`), x: MR.W - 300, y: MR.H - 56 - 60, w: 296, depth: 620,
            panel: { kind: "list", prompt: `Use ${mv.name} on which one?` } });
          if (i < 0) continue; target = opts[i];
        }
        return { type: "move", idx: mi, target };
      }
      if (cmd === 1) {
        if (this.opts.noBag) { await this.say(this.opts.noBag, 0); continue; }   // the Battle Tower: no items
        this.tb.hide(); const r = await MR.Screens.bag(MR.ui, { battle: true }); this.tb.show();
        if (r === -1 || !r) continue;
        const it = MR.ITEMS[r.item];
        if (it.kind === "catch") { await this.say("You can't catch another forager's mushroom!", 0); continue; }
        MR.addItem(r.item, -1); MR.Audio.sfx("heal");
        for (const s of ["p", "p2"]) if (r.target === (s === "p" ? B.meIdx : B.meIdx2) && this.alive(s)) await this.animHp(s, this.slotMon(s).hp);
        await this.say(`${MR.G.name} used the ${it.name}.`, 700); await this.say(r.msg, 900);
        return { type: "none" };
      }
      if (cmd === 2) {
        this.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "switch", active: side === "p" ? B.meIdx : B.meIdx2, out: [side === "p" ? B.meIdx2 : B.meIdx].concat(taken) }); this.tb.show();
        if (i < 0) continue;
        const otherIdx = side === "p" ? B.meIdx2 : B.meIdx;
        if (i === otherIdx || taken.includes(i)) { await this.say(`${MR.monName(MR.G.party[i])} is already out!`, 0); continue; }
        await this.say(`Come back, ${MR.monName(me)}!`, 500); await this.recall(side);
        MR.Battle.switchIn(B, side, i); await this.say(`Go! ${MR.monName(this.slotMon(side))}!`, 400); await this.sendOut(side);
        return { type: "none", switched: i };
      }
      await this.say("No! There's no running from a forager battle!", 0);
    }
  }
  async moveMenu(me, side) {
    const items = me.moves.map((s) => MR.MOVES[s.id].name);
    while (items.length < 4) items.push({ label: "-", disabled: true });
    const info = this.add.container(0, 0).setDepth(610), g = MR.UI.windowG(this, MR.W - 140, MR.BH - 74, 136, 70); info.add(g);
    const pp = MR.UI.text(this, MR.W - 128, MR.BH - 66, ""), ty = MR.UI.text(this, MR.W - 128, MR.BH - 48, ""), ef = MR.UI.text(this, MR.W - 128, MR.BH - 30, ""); info.add([pp, ty, ef]);
    const show = (i) => { const s = me.moves[i]; if (!s) return; const mv = MR.MOVES[s.id];
      pp.setText(`PP ${s.pp}/${mv.pp}`).setColor(s.pp === 0 ? 0xd04040 : s.pp <= mv.pp / 4 ? 0xd08020 : MR.UI.COL.text);
      ty.setText(mv.type ? MR.TYPES[mv.type].name : "Normal");
      const [t, col] = this.moveHint(mv); ef.setText(t).setColor(col); };
    const i = await MR.UI.menu(this, { items, cols: 2, x: 4, y: MR.H - 56, w: MR.W - 148, h: 52, depth: 600, onMove: show, start: 0, panel: this.movePanel(me), extra: [info] });
    info.destroy(); return i;
  }
  // effectiveness against the foe it would hit best, so the hint stays honest with two foes out
  moveHint(mv) {
    if (mv.cat === "X") return ["Status", 0x707070];
    if (mv.eff.toOne) return ["Sets foe to 1 HP", 0x707070];
    const e = Math.max(...this.foeSlots().map((f) => (mv.type ? MR.typeEff(mv.type, MR.monTypes(this.slotMon(f))) : 1)), 0);
    return e === 0 ? ["No effect", 0x808080] : e > 1 ? ["Super effective", 0x2a8a2a] : e < 1 ? ["Not very eff.", 0xc03030] : ["Normal damage", MR.UI.COL.text];
  }
  // the foe pair picks moves and targets like the single-battle trainer AI, but weighs both of your mushrooms
  foeAction(side) {
    const B = this.B, F = this.slotMon(side), targets = this.mySlots();
    const usable = F.moves.map((s, i) => ({ s, i })).filter((o) => o.s.pp > 0);
    if (!usable.length) return { side, type: "move", idx: "struggle", target: MR.pick(targets) };
    let best = null, bestScore = -1;
    for (const { s, i } of usable) for (const t of targets) {
      const mv = MR.MOVES[s.id], P = this.slotMon(t); let score;
      if (mv.cat === "X") {
        const e = mv.eff; score = 22;
        if (e.status && (P.status || !MR.Battle.canStatus(B, t, e.status))) score = 0;
        if (e.heal) score = F.hp < F.stats.hp * 0.45 ? 90 : 0;
        if (e.weather && B.weather && B.weather.w === e.weather) score = 0;
        if (e.leech && B.vol[t].leech) score = 0;
        if (e.confuse && B.vol[t].confuse) score = 0;
        if (e.protect) score = 8;
      } else {
        const r = MR.Battle.calcDamage(B, side, mv, { noCrit: true, noRandom: true, target: t });
        score = (r.dmg / Math.max(1, P.hp)) * 100 * ((mv.acc || 100) / 100);
        if (r.dmg >= P.hp) score += 60;
      }
      score *= 0.8 + Math.random() * 0.4;
      if (score > bestScore) { bestScore = score; best = { side, type: "move", idx: i, target: t }; }
    }
    return best;
  }
  // ---------- one turn ----------
  async turn() {
    const B = this.B, acts = [], slots = this.mySlots();
    for (let k = 0; k < slots.length; k++) {
      const a = await this.chooseFor(slots[k], acts.filter((x) => x.switched !== undefined).map((x) => x.switched));
      if (a === "back") { if (k > 0 && acts[k - 1].type === "move") { k -= 2; acts.pop(); } else k--; continue; }
      acts.push(Object.assign({ side: slots[k] }, a));
    }
    for (const s of this.foeSlots()) acts.push(this.foeAction(s));
    const ev = this.runDouble(acts);
    await this.play(ev);
    return this.afterTurn();
  }
  runDouble(acts) {
    const B = this.B, ev = [];
    B.turn++; B.slots = ["p", "f", "p2", "f2"].filter((s) => this.slotMon(s));
    for (const s of B.slots) B.vol[s].protect = false;
    const pri = (a) => (a.type === "move" ? (a.idx === "struggle" ? 0 : MR.MOVES[this.slotMon(a.side).moves[a.idx].id].pri) : 6);
    acts.forEach((a) => { a.r = Math.random(); a.p = pri(a); a.s = this.alive(a.side) ? MR.Battle.effSpeed(B, a.side) : 0; });
    acts.sort((a, b) => b.p - a.p || b.s - a.s || a.r - b.r);
    B._acted = new Set(); B._first = acts.length ? acts[0].side : "p";
    for (const a of acts) {
      const m = this.slotMon(a.side);
      if (a.type === "move" && m && m.hp > 0) {
        let t = a.target, opp = (a.side[0] === "p" ? ["f", "f2"] : ["p", "p2"]).filter((s) => { const x = this.slotMon(s); return x && x.hp > 0; });
        if (!opp.includes(t)) t = opp[0] || a.target || (a.side[0] === "p" ? "f" : "p");
        if (!this.slotMon(t)) t = a.side[0] === "p" ? "f" : "p";
        B._tgt = { [a.side]: t };
        const from = ev.length;
        MR.Battle.useMove(B, a.side, a.idx, ev);
        for (let j = from; j < ev.length; j++) if (ev[j].t === "use") ev[j].target = t;
      }
      B._acted.add(a.side);
      if (!this.anyLeft("f") || !this.anyLeft("p")) break;
    }
    B._tgt = null; B._acted = null;
    for (const s of B.slots) B.vol[s].flinch = false;
    MR.Battle.endOfTurn(B, ev);
    return ev;
  }
  anyLeft(team) { return (team === "f" ? ["f", "f2"] : ["p", "p2"]).some((s) => { const m = this.slotMon(s); return m && m.hp > 0; }); }
  async animMove(side, mv, o = {}) {
    if (!mv || o.noTarget) return;
    await new MR.MoveFx(this, side, mv, o).play();
  }
  async play(ev) {
    // the move animation needs to know which of the two foes it aims at
    const orig = this.animMove.bind(this); let k = 0;
    const uses = ev.filter((e) => e.t === "use");
    this.animMove = (side, mv, o = {}) => orig(side, mv, Object.assign({}, o, { target: (uses[k++] || {}).target }));
    try { await super.play(ev); } finally { this.animMove = orig; }
  }
  // ---------- after a turn ----------
  async afterTurn() {
    const B = this.B;
    for (const s of ["f", "f2"]) {
      const m = this.slotMon(s); if (!m || m.hp > 0) continue;
      if (!m._expGiven) { m._expGiven = true; await this.giveExp(m); }
      const team = this.teamOf(s), next = team.findIndex((x) => x.hp > 0 && x !== this.slotMon(s === "f" ? "f2" : "f"));
      if (next >= 0) {
        await this.say(`${this.trainerOf(s).name} sent out ${MR.monName(team[next])}!`, 600);
        this.spr[s].setY(this.POS[s].y); await this.sendOut(s, next);
      }
    }
    if (!this.anyLeft("f")) return "win";
    for (const s of ["p", "p2"]) {
      const m = this.slotMon(s); if (!m || m.hp > 0) continue;
      if (this.spr[s].visible) { this.spr[s].setVisible(false); this.info[s].c.setVisible(false); }
      const otherIdx = s === "p" ? B.meIdx2 : B.meIdx, bench = MR.G.party.some((x, i) => x.hp > 0 && i !== otherIdx);
      if (!bench) continue;
      let i;
      while (true) {
        this.tb.hide(); i = await MR.Screens.team(MR.ui, { mode: "force", prompt: "Choose the next mushroom.", active: s === "p" ? B.meIdx : B.meIdx2, out: [otherIdx] }); this.tb.show();
        if (i !== otherIdx) break;
        await this.say(`${MR.monName(MR.G.party[i])} is already out!`, 0);
      }
      MR.Battle.switchIn(B, s, i); this.spr[s].setY(this.POS[s].y);
      await this.say(`Go! ${MR.monName(this.slotMon(s))}!`, 400); await this.sendOut(s);
    }
    if (!MR.G.party.some((m) => m.hp > 0)) { await this.say(`${MR.G.name} has no more mushrooms that can battle!`, 0); return "lose"; }
    return null;
  }
  async giveExp(foe) {
    if (this.opts.noExp) return;
    const B = this.B, gain = MR.Battle.xpGain(B, foe), share = MR.expShareOn();
    const who = share ? MR.G.party.map((m, i) => i).filter((i) => MR.G.party[i].hp > 0) : [...B.participants].filter((i) => MR.G.party[i] && MR.G.party[i].hp > 0);
    if (!who.length) return;
    const each = share ? gain : Math.max(1, Math.floor(gain / who.length));
    for (const i of who) {
      const m = MR.G.party[i]; if (m.lvl >= MR.maxLevel(m)) continue;
      await this.say(`${MR.monName(m)} gained ${each} Exp. Points!`, 700);
      let left = each;
      while (left > 0) {
        const need = MR.xpForLevel(m.lvl + 1) - m.xp, step = Math.min(left, need);
        m.xp += step; left -= step;
        if (m.xp >= MR.xpForLevel(m.lvl + 1)) await this.levelUp(m, i);
        if (m.lvl >= MR.maxLevel(m)) break;
      }
    }
  }
  async levelUp(m, idx) {
    await super.levelUp(m, idx);
    for (const s of ["p", "p2"]) if (this.slotMon(s) === m && this.alive(s)) { this.disp[s] = m.hp; this.refreshInfo(s); }
  }
  async evolve(m) {
    Object.values(this.info).forEach((I) => I.c.setVisible(false)); Object.values(this.spr).forEach((s) => s.setVisible(false));
    return super.evolve(m);
  }
  async finish(result) {
    const o = this.opts;
    if (result === "win") {
      MR.Audio.play("victory");
      const [t1, t2] = this.trainerImgs || [];
      if (t1 && !t2) { t1.setX(620); await MR.tween(this, { targets: t1, x: (this.POS.f.x + this.POS.f2.x) / 2, duration: 500 }); }
      else if (t1) { t1.setX(600); t2.setX(640); await Promise.all([MR.tween(this, { targets: t1, x: this.POS.f.x - 10, duration: 500 }), MR.tween(this, { targets: t2, x: this.POS.f2.x + 6, duration: 560 })]); }
      await this.say(o.solo ? `You defeated ${o.trainer.cls} ${o.trainer.name}!` : `You defeated ${o.trainer.cls} ${o.trainer.name} and ${o.trainer2.name}!`, 0);
      for (const l of o.trainer.after || []) await this.say(`${o.trainer.name.toUpperCase()}: ${l}`, 0);
      if (!o.solo) for (const l of o.trainer2.after || []) await this.say(`${o.trainer2.name.toUpperCase()}: ${l}`, 0);
      if (!o.noMoney) { MR.G.money += o.trainer.money || 0; await this.say(`${MR.G.name} got $${o.trainer.money || 0} for winning!`, 0); }
    }
    if (result === "lose" && o.noBlackout) result = "lost-ok";
    if (result !== "lose") await this.evolutions();
    await MR.fade(1, 300);
    MR.G.party.forEach((m) => { if (m.status === "FRZ") m.status = null; });
    [...new Set([...this.B.foeTeam, ...this.B.foeTeam2])].forEach((m) => delete m._expGiven);
    const done = this.done; this.scene.stop(); this.scene.wake("World");
    await MR.fade(0, 300);
    done(result);
  }
};
