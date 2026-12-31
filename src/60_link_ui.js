// NEARBY (pause menu, iPhone/iPad app only): find a friend in the same room, trade mushrooms, or have a link battle in
// SINGLE (bring 3) or DOUBLE (bring 4). The rules and the sync are in 22_link.js; the connection is the app's NearbyPlugin.
// Everything here is drawn from the game's own art: the trainers, the mushrooms, the Spore Jar, and code-drawn mycelium.
// Screens (Tom approved the plan, Dec 31):
//  - finding a friend: spores pulse out from your trainer; each friend nearby is a card to tap
//  - linked: both trainers face each other across a glowing mycelium thread, with their teams, and TRADE / SINGLE / DOUBLE / LEAVE
//  - team pick: tap mushrooms to number them; a light turns green when each player is ready
//  - trade: each mushroom shrinks into a Spore Jar, the jars pass along the thread with a spark, the new one bursts out
MR.LinkUI = (() => {
  const { text, COL } = MR.UI;
  const D = 2000, GREEN = 0x9ff0a0;

  // ---------- the stage: one full-screen layer in the UI scene that every NEARBY screen draws on ----------
  class Stage {
    constructor(scene) {
      this.s = scene; this.c = scene.add.container(0, 0).setDepth(D).setScrollFactor(0);
      if (!scene.textures.exists("px")) { const g = scene.make.graphics({ add: false }); g.fillStyle(0xffffff).fillRect(0, 0, 4, 4); g.generateTexture("px", 4, 4); g.clear().fillStyle(0xffffff).fillCircle(6, 6, 6); g.generateTexture("orb", 12, 12); g.destroy(); }
      const g = scene.add.graphics(); this.c.add(g);
      for (let y = 0; y < MR.H; y += 2) { const k = y / MR.H; g.fillStyle(Phaser.Display.Color.GetColor(16 + 14 * k, 32 + 26 * k, 15 + 16 * k), 1).fillRect(0, y, MR.W, 2); }
      // drifting spores behind everything
      this.spores = [];
      for (let i = 0; i < 34; i++) { const p = scene.add.image(Math.random() * MR.W, Math.random() * MR.H, "orb").setScale(0.15 + Math.random() * 0.25).setAlpha(0.15 + Math.random() * 0.3).setTint(i % 3 ? GREEN : 0xfff0b0); p.v = 0.1 + Math.random() * 0.3; this.c.add(p); this.spores.push(p); }
      this.tick = scene.time.addEvent({ delay: 33, loop: true, callback: () => { for (const p of this.spores) { p.y -= p.v; p.x += Math.sin((p.y + p.v * 900) / 40) * 0.2; if (p.y < -6) { p.y = MR.H + 6; p.x = Math.random() * MR.W; } } } });
      this.title = text(scene, MR.W / 2, 6, "NEARBY", { align: "center", color: COL.white, shadow: 0x204020 }); this.c.add(this.title);
      this.statusBox = scene.add.graphics(); this.c.add(this.statusBox);
      this.status1 = text(scene, 14, 26, "", { color: COL.white, shadow: 0x204020 }); this.status2 = text(scene, 14, 44, "", { color: COL.white, shadow: 0x204020 }); this.c.add([this.status1, this.status2]);
      this.arrow = text(scene, MR.W - 20, 44, "▼", { color: GREEN, shadow: null }).setVisible(false); this.c.add(this.arrow);
      this.layer = scene.add.container(0, 0); this.c.add(this.layer);
      this.timers = [];
    }
    setStatus(str) {
      const lines = MR.wrap(str || "", MR.W - 40, (x) => MR.UI.measure(x));
      this.status1.setText(lines[0] || ""); this.status2.setText(lines[1] || "");
      this.statusBox.clear(); if (str) this.statusBox.fillStyle(0x000000, 0.35).fillRoundedRect(6, 22, MR.W - 12, 42, 6);
      return lines;
    }
    // shows a line (pages of two lines) and waits for A or a tap
    async say(str) {
      const lines = MR.wrap(str, MR.W - 40, (x) => MR.UI.measure(x));
      for (let i = 0; i < lines.length; i += 2) {
        this.setStatus(lines.slice(i, i + 2).join(" ")); this.arrow.setVisible(true); MR.UI.tapped = false;
        await MR.Wait.frame();
        await MR.Wait.until(() => MR.Input.pressed.a || MR.Input.pressed.b || MR.UI.tapped);
        MR.UI.tapped = false; MR.Input.clear(); this.arrow.setVisible(false); MR.Audio.sfx("select");
      }
    }
    clear() { this.timers.forEach((t) => t.remove()); this.timers = []; this.layer.removeAll(true); }
    add(o) { this.layer.add(o); return o; }
    every(ms, fn) { const t = this.s.time.addEvent({ delay: ms, loop: true, callback: fn }); this.timers.push(t); return t; }
    hide() { this.c.setVisible(false); } show() { this.c.setVisible(true); }
    destroy() { this.clear(); this.tick.remove(); this.c.destroy(); }

    // A big button drawn into the layer.
    button(x, y, w, h, label, o = {}) {
      const b = { x, y, w, h, label, off: !!o.off, g: this.add(this.s.add.graphics()) };
      b.t = this.add(text(this.s, x + w / 2, y + (o.sub ? 5 : h / 2 - 8), label, { align: "center", color: b.off ? COL.gray : COL.text }));
      if (o.sub) b.st = this.add(text(this.s, x + w / 2, y + 23, o.sub, { align: "center", font: "small", color: b.off ? COL.gray : 0x506850, shadow: null }));
      const z = this.add(this.s.add.zone(x, y, w, h).setOrigin(0).setInteractive()); z.on("pointerdown", () => { this.tapIdx = b; });
      b.draw = (hl) => { b.g.clear(); b.g.fillStyle(hl ? 0xffe070 : 0x5a8f6a, 1).fillRoundedRect(x, y, w, h, 8); b.g.fillStyle(b.off ? 0xd8dcd4 : hl ? 0xfff6c8 : 0xfbfbf6, 1).fillRoundedRect(x + 3, y + 3, w - 6, h - 6, 6); };
      b.kill = () => { b.g.destroy(); b.t.destroy(); if (b.st) b.st.destroy(); z.destroy(); };
      b.draw(false);
      return b;
    }
    // Lets the player pick one of the buttons (arrows/A, or a tap). -1 for B (if o.cancel), -2 when o.abort() says so.
    async choose(btns, o = {}) {
      const cols = o.cols || 1; let i = Math.min(o.start || 0, btns.length - 1); this.tapIdx = null;
      const hl = () => btns.forEach((b, k) => b.draw(k === i)); hl();
      const R = MR.LinkUI.robot, auto = R && R.choose ? R.choose(btns.map((b) => b.label), this.status1.str + " " + this.status2.str, o) : null;
      const fin = (v) => { if (R && R.done) R.done(v); return v; };   // R: the preview's test robot (never set in the game)
      await MR.Wait.frame(); MR.Input.clear();
      const t0 = performance.now();
      while (true) {
        if (o.abort && o.abort()) return fin(-2);
        if (auto !== null && auto !== undefined && performance.now() - t0 > 350) { i = auto; hl(); MR.Audio.sfx("select"); return fin(auto); }
        let m = false;
        if (MR.Input.repeat("right") && cols > 1 && i % cols < cols - 1 && i + 1 < btns.length) { i++; m = true; }
        else if (MR.Input.repeat("left") && cols > 1 && i % cols > 0) { i--; m = true; }
        else if (MR.Input.repeat("down") && i + cols < btns.length) { i += cols; m = true; }
        else if (MR.Input.repeat("down") && i < btns.length - 1) { i = btns.length - 1; m = true; }
        else if (MR.Input.repeat("up") && i - cols >= 0) { i -= cols; m = true; }
        if (m) { MR.Audio.sfx("move"); hl(); }
        let pick = null;
        if (this.tapIdx) { pick = btns.indexOf(this.tapIdx); this.tapIdx = null; } else if (MR.Input.pressed.a) pick = i;
        if (pick !== null && pick >= 0) { i = pick; hl(); if (btns[pick].off) MR.Audio.sfx("bump"); else { MR.Audio.sfx("select"); MR.Input.clear(); return fin(pick); } }
        if (MR.Input.pressed.b && o.cancel) { MR.Audio.sfx("cancel"); MR.Input.clear(); return fin(-1); }
        await MR.Wait.frame();
      }
    }
    async ask(str, yes = "YES", no = "NO") {
      this.setStatus(str); const y = MR.H - 46;
      const btns = [this.button(MR.W / 2 - 124, y, 116, 36, yes), this.button(MR.W / 2 + 8, y, 116, 36, no)];
      const r = await this.choose(btns, { cols: 2, cancel: true });
      btns.forEach((b) => b.kill());
      return r === 0;
    }
    // waits for a promise with "Waiting for ..." up; B (or the CANCEL button) calls cancel when it's given
    async wait(p, str, cancel) {
      let done = false, v; p.then((x) => { done = true; v = x; });
      this.setStatus(str);
      const b = cancel ? this.button(MR.W / 2 - 60, MR.H - 42, 120, 32, "CANCEL") : null;
      this.tapIdx = null; let n = 0;
      while (!done) {
        if (cancel && (MR.Input.pressed.b || (b && this.tapIdx === b))) { MR.Input.clear(); this.tapIdx = null; cancel(); cancel = null; }
        if (++n % 30 === 0) this.setStatus(str + ".".repeat((n / 30) % 4));
        await MR.Wait.frame();
      }
      if (b) b.kill();
      return v;
    }

    // ---------- pieces of the screens ----------
    trainer(x, y, look, skin, flip) {
      const sp = MR.playerSpriteFor(look, skin), key = MR.Tex.ensure(this.s, "trainers/" + sp);
      return this.add(this.s.add.image(x, y, key).setOrigin(0.5, 1).setFlipX(!!flip));
    }
    rings(x, y) {
      const g = this.add(this.s.add.graphics()); let t = 0;
      this.every(33, () => { t += 0.033; g.clear(); for (let k = 0; k < 3; k++) { const f = (t * 0.6 + k / 3) % 1; g.lineStyle(2, GREEN, (1 - f) * 0.7).strokeEllipse(x, y, 30 + f * 230, 12 + f * 92); } });
      return g;
    }
    // the mycelium thread between the two trainers: a glowing curve with spores running along it both ways
    thread(x1, x2, y) {
      const pt = (t) => { const mx = (x1 + x2) / 2, my = y - 46, a = 1 - t; return { x: a * a * x1 + 2 * a * t * mx + t * t * x2, y: a * a * y + 2 * a * t * my + t * t * y }; };
      const g = this.add(this.s.add.graphics()); let ph = 0;
      const draw = () => {
        g.clear();
        for (const [w, al] of [[7, 0.12], [3, 0.35], [1, 0.9]]) { g.lineStyle(w, GREEN, al); g.beginPath(); for (let i = 0; i <= 40; i++) { const p = pt(i / 40), wob = Math.sin(i * 0.9 + ph) * 1.6; if (i === 0) g.moveTo(p.x, p.y + wob); else g.lineTo(p.x, p.y + wob); } g.strokePath(); }
        for (let k = 0; k < 6; k++) { const f = (ph * 0.05 + k / 6) % 1, p = pt(f), q = pt(1 - f); g.fillStyle(0xfff6b0, 0.9).fillCircle(p.x, p.y + Math.sin(f * 40 + ph) * 1.6, 1.6); g.fillStyle(GREEN, 0.9).fillCircle(q.x, q.y, 1.4); }
      };
      this.every(33, () => { ph += 0.15; draw(); }); draw();
      return { g, pt };
    }
    icons(list, x, y, max = 6) {
      list.slice(0, max).forEach((m, i) => { const key = MR.Tex.ensure(this.s, `species/${m[0]}_${m[1]}_icon`); this.add(this.s.add.image(x + (i % 3) * 30, y + Math.floor(i / 3) * 26, key)); });
    }
  }

  // ---------- opening NEARBY ----------
  async function open(world) {
    const N = MR.Link.nearby();
    if (!N) { await MR.say("Nearby play works in the MushRush app on iPhone and iPad."); return; }
    if (!(await N.start(MR.G.name))) { await MR.say("Nearby play couldn't start on this device."); return; }
    const st = new Stage(MR.ui);
    try {
      if (!MR.G.flags.link_intro) {
        await st.say("NEARBY lets you trade mushrooms and battle a friend in the same room, with no internet needed.");
        await st.say("You both open NEARBY on your iPhones or iPads, and they find each other by themselves.");
        MR.setFlag("link_intro");
      }
      const tr = await lobby(st, N);
      if (tr) await linked(st, world, tr);
    } catch (e) { console.error(e); }
    finally { st.destroy(); await N.stop(); MR.autosave(); MR.Input.clear(); }
  }
  const waitFor = async (fn, ms) => { const end = performance.now() + ms; let r; while (!(r = fn())) { if (performance.now() > end) return null; await MR.Wait.frame(); } return r; };

  // ---------- finding a friend ----------
  async function lobby(st, N) {
    while (true) {
      if (N.link) return N.link;
      st.clear();
      const meX = 112, baseY = MR.H - 66;
      st.rings(meX, baseY - 4); st.trainer(meX, baseY, MR.G.look, MR.G.skin | 0);
      st.add(text(MR.ui, meX, baseY + 4, MR.G.name, { align: "center", color: COL.white, shadow: 0x204020 }));
      if (N.invites.length) {
        const inv = N.invites.shift();
        const yes = await st.ask(`${inv.name} wants to link up with you!`, "LINK UP", "NO THANKS");
        await N.answer(inv.key, yes);
        if (!yes) continue;
        const t = await st.wait(waitFor(() => N.link, 15000), `Linking up with ${inv.name}`);
        if (t) return t;
        await st.say(`Couldn't link up with ${inv.name}. Try again.`); continue;
      }
      const peers = [...N.peers.values()].slice(0, 4), ch0 = N.changed, btns = [];
      st.setStatus(peers.length ? "Tap a friend to link up." : "Looking for friends nearby... They need NEARBY open too.");
      const cx = 228, cw = MR.W - cx - 12;
      peers.forEach((p, i) => btns.push(st.button(cx, 74 + i * 44, cw, 38, p.name, { sub: "tap to link up" })));
      if (!peers.length) { const dots = st.add(text(MR.ui, cx + cw / 2, 120, "searching", { align: "center", color: GREEN, shadow: null })); let n = 0; st.every(400, () => dots.setText("searching" + ".".repeat(++n % 4))); }
      const by = MR.H - 40, help = st.button(cx, by, cw / 2 - 4, 32, "HELP"), back = st.button(cx + cw / 2 + 4, by, cw / 2 - 4, 32, "BACK");
      btns.push(help, back);
      const i = await st.choose(btns, { cols: 1, cancel: true, abort: () => N.changed !== ch0 || N.invites.length > 0 || !!N.link });
      if (i === -2) continue;
      if (i === -1 || btns[i] === back) return null;
      if (btns[i] === help) {
        await st.say("Both of you open NEARBY. Your friend's name shows up here in a few seconds.");
        await st.say("Keep the devices close, with Bluetooth and Wi-Fi on. You don't need the internet.");
        await st.say("If nobody shows up, open Settings, then Privacy & Security, then Local Network, and switch MushRush on.");
        continue;
      }
      const p = peers[i]; N.dropped = null;
      await N.invite(p.key);
      let stop = false;
      await st.wait(waitFor(() => N.link || N.dropped === p.key || stop, 35000), `Waiting for ${p.name} to answer`, () => (stop = true));
      if (N.link) return N.link;
      if (!stop) await st.say(`${p.name} didn't link up this time.`);
    }
  }

  // ---------- linked: the two trainers and what to do ----------
  async function linked(st, world, tr) {
    const S = new MR.Link.Session(tr, {});
    st.clear(); st.setStatus("Linking up...");
    const h = await S.hello();
    if (h === "version") { await st.say(`${S.peer.name}'s MushRush is a different version. Update the game on both devices, then try again.`); S.leave(); return; }
    if (h !== "ok") { await st.say("The link didn't work this time. Try again from NEARBY."); S.leave(); return; }
    const name = S.peer.name;
    MR.Audio.sfx("save");
    drawLinked(st, S);
    if (S.settled && S.settled.length) await st.say(`A trade with ${name} that got cut off last time is finished now!`);
    let first = true;
    while (true) {
      for (let m; (m = S.take("party")); ) S.peer.party = MR.Link.cleanParty(m.party);
      drawLinked(st, S);
      if (S.closed) { await st.say(S.bye ? `${name} said goodbye.` : `The link to ${name} was lost.`); return; }
      const inc = S.incoming(); if (inc) { await incoming(st, world, S, inc); continue; }
      st.setStatus(first ? `Linked with ${name}! What would you like to do?` : "What would you like to do next?"); first = false;
      const dblOk = MR.Link.canPlay("double", MR.G.party.length) && MR.Link.canPlay("double", (S.peer.party || []).length);
      const bw = 140, bx = MR.W / 2 - bw - 4, by = MR.H - 84;
      const btns = [st.button(bx, by, bw, 36, "TRADE"), st.button(bx + bw + 8, by, bw, 36, "LEAVE"),
        st.button(bx, by + 42, bw, 38, "SINGLE", { sub: "bring 3" }), st.button(bx + bw + 8, by + 42, bw, 38, "DOUBLE", { sub: "bring 4", off: !dblOk })];
      const i = await st.choose(btns, { cols: 2, cancel: true, abort: () => S.closed || S.peek("req") || S.peek("party") });
      if (i === -2) continue;
      if (i === 1 || i === -1) { if (await st.ask(`Say goodbye to ${name}?`)) { S.leave(); await st.say(`You said goodbye to ${name}.`); return; } continue; }
      const what = ["trade", null, "single", "double"][i];
      drawLinked(st, S);
      const r = await st.wait(S.request(what), `Asking ${name}`);
      if (r === "lost") continue;
      if (r === "timeout") { await st.say(`${name} didn't answer.`); continue; }
      if (r === "no") { await st.say(`${name} said no this time.`); continue; }
      if (r.incoming) { await incoming(st, world, S, r.incoming); continue; }
      await run(st, world, S, what, r.key);
    }
  }
  function drawLinked(st, S) {
    st.clear();
    const meX = 84, themX = MR.W - 84, baseY = MR.H - 100;
    const th = st.thread(meX + 26, themX - 26, baseY - 40);
    st.trainer(meX, baseY, MR.G.look, MR.G.skin | 0);
    st.trainer(themX, baseY, S.peer.look, S.peer.skin, true);
    st.add(text(MR.ui, meX, 70, MR.G.name, { align: "center", color: COL.white, shadow: 0x204020 }));
    st.add(text(MR.ui, themX, 70, S.peer.name, { align: "center", color: COL.white, shadow: 0x204020 }));
    if (MR.H > 300) { st.icons(MR.Link.partyInfo(), meX - 30, baseY + 14); st.icons(S.peer.party || [], themX - 30, baseY + 14); }
    return { meX, themX, baseY, th };
  }
  async function incoming(st, world, S, req) {
    const what = ["trade", "single", "double"].includes(req.what) ? req.what : "trade";
    const words = { trade: "trade mushrooms", single: "have a SINGLE battle (bring 3)", double: "have a DOUBLE battle (bring 4)" }[what];
    let yes = await st.ask(`${S.peer.name} wants to ${words}!`, "OK", "NO THANKS");
    if (yes && what === "double" && !MR.Link.canPlay("double", MR.G.party.length)) { await st.say("You need at least two mushrooms for a DOUBLE battle."); yes = false; }
    const key = S.answer(req, yes);
    if (yes) await run(st, world, S, what, key);
  }
  function run(st, world, S, what, key) { return what === "trade" ? trade(st, S, key) : battle(st, world, S, what, key); }

  // ---------- trading ----------
  async function trade(st, S, key) {
    const name = S.peer.name;
    let L = drawLinked(st, S), shown = [];
    const clearShown = () => { shown.forEach((o) => o.destroy()); shown = []; };
    const ui = {
      pick: async () => {
        while (true) {
          st.hide();
          const i = await MR.Screens.team(MR.ui, { mode: "pick", prompt: `Trade which mushroom with ${name}?` });
          st.show();
          if (i < 0) return -1;
          const why = MR.Link.cantTrade(MR.G.party[i]); if (!why) return i;
          await st.say(why);
        }
      },
      confirm: async (mine, theirs) => {
        L = drawLinked(st, S);
        shown = [st.add(MR.ui.add.image(L.meX, L.baseY - 92, MR.Tex.species(MR.ui, mine, "front")).setOrigin(0.5, 1).setScale(0.8)),
          st.add(MR.ui.add.image(L.themX, L.baseY - 92, MR.Tex.species(MR.ui, theirs, "front")).setOrigin(0.5, 1).setScale(0.8).setFlipX(true))];
        while (true) {
          st.setStatus(`${name} offers ${MR.monName(theirs)} (Lv. ${theirs.lvl}) for your ${MR.monName(mine)}.`);
          const bw = 128, bx = MR.W / 2 - (bw * 3 + 16) / 2, by = MR.H - 44;
          const btns = [st.button(bx, by, bw, 34, "TRADE"), st.button(bx + bw + 8, by, bw, 34, "CHECK IT"), st.button(bx + 2 * (bw + 8), by, bw, 34, "CANCEL")];
          const c = await st.choose(btns, { cols: 3, cancel: true });
          btns.forEach((x) => x.kill());
          if (c === 1) { st.hide(); await MR.Screens.summary(MR.ui, 0, [theirs]); st.show(); continue; }
          if (c !== 0) { clearShown(); return false; }
          if (!(await st.ask(`Trade ${MR.monName(mine)} for ${MR.monName(theirs)}?`, "TRADE", "NOT YET"))) continue;
          return true;
        }
      },
      wait: (p, cancel) => st.wait(p, `Waiting for ${name}`, cancel),
    };
    const r = await MR.Link.trade(S, ui, key);
    clearShown();
    if (r.result === "done") {
      await tradeAnimation(st, L, r.gave, r.got, name);
      if (r.fresh && MR.flag("got_dex")) { st.hide(); await MR.Screens.dexEntry(MR.ui, MR.SP[r.got.sp]); st.show(); }
    }
    else if (r.result === "theycancel") await st.say(`${name} stopped the trade.`);
    else if (r.result === "bad") await st.say(`${name}'s mushroom can't come to this game. Update MushRush on both devices.`);
    else if (r.result === "lost") await st.say(`The link was lost. If the trade was cut off, it finishes the next time you link up with ${name}.`);
  }

  // Each mushroom shrinks into a Spore Jar, the two jars pass along the thread (a spark where they cross), and the new one bursts out.
  async function tradeAnimation(st, L, gave, got, name) {
    const s = MR.ui, tw = (cfg) => MR.tween(s, cfg), yUp = L.baseY - 92;
    st.setStatus(`Sending ${MR.monName(gave)} to ${name}...`);
    const mine = st.add(s.add.image(L.meX, yUp, MR.Tex.species(s, gave, "front")).setOrigin(0.5, 1).setScale(0.8));
    const theirs = st.add(s.add.image(L.themX, yUp, MR.Tex.species(s, got, "front")).setOrigin(0.5, 1).setScale(0.8).setFlipX(true));
    await MR.Wait.ms(600);
    MR.Audio.sfx("throw");
    [mine, theirs].forEach((x) => x.setTintFill(0xffffff));
    await Promise.all([tw({ targets: mine, scale: 0.05, y: yUp - 30, duration: 420, ease: "Quad.in" }), tw({ targets: theirs, scale: 0.05, y: yUp - 30, duration: 420, ease: "Quad.in" })]);
    mine.destroy(); theirs.destroy();
    const jarKey = MR.Tex.ensure(s, "items/spore_jar");
    const j1 = st.add(s.add.image(L.meX, yUp - 34, jarKey).setScale(1.6)), j2 = st.add(s.add.image(L.themX, yUp - 34, jarKey).setScale(1.6));
    MR.Audio.sfx("shake");
    await Promise.all([tw({ targets: j1, angle: 14, duration: 90, yoyo: true, repeat: 1 }), tw({ targets: j2, angle: -14, duration: 90, yoyo: true, repeat: 1 })]);
    // along the thread: one jar from my end to theirs, the other jar the other way
    const path = L.th.pt, trail = (x, y, col) => { const p = st.add(s.add.image(x, y, "orb").setScale(0.35).setTint(col).setAlpha(0.9)); s.tweens.add({ targets: p, alpha: 0, scale: 0.05, y: y + 6 + Math.random() * 8, duration: 500, onComplete: () => p.destroy() }); };
    let crossed = false; const obj = { t: 0 };
    MR.Audio.sfx("whoosh");
    await tw({ targets: obj, t: 1, duration: 1700, ease: "Sine.inOut", onUpdate: () => {
      const a = path(obj.t), b = path(1 - obj.t);
      j1.setPosition(a.x, a.y - 10).setAngle(Math.sin(obj.t * 20) * 10); j2.setPosition(b.x, b.y - 10).setAngle(-Math.sin(obj.t * 20) * 10);
      if (Math.random() < 0.7) { trail(a.x, a.y - 4, 0xfff0b0); trail(b.x, b.y - 4, GREEN); }
      if (!crossed && obj.t >= 0.5) {
        crossed = true; MR.Audio.sfx("superhit");
        const m = path(0.5), flash = st.add(s.add.rectangle(0, 0, MR.W, MR.H, 0xffffff, 0.8).setOrigin(0));
        s.tweens.add({ targets: flash, alpha: 0, duration: 260, onComplete: () => flash.destroy() });
        for (let k = 0; k < 18; k++) { const ang = (k / 18) * Math.PI * 2, p = st.add(s.add.image(m.x, m.y - 10, "px").setTint(k % 2 ? 0xfff6b0 : GREEN).setScale(1.2));
          s.tweens.add({ targets: p, x: m.x + Math.cos(ang) * (28 + Math.random() * 22), y: m.y - 10 + Math.sin(ang) * (20 + Math.random() * 16), alpha: 0, duration: 520, onComplete: () => p.destroy() }); }
      } } });
    j1.destroy();
    // the jar that reached me pops open
    j2.setPosition(L.meX, yUp - 34).setAngle(0);
    MR.Audio.sfx("shake"); await tw({ targets: j2, angle: 16, duration: 90, yoyo: true, repeat: 2 });
    await MR.Wait.ms(200);
    MR.Audio.sfx("catch");
    for (let k = 0; k < 26; k++) { const ang = Math.random() * Math.PI * 2, p = st.add(s.add.image(L.meX, yUp - 34, "orb").setScale(0.3 + Math.random() * 0.3).setTint(k % 3 ? GREEN : 0xfff0b0));
      s.tweens.add({ targets: p, x: L.meX + Math.cos(ang) * (30 + Math.random() * 40), y: yUp - 52 + Math.sin(ang) * (24 + Math.random() * 30), alpha: 0, duration: 700 + Math.random() * 300, onComplete: () => p.destroy() }); }
    j2.destroy();
    const arrived = st.add(s.add.image(L.meX, yUp, MR.Tex.species(s, got, "front")).setOrigin(0.5, 1).setScale(0.05).setTintFill(0xffffff));
    await tw({ targets: arrived, scale: 0.8, duration: 380, ease: "Back.out" }); arrived.clearTint();
    s.tweens.add({ targets: arrived, angle: { from: -2, to: 2 }, duration: 1200, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    MR.Audio.sfx("levelup");
    await st.say(`${name} sent over ${MR.monName(got)}! Take good care of it.`);
    arrived.destroy();
  }

  // ---------- link battles ----------
  // The team pick screen (SINGLE: bring 3, DOUBLE: bring 4), shared with the battle tower. Tap mushrooms to number them;
  // the first one or two lead. With S, a light turns green when each player is ready. Returns party indices in order, or null.
  async function pickTeam(st, format, o = {}) {
    const F = MR.Link.FORMATS[format], party = MR.G.party, need = MR.Link.pickCount(format, party.length);
    const picks = []; let i = 0;
    while (true) {
      st.clear();
      st.setStatus(`${F.name}: choose ${need} mushroom${need > 1 ? "s" : ""} in order. The first ${F.active > 1 ? "two lead" : "one leads"}. All fight at Lv. ${MR.Link.RULES.level}.`);
      const cw = 150, chh = 52, x0 = (MR.W - cw * 3 - 12) / 2, y0 = 72, cards = [];
      party.forEach((m, k) => {
        const x = x0 + (k % 3) * (cw + 6), y = y0 + Math.floor(k / 3) * (chh + 6), n = picks.indexOf(k);
        const b = st.button(x, y, cw, chh, ""); cards.push(b);
        st.add(MR.ui.add.image(x + 22, y + 26, MR.Tex.species(MR.ui, m, "icon")).setScale(1.2));
        st.add(text(MR.ui, x + 42, y + 10, MR.monName(m).slice(0, 13), { font: "small", shadow: null }));
        st.add(text(MR.ui, x + 42, y + 28, "Lv" + m.lvl, { font: "small", color: 0x607060, shadow: null }));
        if (n >= 0) { const g = st.add(MR.ui.add.graphics()); g.fillStyle(n < F.active ? 0xe07a20 : 0x3a8a4a, 1).fillCircle(x + cw - 15, y + 15, 10); st.add(text(MR.ui, x + cw - 15, y + 8, String(n + 1), { align: "center", color: COL.white, shadow: null })); }
      });
      const by = MR.H - 44;
      const readyB = st.button(MR.W / 2 - 128, by, 120, 34, "READY", { off: picks.length !== need }), back = st.button(MR.W / 2 + 8, by, 120, 34, "BACK");
      if (o.lights) {
        const lights = st.add(MR.ui.add.graphics());
        const lt = () => { lights.clear(); [[false, 30], [o.lights(), MR.W - 30]].forEach(([on, x]) => { lights.fillStyle(on ? 0x60f070 : 0x405040, 1).fillCircle(x, by + 17, 8); lights.lineStyle(2, 0x0a140a, 1).strokeCircle(x, by + 17, 8); }); };
        st.add(text(MR.ui, 44, by + 10, "You", { font: "small", color: COL.white, shadow: null })); st.add(text(MR.ui, MR.W - 44, by + 10, o.name || "", { font: "small", color: COL.white, shadow: null, align: "right" }));
        lt(); st.every(200, lt);
      }
      const btns = cards.concat([readyB, back]);
      const r = await st.choose(btns, { cols: 3, start: i, cancel: true, abort: o.abort });
      if (r === -2) return "abort";
      if (r === -1 || btns[r] === back) return null;
      if (btns[r] === readyB) { if (picks.length === need) return picks; MR.Audio.sfx("bump"); continue; }
      i = r; const at = picks.indexOf(r);
      if (at >= 0) picks.splice(at, 1); else if (picks.length < need) picks.push(r); else MR.Audio.sfx("bump");
    }
  }

  async function battle(st, world, S, format, key) {
    const name = S.peer.name;
    if (!MR.Link.canPlay(format, MR.G.party.length)) { S.send({ t: "bcancel", k: key }); await st.say("You need at least two mushrooms for a DOUBLE battle."); return; }
    const quit = () => S.peek((x) => x.t === "bcancel" && x.k === key);
    const picks = await pickTeam(st, format, { name, lights: () => S.peek((x) => x.t === "team" && x.k === key), abort: () => quit() || S.closed });
    if (picks === "abort") { if (!S.closed) { S.take((x) => x.t === "bcancel" && x.k === key); await st.say(`${name} backed out of the battle.`); } return; }
    if (!picks) { S.send({ t: "bcancel", k: key }); return; }
    drawLinked(st, S);
    const E = await st.wait(MR.Link.battleSetup(S, key, format, picks), `Ready! Waiting for ${name}`);
    if (!E) { if (!S.closed) await st.say(`${name} backed out of the battle.`); return; }
    MR.Audio.play("trainer");
    for (let k = 0; k < 3; k++) { await MR.fade(0.8, 70, 0xffffff); await MR.fade(0, 70, 0xffffff); }
    await MR.fade(1, 250);
    st.hide();
    const opts = { kind: "link", S, E, B: E.B, peer: S.peer, bg: "meadow", bgArt: world && world.map ? MR.battleBgFor(world.map.id) : null };
    MR.Link.realParty = MR.G.party; MR.G.party = E.B.party;   // the team screen shows the battle copies; the save keeps the real team (20_state.js)
    try { await new Promise((done) => { world.scene.launch(E.double ? "LinkBattle2" : "LinkBattle", { opts, done }); world.scene.sleep(); }); }
    finally { MR.G.party = MR.Link.realParty; MR.Link.realParty = null; st.show(); }
    if (world && world.map) MR.Audio.play(world.map.music);
  }

  return { Stage, open, pickTeam, tradeAnimation, robot: null, shown() { return !!(MR.Link && MR.Link.nearby() && MR.G && MR.G.party.length); } };
})();

// ---------- the link battle scenes: the usual battle screens, with each round going over the link (MR.Link.round) ----------
MR.LinkBattle = {
  // the other player walks in, then both send out their leads
  async intro(sc, slots) {
    const B = sc.B, name = B.foeName, peer = sc.opts.peer || {}, dbl = slots.length > 1;
    const fy = dbl ? sc.POS.f.y : sc.FOE.y, fx = dbl ? sc.POS.f.x + 50 : sc.FOE.x, meY = dbl ? sc.POS.p.y : sc.ME.y, meX = dbl ? sc.POS.p.x + 40 : sc.ME.x;
    const foe = sc.add.image(560, fy, MR.Tex.ensure(sc, "trainers/" + MR.playerSpriteFor(peer.look, peer.skin | 0))).setOrigin(0.5, 1).setDepth(25);
    const back = sc.add.image(-80, meY + 2, MR.Tex.ensure(sc, "trainers/player_back")).setOrigin(0.5, 1).setDepth(28);
    await MR.fade(0, 200);
    await Promise.all([MR.tween(sc, { targets: foe, x: fx, duration: 700, ease: "Quad.out" }), MR.tween(sc, { targets: back, x: meX, duration: 700, ease: "Quad.out" })]);
    await sc.say(`${name} wants to battle!`, 0);
    if (dbl) await sc.say("It's a DOUBLE BATTLE! Two mushrooms on each side.", 0);
    await MR.tween(sc, { targets: foe, x: 600, duration: 400 }); foe.destroy();
    const fslots = slots.map((s) => "f" + s.slice(1));
    await sc.say(`${name} sent out ${fslots.map((s) => MR.monName(MR.Battle.mon(B, s))).join(" and ")}!`, 500);
    await Promise.all(fslots.map((s) => sc.sendOut(s)));
    if (!dbl) { sc.foeRow = MR.PartyRow.attach(sc, B.foeTeam, 20, 62, "f"); sc.foeRow.show(); }
    else { sc.foeRows = [MR.PartyRow.attach(sc, B.foeTeam, 190, 22, "f", { r: 5, gap: 12 })]; sc.foeRows.forEach((r) => r.show()); }
    await sc.say(`Go! ${slots.map((s) => MR.monName(MR.Battle.mon(B, s))).join(" and ")}!`, 400);
    await MR.tween(sc, { targets: back, x: -90, duration: 350 }); back.destroy();
    await Promise.all(slots.map((s) => sc.sendOut(s)));
  },
  async loop(sc) {
    const E = sc.opts.E, S = sc.opts.S, name = sc.B.foeName; let lost = false;
    while (!E.over) {
      const need = E.needs("p");
      const acts = need.length ? await MR.LinkBattle.choose(sc, E, need) : [];
      if (S.closed) { lost = true; break; }
      sc.tb.set(`Waiting for ${name}...`);
      const ev = await MR.Link.round(S, E, acts);
      if (!ev) { lost = true; break; }
      await MR.LinkBattle.play(sc, ev);
    }
    await MR.LinkBattle.finish(sc, lost ? "lost" : E.over);
  },
  async play(sc, ev) {
    const name = sc.B.foeName; let chunk = [];
    const flush = async () => { if (chunk.length) { const c = chunk; chunk = []; await sc.play(c); } };
    for (const e of ev) {
      if (e.t === "switch") {
        await flush();
        const spr = sc.sprOf(e.side), m = MR.Battle.mon(sc.B, e.side), mine = e.side[0] === "p";
        if (spr.visible) { await sc.say(mine ? "Come back!" : `${name} called back their mushroom.`, 500); await sc.recall(e.side); }
        await sc.say(mine ? `Go! ${MR.monName(m)}!` : `${name} sent out ${MR.monName(m)}!`, 400);
        spr.setY(sc.POS ? sc.POS[e.side].y : mine ? sc.ME.y : sc.FOE.y);
        await sc.sendOut(e.side); sc.disp[e.side] = e.hp; sc.refreshInfo(e.side);
      } else if (e.t === "forfeit") { await flush(); await sc.say(e.side === "p" ? "You gave up the battle." : `${name} gave up the battle!`, 0); }
      else chunk.push(e);
    }
    await flush();
  },
  // one choice per slot that needs one; giving up counts for the whole team
  async choose(sc, E, need) {
    const out = [];
    for (let k = 0; k < need.length; k++) {
      const s = need[k], taken = out.filter((a) => a.type === "switch").map((a) => a.i), outNow = E.slots("p").map(E.cur).concat(taken);
      if (E.phase === "rep") {
        while (true) {
          sc.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "force", prompt: "Choose the next mushroom.", active: E.cur(s), out: outNow }); sc.tb.show();
          if (E.bench("p").includes(i) && !taken.includes(i)) { out.push({ type: "switch", i }); break; }
          await sc.say(`${MR.monName(MR.G.party[i])} is already out!`, 0);
        }
        continue;
      }
      const me = E.mon(s), canBack = k > 0;
      let chosen = null;
      while (!chosen) {
        sc.tb.set(`What will ${MR.monName(me)} do?`);
        const cmd = await MR.UI.menu(sc, { items: ["FIGHT", "BAG", "TEAM", canBack ? "BACK" : "RUN"], cols: 2, x: MR.W - 200, y: MR.H - 56, w: 196, h: 52, depth: 600, cancel: canBack, start: 0,
          abort: () => sc.opts.S.closed, panel: { kind: "cmd", prompt: `What will ${MR.monName(me)} do?`, mon: me } });
        if (cmd === -2) return [];
        if (cmd === -1 || (cmd === 3 && canBack)) { chosen = "back"; break; }
        if (cmd === 0) {
          if (!me.moves.some((x) => x.pp > 0)) { await sc.say(`${MR.monName(me)} has no moves left!`); chosen = { type: "move", idx: "struggle", target: 0 }; break; }
          const mi = await sc.moveMenu(me, s); if (mi < 0) continue;
          if (me.moves[mi].pp <= 0) { await sc.say("There's no PP left for this move!", 0); continue; }
          let target = 0;
          if (E.double) {
            const mv = MR.MOVES[me.moves[mi].id], e = mv.eff, hitsFoe = mv.cat !== "X" || !!(e.status || e.leech || e.confuse || e.haunt || (e.stat && e.stat.target === "foe"));
            const foes = ["f", "f2"].filter((f) => E.alive(f));
            if (hitsFoe && foes.length > 1) {
              sc.tb.set("Which one?");
              const t = await MR.UI.menu(sc, { items: foes.map((f) => MR.monName(E.mon(f))), x: MR.W - 220, y: MR.H - 56 - 60, w: 216, depth: 620, panel: { kind: "list", prompt: `Use ${mv.name} on which one?` } });
              if (t < 0) continue; target = foes[t] === "f" ? 0 : 1;
            } else target = foes[0] === "f2" ? 1 : 0;
          }
          chosen = { type: "move", idx: mi, target }; break;
        }
        if (cmd === 1) { await sc.say("Items stay in the bag during a link battle.", 0); continue; }
        if (cmd === 2) {
          sc.tb.hide(); const i = await MR.Screens.team(MR.ui, { mode: "switch", active: E.cur(s), out: outNow }); sc.tb.show();
          if (i < 0) continue;
          if (!E.bench("p").includes(i) || taken.includes(i)) { await sc.say(`${MR.monName(MR.G.party[i])} is already out!`, 0); continue; }
          chosen = { type: "switch", i }; break;
        }
        if (await sc.ask("Give up this battle?")) return [{ type: "forfeit" }];
      }
      if (chosen === "back") { out.pop(); k -= 2; continue; }
      out.push(chosen);
    }
    return out;
  },
  async finish(sc, result) {
    const name = sc.B.foeName;
    if (result === "win") { MR.Audio.play("victory"); await sc.say(`You beat ${name}!`, 0); }
    else if (result === "lose") await sc.say(`${name} won the battle! Good game!`, 0);
    else if (result === "draw") await sc.say("Both teams wilted at once. It's a draw!", 0);
    else await sc.say(sc.opts.S.bye ? `${name} left. The battle is over.` : `The link to ${name} was lost. The battle is over.`, 0);
    await sc.say("Your team is back to how it was before the battle.", 0);
    await MR.fade(1, 300);
    const done = sc.done; sc.scene.stop(); sc.scene.wake("World");
    await MR.fade(0, 300);
    done(result);
  },
};
MR.LinkBattleScene = class extends MR.BattleScene {
  constructor() { super("LinkBattle"); }
  async flow() { await MR.LinkBattle.intro(this, ["p"]); await MR.LinkBattle.loop(this); }
};
MR.LinkDoubleScene = class extends MR.DoubleBattleScene {
  constructor() { super("LinkBattle2"); }
  async flow() { await MR.LinkBattle.intro(this, ["p", "p2"]); await MR.LinkBattle.loop(this); }
  trainerOf() { return { name: this.B.foeName }; }
};
