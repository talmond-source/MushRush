// UI toolkit: bitmap text with DS-style shadow, windows, typewriter text box, menus.
MR.UI = (() => {
  const COL = { text: 0x484850, shadow: 0xd0d0c8, white: 0xffffff, darkShadow: 0x303038, red: 0xe04040, blue: 0x3070d0, green: 0x2f8f3a, gray: 0x909098 };
  const STYLES = {
    default: { fill: 0xfbfbf6, border: 0x5a8f6a, inner: 0xa8d0b0 },
    dark:    { fill: 0x283848, border: 0x101820, inner: 0x587088 },
    battle:  { fill: 0xfbfbf6, border: 0xc0503a, inner: 0xf0b0a0 },
    sign:    { fill: 0xf4e8c8, border: 0x7a4e26, inner: 0xc8a060 },
  };

  // ---- fonts ----
  function fontData(scene, k, texKey, f) {
    const tex = scene.textures.get(texKey), frame = tex.get();
    let xml = `<font><info face="${k}" size="${f.lineHeight}"/><common lineHeight="${f.lineHeight}" scaleW="${frame.width}" scaleH="${frame.height}"/><chars>`;
    for (const [ch, [x, y, w, h, adv]] of Object.entries(f.glyphs)) xml += `<char id="${ch.codePointAt(0)}" x="${x}" y="${y}" width="${w}" height="${h}" xoffset="0" yoffset="0" xadvance="${adv}"/>`;
    xml += "</chars></font>";
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    scene.cache.bitmapFont.add(k, { data: Phaser.GameObjects.BitmapText.ParseXMLBitmapFont(doc, frame, 0, 0, tex), texture: texKey, frame: null });
  }
  function registerFonts(scene) {
    for (const [key, f] of Object.entries(MR.FONTS)) {
      const variants = [[key, f.png]]; if (f.shadowPng) variants.push([key + "_sh", f.shadowPng]);
      for (const [k] of variants) fontData(scene, k, k, f);
    }
  }
  // Canvas renderer (no WebGL, e.g. some locked-down Chromebooks) can't tint bitmap text, so it would all draw white.
  // There we bake a coloured copy of the font sheet for each colour actually used.
  const isCanvas = (scene) => scene.sys.game.renderer.type === Phaser.CANVAS;
  function colorFont(scene, k, color) {
    const key = k + "#" + color.toString(16);
    if (scene.cache.bitmapFont.exists(key)) return key;
    const src = scene.textures.get(k).getSourceImage(), ct = scene.textures.createCanvas(key, src.width, src.height), ctx = ct.getContext();
    ctx.drawImage(src, 0, 0); ctx.globalCompositeOperation = "source-in"; ctx.fillStyle = "#" + color.toString(16).padStart(6, "0"); ctx.fillRect(0, 0, src.width, src.height); ct.refresh();
    fontData(scene, key, key, MR.FONTS[k.replace(/_sh$/, "")]);
    return key;
  }
  function paint(bt, k, color) { if (isCanvas(bt.scene)) bt.setFont(colorFont(bt.scene, k, color)); else bt.setTint(color); return bt; }
  function measure(str, font = "main") {
    const g = MR.FONTS[font].glyphs; let w = 0;
    for (const ch of String(str)) w += g[ch] ? g[ch][4] : 6;
    return w;
  }

  // Text = shadow layer + body layer in a container
  class Text extends Phaser.GameObjects.Container {
    constructor(scene, x, y, str, o = {}) {
      super(scene, x, y);
      this.font = o.font || "main";
      const color = o.color !== undefined ? o.color : COL.text, sh = o.shadow !== undefined ? o.shadow : (this.font === "main" ? COL.shadow : null);
      if (sh !== null && MR.FONTS[this.font].shadowPng) { this.shKey = this.font + "_sh"; this.sh = paint(scene.add.bitmapText(0, 0, this.shKey, str), this.shKey, sh); this.add(this.sh); }
      else if (sh !== null) { this.shKey = this.font; this.sh = paint(scene.add.bitmapText(1, 1, this.font, str), this.font, sh); this.add(this.sh); }
      this.body = paint(scene.add.bitmapText(0, 0, this.font, str), this.font, color); this.add(this.body);
      this.str = str; scene.add.existing(this);
      if (o.align === "right") this.setOrigin1(1); else if (o.align === "center") this.setOrigin1(0.5);
    }
    setOrigin1(ox) { this._ox = ox; this.sh && this.sh.setOrigin(ox, 0); this.body.setOrigin(ox, 0); return this; }
    setText(s) { s = String(s); if (s === this.str) return this; this.str = s; this.body.setText(s); if (this.sh) this.sh.setText(s); return this; }
    setColor(c, sh) { paint(this.body, this.font, c); if (this.sh && sh !== undefined) paint(this.sh, this.shKey, sh); return this; }
    get textWidth() { return measure(this.str, this.font); }
  }
  const text = (scene, x, y, str, o) => new Text(scene, x, y, str, o);

  function windowG(scene, x, y, w, h, style = "default", g) {
    const s = STYLES[style] || STYLES.default;
    g = g || scene.add.graphics(); g.clear();
    g.fillStyle(s.border, 1).fillRoundedRect(x, y, w, h, 6);
    g.fillStyle(s.inner, 1).fillRoundedRect(x + 2, y + 2, w - 4, h - 4, 5);
    g.fillStyle(s.fill, 1).fillRoundedRect(x + 4, y + 4, w - 8, h - 8, 4);
    return g;
  }

  // ---- text box ----
  class TextBox {
    constructor(scene, o = {}) {
      this.scene = scene; this.o = o;
      this.x = o.x ?? 4; this.w = o.w ?? MR.W - 8; this.h = o.h ?? 52; this.y = o.y ?? MR.H - this.h - 4;
      this.c = scene.add.container(0, 0).setDepth(o.depth ?? 1000).setScrollFactor(0);
      this.g = windowG(scene, this.x, this.y, this.w, this.h, o.style || "default"); this.c.add(this.g);
      this.l1 = text(scene, this.x + 12, this.y + 8, ""); this.l2 = text(scene, this.x + 12, this.y + 8 + 18, "");
      this.arrow = text(scene, this.x + this.w - 18, this.y + this.h - 20, "▼", { color: COL.red });
      this.c.add([this.l1, this.l2, this.arrow]); this.arrow.setVisible(false);
      if (!o.noFace) {   // the speaker's face, in a little window sitting on the box's top-left corner
        this.fc = scene.add.container(0, 0); this.c.add(this.fc);
        this.fc.add(windowG(scene, this.x, this.y - 58, 60, 60, o.style || "default"));
        this.fimg = scene.add.image(this.x + 30, this.y - 28, "__DEFAULT").setDisplaySize(48, 48); this.fc.add(this.fimg); this.fc.setVisible(false);
      }
      this.hide();
    }
    showFace(key) {
      if (!this.fc) return;
      const tex = key && faceTex(this.scene, key);
      if (!tex) return this.fc.setVisible(false);
      this.fimg.setTexture(tex).setDisplaySize(48, 48); this.fc.setVisible(true);
    }
    show() { this.c.setVisible(true); return this; }
    hide() { this.c.setVisible(false); return this; }
    destroy() { this.c.destroy(); }
    setStyle(style) { windowG(this.scene, this.x, this.y, this.w, this.h, style, this.g); }
    // say: pages of 2 lines. opts.auto = ms to wait before auto-advancing (battle); opts.keep = leave the last page up
    async say(str, opts = {}) {
      this.show(); if (MR.BUILD.debug) (MR.textLog = MR.textLog || []).push(str);
      this.showFace(opts.face !== undefined ? opts.face : speakerFace(str));
      const lines = MR.wrap(str, this.w - 30, (s) => measure(s));
      const speed = [0.5, 1, 2.2, 99][(MR.G && MR.G.opts.textSpeed) ?? 2];
      for (let p = 0; p < lines.length; p += 2) {
        const a = lines[p] || "", b = lines[p + 1] || "";
        const full = a.length + b.length; let shown = 0;
        this.arrow.setVisible(false);
        while (shown < full) {
          if (MR.Input.pressed.a || MR.Input.pressed.b || MR.UI.tapped) { shown = full; MR.UI.tapped = false; MR.Input.clear(); }
          else shown = Math.min(full, shown + speed);
          const n = Math.floor(shown);
          this.l1.setText(a.slice(0, Math.min(n, a.length))); this.l2.setText(b.slice(0, Math.max(0, n - a.length)));
          await MR.Wait.frame();
        }
        const last = p + 2 >= lines.length;
        if (last && opts.keep) return;
        if (opts.auto) { const end = performance.now() + opts.auto; while (performance.now() < end && !MR.Input.pressed.a && !MR.Input.pressed.b && !MR.UI.tapped) await MR.Wait.frame(); MR.UI.tapped = false; continue; }
        this.arrow.setVisible(true); let t = 0;
        while (!(MR.Input.pressed.a || MR.Input.pressed.b || MR.UI.tapped)) { t++; this.arrow.y = this.y + this.h - 20 + (Math.floor(t / 15) % 2); await MR.Wait.frame(); }
        MR.UI.tapped = false; MR.Audio.sfx("move"); this.arrow.setVisible(false);
        await MR.Wait.frame();
      }
    }
    set(str) { this.show(); const lines = MR.wrap(str, this.w - 30, (s) => measure(s)); this.l1.setText(lines[0] || ""); this.l2.setText(lines[1] || ""); this.arrow.setVisible(false); }
  }

  // ---- speakers and faces ----
  // "NAME: line" picks the face by name; other named speakers ("RANGER:", "PHARMACIST:") are whoever you're talking to.
  const SPEAKERS = { "PROF. ALMOND": "prof", "FERN": "rival", "MOM": "j_mom", "LAN YING": "lan_ying", "MARISOL": "swamp_leader", "DR. VALE": "genetitech_pres",
    "PRESIDENT": "genetitech_pres", "CHIEF ARAK": "chief_hunter", "OTZI": "otzi", "COMMANDER": "commander", "DR. REYES": "last_scientist" };
  function speakerFace(str) {
    const m = /^([A-Z0-9][A-Z0-9 .'’-]*?)(?: \(on the phone\))?: /.exec(str);
    if (m && m[1] === "DAD") return MR.dadSprite();
    if (m) return SPEAKERS[m[1]] || (MR.G && m[1] === MR.G.name.toUpperCase() ? MR.playerSprite() : MR.UI.npcFace) || null;
    return MR.UI.talkFace || null;
  }
  // real close-ups from the character design sheets (art/faces); otherwise a chunky blow-up of the overworld sprite's head
  function faceTex(scene, key) {
    const T = scene.textures, fk = "faces/" + key;
    if (T.exists(fk)) return fk;
    const gk = "facegen/" + key; if (T.exists(gk)) return gk;
    const ck = "chars/" + key; if (!(MR.ASSETS && MR.ASSETS[ck])) return null;
    MR.Tex.ensure(scene, ck); const src = T.get(ck).getSourceImage(), fw = src.width / 3;
    const cv = document.createElement("canvas"); cv.width = cv.height = 48; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
    x.drawImage(src, fw * 0.14, 0, fw * 0.72, fw * 0.72, 0, 0, 48, 48);
    T.addCanvas(gk, cv); return gk;
  }

  // ---- versus screen (DP/PT gym-leader style) before every trainer battle ----
  async function versus(scene, o) {
    const W = MR.W, H = MR.H, D = 3000, c = scene.add.container(0, 0).setDepth(D).setScrollFactor(0);
    const bg = scene.add.rectangle(0, 0, W, H, 0x101018, 1).setOrigin(0); c.add(bg);
    const lines = scene.add.graphics(); c.add(lines);
    const bandH = Math.round(H * 0.34), y1 = Math.round(H * 0.12), y2 = H - y1 - bandH;
    const band = (y, col, fromRight) => {   // slanted bands, like the Sinnoh gym-leader intros
      const g = scene.add.graphics(), k = 26, P = (pts) => pts.map(([x, yy]) => new Phaser.Geom.Point(x, yy));
      g.fillStyle(0x000000, 0.45).fillPoints(P([[k + 6, 6], [W + 66, 6], [W + 66 - k, bandH + 6], [6, bandH + 6]]), true);
      g.fillStyle(col, 1).fillPoints(P([[k, 0], [W + 60, 0], [W + 60 - k, bandH], [0, bandH]]), true);
      g.fillStyle(0xffffff, 0.22).fillPoints(P([[k - 1, 4], [W + 60, 4], [W + 60, 7], [k - 2, 7]]), true).fillPoints(P([[2, bandH - 7], [W + 60, bandH - 7], [W + 60, bandH - 4], [1, bandH - 4]]), true);
      g.setPosition(fromRight ? W : -W - 60, y); c.add(g); return g; };
    const top = band(y1, o.leader ? 0xc8402a : 0x3a6a9a, true), bot = band(y2, 0x3a8a4a, false);
    const face = (key, x, y, flip) => { const t = faceTex(scene, key); if (!t) return null; const f = scene.add.image(x, y, t).setDisplaySize(bandH - 10, bandH - 10).setFlipX(!!flip); c.add(f); return f; };
    const foe = face(o.foe, W + 80, y1 + bandH / 2, true), me = face(o.me, -80, y2 + bandH / 2, false);
    const nm = text(scene, W + 10, y1 + bandH - 34, ((o.cls ? o.cls + " " : "") + o.name).toUpperCase(), { color: 0xffffff, shadow: 0x000000, align: "right" }).setScale(1.5); c.add(nm);
    const pn = text(scene, -200, y2 + 14, ((MR.G && MR.G.name) || "").toUpperCase(), { color: 0xffffff, shadow: 0x000000 }).setScale(1.5); c.add(pn);
    const vs = text(scene, W / 2, H / 2 - 16, "VS", { color: 0xffe040, shadow: 0x802000, align: "center" }).setScale(6).setAlpha(0); c.add(vs);
    let t = 0; const ev = scene.time.addEvent({ delay: 16, loop: true, callback: () => { t += 1; lines.clear(); for (let i = 0; i < 26; i++) { const yy = (i * 37) % H, xx = ((i * 113 + t * (14 + (i % 5) * 4)) % (W + 120)) - 60; lines.fillStyle(0xffffff, 0.08 + (i % 3) * 0.04).fillRect(W - xx, yy, 40 + (i % 4) * 20, 2); } } });
    MR.Audio.sfx("spot");
    const tw = (cfg) => new Promise((r) => scene.tweens.add(Object.assign({ onComplete: r }, cfg)));
    await Promise.all([tw({ targets: top, x: -30, duration: 260, ease: "Cubic.easeOut" }), tw({ targets: bot, x: -30, duration: 260, ease: "Cubic.easeOut" })]);
    await Promise.all([foe && tw({ targets: foe, x: W - bandH / 2 - 20, duration: 280, ease: "Back.easeOut" }), me && tw({ targets: me, x: bandH / 2 + 20, duration: 280, ease: "Back.easeOut" }),
      tw({ targets: nm, x: W - bandH - 34, duration: 280, ease: "Cubic.easeOut" }), tw({ targets: pn, x: bandH + 44, duration: 280, ease: "Cubic.easeOut" })]);
    vs.setAlpha(1); MR.Audio.sfx("evolve"); await tw({ targets: vs, scale: 3.2, duration: 240, ease: "Back.easeOut" });
    scene.tweens.add({ targets: vs, scale: 3.5, duration: 300, yoyo: true, repeat: 2 });
    await MR.Wait.ms(1100);
    const flash = scene.add.rectangle(0, 0, W, H, 0xffffff, 0).setOrigin(0); c.add(flash); await tw({ targets: flash, fillAlpha: 1, duration: 160 });
    ev.remove(); c.destroy();
  }

  // ---- menu ----
  // items: strings or {label, disabled, right}. Returns index or -1 (cancel).
  async function menu(scene, o) {
    const items = o.items.map((it) => (typeof it === "string" ? { label: it } : it));
    const cols = o.cols || 1, rowH = o.rowH || 18, colW = o.colW || 0;
    const w = o.w || Math.max(...items.map((i) => measure(i.label) + (i.right ? measure(i.right) + 16 : 0))) + 40 + (cols - 1) * colW;
    const rows = Math.ceil(items.length / cols), h = o.h || rows * rowH + 16;
    const x = o.x ?? MR.W - w - 4, y = o.y ?? MR.H - h - 4;
    const c = scene.add.container(0, 0).setDepth(o.depth ?? 1100).setScrollFactor(0);
    const g = windowG(scene, x, y, w, h, o.style || "default"); c.add(g);
    const pos = (i) => [x + 22 + (i % cols) * (colW || (w - 20) / cols), y + 8 + Math.floor(i / cols) * rowH];
    const labels = items.map((it, i) => { const [tx, ty] = pos(i); const t = text(scene, tx, ty, it.label, { color: it.disabled ? COL.gray : COL.text }); c.add(t);
      if (it.right) { const r = text(scene, x + w - 12, ty, it.right, { align: "right" }); c.add(r); }
      const z = scene.add.zone(tx - 14, ty - 2, (colW || (w - 20) / cols), rowH).setOrigin(0).setInteractive(); z.on("pointerdown", () => { tapIdx = i; }); c.add(z); return t; });
    const cur = text(scene, 0, 0, "▶", { color: COL.text }); c.add(cur);
    let idx = MR.clamp(o.start || 0, 0, items.length - 1), tapIdx = null, result = null;
    // o.panel: in portrait on a phone, battles show this menu as big buttons on the touch panel under the game (55b_touch_battle.js)
    const P = o.panel && MR.BattlePanel ? MR.BattlePanel.open(o.panel, items, { cancel: o.cancel, start: idx }) : null;
    const place = () => { const [tx, ty] = pos(idx); cur.setPosition(tx - 12, ty); MR.UI.cur = idx; if (P) P.cursor(idx); if (o.onMove) o.onMove(idx); };
    place();
    await MR.Wait.frame();
    while (result === null) {
      if (o.abort && o.abort()) { result = -2; break; }
      if (P) {   // the panel shows it: hide the small copy on the game, and take the panel's tap as the answer
        const on = P.on(); c.setVisible(!on); (o.extra || []).forEach((e) => e.setVisible(!on));
        const pick = P.take();
        if (pick === -1) { if (o.cancel !== false) { result = -1; MR.Audio.sfx("cancel"); break; } }
        else if (pick !== null) { if (pick !== idx) { idx = pick; place(); } if (!items[idx].disabled) { result = idx; MR.Audio.sfx("select"); break; } MR.Audio.sfx("bump"); }
      }
      let moved = false;
      if (MR.Input.repeat("down")) { idx = (idx + cols) % (rows * cols); if (idx >= items.length) idx = idx % cols; moved = true; }
      else if (MR.Input.repeat("up")) { idx = idx - cols; if (idx < 0) { idx += rows * cols; if (idx >= items.length) idx -= cols; } moved = true; }
      else if (cols > 1 && MR.Input.repeat("right")) { idx = idx % cols === cols - 1 ? idx - cols + 1 : Math.min(items.length - 1, idx + 1); moved = true; }
      else if (cols > 1 && MR.Input.repeat("left")) { idx = idx % cols === 0 ? Math.min(items.length - 1, idx + cols - 1) : idx - 1; moved = true; }
      if (moved) { MR.Audio.sfx("move"); place(); }
      if (tapIdx !== null) { if (tapIdx !== idx) { idx = tapIdx; place(); } if (!items[idx].disabled) { result = idx; MR.Audio.sfx("select"); } tapIdx = null; }
      else if (MR.Input.pressed.a) { if (!items[idx].disabled) { result = idx; MR.Audio.sfx("select"); } else MR.Audio.sfx("bump"); }
      else if (MR.Input.pressed.b && o.cancel !== false) { result = -1; MR.Audio.sfx("cancel"); }
      await MR.Wait.frame();
    }
    if (P) { P.close(); c.setVisible(true); (o.extra || []).forEach((e) => e.setVisible(true)); }
    if (!o.keep) c.destroy(); else MR.UI.kept = c;
    MR.Input.clear();
    return result;
  }
  const yesNo = (scene, o = {}) => menu(scene, Object.assign({ items: ["YES", "NO"], x: MR.W - 70, y: MR.H - 56 - 48, w: 66 }, o)).then((i) => i === 0);

  async function number(scene, o) {
    let n = o.min || 1; const max = o.max || 99, w = 120, h = 34, x = o.x ?? MR.W - w - 4, y = o.y ?? MR.H - 56 - h - 4;
    const c = scene.add.container(0, 0).setDepth(1200).setScrollFactor(0); c.add(windowG(scene, x, y, w, h));
    const t = text(scene, x + 12, y + 9, ""), pr = text(scene, x + w - 12, y + 9, "", { align: "right" }); c.add([t, pr]);
    const draw = () => { t.setText("×" + String(n).padStart(2, "0")); pr.setText(o.price ? "$" + n * o.price : ""); };
    draw(); await MR.Wait.frame();
    let res = null;
    while (res === null) {
      if (MR.Input.repeat("up")) { n = n >= max ? 1 : n + 1; draw(); MR.Audio.sfx("move"); }
      if (MR.Input.repeat("down")) { n = n <= 1 ? max : n - 1; draw(); MR.Audio.sfx("move"); }
      if (MR.Input.repeat("right")) { n = Math.min(max, n + 10); draw(); }
      if (MR.Input.repeat("left")) { n = Math.max(1, n - 10); draw(); }
      if (MR.Input.pressed.a || MR.UI.tapped) { res = n; MR.UI.tapped = false; MR.Audio.sfx("select"); }
      else if (MR.Input.pressed.b) res = -1;
      await MR.Wait.frame();
    }
    c.destroy(); MR.Input.clear(); return res;
  }

  // HP bar graphics: draws into g at x,y width w
  function hpBar(g, x, y, w, frac) {
    g.fillStyle(0x404048, 1).fillRect(x, y, w + 4, 6);
    g.fillStyle(0x606068, 1).fillRect(x + 1, y + 1, w + 2, 4);
    const c = frac > 0.5 ? 0x48d060 : frac > 0.2 ? 0xf0c030 : 0xe04040;
    g.fillStyle(c, 1).fillRect(x + 2, y + 1, Math.max(0, Math.round(w * frac)), 4);
    g.fillStyle(0xffffff, 0.35).fillRect(x + 2, y + 1, Math.max(0, Math.round(w * frac)), 1);
  }
  function typeBadge(scene, x, y, type, c) {
    const T = MR.TYPES[type]; const w = 46;
    const g = scene.add.graphics(); g.fillStyle(Phaser.Display.Color.HexStringToColor(T.color).color, 1).fillRoundedRect(x, y, w, 13, 3);
    g.lineStyle(1, 0x000000, 0.35).strokeRoundedRect(x, y, w, 13, 3);
    const t = text(scene, x + w / 2, y + 2, T.name.toUpperCase(), { font: "small", color: 0xffffff, shadow: 0x000000, align: "center" });
    if (c) c.add([g, t]); return [g, t];
  }

  // ---- location banner: a wooden sign that drops in at the top-left when you cross into a new area ----
  let banner = null;
  function locationBanner(scene, name) {
    if (banner) { banner.destroy(); banner = null; }
    const w = Math.max(96, measure(name) + 28), h = 26, c = scene.add.container(4, -h - 4).setDepth(950).setScrollFactor(0);
    c.add(windowG(scene, 0, 0, w, h, "sign"));
    c.add(text(scene, w / 2, 6, name, { align: "center", color: 0x4a2e14, shadow: 0xe0c890 }));
    banner = c;
    scene.tweens.add({ targets: c, y: 4, duration: 260, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: c, y: -h - 4, delay: 2260, duration: 260, ease: "Quad.easeIn", onComplete: () => { if (banner === c) banner = null; c.destroy(); } });
  }

  return { locationBanner, COL, registerFonts, measure, Text, text, windowG, TextBox, menu, yesNo, number, hpBar, typeBadge, tapped: false, versus, faceTex, speakerFace, npcFace: null, talkFace: null };
})();
