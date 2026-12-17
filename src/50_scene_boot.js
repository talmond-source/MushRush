// Boot: load fonts + real art, then start the UI overlay and the title screen.
MR.BootScene = class extends Phaser.Scene {
  constructor() { super("Boot"); }
  preload() {
    for (const [k, f] of Object.entries(MR.FONTS)) { this.load.image(k, f.png); if (f.shadowPng) this.load.image(k + "_sh", f.shadowPng); }
    for (const [k, uri] of Object.entries(MR.ASSETS || {})) this.load.image(k, uri);
    const g = this.add.graphics(); this.load.on("progress", (p) => { g.clear().fillStyle(0x86cf62, 1).fillRect(140, 132, 200 * p, 6); });
  }
  async create() {
    MR.UI.registerFonts(this);
    MR.Tex.ensure(this, "tiles");
    // anything the loader dropped gets a second try, one image at a time (room paintings above all: without them a room
    // falls back to plain wall tiles, which look like the same back wall stacked several times)
    const missing = Object.keys(MR.ASSETS || {}).filter((k) => !this.textures.exists(k)).sort((a, b) => b.startsWith("shells/") - a.startsWith("shells/"));
    for (const k of missing) if (k.startsWith("shells/")) await new Promise((r) => { MR.reloadArt(this, k, r); setTimeout(r, 1500); }); else MR.reloadArt(this, k);
    await MR.restoreSave();
    this.scene.launch("UI");
    this.scene.start("Title");
  }
};

// Overlay scene: text boxes, menus, screens and global fades live here so they never scroll with the map.
MR.UIScene = class extends Phaser.Scene {
  constructor() { super("UI"); }
  create() {
    MR.ui = this;
    this.fadeRect = this.add.rectangle(0, 0, MR.W, MR.H, 0x000000).setOrigin(0).setAlpha(0).setDepth(9000);
    this.input.on("pointerdown", () => { MR.UI.tapped = true; setTimeout(() => (MR.UI.tapped = false), 120); });
  }
};
MR.fade = (to, ms = 250, color = 0x000000) => { const r = MR.ui.fadeRect; r.fillColor = color; MR.ui.scene.bringToTop(); return MR.tween(MR.ui, { targets: r, alpha: to, duration: ms }); };
MR.say = async (str, o = {}) => { const tb = MR.ui.box || (MR.ui.box = new MR.UI.TextBox(MR.ui)); if (o.style) tb.setStyle(o.style); tb.c.setDepth(MR.ui.fadeRect.alpha > 0.5 || o.top ? 9600 : 1000); await tb.say(str, o); if (!o.keep) tb.hide(); if (o.style) tb.setStyle("default"); };
MR.sayAll = async (lines, o) => { for (const l of [].concat(lines)) await MR.say(l, o); };  // o.face: whose face to show (sprite key; null for none)
MR.ask = async (str) => { await MR.say(str, { keep: true }); const r = await MR.UI.yesNo(MR.ui); MR.ui.box.hide(); return r; };

// ---------------- TITLE ----------------
MR.TitleScene = class extends Phaser.Scene {
  constructor() { super("Title"); }
  create() {
    if (this.textures.exists("ui/title_bg") && this.textures.exists("ui/logo")) return this.createArt();
    const g = this.add.graphics();
    for (let y = 0; y < MR.H; y += 2) { const t = y / MR.H; g.fillStyle(Phaser.Display.Color.GetColor(40 + 60 * t, 90 + 80 * t, 70 + 40 * t), 1).fillRect(0, y, MR.W, 2); }
    // forest silhouettes
    for (let i = 0; i < 18; i++) { const x = i * 30 - 10, h = 60 + ((i * 37) % 40); g.fillStyle(0x1f4a2a, 1).fillTriangle(x, MR.H - 40, x + 22, MR.H - 40 - h, x + 44, MR.H - 40); }
    g.fillStyle(0x3f7a38, 1).fillRect(0, MR.H - 44, MR.W, 44);
    // mushroom parade
    const ids = ["fly_agaric", "chicken_woods", "jack_o_lantern", "king_bolete", "giant_puffball", "lions_mane", "indigo_milkcap", "honey_mushroom"];
    ids.forEach((id, i) => { const sp = MR.SP[id], st = sp.stages.length - 1; const img = this.add.image(40 + i * 58, MR.H - 30, MR.Tex.ensure(this, `species/${id}_${st}_front`)).setOrigin(0.5, 1).setScale(0.62);
      this.tweens.add({ targets: img, y: img.y - 4, duration: 600 + i * 70, yoyo: true, repeat: -1, ease: "Sine.inOut" }); });
    const title = MR.UI.text(this, MR.W / 2, 34, "MushRush", { color: 0xffe08a, shadow: 0x7a2e10, align: "center" }).setScale(4);
    this.tweens.add({ targets: title, y: 38, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    MR.UI.text(this, MR.W / 2, 104, "Forage · Battle · Identify", { color: 0xffffff, shadow: 0x203020, align: "center" });
    MR.UI.text(this, MR.W - 4, MR.H - 12, "v" + MR.VERSION + (MR.BUILD.flavor === "dev" ? " · dev" : ""), { font: "small", color: 0xd0e8d0, shadow: null, align: "right" });
    this.press = MR.UI.text(this, MR.W / 2, 150, "PRESS START", { color: 0xffffff, shadow: 0x203020, align: "center" });
    this.tweens.add({ targets: this.press, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    MR.Audio.play("title");
    this.run();
  }
  // Title screen from Tom's art: painted background, logo, drifting spores, pulsing root glow.
  createArt() {
    // the title art is 480x270; on the taller phone screen it is scaled up to fill the height (sides cropped)
    const S = MR.H / 270, art = this.add.container((MR.W - 480 * S) / 2, 0).setScale(S); this.titleArt = art;
    art.add(this.add.image(0, 0, "ui/title_bg").setOrigin(0, 0));
    const glow = this.add.rectangle(0, 205, 480, 65, 0x7fffe0, 0).setOrigin(0, 0).setBlendMode(Phaser.BlendModes.ADD); art.add(glow);
    this.tweens.add({ targets: glow, fillAlpha: 0.12, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    for (let i = 0; i < 28; i++) {
      const sp = this.add.circle(Math.random() * 480, 120 + Math.random() * 150, Math.random() < 0.3 ? 1.5 : 1, 0xeaffd0, 0.9).setBlendMode(Phaser.BlendModes.ADD); art.add(sp);
      const rise = () => { sp.setPosition(Math.random() * 480, 200 + Math.random() * 60).setAlpha(0);
        this.tweens.add({ targets: sp, y: sp.y - 120 - Math.random() * 80, x: sp.x + (Math.random() - 0.5) * 40, alpha: { from: 0.9, to: 0 }, duration: 4000 + Math.random() * 4000, delay: Math.random() * 3000, onComplete: rise }); };
      rise();
    }
    const logo = this.add.image(MR.W / 2, -60, "ui/logo").setOrigin(0.5, 0);
    this.tweens.add({ targets: logo, y: 18, duration: 700, ease: "Back.out", onComplete: () => this.tweens.add({ targets: logo, y: 22, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.inOut" }) });
    MR.UI.text(this, 4, MR.H - 12, "© Zanmann Studios", { font: "small", color: 0xd0e8d0, shadow: 0x000000 });
    MR.UI.text(this, MR.W - 4, MR.H - 12, "v" + MR.VERSION + (MR.BUILD.flavor === "dev" ? " · dev" : ""), { font: "small", color: 0xd0e8d0, shadow: 0x000000, align: "right" });
    // PRESS START sits over the bright glowing roots, so it gets a dark pill behind it and only a gentle pulse
    this.press = MR.UI.text(this, MR.W / 2, Math.round(MR.H * 0.874), "PRESS START", { color: 0xffffff, shadow: 0x000000, align: "center" });
    const pw = this.press.textWidth + 24, pill = this.add.graphics();
    pill.fillStyle(0x14100c, 0.78).fillRoundedRect(-pw / 2, -4, pw, 23, 9).lineStyle(1, 0xffe08a, 0.9).strokeRoundedRect(-pw / 2, -4, pw, 23, 9);
    this.press.addAt(pill, 0);
    this.tweens.add({ targets: this.press, alpha: 0.6, duration: 700, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    MR.Audio.play("title");
    this.run();
  }
  async run() {
    await MR.fade(0, 300);
    await MR.Wait.until(() => MR.Input.pressed.a || MR.Input.pressed.start || MR.UI.tapped); MR.UI.tapped = false; MR.Input.clear();
    this.press.setVisible(false); MR.Audio.sfx("select");
    while (true) {
      const has = MR.hasSave(), items = (has ? ["CONTINUE"] : []).concat(["NEW GAME", "OPTIONS"]);
      const i = await MR.UI.menu(MR.ui, { items, x: MR.W / 2 - 70, y: Math.round(MR.H * 0.5), w: 140, cancel: false });
      const ch = items[i];
      if (ch === "CONTINUE" && MR.load()) { MR.Audio.setOn(MR.G.opts.sound); MR.Audio.setVolumes(MR.G.opts.music, MR.G.opts.sfx); break; }
      if (ch === "NEW GAME") {
        if (has && !(await MR.ask("Start a new game? This game saves by itself (autosave), so your old save will be replaced."))) continue;
        MR.G = MR.newGame(); await this.intro(); break;
      }
      if (ch === "OPTIONS") { MR.G = MR.G || MR.newGame(); await MR.Screens.options(MR.ui); }
    }
    await MR.fade(1, 300);
    MR.Audio.stop();
    this.scene.start("World");
  }
  // Pick the hero: both overworld sprites side by side, left/right to choose.
  async pickLook(c) {
    const opts = ["m", "f"].filter((k) => MR.ASSETS && MR.ASSETS["chars/player_" + k]);
    if (opts.length < 2) return "m";
    const imgs = opts.map((k, i) => this.add.sprite(MR.W / 2 - 60 + i * 120, 192 + Math.round((MR.H - 270) / 2), MR.Tex.ensure(this, "chars/player_" + k), 0).setOrigin(0.5, 1).setScale(2).setDepth(110));
    const prof = c.list.find((o) => o.texture && o.texture.key === "trainers/prof"); if (prof) prof.setVisible(false);
    const arrow = MR.UI.text(this, MR.W / 2, 34 + Math.round((MR.H - 270) / 2), "Choose your look", { color: 0xffffff, shadow: 0x000000, align: "center" }).setDepth(111);
    let i = 0; const show = () => imgs.forEach((im, k) => im.setAlpha(k === i ? 1 : 0.4).setScale(k === i ? 2 : 1.8));
    show(); MR.Input.clear();
    while (true) {
      await MR.Wait.frame();
      const P = MR.Input.pressed;
      if (P.left || P.right) { i = (i + 1) % opts.length; MR.Audio.sfx("select"); show(); }
      if (MR.UI.tapped) { const px = this.input.activePointer.x; i = px < MR.W / 2 ? 0 : 1; MR.UI.tapped = false; show(); await MR.Wait.ms(150); break; }
      if (P.a || P.start) break;
    }
    MR.Audio.sfx("select"); MR.Input.clear(); imgs.forEach((im) => im.destroy()); arrow.destroy(); if (prof) prof.setVisible(true);
    return opts[i];
  }
  // skin tone: the same two designs, recolored skin only (tools/skin_tones.py). Swatches light to deep; tap one, then OK.
  async pickSkin(c, look) {
    const keys = [...Array(MR.SKIN_TONES)].map((_, i) => MR.playerSpriteFor(look, i));
    if (new Set(keys).size < 2) return 0;
    const oy = Math.round((MR.H - 270) / 2), cx = MR.W / 2, D = 110, S = 18, GAP = 6, n = keys.length;
    const prof = c.list.find((o) => o.texture && o.texture.key === "trainers/prof"); if (prof) prof.setVisible(false);
    const g = this.add.container(0, 0).setDepth(D);
    g.add(MR.UI.text(this, cx, 26 + oy, "Choose your skin tone", { color: 0xffffff, shadow: 0x000000, align: "center" }));
    const fig = this.add.image(cx, 188 + oy, MR.Tex.ensure(this, "trainers/" + keys[0])).setOrigin(0.5, 1).setScale(1.3); g.add(fig);
    const sw = this.add.graphics(); g.add(sw);
    const x0 = Math.round(cx - (n * S + (n - 1) * GAP) / 2) - 22, y0 = 200 + oy, okX = x0 + n * (S + GAP) + 6;
    let i = 0, done = false, tap = null;
    const draw = () => {
      sw.clear();
      MR.SKIN_SWATCH.forEach((col, k) => { const x = x0 + k * (S + GAP), lift = k === i ? 3 : 0;
        sw.fillStyle(0x000000, 0.5).fillRect(x + 1, y0 + 2 - lift, S, S);
        sw.fillStyle(Phaser.Display.Color.HexStringToColor(col).color, 1).fillRect(x, y0 - lift, S, S);
        sw.lineStyle(k === i ? 2 : 1, k === i ? 0xffffff : 0x000000, 1).strokeRect(x, y0 - lift, S, S); });
      sw.fillStyle(0x3a8a4a, 1).fillRoundedRect(okX, y0 - 2, 34, S + 4, 4).lineStyle(1, 0xffffff, 0.8).strokeRoundedRect(okX, y0 - 2, 34, S + 4, 4);
      fig.setTexture(MR.Tex.ensure(this, "trainers/" + keys[i]));
    };
    g.add(MR.UI.text(this, okX + 17, y0 + 3, "OK", { color: 0xffffff, shadow: 0x000000, align: "center" }));
    keys.forEach((_, k) => { const z = this.add.zone(x0 + k * (S + GAP) - 2, y0 - 6, S + 4, S + 10).setOrigin(0).setInteractive(); z.on("pointerdown", () => { tap = k; }); g.add(z); });
    const okZ = this.add.zone(okX - 2, y0 - 6, 38, S + 10).setOrigin(0).setInteractive(); okZ.on("pointerdown", () => { done = true; }); g.add(okZ);
    draw(); MR.Input.clear(); MR.UI.tapped = false;
    while (!done) {
      await MR.Wait.frame();
      const P = MR.Input.pressed;
      if (P.left) { i = (i + n - 1) % n; MR.Audio.sfx("move"); draw(); }
      if (P.right) { i = (i + 1) % n; MR.Audio.sfx("move"); draw(); }
      if (tap !== null) { if (tap === i) done = true; else { i = tap; MR.Audio.sfx("move"); draw(); } tap = null; }
      if (P.a || P.start) done = true;
      MR.UI.tapped = false;
    }
    MR.Audio.sfx("select"); MR.Input.clear(); g.destroy(); if (prof) prof.setVisible(true);
    return i;
  }
  async intro() {
    await MR.fade(1, 300);
    const c = this.add.container(0, 0).setDepth(100);
    const bg = this.add.rectangle(0, 0, MR.W, MR.H, 0x2a3a2a).setOrigin(0); c.add(bg);
    const oy = Math.round((MR.H - 270) / 2), prof = this.add.image(MR.W / 2, 156 + oy, MR.Tex.ensure(this, "trainers/prof")).setOrigin(0.5, 1).setScale(MR.ASSETS["trainers/prof"] ? 1.15 : 1.2); c.add(prof);
    await MR.fade(0, 300); MR.Audio.play("town");
    await MR.sayAll(["HEY, what's up?! You finally made it! Welcome to the world of MushRush!", "My name is Professor Almond. I run the Rhode Island BioLab's mycology department; the study of fungi!"]);
    const m = this.add.image(MR.W / 2 + 90, 150 + oy, MR.Tex.ensure(this, "species/fly_agaric_1_front")).setOrigin(0.5, 1).setAlpha(0); c.add(m);
    this.tweens.add({ targets: prof, x: MR.W / 2 - 60, duration: 300 }); this.tweens.add({ targets: m, alpha: 1, duration: 400 });
    await MR.sayAll(["This world is home to amazing living things called fungi. They come in a huge variety of forms; fungi can include everything from molds to a mushroom!", "A mushroom is only the fruit. The fungus itself is a web of threads in the soil and wood. So don't worry, you won't hurt the organism by picking a mushroom!",
      "I gotta be honest, I need your help to be one of my foragers. Foragers find mushrooms, catch them, and team up with them for battles.", "And the best part? Every one of the organisms you will meet is a real species, from both right here in New England and around the world!"]);
    this.tweens.add({ targets: m, alpha: 0, duration: 300 }); this.tweens.add({ targets: prof, x: MR.W / 2, duration: 300 });
    await MR.say("Now then, I've done enough yapping. Time for you to tell me about yourself! Which of these looks like you?");
    MR.G.look = await this.pickLook(c);
    MR.G.skin = await this.pickSkin(c, MR.G.look);
    await MR.say("And oh crud, how could I forget to ask?! What's your name?");
    const name = await MR.Screens.nameEntry(MR.ui, { title: "Your name?" });
    MR.G.name = name || "Forager";
    await MR.sayAll([`${MR.G.name}! What a fine forager's name, it would look so good on an official nametag! Here is your official Forager card, you can always check it in the START menu.`, "Your very own MushRush adventure is about to begin. Come see me at the BioLab! HUSS HUSS HUSS!"]);
    c.destroy();
  }
};
