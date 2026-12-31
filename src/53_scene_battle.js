// Battle scene: plays the event list from MR.Battle with DS-style presentation.
MR.BattleScene = class extends Phaser.Scene {
  constructor(key) { super(key || "Battle"); }
  init(data) { this.opts = data.opts; this.done = data.done; }
  create() {
    const o = this.opts;
    this.B = o.B || MR.Battle.create({ kind: o.kind, foeTeam: o.foeTeam, trainer: o.trainer, party: MR.G.party });   // link battles bring their own (22_link.js)
    this.FOE = { x: 352, y: 134 }; this.ME = { x: 124, y: 212 };   // your mushroom stands just above the text box, so it is never hidden behind it
    this.OY = MR.H - MR.BH; this.cameras.main.setScroll(0, -this.OY);   // tall screens: the stage sits at the bottom, extra sky above
    if (o.bgArt && this.textures.exists(o.bgArt)) this.drawArtBackground(o.bgArt); else this.drawBackground(o.bg);
    if (!this.textures.exists("px")) { const g = this.make.graphics({ add: false }); g.fillStyle(0xffffff).fillRect(0, 0, 4, 4); g.generateTexture("px", 4, 4); g.clear().fillStyle(0xffffff).fillCircle(6, 6, 6); g.generateTexture("orb", 12, 12); g.destroy(); }
    this.foeSpr = this.add.image(this.FOE.x, this.FOE.y, "__DEFAULT").setOrigin(0.5, 1).setVisible(false).setDepth(20);
    this.meSpr = this.add.image(this.ME.x, this.ME.y, "__DEFAULT").setOrigin(0.5, 1).setVisible(false).setDepth(30).setScale(1);
    this.weatherFx = []; this.weatherTint = this.add.rectangle(0, -this.OY, MR.W, MR.H, 0x000000, 0).setOrigin(0).setDepth(60);
    this.fast = !!(MR.G && MR.G.opts && MR.G.opts.fastAnim);
    this.sway = {
      p: this.tweens.add({ targets: this.meSpr, angle: { from: -1.2, to: 1.2 }, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.inOut" }),
      f: this.tweens.add({ targets: this.foeSpr, angle: { from: 1.4, to: -1.4 }, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.inOut" }),
    };
    this.info = { f: this.makeInfo("f"), p: this.makeInfo("p") };
    this.disp = { p: 0, f: 0 };
    this.tb = new MR.UI.TextBox(this, { y: MR.H - 56, h: 52, depth: 500, noFace: true });
    this.leveled = new Set();
    this.events.once("shutdown", () => { this.tb.destroy(); });
    this.flow().catch((e) => { console.error(e); this.finish("run"); });
  }
  // ---------- scenery ----------
  // Painted backdrop: a 480x480 square anchored to the bottom of the 480x270 stage, so phones (taller screens) see more sky.
  // The art leaves open ground where the mushrooms stand; soft shadow pads are drawn on top.
  drawArtBackground(key) {
    // The paintings put their dirt pads a little higher than the stage's (foe pad ~63% down, player ~87%), so the image sits
    // 40 px low: the foe pad lands under the foe's feet and the top still covers the phone's extra sky.
    this.add.image(0, MR.BH + 40, key).setOrigin(0, 1).setDepth(0);
    this.add.graphics().setDepth(1).fillStyle(0x000000, 0.2).fillEllipse(this.FOE.x, this.FOE.y - 1, 110, 20);
    this.groundShadow(this.ME);   // your mushroom shows its whole base now, so it gets the same soft pad as the foe
    const indoor = MR.BATTLE_BG_INDOOR.includes(key.slice(7));
    if (MR.isNight() && !indoor) this.add.rectangle(0, -this.OY, MR.W, MR.H, 0x1a2a6c, 0.3).setOrigin(0).setDepth(55);
  }
  groundShadow(pos) { this.add.graphics().setDepth(1).fillStyle(0x000000, 0.2).fillEllipse(pos.x, pos.y - MR.ArtMush.backGround, 120, 20); }
  drawBackground(kind) {
    const g = this.add.graphics().setDepth(0), night = MR.isNight() && kind !== "indoor";
    const sky = kind === "forest" ? [0x2f5a3a, 0x6a9a5a] : kind === "indoor" ? [0xd8c8a0, 0xe8dcc0] : night ? [0x1a2450, 0x46508a] : [0x8fd0f0, 0xd8f0f8];
    for (let y = -this.OY; y < 150; y += 2) { const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(sky[0]), Phaser.Display.Color.ValueToColor(sky[1]), 150 + this.OY, y + this.OY); g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(0, y, MR.W, 2); }
    if (kind === "indoor") { g.fillStyle(0xb08a5a, 1).fillRect(0, 110, MR.W, 160); for (let x = 0; x < MR.W; x += 32) g.fillStyle(0xa07a4a, 1).fillRect(x, 110, 1, 160); }
    else {
      const tree = kind === "forest" ? 0x1f4a2a : night ? 0x1a3a2a : 0x4f9a5a;
      for (let i = 0; i < 20; i++) { const x = i * 26 - 6, h = 30 + ((i * 53) % 34); g.fillStyle(tree, 1).fillEllipse(x, 112 - h / 2, 34, h + 20); }
      g.fillStyle(kind === "forest" ? 0x3f6a34 : night ? 0x2f5a3a : 0x86cf62, 1).fillRect(0, 108, MR.W, 162);
      for (let i = 0; i < 70; i++) g.fillStyle(kind === "forest" ? 0x355f2c : 0x6fb850, 1).fillRect((i * 97) % MR.W, 112 + ((i * 37) % 100), 3, 2);
    }
    const plat = kind === "forest" ? 0x5a8a3a : kind === "indoor" ? 0xc8a070 : 0x9fd878;
    g.fillStyle(Phaser.Display.Color.ValueToColor(plat).darken(25).color, 1).fillEllipse(this.FOE.x, this.FOE.y - 2, 150, 34); g.fillStyle(plat, 1).fillEllipse(this.FOE.x, this.FOE.y - 4, 144, 28);
    g.fillStyle(Phaser.Display.Color.ValueToColor(plat).darken(25).color, 1).fillEllipse(this.ME.x, this.ME.y - 12, 200, 40); g.fillStyle(plat, 1).fillEllipse(this.ME.x, this.ME.y - 14, 194, 34);
    if (night) this.add.rectangle(0, -this.OY, MR.W, MR.H, 0x1a2a6c, 0.25).setOrigin(0).setDepth(55);
  }
  makeInfo(side) {
    const P = side === "p", x = P ? 282 : 8, y = P ? 140 : 10, w = 190, h = P ? 60 : 42;
    const c = this.add.container(0, 0).setDepth(400).setVisible(false), g = this.add.graphics(); c.add(g);
    MR.UI.windowG(this, x, y, w, h, "default", g);
    const name = MR.UI.text(this, x + 10, y + 6, ""), nameS = MR.UI.text(this, x + 10, y + 8, "", { font: "small" }), lv = MR.UI.text(this, x + w - 10, y + 9, "", { font: "small", align: "right" });
    const st = MR.UI.text(this, x + 10, y + 25, "", { font: "small", color: 0xc03030 }), hpTxt = MR.UI.text(this, x + w - 10, y + 32, "", { align: "right" });
    const bar = this.add.graphics(), hpTag = MR.UI.text(this, x + 31, y + 25, "HP", { font: "small", color: 0xf0c030, shadow: null }); c.add([name, nameS, lv, st, hpTxt, bar]); c.add(hpTag);
    return { c, x, y, w, h, name, nameS, lv, st, hpTxt, bar, side };
  }
  refreshInfo(side) {
    const I = this.info[side], m = MR.Battle.mon(this.B, side), P = side === "p";
    const nm = MR.monName(m), small = MR.UI.measure(nm) > I.w - 26 - MR.UI.measure("Lv" + m.lvl, "small");   // long names drop to the small font so they clear "Lv"
    I.name.setText(small ? "" : nm); I.nameS.setText(small ? nm : ""); I.lv.setText("Lv" + m.lvl); I.st.setText(m.status ? MR.STATUS[m.status].name : "");
    I.bar.clear(); MR.UI.hpBar(I.bar, I.x + 46, I.y + 26, 132, Math.max(0, this.disp[side]) / m.stats.hp);
    I.bar.fillStyle(0x303030, 1).fillRect(I.x + 28, I.y + 24, 18, 10); // "HP" tag
    if (P) {
      I.hpTxt.setText(`${Math.round(this.disp.p)}/${m.stats.hp}`).setY(I.y + 34);
      const a = MR.xpForLevel(m.lvl), b = MR.xpForLevel(m.lvl + 1), f = MR.clamp((m.xp - a) / (b - a), 0, 1);
      I.bar.fillStyle(0x404048, 1).fillRect(I.x + 10, I.y + 52, 172, 4); I.bar.fillStyle(0x40a8f0, 1).fillRect(I.x + 11, I.y + 53, Math.round(170 * (this.xpDisp ?? f)), 2);
    } else I.hpTxt.setText("");
  }
  async animHp(side, to) {
    const m = MR.Battle.mon(this.B, side), from = this.disp[side], steps = Math.max(8, Math.min(40, Math.abs(to - from)));
    for (let i = 1; i <= steps; i++) { this.disp[side] = from + ((to - from) * i) / steps; this.refreshInfo(side); await MR.Wait.frame(); }
    this.disp[side] = to; this.refreshInfo(side);
  }
  say(s, auto = 1100) { return this.tb.say(s, { auto }); }
  ask(s) { return (async () => { await this.tb.say(s, { keep: true }); const r = await MR.UI.yesNo(this, { y: MR.H - 56 - 52, depth: 600, panel: { kind: "list", prompt: s } }); return r; })(); }
  // ---------- sending out ----------
  async sendOut(side, idx) {
    if (idx !== undefined) MR.Battle.switchIn(this.B, side, idx);
    const m = MR.Battle.mon(this.B, side), spr = side === "p" ? this.meSpr : this.foeSpr;
    spr.setTexture(MR.Tex.species(this, m, side === "p" ? "back" : "front")).setVisible(true).setAlpha(1).clearTint();
    const base = MR.battleScale(m), pos = side === "p" ? this.ME : this.FOE; spr.setPosition(pos.x, pos.y);
    if (side === "f") MR.seen(m.sp);
    spr.setScale(0.1); spr.setTintFill(0xffffff); MR.Audio.sfx("throw");
    await MR.tween(this, { targets: spr, scale: base, duration: 260, ease: "Back.out" }); spr.clearTint();
    this.disp[side] = m.hp; this.refreshInfo(side); this.info[side].c.setVisible(true);
    this.B.vol[side] = this.B.vol[side] || MR.Battle.newVol();
    this.setWeatherFx();
  }
  async recall(side) {
    const spr = side === "p" ? this.meSpr : this.foeSpr; spr.setTintFill(0xffffff);
    await MR.tween(this, { targets: spr, scale: 0.05, duration: 220 }); spr.setVisible(false).clearTint(); this.info[side].c.setVisible(false);
  }
  // ---------- main flow ----------
  async flow() {
    const B = this.B, o = this.opts, foe = B.foeTeam[0];
    const trainerImg = o.kind === "trainer" ? this.add.image(560, this.FOE.y, MR.Tex.ensure(this, "trainers/" + (o.trainer.sprite || "camper"))).setOrigin(0.5, 1).setDepth(25) : null;
    const bk = MR.Tex.ensure(this, "trainers/player_back"), back = this.add.image(-80, this.ME.y + 2, bk).setOrigin(0.5, 1).setDepth(28).setScale(MR.ASSETS[bk] ? 1 : 1.2);
    if (o.kind === "wild") { this.foeSpr.setTexture(MR.Tex.species(this, foe, "front")).setVisible(true).setPosition(560, this.FOE.y).setScale(MR.battleScale(foe)).setTint(0x202020); MR.seen(foe.sp); }
    await MR.fade(0, 200);
    await Promise.all([MR.tween(this, { targets: o.kind === "wild" ? this.foeSpr : trainerImg, x: this.FOE.x, duration: 700, ease: "Quad.out" }), MR.tween(this, { targets: back, x: this.ME.x, duration: 700, ease: "Quad.out" })]);
    if (o.kind === "wild") { this.foeSpr.clearTint(); this.disp.f = foe.hp; this.refreshInfo("f"); this.info.f.c.setVisible(true); await this.say(`A wild ${MR.monName(foe)} appeared!`, 0); }
    else {
      await this.say(`${o.trainer.cls} ${o.trainer.name} would like to battle!`, 0);
      await MR.tween(this, { targets: trainerImg, x: 600, duration: 400 });
      await this.say(`${o.trainer.cls} ${o.trainer.name} sent out ${MR.monName(foe)}!`, 500);
      await this.sendOut("f");
      this.foeRow = MR.PartyRow.attach(this, B.foeTeam, 20, 62, "f"); this.foeRow.show();
    }
    await this.say(`Go! ${MR.monName(MR.Battle.mon(B, "p"))}!`, 400);
    await MR.tween(this, { targets: back, x: -90, duration: 350 }); back.destroy();
    await this.sendOut("p");
    let result = null;
    while (!result) result = await this.turn();
    if (result === "kocatch") { await this.koCatch(); result = "caught"; }   // E.F. Radiotroph: beaten to 0 HP, then it joins you
    await this.finish(result, trainerImg);
  }
  async turn() {
    const B = this.B; let pAct = null;
    while (!pAct) {
      const me = MR.Battle.mon(B, "p");
      this.tb.set(`What will ${MR.monName(me)} do?`); this.tb.l1.setText(`What will`); this.tb.l2.setText(`${MR.monName(me)} do?`);
      const cmd = await MR.UI.menu(this, { items: ["FIGHT", "BAG", "TEAM", "RUN"], cols: 2, x: MR.W - 200, y: MR.H - 56, w: 196, h: 52, depth: 600, cancel: false, start: this.lastCmd || 0,
        panel: { kind: "cmd", prompt: `What will ${MR.monName(me)} do?`, mon: me } });
      this.lastCmd = cmd;
      if (cmd === 0) {
        if (!me.moves.some((s) => s.pp > 0)) { await this.say(`${MR.monName(me)} has no moves left!`); pAct = { type: "move", idx: "struggle" }; break; }
        const mi = await this.moveMenu(me); if (mi < 0) continue;
        if (me.moves[mi].pp <= 0) { await this.say("There's no PP left for this move!", 0); continue; }
        pAct = { type: "move", idx: mi };
      } else if (cmd === 1) {
        if (this.opts.noBag) { await this.say(this.opts.noBag, 0); continue; }   // the Battle Tower: no items
        this.tb.hide(); const r = await MR.Screens.bag(MR.ui, { battle: true }); this.tb.show();
        if (r === -1 || !r) continue;
        const it = MR.ITEMS[r.item];
        if (it.kind === "catch") {
          if (B.kind === "trainer") { await this.say("You can't catch another forager's mushroom!", 0); continue; }
          if (this.opts.noCatch) { await this.say(this.opts.noCatch, 0); continue; }
          if (MR.G.party.length >= 6 && MR.pcFree() <= 0) { await this.say("Your storage is full!", 0); continue; }
          MR.addItem(r.item, -1);
          if (await this.throwCatch(r.item)) return "caught";
        } else {
          MR.addItem(r.item, -1); MR.Audio.sfx("heal");
          if (r.target === B.meIdx) { await this.animHp("p", me.hp); this.refreshInfo("p"); }
          await this.say(`${MR.G.name} used the ${it.name}.`, 700); await this.say(r.msg, 900);
        }
        pAct = { type: "none" };
      } else if (cmd === 2) {
        this.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "switch", active: B.meIdx }); this.tb.show();
        if (i < 0) continue;
        await this.say(`Come back, ${MR.monName(me)}!`, 500); await this.recall("p");
        MR.Battle.switchIn(B, "p", i); await this.say(`Go! ${MR.monName(MR.Battle.mon(B, "p"))}!`, 400); await this.sendOut("p");
        pAct = { type: "none" };
      } else {
        if (B.kind === "trainer") { await this.say("No! There's no running from a forager battle!", 0); continue; }
        if (this.opts.noRun) { await this.say("You can't run! The Professor needs your help!", 0); continue; }
        if (MR.Battle.tryRun(B)) { MR.Audio.sfx("door"); await this.say("Got away safely!", 700); return "run"; }
        await this.say("Can't escape!", 700); pAct = { type: "none" };
      }
    }
    const ev = MR.Battle.runTurn(B, pAct, MR.Battle.chooseFoeMove(B));
    await this.play(ev);
    return this.afterTurn();
  }
  async moveMenu(me) {
    const items = me.moves.map((s) => MR.MOVES[s.id].name);
    while (items.length < 4) items.push({ label: "-", disabled: true });
    // info box: PP / type / effectiveness against the current foe (super effective, normal, not very) so players learn the type chart as they go
    const info = this.add.container(0, 0).setDepth(610), g = MR.UI.windowG(this, MR.W - 140, MR.BH - 74, 136, 70); info.add(g);
    const pp = MR.UI.text(this, MR.W - 128, MR.BH - 66, ""), ty = MR.UI.text(this, MR.W - 128, MR.BH - 48, ""), ef = MR.UI.text(this, MR.W - 128, MR.BH - 30, ""); info.add([pp, ty, ef]);
    const show = (i) => { const s = me.moves[i]; if (!s) return; const mv = MR.MOVES[s.id]; pp.setText(`PP ${s.pp}/${mv.pp}`).setColor(s.pp === 0 ? 0xd04040 : s.pp <= mv.pp / 4 ? 0xd08020 : MR.UI.COL.text);
      ty.setText(mv.type ? MR.TYPES[mv.type].name : "Normal");
      const [t, col] = this.moveHint(mv); ef.setText(t).setColor(col); };
    const i = await MR.UI.menu(this, { items, cols: 2, x: 4, y: MR.H - 56, w: MR.W - 148, h: 52, depth: 600, onMove: show, start: this.lastMove || 0,
      panel: this.movePanel(me), extra: [info] });
    info.destroy(); if (i >= 0) this.lastMove = i; return i;
  }
  // how well a move would land on the foe: [text, colour] for the move info box and the portrait touch panel
  moveHint(mv) {
    if (mv.cat === "X") return ["Status", 0x707070];
    if (mv.eff.toOne) return ["Sets foe to 1 HP", 0x707070];
    if (mv.eff.ohko) return ["One-hit KO", 0xd04040];
    const e = mv.type ? MR.typeEff(mv.type, MR.monTypes(MR.Battle.mon(this.B, "f"))) : 1;
    return e === 0 ? ["No effect", 0x808080] : e > 1 ? ["Super effective", 0x2a8a2a] : e < 1 ? ["Not very eff.", 0xc03030] : ["Normal damage", MR.UI.COL.text];
  }
  // the four moves as the touch panel shows them (big buttons in each move's type colour)
  movePanel(me) {
    const hex = (c) => "#" + c.toString(16).padStart(6, "0");
    return { kind: "moves", prompt: `What will ${MR.monName(me)} do?`, moves: me.moves.map((s) => { const mv = MR.MOVES[s.id], T = mv.type && MR.TYPES[mv.type], [hint, hc] = this.moveHint(mv);
      return { name: mv.name, type: T ? T.name : "Normal", color: T ? T.color : "#9a9a9a", pp: s.pp, max: mv.pp, hint, hintColor: hex(hc) }; }) };
  }
  // ---------- event playback ----------
  sprOf(side) { return side === "p" ? this.meSpr : this.foeSpr; }
  async play(ev) {
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (e.t === "msg") await this.say(e.s, this.fast ? 550 : 900);
      else if (e.t === "use") {
        // look ahead to this move's outcome so the animation can show a dodge, a block, or nothing at all
        const o = { miss: false, protect: false, noTarget: false };
        for (let j = i + 1; j < ev.length && ev[j].t !== "use"; j++) {
          const n = ev[j];
          if (n.t === "miss") o.miss = true;
          else if (n.t === "msg" && /protected itself/.test(n.s)) o.protect = true;
          else if (n.t === "msg" && /no target/.test(n.s)) o.noTarget = true;
        }
        await this.animMove(e.side, MR.MOVES[e.move], o);
      }
      else if (e.t === "dmg") {
        MR.Audio.sfx(e.eff > 1 ? "superhit" : e.eff < 1 ? "weakhit" : "hit");
        const s = this.sprOf(e.side), fl = this.fast ? 1 : 3; for (let i = 0; i < fl; i++) { s.setTintFill(0xffffff); await MR.Wait.ms(60); s.clearTint(); await MR.Wait.ms(50); }
        if (e.eff > 1 || e.crit) this.cameras.main.shake(160, 0.008);
        await this.animHp(e.side, e.hp);
      }
      else if (e.t === "heal") { MR.Audio.sfx("heal"); await this.animHp(e.side, e.hp); }
      else if (e.t === "status") this.refreshInfo(e.side);
      else if (e.t === "stat") await this.animStat(e.side, e.up);
      else if (e.t === "faint") { MR.Audio.sfx("faint"); const s = this.sprOf(e.side); await MR.tween(this, { targets: s, y: s.y + 60, alpha: 0, duration: 420, ease: "Quad.in" }); s.setVisible(false); this.info[e.side].c.setVisible(false); }
      else if (e.t === "weather") this.setWeatherFx();
    }
  }
  // Every move has its own animation in src/47_move_fx.js.
  async animMove(side, mv, o = {}) {
    if (!mv || o.noTarget) return;
    await new MR.MoveFx(this, side, mv, o).play();
  }
  burst(x, y, col, n, up = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, r = 22 + Math.random() * 20, p = this.add.image(x, y, "px").setTint(col).setDepth(70).setScale(1 + Math.random());
      this.tweens.add({ targets: p, x: x + Math.cos(a) * r, y: y + (up ? -20 - Math.random() * 30 : Math.sin(a) * r), alpha: 0, duration: 420 + Math.random() * 200, onComplete: () => p.destroy() });
    }
  }
  async animStat(side, up) {
    MR.Audio.sfx(up ? "statup" : "statdown"); const s = this.sprOf(side), col = up ? 0xff9a40 : 0x4080ff;
    for (let i = 0; i < 10; i++) { const p = this.add.image(s.x - 30 + Math.random() * 60, s.y - (up ? 10 : s.displayHeight), "px").setTint(col).setDepth(70).setScale(1, 3);
      this.tweens.add({ targets: p, y: p.y + (up ? -s.displayHeight : s.displayHeight * 0.8), alpha: 0, duration: 500, delay: i * 30, onComplete: () => p.destroy() }); }
    await MR.Wait.ms(450);
  }
  setWeatherFx() {
    this.weatherFx.forEach((f) => f.destroy()); this.weatherFx = []; if (this.weatherTimer) this.weatherTimer.remove();
    const w = this.B.weather && this.B.weather.w; this.weatherTint.fillAlpha = 0;
    if (!w) return;
    if (w === "DRY") { this.weatherTint.fillColor = 0xffa040; this.weatherTint.fillAlpha = 0.14; return; }
    if (w === "RAIN") { this.weatherTint.fillColor = 0x203060; this.weatherTint.fillAlpha = 0.14; }
    if (w === "FROST") { this.weatherTint.fillColor = 0xc8e8ff; this.weatherTint.fillAlpha = 0.16; }
    for (let i = 0; i < 40; i++) { const f = this.add.image(Math.random() * MR.W, Math.random() * MR.BH, "px").setDepth(61).setTint(w === "RAIN" ? 0x9fc8ff : 0xffffff).setScale(w === "RAIN" ? 0.25 : 0.5, w === "RAIN" ? 2 : 0.5); f.v = w === "RAIN" ? 5 + Math.random() * 3 : 0.6 + Math.random() * 0.6; this.weatherFx.push(f); }
    this.weatherTimer = this.time.addEvent({ delay: 16, loop: true, callback: () => { for (const f of this.weatherFx) { f.y += f.v; f.x -= f.v * 0.3; if (f.y > MR.BH) { f.y = -4 - this.OY; f.x = Math.random() * (MR.W + 60); } } } });
  }
  // ---------- after a turn: faints, exp, next mushrooms ----------
  async afterTurn() {
    const B = this.B, foe = MR.Battle.mon(B, "f"), me = MR.Battle.mon(B, "p");
    if (foe.hp <= 0) {
      await this.giveExp(foe);
      if (this.opts.koCatch) return "kocatch";
      const next = B.foeTeam.findIndex((m) => m.hp > 0);
      if (next >= 0) {
        await this.say(`${this.opts.trainer.cls} ${this.opts.trainer.name} sent out ${MR.monName(B.foeTeam[next])}!`, 600);
        this.foeSpr.setY(this.FOE.y); await this.sendOut("f", next);
      } else return "win";
    }
    if (MR.Battle.mon(B, "p").hp <= 0) {
      if (MR.G.party.some((m) => m.hp > 0)) {
        this.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "force", prompt: "Choose the next mushroom.", active: B.meIdx }); this.tb.show();
        MR.Battle.switchIn(B, "p", i); this.meSpr.setY(this.ME.y);
        await this.say(`Go! ${MR.monName(MR.Battle.mon(B, "p"))}!`, 400); await this.sendOut("p");
      } else {
        await this.say(`${MR.G.name} has no more mushrooms that can battle!`, 0);
        return "lose";
      }
    }
    return null;
  }
  async giveExp(foe) {
    if (this.opts.noExp) return;   // the Battle Tower's copies at Lv. 100 (59h_tower.js)
    const B = this.B, gain = MR.Battle.xpGain(B, foe), share = MR.expShareOn();
    // Exp. Share on: every healthy party member gets the FULL amount (not split). Off: split among the mushrooms that fought.
    const who = share ? MR.G.party.map((m, i) => i).filter((i) => MR.G.party[i].hp > 0) : [...B.participants].filter((i) => MR.G.party[i] && MR.G.party[i].hp > 0);
    if (!who.length) return;
    const each = share ? gain : Math.max(1, Math.floor(gain / who.length));
    for (const i of who) {
      const m = MR.G.party[i]; if (m.lvl >= MR.maxLevel(m)) continue;
      await this.say(`${MR.monName(m)} gained ${each} Exp. Points!`, 700);
      let left = each;
      while (left > 0) {
        const need = MR.xpForLevel(m.lvl + 1) - m.xp, step = Math.min(left, need);
        const a = MR.xpForLevel(m.lvl), b = MR.xpForLevel(m.lvl + 1), f0 = (m.xp - a) / (b - a);
        m.xp += step; left -= step;
        if (i === B.meIdx) { const f1 = (m.xp - a) / (b - a); for (let k = 1; k <= 20; k++) { this.xpDisp = f0 + ((f1 - f0) * k) / 20; this.refreshInfo("p"); await MR.Wait.frame(); } this.xpDisp = undefined; }
        if (m.xp >= MR.xpForLevel(m.lvl + 1)) await this.levelUp(m, i);
        if (m.lvl >= MR.maxLevel(m)) break;
      }
    }
  }
  async levelUp(m, idx) {
    const old = Object.assign({}, m.stats); m.lvl++; MR.refreshStats(m); this.leveled.add(m.uid);
    MR.Audio.sfx("levelup");
    if (idx === this.B.meIdx) { this.disp.p = m.hp; this.refreshInfo("p"); }
    await this.say(`${MR.monName(m)} grew to Lv. ${m.lvl}!`, 0);
    const c = this.add.container(0, 0).setDepth(650); c.add(MR.UI.windowG(this, MR.W - 170, 8, 166, 128));
    MR.STAT_KEYS.forEach((k, j) => { c.add(MR.UI.text(this, MR.W - 160, 16 + j * 19, MR.STAT_NAMES[k])); c.add(MR.UI.text(this, MR.W - 14, 16 + j * 19, `+${m.stats[k] - old[k]}`, { align: "right", color: 0x2f8f3a })); });
    await MR.Wait.until(() => MR.Input.pressed.a || MR.Input.pressed.b || MR.UI.tapped); MR.UI.tapped = false; MR.Input.clear(); c.destroy();
    for (const id of MR.movesAtLevel(m, m.lvl)) await this.learnMove(m, id);
  }
  async learnMove(m, id) {
    const mv = MR.MOVES[id], nm = MR.monName(m);
    if (m.moves.some((s) => s.id === id)) return;
    MR.markOffered(m, id);
    if (m.moves.length < 4) { m.moves.push({ id, pp: mv.pp }); MR.Audio.sfx("levelup"); return this.say(`${nm} learned ${mv.name}!`, 0); }
    await this.say(`${nm} wants to learn ${mv.name}.`, 0); await this.say(`But ${nm} can't learn more than four moves.`, 0);
    if (await this.ask(`Forget an older move to make room for ${mv.name}?`)) {
      this.tb.set("Which move should be forgotten?");
      const i = await MR.UI.menu(this, { items: m.moves.map((s) => ({ label: MR.MOVES[s.id].name, right: MR.MOVES[s.id].type ? MR.TYPES[MR.MOVES[s.id].type].name : "" })), x: MR.W - 230, y: 60, w: 226, depth: 650,
        panel: { kind: "list", prompt: `Which move should ${nm} forget for ${mv.name}?` } });
      if (i >= 0) { const old = MR.MOVES[m.moves[i].id].name; m.moves[i] = { id, pp: mv.pp }; await this.say(`1, 2, and... Poof! ${nm} forgot ${old}.`, 0); MR.Audio.sfx("levelup"); return this.say(`And... ${nm} learned ${mv.name}!`, 0); }
    }
    await this.say(`${nm} did not learn ${mv.name}.`, 0);
  }
  // ---------- catching ----------
  async throwCatch(itemId) {
    const B = this.B, foe = MR.Battle.mon(B, "f"), it = MR.ITEMS[itemId];
    await this.say(`${MR.G.name} threw a ${it.name}!`, 400);
    const ball = this.add.image(60, 200, MR.Tex.ensure(this, "items/" + itemId)).setDepth(80).setScale(2);
    MR.Audio.sfx("throw");
    const tx = this.FOE.x, ty = this.FOE.y - 60;
    this.tweens.add({ targets: ball, angle: 720, duration: 520 });
    await MR.tween(this, { targets: ball, x: tx, duration: 520, onUpdate: (tw) => { const k = tw.progress; ball.y = 200 + (ty - 200) * k - Math.sin(k * Math.PI) * 90; } });
    this.foeSpr.setTintFill(0xffffff); await MR.tween(this, { targets: this.foeSpr, scale: 0.05, y: ty + 10, duration: 260 }); this.foeSpr.setVisible(false);
    await MR.tween(this, { targets: ball, y: this.FOE.y - 12, duration: 300, ease: "Bounce.out" });
    const r = MR.Battle.tryCatch(B, itemId);
    for (let i = 0; i < r.shakes; i++) { await MR.Wait.ms(350); MR.Audio.sfx("shake"); await MR.tween(this, { targets: ball, angle: 20, duration: 90, yoyo: true }); await MR.tween(this, { targets: ball, angle: -20, duration: 90, yoyo: true }); }
    await MR.Wait.ms(350);
    if (r.caught) {
      MR.Audio.sfx("catch"); ball.setTint(0x909090); this.burst(ball.x, ball.y - 6, 0xffe060, 12, -1);
      const isNew = MR.G.dex[foe.sp] !== 2; MR.caught(foe.sp);
      await this.say(`Gotcha! ${MR.monName(foe)} was caught!`, 0);
      if (isNew) { await this.say(`${MR.poss(MR.monName(foe))} field notes were added to the Mushdex.`, 0); if (MR.flag("got_dex")) { this.tb.hide(); await MR.Screens.dexEntry(MR.ui, MR.SP[foe.sp]); this.tb.show(); } }
      foe.status = foe.status === "FRZ" ? null : foe.status;
      MR.restoreOwnMoves(foe);   // it fought without its healing moves; now it's yours, it has them back
      const where = MR.addMon(foe);
      if (where === "box") await this.say(`${MR.monName(foe)} was sent to the Specimen Cabinet.`, 0);
      ball.destroy(); return true;
    }
    ball.destroy(); this.foeSpr.setVisible(true).setTintFill(0xffffff); await MR.tween(this, { targets: this.foeSpr, scale: MR.battleScale(foe), y: this.FOE.y, duration: 220 }); this.foeSpr.clearTint();
    await this.say(["Oh no! It broke free!", "Aww! It appeared to be caught!", "Aargh! Almost had it!", "Shoot! It was so close, too!"][r.shakes], 900);
    return false;
  }
  // E.F. Radiotroph's catch cutscene: worn out at 0 HP, it rises again glowing softly, and Dr. Bondar's Spore Jar always works
  async koCatch() {
    const foe = MR.Battle.mon(this.B, "f"), sc = MR.battleScale(foe), nm = MR.monName(foe), s = this.foeSpr;
    MR.Audio.play("victory");
    await this.say(`${nm} is worn out!`, 0);
    s.setPosition(this.FOE.x, this.FOE.y + 30).setScale(sc).setAlpha(0).setVisible(true).setTintFill(0xb89aff);
    await MR.tween(this, { targets: s, y: this.FOE.y, alpha: 0.9, duration: 900, ease: "Sine.out" });
    this.burst(this.FOE.x, this.FOE.y - 70, 0xb89aff, 18, -1); MR.Audio.sfx("heal"); s.clearTint().setAlpha(1);
    MR.healMon(foe);
    await this.say(`Its black colonies glow a soft purple. It has stopped fighting.`, 0);
    await this.say(`It drifts toward you, like it wants to come along.`, 0);
    await this.say(`${MR.G.name} opened Dr. Bondar's sterile Spore Jar...`, 0);
    await this.throwCatch("spore_jar");
  }
  // ---------- ending ----------
  async finish(result, trainerImg) {
    const o = this.opts;
    if (result === "win") {
      MR.Audio.play("victory");
      if (o.kind === "trainer") {
        if (trainerImg) { trainerImg.setX(560); await MR.tween(this, { targets: trainerImg, x: this.FOE.x, duration: 500 }); }
        await this.say(`You defeated ${o.trainer.cls} ${o.trainer.name}!`, 0);
        for (const l of o.trainer.after || []) await this.say(/^[A-Z][A-Z .'\-]*: /.test(l) ? l : `${o.trainer.name.toUpperCase()}: ${l}`, 0);   // lines that already name their speaker keep it once
        if (!o.noMoney) { MR.G.money += o.trainer.money || 0; await this.say(`${MR.G.name} got $${o.trainer.money || 0} for winning!`, 0); }
      }
    }
    if (result === "lose" && (o.noBlackout || (o.trainer && o.trainer.noBlackout))) result = "lost-ok";
    if (result !== "lose") await this.evolutions();
    await MR.fade(1, 300);
    this.B.party.forEach((m) => { if (m.status === "FRZ") m.status = null; });
    const done = this.done; this.scene.stop(); this.scene.wake("World");
    await MR.fade(0, 300);
    done(result);
  }
  async evolutions() {
    for (const m of MR.G.party) {
      const st = MR.SP[m.sp].stages[m.stage];
      if (!this.leveled.has(m.uid) || !st.evolve || m.lvl < st.evolve || m.hp <= 0) continue;
      await this.evolve(m);
    }
  }
  async evolve(m) {
    const before = MR.monName(m), sp = MR.SP[m.sp];
    this.info.f.c.setVisible(false); this.info.p.c.setVisible(false); this.foeSpr.setVisible(false); this.meSpr.setVisible(false);
    const bg = this.add.rectangle(0, -this.OY, MR.W, MR.H, 0x101820).setOrigin(0).setDepth(300);
    const a = this.add.image(MR.W / 2, 170, MR.Tex.species(this, m, "front")).setOrigin(0.5, 1).setDepth(301).setScale(1.4);
    const b = this.add.image(MR.W / 2, 170, MR.Tex.ensure(this, `species/${m.sp}_${m.stage + 1}_front`)).setOrigin(0.5, 1).setDepth(301).setScale(1.4).setVisible(false);
    MR.Audio.stop(true); await this.say(`What? ${before} is growing up!`, 0);
    this.evolving = true;   // the portrait touch panel offers STOP (the B button) while this is on
    MR.Audio.sfx("evolve"); a.setTintFill(0xffffff); b.setTintFill(0xffffff);
    let cancelled = false;
    for (let i = 0; i < 14 && !cancelled; i++) {
      const d = Math.max(60, 400 - i * 26); a.setVisible(i % 2 === 0); b.setVisible(i % 2 === 1);
      const end = performance.now() + d; while (performance.now() < end) { if (MR.Input.pressed.b) cancelled = true; await MR.Wait.frame(); }
    }
    this.evolving = false;
    if (cancelled) { a.setVisible(true).clearTint(); b.destroy(); await this.say(`Huh? ${before} stopped growing.`, 0); bg.destroy(); a.destroy(); return; }
    a.destroy(); b.setVisible(true); await MR.fade(0.9, 150, 0xffffff); b.clearTint(); await MR.fade(0, 300, 0xffffff);
    m.stage++; MR.refreshStats(m); MR.caught(m.sp);
    MR.Audio.sfx("catch");
    await this.say(`Congratulations! ${before} grew into ${MR.monName(m)}!`, 0);
    await this.say(`${sp.name} life stage ${m.stage + 1}: ${MR.SP[m.sp].stages[m.stage].name}. Same species, just grown up!`, 0);
    for (const id of MR.movesAtLevel(m, m.lvl)) await this.learnMove(m, id);
    bg.destroy(); b.destroy();
  }
};
