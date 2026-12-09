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
  function registerFonts(scene) {
    for (const [key, f] of Object.entries(MR.FONTS)) {
      const variants = [[key, f.png]]; if (f.shadowPng) variants.push([key + "_sh", f.shadowPng]);
      for (const [k] of variants) {
        const tex = scene.textures.get(k), frame = tex.get();
        let xml = `<font><info face="${k}" size="${f.lineHeight}"/><common lineHeight="${f.lineHeight}" scaleW="${frame.width}" scaleH="${frame.height}"/><chars>`;
        for (const [ch, [x, y, w, h, adv]] of Object.entries(f.glyphs)) xml += `<char id="${ch.codePointAt(0)}" x="${x}" y="${y}" width="${w}" height="${h}" xoffset="0" yoffset="0" xadvance="${adv}"/>`;
        xml += "</chars></font>";
        const doc = new DOMParser().parseFromString(xml, "text/xml");
        const data = Phaser.GameObjects.BitmapText.ParseXMLBitmapFont(doc, frame, 0, 0, tex);
        scene.cache.bitmapFont.add(k, { data, texture: k, frame: null });
      }
    }
  }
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
      if (sh !== null && MR.FONTS[this.font].shadowPng) { this.sh = scene.add.bitmapText(0, 0, this.font + "_sh", str).setTint(sh); this.add(this.sh); }
      else if (sh !== null) { this.sh = scene.add.bitmapText(1, 1, this.font, str).setTint(sh); this.add(this.sh); }
      this.body = scene.add.bitmapText(0, 0, this.font, str).setTint(color); this.add(this.body);
      this.str = str; scene.add.existing(this);
      if (o.align === "right") this.setOrigin1(1); else if (o.align === "center") this.setOrigin1(0.5);
    }
    setOrigin1(ox) { this._ox = ox; this.sh && this.sh.setOrigin(ox, 0); this.body.setOrigin(ox, 0); return this; }
    setText(s) { s = String(s); if (s === this.str) return this; this.str = s; this.body.setText(s); if (this.sh) this.sh.setText(s); return this; }
    setColor(c, sh) { this.body.setTint(c); if (this.sh && sh !== undefined) this.sh.setTint(sh); return this; }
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
      this.hide();
    }
    show() { this.c.setVisible(true); return this; }
    hide() { this.c.setVisible(false); return this; }
    destroy() { this.c.destroy(); }
    setStyle(style) { windowG(this.scene, this.x, this.y, this.w, this.h, style, this.g); }
    // say: pages of 2 lines. opts.auto = ms to wait before auto-advancing (battle); opts.keep = leave the last page up
    async say(str, opts = {}) {
      this.show(); if (MR.BUILD.debug) (MR.textLog = MR.textLog || []).push(str);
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
    const place = () => { const [tx, ty] = pos(idx); cur.setPosition(tx - 12, ty); MR.UI.cur = idx; if (o.onMove) o.onMove(idx); };
    place();
    await MR.Wait.frame();
    while (result === null) {
      if (o.abort && o.abort()) { result = -2; break; }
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
  return { COL, registerFonts, measure, Text, text, windowG, TextBox, menu, yesNo, number, hpBar, typeBadge, tapped: false };
})();
