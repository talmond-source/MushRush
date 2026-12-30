// Battle move animations. Every move in MR.MOVES has its own recipe in MR.MOVE_FX, built from the MR.MoveFx toolkit below.
// Everything is drawn from generated textures and Graphics in real colours (no tint), so it looks the same with WebGL
// (iPhone, most Chromebooks) and with Phaser's Canvas fallback. Particle counts stay small so school Chromebooks keep 60 fps.
// A recipe is `async (f) => {...}`: it resolves when the hit lands; fading tails may run on while the HP bar drops.

const R = (a) => (Math.random() - 0.5) * 2 * a;
const mix = (a, b, k) => {
  const ch = (c, s) => (c >> s) & 255, m = (s) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k);
  return (m(16) << 16) | (m(8) << 8) | m(0);
};
const lite = (c, k) => mix(c, 0xffffff, k), dark = (c, k) => mix(c, 0x000000, k);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------- generated textures: MR.FxTex.get(scene, shape, colour) -> texture key ----------
const SHAPES = {
  dot: [3, 3, (g, c) => g.fillStyle(c).fillRect(0, 0, 3, 3)],
  soft: [9, 9, (g, c) => { g.fillStyle(c, 0.3).fillCircle(4.5, 4.5, 4.5); g.fillStyle(c, 0.65).fillCircle(4.5, 4.5, 3.3); g.fillStyle(lite(c, 0.35), 1).fillCircle(4.5, 4.5, 2); }],
  glow: [48, 48, (g, c) => { for (let r = 24; r > 0; r -= 2) g.fillStyle(c, 0.075).fillCircle(24, 24, r); g.fillStyle(lite(c, 0.6), 0.5).fillCircle(24, 24, 5); }],
  spore: [5, 5, (g, c) => { g.fillStyle(dark(c, 0.35)).fillCircle(2.5, 2.5, 2.5); g.fillStyle(c).fillCircle(2.5, 2.5, 1.6); }],
  drop: [6, 9, (g, c) => { g.fillStyle(c).fillCircle(3, 6, 3).fillTriangle(3, 0, 0.6, 5, 5.4, 5); g.fillStyle(lite(c, 0.6)).fillRect(1, 5, 1, 2); }],
  cube: [6, 6, (g, c) => { g.fillStyle(c).fillRect(0, 0, 6, 6); g.fillStyle(lite(c, 0.3)).fillRect(0, 0, 6, 2); g.fillStyle(dark(c, 0.35)).fillRect(4, 2, 2, 4); }],
  chip: [7, 4, (g, c) => { g.fillStyle(c).fillRect(0, 1, 7, 2).fillRect(1, 0, 4, 1); g.fillStyle(dark(c, 0.3)).fillRect(2, 3, 4, 1); g.fillStyle(lite(c, 0.3)).fillRect(1, 1, 3, 1); }],
  flame: [8, 13, (g, c) => { g.fillStyle(c).fillCircle(4, 9, 4).fillTriangle(4, 0, 0.2, 8, 7.8, 8); g.fillStyle(0xffd040).fillCircle(4, 10, 2.3).fillTriangle(4, 4, 1.8, 10, 6.2, 10); g.fillStyle(0xfff6c0).fillRect(3, 9, 2, 2); }],
  leaf: [8, 5, (g, c) => { g.fillStyle(c).fillEllipse(4, 2.5, 8, 5); g.fillStyle(dark(c, 0.35)).fillRect(1, 2, 6, 1); }],
  fly: [8, 6, (g, c) => { g.fillStyle(0xdde8ff, 0.75).fillEllipse(2.5, 1.8, 4, 3).fillEllipse(5.5, 1.8, 4, 3); g.fillStyle(c).fillEllipse(4, 4, 6, 3.4); g.fillStyle(0xa02818).fillRect(6, 3, 1, 1); }],
  ring: [32, 32, (g, c) => g.lineStyle(2, c, 1).strokeCircle(16, 16, 14)],
  streak: [2, 10, (g, c) => { g.fillStyle(c).fillRect(0, 0, 2, 10); g.fillStyle(lite(c, 0.5)).fillRect(0, 0, 2, 3); }],
  plate: [10, 10, (g, c) => { const p = [[5, 0], [10, 2.5], [10, 7.5], [5, 10], [0, 7.5], [0, 2.5]].map(([x, y]) => ({ x, y })); g.fillStyle(c).fillPoints(p, true); g.lineStyle(1, dark(c, 0.35)).strokePoints(p, true); g.fillStyle(lite(c, 0.35)).fillRect(3, 2, 3, 1); }],
  star: [7, 7, (g, c) => { g.fillStyle(c).fillRect(3, 0, 1, 7).fillRect(0, 3, 7, 1); g.fillStyle(lite(c, 0.6)).fillRect(2, 2, 3, 3); }],
  z: [7, 7, (g, c) => { g.fillStyle(c).fillRect(0, 0, 7, 1).fillRect(0, 6, 7, 1); for (let i = 1; i < 6; i++) g.fillRect(6 - i, i, 1, 1); }],
  crystal: [5, 7, (g, c) => { g.fillStyle(c).fillTriangle(2.5, 0, 0, 3.5, 5, 3.5).fillTriangle(0, 3.5, 5, 3.5, 2.5, 7); g.fillStyle(lite(c, 0.6)).fillRect(1, 2, 2, 2); }],
  flake: [9, 9, (g, c) => { g.fillStyle(c).fillRect(4, 0, 1, 9).fillRect(0, 4, 9, 1); for (const [x, y] of [[2, 2], [6, 2], [2, 6], [6, 6], [1, 1], [7, 1], [1, 7], [7, 7]]) g.fillRect(x, y, 1, 1); }],
  bubble: [7, 7, (g, c) => { g.lineStyle(1, c, 1).strokeCircle(3.5, 3.5, 3); g.fillStyle(0xffffff).fillRect(2, 2, 1, 1); }],
  puff: [24, 16, (g, c) => { for (const [x, y, r] of [[8, 9, 6], [14, 7, 7], [18, 10, 5], [12, 11, 5]]) g.fillStyle(c, 0.45).fillCircle(x, y, r); g.fillStyle(lite(c, 0.25), 0.4).fillCircle(13, 7, 4); }],
  blob: [14, 12, (g, c) => { for (const [x, y, r] of [[6, 7, 5], [9, 5, 4], [8, 8, 4], [4, 5, 3]]) g.fillStyle(c).fillCircle(x, y, r); g.fillStyle(lite(c, 0.3)).fillCircle(7, 4, 1.5); }],
  cell: [9, 9, (g, c) => { g.fillStyle(c, 0.8).fillCircle(4.5, 4.5, 4); g.lineStyle(1, dark(c, 0.3)).strokeCircle(4.5, 4.5, 4); g.fillStyle(dark(c, 0.45)).fillCircle(4.5, 4.5, 1.5); }],
  worm: [11, 4, (g, c) => { g.fillStyle(c); for (let x = 0; x < 11; x++) g.fillRect(x, Math.round(1.5 + Math.sin(x * 0.9) * 1.4), 1, 1); }],
  band: [16, 6, (g, c) => { g.fillStyle(c).fillEllipse(8, 3, 16, 6); g.fillStyle(lite(c, 0.25)).fillRect(2, 1, 12, 1); g.fillStyle(dark(c, 0.35)); for (let x = 2; x < 14; x += 2) g.fillRect(x, 4, 1, 1); }],
  // a bracket fungus seen from the front: half disc with growth zones, attached on its left edge
  bracket: [20, 14, (g, c) => { for (let i = 0; i < 4; i++) { g.fillStyle(i % 2 ? lite(c, 0.15) : dark(c, 0.1 * i)).slice(0, 7, 20 - i * 4.5, -Math.PI / 2, Math.PI / 2, false).fillPath(); } g.fillStyle(lite(c, 0.45)).fillRect(0, 12, 18, 2); }],
  // the destroying angel: pure white cap, skirt-like ring on the stem and a cup (volva) at the base
  angel: [16, 24, (g, c) => { g.fillStyle(c).fillEllipse(8, 5, 15, 9).fillRect(6, 5, 4, 16); g.fillStyle(lite(c, 0.4)).fillEllipse(8, 11, 8, 3); g.fillStyle(dark(c, 0.12)).fillEllipse(8, 22, 9, 4); g.fillStyle(0xffffff).fillRect(4, 2, 4, 1); }],
  // a round mold colony: dark centre, coloured ring, fuzzy white edge of new hyphae
  colony: [13, 13, (g, c) => { g.fillStyle(0xf0f4f0, 0.55).fillCircle(6.5, 6.5, 6.5); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2; g.fillStyle(0xffffff, 0.7).fillRect(6 + Math.cos(a) * 5.5, 6 + Math.sin(a) * 5.5, 1, 1); } g.fillStyle(c).fillCircle(6.5, 6.5, 4.6); g.fillStyle(dark(c, 0.45)).fillCircle(6.5, 6.5, 2.2); }],
  // a chain of conidia (asexual mold spores), budded one after another off a stalk
  chain: [5, 13, (g, c) => { for (let j = 0; j < 4; j++) { g.fillStyle(j % 2 ? lite(c, 0.2) : c).fillCircle(2.5, 2 + j * 3, 2); } g.fillStyle(dark(c, 0.4)).fillRect(2, 12, 1, 1); }],
  egg: [14, 16, (g, c) => { g.fillStyle(c).fillEllipse(7, 9, 14, 14); g.lineStyle(1, dark(c, 0.25)).strokeEllipse(7, 9, 14, 14); g.fillStyle(0xffffff, 0.8).fillRect(3, 5, 2, 3); }],
};
MR.FxTex = {
  get(scene, shape, col) {
    if (Array.isArray(col)) col = col[Math.floor(Math.random() * col.length)];
    const key = `fx_${shape}_${col.toString(16)}`;
    if (!scene.textures.exists(key)) {
      const [w, h, draw] = SHAPES[shape], g = scene.make.graphics({ add: false });
      draw(g, col); g.generateTexture(key, w, h); g.destroy();
    }
    return key;
  },
};

// Where the painted mushroom actually sits inside its texture (sprites have transparent margins), as fractions 0..1.
const BOUNDS = {};
MR.FxBounds = (scene, key) => {
  if (BOUNDS[key]) return BOUNDS[key];
  let b = { l: 0, r: 1, t: 0, b: 1 };
  try {
    const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const cx = cv.getContext("2d"); cx.drawImage(src, 0, 0);
    const d = cx.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0 && y1 > y0) b = { l: x0 / w, r: (x1 + 1) / w, t: y0 / h, b: (y1 + 1) / h };
  } catch (e) { /* no canvas (tests) or tainted image: use the whole texture */ }
  return (BOUNDS[key] = b);
};

// ---------- the toolkit ----------
MR.MoveFx = class {
  constructor(scene, side, mv, o = {}) {
    const S = this.s = scene;
    this.mv = mv; this.miss = !!o.miss; this.blocked = !!o.protect;
    this.k = S.fast ? 0.55 : 1;
    // o.target: which slot the move hits (the double battle has four; single battles leave it out)
    this.A = S.sprOf(side); this.T = S.sprOf(o.target || (side[0] === "p" ? "f" : "p"));
    this.dir = side[0] === "p" ? 1 : -1;
    const base = (s) => (S.baseOf ? S.baseOf(s) : s === S.meSpr ? S.ME : S.FOE);
    this.baseA = { x: base(this.A).x, y: base(this.A).y, sx: this.A.scaleX || 1, sy: this.A.scaleY || 1 };
    this.baseT = { x: base(this.T).x, y: base(this.T).y, sx: this.T.scaleX || 1, sy: this.T.scaleY || 1 };
    // size and feet of the painted part of each sprite (origin is bottom-centre)
    const box = (s, b) => { const k = s.texture && s.texture.key ? MR.FxBounds(scene, s.texture.key) : { l: 0, r: 1, t: 0, b: 1 }, W = s.displayWidth || 40, H = s.displayHeight || 40;
      return { w: Math.max(14, W * (k.r - k.l) / 2), h: Math.max(24, H * (k.b - k.t)), x: b.x + W * ((k.l + k.r) / 2 - 0.5), y: b.y - H * (1 - k.b) }; };
    const ba = box(this.A, this.baseA), bt = box(this.T, this.baseT);
    this.ah = ba.h; this.th = bt.h; this.aw = ba.w; this.tw = bt.w;
    this.af = { x: ba.x, y: ba.y }; this.tf = { x: bt.x, y: bt.y }; this.tops = { A: { x: ba.x, y: ba.y - ba.h }, T: { x: bt.x, y: bt.y - bt.h } };
    this.a = { x: this.af.x, y: this.af.y - this.ah * 0.45 }; this.t = { x: this.tf.x, y: this.tf.y - this.th * 0.45 };
    // On the short web screen the text box hides the lower part of the player's mushroom, so effects aimed at it go to the part you can see.
    const vis = MR.BH - 58;   // top edge of the text box, in stage coordinates
    for (const [c, f, h] of [[this.a, this.af, this.ah], [this.t, this.tf, this.th]]) if (f.y > vis) { c.y = Math.min(c.y, (f.y - h + vis) / 2); f.y = vis; }
    this.top = -S.OY;
    this.col = mv.type ? Phaser.Display.Color.HexStringToColor(MR.TYPES[mv.type].color).color : 0xe8e8e8;
    this.objs = []; this.sprTweens = []; this.cleanups = [];
    this.tside = o.target || (side[0] === "p" ? "f" : "p");
  }
  async play() {
    const recipe = MR.MOVE_FX[this.mv.id] || MR.MOVE_FX._default;
    try { await recipe(this); } catch (e) { console.error("move fx", this.mv.id, e); }
    for (const c of this.cleanups) { try { c(); } catch (e) { console.error("move fx cleanup", this.mv.id, e); } }
    this.settle();
    const objs = this.objs; this.s.time.delayedCall(1600, () => objs.forEach((o) => o.scene && o.destroy()));
  }
  // put both mushrooms back exactly where they stand, whatever tweens were still running on them
  settle() {
    this.sprTweens.forEach((t) => { if (t.isPlaying && t.isPlaying()) t.stop(); });
    for (const [s, b] of [[this.A, this.baseA], [this.T, this.baseT]]) if (s.visible) s.setPosition(b.x, b.y).setScale(b.sx, b.sy);
    this.resumeSway(this.A);
  }
  // ---- basics ----
  ms(t) { return Math.max(16, t * this.k); }
  wait(t) { return new Promise((r) => this.s.time.delayedCall(this.ms(t), r)); }
  sfx(n) { MR.Audio.sfx(n); }
  img(shape, col, x, y, o = {}) {
    const i = this.s.add.image(x, y, MR.FxTex.get(this.s, shape, col)).setDepth(o.depth || 70).setScale(o.scale || 1).setAlpha(o.alpha == null ? 1 : o.alpha);
    if (o.angle) i.setAngle(o.angle);
    if (o.add) i.setBlendMode(Phaser.BlendModes.ADD);
    if (o.ox != null) i.setOrigin(o.ox, o.oy);
    this.objs.push(i); return i;
  }
  // a Promise tween; durations/delays scale with Fast animations; `kill` destroys the targets at the end
  anim(targets, cfg) {
    return new Promise((res) => {
      const c = Object.assign({}, cfg), kill = c.kill; delete c.kill;
      c.duration = this.ms(cfg.duration || 400);
      for (const k of ["delay", "hold", "repeatDelay"]) if (cfg[k]) c[k] = this.ms(cfg[k]);
      c.targets = targets;
      c.onComplete = () => { if (kill) [].concat(targets).forEach((t) => t.scene && t.destroy()); if (cfg.onComplete) cfg.onComplete(); res(targets); };
      const t = this.s.tweens.add(c);
      if ([].concat(targets).some((x) => x === this.A || x === this.T)) this.sprTweens.push(t);
    });
  }
  // a Graphics object redrawn every frame with fn(g, k), k going 0..1. Resolves with g (kept only with keep:true).
  draw(dur, fn, o = {}) {
    const g = this.s.add.graphics().setDepth(o.depth || 70); this.objs.push(g);
    // The Canvas renderer throws on a negative arc radius (even -1e-15 from float rounding) and that stops the game, so clamp them.
    const arc = g.arc, slice = g.slice;
    g.arc = (x, y, r, a0, a1, acw, ov) => arc.call(g, x, y, r > 0 ? r : 0, a0, a1, acw, ov);
    g.slice = (x, y, r, a0, a1, acw, ov) => slice.call(g, x, y, r > 0 ? r : 0, a0, a1, acw, ov);
    if (o.add) g.setBlendMode(Phaser.BlendModes.ADD);
    const st = { k: 0 };
    return this.anim(st, { k: 1, duration: dur, delay: o.delay, ease: o.ease || "Linear", onUpdate: () => { g.clear(); fn(g, st.k); } })
      .then(() => { if (!o.keep) { g.destroy(); return null; } return g; });
  }
  fade(o, dur = 250) { return o ? this.anim(o, { alpha: 0, duration: dur, kill: true }) : Promise.resolve(); }
  // ---- particles ----
  // one particle from p to q: arc (bulges up), swirl {r, turns}, spin, aim (points along its path), trail, toScale, fade
  proj(shape, col, p, q, o = {}) {
    const i = this.img(shape, col, p.x, p.y, o); i.setVisible(!o.delay);
    const s0 = o.scale || 1, sw = o.swirl, ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90, st = { k: 0 };
    if (o.aim) i.setAngle(ang);
    let last = 0;
    return this.anim(st, { k: 1, duration: o.dur || 320, delay: o.delay, ease: o.ease || "Quad.in", onStart: () => i.setVisible(true), onUpdate: () => {
      const k = st.k; let x = p.x + (q.x - p.x) * k, y = p.y + (q.y - p.y) * k - Math.sin(k * Math.PI) * (o.arc || 0);
      if (sw) { const a = k * sw.turns * Math.PI * 2 + (sw.ph || 0), r = sw.r * Math.sin(k * Math.PI); x += Math.cos(a) * r; y += Math.sin(a) * r * 0.6; }
      i.setPosition(x, y);
      if (o.spin) i.angle += o.spin;
      if (o.toScale) i.setScale(s0 + (o.toScale - s0) * k);
      if (o.fade) i.setAlpha((o.alpha == null ? 1 : o.alpha) * (1 - k * 0.8));
      if (o.trail && k - last > 0.07) { last = k; const t = this.img(o.trailShape || shape, o.trailCol || col, x, y, { scale: i.scaleX * 0.7, alpha: 0.6, depth: (o.depth || 70) - 1, add: o.add }); this.anim(t, { alpha: 0, scale: 0.1, duration: 260, kill: true }); }
    } }).then(() => { if (o.keep) return i; i.destroy(); return null; });
  }
  // n particles in a row from p to q, scattered by `spread`
  stream(shape, col, p, q, o = {}) {
    const n = o.n || 8, ps = [], sp = o.spread || 10;
    for (let j = 0; j < n; j++) ps.push(this.proj(shape, col, { x: p.x + R(o.src || 3), y: p.y + R(o.src || 3) }, { x: q.x + R(sp), y: q.y + R(sp * 0.8) },
      Object.assign({}, o, { delay: (o.delay || 0) + j * (o.every || 40), scale: (o.scale || 1) * (0.75 + Math.random() * 0.5), keep: false })));
    return Promise.all(ps);
  }
  // radial burst; a0/arcw limit the fan, grav adds a fall, rot/spin tumble the pieces
  burst(shape, col, at, o = {}) {
    const n = o.n || 10, ps = [], a0 = o.a0 == null ? 0 : o.a0, aw = o.arcw == null ? Math.PI * 2 : o.arcw;
    for (let j = 0; j < n; j++) {
      const a = a0 + aw * (j + Math.random() * 0.7) / n, r = (o.r || 30) * (0.55 + Math.random() * 0.6);
      const i = this.img(shape, col, at.x, at.y, { scale: (o.scale || 1) * (0.7 + Math.random() * 0.6), depth: o.depth, add: o.add, alpha: o.alpha, angle: o.rot ? Math.random() * 360 : 0 });
      i.setVisible(!o.delay);
      ps.push(this.anim(i, { x: at.x + Math.cos(a) * r, y: { value: at.y + Math.sin(a) * r * (o.flat || 1) + (o.grav || 0), ease: o.grav ? "Quad.in" : "Quad.out" }, alpha: 0,
        angle: o.spin ? i.angle + R(o.spin) : i.angle, duration: (o.dur || 450) * (0.8 + Math.random() * 0.4), delay: o.delay, ease: "Quad.out", onStart: () => i.setVisible(true), kill: true }));
    }
    return Promise.all(ps);
  }
  // soft puffs that swell in place and drift away
  cloud(shape, col, at, o = {}) {
    const n = o.n || 8, d = o.dur || 700, ps = [];
    for (let j = 0; j < n; j++) ps.push((async () => {
      const s = (o.scale || 1) * (0.8 + Math.random() * 0.6);
      const i = this.img(shape, col, at.x + R(o.w || 24), at.y + R(o.h || 14), { scale: s * 0.4, alpha: 0, depth: o.depth, add: o.add });
      await this.anim(i, { alpha: o.alpha == null ? 0.85 : o.alpha, scale: s, x: i.x + (o.dx || 0) * 0.5 + R(4), y: i.y + (o.dy || 0) * 0.5 + R(3), duration: d * 0.45, delay: j * (o.every || 30), ease: "Sine.out" });
      await this.anim(i, { alpha: 0, scale: s * 1.3, x: i.x + (o.dx || 0) * 0.5, y: i.y + (o.dy || 0) * 0.5 - (o.rise || 0), duration: d * 0.55, delay: o.hold || 0, kill: true });
    })());
    return Promise.all(ps);
  }
  // things falling from y0 to y1 across a band x±w; slant skews the fall sideways
  fall(shape, col, o) {
    const ps = [], sl = o.slant || 0;
    for (let j = 0; j < (o.n || 10); j++) {
      const x = o.x + R(o.w), y1 = o.y1 + R(o.jit == null ? 8 : o.jit);
      const i = this.img(shape, col, x, o.y0 + R(6), { scale: (o.scale || 1) * (0.7 + Math.random() * 0.5), alpha: o.alpha, add: o.add, depth: o.depth, angle: shape === "streak" ? -Math.atan2(sl, o.y1 - o.y0) * 180 / Math.PI : 0 });
      i.setVisible(false);
      ps.push(this.anim(i, { x: x + sl + R(o.drift || 0), y: { value: y1, ease: o.ease || "Quad.in" }, angle: o.spin ? R(240) : i.angle, duration: (o.dur || 500) * (0.85 + Math.random() * 0.3), delay: (o.delay || 0) + j * (o.every || 30), onStart: () => i.setVisible(true),
        onComplete: () => { if (o.splash) this.burst("dot", o.splash, { x: i.x, y: i.y }, { n: 3, r: 6, a0: Math.PI, arcw: Math.PI, dur: 200 }); }, kill: true }).then(() => this.anim({}, { duration: 1 })));
    }
    return Promise.all(ps);
  }
  // bubbles or motes rising out of an area; flick makes them flicker like foxfire
  rise(shape, col, at, o = {}) {
    const ps = [];
    for (let j = 0; j < (o.n || 8); j++) {
      const i = this.img(shape, col, at.x + R(o.w || 20), at.y + R(o.h || 10), { scale: (o.scale || 1) * (0.7 + Math.random() * 0.6), alpha: 0, add: o.add, depth: o.depth });
      const a = o.alpha == null ? 1 : o.alpha;
      ps.push(this.anim(i, { y: i.y - (o.dist || 26) * (0.7 + Math.random() * 0.6), x: i.x + R(o.sway || 5), alpha: { value: 0, ease: "Quad.in" }, duration: (o.dur || 500) * (0.8 + Math.random() * 0.4), delay: j * (o.every || 35),
        onStart: () => i.setAlpha(a), onUpdate: o.flick ? () => i.setAlpha(i.alpha * (0.6 + Math.random() * 0.4)) : undefined, kill: true }));
    }
    return Promise.all(ps);
  }
  // particles that appear in place over an area (cells budding, sparkles, crust plates), then fade
  pop(shape, col, at, o = {}) {
    const ps = [];
    for (let j = 0; j < (o.n || 8); j++) ps.push((async () => {
      const s = (o.scale || 1) * (0.7 + Math.random() * 0.6);
      const i = this.img(shape, col, at.x + R(o.w || 20), at.y + R(o.h || 14), { scale: 0.05, add: o.add, depth: o.depth, angle: o.rot ? Math.random() * 360 : 0 });
      i.setVisible(false);
      await this.anim(i, { scale: s, duration: 140, delay: j * (o.every || 35), ease: "Back.out", onStart: () => i.setVisible(true) });
      await this.anim(i, { alpha: 0, duration: (o.dur || 500) * 0.5, delay: (o.dur || 500) * 0.3, kill: true });
    })());
    return Promise.all(ps);
  }
  // one particle travelling along a polyline
  along(shape, col, pts, o = {}) {
    const i = this.img(shape, col, pts[0].x, pts[0].y, o); i.setVisible(!o.delay); const st = { k: 0 };
    return this.anim(st, { k: 1, duration: o.dur || 400, delay: o.delay, ease: o.ease || "Sine.inOut", onStart: () => i.setVisible(true), onUpdate: () => { const p = this.at(pts, st.k); i.setPosition(p.x, p.y); } })
      .then(() => i.destroy());
  }
  glow(at, col, o = {}) {
    const i = this.img("glow", col, at.x, at.y, { scale: (o.scale || 2) * 0.3, alpha: 0, add: true, depth: o.depth || 69 });
    return this.anim(i, { scale: o.scale || 2, alpha: { value: o.alpha == null ? 0.8 : o.alpha, duration: (o.dur || 500) * 0.35, yoyo: true, hold: (o.dur || 500) * 0.3, ease: "Sine.out" }, duration: o.dur || 500, delay: o.delay, ease: "Sine.out", kill: true });
  }
  zs(at) {
    const ps = [];
    for (let j = 0; j < 3; j++) { const z = this.img("z", 0xf0f0ff, at.x + 8 + j * 6, at.y - 8 - j * 6, { scale: 0.6 + j * 0.25 }); z.setVisible(false); ps.push(this.anim(z, { x: z.x + 10, y: z.y - 14, alpha: 0, duration: 520, delay: j * 160, onStart: () => z.setVisible(true), kill: true })); }
    return Promise.all(ps);
  }
  // ---- Graphics helpers ----
  // a wavy path p->q (looks like a hypha); returns points
  path(p, q, wig = 8, segs = 16) {
    const ph = Math.random() * 6, fr = 1.2 + Math.random() * 1.8, dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
    for (let j = 0; j <= segs; j++) { const u = j / segs, w = Math.sin(u * Math.PI) * wig * (Math.sin(u * fr * Math.PI * 2 + ph) * 0.75 + R(0.25)); pts.push({ x: p.x + dx * u + nx * w, y: p.y + dy * u + ny * w }); }
    return pts;
  }
  at(pts, k) { const n = (pts.length - 1) * clamp01(k), j = Math.min(pts.length - 2, Math.floor(n)), f = n - j; return { x: pts[j].x + (pts[j + 1].x - pts[j].x) * f, y: pts[j].y + (pts[j + 1].y - pts[j].y) * f }; }
  stroke(g, pts, k, w, col, a = 1) {
    if (k <= 0) return; const n = (pts.length - 1) * clamp01(k), j = Math.floor(n);
    g.lineStyle(w, col, a); g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= j; i++) g.lineTo(pts[i].x, pts[i].y);
    if (j < pts.length - 1) { const e = this.at(pts, k); g.lineTo(e.x, e.y); }
    g.strokePath();
  }
  // grow several paths ({pts, w, col, a, at, len}: each grows during k in [at, at+len]); resolves with g if keep
  grow(paths, o = {}) {
    return this.draw(o.dur || 450, (g, k) => { for (const P of paths) this.stroke(g, P.pts, (k - (P.at || 0)) / (P.len || 1), P.w || 1, P.col, P.a == null ? 1 : P.a); }, o);
  }
  // hyphae wound around a sprite, climbing from the ground
  coil(spr, x0, ph) {
    const pts = [], b = spr === this.T ? this.tf : this.af, h = spr === this.T ? this.th : this.ah, w = spr === this.T ? this.tw : this.aw;
    for (let j = 0; j <= 24; j++) { const u = j / 24; pts.push({ x: b.x + (x0 - b.x) * (1 - u) + Math.sin(u * 2.6 * Math.PI + ph) * w * 0.7 * u, y: b.y - 2 - u * h * 0.85 + Math.cos(u * 2.6 * Math.PI + ph) * 4 }); }
    return pts;
  }
  // short fibres spread across a sprite's body (white rot, host takeover)
  mesh(spr, col, o = {}) {
    const c = spr === this.T ? this.t : this.a, w = spr === this.T ? this.tw : this.aw, h = spr === this.T ? this.th : this.ah, paths = [];
    for (let j = 0; j < (o.n || 10); j++) { const p = { x: c.x + R(w * 0.7), y: c.y + R(h * 0.4) }, a = Math.random() * Math.PI * 2, L = 8 + Math.random() * 14; paths.push({ pts: this.path(p, { x: p.x + Math.cos(a) * L, y: p.y + Math.sin(a) * L }, 3, 6), w: o.w || 1, col, at: Math.random() * 0.4, len: 0.6 }); }
    return this.grow(paths, { dur: o.dur || 450, keep: o.keep });
  }
  // branching veins spreading out from a sprite's centre (amatoxin, angel's toll)
  veins(spr, col, o = {}) {
    const c = spr === this.T ? this.t : this.a, w = spr === this.T ? this.tw : this.aw, h = spr === this.T ? this.th : this.ah, paths = [];
    for (let j = 0; j < 6; j++) {
      const a = j / 6 * Math.PI * 2 + R(0.3), e = { x: c.x + Math.cos(a) * w * 0.75, y: c.y + Math.sin(a) * h * 0.42 }, pts = this.path(c, e, 4, 10);
      paths.push({ pts, w: 1.5, col, len: 0.7 });
      const m = pts[5], b = a + (Math.random() < 0.5 ? 0.7 : -0.7); paths.push({ pts: this.path(m, { x: m.x + Math.cos(b) * 10, y: m.y + Math.sin(b) * 8 }, 2, 5), w: 1, col, at: 0.4, len: 0.5 });
    }
    return this.grow(paths, { dur: o.dur || 500, keep: true }).then((g) => this.anim(g, { alpha: 0, duration: 300, delay: o.hold || 120, kill: true }));
  }
  // network of strands on the ground around a point; inward paths end at the centre
  network(c, n, r, inward) {
    const out = [];
    for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + R(0.3), e = { x: c.x + Math.cos(a) * r * (0.7 + Math.random() * 0.4), y: c.y + Math.sin(a) * r * 0.3 }; out.push(inward ? this.path(e, c, 6, 12) : this.path(c, e, 6, 12)); }
    return out;
  }
  // strands from the attacker's feet fanning over the target (slime mold, nematode trap)
  fan(n, wig = 10) {
    const out = [];
    for (let j = 0; j < n; j++) out.push(this.path({ x: this.af.x + this.dir * 8, y: this.af.y - 3 }, { x: this.tf.x + R(this.tw * 0.7), y: this.t.y + R(this.th * 0.35) }, wig, 20));
    return out;
  }
  ripple(at, col, o = {}) {
    return this.draw(o.dur || 450, (g, k) => { for (let j = 0; j < (o.n || 1); j++) { const kk = clamp01(k * (1 + j * 0.5) - j * 0.5); if (kk <= 0) continue; const r = (o.r0 || 4) + ((o.r || 40) - (o.r0 || 4)) * kk; g.lineStyle(o.w || 2, col, 1 - kk).strokeEllipse(at.x, at.y, r * 2, r * 2 * (o.flat || 1)); } }, { ease: "Sine.out", delay: o.delay, add: o.add, depth: o.depth });
  }
  beam(p, q, col, o = {}) {
    const w = o.w || 6;
    return this.draw(o.dur || 400, (g, k) => {
      const grow = clamp01(k / 0.25), e = { x: p.x + (q.x - p.x) * grow, y: p.y + (q.y - p.y) * grow }, th = w * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3) * (0.85 + Math.random() * 0.3);
      g.lineStyle(th + 6, col, 0.25).lineBetween(p.x, p.y, e.x, e.y);
      g.lineStyle(th, col, 0.9).lineBetween(p.x, p.y, e.x, e.y);
      g.lineStyle(Math.max(1, th * 0.35), o.core || 0xffffff, 1).lineBetween(p.x, p.y, e.x, e.y);
      g.fillStyle(o.core || 0xffffff, 0.9).fillCircle(e.x, e.y, th * 0.9);
    }, { add: true });
  }
  // jagged yellow sparks flickering around a sprite (paralysis)
  zap(spr, col = 0xfff060, dur = 320) {
    const c = spr === this.T ? this.t : this.a, w = spr === this.T ? this.tw : this.aw, h = spr === this.T ? this.th : this.ah;
    return this.draw(dur, (g) => {
      g.lineStyle(1.5, col, 1);
      for (let j = 0; j < 3; j++) { let x = c.x + R(w), y = c.y - h * 0.4 + Math.random() * 6; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += R(7); y += 5 + Math.random() * 5; g.lineTo(x, y); } g.strokePath(); }
    }, { add: true });
  }
  // dizzy stars circling over a point
  swirl(at, col, dur = 450) {
    return this.draw(dur, (g, k) => { for (let j = 0; j < 4; j++) { const a = k * Math.PI * 4 + j * Math.PI / 2; g.fillStyle(col, 1 - k * 0.5).fillRect(at.x + Math.cos(a) * 16 - 1.5, at.y + Math.sin(a) * 5 - 1.5, 3, 3); } });
  }
  // drips running down a sprite and pooling at its feet
  drips(spr, col, o = {}) {
    const c = spr === this.T ? this.t : this.a, b = spr === this.T ? this.tf : this.af, w = spr === this.T ? this.tw : this.aw, h = spr === this.T ? this.th : this.ah;
    const ds = []; for (let j = 0; j < (o.n || 5); j++) ds.push({ x: c.x + R(w * 0.6), y: c.y - h * 0.35 + R(5), L: h * (0.25 + Math.random() * 0.45), d: Math.random() * 0.3 });
    return this.draw(o.dur || 500, (g, k) => {
      for (const d of ds) { const kk = clamp01((k - d.d) / 0.7), y = d.y + d.L * kk; g.fillStyle(col, 0.95).fillRect(d.x - 1, d.y, 2, y - d.y).fillCircle(d.x, y, 2); }
      if (o.puddle) g.fillStyle(col, 0.8).fillEllipse(b.x, b.y - 1, w * 1.4 * clamp01(k * 1.4), 6 * clamp01(k * 1.4));
    }, { keep: true }).then((g) => this.fade(g, 300));
  }
  // dark blotches spreading on a sprite (rot, etching)
  spots(spr, col, o = {}) {
    const c = spr === this.T ? this.t : this.a, w = spr === this.T ? this.tw : this.aw, h = spr === this.T ? this.th : this.ah, rr = o.r || [3, 7];
    const ss = []; for (let j = 0; j < (o.n || 6); j++) ss.push({ x: c.x + R(w * 0.6), y: c.y + R(h * 0.35), r: rr[0] + Math.random() * (rr[1] - rr[0]), d: Math.random() * 0.4 });
    return this.draw(o.dur || 450, (g, k) => { for (const s of ss) { const kk = clamp01((k - s.d) / 0.5), a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; if (kk > 0) { g.fillStyle(col, 0.85 * a).fillCircle(s.x, s.y, s.r * kk); g.fillStyle(dark(col, 0.4), 0.6 * a).fillCircle(s.x + 1, s.y + 1, s.r * kk * 0.5); } } });
  }
  smoke(at, o = {}) { return this.cloud("puff", [0x6a6460, 0x8a8480, 0x55504c], at, { n: o.n || 6, w: 14, h: 8, dy: -36, rise: 20, alpha: 0.55, dur: o.dur || 800, every: 60, scale: 1.1 }); }
  // flames licking up from a sprite's feet, with embers
  flames(b, o = {}) {
    const ps = [], n = o.n || 3, h = o.h || 40, d = o.dur || 520;
    for (let j = 0; j < n; j++) ps.push((async () => {
      const f = this.img("flame", j % 2 ? 0xff5a1c : 0xff7a24, b.x + (j - (n - 1) / 2) * (o.gap || 10) + R(3), b.y + 2, { ox: 0.5, oy: 1, scale: 0.3, depth: 72, add: true });
      const sy = h / 13 * (0.75 + Math.random() * 0.4), sx = sy * 0.6, st = { k: 0 };
      await this.anim(st, { k: 1, duration: d, delay: j * 40, onUpdate: () => { const e = st.k < 0.3 ? st.k / 0.3 : st.k > 0.75 ? 1 - (st.k - 0.75) / 0.25 : 1; f.setScale(sx * e * (0.85 + Math.random() * 0.3), sy * e * (0.85 + Math.random() * 0.3)); } });
      f.destroy();
    })());
    this.rise("dot", [0xffb040, 0xff6020, 0xffe080], { x: b.x, y: b.y - h * 0.5 }, { n: 8, w: (o.gap || 10) * n * 0.5, h: h * 0.3, dist: h * 0.8, dur: d, add: true, every: 40 });
    return Promise.all(ps);
  }
  dust(b, s = 1) {
    const ps = [];
    for (const side of [-1, 1]) for (let j = 0; j < 3; j++) { const p = this.img("puff", 0xd8ccb0, b.x + side * 8, b.y - 3, { scale: 0.4 * s, alpha: 0.8 }); ps.push(this.anim(p, { x: p.x + side * (18 + j * 10) * s, y: p.y - 4 - j * 3, scale: (0.8 + j * 0.2) * s, alpha: 0, duration: 380, delay: j * 40, ease: "Quad.out", kill: true })); }
    return Promise.all(ps);
  }
  // full-screen colour wash
  flash(col, a = 0.5, dur = 200) {
    const r = this.s.add.rectangle(0, this.top, MR.W, MR.H, col, 1).setOrigin(0).setDepth(65).setAlpha(0); this.objs.push(r);
    return this.anim(r, { alpha: a, duration: dur * 0.3, yoyo: true, hold: dur * 0.2, kill: true });
  }
  dim(col, a = 0.35, dur = 250) { const r = this.s.add.rectangle(0, this.top, MR.W, MR.H, col, 1).setOrigin(0).setDepth(15).setAlpha(0); this.objs.push(r); this.anim(r, { alpha: a, duration: dur }); return r; }
  undim(r, dur = 250) { return this.fade(r, dur); }
  shake(dur = 150, i = 0.006) { this.s.cameras.main.shake(this.ms(dur), i); }
  // ---- moving the mushrooms (always relative to where they stand) ----
  base(spr) { return spr === this.A ? this.baseA : this.baseT; }
  toward(spr, d) { const b = this.base(spr), o = this.base(spr === this.A ? this.T : this.A), dx = o.x - b.x, dy = (o.y - b.y) * 0.5, L = Math.hypot(dx, dy) || 1; return { x: dx / L * d, y: dy / L * d }; }
  lunge(d = 22, dur = 110, hold = 0) { const v = this.toward(this.A, d), b = this.baseA; return this.anim(this.A, { x: { from: b.x, to: b.x + v.x }, y: { from: b.y, to: b.y + v.y }, duration: dur, yoyo: true, hold, ease: "Quad.out" }); }
  nudge(spr, dx, dy, dur = 70, hold = 0) { const b = this.base(spr); return this.anim(spr, { x: { from: b.x, to: b.x + dx }, y: { from: b.y, to: b.y + dy }, duration: dur, yoyo: true, hold, ease: "Quad.out" }); }
  squash(spr, sx, sy, dur = 120) { const b = this.base(spr); return this.anim(spr, { scaleX: { from: b.sx, to: b.sx * sx }, scaleY: { from: b.sy, to: b.sy * sy }, duration: dur, yoyo: true, ease: "Quad.out" }); }
  wobble(spr, dur = 320) { const b = this.base(spr), st = { k: 0 }; return this.anim(st, { k: 1, duration: dur, onUpdate: () => { const e = Math.sin(st.k * Math.PI * 5) * 0.12 * (1 - st.k); spr.setScale(b.sx * (1 + e), b.sy * (1 - e)); } }).then(() => spr.setScale(b.sx, b.sy)); }
  shiver(spr, dur = 260, amp = 2) { const b = this.base(spr), st = { k: 0 }; return this.anim(st, { k: 1, duration: dur, onUpdate: () => { spr.x = b.x + (Math.random() < 0.5 ? -amp : amp) * (1 - st.k * 0.5); } }).then(() => { spr.x = b.x; }); }
  sway(spr, n = 2, dur = 500, amp = 6) { const b = this.base(spr), st = { k: 0 }; return this.anim(st, { k: 1, duration: dur, ease: "Sine.inOut", onUpdate: () => { spr.x = b.x + Math.sin(st.k * Math.PI * 2 * n) * amp; } }).then(() => { spr.x = b.x; }); }
  jerk(spr, n = 4, dur = 360) { const b = this.base(spr), st = { k: 0, i: -1 }; return this.anim(st, { k: 1, duration: dur, onUpdate: () => { const i = Math.floor(st.k * n); if (i !== st.i) { st.i = i; spr.setPosition(b.x + R(5), b.y + R(2)); } } }).then(() => spr.setPosition(b.x, b.y)); }
  afterimage(spr, n = 3) {
    for (let j = 0; j < n; j++) this.s.time.delayedCall(this.ms(j * 40), () => {
      if (!spr.visible) return; const g = this.s.add.image(spr.x, spr.y, spr.texture.key).setOrigin(0.5, 1).setDepth(spr.depth - 1).setAlpha(0.45).setScale(spr.scaleX, spr.scaleY); this.objs.push(g);
      this.anim(g, { alpha: 0, duration: 260, kill: true });
    });
  }
  swayOf(spr) { return this.s.sway && (this.s.swayOf ? this.s.swayOf(spr) : this.s.sway[spr === this.s.meSpr ? "p" : "f"]); }
  pauseSway(spr) { const t = this.swayOf(spr); if (t) { t.pause(); spr.angle = 0; } }
  resumeSway(spr) { const t = this.swayOf(spr); if (t && t.isPaused()) t.resume(); }
  // a light white band sweeping across a sprite: hardened, shiny surface
  shine(spr) {
    const isT = spr === this.T, t = isT ? this.tops.T : this.tops.A, h = isT ? this.th : this.ah, w = (isT ? this.tw : this.aw) * 2, x0 = t.x - w / 2, y0 = t.y;
    return this.draw(320, (g, k) => { const x = x0 - 14 + (w + 28) * k; g.fillStyle(0xffffff, 0.45).fillPoints([{ x, y: y0 + h }, { x: x + 8, y: y0 + h }, { x: x + 22, y: y0 }, { x: x + 14, y: y0 }], true); }, { add: true, depth: spr.depth + 1 });
  }
  // where the impact lands: knocks the target back, or it sidesteps on a miss, or its guard flashes when protected
  hit(o = {}) {
    const T = this.T;
    if (this.miss) return this.nudge(T, this.dir * 30, -4, 130, 140);
    if (this.blocked) { const c = { x: this.t.x - this.dir * this.tw * 0.9, y: this.t.y }; this.ripple(c, 0xe8e0c8, { r0: 6, r: 26, w: 3, flat: 1.6 }); return this.burst("star", 0xffffff, c, { n: 5, r: 14, dur: 220 }); }
    if (o.shake) this.shake(o.shake, o.si || 0.006);
    if (o.knock === false) return Promise.resolve();
    return this.nudge(T, this.dir * (o.k || 6), -(o.up || 0), o.up ? 110 : 70);
  }
  mouth() { return { x: this.a.x + this.dir * this.aw * 0.35, y: this.a.y - this.ah * 0.1 }; }
  // top of a sprite's head
  head(spr) { const t = spr === this.T ? this.tops.T : this.tops.A, h = spr === this.T ? this.th : this.ah; return { x: t.x, y: t.y + h * 0.1 }; }
};

// ---------- cutscene kit: the three legendary signature moves are staged like short film scenes ----------
// open(): the field darkens, black letterbox bars slide in (redrawn every frame so they hug the screen edges while the
// camera pushes in and pans), the HP boxes step aside, and camTo() moves the camera. Everything is put back when the
// move ends, even if it stops early. cutIn(): the move's name slams onto a banner with the mushroom's portrait.
// impact(): two or three frames of stark black and white rays, the way anime freezes on the moment of a big hit.
const Cine = {
  open(f, o = {}) {
    const S = f.s, cam = S.cameras.main, W = MR.W, H = MR.H, top = f.top;
    const home = { x: cam.scrollX || 0, y: cam.scrollY == null ? top : cam.scrollY, z: cam.zoom || 1 };
    const infos = [];
    for (const k of Object.keys(S.info || {})) { const c = S.info[k] && S.info[k].c; if (c && c.visible) { infos.push({ c, d: c.depth }); c.setVisible(false); } }
    f.pauseSway(f.A); f.pauseSway(f.T);
    const st = { b: 0 }, bh = Math.round(H * (o.bar || 0.08)), g = S.add.graphics().setDepth(705); f.objs.push(g);
    const view = () => { const z = cam.zoom || 1, vw = W / z, vh = H / z; return { x: (cam.scrollX || 0) + W / 2 - vw / 2, y: (cam.scrollY == null ? top : cam.scrollY) + H / 2 - vh / 2, w: vw, h: vh, z }; };
    const bars = () => { if (!g.scene) return; g.clear(); const v = view(), h = bh * st.b / v.z; if (h > 0.3) g.fillStyle(0x000000, 1).fillRect(v.x - 4, v.y - 4, v.w + 8, h + 4).fillRect(v.x - 4, v.y + v.h - h, v.w + 8, h + 4); };
    const ev = S.events; if (ev && ev.on) ev.on("postupdate", bars);
    const dim = o.dim === false ? null : f.dim(o.dimCol || 0x000000, o.dimA == null ? 0.7 : o.dimA, 300);
    f.anim(st, { b: 1, duration: 300, ease: "Quad.out" });
    // where the camera must scroll so (x, y) sits in the middle at zoom z, kept inside the stage
    const aim = (x, y, z) => { const hw = W / (2 * z), hh = H / (2 * z); return { x: Math.max(hw, Math.min(W - hw, x)) - W / 2, y: Math.max(top + hh, Math.min(top + H - hh, y)) - H / 2 }; };
    const camTo = (x, y, z = 1, dur = 600, ease = "Sine.inOut") => { const v = aim(x, y, z); return f.anim(cam, { scrollX: v.x, scrollY: v.y, zoom: z, duration: dur, ease }); };
    const snap = (x, y, z = 1) => { const v = x == null ? home : aim(x, y, z); cam.scrollX = v.x; cam.scrollY = v.y; cam.zoom = x == null ? home.z : z; };
    const reset = (dur = 300) => f.anim(cam, { scrollX: home.x, scrollY: home.y, zoom: home.z, duration: dur, ease: "Sine.inOut" });
    let closed = false;
    const done = () => {
      if (closed) return; closed = true;
      if (ev && ev.off) ev.off("postupdate", bars);
      if (g.scene) g.destroy();
      infos.forEach(({ c, d }) => { c.setVisible(true); c.setDepth(d); });
      snap(); f.settle(); f.resumeSway(f.T);
    };
    f.cleanups.push(done);
    return {
      home, camTo, snap, reset,
      // lift one HP box above the cutscene, so its bar can drain while the move plays
      showInfo(side) { const c = S.info && S.info[side] && S.info[side].c; if (!c) return; if (!infos.some((i) => i.c === c)) infos.push({ c, d: c.depth }); c.setVisible(true); c.setDepth(690); },
      async close(dur = 340) {
        if (dim) f.undim(dim, 420);
        const back = reset(dur);
        await f.anim(st, { b: 0, duration: dur, ease: "Quad.in" }); await back; done();
      },
    };
  },
  // the cut-in: a slanted banner whips across, the mushroom's portrait slides in over a burst of rays, "SIGNATURE MOVE"
  // appears and the move's name slams down letter by letter; a shine runs along the banner and it whips away.
  async cutIn(f, o) {
    const S = f.s, W = MR.W, Hs = MR.H, top = f.top, [CD, CM, CL] = o.cols, CS = o.shadow == null ? dark(CD, 0.5) : o.shadow;
    f.sfx("whoosh");
    const by = top + Hs * 0.5, bhh = Math.min(46, Hs * 0.16), sk = 30, sx0 = W * 0.19, tx0 = W * 0.61;
    const yt = (lx) => by - bhh + sk * (0.5 - lx / W), yb = (lx) => by + bhh + sk * (0.5 - lx / W);
    // the portrait shows its face, so the player's own mushroom is drawn from the front, sized to fill the banner
    let ck = o.spr.texture.key, ch = 40, cw = 40, cb = { l: 0, r: 1, t: 0, b: 1 };
    try { const fk = ck.replace(/_back$/, "_front"); if (fk !== ck && MR.Tex) ck = MR.Tex.ensure(S, fk) || ck; const im = S.textures.get(ck).getSourceImage(); ch = im.height; cw = im.width; cb = MR.FxBounds(S, ck); } catch (e) { /* tests: keep the battle texture */ }
    const ph = Math.max(8, ch * (cb.b - cb.t)), csc = Math.min(4, (bhh * 2 + 14) / ph, W * 0.3 / Math.max(8, cw * (cb.r - cb.l))), cdrop = ch * (1 - cb.b) * csc + ph * csc / 2;
    const halo = f.img("glow", CM, 0, 0, { add: true, depth: 686, scale: 2.8, alpha: 0.8 });
    const cut = S.add.image(0, 0, ck).setOrigin(0.5, 1).setDepth(687).setScale(csc); f.objs.push(cut);
    const cap = MR.UI.text(S, 0, 0, o.sub || "SIGNATURE MOVE", { color: CL, shadow: CS }).setDepth(688).setAlpha(0); f.objs.push(cap);
    // the name, one Text per letter so each can slam down on its own
    const TS = Math.min(2, (W * 0.62) / Math.max(40, o.title.length * 7)), meas = MR.UI.text(S, 0, 0, o.title, {}), mw = (s) => { meas.setText(s); const w = meas.textWidth; return typeof w === "number" && Number.isFinite(w) ? w : s.length * 7; };
    const letters = [], tw = mw(o.title);
    for (let i = 0; i < o.title.length; i++) { const ch1 = o.title[i]; if (ch1 === " ") continue; const t = MR.UI.text(S, 0, 0, ch1, { color: CL, shadow: CS }).setDepth(688).setAlpha(0); f.objs.push(t); letters.push({ t, dx: mw(o.title.slice(0, i)), i }); }
    meas.destroy();
    const streaks = []; for (let j = 0; j < 22; j++) streaks.push({ y: R(0.9), p: Math.random(), L: 30 + Math.random() * 110 });
    const speed = []; for (let j = 0; j < 26; j++) speed.push({ y: top + Math.random() * Hs, p: Math.random(), L: 40 + Math.random() * 160 });
    const rays = 18, N = letters.length, D = o.dur || 1400;
    let slammed = 0;
    const pos = (k) => { const e = k < 0.13 ? 1 - Math.pow(1 - k / 0.13, 3) : 1; return k < 0.87 ? W * (1 - e) : -W * 1.1 * Math.pow((k - 0.87) / 0.13, 2); };
    const land = (i) => 0.2 + (i / Math.max(1, N)) * 0.3;
    f.draw(D, (g, k) => {
      // shine along the banner once the name is down
      const x = pos(k), sh = clamp01((k - 0.6) / 0.18);
      if (sh > 0 && sh < 1) { const sxp = x - 60 + (W + 120) * sh; g.fillStyle(0xffffff, 0.45 * Math.sin(sh * Math.PI)).fillPoints([{ x: sxp, y: yt(sxp - x) - 2 }, { x: sxp + 26, y: yt(sxp + 26 - x) - 2 }, { x: sxp + 6, y: yb(sxp + 6 - x) + 2 }, { x: sxp - 20, y: yb(sxp - 20 - x) + 2 }], true); }
      // a white pop when the banner first hits
      if (k < 0.08) g.fillStyle(CL, 0.35 * (1 - k / 0.08)).fillRect(-10, top - 10, W + 20, Hs + 20);
    }, { add: true, depth: 689 });
    await f.draw(D, (g, k) => {
      const x = pos(k), out = k > 0.87 ? 1 - (k - 0.87) / 0.13 : 1;
      // speed lines over the whole frame while the banner is up
      for (const s of speed) { const u = (k * 2.6 + s.p) % 1, lx = W * (1.2 - u * 1.5); g.lineStyle(1, s.p > 0.5 ? CL : CM, 0.35 * out).lineBetween(lx, s.y, lx + s.L, s.y); }
      const P = [{ x: x - 40, y: yt(-40) }, { x: x + W + 40, y: yt(W + 40) }, { x: x + W + 40, y: yb(W + 40) }, { x: x - 40, y: yb(-40) }];
      g.fillStyle(CD, 0.97).fillPoints(P, true);
      g.fillStyle(mix(CD, CM, 0.22), 0.9).fillPoints([{ x: x - 40, y: yt(-40) + bhh * 0.55 }, { x: x + W + 40, y: yt(W + 40) + bhh * 0.55 }, { x: x + W + 40, y: yb(W + 40) - bhh * 0.55 }, { x: x - 40, y: yb(-40) - bhh * 0.55 }], true);
      for (const s of streaks) { const u = (k * 3.4 + s.p) % 1, lx = W * (1.1 - u * 1.3), yy = by + s.y * bhh + sk * (0.5 - lx / W);
        g.lineStyle(1, s.p > 0.6 ? CL : CM, 0.7).lineBetween(x + lx, yy, x + lx + s.L, yy - sk * s.L / W); }
      // rays turning behind the portrait
      const px = x + sx0, py = by + sk * (0.5 - sx0 / W);
      for (let j = 0; j < rays; j++) { const a = j / rays * Math.PI * 2 + k * 2.2, L = bhh * 1.9, w = 0.09;
        g.fillStyle(j % 2 ? CL : CM, j % 2 ? 0.28 : 0.5).fillTriangle(px, py, px + Math.cos(a - w) * L, py + Math.sin(a - w) * L, px + Math.cos(a + w) * L, py + Math.sin(a + w) * L); }
      g.lineStyle(4, CM, 1).lineBetween(P[0].x, P[0].y, P[1].x, P[1].y).lineBetween(P[3].x, P[3].y, P[2].x, P[2].y);
      g.lineStyle(1.5, CL, 0.9).lineBetween(P[0].x, P[0].y + 6, P[1].x, P[1].y + 6).lineBetween(P[3].x, P[3].y - 6, P[2].x, P[2].y - 6);
      g.lineStyle(1, CL, 0.5).lineBetween(P[0].x, P[0].y - 4, P[1].x, P[1].y - 4).lineBetween(P[3].x, P[3].y + 4, P[2].x, P[2].y + 4);
      // the portrait slides in with a little overshoot and keeps creeping closer
      const pk = clamp01((k - 0.04) / 0.18), pe = pk < 1 ? 1 + 2.2 * Math.pow(pk - 1, 3) + 1.2 * Math.pow(pk - 1, 2) : 1, pxo = -70 * (1 - pe);
      cut.setScale(csc * (1 + k * 0.06)).setPosition(px + pxo + R(0.7), py + cdrop * (1 + k * 0.06)); halo.setPosition(px + pxo, py);
      // "SIGNATURE MOVE", then the letters
      const t0 = x + tx0 - tw * TS / 2, cy = by + sk * (0.5 - tx0 / W) - 7.5 * TS + 6;
      cap.setAlpha(clamp01((k - 0.14) / 0.06) * out).setPosition(t0 + 2, cy - 18);
      for (const L of letters) {
        const u = clamp01((k - land(L.i)) / 0.045), s = TS * (1 + 1.6 * (1 - u));
        L.t.setAlpha(u > 0 ? Math.min(1, u * 2) : 0).setScale(s).setPosition(t0 + L.dx * TS - (s - TS) * 3.5, cy - (s - TS) * 7.5);
      }
      const now = letters.filter((L) => k >= land(L.i) + 0.045).length;
      if (now > slammed) { slammed = now; if (now === N) { f.shake(180, 0.01); f.sfx("superhit"); } }
    }, { depth: 684 });
    [halo, cut, cap].concat(letters.map((L) => L.t)).forEach((ob) => ob.destroy());
  },
  impact(f, at, col, dur = 200) {
    const W = MR.W, H = MR.H, top = f.top, rays = [];
    for (let j = 0; j < 26; j++) rays.push({ a: j / 26 * Math.PI * 2 + R(0.1), w: 0.025 + Math.random() * 0.06 });
    return f.draw(dur, (g, k) => {
      const ph = k < 0.36 ? 0 : k < 0.7 ? 1 : 2, bg = ph === 0 ? 0xffffff : ph === 1 ? 0x000000 : col, fg = ph === 1 ? 0xffffff : 0x000000, a = ph === 2 ? 1 - (k - 0.7) / 0.3 : 1;
      g.fillStyle(bg, a).fillRect(-20, top - 20, W + 40, H + 40);
      const L = 1000; for (const r of rays) g.fillStyle(fg, (ph === 2 ? 0.6 : 1) * a).fillTriangle(at.x, at.y, at.x + Math.cos(r.a - r.w) * L, at.y + Math.sin(r.a - r.w) * L, at.x + Math.cos(r.a + r.w) * L, at.y + Math.sin(r.a + r.w) * L);
      g.fillStyle(ph === 1 ? 0x000000 : 0xffffff, a).fillCircle(at.x, at.y, ph === 0 ? 30 : 20);
    }, { depth: 698 });
  },
};

// ---------- one recipe per move ----------
// Colours used across recipes
const HYPHA = 0xf2ead8, SOILC = 0x5a3e24, ROTB = 0x7a4a22, TOXP = 0x9a5ac8, GLOWG = 0x7ed957, SPORET = 0xc9b27a, JELLYY = 0xf0c030, SLIMEY = 0xe8d040, LICH = 0x8fb39a, STINKO = 0x6a6a24, WOOD = 0x8a6a48, MOLDC = 0x4a8a99;

MR.MOVE_FX = {
  // Fallback for any move without its own recipe: an orb or a lunge in the type's colour.
  _default: async (f) => {
    if (f.mv.cat === "P") await f.lunge(22, 110); else await f.proj("soft", f.col, f.mouth(), f.t, { dur: 300, scale: 1.6, trail: true });
    f.hit(); await f.burst("dot", f.col, f.t, { n: 14, r: 28 });
  },

  // ===== Dad's HM set =====
  // Ghostly wisps spiral onto the foe in the dark; it slumps into a haunted sleep.
  haunted_spores: async (f) => {
    const dim = f.dim(0x2a1040, 0.4, 300);
    const ws = []; for (let j = 0; j < 6; j++) ws.push(f.proj("soft", [0xd8c8ff, 0xb8a0f0], f.mouth(), { x: f.t.x + R(8), y: f.t.y + R(8) }, { delay: j * 80, dur: 900, scale: 1.8, swirl: { r: 30, turns: 1.3, ph: j }, add: true, trail: true, ease: "Sine.inOut" }));
    await Promise.all(ws); f.hit({ knock: false });
    f.cloud("puff", 0x9a88c8, f.t, { n: 6, w: f.tw * 0.6, h: 12, alpha: 0.5, dur: 900, rise: 10 });
    await f.squash(f.T, 1.06, 0.9, 200); await f.zs(f.head(f.T)); f.undim(dim);
  },
  // Hyphae weave themselves into a giant hammer, which swings down on the foe.
  hyphae_hammer: async (f) => {
    const L = 70, pv = { x: f.t.x - f.dir * L * 0.85, y: f.tf.y - 6 }, strands = [];
    for (let j = 0; j < 5; j++) strands.push(f.path({ x: R(2), y: 0 }, { x: R(2), y: -L + 10 }, 2, 10));
    const head = []; for (let j = 0; j < 7; j++) head.push(f.path({ x: -14, y: -L - 6 + j * 3 }, { x: 14, y: -L - 6 + j * 3 }, 1.5, 8));
    const g = await f.draw(560, (g, k) => {
      for (const s of strands) f.stroke(g, s, k / 0.5, 1.5, HYPHA);
      head.forEach((s, j) => f.stroke(g, s, (k - 0.45 - j * 0.04) / 0.25, 2, j % 2 ? 0xe4d8c0 : HYPHA));
      if (k > 0.85) g.lineStyle(1, 0xc8b898, (k - 0.85) / 0.15).strokeRect(-15, -L - 8, 30, 22);
    }, { keep: true });
    g.setPosition(pv.x, pv.y);
    await f.anim(g, { angle: f.dir * 80, duration: 230, ease: "Back.in" });
    f.hit({ k: 10, shake: 260, si: 0.014 }); f.squash(f.T, 1.15, 0.8, 120);
    f.burst("dot", HYPHA, { x: f.t.x, y: f.t.y - f.th * 0.3 }, { n: 12, r: 30, dur: 380 }); f.dust(f.tf, 1.3);
    await f.wait(120); f.fade(g, 300);
  },
  // Sugar crystals spiral in and new cells bud all over it.
  biosynthesis: async (f) => {
    const ps = []; for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; ps.push(f.proj("crystal", [0xf2c84a, 0xfff0a0], { x: f.a.x + Math.cos(a) * 64, y: f.a.y + Math.sin(a) * 38 }, f.a, { dur: 520, delay: j * 35, swirl: { r: 12, turns: 0.4 }, ease: "Sine.in" })); }
    await Promise.all(ps); f.glow(f.a, 0xa8f080, { scale: 2.4, dur: 650 });
    await f.pop("cell", [0x9ad070, 0xb8e890], f.a, { n: 12, w: f.aw * 0.7, h: f.ah * 0.4, dur: 520, every: 25 });
  },

  // ===== typeless =====
  // Somersaults into the foe.
  tumble: async (f) => {
    f.pauseSway(f.A); const v = f.toward(f.A, 34), b = f.baseA, st = { k: 0 };
    await f.anim(st, { k: 1, duration: 340, ease: "Quad.in", onUpdate: () => { f.A.setPosition(b.x + v.x * st.k, b.y + v.y * st.k - Math.sin(st.k * Math.PI) * 18); f.A.angle = f.dir * 360 * st.k; } });
    f.hit({ k: 10 }); f.burst("star", 0xffffff, f.t, { n: 6, r: 20, dur: 260 }); f.dust(f.tf);
    await f.anim(f.A, { x: b.x, y: b.y, duration: 220, ease: "Quad.out" }); f.A.angle = 0;
  },
  // Bristles stand up all over its surface; the foe shrinks back.
  bristle: async (f) => {
    await f.draw(460, (g, k) => {
      const e = Math.pow(Math.sin(k * Math.PI * 3), 2); g.lineStyle(1.5, 0xf4ecd8, 1);
      for (let j = 0; j < 15; j++) { const a = -Math.PI + (j + 0.5) / 15 * Math.PI, r0 = f.aw * 0.55, r1 = r0 + 3 + e * 10; g.lineBetween(f.a.x + Math.cos(a) * r0, f.a.y + Math.sin(a) * f.ah * 0.5, f.a.x + Math.cos(a) * r1, f.a.y + Math.sin(a) * (f.ah * 0.5 + r1 - r0)); }
    });
    f.hit({ knock: false }); await f.shiver(f.T, 300);
  },
  // Plates of tough skin slot into place and the cap shines.
  harden_cap: async (f) => {
    const ps = []; for (let j = 0; j < 8; j++) { const a = -Math.PI * (0.08 + 0.84 * j / 7), to = { x: f.a.x + Math.cos(a) * f.aw * 0.45, y: f.a.y - f.ah * 0.1 + Math.sin(a) * f.ah * 0.32 }; ps.push(f.proj("plate", [0x9a8a78, 0xb0a08c], { x: to.x + Math.cos(a) * 44, y: to.y + Math.sin(a) * 44 }, to, { dur: 240, delay: j * 40, keep: true, ease: "Back.out", depth: f.A.depth + 1 })); }
    const plates = await Promise.all(ps); await f.shine(f.A); plates.forEach((p) => f.fade(p, 220)); await f.wait(120);
  },
  // Clouds roll in and rain sweeps across the field.
  rainfall: async (f) => {
    const dim = f.dim(0x203048, 0.3, 300);
    f.cloud("puff", [0x5a6478, 0x6a7488, 0x4a5466], { x: MR.W / 2, y: Math.max(f.top + 34, 30) }, { n: 14, w: MR.W / 2, h: 16, scale: 3.4, alpha: 0.9, dur: 1300, every: 20 });
    await f.wait(260);
    await f.fall("streak", 0xa8c8ff, { x: MR.W / 2, w: MR.W / 2 + 40, y0: Math.max(f.top + 40, 36), y1: MR.BH - 64, n: 42, dur: 420, every: 16, slant: -50, alpha: 0.8, jit: 40, ease: "Linear" });
    f.undim(dim);
  },
  // Out of energy: it shudders, sweats and makes a feeble lunge.
  struggle: async (f) => {
    await f.shiver(f.A, 260);
    f.burst("drop", 0xa8d0ff, f.head(f.A), { n: 4, r: 18, a0: -Math.PI * 0.9, arcw: Math.PI * 0.8, grav: 16, dur: 400 });
    await f.lunge(16, 120); f.hit({ k: 4 }); await f.burst("star", 0xffffff, f.t, { n: 4, r: 14, dur: 260 });
  },
  // A blur of speed, then a sprout pops up right under the foe.
  quick_sprout: async (f) => {
    f.afterimage(f.A, 3); await f.lunge(30, 70);
    const b = { x: f.tf.x, y: f.tf.y - 2 }, h = f.th * 0.7;
    f.hit({ up: 8 }); f.burst("dot", SOILC, b, { n: 8, r: 16, a0: Math.PI, arcw: Math.PI, dur: 300 });
    const g = await f.draw(200, (g, k) => {
      const y = b.y - h * k; g.lineStyle(3, 0x5aa83a).beginPath().moveTo(b.x, b.y).lineTo(b.x + Math.sin(k * 3) * 3, y).strokePath();
      g.fillStyle(0x7ac84a).fillEllipse(b.x - 6 * k, y, 10 * k, 5 * k).fillEllipse(b.x + 6 * k, y - 1, 10 * k, 5 * k);
    }, { keep: true, ease: "Back.out", depth: 72 });
    await f.wait(140); f.fade(g, 220);
  },

  // ===== ROT: wood decay =====
  // Dark rot blotches spread over the foe as softened flakes fall away.
  decay: async (f) => {
    await f.lunge(14, 110); f.hit();
    f.fall("chip", [0x8a5a30, 0x6a4424], { x: f.t.x, w: f.tw * 0.6, y0: f.t.y, y1: f.tf.y - 2, n: 8, dur: 480, every: 30, spin: true, jit: 2 });
    await f.spots(f.T, 0x4a2e18, { n: 7, dur: 460 });
  },
  // Enzymes bleach the foe white and pale fibres spread through it (white rot digests lignin).
  white_rot: async (f) => {
    await f.stream("soft", 0xf6f2e4, f.mouth(), f.t, { n: 8, every: 30, dur: 300, spread: 8 }); f.hit({ knock: false });
    f.glow(f.t, 0xffffff, { scale: 2.6, dur: 520, alpha: 0.55 });
    await f.mesh(f.T, 0xfbfaf2, { n: 12, dur: 460 });
    f.rise("dot", 0xf0ece0, f.t, { n: 6, w: f.tw * 0.5, h: f.th * 0.3, dist: 14, dur: 380 });
  },
  // Cracks run across the foe in a grid and it splits into brown cubes (cubical brown rot).
  brown_rot: async (f) => {
    await f.lunge(18, 110); f.hit();
    const w = f.tw * 1.3, h = f.th * 0.7, x0 = f.t.x - w / 2, y0 = f.t.y - h / 2;
    const g = await f.draw(300, (g, k) => {
      g.lineStyle(1.5, 0x3a1e0c, 0.95);
      for (let x = x0 + 6; x < x0 + w; x += 9) g.lineBetween(x, y0, x + R(1), y0 + h * k);
      for (let y = y0 + 5; y < y0 + h; y += 8) g.lineBetween(x0, y, x0 + w * k, y + R(1));
    }, { keep: true });
    f.shake(120);
    f.burst("cube", [ROTB, 0x8a5a2a, 0x6a3e1a], f.t, { n: 14, r: 30, grav: 40, dur: 560, rot: true, spin: 180 });
    await f.wait(220); f.fade(g, 250);
  },
  // A fine spray of amber wood-digesting enzymes; the foe's surface fizzes.
  enzyme_spray: async (f) => {
    await f.stream("dot", [0xe8b040, 0xf4cc60], f.mouth(), f.t, { n: 22, every: 13, dur: 260, spread: 14, ease: "Linear" });
    f.hit({ knock: false }); f.shiver(f.T, 200);
    await f.rise("bubble", [0xf0c860, 0xe8a830], f.t, { n: 12, w: f.tw * 0.6, h: f.th * 0.3, dist: 20, dur: 480, every: 25 });
  },
  // A dark hollow opens in the foe's heart and splintered wood bursts out.
  heartrot: async (f) => {
    await f.lunge(20, 130); f.hit({ k: 8, shake: 200, si: 0.01 });
    const g = await f.draw(380, (g, k) => {
      const r = 3 + k * f.tw * 0.45; g.fillStyle(0x24120a, 0.9).fillEllipse(f.t.x, f.t.y, r * 1.2, r * 1.7);
      g.lineStyle(2, 0x6a3e1c, 0.9).strokeEllipse(f.t.x, f.t.y, r * 1.2 + 4, r * 1.7 + 4);
    }, { keep: true, ease: "Quad.out" });
    await f.burst("chip", [0xa8743c, 0x8a5a2a], f.t, { n: 14, r: 42, rot: true, spin: 360, grav: 30, dur: 500 });
    f.fade(g, 260);
  },
  // Hyphae creep to the foe and bud sticky toxin droplets, the trap oyster mushrooms set for roundworms.
  nematode_trap: async (f) => {
    const g = await f.grow(f.fan(4, 8).map((pts) => ({ pts, w: 1, col: HYPHA })), { dur: 480, keep: true, depth: 25 });
    f.hit({ knock: false });
    await f.pop("drop", [0xe8f0ff, 0xf8f0c0], f.t, { n: 9, w: f.tw * 0.55, h: f.th * 0.35, dur: 360, every: 30 });
    await f.zap(f.T); f.fade(g, 250);
  },

  // ===== SOIL: forest-floor decomposers =====
  // A flurry of dead leaves flutters onto the foe.
  litter_toss: async (f) => {
    f.sfx("rustle"); await f.lunge(10, 90);
    const cols = [0x9a6a30, 0xb8842c, 0x6a7a30, 0x7a4a24], ps = [];
    for (let j = 0; j < 9; j++) ps.push(f.proj("leaf", cols[j % 4], f.mouth(), { x: f.t.x + R(20), y: f.t.y + R(16) }, { arc: 40 + Math.random() * 24, dur: 440, delay: j * 35, spin: 14, scale: 1.3, ease: "Sine.inOut" }));
    await Promise.all(ps); f.hit();
    await f.burst("leaf", cols, f.t, { n: 6, r: 22, grav: 30, rot: true, spin: 200, dur: 450 });
  },
  // A clump of dark humus bursts and hides the foe in a cloud.
  humus_blast: async (f) => {
    await f.proj("blob", 0x3a2a1a, f.mouth(), f.t, { dur: 300, arc: 18, scale: 1.4, trail: true, trailShape: "dot" });
    f.hit(); f.burst("dot", [0x4a3420, 0x2a1e12], f.t, { n: 16, r: 34, dur: 420 });
    await f.cloud("puff", [0x3a2c20, 0x4a3828], f.t, { n: 9, w: f.tw * 0.5, h: f.th * 0.3, scale: 1.6, alpha: 0.85, dur: 700, every: 20 });
  },
  // The foe crumbles into a mound of soil and nutrients sink into the ground.
  decompose: async (f) => {
    await f.lunge(16, 110); f.hit(); f.spots(f.T, 0x3a2a18, { n: 5, dur: 360 });
    const ps = []; for (let j = 0; j < 14; j++) ps.push(f.proj("dot", j % 3 ? 0x6a4a2a : 0x8a9a40, { x: f.t.x + R(f.tw * 0.5), y: f.t.y + R(f.th * 0.35) }, { x: f.tf.x + R(f.tw * 0.5), y: f.tf.y - 2 }, { dur: 380, delay: j * 25 }));
    const mound = f.draw(520, (g, k) => g.fillStyle(0x4a3420, 0.9).slice(f.tf.x, f.tf.y + 1, f.tw * 0.7 * Math.min(1, k * 1.5), Math.PI, 0, false).fillPath(), { keep: true, depth: 19 });
    await Promise.all(ps); f.pop("star", 0xc8e070, { x: f.tf.x, y: f.tf.y - 4 }, { n: 6, w: f.tw * 0.5, h: 4, dur: 400, add: true });
    f.fade(await mound, 300);
  },
  // Its cap melts into black spore ink that rains down the foe (inky caps digest themselves).
  ink_drip: async (f) => {
    f.fall("drop", 0x1a1620, { x: f.a.x, w: f.aw * 0.35, y0: f.a.y - f.ah * 0.3, y1: f.af.y - 2, n: 6, dur: 380, every: 40, jit: 2 });
    await f.wait(140);
    await f.stream("drop", 0x1e1a26, f.mouth(), { x: f.t.x, y: f.t.y - f.th * 0.35 }, { n: 6, every: 40, dur: 320, arc: 30, spread: 10 });
    f.hit({ knock: false }); await f.drips(f.T, 0x1a1622, { n: 7, dur: 540, puddle: true });
  },
  // A load of topsoil drops from the sky onto the foe.
  topsoil_slam: async (f) => {
    const m = f.img("blob", SOILC, f.t.x, f.top - 24, { scale: 4.5 });
    await f.anim(m, { y: f.t.y - f.th * 0.15, duration: 320, ease: "Quad.in" });
    f.hit({ k: 2, shake: 260, si: 0.014 }); f.squash(f.T, 1.2, 0.75, 120);
    f.anim(m, { alpha: 0, scaleX: 6.5, scaleY: 2.2, y: f.tf.y - 8, duration: 300, kill: true });
    f.burst("dot", [0x6a4a2a, 0x4a3420], f.tf, { n: 18, r: 50, a0: Math.PI, arcw: Math.PI, grav: 30, dur: 520 });
    await f.dust(f.tf, 1.6);
  },

  // ===== ROOT: mycorrhizal fungi =====
  // Fine hyphae climb out of the ground and wind tight around the foe.
  hyphal_grip: async (f) => {
    const paths = []; for (let j = 0; j < 5; j++) paths.push({ pts: f.coil(f.T, f.tf.x + (j - 2) * f.tw * 0.3, j * 1.3), w: 1.2, col: HYPHA, at: j * 0.08, len: 0.6 });
    const g = await f.grow(paths, { dur: 520, keep: true, depth: 72 });
    f.hit({ knock: false }); await f.squash(f.T, 0.86, 1.05, 150); f.fade(g, 280);
  },
  // A hyphal link forms: minerals flow to the foe and its sugars flow back (the trade between fungus and tree).
  nutrient_swap: async (f) => {
    const pts = f.path({ x: f.af.x, y: f.af.y - 6 }, { x: f.tf.x, y: f.tf.y - 6 }, 12, 20);
    const g = await f.grow([{ pts, w: 1.5, col: 0xe8e0c8 }], { dur: 300, keep: true, depth: 25 });
    await Promise.all([0, 1, 2, 3].map((j) => f.along("dot", 0x6ab0ff, pts, { dur: 360, delay: j * 60, depth: 26 })));
    f.hit({ knock: false }); f.squash(f.T, 0.94, 1.04, 120);
    const back = [...pts].reverse();
    await Promise.all([0, 1, 2, 3, 4].map((j) => f.along("crystal", 0xf2c84a, back, { dur: 420, delay: j * 60, depth: 26 })));
    f.glow(f.a, 0xf8e080, { scale: 1.8, dur: 400 }); f.fade(g, 250);
  },
  // A web of hyphae spreads underground and the tree partner's sugars flow up into it.
  myco_web: async (f) => {
    const br = f.network({ x: f.af.x, y: f.af.y - 4 }, 7, 80, true);
    const g = await f.grow(br.map((pts) => ({ pts, w: 1, col: 0xe8dcc0 })), { dur: 420, keep: true, depth: f.A.depth - 1 });
    await Promise.all(br.map((pts, j) => f.along("crystal", 0xf2c84a, pts, { dur: 460, delay: j * 45 })));
    f.glow(f.a, 0xf8e080, { scale: 2.2, dur: 520 }); await f.wait(200); f.fade(g, 300);
  },
  // Strands race through the soil to the foe, a pulse runs along them and it's struck from below.
  root_network: async (f) => {
    const S = []; for (let j = 0; j < 4; j++) S.push(f.path({ x: f.af.x, y: f.af.y - 2 + j * 2 }, { x: f.tf.x + R(10), y: f.tf.y - 2 }, 14, 22));
    const g = await f.grow(S.map((pts, j) => ({ pts, w: 1, col: 0xd8ccb0, at: j * 0.08, len: 0.75 })), { dur: 450, keep: true, depth: 19 });
    await Promise.all(S.map((pts, j) => f.along("soft", 0xc8ff90, pts, { dur: 300, delay: j * 40, add: true, depth: 19 })));
    f.hit({ up: 10 }); f.burst("dot", [0x5a4028, 0x7a5a38], f.tf, { n: 12, r: 30, a0: Math.PI, arcw: Math.PI, grav: 20, dur: 420 });
    await f.wait(200); f.fade(g, 250);
  },
  // The ground splits under the foe and a thick root bursts straight up.
  taproot_surge: async (f) => {
    const b = { x: f.tf.x, y: f.tf.y }, cr = [];
    for (let j = 0; j < 6; j++) { const a = Math.PI + j / 5 * Math.PI; cr.push(f.path(b, { x: b.x + Math.cos(a) * 30, y: b.y - Math.abs(Math.sin(a)) * 6 + 4 }, 3, 6)); }
    const c = await f.grow(cr.map((pts) => ({ pts, w: 1.5, col: 0x2a1a0c })), { dur: 220, keep: true, depth: 19 });
    f.shake(150);
    const H = f.th * 1.15;
    const root = await f.draw(260, (g, k) => {
      const h = H * k, wob = Math.sin(k * 5) * 3;
      g.fillStyle(0x8a6a44).fillTriangle(b.x - 9, b.y, b.x + 9, b.y, b.x + wob, b.y - h);
      g.fillStyle(0xa8865a).fillTriangle(b.x - 4, b.y, b.x + 1, b.y, b.x + wob, b.y - h);
      g.lineStyle(1, 0x5a4028); for (let y = 8; y < h - 8; y += 9) { const w = 9 * (1 - y / H); g.lineBetween(b.x - w, b.y - y, b.x + w, b.y - y - 2); }
    }, { keep: true, ease: "Back.out", depth: 72 });
    f.hit({ up: 16, shake: 180, si: 0.01 }); f.burst("dot", [0x5a4028, 0x7a5a38], b, { n: 14, r: 34, a0: Math.PI, arcw: Math.PI, grav: 24, dur: 460 });
    await f.wait(200); f.anim(root, { scaleY: 0, y: b.y - b.y * 0, duration: 200, kill: true }); f.fade(c, 300);
  },

  // ===== PARASITE =====
  // Hyphae thread into the foe and drops of its life seep back along them.
  hyphal_leech: async (f) => {
    const S = []; for (let j = 0; j < 5; j++) S.push(f.path(f.mouth(), { x: f.t.x + R(f.tw * 0.35), y: f.t.y + R(f.th * 0.3) }, 12, 20));
    const g = await f.grow(S.map((pts) => ({ pts, w: 1, col: 0xe8c8d0 })), { dur: 420, keep: true });
    f.hit({ knock: false }); f.mesh(f.T, 0xd890a8, { n: 8, dur: 380 });
    await Promise.all(S.slice(0, 3).map((pts, j) => f.along("soft", 0xd04060, [...pts].reverse(), { dur: 380, delay: j * 90 })));
    f.fade(g, 260);
  },
  // Spore-laden jaws snap shut on the foe and drain it.
  pathogen_bite: async (f) => {
    f.lunge(26, 120);
    await f.draw(260, (g, k) => {
      const e = Math.min(1, k * 1.25), gap = 28 * (1 - e) + 3, x = f.t.x, y = f.t.y;
      for (const s of [-1, 1]) {
        const yy = y + s * gap; g.fillStyle(0xb4426d, 0.95).slice(x, yy, 18, s < 0 ? Math.PI : 0, s < 0 ? 0 : Math.PI, false).fillPath();
        g.fillStyle(0xfff4f0); for (let t = -2; t <= 2; t++) g.fillTriangle(x + t * 7 - 3, yy, x + t * 7 + 3, yy, x + t * 7, yy - s * 6);
      }
    });
    f.hit({ k: 6 }); f.burst("drop", 0xc03050, f.t, { n: 6, r: 18, dur: 300 });
    await f.stream("soft", 0xd04060, f.t, f.a, { n: 5, every: 40, dur: 320, spread: 6, ease: "Sine.in" });
  },
  // Two black bootlace rhizomorphs whip across the foe (honey fungus spreads by these).
  rhizomorph_lash: async (f) => {
    for (let n = 0; n < 2; n++) {
      const s = n ? 1 : -1, p0 = { x: f.af.x + f.dir * 10, y: f.af.y - 6 };
      await f.draw(190, (g, k) => {
        const e = { x: f.t.x + s * 30 * (1 - 2 * k), y: f.t.y - 26 + 50 * k }, c = { x: (p0.x + e.x) / 2, y: Math.min(p0.y, e.y) - 50 }, pts = [];
        for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push({ x: (1 - u) * (1 - u) * p0.x + 2 * u * (1 - u) * c.x + u * u * e.x, y: (1 - u) * (1 - u) * p0.y + 2 * u * (1 - u) * c.y + u * u * e.y }); }
        f.stroke(g, pts, 1, 3, 0x1a120c); f.stroke(g, pts, 1, 1, 0x4a3020);
      }, { ease: "Quad.in" });
      f.hit({ k: 5 }); f.burst("dot", [0x2a1a10, 0xb4426d], f.t, { n: 6, r: 16, dur: 220 });
    }
    await f.wait(100);
  },
  // Spores take hold, the foe twitches out of its own control and a fruiting stalk sprouts from its head (zombie-ant fungus).
  zombify: async (f) => {
    const hd = f.head(f.T);
    await f.stream("spore", 0xb4426d, f.mouth(), { x: hd.x, y: hd.y + 8 }, { n: 6, every: 40, dur: 320, spread: 8 });
    f.hit({ knock: false });
    const stalk = f.draw(380, (g, k) => {
      const h = 26 * k, x = hd.x + f.tw * 0.15, cx = x + 8 * k;
      g.lineStyle(2, 0x8a3a5a).beginPath().moveTo(x, hd.y + 6).lineTo((x + cx) / 2 + 3, hd.y + 6 - h / 2).lineTo(cx, hd.y + 6 - h).strokePath();
      if (k > 0.6) g.fillStyle(0xd8a0b8).fillEllipse(cx, hd.y + 6 - h, 6 * (k - 0.6) / 0.4 + 1, 4);
    }, { keep: true, depth: 72 });
    await f.jerk(f.T, 5, 400);
    const g = await stalk; await f.swirl({ x: hd.x, y: hd.y - 4 }, 0xe080b0, 420); f.fade(g, 250);
  },
  // Hyphae overrun every part of the foe.
  host_takeover: async (f) => {
    await f.lunge(20, 120); f.hit({ k: 6 });
    const g = await f.mesh(f.T, 0xe8d0dc, { n: 24, dur: 520, keep: true });
    f.glow(f.t, 0xb4426d, { scale: 2.4, dur: 420, alpha: 0.7 }); f.shake(160);
    await f.squash(f.T, 1.08, 0.9, 110); f.fade(g, 320);
  },

  // ===== TOXIN =====
  // A puff of purple spores drifts over and settles on the foe.
  toxic_spores: async (f) => {
    const hd = f.head(f.T);
    await f.stream("spore", [TOXP, 0xb070e0], f.mouth(), hd, { n: 14, every: 22, dur: 420, spread: 22, arc: 14 });
    f.hit({ knock: false });
    await f.fall("spore", [0xa868d8, 0x8a49b8], { x: f.t.x, w: f.tw * 0.6, y0: hd.y, y1: f.tf.y - 2, n: 12, dur: 620, every: 25, drift: 8, jit: 3, ease: "Sine.in" });
  },
  // One pale drop lands; dark veins creep slowly through the foe (amatoxins act slowly, which is why they're so deadly).
  amatoxin: async (f) => {
    const dim = f.dim(0x100818, 0.3, 300), hd = f.head(f.T);
    const d = f.img("drop", 0xece4f4, hd.x, hd.y - 30, { scale: 1.6 });
    await f.anim(d, { y: f.t.y - f.th * 0.2, duration: 420, ease: "Quad.in", kill: true });
    f.hit({ knock: false }); f.ripple(f.t, 0xd8c8f0, { n: 2, r: f.tw * 0.8, dur: 500, flat: 0.5 });
    await f.veins(f.T, 0x5a2a7a, { dur: 700, hold: 200 });
    f.glow(f.t, 0x8a49b8, { scale: 2, dur: 400, alpha: 0.6 }); f.undim(dim);
  },
  // A swirling, many-coloured mist; the foe sways and reels (ibotenic acid from fly agarics).
  ibotenic_mist: async (f) => {
    const cols = [0xd060c0, 0x8a49b8, 0xe8a0e0, 0xb070ff];
    f.stream("puff", cols, f.mouth(), f.t, { n: 6, every: 50, dur: 420, spread: 14, alpha: 0.6, swirl: { r: 10, turns: 1 } });
    await f.wait(300); f.hit({ knock: false });
    f.cloud("puff", cols, f.t, { n: 10, w: f.tw * 0.7, h: f.th * 0.35, alpha: 0.55, dur: 900, scale: 1.3, every: 25 });
    const st = { k: 0 }, b = f.baseT;
    await f.anim(st, { k: 1, duration: 620, onUpdate: () => { const e = Math.sin(st.k * Math.PI * 4); f.T.setScale(b.sx * (1 + e * 0.08), b.sy * (1 - e * 0.05)); f.T.x = b.x + Math.sin(st.k * Math.PI * 2) * 6; } });
    await f.swirl({ x: f.head(f.T).x, y: f.head(f.T).y - 4 }, 0xffe060, 380);
  },
  // A bonk with its toxic cap that splashes poison.
  poison_cap: async (f) => {
    const v = f.toward(f.A, 30), b = f.baseA, st = { k: 0 };
    await f.anim(st, { k: 1, duration: 170, ease: "Quad.out", onUpdate: () => f.A.setPosition(b.x + v.x * st.k, b.y + v.y * st.k - Math.sin(st.k * Math.PI) * 14) });
    f.hit({ k: 8 }); f.burst("drop", [TOXP, 0xb070e0], { x: f.t.x, y: f.t.y - f.th * 0.2 }, { n: 10, r: 26, grav: 24, dur: 420, a0: -Math.PI, arcw: Math.PI });
    f.rise("bubble", 0xb070e0, f.t, { n: 5, w: f.tw * 0.4, dur: 420 });
    await f.anim(f.A, { x: b.x, y: b.y, duration: 160, ease: "Quad.in" });
  },
  // A purple wave rolls across the ground and crashes over the foe.
  toxin_wave: async (f) => {
    await f.draw(520, (g, k) => {
      const p = { x: f.af.x + (f.tf.x - f.af.x) * k, y: f.af.y - 4 + (f.tf.y - f.af.y) * k }, h = 14 + 22 * Math.sin(k * Math.PI * 0.9), w = 46, d = f.dir;
      const pts = [{ x: p.x - d * w, y: p.y }, { x: p.x - d * w * 0.4, y: p.y - h * 0.6 }, { x: p.x, y: p.y - h }, { x: p.x + d * 10, y: p.y - h * 0.8 }, { x: p.x + d * 6, y: p.y - h * 0.5 }, { x: p.x + d * 14, y: p.y }];
      g.fillStyle(0x8a49b8, 0.8).fillPoints(pts, true);
      g.fillStyle(0xd8b0f8, 0.9); for (let j = 0; j < 4; j++) g.fillRect(p.x - d * j * 6 + R(2), p.y - h + j * 3, 2, 2);
    }, { ease: "Sine.in", depth: 72 });
    f.hit({ k: 8 }); await f.burst("bubble", [0xb070e0, 0xd8b0f8], f.t, { n: 12, r: 32, dur: 420 });
  },
  // The destroying angel descends, a bell tolls three times and the foe is struck.
  angels_toll: async (f) => {
    const dim = f.dim(0x0a0610, 0.45, 350), at = { x: f.t.x, y: f.t.y - f.th * 0.75 };
    const halo = f.img("glow", 0xffffff, f.t.x, f.top - 20, { scale: 1.3, add: true, alpha: 0.7 }), an = f.img("angel", 0xf6f4f8, f.t.x, f.top - 20, { scale: 1.6, depth: 72 });
    await f.anim([halo, an], { y: at.y - 10, duration: 520, ease: "Sine.out" });
    for (let j = 0; j < 3; j++) f.ripple(at, 0xf0e8ff, { r0: 8, r: 70, dur: 520, delay: j * 170, w: 2, add: true });
    await f.wait(460);
    f.flash(0xffffff, 0.7, 160); f.hit({ k: 10, shake: 220, si: 0.012 });
    f.anim([an, halo], { alpha: 0, scale: 2.6, duration: 320, kill: true });
    await f.veins(f.T, 0x6a2a8a, { dur: 400 }); f.undim(dim);
  },

  // ===== GLOW: bioluminescent fungi =====
  // Green motes of foxfire drift over and flicker around the foe like glowing rotten wood.
  foxfire: async (f) => {
    f.glow(f.a, GLOWG, { scale: 1.4, dur: 320, alpha: 0.6 });
    await f.stream("soft", [0x9aff70, 0x7ed957], f.mouth(), f.t, { n: 6, every: 50, dur: 380, spread: 10, add: true, swirl: { r: 8, turns: 1 } });
    f.hit({ knock: false });
    await f.rise("soft", [0x7ed957, 0xb8ff90], { x: f.t.x, y: f.t.y + f.th * 0.2 }, { n: 12, w: f.tw * 0.7, h: f.th * 0.3, dist: 34, dur: 640, flick: true, add: true, every: 30 });
  },
  // Slow hypnotic rings of light pulse toward the foe, which sways along.
  lure_light: async (f) => {
    f.glow(f.a, GLOWG, { scale: 1.8, dur: 800, alpha: 0.5 });
    const ps = []; for (let j = 0; j < 4; j++) ps.push(f.proj("ring", 0x9aff70, f.mouth(), f.t, { dur: 560, delay: j * 120, scale: 0.35, toScale: 1.6, add: true, ease: "Sine.inOut", fade: true }));
    await Promise.all(ps); f.hit({ knock: false }); await f.sway(f.T, 2, 560);
  },
  // The field goes dark and it glows brighter and brighter.
  night_glow: async (f) => {
    const dim = f.dim(0x050a20, 0.5, 280); await f.wait(120);
    f.glow(f.a, GLOWG, { scale: 2.8, dur: 820, alpha: 0.85 }); f.glow(f.a, 0xd8ffc0, { scale: 1.3, dur: 820, delay: 200 });
    await f.pop("star", [0xd8ffb0, 0x9aff70], f.a, { n: 9, w: f.aw * 0.8, h: f.ah * 0.5, dur: 620, add: true, every: 40 });
    f.undim(dim, 300); await f.wait(120);
  },
  // A pulse of cold light that leaves the foe crackling and stiff.
  bioluminate: async (f) => {
    f.glow(f.a, GLOWG, { scale: 2, dur: 320 });
    await f.proj("glow", 0xa0ff80, f.a, f.t, { dur: 280, scale: 0.5, toScale: 1.1, add: true });
    f.flash(0xd0ffc0, 0.35, 140); f.hit({ k: 6 });
    f.ripple(f.t, 0x9aff70, { r0: 6, r: 56, dur: 380, add: true });
    await f.zap(f.T, 0xb8ff90, 320);
  },
  // Light gathers into its gills, then a beam of luciferin light fires.
  luciferin_beam: async (f) => {
    const m = f.mouth(), ps = [];
    for (let j = 0; j < 12; j++) { const a = Math.random() * Math.PI * 2; ps.push(f.proj("soft", [0xb8ff90, 0x7ed957], { x: m.x + Math.cos(a) * 42, y: m.y + Math.sin(a) * 30 }, m, { dur: 300, delay: j * 20, add: true, ease: "Sine.in" })); }
    f.glow(m, 0x9aff70, { scale: 1.6, dur: 520 }); await Promise.all(ps);
    const bm = f.beam(m, f.t, GLOWG, { w: 7, dur: 440, core: 0xeaffd8 });
    await f.wait(110); f.hit({ k: 8, shake: 200, si: 0.008 }); f.flash(GLOWG, 0.22, 200);
    f.burst("star", 0xd8ffb0, f.t, { n: 10, r: 30, dur: 400, add: true }); await bm;
  },
  // Radiotroph's own move. The field goes dark while radiation from every edge of the screen pours into its melanin;
  // it hurls all of it back in one glowing arc, and the foe vanishes in a white flash, a fireball and a rolling mushroom cloud.
  nuclear_redirect: async (f) => {
    // Radiotroph's one-use finisher, staged like a cinematic super move. The screen goes dark and letterboxed, it powers up
    // under a turning radiation symbol, the move's name slams across a cut-in banner, then it fires all the radiation it has
    // soaked up into the sky and brings it down on the foe as a towering mushroom cloud of green gamma energy.
    const S = f.s, W = MR.W, Hs = MR.H, top = f.top, bot = top + Hs, A = f.a, ad = f.A.depth, cam = S.cameras.main;
    const G1 = 0x2fe04a, G2 = 0x7cff50, G3 = 0xd2ffb0, GD = 0x07300f;
    const cine = Cine.open(f, { dimCol: 0x020a05, dimA: 0.84 }); f.sfx("charge");
    const bh = Math.round(Hs * 0.08);

    // 1. power-up: a turning radiation symbol behind it, a column of green light, aura, and the air rushing in from everywhere
    const trefoil = (g, x, y, r, rot, col, a) => {
      for (let j = 0; j < 3; j++) {
        const a0 = rot - Math.PI * 2 / 3 + j * Math.PI * 2 / 3, pts = [];
        for (let s = 0; s <= 8; s++) { const t = a0 + s / 8 * Math.PI / 3; pts.push({ x: x + Math.cos(t) * r, y: y + Math.sin(t) * r }); }
        for (let s = 8; s >= 0; s--) { const t = a0 + s / 8 * Math.PI / 3; pts.push({ x: x + Math.cos(t) * r * 0.3, y: y + Math.sin(t) * r * 0.3 }); }
        g.fillStyle(col, a).fillPoints(pts, true);
      }
      g.fillStyle(col, a).fillCircle(x, y, r * 0.18);
    };
    const TR = Math.max(42, f.ah * 1.15), lines = [];
    for (let j = 0; j < 36; j++) lines.push({ a: Math.random() * Math.PI * 2, p: Math.random(), L: 30 + Math.random() * 50 });
    f.draw(1500, (g, k) => {
      const inK = clamp01(k / 0.25), out = k > 0.85 ? (1 - k) / 0.15 : 1, pulse = 0.8 + 0.2 * Math.sin(k * 40), cw = f.aw * 1.1 * inK * pulse;
      g.fillStyle(G1, 0.2 * out).fillRect(A.x - cw, top, cw * 2, f.af.y - top);
      g.fillStyle(G3, 0.25 * out).fillRect(A.x - cw * 0.3, top, cw * 0.6, f.af.y - top);
      const r = TR * (0.4 + 0.6 * inK), sy = A.y - f.ah * 0.15;
      trefoil(g, A.x, sy, r * 1.08, k * 2.4, G1, 0.3 * out);
      trefoil(g, A.x, sy, r, k * 2.4, G2, 0.45 * out * pulse);
      for (const l of lines) {
        const u = (k * 2.4 + l.p) % 1, d = 30 + (1 - u) * 470, c = Math.cos(l.a), s = Math.sin(l.a);
        g.lineStyle(1.5, l.p > 0.5 ? G3 : G2, 0.6 * u * out).lineBetween(A.x + c * d, A.y + s * d * 0.7, A.x + c * (d + l.L), A.y + s * (d + l.L) * 0.7);
      }
    }, { add: true, depth: ad - 1 });
    f.glow(A, G2, { scale: 3.4, dur: 1400, alpha: 0.85 });
    f.rise("soft", [G1, G2, G3], { x: A.x, y: f.af.y - 6 }, { n: 26, w: f.aw * 0.7, h: 6, dist: f.ah * 1.3, dur: 700, every: 40, add: true, flick: true, depth: ad + 1, scale: 1.2 });
    for (let j = 0; j < 28; j++) {
      const e = j % 4, u = Math.random(), from = e === 0 ? { x: u * W, y: top - 6 } : e === 1 ? { x: W + 6, y: top + u * Hs } : e === 2 ? { x: u * W, y: bot + 6 } : { x: -6, y: top + u * Hs };
      f.proj("soft", [G1, G2, G3], from, { x: A.x + R(f.aw * 0.4), y: A.y + R(f.ah * 0.3) }, { dur: 520, delay: 200 + j * 22, add: true, scale: 1.3, ease: "Sine.in", swirl: { r: 26, turns: 0.35, ph: j }, depth: ad + 1 });
    }
    f.shiver(f.A, 1300, 1.5);
    cine.camTo(A.x, A.y - f.ah * 0.2, 1.3, 1300, "Sine.in");
    await f.wait(1300);
    await cine.reset(220);

    // 2. the cut-in
    await Cine.cutIn(f, { title: "NUCLEAR REDIRECT", cols: [GD, G2, G3], spr: f.A });

    // 3. it fires the radiation straight up, and it comes back down out of the sky onto the foe
    f.squash(f.A, 1.2, 0.8, 120); f.sfx("skybeam");
    const hd = f.head(f.A);
    f.beam(hd, { x: hd.x, y: top - 20 }, G2, { w: 12, dur: 460, core: G3 }); f.glow(hd, G3, { scale: 2, dur: 400 });
    cine.camTo(hd.x, top + Hs * 0.3, 1.15, 420, "Quad.out");
    await f.wait(420);
    // the camera follows it up: all of it gathers into one blinding star high over the foe, then it drops
    const sky = { x: f.t.x + f.dir * 24, y: top + Math.max(34, Hs * 0.13) };
    cine.camTo(sky.x, sky.y + Hs * 0.22, 1.15, 450);
    const star = f.img("glow", G3, sky.x, sky.y, { add: true, scale: 0.3, depth: 76 }); f.anim(star, { scale: 2.4, duration: 520, ease: "Back.out" });
    f.rise("soft", [G2, G3], { x: sky.x, y: sky.y + 40 }, { n: 10, w: 40, h: 10, dist: 40, dur: 400, every: 30, add: true, depth: 76 });
    f.draw(620, (g, k) => { const a = Math.sin(k * Math.PI); for (let j = 0; j < 12; j++) { const t = j / 12 * Math.PI * 2 + k * 3, L = 20 + 50 * k;
      g.fillStyle(j % 2 ? G3 : G2, 0.6 * a).fillTriangle(sky.x, sky.y, sky.x + Math.cos(t - 0.07) * L, sky.y + Math.sin(t - 0.07) * L, sky.x + Math.cos(t + 0.07) * L, sky.y + Math.sin(t + 0.07) * L); } }, { add: true, depth: 75 });
    await f.wait(560); star.destroy(); f.sfx("fallwhistle");
    cine.camTo(f.t.x, f.t.y - 10, 1.25, 380, "Quad.in");
    await f.proj("glow", G3, sky, { x: f.t.x, y: f.t.y }, { dur: 380, scale: 0.6, toScale: 1.2, add: true, ease: "Quad.in", trail: true, trailShape: "soft", trailCol: [G2, G3], depth: 76 });
    if (f.miss || f.blocked) { await f.hit(); await f.burst("soft", [G2, G3], f.t, { n: 16, r: 46, dur: 500, add: true }); await cine.close(); return; }

    // 4. detonation: an impact frame, then the camera snaps back wide for the blast
    f.sfx("nuke");
    await Cine.impact(f, { x: f.t.x, y: f.t.y }, G2); cine.snap();
    const white = S.add.rectangle(0, top, W, Hs, 0xffffff, 1).setOrigin(0).setDepth(700); f.objs.push(white);
    f.anim(white, { alpha: 0, duration: 480, delay: 80, ease: "Quad.in", kill: true });
    const wash = S.add.rectangle(0, top, W, Hs, G1, 1).setOrigin(0).setDepth(689).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD); f.objs.push(wash);
    f.anim(wash, { alpha: 0, duration: 1500, delay: 150, ease: "Sine.out", onUpdate: () => wash.setAlpha(wash.alpha * (0.75 + Math.random() * 0.25)), kill: true });
    f.anim(cam, { zoom: 1.07, duration: 110, yoyo: true, hold: 280, ease: "Quad.out" });
    f.hit({ k: 16, shake: 950, si: 0.024 }); f.squash(f.T, 1.25, 0.7, 180);

    // Size the cloud to the screen: on the short web screen the cap fills the sky over the foe, on a phone it towers.
    const G = { x: f.tf.x, y: f.tf.y }, room = G.y - top;
    const CR = Math.max(56, Math.min(118, room * 0.42)), CY = CR * 0.4, capY = top + Math.max(bh + CY * 1.3 + 2, room * 0.3);
    const geo = (k) => {
      const rise = 1 - Math.pow(1 - clamp01(k / 0.5), 3), grow = (0.25 + 0.75 * clamp01(k / 0.4)) * (1 + k * 0.12);
      const cy = G.y - 16 + (capY - G.y + 16) * rise, rx = CR * grow, ry = CY * grow;
      return { rise, cx: G.x + Math.sin(k * 3) * 2, cy, rx, ry, sw: CR * 0.19 * (0.5 + 0.5 * rise), yT: cy + ry * 0.4 };
    };
    // The cloud is one Graphics redrawn every frame (about 200 circles, no particles), so school Chromebooks keep up.
    // Each billow is shadow, body and highlight, cooling from white-hot green energy to dark toxic smoke; the energy keeps
    // glowing longest inside the cap and the stem. A second, additive layer adds the gamma glow, sparks and lightning.
    const HOT = [0x3cc838, 0xc8ff9a, 0xffffff], EN = [0x07501c, 0x1c9e36, 0x6ee860], SMK = [0x04140e, 0x0c2e1e, 0x1f5236], DST = [0x262c22, 0x3e4a38, 0x63705a];
    const ramp = (heat, i, cold) => heat > 0.5 ? mix(EN[i], HOT[i], (heat - 0.5) * 2) : mix((cold || SMK)[i], EN[i], heat * 2);
    const billow = (g, x, y, r, heat, a, cold) => {
      if (r < 0.6) return;
      g.fillStyle(ramp(heat, 0, cold), a).fillCircle(x + r * 0.12, y + r * 0.16, r);
      g.fillStyle(ramp(heat, 1, cold), a).fillCircle(x - r * 0.06, y - r * 0.05, r * 0.84);
      g.fillStyle(ramp(heat, 2, cold), a * 0.6).fillCircle(x - r * 0.34, y - r * 0.36, r * 0.3);
    };
    const ring = []; for (let j = 0; j < 24; j++) ring.push({ a: j / 24 * Math.PI * 2 + R(0.12), s: 0.6 + Math.random() * 0.65, d: R(0.18), v: R(0.25) });
    const dome = []; for (let j = 0; j < 16; j++) { const a = -Math.PI * (0.08 + 0.84 * Math.random()), m = Math.sqrt(Math.random()); dome.push({ x: Math.cos(a) * m * 0.78, y: Math.sin(a) * m * 0.7 - 0.05, s: 0.4 + Math.random() * 0.7 }); }
    dome.sort((p, q) => p.y - q.y);
    const stemB = []; for (let j = 0; j < 22; j++) stemB.push({ u: Math.min(1, j / 21 + R(0.03)), x: R(0.5), s: 0.7 + Math.random() * 0.5, ph: Math.random() * 6 });
    const surge = []; for (let j = 0; j < 30; j++) surge.push({ side: j % 2 ? 1 : -1, u: Math.random(), s: 0.6 + Math.random() * 0.6, lift: Math.random() });
    surge.sort((p, q) => p.lift - q.lift);
    const DUR = 2900;
    f.draw(DUR, (g, k) => {
      const cool = (d, sp) => clamp01(1 - Math.max(0, k - d) * sp), fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1, { cx, cy, rx, ry, sw, rise } = geo(k);
      // base surge: dust rolling out along the ground both ways
      const sk2 = 1 - Math.pow(1 - clamp01(k / 0.7), 2);
      for (const b of surge) { const d = 16 + 190 * sk2 * b.u, r = (15 - 8 * b.u) * b.s * (0.45 + 0.55 * sk2);
        billow(g, G.x + b.side * d, G.y - 2 - r * 0.55 - b.lift * 16 * (1 - b.u * 0.7), r, Math.min(0.45, cool(0, 2.5) * 0.65), 0.92 * fade * (1 - sk2 * b.u * 0.6), DST); }
      // stem
      for (const b of stemB) { const y = G.y - 8 + (cy + ry * 0.3 - G.y + 8) * b.u, w = sw * (1 + 0.9 * Math.pow(1 - b.u, 3) - 0.25 * b.u);
        billow(g, cx + b.x * w + Math.sin(k * 9 + b.ph) * 1.5, y, w * 0.7 * b.s, cool(0.1 + b.u * 0.12, 1.6) * 0.95, fade); }
      // the foot of the column: a heap of dust and fire that swallows the foe, then settles
      for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI, d = (0.25 + 0.15 * Math.sin(j * 2.3)) * CR * (0.6 + 0.4 * sk2);
        billow(g, G.x + Math.cos(a) * d * (j % 2 ? 1 : -1), G.y - 8 - Math.sin(a) * d * 0.35 - (j % 3) * 5, CR * (0.16 + 0.04 * (j % 3)) * (0.5 + 0.5 * rise), cool(0.04, 1.8) * 0.8, fade, DST); }
      // the skirt where the stem meets the cap
      for (let j = -2; j <= 2; j++) billow(g, cx + j * sw * 0.9, cy + ry * 0.62 - Math.abs(j) * 2, sw * 0.75, cool(0.18, 1.2) * 0.9, fade * rise);
      // the cap rolls like a smoke ring (back billows first) under a heaped dome
      const capHeat = cool(0.08, 1.5), roll = k * 4;
      const rs = ring.map((sd) => { const a = sd.a + roll; return { a, z: Math.sin(a), sd }; }).sort((p, q) => p.z - q.z);
      for (const p of rs) billow(g, cx + Math.cos(p.a) * rx * 0.84 * (1 + p.sd.d), cy + p.z * ry * 0.42 + ry * (0.28 + p.sd.v), ry * 0.85 * p.sd.s, capHeat * (0.6 + 0.4 * (p.z + 1) / 2), fade);
      for (const d of dome) billow(g, cx + d.x * rx, cy + d.y * ry, ry * 0.68 * d.s, capHeat * (0.3 + 0.45 * (1 + d.y)), fade);
      // the first fireball, white-hot green, swallowed by the rising cloud
      const fb = clamp01(1 - k / 0.2);
      if (fb > 0) { const R0 = CR * 0.75 * (0.4 + 0.6 * clamp01(k / 0.06)), fy = G.y - 22 - (1 - fb) * 30;
        for (let j = 0; j < 5; j++) g.fillStyle([0x0b7a24, 0x2fd84a, 0x7cff50, 0xd2ffb0, 0xffffff][j], fb * (0.55 + j * 0.1)).fillCircle(G.x, fy, Math.max(0.5, R0 * (1 - j * 0.18))); }
    }, { depth: 74 });
    const sparks = []; for (let j = 0; j < 24; j++) sparks.push({ p: Math.random(), ph: Math.random() * 6, r: Math.random() });
    f.draw(DUR, (g, k) => {
      const on = (k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1) * (0.85 + 0.15 * Math.sin(k * 50)), { cx, cy, rx, ry, sw, yT } = geo(k);
      g.fillStyle(G1, 0.16 * on).fillEllipse(cx, cy + ry * 0.2, rx * 2.4, ry * 2.4);
      g.fillStyle(G2, 0.16 * on).fillEllipse(cx, cy + ry * 0.35, rx * 1.4, ry * 1.1);
      g.fillStyle(G3, 0.3 * on).fillEllipse(cx, cy + ry * 0.55, rx * 0.75, ry * 0.4);
      g.fillStyle(G2, 0.2 * on).fillRect(cx - sw, yT, sw * 2, G.y - yT);
      g.fillStyle(G3, 0.35 * on).fillRect(cx - sw * 0.2, yT, sw * 0.4, G.y - yT);
      g.fillStyle(G2, 0.35 * on).fillEllipse(G.x, G.y - 2, rx * 1.7, 24);
      // radiation sparks spiralling up the stem
      for (const s of sparks) { const u = (k * 1.6 + s.p) % 1, y = G.y - 4 + (yT - G.y + 4) * u, x = cx + Math.sin(u * 9 + s.ph) * sw * (0.8 + s.r * 0.6);
        g.fillStyle(s.r > 0.5 ? G3 : G2, 0.9 * on).fillRect(x - 1.5, y - 1.5, 3, 3); }
      // gamma lightning crackling over the cap
      if (k > 0.12 && k < 0.82) for (let j = 0; j < 3; j++) if (Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2; let x = cx + Math.cos(a) * rx * 0.7, y = cy + Math.sin(a) * ry * 0.6;
        g.lineStyle(1.5, G3, 0.95).beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 5; s++) { x += Math.cos(a) * 9 + R(8); y += Math.sin(a) * 6 + R(8); g.lineTo(x, y); }
        g.strokePath();
      }
      // condensation rings flashing round the stem
      for (let j = 0; j < 2; j++) { const cn = clamp01((k - 0.1 - j * 0.12) / 0.4);
        if (cn > 0 && cn < 1) g.lineStyle(2, G3, 0.75 * Math.sin(cn * Math.PI)).strokeEllipse(cx, G.y - (G.y - cy) * (0.42 + j * 0.2), 30 + cn * rx * 1.6, 8 + cn * ry * 0.7); }
    }, { add: true, depth: 75 });
    // the shock wave: a glowing dome bursting outward, then light rays over everything
    f.draw(1000, (g, k) => { const e = 1 - Math.pow(1 - k, 3), r = 20 + 320 * e, a = 1 - k;
      g.fillStyle(G2, 0.22 * a).fillEllipse(G.x, G.y, r * 2, r * 1.2);
      g.lineStyle(3, G3, 0.9 * a).strokeEllipse(G.x, G.y, r * 2, r * 1.2);
      g.lineStyle(2, G2, 0.6 * a).strokeEllipse(G.x, G.y, r * 1.8, r * 1.08); }, { add: true, depth: 73 });
    f.draw(360, (g, k) => { const a = 1 - k; for (let j = 0; j < 16; j++) { const t = j / 16 * Math.PI * 2 + 0.2, L = 90 + 460 * k;
      g.fillStyle(j % 2 ? G3 : 0xffffff, 0.55 * a).fillTriangle(G.x, G.y - 22, G.x + Math.cos(t - 0.05) * L, G.y - 22 + Math.sin(t - 0.05) * L, G.x + Math.cos(t + 0.05) * L, G.y - 22 + Math.sin(t + 0.05) * L); } }, { add: true, depth: 701 });
    f.ripple(G, G3, { r0: 10, r: 360, w: 3, flat: 0.22, dur: 700, add: true, depth: 75 });
    f.ripple(G, G2, { r0: 10, r: 300, w: 2, flat: 0.22, dur: 700, delay: 220, add: true, depth: 75 });
    f.burst("cube", [0x2a2e26, 0x3e4636, 0x1e2420], { x: G.x, y: G.y - 16 }, { n: 12, r: 120, a0: -Math.PI, arcw: Math.PI, grav: 70, dur: 1000, rot: true, spin: 400, depth: 77 });
    f.burst("dot", [G2, G3, 0xffffff], { x: G.x, y: G.y - 20 }, { n: 24, r: 130, grav: 50, dur: 900, add: true, depth: 76 });
    f.wait(300).then(() => f.rise("soft", [G1, G2, G3], { x: G.x, y: G.y - 30 }, { n: 12, w: 50, h: 14, dist: 80, dur: 900, add: true, every: 50, depth: 76 }));
    f.jerk(f.T, 7, 600);
    // a slow push in on the cloud while glowing fallout drifts down over the field
    f.wait(560).then(() => cine.camTo(G.x, (top + G.y) / 2 + 30, 1.08, 1800, "Sine.out"));
    f.wait(900).then(() => f.fall("dot", [G2, G3], { x: W / 2, w: W / 2, y0: top, y1: G.y + 10, n: 34, dur: 1500, every: 35, add: true, depth: 76, drift: 20 }));
    await f.wait(2400);
    await cine.close(400);
  },

  // Tinder Polypore's own move. Its cap is amadou, the tinder Ötzi carried: a flint spark wakes one ember in it. The ember
  // drifts over to the foe, circles it faster and faster until the ring of fire becomes a roaring flame tornado that lifts
  // and spins the foe, and then a huge burning log drops out of the red sky and crushes it.
  ember_hurricane: async (f) => {
    const S = f.s, Hs = MR.H, top = f.top, T = f.t, tf = f.tf, td = f.T.depth, bt = f.baseT;
    const E0 = 0x2a0804, E1 = 0xd8280c, E2 = 0xff6a1a, E3 = 0xffb03a, E4 = 0xffeaa8;
    const FL = [E1, E2, E3, E4];
    const cine = Cine.open(f, { dimCol: 0x120402, dimA: 0.74 });

    // 1. flint and tinder: three sparks, and an ember wakes in the cap
    cine.camTo(f.a.x + f.dir * 30, f.a.y - 10, 1.2, 900);
    const hd = f.head(f.A), spark = { x: hd.x + f.dir * f.aw * 0.45, y: hd.y + f.ah * 0.18 };
    for (let j = 0; j < 3; j++) {
      await f.wait(j ? 230 : 280); f.sfx("crackle");
      f.burst("star", [E4, 0xffffff, E3], spark, { n: 9, r: 20 + j * 5, dur: 260, add: true, depth: 78 });
      f.glow(spark, E3, { scale: 0.9 + j * 0.3, dur: 240, depth: 77 });
    }
    const wake = f.img("glow", E2, spark.x, spark.y, { add: true, scale: 0.2, depth: 76 });
    f.anim(wake, { scale: 1.3, duration: 450, ease: "Back.out" });
    f.rise("dot", [E2, E3, E4], spark, { n: 14, w: 10, h: 4, dist: 40, dur: 600, every: 35, add: true, depth: 77 });
    await f.wait(550);
    await cine.reset(220); f.fade(wake, 200);

    // 2. the cut-in
    await Cine.cutIn(f, { title: "EMBER HURRICANE", cols: [E0, E2, E4], spr: f.A });

    // 3-4. one ember floats to the foe, then circles it, faster and faster, splitting into a ring of fire.
    // The ember and its trail are drawn twice, behind and in front of the foe, so it really goes round.
    const em = { x: spark.x, y: spark.y, s: 1.5, a: 1 }, hist = [], orb = { on: false, u: 0, th: 0 };
    const rx = f.tw * 1.25 + 10, ry0 = 12, cy0 = tf.y - f.th * 0.25;
    const ringPt = (th, u) => ({ x: T.x + Math.cos(th) * rx * (1 + u * 0.15), y: cy0 - u * f.th * 0.35 + Math.sin(th) * (ry0 + u * 6), z: Math.sin(th) });
    const blob = (g, x, y, s, a, flick) => { const w = s * (0.9 + 0.2 * flick);
      g.fillStyle(E1, 0.45 * a).fillCircle(x, y, 7 * w); g.fillStyle(E2, 0.8 * a).fillCircle(x, y, 4.6 * w); g.fillStyle(E3, a).fillCircle(x, y - 0.5, 2.8 * w); g.fillStyle(E4, a).fillCircle(x, y - 1, 1.4 * w); };
    const paint = (front) => (g, k) => {
      const fl = Math.random();
      if (!orb.on) {
        for (let j = 0; j < hist.length; j++) { const p = hist[j], u = j / hist.length; if (front) blob(g, p.x, p.y, 0.35 + 0.4 * u, 0.5 * u, fl); }
        if (front) { blob(g, em.x, em.y, em.s, em.a, fl); g.fillStyle(E3, 0.9).fillTriangle(em.x - 3, em.y - 3, em.x + 3, em.y - 3, em.x + R(1.5), em.y - 11 - fl * 4); }
        return;
      }
      const u = orb.u, n = u < 0.42 ? 1 : 3, len = 0.5 + u * 5.2;
      for (let e = 0; e < n; e++) {
        const ea = e === 0 ? 1 : clamp01((u - 0.42) / 0.12), th0 = orb.th + e * Math.PI * 2 / 3;
        for (let j = 0; j < 16; j++) { const th = th0 - len * j / 16, p = ringPt(th, u); if ((p.z > 0) !== front) continue; const v = 1 - j / 16;
          blob(g, p.x, p.y - j * 0.6, (0.45 + 0.7 * v) * (1 + u * 0.6), ea * v * (p.z > 0 ? 1 : 0.6), fl); }
        const p = ringPt(th0, u); if ((p.z > 0) === front) blob(g, p.x, p.y, 1.2 + u * 0.8, ea, fl);
      }
    };
    const FLOAT = 1300, ORBIT = 1500;
    f.draw(FLOAT + ORBIT, paint(false), { add: true, depth: td - 1 });
    f.draw(FLOAT + ORBIT, paint(true), { add: true, depth: td + 1 });
    const glo = f.img("glow", E2, em.x, em.y, { add: true, scale: 1.3, alpha: 0.8, depth: td + 1 });
    const start = ringPt(Math.PI, 0), st = { u: 0 };
    cine.camTo((spark.x + T.x) / 2, (spark.y + T.y) / 2 - 24, 1.12, FLOAT * 0.5);
    f.wait(FLOAT * 0.5).then(() => cine.camTo(T.x, T.y - 6, 1.28, FLOAT * 0.6));
    await f.anim(st, { u: 1, duration: FLOAT, ease: "Sine.inOut", onUpdate: () => {
      const u = st.u; em.x = spark.x + (start.x - spark.x) * u; em.y = spark.y + (start.y - spark.y) * u - Math.sin(u * Math.PI) * 46 + Math.sin(u * Math.PI * 5) * 5;
      hist.push({ x: em.x, y: em.y }); if (hist.length > 12) hist.shift(); glo.setPosition(em.x, em.y);
    } });
    orb.on = true; f.sfx("whoosh"); f.shiver(f.T, ORBIT, 1.5);
    let lastTurn = 0;
    await f.anim(orb, { u: 1, duration: ORBIT, ease: "Linear", onUpdate: () => {
      const u = orb.u; orb.th = Math.PI + Math.PI * 2 * (u * 1.3 + u * u * 4.6);
      const p = ringPt(orb.th, u); glo.setPosition(p.x, p.y).setScale(0.9 + u * 1.6).setDepth(p.z > 0 ? td + 1 : td - 1);
      const turn = Math.floor((orb.th - Math.PI) / (Math.PI * 2)); if (turn > lastTurn) { lastTurn = turn; f.sfx("crackle"); }
    } });
    glo.destroy();
    if (f.miss || f.blocked) { await f.hit(); f.burst("dot", FL, T, { n: 16, r: 40, dur: 420, add: true }); await cine.close(); return; }

    // 5. the ring becomes a flame tornado: it lifts the foe, spins it round, and turns the sky red
    const TOR = 2000, base = tf.y + 2, Htor = Math.max(120, base - top + 10);
    const r0 = f.tw * 0.75 + 6, rad = (v, Hn) => r0 + Hn * v * 0.36;
    const streaks = []; for (let j = 0; j < 22; j++) streaks.push({ v: Math.random(), p: Math.random() * 6, L: 0.5 + Math.random() * 0.7, sp: 0.6 + Math.random() * 0.6 });
    // three flame ribbons wound up a widening funnel, thin bright streaks whipping round it, and black smoke spilling off the top
    const funnel = (front) => (g, k) => {
      const grow = 1 - Math.pow(1 - clamp01(k / 0.35), 2), out = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1, Hn = Htor * grow, spin = k * 30;
      const sway = (v) => Math.sin(v * 3 + k * 7) * 12 * v;
      if (!front) {
        const rt = rad(1, Hn);
        g.fillStyle(E1, 0.34 * out).fillPoints([{ x: T.x - r0 * 0.7, y: base }, { x: T.x + r0 * 0.7, y: base }, { x: T.x + sway(1) + rt * 0.9, y: base - Hn }, { x: T.x + sway(1) - rt * 0.9, y: base - Hn }], true);
        g.fillStyle(E3, 0.2 * out).fillPoints([{ x: T.x - r0 * 0.25, y: base }, { x: T.x + r0 * 0.25, y: base }, { x: T.x + sway(1) + rt * 0.3, y: base - Hn }, { x: T.x + sway(1) - rt * 0.3, y: base - Hn }], true);
      }
      for (let l = 1; l < 8; l++) { const v = l / 8, y = base - Hn * v, r = rad(v, Hn), cx = T.x + sway(v), pts = [];
        for (let s = 0; s <= 16; s++) { const a = (front ? 0 : Math.PI) + s / 16 * Math.PI; pts.push({ x: cx + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.22 }); }
        g.lineStyle(2, v < 0.5 ? E3 : E2, (front ? 0.35 : 0.2) * out).beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts) g.lineTo(p.x, p.y); g.strokePath(); }
      for (let rb = 0; rb < 4; rb++) for (let j = 0; j < 90; j++) {
        const v = j / 89, a = spin * (1.25 - 0.5 * v) + v * Math.PI * 2 * 2.3 + rb * Math.PI / 2, z = Math.sin(a); if ((z > 0) !== front) continue;
        const r = rad(v, Hn), x = T.x + sway(v) + Math.cos(a) * r, y = base - Hn * v + z * r * 0.22, sz = (4.2 + r * 0.1) * (0.8 + 0.4 * Math.sin(j * 1.7 + k * 40 + rb));
        const c = v < 0.15 ? [E3, E4] : v < 0.5 ? [E2, E3] : v < 0.8 ? [E1, E2] : [0x6a1606, E1], al = (front ? (rb % 2 ? 0.55 : 0.85) : 0.4) * out;
        g.fillStyle(c[0], al * 0.8).fillCircle(x, y, sz * 1.3); g.fillStyle(c[1], al).fillCircle(x - z, y - sz * 0.3, sz * 0.7);
      }
      for (const st of streaks) { const v = (st.v + k * 0.5 * st.sp) % 1, a0 = spin * 1.3 * st.sp + st.p, r = rad(v, Hn) * 1.05, cx = T.x + sway(v), y = base - Hn * v, pts = [];
        for (let s = 0; s <= 6; s++) { const a = a0 + s / 6 * st.L; if ((Math.sin(a) > 0) !== front) continue; pts.push({ x: cx + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.22 }); }
        if (pts.length > 1) { g.lineStyle(1.5, E4, 0.8 * out); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts) g.lineTo(p.x, p.y); g.strokePath(); } }
      if (front) {
        const rt = rad(1, Hn), cy = base - Hn;
        for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2 + k * 3, d = rt * (0.7 + 0.5 * ((j * 7) % 3) / 2);
          g.fillStyle(j % 2 ? 0x2a1410 : 0x3e1e14, 0.75 * out * grow).fillCircle(T.x + sway(1) + Math.cos(a) * d, cy - 6 + Math.sin(a) * 10, 12 + (j % 3) * 5); }
        g.fillStyle(E2, 0.3 * out).fillEllipse(T.x, base, r0 * 4 * grow, 22); g.fillStyle(E1, 0.2 * grow * out).fillRect(-20, top - 20, MR.W + 40, Hs * 0.55);
      }
    };
    f.draw(TOR, funnel(false), { add: true, depth: td - 1 });
    f.draw(TOR, funnel(true), { depth: td + 1 });
    for (let j = 0; j < 16; j++) f.proj(j % 3 ? "dot" : "chip", j % 3 ? [E2, E3, E4] : [0x5a3a20, 0x3a2414], { x: T.x + R(r0), y: base - 4 }, { x: T.x + R(r0 * 2.5), y: top + 30 + Math.random() * 60 },
      { dur: 900, delay: 200 + j * 70, ease: "Sine.in", add: j % 3 > 0, swirl: { r: r0 * 0.9, turns: 2.2, ph: j }, depth: td + 1, spin: 12 });
    f.sfx("crackle"); f.wait(500).then(() => f.sfx("crackle")); f.wait(1000).then(() => f.sfx("whoosh"));
    f.shake(TOR, 0.004);
    const lift = { k: 0 };
    f.anim(lift, { k: 1, duration: TOR * 0.9, ease: "Linear", onUpdate: () => {
      const e = Math.sin(clamp01(lift.k / 0.25) * Math.PI / 2), spinA = lift.k * lift.k * 40;
      f.T.setPosition(bt.x + Math.sin(spinA * 0.5) * 4 * e, bt.y - 30 * e).setScale(bt.sx * Math.cos(spinA), bt.sy);
    } });
    await cine.camTo(T.x, T.y - 30, 1.15, 600);
    await cine.camTo(T.x, top + Hs * 0.42, 1.12, TOR - 1200);

    // 6. a burning log falls out of the red sky
    const Lg = Math.max(150, f.tw * 5), Th = Math.round(Lg * 0.3), land = tf.y - Th / 2 - 2, faceW = Th * 0.5;
    const lg = { x: T.x - f.dir * 30, y: top - Th * 0.2, rot: -0.3, fall: 0, burn: 1, a: 1 };
    const cracks = []; for (let j = 0; j < 6; j++) cracks.push({ y: -Th / 2 + 6 + j * (Th - 10) / 5, ph: Math.random() * 6, f: 0.05 + Math.random() * 0.05, hot: Math.random() < 0.6 });
    const rings = [0.86, 0.68, 0.5, 0.33, 0.18];
    const smoke = [];
    const LOG = 3000;
    f.draw(LOG, (g, k) => {
      g.setPosition(lg.x, lg.y).setRotation(lg.rot).setAlpha(lg.a);
      const fl = Math.random(), hl = Lg / 2;
      // flames along the top: streaming upward while it falls, roaring while it burns on the ground
      for (let j = 0; j < 11; j++) {
        const x = -hl + 8 + j * (Lg - 16) / 10 + Math.sin(j * 4.1) * 4, n1 = 0.5 + 0.5 * Math.sin(k * (13 + j * 3.1) + j * 5.3) * Math.cos(k * 7 + j * 2.2);
        const h = (8 + 36 * n1 + 6 * Math.random()) * (1 + lg.fall * 1.2) * lg.burn, w = 7 + (j % 3) * 2, lean = Math.sin(k * 17 + j) * 5 - lg.fall * 0;
        if (h < 1) continue;
        const yb = -Th / 2 + 5, tip = (hh, ww) => [x - ww, yb, x + ww, yb, x + lean * hh / h, yb - hh];
        g.fillStyle(E1, 0.75).fillTriangle(...tip(h * 1.25, w * 1.15)); g.fillStyle(E1, 0.6).fillCircle(x, yb - 2, w);
        g.fillStyle(E2, 0.9).fillTriangle(...tip(h * 0.95, w * 0.8)); g.fillStyle(E2, 0.9).fillCircle(x, yb - 2, w * 0.7);
        g.fillStyle(E3, 1).fillTriangle(...tip(h * 0.6, w * 0.5)); g.fillStyle(E4, 1).fillTriangle(...tip(h * 0.3, w * 0.28));
      }
      // loose flames breaking off the top and rising
      for (let j = 0; j < 9; j++) { const u = (k * 3 + j * 0.37) % 1, x = -hl + 12 + ((j * 53) % 97) / 97 * (Lg - 24) + Math.sin(u * 6 + j) * 4, y = -Th / 2 - 14 - u * 40 * (1 + lg.fall);
        g.fillStyle(u < 0.4 ? E3 : E2, 0.85 * (1 - u) * lg.burn).fillCircle(x, y, Math.max(0.5, 5 * (1 - u))); }
      // the bark: a dark round trunk with grooves that glow where the fire has got inside
      g.fillStyle(0x3a2412, 1).fillRect(-hl, -Th / 2, Lg, Th); g.fillStyle(0x5a3a1e, 1).fillRect(-hl, -Th / 2, Lg, Th * 0.28);
      g.fillStyle(0x24160a, 1).fillRect(-hl, Th * 0.22, Lg, Th * 0.28); g.fillStyle(0x4a2e16, 1).fillEllipse(hl, 0, faceW * 0.9, Th);
      for (const c of cracks) {
        g.lineStyle(2, 0x1a0e06, 1).beginPath(); g.moveTo(-hl + 4, c.y);
        for (let x = -hl + 4; x <= hl; x += 8) g.lineTo(x, c.y + Math.sin(x * c.f + c.ph) * 2.2); g.strokePath();
        if (c.hot) { g.lineStyle(1.5, fl > 0.5 ? E3 : E2, 0.9 * lg.burn).beginPath(); g.moveTo(-hl * 0.6, c.y);
          for (let x = -hl * 0.6; x <= hl * 0.4; x += 8) g.lineTo(x, c.y + Math.sin(x * c.f + c.ph) * 2.2); g.strokePath(); }
      }
      // a broken-off branch stub
      g.fillStyle(0x3a2412, 1).fillRect(Lg * 0.12, -Th / 2 - 9, 10, 12); g.fillStyle(0xb08050, 1).fillEllipse(Lg * 0.12 + 5, -Th / 2 - 9, 10, 4);
      // the sawn end: growth rings, charred at the rim, glowing coals in the cracks
      g.fillStyle(0x140a04, 1).fillEllipse(-hl, 0, faceW + 4, Th + 3);
      g.fillStyle(0xc89458, 1).fillEllipse(-hl, 0, faceW, Th - 2);
      for (const rr of rings) g.lineStyle(1, 0x8a5a2c, 1).strokeEllipse(-hl, 0, faceW * rr, (Th - 2) * rr);
      g.fillStyle(0x6a3e1a, 1).fillCircle(-hl, 0, 2);
      g.lineStyle(1.5, E2, 0.85 * lg.burn).lineBetween(-hl, 0, -hl - faceW * 0.32, -Th * 0.3).lineBetween(-hl, 0, -hl + faceW * 0.2, Th * 0.38);
    }, { depth: td + 2 });
    // smoke and sparks streaming off it as it falls
    f.draw(LOG, (g, k) => {
      if (lg.fall > 0.05 && k < 0.5) smoke.push({ x: lg.x + R(Lg * 0.4), y: lg.y - Th * 0.4, t: k });
      for (const p of smoke) { const age = (k - p.t) * 6; if (age > 1) continue; g.fillStyle(age < 0.3 ? 0x5a2a14 : 0x2a1e18, 0.55 * (1 - age)).fillCircle(p.x, p.y - age * 50, 6 + age * 16); }
    }, { depth: td + 1 });
    f.sfx("fallwhistle");
    const FALL = 1000;
    // a burst of fire in the sky where it breaks through, and a glow round the log as it comes
    f.ripple({ x: lg.x, y: top + 16 }, E3, { r0: 8, r: 70, w: 4, flat: 0.45, dur: 500, add: true, depth: td + 3 });
    f.burst("dot", FL, { x: lg.x, y: top + 16 }, { n: 18, r: 60, dur: 500, add: true, depth: td + 3 });
    f.draw(FALL + 200, (g) => { g.fillStyle(E2, 0.22).fillEllipse(lg.x, lg.y - Th * 0.3, Lg * 1.5, Th * 2.6); g.fillStyle(E3, 0.18).fillEllipse(lg.x, lg.y - Th * 0.5, Lg * 1.1, Th * 1.5); }, { add: true, depth: td + 1 });
    cine.camTo(T.x, T.y - 10, 1.08, FALL, "Cubic.in");
    await f.anim(lg, { y: land, rot: -0.04, duration: FALL, ease: "Cubic.in", onUpdate: () => { lg.fall = clamp01((lg.y - top) / Math.max(1, land - top)); } });
    lg.fall = 0;

    // 7. the crash: an impact frame, the foe flattened under the log, splinters, a ring of fire along the ground
    f.T.setPosition(bt.x, bt.y).setScale(bt.sx * 1.45, bt.sy * 0.28);
    f.sfx("superhit"); f.sfx("nuke");
    await Cine.impact(f, { x: T.x, y: tf.y - 8 }, E2);
    cine.snap(T.x, T.y - 4, 1.08);
    f.shake(700, 0.022); f.flash(E3, 0.4, 260);
    f.anim(lg, { y: land - 10, rot: 0.02, duration: 120, yoyo: true, ease: "Quad.out" });
    f.ripple({ x: T.x, y: tf.y }, E3, { r0: 12, r: 230, w: 4, flat: 0.2, dur: 650, add: true, depth: td + 3 });
    f.ripple({ x: T.x, y: tf.y }, E1, { r0: 12, r: 190, w: 3, flat: 0.2, dur: 650, delay: 120, add: true, depth: td + 3 });
    f.burst("chip", [0x5a3a1e, 0x8a6038, 0x3a2412], { x: T.x, y: tf.y - Th * 0.6 }, { n: 16, r: 130, a0: -Math.PI, arcw: Math.PI, grav: 80, dur: 900, rot: true, spin: 500, depth: td + 4 });
    f.burst("dot", [E2, E3, E4], { x: T.x, y: tf.y - Th }, { n: 30, r: 140, a0: -Math.PI, arcw: Math.PI, grav: 50, dur: 1000, add: true, depth: td + 4 });
    for (const sx of [-1, 1]) f.flames({ x: T.x + sx * (Lg * 0.62), y: tf.y + 2 }, { n: 3, h: 34, gap: 12, dur: 1300 });
    f.cloud("puff", [0x3a2a22, 0x55453a, 0x2a1e18], { x: T.x, y: tf.y - 10 }, { n: 10, w: Lg * 0.6, h: 10, dy: -50, rise: 30, alpha: 0.75, dur: 1400, every: 50, scale: 1.6, depth: td + 3 });
    cine.camTo(T.x, T.y - 30, 1.02, 1400, "Sine.out");
    // it burns on the ground, then falls apart into embers
    await f.wait(1100);
    f.sfx("crackle");
    f.burst("dot", [E2, E3, E1], { x: lg.x, y: lg.y }, { n: 26, r: Lg * 0.5, flat: 0.3, grav: 20, dur: 700, add: true, depth: td + 3 });
    f.anim(lg, { a: 0, burn: 0, duration: 520, ease: "Quad.in" });
    f.anim(f.T, { scaleX: bt.sx, scaleY: bt.sy, duration: 260, delay: 300, ease: "Back.out" });
    await f.wait(400);
    f.jerk(f.T, 5, 400);
    await cine.close();
  },
  // Humongous Fungus's own move. Its glowing black rhizomorphs (the "bootlaces" of Armillaria) burst out of the ground,
  // wrap the foe and drag it under. Below, the forest's whole underground network lights up, and the foe is pinballed
  // from knot to knot along it, losing HP with every bounce, until it is slammed into the heart of the network and spat out.
  mycorrhizal_menace: async (f) => {
    const S = f.s, W = MR.W, Hs = MR.H, top = f.top, T = f.t, tf = f.tf, td = f.T.depth, bt = f.baseT;
    const RH = 0x140c06, HONEY = 0xd89a3a, FX1 = 0x1a8a56, FX2 = 0x52f0a0, FX3 = 0xd8ffe8;
    const cine = Cine.open(f, { dimCol: 0x030806, dimA: 0.76 });

    // 1. the ground wakes: glowing cracks race from the giant's feet across the field to the foe
    f.sfx("rustle"); f.shake(1100, 0.003);
    cine.camTo((f.af.x + tf.x) / 2, (f.af.y + tf.y) / 2 - 10, 1.08, 1000);
    const cracks = []; for (let j = 0; j < 5; j++) cracks.push(f.path({ x: f.af.x + R(f.aw * 0.6), y: f.af.y - 2 }, { x: tf.x + R(f.tw * 0.9), y: tf.y + R(4) }, 18, 22));
    f.glow(f.a, FX2, { scale: 3, dur: 1100, alpha: 0.6 });
    f.draw(1200 + 1500, (g, k) => { const kk = k * 2.25, out = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
      cracks.forEach((c, i) => { f.stroke(g, c, kk - i * 0.1, 4, RH, out); }); }, { depth: 16 });
    await f.draw(1200, (g, k) => { cracks.forEach((c, i) => { f.stroke(g, c, k * 1.25 - i * 0.1, 1.5, FX2, 0.95); f.stroke(g, c, k * 1.25 - i * 0.1, 4, FX1, 0.35); }); }, { add: true, depth: 17 });
    await cine.reset(200);

    // 2. the cut-in
    await Cine.cutIn(f, { title: "MYCORRHIZAL MENACE", cols: [0x041a0e, FX2, FX3], spr: f.A });

    // 3. black rhizomorphs burst up round the foe, wrap it, and drag it down into the ground
    f.sfx("rustle");
    const tendr = []; for (let j = 0; j < 7; j++) { const sx = (j - 3) / 3; tendr.push({ x0: T.x + sx * f.tw * 1.6, ph: Math.random() * 6, h: f.th * (0.7 + Math.random() * 0.5), side: sx < 0 ? -1 : 1 }); }
    const sink = { k: 0 }, hole = { k: 0 };
    const vines = (front) => (g, k) => {
      const up = clamp01(k / 0.4), wrap = clamp01((k - 0.35) / 0.25), dn = sink.k;
      for (const t of tendr) {
        const tipY = tf.y - t.h * up * (1 - dn), tipX = T.x + (t.x0 - T.x) * (1 - wrap * 0.8), pts = [];
        for (let s = 0; s <= 12; s++) { const u = s / 12; pts.push({ x: t.x0 + (tipX - t.x0) * u * u + Math.sin(u * 7 + t.ph + k * 8) * 4 * (1 - u), y: tf.y + 4 + (tipY - tf.y - 4) * u }); }
        if (front === (t.side > 0 ? t.ph > 3 : t.ph <= 3)) continue;
        g.lineStyle(5, RH, 1).beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts) g.lineTo(p.x, p.y); g.strokePath();
        g.lineStyle(1.2, HONEY, 0.8).beginPath(); g.moveTo(pts[0].x - 1, pts[0].y); for (const p of pts) g.lineTo(p.x - 1.5, p.y); g.strokePath();
        const tip = pts[12]; g.fillStyle(FX2, 0.9).fillCircle(tip.x, tip.y, 2.2);
      }
      // the bands wound round the foe
      if (front && wrap > 0) for (let b = 0; b < 3; b++) {
        const y = tf.y - f.th * (0.25 + b * 0.25) * f.T.scaleY / bt.sy, w = f.tw * 1.1 * wrap;
        g.lineStyle(4, RH, 1).lineBetween(T.x - w, y + 3, T.x + w, y - 3); g.lineStyle(1, HONEY, 0.8).lineBetween(T.x - w, y + 1.5, T.x + w, y - 4.5);
      }
    };
    f.draw(1500, (g) => { const r = hole.k; if (r <= 0) return;
      g.fillStyle(0x050302, 1).fillEllipse(T.x, tf.y + 1, f.tw * 2.6 * r, 16 * r); g.lineStyle(3, 0x3a2614, 1).strokeEllipse(T.x, tf.y + 1, f.tw * 2.6 * r, 16 * r);
      g.fillStyle(FX1, 0.5 * r).fillEllipse(T.x, tf.y + 2, f.tw * 1.6 * r, 7 * r); }, { depth: td - 1 });
    f.draw(1500, vines(false), { depth: td - 1 });
    f.draw(1500, vines(true), { depth: td + 1 });
    f.burst("chip", [0x3a2614, 0x5a3e24, 0x2a1a0c], { x: T.x, y: tf.y }, { n: 14, r: 60, a0: -Math.PI, arcw: Math.PI, grav: 40, dur: 600, rot: true, depth: td + 2 });
    await f.wait(700);
    f.anim(hole, { k: 1, duration: 260, ease: "Back.out" });
    f.shiver(f.T, 300, 2); await f.wait(300);
    f.sfx("whoosh");
    cine.camTo(T.x, tf.y, 1.7, 500, "Quad.in");
    f.burst("chip", [0x3a2614, 0x5a3e24, 0x2a1a0c], { x: T.x, y: tf.y }, { n: 18, r: 80, a0: -Math.PI, arcw: Math.PI, grav: 60, dur: 700, rot: true, spin: 300, depth: td + 2 });
    await f.anim(sink, { k: 1, duration: 480, ease: "Quad.in", onUpdate: () => f.T.setScale(bt.sx * (1 + sink.k * 0.15), bt.sy * Math.max(0.001, 1 - sink.k)) });
    f.T.setVisible(false);
    if (f.miss || f.blocked) { f.T.setVisible(true).setScale(bt.sx, bt.sy); await f.hit(); f.anim(hole, { k: 0, duration: 300 }); await cine.close(); return; }

    // 4. underground: the network the giant fungus runs through, and the foe bounced along it
    const black = S.add.rectangle(-20, top - 20, W + 40, Hs + 40, 0x000000, 1).setOrigin(0).setDepth(700).setAlpha(0); f.objs.push(black);
    await f.anim(black, { alpha: 1, duration: 120 });
    cine.snap();
    // the soil: layers, stones, tree roots from above, and the network of glowing knots joined by bundles of hyphae
    const bands = [0x3c2a18, 0x332314, 0x2a1c10, 0x22160c, 0x1a1008, 0x120a05], bandY = [];
    for (let j = 0; j <= bands.length; j++) { const y = top + Hs * (0.1 + 0.9 * j / bands.length), pts = []; for (let x = -10; x <= W + 10; x += 24) pts.push({ x, y: y + R(5) }); bandY.push(pts); }
    const stones = []; for (let j = 0; j < 26; j++) stones.push({ x: Math.random() * W, y: top + Hs * (0.15 + Math.random() * 0.85), w: 4 + Math.random() * 10, h: 3 + Math.random() * 6, c: Math.random() < 0.5 ? 0x4a4038 : 0x3a322a });
    const roots = []; for (let j = 0; j < 6; j++) { const x0 = W * (0.08 + j * 0.17 + R(0.04)); roots.push({ pts: f.path({ x: x0, y: top + Hs * 0.08 }, { x: x0 + R(60), y: top + Hs * (0.35 + Math.random() * 0.25) }, 14, 14), w: 5 + Math.random() * 4 }); }
    const nodes = [], cols = 4, rows = 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) nodes.push({ x: W * (0.14 + c * 0.24) + R(W * 0.05) + (r % 2 ? W * 0.06 : 0), y: top + Hs * (0.32 + r * 0.24) + R(Hs * 0.04), r: 6 + Math.random() * 4, fl: 0 });
    const heart = { x: W * 0.5, y: top + Hs * 0.6, r: 14, fl: 0 }; nodes.push(heart);
    const edges = [];
    nodes.forEach((a, i) => { nodes.map((b, j) => ({ j, d: Math.hypot(b.x - a.x, b.y - a.y) })).filter((e) => e.j !== i).sort((p, q) => p.d - q.d).slice(0, 3)
      .forEach((e) => { if (!edges.some((x) => (x.a === e.j && x.b === i))) edges.push({ a: i, b: e.j, strands: [0, 1, 2].map(() => f.path(a, nodes[e.j], 10, 14)), p: Math.random() }); }); });
    const net = { surge: 0, oy: Hs * 0.5 };
    f.draw(5200, (g, k) => {
      const oy = net.oy;
      g.fillStyle(0x4a3620, 1).fillRect(-20, top - 20, W + 40, Hs + 40);
      for (let j = 0; j < bands.length; j++) { const P = bandY[j].map((p) => ({ x: p.x, y: p.y + oy })); P.push({ x: W + 20, y: top + Hs + 20 }, { x: -20, y: top + Hs + 20 }); g.fillStyle(bands[j], 1).fillPoints(P, true); }
      for (const s of stones) { g.fillStyle(s.c, 1).fillEllipse(s.x, s.y + oy, s.w, s.h); g.fillStyle(0x6a5e50, 0.6).fillEllipse(s.x - s.w * 0.15, s.y + oy - s.h * 0.2, s.w * 0.4, s.h * 0.3); }
      for (const r of roots) { const P = r.pts.map((p) => ({ x: p.x, y: p.y + oy })); f.stroke(g, P, 1, r.w, 0x5a3a20, 1); f.stroke(g, P, 1, r.w * 0.35, 0x7a5434, 1); }
      g.fillStyle(0x1e2a14, 1).fillRect(-20, top - 20, W + 40, Hs * 0.08 + 20 + oy);
      for (const e of edges) for (const st of e.strands) { const P = st.map((p) => ({ x: p.x, y: p.y + oy })); f.stroke(g, P, 1, 3, RH, 1); }
    }, { depth: 650 });
    f.draw(5200, (g, k) => {
      const oy = net.oy, glow = 0.55 + 0.45 * net.surge;
      for (const e of edges) {
        e.strands.forEach((st, si) => { const P = st.map((p) => ({ x: p.x, y: p.y + oy })); f.stroke(g, P, 1, 1, si ? FX1 : FX2, glow * (si ? 0.7 : 0.9)); });
        for (let q = 0; q < 2; q++) { const u = (k * (2.2 + net.surge * 5) + e.p + q * 0.5) % 1, p = f.at(e.strands[0], u); g.fillStyle(FX3, glow).fillCircle(p.x, p.y + oy, 1.8 + net.surge); }
      }
      for (const n of nodes) { const r = n.r * (1 + 0.6 * n.fl + 0.25 * net.surge), y = n.y + oy;
        g.fillStyle(FX1, 0.35 * glow + 0.3 * n.fl).fillCircle(n.x, y, r * 2.2); g.fillStyle(FX2, 0.8).fillCircle(n.x, y, r); g.fillStyle(FX3, 0.9).fillCircle(n.x, y, r * 0.45); }
    }, { add: true, depth: 651 });
    // the foe, tumbling along the network
    const fk = f.T.texture.key, foe = S.add.image(nodes[1].x, top - 40, fk).setOrigin(0.5).setDepth(655).setScale(bt.sx * 0.85); f.objs.push(foe);
    cine.showInfo(f.tside);
    const hp = { from: null, to: 0 };
    try { if (S.B && S.disp && S.disp[f.tside] != null) { hp.from = S.disp[f.tside]; const m = MR.Battle.mon(S.B, f.tside); hp.to = Math.max(0, m.hp); } } catch (e) { hp.from = null; }
    const setHp = (frac, dur) => { if (hp.from == null) return; const a = S.disp[f.tside], b = hp.to + (hp.from - hp.to) * (1 - frac), st = { k: 0 };
      f.anim(st, { k: 1, duration: dur, onUpdate: () => { S.disp[f.tside] = a + (b - a) * st.k; S.refreshInfo(f.tside); } }); };
    const counter = MR.UI.text(S, W - 12, top + Hs * 0.12, "", { color: FX3, shadow: 0x041a0e, align: "right" }).setDepth(692).setScale(2).setAlpha(0); f.objs.push(counter);
    f.anim(black, { alpha: 0, duration: 260, kill: true });
    f.anim(net, { oy: 0, duration: 520, ease: "Quad.out" });
    const order = [1, 6, 3, 8, 0, 10, 5, 11, 2, 7], NB = order.length;
    let cur = { x: nodes[order[0]].x, y: top - 40 }, spin = 0;
    for (let b = 0; b < NB; b++) {
      const n = nodes[order[b]], to = { x: n.x, y: n.y }, d = b === 0 ? 520 : Math.max(150, 400 - b * 30), from = cur, arc = b === 0 ? 0 : 18 + Math.random() * 16, st = { k: 0 };
      let ghost = 0;
      await f.anim(st, { k: 1, duration: d, ease: b === 0 ? "Quad.in" : "Sine.inOut", onUpdate: () => {
        const x = from.x + (to.x - from.x) * st.k, y = from.y + (to.y - from.y) * st.k - Math.sin(st.k * Math.PI) * arc;
        spin += 6 + b * 2; foe.setPosition(x, y).setAngle(spin);
        if (++ghost % 3 === 0) { const gh = S.add.image(x, y, fk).setOrigin(0.5).setDepth(654).setScale(foe.scaleX).setAngle(spin).setAlpha(0.35); f.objs.push(gh); f.anim(gh, { alpha: 0, duration: 220, kill: true }); }
      } });
      cur = to; n.fl = 1; f.anim(n, { fl: 0, duration: 400 });
      f.sfx(b % 3 === 2 ? "superhit" : "hit"); f.shake(110, 0.006 + b * 0.0008);
      f.ripple(to, FX2, { r0: 6, r: 34 + b * 2, w: 3, dur: 320, add: true, depth: 656 });
      f.burst("star", [FX3, FX2], to, { n: 7, r: 26, dur: 260, add: true, depth: 656 });
      f.anim(foe, { scaleX: bt.sx * 0.85 * 1.3, scaleY: bt.sy * 0.85 * 0.7, duration: 60, yoyo: true });
      setHp((b + 1) / (NB + 1), Math.min(220, d));
      counter.setText(`${b + 1} HIT${b ? "S" : ""}!`).setAlpha(1).setScale(2.6); f.anim(counter, { scale: 2, duration: 120, ease: "Quad.out" });
    }
    // the whole network surges, and the foe is slammed into its heart
    f.sfx("charge"); f.anim(net, { surge: 1, duration: 500, ease: "Quad.in" });
    const st2 = { k: 0 }, lift = { x: heart.x, y: top + Hs * 0.22 };
    await f.anim(st2, { k: 1, duration: 450, ease: "Quad.out", onUpdate: () => { foe.setPosition(cur.x + (lift.x - cur.x) * st2.k, cur.y + (lift.y - cur.y) * st2.k).setAngle(spin += 3); } });
    await f.anim(foe, { x: heart.x, y: heart.y, angle: spin + 200, duration: 220, ease: "Quad.in" });
    setHp(1, 160); counter.setText(`${NB + 1} HITS!`).setScale(3); f.anim(counter, { scale: 2.2, duration: 160 });
    f.sfx("superhit"); f.sfx("nuke");
    await Cine.impact(f, heart, FX2);
    f.shake(500, 0.02); heart.fl = 2; nodes.forEach((n) => { n.fl = 1; f.anim(n, { fl: 0, duration: 700 }); });
    f.ripple(heart, FX3, { r0: 10, r: 260, w: 4, dur: 600, add: true, depth: 656 }); f.ripple(heart, FX2, { r0: 10, r: 200, w: 3, dur: 600, delay: 120, add: true, depth: 656 });
    f.burst("dot", [FX2, FX3, 0xffffff], heart, { n: 30, r: 140, dur: 700, add: true, depth: 656 });
    f.anim(foe, { scaleX: bt.sx * 1.2, scaleY: bt.sy * 0.5, duration: 90, yoyo: true });
    await f.wait(750);

    // 5. spat back out of the ground, in a ring of honey mushrooms
    const black2 = S.add.rectangle(-20, top - 20, W + 40, Hs + 40, 0x000000, 1).setOrigin(0).setDepth(700).setAlpha(0); f.objs.push(black2);
    await f.anim(black2, { alpha: 1, duration: 140 });
    f.objs.forEach((o) => { if (o.depth >= 650 && o.depth < 660 && o.scene) o.setVisible(false); }); counter.setVisible(false);
    S.info && S.info[f.tside] && S.info[f.tside].c && S.info[f.tside].c.setVisible(false);
    net.surge = 0; cine.snap(T.x, T.y, 1.2);
    f.anim(black2, { alpha: 0, duration: 200, kill: true });
    const caps = []; for (let j = 0; j < 7; j++) { const a = Math.PI * (j / 6), d = f.tw * 1.5 + 8; caps.push({ x: T.x - Math.cos(a) * d, y: tf.y + 3 + (j % 2 ? 4 : -2), s: 0.7 + Math.random() * 0.5, k: 0, del: j * 50 }); }
    f.draw(1500, (g, k) => {
      for (const c of caps) { const u = clamp01((k * 1500 - c.del - 200) / 220), e = u < 1 ? 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2) : 1, s = c.s * e; if (u <= 0) continue;
        g.fillStyle(0xe8d8b0, 1).fillRect(c.x - 2 * s, c.y - 14 * s, 4 * s, 14 * s); g.fillStyle(0xc8b890, 1).fillRect(c.x - 2.6 * s, c.y - 9 * s, 5.2 * s, 1.5 * s);
        g.fillStyle(0xb87a2a, 1).fillEllipse(c.x, c.y - 15 * s, 16 * s, 8 * s); g.fillStyle(HONEY, 1).fillEllipse(c.x - 1 * s, c.y - 16 * s, 12 * s, 5 * s); g.fillStyle(0x6a4418, 1).fillCircle(c.x, c.y - 17 * s, 1.4 * s); }
    }, { depth: td + 1 });
    f.T.setVisible(true).setScale(bt.sx * 1.2, 0.001);
    f.sfx("superhit");
    f.burst("chip", [0x3a2614, 0x5a3e24, 0x2a1a0c], { x: T.x, y: tf.y }, { n: 20, r: 90, a0: -Math.PI, arcw: Math.PI, grav: 60, dur: 700, rot: true, spin: 300, depth: td + 2 });
    f.cloud("puff", [0x5a4a3a, 0x7a6a58], { x: T.x, y: tf.y - 6 }, { n: 8, w: f.tw * 1.4, h: 6, dy: -20, alpha: 0.7, dur: 900, every: 30, depth: td + 2 });
    cine.camTo(T.x, T.y - 10, 1.05, 900, "Sine.out");
    await f.anim(f.T, { scaleX: bt.sx, scaleY: bt.sy, duration: 320, ease: "Back.out" });
    f.anim(hole, { k: 0, duration: 400 });
    f.jerk(f.T, 5, 500);
    await f.wait(700);
    await cine.close();
  },

  // ===== SPORE: puffballs and earthstars =====
  // The puffball squeezes and a little spore puff drifts onto the foe.
  spore_puff: async (f) => {
    await f.squash(f.A, 1.12, 0.85, 90);
    f.cloud("puff", SPORET, f.mouth(), { n: 4, w: 6, h: 4, dur: 420, scale: 0.8, dx: f.dir * 12 });
    await f.stream("spore", [0xb8a068, SPORET], f.mouth(), f.t, { n: 10, every: 25, dur: 360, spread: 14, arc: 8 });
    f.hit({ knock: false }); await f.cloud("puff", 0xd4c08a, f.t, { n: 5, w: 16, h: 10, dur: 460, alpha: 0.7 });
  },
  // A thick, drowsy cloud settles around the foe and it nods off.
  spore_cloud: async (f) => {
    await f.squash(f.A, 1.15, 0.82, 100);
    await f.stream("puff", [0xd8c89a, 0xc8b888], f.mouth(), f.t, { n: 6, every: 50, dur: 420, spread: 12, alpha: 0.7, scale: 1.2 });
    f.hit({ knock: false });
    f.cloud("puff", [0xd0c090, 0xe0d4a8], f.t, { n: 12, w: f.tw * 0.65, h: f.th * 0.4, scale: 1.6, alpha: 0.75, dur: 1000, every: 20 });
    await f.wait(380); f.squash(f.T, 1.04, 0.94, 200); await f.zs(f.head(f.T));
  },
  // A fan of fine spore dust right in the foe's eyes.
  dust_screen: async (f) => {
    const face = { x: f.t.x, y: f.t.y - f.th * 0.2 };
    await f.stream("dot", [0xd8c89a, 0xb8a878], f.mouth(), face, { n: 26, every: 10, dur: 280, spread: 20, ease: "Linear", alpha: 0.85 });
    f.hit({ knock: false }); f.shiver(f.T, 260);
    await f.cloud("puff", 0xcbb88a, face, { n: 8, w: f.tw * 0.55, h: 10, alpha: 0.6, dur: 700 });
  },
  // Raindrops strike the puffball and each one squirts out a jet of spores (how real puffballs spread).
  raindrop_puff: async (f) => {
    const top = f.head(f.A), ps = [];
    for (let j = 0; j < 3; j++) ps.push((async () => {
      const d = f.img("drop", 0x9cc8ff, top.x + R(8), top.y - 70, { scale: 1.2 }); d.setVisible(false);
      await f.anim(d, { y: top.y + 4, duration: 260, delay: j * 170, ease: "Quad.in", onStart: () => d.setVisible(true), kill: true });
      f.squash(f.A, 1.1, 0.88, 60); f.burst("dot", 0xa8d0ff, top, { n: 4, r: 8, a0: Math.PI, arcw: Math.PI, dur: 200 });
      await f.stream("spore", [0xb8a068, SPORET, 0x8a7048], top, f.t, { n: 7, every: 14, dur: 320, spread: 12, arc: 22 });
    })());
    await Promise.all(ps); f.hit(); await f.cloud("puff", SPORET, f.t, { n: 5, w: 14, h: 8, dur: 420, alpha: 0.7 });
  },
  // Trillions of spores at once: the field browns out and a spore vortex engulfs the foe.
  spore_storm: async (f) => {
    const dim = f.dim(0x3a3020, 0.28, 250); await f.squash(f.A, 1.2, 0.8, 120);
    f.stream("spore", [SPORET, 0xa89060, 0xe0d0a0], f.mouth(), f.t, { n: 28, every: 12, dur: 380, spread: 30, arc: 20 });
    const n = 40, ims = [], seeds = [];
    for (let j = 0; j < n; j++) { ims.push(f.img(j % 3 ? "spore" : "dot", [SPORET, 0xa89060, 0xe0d0a0], f.t.x, f.t.y, { scale: 0.8 + Math.random() * 0.6 })); seeds.push({ a: Math.random() * Math.PI * 2, r: 10 + Math.random() * f.tw, h: R(f.th * 0.45), s: 0.7 + Math.random() * 0.6 }); }
    const st = { k: 0 };
    const v = f.anim(st, { k: 1, duration: 900, delay: 150, onUpdate: () => { ims.forEach((im, j) => { const s = seeds[j], a = s.a + st.k * Math.PI * 5 * s.s, r = s.r * (0.6 + 0.4 * Math.sin(st.k * Math.PI)); im.setPosition(f.t.x + Math.cos(a) * r, f.t.y + s.h + Math.sin(a) * r * 0.35); im.setAlpha(Math.sin(st.k * Math.PI)); }); } });
    await f.wait(620); f.hit({ k: 6, shake: 240, si: 0.01 }); await v; ims.forEach((i) => i.destroy()); f.undim(dim);
  },

  // ===== JELLY: jelly fungi =====
  // It stretches out and lands a wet, wobbly slap.
  jelly_slap: async (f) => {
    const b = f.baseA; f.anim(f.A, { scaleX: { from: b.sx, to: b.sx * 1.35 }, scaleY: { from: b.sy, to: b.sy * 0.8 }, duration: 120, yoyo: true });
    await f.lunge(30, 120); f.hit({ k: 6 });
    f.burst("drop", [JELLYY, 0xf8d060], f.t, { n: 8, r: 22, grav: 20, dur: 360, alpha: 0.85 });
    await f.wobble(f.T, 320);
  },
  // Rain soaks into it and it swells back up, glistening (jelly fungi revive after drying out).
  rehydrate: async (f) => {
    await f.fall("drop", 0x8cc0ff, { x: f.a.x, w: f.aw * 0.4, y0: f.a.y - f.ah - 40, y1: f.a.y - f.ah * 0.3, n: 10, dur: 320, every: 35 });
    const b = f.baseA; await f.anim(f.A, { scaleX: { from: b.sx, to: b.sx * 1.15 }, scaleY: { from: b.sy, to: b.sy * 1.12 }, duration: 220, yoyo: true, ease: "Sine.out" });
    f.wobble(f.A, 260); await f.pop("star", 0xfff4c0, f.a, { n: 6, w: f.aw * 0.5, h: f.ah * 0.35, dur: 420, add: true });
  },
  // It firms into a wobbling dome of jelly.
  gel_shield: async (f) => {
    const b = f.af, w = f.aw * 1.35, h = f.ah * 1.05;
    const g = await f.draw(560, (g, k) => {
      const e = Math.min(1, k * 2.2), wob = 1 + Math.sin(k * Math.PI * 6) * 0.06 * (1 - k), rw = w * e * wob, rh = h * e / wob;
      g.fillStyle(JELLYY, 0.3).slice(b.x, b.y, 1, Math.PI, 0, false).fillPath();
      g.fillStyle(JELLYY, 0.3).fillEllipse(b.x, b.y - rh / 2, rw * 2, rh);
      g.lineStyle(2, 0xf8d878, 0.9).strokeEllipse(b.x, b.y - rh / 2, rw * 2, rh);
      g.lineStyle(2, 0xffffff, 0.7).beginPath().arc(b.x - rw * 0.3, b.y - rh * 0.65, rw * 0.35, Math.PI * 1.1, Math.PI * 1.5).strokePath();
    }, { keep: true, depth: f.A.depth + 1 });
    await f.wait(150); await f.fade(g, 260);
  },
  // It jiggles itself up and crashes into the foe.
  wobble_crash: async (f) => {
    await f.wobble(f.A, 260); f.afterimage(f.A, 2); await f.lunge(40, 130);
    f.hit({ k: 10, shake: 180, si: 0.01 }); f.burst("drop", [JELLYY, 0xf8d060], f.t, { n: 12, r: 30, grav: 24, dur: 420 });
    await f.wobble(f.T, 340);
  },

  // ===== SLIME: slime molds =====
  // A fan of yellow plasmodium veins flows across the ground and over the foe.
  engulf: async (f) => {
    const g = await f.grow(f.fan(7, 12).map((pts, j) => ({ pts, w: 2, col: j % 2 ? SLIMEY : 0xd6c33a, at: j * 0.04, len: 0.75 })), { dur: 560, keep: true, depth: 72 });
    f.hit({ knock: false }); f.squash(f.T, 1.06, 0.94, 140);
    const o = await f.draw(380, (g, k) => g.fillStyle(SLIMEY, 0.45 * Math.sin(k * Math.PI)).fillEllipse(f.t.x, f.t.y + f.th * 0.1, f.tw * 2.1, f.th * 0.9), { keep: true, depth: 73 });
    f.fade(o, 100); f.fade(g, 280);
  },
  // Cytoplasm shuttles back and forth through its veins, and it speeds up.
  plasmodial_stream: async (f) => {
    const br = f.network({ x: f.af.x, y: f.af.y - 3 }, 6, 64, false);
    const g = await f.grow(br.map((pts) => ({ pts, w: 2, col: 0xd6c33a })), { dur: 300, keep: true, depth: f.A.depth - 1 });
    for (let rep = 0; rep < 2; rep++) await Promise.all(br.map((pts) => f.along("soft", 0xfff080, rep ? [...pts].reverse() : pts, { dur: 260, add: true, depth: f.A.depth - 1 })));
    f.afterimage(f.A, 3); await f.nudge(f.A, f.dir * 8, 0, 80); f.fade(g, 200);
  },
  // A glossy slime trail creeps to the foe and glues it in place.
  slime_trail: async (f) => {
    const p = { x: f.af.x + f.dir * 10, y: f.af.y - 4 }, q = { x: f.tf.x, y: f.tf.y - 3 };
    const g = await f.draw(420, (g, k) => {
      const e = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
      g.lineStyle(9, 0xb8a428, 0.7).lineBetween(p.x, p.y, e.x, e.y); g.lineStyle(3, 0xfff4a0, 0.8).lineBetween(p.x, p.y - 2, e.x, e.y - 2);
      g.fillStyle(SLIMEY, 0.9).fillEllipse(e.x, e.y, 14, 7);
    }, { keep: true, depth: 19, ease: "Sine.out" });
    f.hit({ knock: false }); f.squash(f.T, 1.05, 0.92, 140);
    await f.drips(f.T, 0xd6c33a, { n: 4, dur: 440 }); f.fade(g, 300);
  },
  // The plasmodium hardens into a crust under the foe, then bursts in a cloud of dark spores.
  aethalium_burst: async (f) => {
    await f.stream("soft", SLIMEY, f.mouth(), f.tf, { n: 8, every: 30, dur: 320, spread: 10 });
    const b = f.tf, w = f.tw * 0.9;
    const g = await f.draw(400, (g, k) => {
      const c = mix(SLIMEY, 0xb89a70, k);
      for (let j = 0; j < 5; j++) g.fillStyle(j % 2 ? c : dark(c, 0.1)).fillCircle(b.x + (j - 2) * w * 0.35, b.y - 3, (6 + (j % 3) * 3) * Math.min(1, k * 1.4));
    }, { keep: true, depth: 72 });
    f.shake(120); await f.wait(80); f.hit({ k: 8, up: 6, shake: 200 }); g.destroy();
    f.burst("chip", [0xb8a070, 0x9a8458], b, { n: 10, r: 30, a0: Math.PI, arcw: Math.PI, grav: 20, dur: 420 });
    await f.cloud("puff", [0x3a2a28, 0x4a3632], { x: f.t.x, y: f.t.y + f.th * 0.15 }, { n: 10, w: f.tw * 0.6, h: f.th * 0.3, dy: -20, alpha: 0.85, dur: 800, scale: 1.4, every: 20 });
  },

  // ===== LICHEN =====
  // Drops of lichen acid hiss and etch pits into the foe.
  lichen_acid: async (f) => {
    await f.stream("drop", [0xc8e070, 0xa8c850], f.mouth(), f.t, { n: 6, every: 40, dur: 340, arc: 18, spread: 12 });
    f.hit({ knock: false }); f.spots(f.T, 0x5a6a40, { n: 7, r: [2, 5], dur: 440 });
    await f.rise("bubble", [0xd8f0a0, 0xc8e070], f.t, { n: 9, w: f.tw * 0.5, h: f.th * 0.3, dist: 16, dur: 420, every: 25 });
  },
  // A mosaic of crust plates spreads over it.
  crust_guard: async (f) => {
    await f.pop("plate", [LICH, 0xa8c4a0, 0xc8c890, 0x7a9a80], { x: f.a.x, y: f.a.y + f.ah * 0.05 }, { n: 16, w: f.aw * 0.65, h: f.ah * 0.42, dur: 620, every: 25, depth: f.A.depth + 1, scale: 1.2 });
    await f.shine(f.A);
  },
  // Sunlight pours down; its algae cells glow green and give off oxygen bubbles.
  algal_boost: async (f) => {
    const x = f.a.x, y1 = f.af.y, y0 = f.top;
    const g = await f.draw(300, (g, k) => g.fillStyle(0xfff0a0, 0.3 * k).fillPoints([{ x: x - 14, y: y0 }, { x: x + 14, y: y0 }, { x: x + f.aw * 1.1, y: y1 }, { x: x - f.aw * 1.1, y: y1 }], true), { keep: true, add: true, depth: 66 });
    await f.pop("cell", [0x6ab04a, 0x8ac860], f.a, { n: 10, w: f.aw * 0.6, h: f.ah * 0.42, dur: 480, every: 30 });
    f.rise("bubble", 0xe0f4ff, f.a, { n: 8, w: f.aw * 0.5, h: f.ah * 0.35, dist: 40, dur: 600 });
    f.glow(f.a, 0xc8f080, { scale: 2, dur: 500 }); await f.fade(g, 300);
  },
  // Frost crystals creep in from the edges and flakes fall.
  hard_frost: async (f) => {
    f.flash(0xe8f6ff, 0.4, 240);
    const flakes = f.fall("flake", [0xf0f8ff, 0xd8ecff], { x: MR.W / 2, w: MR.W / 2, y0: Math.max(f.top, 0), y1: MR.BH - 70, n: 24, dur: 900, every: 22, slant: 20, spin: true, jit: 60, ease: "Linear" });
    const paths = [];
    for (const side of [0, 1]) for (let j = 0; j < 4; j++) { const x0 = side ? MR.W : 0, y = 40 + j * 50 + R(10), q = { x: x0 + (side ? -1 : 1) * (60 + Math.random() * 40), y: y + R(20) }, pts = f.path({ x: x0, y }, q, 6, 8); paths.push({ pts, w: 2, col: 0xd8f0ff, len: 0.7 }); for (let b = 2; b < 8; b += 2) { const m = pts[b]; paths.push({ pts: [m, { x: m.x + (side ? -1 : 1) * 8, y: m.y - 8 }], w: 1, col: 0xf4fcff, at: 0.3 + b * 0.05, len: 0.3 }); paths.push({ pts: [m, { x: m.x + (side ? -1 : 1) * 8, y: m.y + 8 }], w: 1, col: 0xf4fcff, at: 0.3 + b * 0.05, len: 0.3 }); } }
    const g = await f.grow(paths, { dur: 520, keep: true, depth: 66 });
    await flakes; f.fade(g, 300);
  },
  // A volley of bitter usnic-acid darts.
  usnic_volley: async (f) => {
    const m = f.mouth(), ps = [];
    for (let j = 0; j < 6; j++) ps.push(f.proj("streak", [0xc8d860, 0xb0c850], { x: m.x + R(10), y: m.y + R(10) }, { x: f.t.x + R(14), y: f.t.y + R(14) }, { dur: 230, delay: j * 55, aim: true, trail: true, ease: "Linear" })
      .then(() => { f.hit({ k: 3 }); f.burst("dot", 0xd8e870, f.t, { n: 4, r: 12, dur: 200 }); }));
    await Promise.all(ps); await f.wait(120);
  },

  // ===== STINK: stinkhorns =====
  // Wavy lines of rotten-meat stench drift over; flies arrive and the foe recoils.
  carrion_stench: async (f) => {
    const ps = [];
    for (let j = 0; j < 5; j++) { const p = { x: f.a.x + R(f.aw * 0.5), y: f.a.y - f.ah * 0.3 }, q = { x: f.t.x + R(f.tw * 0.6), y: f.t.y + R(8) }; ps.push(f.draw(620, (g, k) => {
      const c = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k - Math.sin(k * Math.PI) * 20 }, a = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
      g.lineStyle(2, 0x8a9a30, a * 0.9).beginPath(); for (let i = 0; i <= 8; i++) { const y = c.y - 9 + i * 2.2, x = c.x + Math.sin(i * 0.9 + k * 14) * 3; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.strokePath();
    }, { delay: j * 70 })); }
    await Promise.all(ps); f.hit({ knock: false }); f.nudge(f.T, f.dir * 8, 0, 120, 80);
    const fl = []; for (let j = 0; j < 3; j++) { const i = f.img("fly", 0x2a2a1a, f.t.x, f.t.y, {}); fl.push(i); }
    const st = { k: 0 };
    await f.anim(st, { k: 1, duration: 520, onUpdate: () => fl.forEach((i, j) => { const a = st.k * Math.PI * 4 + j * 2.1; i.setPosition(f.t.x + Math.cos(a) * (f.tw + 6) + R(1.5), f.t.y - f.th * 0.2 + Math.sin(a * 1.3) * 10); i.setFlipX(Math.sin(a) > 0); }) });
    fl.forEach((i) => f.fade(i, 150));
  },
  // A swarm of spore-carrying flies zigzags over and mobs the foe.
  fly_swarm: async (f) => {
    const m = f.mouth(), fl = [];
    for (let j = 0; j < 8; j++) fl.push({ i: f.img("fly", 0x2a2a1a, m.x, m.y, {}), ph: Math.random() * 6, sp: 0.7 + Math.random() * 0.6, r: 10 + Math.random() * f.tw, d: j * 0.03 });
    const st = { k: 0 }; let hits = 0;
    await f.anim(st, { k: 1, duration: 1000, onUpdate: () => {
      for (const F of fl) {
        const k = clamp01(st.k - F.d); let x, y;
        if (k < 0.35) { const u = k / 0.35; x = m.x + (f.t.x - m.x) * u + Math.sin(u * 20 + F.ph) * 8; y = m.y + (f.t.y - m.y) * u - Math.sin(u * Math.PI) * 30 + Math.cos(u * 17 + F.ph) * 6; }
        else if (k < 0.85) { const a = (k - 0.35) * 18 * F.sp + F.ph; x = f.t.x + Math.cos(a) * F.r; y = f.t.y + Math.sin(a * 1.4) * f.th * 0.3; }
        else { const u = (k - 0.85) / 0.15; x = f.t.x + Math.cos(F.ph) * (F.r + u * 80); y = f.t.y - u * 90; F.i.setAlpha(1 - u); }
        F.i.setPosition(x + R(1), y + R(1)); F.i.setFlipX(x < F.i.x);
      }
      const h = Math.floor((st.k - 0.4) / 0.1); if (h >= hits && st.k > 0.4 && st.k < 0.85) { hits = h + 1; f.hit({ k: 3 }); f.burst("spore", 0x6a5a20, f.t, { n: 3, r: 12, dur: 200 }); }
    } });
    fl.forEach((F) => F.i.destroy());
  },
  // Gobs of slimy, smelly spore goo (gleba) splatter on the foe and slide down.
  gleba_splash: async (f) => {
    await f.stream("blob", [0x5a4a1a, 0x4a3c14], f.mouth(), f.t, { n: 4, every: 60, dur: 340, arc: 28, spread: 10, scale: 0.9 });
    f.hit({ k: 4 }); f.burst("drop", [0x6a5a20, STINKO], f.t, { n: 10, r: 24, grav: 18, dur: 380 });
    await f.drips(f.T, 0x4a3c14, { n: 5, dur: 480 });
  },
  // Its egg splits, the stinkhorn shoots up in an instant and rams the foe.
  egg_burst: async (f) => {
    const b = f.baseA, e = f.img("egg", 0xf0e8e0, f.af.x, f.af.y + 2, { ox: 0.5, oy: 1, scale: Math.max(1.4, f.aw / 10), depth: f.A.depth + 1 });
    const ew = e.x; await f.anim(e, { x: { from: ew - 2, to: ew + 2 }, duration: 45, yoyo: true, repeat: 3 });
    f.A.setScale(b.sx, b.sy * 0.35); e.destroy();
    f.burst("chip", [0xf0e8e0, 0xd8d0c4], { x: f.af.x, y: f.af.y - 8 }, { n: 10, r: 26, a0: Math.PI, arcw: Math.PI, grav: 20, dur: 380 });
    await f.anim(f.A, { scaleY: b.sy * 1.15, duration: 150, ease: "Back.out" }); f.A.setScale(b.sx, b.sy);
    f.afterimage(f.A, 2); await f.lunge(38, 120);
    f.hit({ k: 10, shake: 200, si: 0.01 }); await f.burst("star", 0xffffff, f.t, { n: 6, r: 20, dur: 260 });
  },

  // ===== SHELF: brackets and conks =====
  // A swing with its hard, woody edge; wood chips fly.
  conk_bash: async (f) => {
    await f.lunge(26, 120, 40); f.hit({ k: 8 }); f.shake(100);
    await f.burst("chip", [WOOD, 0x9a7a54], f.t, { n: 10, r: 28, grav: 24, rot: true, spin: 300, dur: 420 });
  },
  // New woody layers stack up on it, one after another (conks add a pore layer each year).
  pore_wall: async (f) => {
    const bands = [];
    for (let j = 0; j < 5; j++) { const y = f.af.y - 6 - j * f.ah * 0.17, bb = f.img("band", j % 2 ? 0x9a8a72 : 0x8a7a66, f.a.x, y + 28, { scale: 1, alpha: 0, depth: f.A.depth + 1 }); bb.setScale(f.aw * 1.6 / 16, 1.4); bands.push(bb); await f.anim(bb, { y, alpha: 0.95, duration: 110, ease: "Back.out" }); }
    await f.shine(f.A); bands.forEach((bb) => f.fade(bb, 220)); await f.wait(120);
  },
  // A big bracket shelf springs up in front of it as a shield.
  conk_shield: async (f) => {
    const c = { x: f.a.x + f.dir * f.aw * 0.7, y: f.a.y };
    const s = f.img("bracket", 0x9a8a70, c.x, c.y, { scale: 0.2, depth: f.A.depth + 1 }); s.setFlipX(f.dir < 0);
    await f.anim(s, { scale: 2.4, duration: 220, ease: "Back.out" });
    f.ripple(c, 0xf0e8d8, { r0: 6, r: 34, dur: 300, flat: 1.4, add: true }); await f.pop("star", 0xffffff, c, { n: 3, w: 12, h: 10, dur: 300, add: true }); await f.wait(120); await f.fade(s, 220);
  },
  // A heavy bracket drops from above onto the foe.
  bracket_slam: async (f) => {
    const s = f.img("bracket", 0x7a7062, f.t.x, f.top - 16, { scale: 2.6 }); s.setFlipX(f.dir > 0);
    await f.anim(s, { y: f.t.y - f.th * 0.3, duration: 300, ease: "Quad.in" });
    f.hit({ k: 4, shake: 220, si: 0.012 }); f.squash(f.T, 1.15, 0.8, 110);
    f.burst("chip", [0x8a7a66, WOOD], f.tf, { n: 10, r: 34, a0: Math.PI, arcw: Math.PI, grav: 20, dur: 420 });
    await f.anim(s, { alpha: 0, y: s.y + 10, duration: 250, kill: true });
  },
  // Rings of heartwood close in and crush the foe.
  heartwood_crush: async (f) => {
    await f.draw(520, (g, k) => { for (let j = 0; j < 5; j++) { const r = (1 - k) * 80 + j * 7 * (1 - k * 0.6) + f.tw * 0.5; g.lineStyle(3, j % 2 ? 0x6a4a2c : 0x8a6a44, 0.9).strokeEllipse(f.t.x, f.t.y, r * 2, r * 2.2); } }, { ease: "Quad.in" });
    f.hit({ k: 4, shake: 240, si: 0.014 }); f.squash(f.T, 0.8, 1.1, 130);
    await f.burst("chip", [0x9a7a50, WOOD], f.t, { n: 12, r: 34, rot: true, spin: 200, dur: 420 });
  },

  // ===== EMBER =====
  // Glowing embers drift over and smoulder on the foe.
  smolder: async (f) => {
    await f.stream("soft", [0xff8040, 0xff5020], f.mouth(), f.t, { n: 5, every: 60, dur: 380, spread: 8, add: true, arc: 10 });
    f.hit({ knock: false }); f.pop("soft", [0xff5020, 0xff9040], f.t, { n: 7, w: f.tw * 0.45, h: f.th * 0.3, dur: 520, add: true });
    await f.smoke(f.t, { n: 7, dur: 800 });
  },
  // A spark is struck, the tinder catches and flares up on the foe (people carried tinder conks, amadou, to light fires).
  tinder_flare: async (f) => {
    const m = f.mouth(); f.sfx("crackle"); f.burst("star", [0xfff0a0, 0xffd060], m, { n: 6, r: 12, dur: 200, add: true });
    await f.proj("dot", 0xffd060, m, f.t, { dur: 260, arc: 16, trail: true, add: true });
    f.hit({ knock: false }); f.glow(f.t, 0xff8030, { scale: 2, dur: 520 });
    await f.flames({ x: f.tf.x, y: f.tf.y }, { n: 3, h: f.th * 0.65, dur: 520 });
    await f.smoke(f.t, { n: 4, dur: 500 });
  },
  // The sun blazes, heat shimmers and the ground cracks.
  dry_spell: async (f) => {
    const sun = { x: MR.W * 0.78, y: Math.max(f.top + 36, 30) };
    const g = await f.draw(520, (g, k) => {
      g.fillStyle(0xffd060, 0.25).fillCircle(sun.x, sun.y, 26 * k); g.fillStyle(0xffe890, 0.9).fillCircle(sun.x, sun.y, 13 * k);
      g.lineStyle(2, 0xffc040, 0.8); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + k * 0.8; g.lineBetween(sun.x + Math.cos(a) * 17, sun.y + Math.sin(a) * 17, sun.x + Math.cos(a) * (17 + 14 * k), sun.y + Math.sin(a) * (17 + 14 * k)); }
    }, { keep: true, add: true, ease: "Sine.out" });
    f.flash(0xffb040, 0.25, 320);
    const cracks = []; for (const b of [f.af, f.tf]) for (let j = 0; j < 4; j++) { const a = Math.PI + j / 3 * Math.PI; cracks.push({ pts: f.path(b, { x: b.x + Math.cos(a) * 40, y: b.y + 4 - Math.abs(Math.sin(a)) * 4 }, 3, 6), w: 1, col: 0x6a4a2a }); }
    const c = await f.grow(cracks, { dur: 360, keep: true, depth: 19 });
    await f.rise("streak", 0xffe0b0, { x: MR.W / 2, y: MR.BH - 90 }, { n: 10, w: MR.W / 2, h: 20, dist: 30, dur: 500, alpha: 0.5 });
    f.fade(g, 300); f.fade(c, 300);
  },
  // A line of fire races across the ground and engulfs the foe.
  wildfire: async (f) => {
    const dim = f.dim(0x401000, 0.28, 200); f.sfx("crackle");
    const ps = []; for (let j = 0; j <= 6; j++) { const u = j / 6; ps.push(f.wait(j * 60).then(() => f.flames({ x: f.af.x + (f.tf.x - f.af.x) * u, y: f.af.y + (f.tf.y - f.af.y) * u }, { n: 2, h: 22, dur: 420, gap: 8 }))); }
    await f.wait(420); f.hit({ k: 6, shake: 260, si: 0.012 }); f.flash(0xff6020, 0.3, 220);
    await f.flames(f.tf, { n: 5, h: f.th * 1.1, dur: 620, gap: f.tw * 0.35 });
    f.smoke(f.t, { n: 9, dur: 900 }); await Promise.all(ps); f.undim(dim);
  },

  // ===== MOLD: molds and yeasts =====
  // A few spores land on the foe and grow into round fuzzy colonies, like spots on old bread.
  mold_spot: async (f) => {
    await f.stream("spore", [MOLDC, 0x6aa8a0], f.mouth(), f.t, { n: 6, every: 45, dur: 360, spread: 14, arc: 12 });
    f.hit({ knock: false });
    await f.pop("colony", [MOLDC, 0x5f9c8a, 0x6a7a4a], f.t, { n: 6, w: f.tw * 0.5, h: f.th * 0.3, dur: 620, every: 60, depth: f.T.depth + 1 });
  },
  // It lunges; grey-green fuzz spreads over the foe and toxin droplets bead on it.
  spoil: async (f) => {
    await f.lunge(20, 110); f.hit();
    f.mesh(f.T, 0xd8e4dc, { n: 14, dur: 520 });
    await f.spots(f.T, 0x5f8a6a, { n: 8, r: [3, 6], dur: 560 });
    await f.pop("drop", [0x9a6ab8, 0x7a8a4a], f.t, { n: 5, w: f.tw * 0.4, h: f.th * 0.25, dur: 380 });
  },
  // Yeast cells bud and multiply around it while bubbles of carbon dioxide fizz upward.
  ferment: async (f) => {
    f.pop("cell", [0xe8d8a0, 0xd8c890, 0xf0e4b8], f.a, { n: 12, w: f.aw * 0.6, h: f.ah * 0.4, dur: 560, every: 30 });
    await f.rise("bubble", [0xf8f0d0, 0xe0f0ff], { x: f.a.x, y: f.af.y - 6 }, { n: 14, w: f.aw * 0.55, h: 6, dist: f.ah * 0.9, dur: 700, every: 30 });
    f.glow(f.a, 0xf0d080, { scale: 1.8, dur: 420 }); await f.squash(f.A, 1.06, 1.08, 140);
  },
  // Its cell walls darken; a black melanin shell closes around it and drinks in the light.
  melanin_shield: async (f) => {
    const r0 = Math.max(f.aw, f.ah * 0.6) * 1.1;
    const g = await f.draw(420, (g, k) => { g.lineStyle(4, 0x1c1820, 0.75 * k).strokeEllipse(f.a.x, f.a.y, r0 * 2 * k, r0 * 1.6 * k); g.fillStyle(0x2a2430, 0.22 * k).fillEllipse(f.a.x, f.a.y, r0 * 2 * k, r0 * 1.6 * k); }, { keep: true, ease: "Back.out" });
    await f.stream("soft", [0xc8a8ff, 0xffffff], { x: f.a.x - f.dir * 60, y: f.top + 20 }, f.a, { n: 8, every: 30, dur: 300, spread: f.aw * 0.4, add: true, ease: "Linear" });
    await f.shine(f.A); f.fade(g, 320);
  },
  // One colony becomes two, four, eight... until rings of mold cover the foe.
  mold_bloom: async (f) => {
    await f.stream("spore", [MOLDC, 0x2a2a30], f.mouth(), f.t, { n: 4, every: 40, dur: 320, spread: 8 });
    const ps = [];
    for (let j = 0; j < 4; j++) ps.push(f.wait(j * 130).then(() => f.pop("colony", [MOLDC, 0x5f9c8a, 0x3a5a4a], f.t, { n: 2 << j, w: f.tw * (0.2 + j * 0.15), h: f.th * (0.12 + j * 0.08), dur: 520, every: 12, depth: f.T.depth + 1 })));
    await f.wait(360); f.hit({ k: 4 }); f.ripple(f.t, 0xe0ece8, { r0: 6, r: f.tw * 1.1, n: 2, flat: 0.6 });
    await Promise.all(ps);
  },
  // Dry chains of conidia snap off its stalks and blast across the field in a dark gust.
  conidia_blast: async (f) => {
    const dim = f.dim(0x1a2228, 0.3, 220); await f.squash(f.A, 1.15, 0.86, 120);
    const m = f.mouth(), ps = [];
    for (let j = 0; j < 14; j++) ps.push(f.proj("chain", [MOLDC, 0x2a2a30, 0x6a7a4a], { x: m.x + R(8), y: m.y + R(10) }, { x: f.t.x + R(f.tw * 0.6), y: f.t.y + R(f.th * 0.35) }, { dur: 300, delay: j * 30, aim: true, arc: 14 + R(10), ease: "Sine.in" }));
    await f.wait(380); f.hit({ k: 6, shake: 220, si: 0.01 });
    f.burst("spore", [MOLDC, 0x2a2a30, 0x8aa8a0], f.t, { n: 16, r: f.tw * 0.9, dur: 520 });
    await Promise.all(ps); await f.cloud("puff", [0x5a6a6e, 0x3a4a50], f.t, { n: 6, w: f.tw * 0.5, h: 10, alpha: 0.6, dur: 600 }); f.undim(dim);
  },
};

// ---------- the expansion's moves (Tom, Dec 30: "New moves will need cool new personalized animations too!") ----------
Object.assign(SHAPES, {
  truffle: [10, 9, (g, c) => { g.fillStyle(c).fillEllipse(5, 4.5, 10, 9); g.fillStyle(lite(c, 0.25)); for (const [x, y] of [[2, 3], [5, 2], [7, 4], [3, 6], [6, 6]]) g.fillRect(x, y, 1, 1); g.fillStyle(lite(c, 0.45)).fillRect(3, 2, 2, 1); }],
  mcap: [12, 12, (g, c) => { g.fillStyle(0xf4f0e6).fillRect(5, 5, 3, 7); g.fillStyle(c).fillEllipse(6, 5, 12, 7); g.fillStyle(lite(c, 0.35)).fillRect(3, 3, 3, 1); g.fillStyle(dark(c, 0.3)).fillRect(1, 6, 10, 1); }],
  hat: [6, 9, (g, c) => { g.fillStyle(0xe0ecf0, 0.75).fillEllipse(3, 6, 5, 5); g.fillStyle(0xffffff).fillRect(2, 5, 1, 1); g.fillStyle(c).fillEllipse(3, 2, 6, 4); }],
  grape: [7, 7, (g, c) => { g.fillStyle(c).fillCircle(3.5, 3.5, 3.4); g.fillStyle(lite(c, 0.5)).fillRect(2, 2, 1, 1); g.fillStyle(dark(c, 0.3)).fillRect(4, 5, 2, 1); }],
  fang: [5, 8, (g, c) => { g.fillStyle(c).fillTriangle(0, 0, 5, 0, 2.5, 8); g.fillStyle(lite(c, 0.4)).fillRect(1, 0, 1, 4); }],
});
const NEW_FX = {
  // ---- ROOT ----
  // Truffle Scent: wavy ribbons of aroma rise out of the soil under the foe and wind around it; the foe sniffs and wobbles.
  truffle_scent: async (f) => {
    const b = f.tf, ribbons = [];
    for (let j = 0; j < 5; j++) { const x0 = b.x + R(f.tw * 0.8), pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push({ x: x0 + Math.sin(u * 7 + j) * 8 + (f.t.x - x0) * u * 0.6, y: b.y - u * f.th * 1.1 }); } ribbons.push({ pts, w: 2, col: j % 2 ? 0xe8d8a8 : 0xd8c088, a: 0.7, at: j * 0.1, len: 0.7 }); }
    const g = await f.grow(ribbons, { dur: 620, keep: true }); f.hit({ knock: false });
    f.rise("soft", [0xf0e0b0, 0xe0c890], f.t, { n: 10, w: f.tw * 0.6, h: f.th * 0.3, dist: 30, dur: 600, alpha: 0.7 });
    await f.wobble(f.T, 420); f.fade(g, 260);
  },
  // Truffle Dig: the ground under the foe cracks, soil sprays up and a warty truffle bursts out of it.
  truffle_dig: async (f) => {
    await f.squash(f.A, 1.1, 0.8, 140); f.dust(f.af, 0.8);
    const b = { x: f.tf.x, y: f.tf.y - 2 };
    await f.draw(260, (g, k) => { g.lineStyle(2, SOILC, 1); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI + 0.3; g.lineBetween(b.x, b.y, b.x + Math.cos(a) * f.tw * k, b.y + Math.sin(a) * 4 * k); } });
    f.burst("chip", [SOILC, 0x7a5a38, 0x4a3420], b, { n: 14, r: 40, a0: -Math.PI, arcw: Math.PI, grav: 20, rot: true, spin: 240, dur: 520 });
    const t = f.img("truffle", 0x2a2422, b.x, b.y, { scale: 0.5, depth: f.T.depth + 1 });
    await f.anim(t, { y: f.t.y - f.th * 0.2, scale: 3.6, angle: 200, duration: 260, ease: "Quad.out" }); f.hit({ k: 8, up: 10, shake: 160 });
    await f.anim(t, { y: b.y + 4, alpha: 0, duration: 300, ease: "Quad.in", kill: true });
  },
  // Golden Ridges: golden forked ridges fan out from its stem along the ground and ripple up the foe.
  golden_ridges: async (f) => {
    const paths = []; for (let j = 0; j < 7; j++) { const p0 = { x: f.af.x + f.dir * 6, y: f.af.y - 3 }, e = { x: f.tf.x + R(f.tw * 0.8), y: f.tf.y - 2 + R(4) }, pts = f.path(p0, e, 5, 14);
      paths.push({ pts, w: 2, col: j % 2 ? 0xf0a43a : 0xf8c868 }); const m = pts[9], a = Math.atan2(e.y - p0.y, e.x - p0.x) + (j % 2 ? 0.5 : -0.5); paths.push({ pts: f.path(m, { x: m.x + Math.cos(a) * 18, y: m.y + Math.sin(a) * 6 }, 2, 5), w: 1.5, col: 0xe8902a, at: 0.5, len: 0.5 }); }
    const g = await f.grow(paths, { dur: 420, keep: true, depth: f.T.depth - 1 }); f.hit();
    await f.ripple(f.t, 0xf8c060, { n: 3, r0: 6, r: f.tw * 1.2, w: 3, flat: 0.5, dur: 480 }); f.fade(g, 260);
  },
  // Shiro Ring: a white ring of mycelium blooms in the soil around the foe, then tightens; little matsutake caps pop up along it.
  shiro_ring: async (f) => {
    const c = { x: f.tf.x, y: f.tf.y - 2 }, R0 = f.tw * 1.6;
    const g = await f.draw(380, (g, k) => { g.lineStyle(5, 0xf4eee2, 0.9).strokeEllipse(c.x, c.y, R0 * 2 * k, R0 * 0.5 * k); g.lineStyle(1, 0xc8b898, 1).strokeEllipse(c.x, c.y, R0 * 2 * k + 6, R0 * 0.5 * k + 2); }, { keep: true, ease: "Quad.out" });
    for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; f.pop("mcap", 0xc89a6a, { x: c.x + Math.cos(a) * R0, y: c.y + Math.sin(a) * R0 * 0.25 - 4 }, { n: 1, w: 1, h: 1, dur: 520 }); }
    await f.wait(260); f.fade(g, 120);
    await f.draw(240, (g, k) => { const r = R0 * (1 - k * 0.7); g.lineStyle(6, 0xf4eee2, 1).strokeEllipse(c.x, c.y - f.th * 0.2 * k, r * 2, r * 0.5); }, { ease: "Quad.in" });
    f.hit({ k: 4, shake: 120 }); await f.burst("dot", 0xf4eee2, f.t, { n: 10, r: 26, dur: 360 });
  },
  // Caesar's Crown: a white egg drops onto the foe, cracks open, and an orange cap rises out of it like a crown.
  caesars_crown: async (f) => {
    const hd = f.head(f.T), e = f.img("egg", 0xf8f4ec, hd.x, hd.y - 50, { scale: 1.6, depth: f.T.depth + 1 });
    await f.anim(e, { y: hd.y - 6, duration: 300, ease: "Quad.in" }); f.hit({ k: 6, shake: 120 });
    f.burst("chip", 0xf8f4ec, { x: hd.x, y: hd.y - 8 }, { n: 10, r: 24, rot: true, spin: 200, dur: 420 }); e.destroy();
    const cap = f.img("mcap", 0xe0501a, hd.x, hd.y - 4, { scale: 0.4, depth: f.T.depth + 2 });
    await f.anim(cap, { scale: 3, y: hd.y - 16, duration: 260, ease: "Back.out" });
    f.glow({ x: hd.x, y: hd.y - 16 }, 0xf8b040, { scale: 1.6, dur: 360 }); f.burst("star", [0xf8d060, 0xffffff], { x: hd.x, y: hd.y - 18 }, { n: 7, r: 26, dur: 360 });
    await f.wait(220); await f.fade(cap, 260);
  },
  // Cesium Sponge: faint green-yellow motes are pulled up out of the ground into it, and it glows a little as it soaks them up.
  cesium_sponge: async (f) => {
    const ps = []; for (let j = 0; j < 16; j++) { const p = { x: f.tf.x + R(f.tw), y: f.tf.y - 2 + R(4) }; ps.push(f.proj("soft", [0xd8f070, 0xa8e050], p, f.a, { dur: 460, delay: j * 30, arc: 30 + R(14), add: true, ease: "Sine.in" })); }
    f.hit({ knock: false }); f.shiver(f.T, 300);
    await Promise.all(ps); await f.glow(f.a, 0xc8f060, { scale: 2, dur: 420, alpha: 0.55 });
  },
  // Blue Bruise: it lunges; where it hits, the foe flushes deep blue from the spot outward.
  blue_bruise: async (f) => {
    await f.lunge(24, 110); f.hit({ k: 8 });
    const c = { x: f.t.x - f.dir * f.tw * 0.2, y: f.t.y };
    await f.draw(560, (g, k) => { const r = 4 + k * f.tw * 0.9, a = k < 0.7 ? 0.75 : 0.75 * (1 - (k - 0.7) / 0.3); g.fillStyle(0x24408a, a * 0.55).fillCircle(c.x, c.y, r); g.fillStyle(0x3a5ab0, a).fillCircle(c.x, c.y, r * 0.55); }, { depth: f.T.depth + 1 });
  },
  // Milk Flood: white latex pours from its gills, streams over the foe and drips down it into a puddle.
  milk_flood: async (f) => {
    await f.stream("drop", [0xfbfaf6, 0xf2ece0], f.mouth(), f.t, { n: 16, every: 22, dur: 340, spread: f.tw * 0.5, arc: 18 });
    f.hit(); await f.drips(f.T, 0xf8f4ea, { n: 7, puddle: true, dur: 620 });
  },
  // Mosaic Crack: its cap's green skin breaks into tiles that fly at the foe and crack on impact.
  mosaic_crack: async (f) => {
    const m = f.mouth(), ps = [];
    for (let j = 0; j < 10; j++) ps.push(f.proj("plate", [0x7a9a5a, 0x8aa866, 0x5a7a3e], { x: m.x + R(10), y: m.y - 10 + R(8) }, { x: f.t.x + R(f.tw * 0.6), y: f.t.y + R(f.th * 0.3) }, { dur: 300, delay: j * 35, arc: 20, spin: 10 }));
    await f.wait(330); f.hit({ k: 6 });
    f.draw(320, (g, k) => { g.lineStyle(1, 0xf0f2e0, 1 - k); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; g.lineBetween(f.t.x, f.t.y, f.t.x + Math.cos(a) * 18 * (0.5 + k), f.t.y + Math.sin(a) * 12 * (0.5 + k)); } });
    await Promise.all(ps);
  },
  // Cortina Veil: fine rusty cobweb threads spin out and close around it like a curtain.
  cortina_veil: async (f) => {
    const c = f.a, w = f.aw * 1.3, h = f.ah * 0.9;
    const g = await f.draw(380, (g, k) => { for (let j = 0; j < 14; j++) { const x = c.x - w + (2 * w) * j / 13; g.lineStyle(1, j % 3 ? 0xe8dcc8 : 0xb8784a, 0.8).lineBetween(x, c.y - h * 0.6, x + Math.sin(j) * 4, c.y - h * 0.6 + h * 1.2 * k); } g.lineStyle(1, 0xf0e8dc, 0.6 * k); for (let y = 0; y < 4; y++) g.lineBetween(c.x - w, c.y - h * 0.4 + y * h * 0.3 * k, c.x + w, c.y - h * 0.35 + y * h * 0.3 * k); }, { keep: true, depth: f.A.depth + 1 });
    await f.pop("star", 0xffffff, c, { n: 3, w: w * 0.6, h: h * 0.4, dur: 300, add: true }); await f.wait(160); await f.fade(g, 240);
  },
  // ---- SOIL ----
  // Termite Tower: a clay mound shoves up under the foe and a pointed cap tip punches through its top.
  termite_tower: async (f) => {
    f.sfx("crackle"); const b = f.tf;
    const g = await f.draw(320, (g, k) => { const h = f.th * 0.9 * k; g.fillStyle(0xb8642e, 1).fillTriangle(b.x - f.tw * 1.1, b.y + 2, b.x + f.tw * 1.1, b.y + 2, b.x + R(1), b.y - h); g.fillStyle(0xa0522a, 1).fillTriangle(b.x + 2, b.y + 2, b.x + f.tw * 1.1, b.y + 2, b.x, b.y - h); }, { keep: true, depth: f.T.depth + 1, ease: "Quad.out" });
    f.hit({ k: 4, up: 16, shake: 180, si: 0.01 });
    const tip = f.img("fang", 0x4a2e1a, b.x, b.y - f.th * 0.8, { scale: 1.2, depth: f.T.depth + 2, angle: 180 });
    await f.anim(tip, { y: b.y - f.th * 1.3, scale: 2.2, duration: 180, ease: "Back.out" });
    f.burst("chip", [0xb8642e, 0x8a4a22], { x: b.x, y: b.y - f.th * 0.9 }, { n: 12, r: 36, rot: true, spin: 300, grav: 24, dur: 500 });
    await f.wait(160); f.fade(tip, 220); await f.fade(g, 300);
  },
  // Fungus Garden: tiny ants march in carrying leaf bits and patch a spongy white garden around it.
  fungus_garden: async (f) => {
    const ps = []; for (let j = 0; j < 8; j++) { const side = j % 2 ? 1 : -1, p0 = { x: f.af.x + side * 70, y: f.af.y - 2 }, p1 = { x: f.af.x + side * (f.aw * 0.6), y: f.af.y - 4 - (j % 4) * 6 };
      ps.push(f.proj("leaf", [0x6a8a3a, 0x8aaa4a], { x: p0.x, y: p0.y - 3 }, { x: p1.x, y: p1.y - 3 }, { dur: 480, delay: j * 50, ease: "Linear" })); ps.push(f.proj("dot", 0x6a2e18, p0, p1, { dur: 480, delay: j * 50, ease: "Linear" })); }
    await Promise.all(ps);
    await f.pop("puff", [0xf2ead6, 0xe8dcc0], { x: f.a.x, y: f.af.y - f.ah * 0.2 }, { n: 9, w: f.aw * 0.8, h: f.ah * 0.25, dur: 620, every: 40 }); f.shine(f.A);
  },
  // Tongue Lash: a long black tongue whips out low across the ground and slaps the foe.
  tongue_lash: async (f) => {
    const p = { x: f.af.x + f.dir * 6, y: f.af.y - 8 }, q = { x: f.t.x, y: f.t.y + f.th * 0.15 };
    await f.draw(260, (g, k) => { const e = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k - Math.sin(k * Math.PI) * 18 }; g.lineStyle(7, 0x1e1a18, 1).lineBetween(p.x, p.y, e.x, e.y); g.fillStyle(0x3a3634, 1).fillEllipse(e.x, e.y, 12, 7); }, { ease: "Quad.out" });
    f.hit({ k: 10 }); await f.burst("dot", [0x1e1a18, 0x6a6460], q, { n: 8, r: 20, dur: 280 });
  },
  // Flush: little white buttons pop up from the ground under the foe one after another, each bumping it.
  flush_out: async (f) => {
    for (let j = 0; j < 4; j++) { const x = f.tf.x + (j - 1.5) * f.tw * 0.45; const c = f.img("mcap", 0xf4f2ec, x, f.tf.y, { scale: 0.2, depth: f.T.depth + 1 });
      await f.anim(c, { y: f.tf.y - 10, scale: 1.8, duration: 110, ease: "Back.out" }); f.hit({ k: 3, up: 3 }); f.fade(c, 260); }
    await f.burst("chip", [0x4a3424, 0xc8b898], { x: f.tf.x, y: f.tf.y - 2 }, { n: 10, r: 26, a0: -Math.PI, arcw: Math.PI, grav: 12, dur: 380 });
  },
  // Anise Gallop: it gallops forward in bounding hops, trailing pale aniseed-scented swirls, and slams in.
  anise_gallop: async (f) => {
    const b = f.baseA, v = f.toward(f.A, 34);
    for (let j = 0; j < 3; j++) { await f.anim(f.A, { x: b.x + v.x * (j + 1) / 3, y: { value: b.y - 10, duration: 70, yoyo: true }, duration: 140, ease: "Linear" });
      f.cloud("puff", [0xf4ecc8, 0xe8f0d0], { x: f.A.x - f.dir * 10, y: b.y - 6 }, { n: 2, w: 6, h: 3, dur: 420, alpha: 0.6 }); }
    f.hit({ k: 10, shake: 140 }); f.burst("star", [0xf8f0c0, 0xffffff], f.t, { n: 6, r: 20, dur: 300 });
    await f.anim(f.A, { x: b.x, y: b.y, duration: 180, ease: "Quad.out" });
  },
  // Salt Crust: crystals of road salt and flakes of cracked cap rain onto the foe and crust over it.
  salt_crust: async (f) => {
    await f.stream("crystal", [0xffffff, 0xe8f0f4], f.mouth(), f.t, { n: 12, every: 25, dur: 320, spread: f.tw * 0.5, arc: 26 });
    f.hit(); f.fall("chip", [0xcdb894, 0xb8a07a], { x: f.t.x, w: f.tw * 0.6, y0: f.t.y - f.th * 0.7, y1: f.tf.y - 2, n: 8, dur: 380 });
    await f.pop("crystal", [0xffffff, 0xf0f4f8], f.t, { n: 12, w: f.tw * 0.55, h: f.th * 0.35, dur: 420, add: true });
  },
  // Garlic Breath: a pungent yellow-white breath billows across; the foe recoils and gags.
  garlic_breath: async (f) => {
    const m = f.mouth();
    await f.cloud("puff", [0xf2ecc8, 0xe8e0a8, 0xf8f4dc], { x: (m.x + f.t.x) / 2, y: (m.y + f.t.y) / 2 }, { n: 10, w: Math.abs(f.t.x - m.x) * 0.4, h: 12, dx: f.dir * 40, alpha: 0.7, dur: 620, every: 30 });
    f.hit({ knock: false }); f.nudge(f.T, f.dir * 12, -2, 120, 80);
    await f.rise("soft", [0xd8d080, 0xf0e8b0], f.head(f.T), { n: 6, w: 10, h: 4, dist: 18, dur: 420 });
  },
  // ---- ROT ----
  // Dye Bath: a wave of golden-brown dye splashes over the foe and stains it from yellow to rust.
  dye_bath: async (f) => {
    await f.stream("drop", [0xe89422, 0xc8641e, 0xf2c030], f.mouth(), f.t, { n: 14, every: 25, dur: 320, spread: f.tw * 0.4, arc: 24 });
    f.hit();
    await f.draw(520, (g, k) => { const a = k < 0.6 ? 0.55 : 0.55 * (1 - (k - 0.6) / 0.4); g.fillStyle(mix(0xf2c030, 0x8a4a1c, k), a).fillEllipse(f.t.x, f.t.y, f.tw * 1.5, f.th * 0.8); }, { depth: f.T.depth + 1 });
  },
  // Water Store: water droplets gather out of the air and soak into its soft flesh; it swells a little.
  water_store: async (f) => {
    const ps = []; for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; ps.push(f.proj("drop", [0xa8d8f0, 0xd8f0ff], { x: f.a.x + Math.cos(a) * 46, y: f.a.y + Math.sin(a) * 30 }, f.a, { dur: 380, delay: j * 30, ease: "Sine.in" })); }
    await Promise.all(ps); f.glow(f.a, 0xc8e8ff, { scale: 1.8, dur: 380, alpha: 0.5 }); await f.squash(f.A, 1.1, 1.08, 180);
  },
  // Beefsteak Bleed: it slaps the foe with its fleshy red tongue and red juice drips down the foe.
  beefsteak_bleed: async (f) => {
    await f.lunge(20, 100); f.hit({ k: 7 });
    f.burst("drop", [0xc0201a, 0xa8241a], f.t, { n: 10, r: 26, grav: 18, dur: 420 });
    await f.drips(f.T, 0xb8201a, { n: 6, dur: 560 });
  },
  // Gill Curl: its gills roll shut: two halves fold in over it and lock with a click.
  gill_curl: async (f) => {
    const c = f.a, w = f.aw * 1.1, h = f.ah * 0.5;
    const g = await f.draw(360, (g, k) => { for (const s of [-1, 1]) { const x = c.x + s * w * (1 - k * 0.85); g.fillStyle(0xd8c8c0, 0.65).fillEllipse(x, c.y, w * 0.9, h * 2); g.lineStyle(1, 0x9a8480, 0.8); for (let j = -3; j <= 3; j++) g.lineBetween(x, c.y, x + j * w * 0.1, c.y - h * 0.9); } }, { keep: true, depth: f.A.depth + 1, ease: "Back.in" });
    await f.burst("star", 0xffffff, c, { n: 4, r: 14, dur: 220 }); await f.shine(f.A); f.fade(g, 260);
  },
  // Cord Pull: thick white cords race out under the leaves, loop the foe's base and yank it.
  cord_pull: async (f) => {
    const paths = [0, 1, 2].map((j) => ({ pts: f.path({ x: f.af.x, y: f.af.y - 1 }, { x: f.tf.x + (j - 1) * 8, y: f.tf.y - 2 }, 8, 18), w: 3, col: 0xf4f0e8 }));
    const g = await f.grow(paths, { dur: 380, keep: true, depth: f.T.depth - 1 });
    const loop = await f.draw(200, (g, k) => { g.lineStyle(3, 0xf4f0e8, 1).strokeEllipse(f.tf.x, f.tf.y - 6, f.tw * 1.4 * k, 10 * k); }, { keep: true, depth: f.T.depth + 1 });
    f.hit({ k: -10 }); await f.shiver(f.T, 220, 3); f.fade(loop, 200); f.fade(g, 260);
  },
  // Grave Grasp: black fingers burst up from the ground around the foe and close on it.
  grave_grasp: async (f) => {
    const b = f.tf, fs = [];
    for (let j = 0; j < 5; j++) { const x = b.x + (j - 2) * f.tw * 0.35, s = f.img("fang", 0x1e1a18, x, b.y + 2, { scale: 0.2, ox: 0.5, oy: 0, angle: 180 + (j - 2) * 10, depth: f.T.depth + 1 }); fs.push(f.anim(s, { scaleX: 2.2, scaleY: 3.4, duration: 180, delay: j * 40, ease: "Back.out" })); }
    const ss = await Promise.all(fs); f.hit({ k: 6, shake: 140 }); f.burst("dot", [0x8a9aa8, 0x3a3430], f.t, { n: 8, r: 18, dur: 300 });
    await f.wait(200); ss.forEach((s) => f.fade(s, 240)); await f.wait(240);
  },
  // Slick Coat: clear slime pours over it from above, and a glossy shine slides down its whole body.
  slick_coat: async (f) => {
    const hd = f.head(f.A);
    await f.fall("drop", [0xf0e0c0, 0xe8f0f0], { x: hd.x, w: f.aw * 0.6, y0: hd.y - 40, y1: hd.y + 6, n: 12, dur: 380, every: 20, alpha: 0.85 });
    await f.draw(360, (g, k) => g.fillStyle(0xf8f0d8, 0.4 * Math.sin(k * Math.PI)).fillEllipse(f.a.x, f.a.y, f.aw * 2.2, f.ah * 1.2), { add: true, depth: f.A.depth + 1 });
    await f.shine(f.A); f.afterimage(f.A, 2);
  },
  // Bouquet Burst: a bouquet of grey caps on long white stems springs out of the ground under the foe, bumping it again and again.
  bouquet_burst: async (f) => {
    const b = f.tf, ps = [];
    for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j / 6 - 0.5) * 1.6, e = { x: b.x + Math.cos(a) * f.th * 0.7, y: b.y + Math.sin(a) * f.th * 0.9 };
      ps.push(f.wait(j * 60).then(async () => { const c = f.img("mcap", 0x8a7a66, b.x, b.y, { scale: 0.3, depth: f.T.depth + 1 }); await f.anim(c, { x: e.x, y: e.y, scale: 1.6, duration: 150, ease: "Back.out" }); if (j % 2 === 0) f.hit({ k: 3 }); await f.fade(c, 240); })); }
    await Promise.all(ps);
  },
  // Turquoise Stain: blue-green blots spread over the foe like stained wood, and a few tiny cups pop up.
  turquoise_stain: async (f) => {
    await f.stream("spore", [0x30b0a4, 0x5cd4c6], f.mouth(), f.t, { n: 8, every: 35, dur: 330, spread: f.tw * 0.4 });
    f.hit(); f.spots(f.T, 0x30b0a4, { n: 9, r: [4, 9], dur: 600 });
    await f.pop("mcap", 0x2aa89c, f.t, { n: 4, w: f.tw * 0.5, h: f.th * 0.3, dur: 520, every: 70 });
  },
  // ---- SHELF ----
  // Moss Mantle: green moss creeps up over it from the ground, tuft by tuft, until it's wrapped in a soft green coat.
  moss_mantle: async (f) => {
    for (let r = 0; r < 3; r++) f.pop("puff", [0x5a8a34, 0x7aa844, 0x4a7a2e], { x: f.a.x, y: f.af.y - 6 - r * f.ah * 0.25 }, { n: 5, w: f.aw * 0.7, h: 4, dur: 700, every: 50 + r * 10 });
    await f.wait(380); await f.rise("leaf", [0x6a9a3a, 0x8ab84a], f.a, { n: 8, w: f.aw * 0.6, h: f.ah * 0.3, dist: 16, dur: 420 }); await f.shine(f.A);
  },
  // Resin Band: a glossy red band of resin stretches out of its belt, wraps the foe and sets hard.
  resin_band: async (f) => {
    const m = f.mouth();
    await f.beam(m, f.t, 0xc8341c, { w: 5, dur: 300, core: 0xf0b048 });
    f.hit();
    const g = await f.draw(320, (g, k) => { g.lineStyle(5, 0xc8341c, 0.9).strokeEllipse(f.t.x, f.t.y, f.tw * 1.6 * (1.4 - k * 0.4), 14); g.lineStyle(1, 0xf0b048, 1).strokeEllipse(f.t.x, f.t.y - 2, f.tw * 1.6 * (1.4 - k * 0.4), 10); }, { keep: true, depth: f.T.depth + 1 });
    await f.pop("drop", 0xe8eef2, { x: f.t.x, y: f.t.y + 8 }, { n: 4, w: f.tw * 0.6, h: 2, dur: 360 }); f.fade(g, 260);
  },
  // Violet Teeth: rows of little violet teeth snap shut on the foe again and again.
  violet_teeth: async (f) => {
    for (let j = 0; j < 3; j++) {
      await f.draw(150, (g, k) => { const gap = f.th * 0.45 * (1 - k); g.fillStyle(0x8a5aa8, 1); for (let i = -3; i <= 3; i++) { const x = f.t.x + i * 7 + R(1); g.fillTriangle(x - 3, f.t.y - gap - 8, x + 3, f.t.y - gap - 8, x, f.t.y - gap); g.fillTriangle(x - 3, f.t.y + gap + 8, x + 3, f.t.y + gap + 8, x, f.t.y + gap); } }, { depth: f.T.depth + 1, ease: "Quad.in" });
      f.hit({ k: 3 }); f.burst("dot", [0xa87ac8, 0xd8d4cc], f.t, { n: 4, r: 12, dur: 200 }); }
  },
  // Cinnabar Flash: its red pores blaze; a cinnabar-red flash and a ring of red pore-dots burst over the foe.
  cinnabar_flash: async (f) => {
    f.glow(f.a, 0xe0602a, { scale: 2.4, dur: 380 }); await f.flash(0xe8401a, 0.35, 220);
    await f.stream("soft", [0xe0602a, 0xf08a44], f.mouth(), f.t, { n: 10, every: 18, dur: 260, add: true, spread: 8 });
    f.hit({ k: 6 }); await f.burst("dot", [0xd8341a, 0xe0602a, 0xffa060], f.t, { n: 16, r: f.tw, dur: 420 });
  },
  // Ink Bruise: it slams the foe; black ink bleeds out from every touch mark.
  ink_bruise: async (f) => {
    await f.lunge(26, 120); f.hit({ k: 8, shake: 120 });
    await f.spots(f.T, 0x1e1a18, { n: 10, r: [3, 8], dur: 600 });
  },
  // Golden Lacquer: a golden glossy sheen sweeps across it, then a burst of golden light hits the foe.
  golden_lacquer: async (f) => {
    await f.shine(f.A); f.glow(f.a, 0xf0c050, { scale: 2, dur: 300 });
    await f.beam(f.mouth(), f.t, 0xd8a83a, { w: 7, dur: 360, core: 0xfff0c0 });
    f.hit({ k: 6 }); await f.burst("star", [0xf8d870, 0xffffff], f.t, { n: 10, r: 24, dur: 360 });
  },
  // ---- PARASITE ----
  // Coral Veins: pink veins branch into the foe from below and pulse.
  coral_veins: async (f) => {
    const paths = f.fan(5, 12).map((pts) => ({ pts, w: 2, col: 0xf08a86 }));
    const g = await f.grow(paths, { dur: 380, keep: true }); f.hit({ knock: false });
    await f.veins(f.T, 0xe07070, { dur: 520, hold: 140 }); f.shiver(f.T, 260); f.fade(g, 240);
  },
  // Sap Block: tiny beetles fly at the foe and dark brown streaks clog it from the ground up; it droops.
  sap_block: async (f) => {
    await f.stream("fly", 0x3a2a1a, f.mouth(), f.t, { n: 5, every: 50, dur: 360, spread: f.tw * 0.5, arc: 20 });
    f.hit();
    await f.draw(560, (g, k) => { for (let j = 0; j < 6; j++) { const x = f.t.x + (j - 2.5) * f.tw * 0.25; g.lineStyle(2, 0x5a3a22, 0.85).lineBetween(x, f.tf.y - 2, x + R(1), f.tf.y - 2 - f.th * 0.85 * k); } }, { depth: f.T.depth + 1 });
    await f.squash(f.T, 1.06, 0.92, 200);
  },
  // Canker Girdle: an orange ring of canker closes around the foe's middle; orange spore tendrils curl out of it.
  canker_girdle: async (f) => {
    await f.lunge(20, 110);
    const g = await f.draw(300, (g, k) => { g.lineStyle(7, 0xb8622a, 1).strokeEllipse(f.t.x, f.t.y, f.tw * 2.4 * (1.3 - k * 0.4), 14); g.lineStyle(2, 0xf29a2a, 1).strokeEllipse(f.t.x, f.t.y - 2, f.tw * 2.4 * (1.3 - k * 0.4), 10); }, { keep: true, depth: f.T.depth + 1, ease: "Quad.in" });
    f.hit({ k: 8, shake: 140 });
    await f.rise("worm", [0xf8c840, 0xe8a828], f.t, { n: 8, w: f.tw * 0.7, h: 4, dist: 22, dur: 460 }); f.fade(g, 260);
  },
  // Zoospore Swarm: tiny tailed spores swim across in wavy lines and pepper the foe.
  zoospore_swarm: async (f) => {
    const m = f.mouth(), ps = [];
    for (let j = 0; j < 14; j++) ps.push(f.proj("worm", [0x8a6a5a, 0xc8a89a], { x: m.x, y: m.y + R(8) }, { x: f.t.x + R(f.tw * 0.6), y: f.t.y + R(f.th * 0.3) }, { dur: 420, delay: j * 40, swirl: { r: 8, turns: 2, ph: j }, aim: true, ease: "Linear" }));
    await f.wait(440); f.hit({ k: 3 }); await f.wait(200); f.hit({ k: 3 }); await Promise.all(ps);
  },
  // Winter Fuzz: snowflakes swirl down and a white fuzz frosts over the foe from the nose out.
  winter_fuzz: async (f) => {
    const dim = f.dim(0x1a2a3a, 0.25, 220);
    f.fall("flake", [0xffffff, 0xe0f0ff], { x: f.t.x, w: f.tw, y0: f.top + 10, y1: f.t.y + f.th * 0.3, n: 14, dur: 600, every: 30, slant: -10 });
    await f.wait(300); f.hit({ knock: false });
    await f.pop("soft", [0xffffff, 0xf0f4f8], f.t, { n: 18, w: f.tw * 0.6, h: f.th * 0.35, dur: 560, every: 20 }); f.shiver(f.T, 260); f.undim(dim);
  },
  // Summit Spores: it shoots up high, then a halo of sticky spores rains down in a ring onto the foe.
  summit_spores: async (f) => {
    const b = f.baseA; await f.anim(f.A, { y: b.y - 24, duration: 160, yoyo: true, hold: 220, ease: "Quad.out" });
    const top = { x: f.t.x, y: f.t.y - f.th * 0.9 }, ps = [];
    for (let j = 0; j < 18; j++) { const a = j / 18 * Math.PI * 2; ps.push(f.proj("spore", [0xf4f0e0, 0xe8dcb8], top, { x: f.t.x + Math.cos(a) * f.tw * 0.9, y: f.t.y + Math.sin(a) * f.th * 0.35 }, { dur: 380, delay: 120 + j * 10, ease: "Quad.out" })); }
    f.ripple(top, 0xf4f0e0, { r0: 4, r: f.tw * 1.2, w: 2, flat: 0.4, dur: 400 });
    await f.wait(380); f.hit(); await Promise.all(ps); await f.swirl(f.head(f.T), 0xf8f4e0, 360);
  },
  // Spore Shaker: it flits over the foe and shakes a trail of chalky spores down onto it like salt.
  spore_shaker: async (f) => {
    const hd = f.head(f.T), p0 = { x: hd.x - f.dir * 30, y: hd.y - 30 }, p1 = { x: hd.x + f.dir * 30, y: hd.y - 26 };
    const pts = [f.mouth(), p0, { x: hd.x, y: hd.y - 36 }, p1];
    f.along("fly", 0x1e1a18, pts, { dur: 700, scale: 1.6 });
    for (let j = 0; j < 5; j++) f.wait(250 + j * 80).then(() => f.fall("dot", [0xf2ead0, 0xe0d2a8], { x: hd.x - f.dir * 24 + f.dir * j * 12, w: 4, y0: hd.y - 30, y1: f.t.y, n: 4, dur: 300 }));
    await f.wait(620); f.hit({ k: 5 }); await f.swirl(hd, 0xf2ead0, 360);
  },
  // Lasso Loop: a hyphal loop flies over and snaps shut on the foe, squeezing it.
  lasso_loop: async (f) => {
    const m = f.mouth(), st = { k: 0 };
    const g = await f.draw(320, (g, k) => { const x = m.x + (f.t.x - m.x) * k, y = m.y + (f.t.y - m.y) * k - Math.sin(k * Math.PI) * 30; g.lineStyle(1.5, 0xd8d0bc, 1).lineBetween(m.x, m.y, x, y).strokeEllipse(x, y, 22 + k * f.tw, 12 + k * 10); }, { keep: true });
    g.destroy(); f.hit({ knock: false });
    const sq = await f.draw(260, (g, k) => { g.lineStyle(3, 0xd8d0bc, 1).strokeEllipse(f.t.x, f.t.y, (22 + f.tw) * (1 - k * 0.55), 22 * (1 - k * 0.4)); }, { keep: true, depth: f.T.depth + 1, ease: "Back.in" });
    f.squash(f.T, 0.9, 1.06, 160); await f.burst("dot", 0xe8e0cc, f.t, { n: 6, r: 14, dur: 240 }); f.fade(sq, 220);
  },
  // Pin Forest: glassy silver hairs shoot up all over the foe, each tipped with a black dot, then wave.
  pin_forest: async (f) => {
    const pins = []; for (let j = 0; j < 22; j++) pins.push({ x: f.t.x + R(f.tw * 0.8), y: f.t.y + R(f.th * 0.3), a: -Math.PI / 2 + R(0.7), L: 10 + Math.random() * 16, d: Math.random() * 0.4 });
    await f.draw(560, (g, k) => { for (const p of pins) { const kk = clamp01((k - p.d) / 0.4), w = Math.sin(k * 12 + p.x) * 0.1, ex = p.x + Math.cos(p.a + w) * p.L * kk, ey = p.y + Math.sin(p.a + w) * p.L * kk; if (kk <= 0) continue; g.lineStyle(1, 0xdce4ea, 1).lineBetween(p.x, p.y, ex, ey); g.fillStyle(0x1e1e24, 1).fillCircle(ex, ey, 1.4); } }, { depth: f.T.depth + 1 });
    f.hit({ knock: false }); await f.shiver(f.T, 260);
  },
  // ---- MOLD ----
  // Aflatoxin: a yellow-green dust cloud settles on the foe, and sickly yellow veins spread through it.
  aflatoxin: async (f) => {
    await f.stream("spore", [0xa8b440, 0xc8cc58], f.mouth(), f.t, { n: 10, every: 30, dur: 340, spread: f.tw * 0.5, arc: 14 });
    f.hit({ knock: false }); f.cloud("puff", [0xb8c448, 0xd8dc80], f.t, { n: 6, w: f.tw * 0.5, h: 10, alpha: 0.6, dur: 600 });
    await f.veins(f.T, 0xc8b820, { dur: 600, hold: 160 });
  },
  // Fever Spores: a hot shimmer, then a fine smoky-green spore haze pours into the foe and it reddens with fever.
  fever_spores: async (f) => {
    const dim = f.dim(0x3a1a0a, 0.2, 200);
    await f.stream("soft", [0x5a8a84, 0x8ab0a8], f.mouth(), f.t, { n: 16, every: 16, dur: 300, spread: 6, alpha: 0.8 });
    f.hit({ k: 5 }); f.glow(f.t, 0xe86a3a, { scale: 2, dur: 480, alpha: 0.6 });
    await f.rise("dot", [0xf08a5a, 0xffb080], f.t, { n: 10, w: f.tw * 0.6, h: f.th * 0.3, dist: 22, dur: 420, add: true, flick: true }); f.undim(dim);
  },
  // Guano Gust: a dusty brown gust kicks up from the ground and carries white mould fuzz into the foe.
  guano_gust: async (f) => {
    f.dust(f.af, 1.2);
    await f.cloud("puff", [0x5a4434, 0x7a6450, 0x3a2a22], { x: (f.a.x + f.t.x) / 2, y: f.tf.y - 12 }, { n: 8, w: Math.abs(f.t.x - f.a.x) * 0.35, h: 8, dx: f.dir * 50, alpha: 0.65, dur: 560, every: 30 });
    f.hit(); await f.pop("puff", [0xf4eee2, 0xe2d2b4], f.t, { n: 6, w: f.tw * 0.5, h: f.th * 0.3, dur: 520, every: 40, scale: 0.6 });
  },
  // Koji Craft: steamed rice grains swirl around it, turn fluffy white, and golden sweetness glows out.
  koji_craft: async (f) => {
    const ps = []; for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; ps.push(f.proj("chip", [0xf6f2e6, 0xfbfbf4], { x: f.a.x + Math.cos(a) * 40, y: f.a.y + Math.sin(a) * 26 }, f.a, { dur: 520, swirl: { r: 20, turns: 1, ph: a }, delay: j * 25, ease: "Sine.inOut" })); }
    await Promise.all(ps); f.pop("puff", [0xfbfbf4, 0xe8ecc8], f.a, { n: 6, w: f.aw * 0.6, h: f.ah * 0.3, dur: 500, scale: 0.6 });
    await f.glow(f.a, 0xf0d070, { scale: 2.2, dur: 460 });
  },
  // Blue Vein: blue-green veins race through the foe along every crack, like a wedge of blue cheese.
  blue_vein: async (f) => {
    await f.lunge(18, 100); f.hit({ k: 6 });
    const paths = []; for (let j = 0; j < 8; j++) { const p = { x: f.t.x + R(f.tw * 0.7), y: f.t.y + R(f.th * 0.3) }; paths.push({ pts: f.path(p, { x: p.x + R(f.tw * 0.6), y: p.y + R(f.th * 0.3) }, 6, 10), w: 2, col: j % 2 ? 0x3a6a6e : 0x5a8a84, at: j * 0.05, len: 0.7 }); }
    const g = await f.grow(paths, { dur: 480, keep: true, depth: f.T.depth + 1 }); await f.wait(140); f.fade(g, 260);
  },
  // Bloomy Rind: a soft white velvet blooms all over it, puff by puff, and settles into a firm rind.
  bloomy_rind: async (f) => {
    await f.pop("puff", [0xfbfaf4, 0xf0ecde], f.a, { n: 16, w: f.aw * 0.7, h: f.ah * 0.4, dur: 600, every: 25, scale: 0.7 });
    await f.draw(300, (g, k) => g.lineStyle(3, 0xfbfaf4, 0.8 * (1 - k)).strokeEllipse(f.a.x, f.a.y, f.aw * 2 * (0.9 + k * 0.2), f.ah * (0.9 + k * 0.2)), { depth: f.A.depth + 1 });
    await f.shine(f.A);
  },
  // Cave Stain: the screen darkens like a cave; black stains bloom across the foe in the lamplight.
  cave_stain: async (f) => {
    const dim = f.dim(0x1a140c, 0.45, 260); f.glow(f.a, 0xf0c070, { scale: 1.6, dur: 700, alpha: 0.4 });
    await f.stream("spore", [0x1a1a1c, 0x3a3430], f.mouth(), f.t, { n: 8, every: 30, dur: 320, spread: f.tw * 0.4 });
    f.hit(); await f.spots(f.T, 0x141416, { n: 8, r: [4, 9], dur: 620 }); f.undim(dim);
  },
  // Sugar Capsule: each cell puffs up a clear, glassy capsule: bubbles swell around it and merge into one shell.
  sugar_capsule: async (f) => {
    await f.pop("bubble", [0xf0f4f8, 0xffffff], f.a, { n: 10, w: f.aw * 0.6, h: f.ah * 0.35, dur: 420, scale: 2 });
    const g = await f.draw(320, (g, k) => { g.fillStyle(0xf4f8fc, 0.18 * k).fillEllipse(f.a.x, f.a.y, f.aw * 2.4 * k, f.ah * 1.3 * k); g.lineStyle(2, 0xffffff, 0.8 * k).strokeEllipse(f.a.x, f.a.y, f.aw * 2.4 * k, f.ah * 1.3 * k); }, { keep: true, depth: f.A.depth + 1, ease: "Back.out" });
    await f.shine(f.A); await f.fade(g, 280);
  },
  // Radiosynthesis: faint radiation rays stream into it from all sides and its black body glows from inside.
  radiosynthesis: async (f) => {
    const ps = []; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2; ps.push(f.proj("streak", [0xc8ff6a, 0xa8e8ff], { x: f.a.x + Math.cos(a) * 70, y: f.a.y + Math.sin(a) * 46 }, f.a, { dur: 320, delay: j * 30, aim: true, add: true, ease: "Linear" })); }
    await Promise.all(ps); await f.glow(f.a, 0x9a7aff, { scale: 2.4, dur: 520, alpha: 0.7 }); f.squash(f.A, 1.05, 1.05, 140);
  },
  // Grey Fuzz: soft grey fuzz drifts over the foe, which shrivels a little like a raisin.
  grey_fuzz: async (f) => {
    await f.cloud("puff", [0xb0aea8, 0x9a9894], f.t, { n: 8, w: f.tw * 0.6, h: f.th * 0.3, alpha: 0.7, dur: 520, every: 30 });
    f.hit({ k: 4 }); f.pop("dot", [0xc8c6c0, 0x9a9894], f.t, { n: 20, w: f.tw * 0.6, h: f.th * 0.35, dur: 500, every: 12 });
    await f.squash(f.T, 0.92, 0.9, 220);
  },
  // Flake Storm: a blizzard of pale skin flakes swirls across the field into the foe's eyes.
  flake_storm: async (f) => {
    const ps = []; for (let j = 0; j < 22; j++) ps.push(f.proj("chip", [0xf6eede, 0xe8dcc8], { x: f.a.x + R(20), y: f.a.y + R(20) }, { x: f.t.x + R(f.tw), y: f.t.y + R(f.th * 0.4) }, { dur: 420, delay: j * 18, swirl: { r: 14, turns: 1.5, ph: j }, spin: 15, ease: "Linear" }));
    await f.wait(300); f.hit({ k: 3 }); await Promise.all(ps); await f.swirl(f.head(f.T), 0xf6eede, 320);
  },
  // Immune Hush: a calm blue haze settles over the foe; its glow dims and it sags.
  immune_hush: async (f) => {
    await f.stream("soft", [0xa8c8f0, 0xd8e8ff], f.mouth(), f.t, { n: 10, every: 30, dur: 380, spread: f.tw * 0.4, add: true });
    f.hit({ knock: false });
    await f.draw(560, (g, k) => g.fillStyle(0x6a8ac8, 0.35 * Math.sin(k * Math.PI)).fillEllipse(f.t.x, f.t.y, f.tw * 2.2, f.th * 1.2), { depth: f.T.depth + 1 });
    await f.squash(f.T, 1.04, 0.92, 240);
  },
  // ---- SPORE ----
  // Hat Cannon: its glassy stalk swells, bursts, and the black hat streaks across too fast to follow.
  hat_cannon: async (f) => {
    const m = f.mouth(), h = f.img("hat", 0x141214, m.x, m.y, { scale: 1.2, depth: 80 });
    await f.anim(h, { scaleY: 2.2, scaleX: 1.6, duration: 160, ease: "Quad.in" }); h.destroy(); f.burst("drop", 0xe0ecf0, m, { n: 6, r: 14, dur: 220 });
    await f.proj("dot", 0x141214, m, f.t, { dur: 90, scale: 2.4, trail: true, trailShape: "streak", trailCol: 0xe8f0f0, ease: "Linear" });
    f.hit({ k: 10, shake: 120 }); await f.burst("star", [0xffffff, 0xe0ecf0], f.t, { n: 6, r: 18, dur: 240 });
  },
  // Cannonball: a small star-shaped cup flips inside out with a pop and lobs a sticky spore ball that splats.
  cannonball_shot: async (f) => {
    const m = f.mouth(), cup = f.img("star", 0xf0a040, m.x, m.y + 6, { scale: 2.2 });
    await f.anim(cup, { scaleY: 0.6, duration: 120, yoyo: true, ease: "Quad.in" }); f.fade(cup, 200);
    await f.proj("spore", 0x3a2a1e, m, f.t, { dur: 380, arc: 60, scale: 2.6, spin: 8 });
    f.hit({ k: 8, shake: 100 }); await f.burst("dot", [0x3a2a1e, 0x5a4430], f.t, { n: 10, r: 20, dur: 300 });
  },
  // Spine Puff: it jabs, spines first, then a brown spore puff blows out of the hole on top.
  spine_puff: async (f) => {
    await f.lunge(22, 100); f.hit({ k: 6 });
    f.burst("fang", [0x4a3020, 0x6a4428], f.t, { n: 10, r: 26, rot: true, dur: 320 });
    await f.cloud("puff", [0x8a6a3e, 0xa88454], f.head(f.A), { n: 6, w: 8, h: 6, dy: -30, rise: 14, alpha: 0.7, dur: 520 });
  },
  // Desert Wind: a hot sand-coloured wind howls across, splitting its cap; dark spores ride the wind into the foe.
  desert_wind: async (f) => {
    const dim = f.dim(0xc8a050, 0.25, 220);
    f.stream("streak", [0xe2c48c, 0xf0dcb0], { x: f.a.x - f.dir * 40, y: f.a.y }, { x: f.t.x + f.dir * 40, y: f.t.y }, { n: 14, every: 20, dur: 300, spread: f.th * 0.6, src: 20, aim: true, ease: "Linear", alpha: 0.7 });
    await f.wait(120); await f.stream("spore", [0x5a3a22, 0x3a2418], f.mouth(), f.t, { n: 12, every: 22, dur: 280, spread: f.tw * 0.5, ease: "Linear" });
    f.hit({ k: 6 }); await f.cloud("puff", [0xd8bc88, 0xc8a870], f.t, { n: 5, w: f.tw * 0.5, h: 8, alpha: 0.6, dur: 420 }); f.undim(dim);
  },
  // ---- STINK ----
  // Lattice Snare: a red lattice cage drops over the foe and flies buzz around it.
  lattice_snare: async (f) => {
    const hd = f.head(f.T), r = Math.max(f.tw, f.th * 0.55) * 1.1;
    const cage = await f.draw(320, (g, k) => { const cy = f.t.y - (1 - k) * 60; g.lineStyle(3, 0xe8301e, 1).strokeCircle(f.t.x, cy, r); for (let j = -2; j <= 2; j++) { g.lineBetween(f.t.x + j * r * 0.38, cy - r, f.t.x + j * r * 0.38 + r * 0.4, cy + r); g.lineBetween(f.t.x + j * r * 0.38, cy - r, f.t.x + j * r * 0.38 - r * 0.4, cy + r); } }, { keep: true, depth: f.T.depth + 1, ease: "Bounce.out" });
    f.hit({ k: 4, shake: 120 }); await f.stream("fly", 0x2a3a2a, { x: hd.x + 40, y: hd.y - 30 }, f.t, { n: 4, every: 60, dur: 360, spread: r, swirl: { r: 10, turns: 2 } });
    await f.fade(cage, 260);
  },
  // Octopus Grasp: red arms unfurl from the ground around the foe, curl over it and squeeze.
  octopus_grasp: async (f) => {
    const b = f.tf, arms = [];
    for (let j = 0; j < 5; j++) { const s = j < 2.5 ? -1 : 1, x0 = b.x + (j - 2) * f.tw * 0.5, pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push({ x: x0 + Math.sin(u * 3) * 10 * s - (x0 - b.x) * u * 0.8, y: b.y - u * f.th * (0.7 + (j % 2) * 0.2) }); } arms.push({ pts, w: 6, col: 0xe02a22, at: j * 0.06, len: 0.75 }); }
    const g = await f.grow(arms, { dur: 420, keep: true, depth: f.T.depth + 1 });
    f.hit({ k: 4, shake: 140 }); await f.squash(f.T, 0.9, 1.05, 180);
    f.pop("dot", 0x2e2a1e, f.t, { n: 8, w: f.tw * 0.6, h: f.th * 0.3, dur: 360 }); await f.wait(160); f.fade(g, 260);
  },
  // ---- TOXIN ----
  // Phalloidin: the field drains of colour; an olive-green skull-pale mist sinks into the foe and dark veins spread.
  phalloidin: async (f) => {
    const dim = f.dim(0x0a100a, 0.45, 320);
    await f.stream("soft", [0x9aa070, 0xc4c494], f.mouth(), f.t, { n: 12, every: 30, dur: 420, spread: f.tw * 0.4, alpha: 0.85 });
    f.hit({ k: 4 }); f.flash(0x1a2a1a, 0.3, 240);
    await f.veins(f.T, 0x4a5a2a, { dur: 640, hold: 200 }); f.glow(f.t, 0x9aa070, { scale: 2, dur: 400, alpha: 0.5 }); f.undim(dim);
  },
  // Panther Pounce: a spotted blur leaps in a high arc, white warts flying off it, and lands on the foe.
  panther_pounce: async (f) => {
    const b = f.baseA, v = f.toward(f.A, 46); f.afterimage(f.A, 3);
    await f.anim(f.A, { x: b.x + v.x, y: { value: b.y + v.y - 30, duration: 120, yoyo: true }, duration: 240, ease: "Quad.out" });
    f.hit({ k: 10, shake: 140 }); f.burst("dot", [0xfdfcf8, 0xe8e4dc], f.t, { n: 12, r: 26, dur: 320 });
    await f.anim(f.A, { x: b.x, y: b.y, duration: 200 }); await f.swirl(f.head(f.T), 0xfdfcf8, 380);
  },
  // Bitter Bite: it snaps at the foe; a hot red-purple sting spreads where it bit.
  bitter_bite: async (f) => {
    await f.lunge(22, 100);
    await f.draw(160, (g, k) => { g.fillStyle(0xb81c22, 1); for (let i = -2; i <= 2; i++) { const x = f.t.x + i * 6; g.fillTriangle(x - 3, f.t.y - 14 + k * 8, x + 3, f.t.y - 14 + k * 8, x, f.t.y - 6 + k * 8); g.fillTriangle(x - 3, f.t.y + 14 - k * 8, x + 3, f.t.y + 14 - k * 8, x, f.t.y + 6 - k * 8); } }, { depth: f.T.depth + 1 });
    f.hit({ k: 6 }); await f.glow(f.t, 0xc83a6a, { scale: 1.6, dur: 360 });
    await f.pop("drop", [0x9a5ac8, 0xb81c22], f.t, { n: 4, w: f.tw * 0.4, h: f.th * 0.2, dur: 320 });
  },
  // Fire Coral: red fingers erupt from the ground under the foe and flames lick up its body.
  fire_coral: async (f) => {
    const b = f.tf, fs = [];
    for (let j = 0; j < 5; j++) { const s = f.img("fang", 0xe83a1a, b.x + (j - 2) * f.tw * 0.35, b.y + 2, { scale: 0.2, ox: 0.5, oy: 0, angle: 180, depth: f.T.depth + 1 }); fs.push(f.anim(s, { scaleY: 4, scaleX: 1.6, duration: 160, delay: j * 30, ease: "Back.out" })); }
    const ss = await Promise.all(fs); f.hit({ k: 6 }); await f.flames(b, { n: 4, h: f.th * 0.9, gap: f.tw * 0.35 });
    ss.forEach((s) => f.fade(s, 240));
  },
  // ---- GLOW ----
  // Moonlight Gills: night falls; a crescent moon gleams, its gills glow green, and a sleepy green light washes over the foe.
  moonlight_gills: async (f) => {
    const dim = f.dim(0x060a18, 0.55, 280);
    const moon = await f.draw(300, (g, k) => { const x = f.a.x - f.dir * 40, y = f.top + 26; g.fillStyle(0xf8f4d8, k).fillCircle(x, y, 10); g.fillStyle(0x060a18, k).fillCircle(x + 5, y - 3, 9); }, { keep: true, depth: 69 });
    f.glow(f.a, 0xb8ff6a, { scale: 2.2, dur: 600 });
    await f.beam(f.mouth(), f.t, 0x9aff6a, { w: 9, dur: 420, core: 0xe8ffd0 });
    f.hit({ k: 5 }); await f.zs(f.head(f.T)); f.fade(moon, 260); f.undim(dim);
  },
  // Heaven's Light: darkness, then dozens of little lights wink on and gather into one soft green blaze on the foe.
  heavens_light: async (f) => {
    const dim = f.dim(0x020806, 0.6, 300);
    await f.pop("glow", [0xa8ff8a, 0xd8ffb8], { x: MR.W / 2, y: f.top + MR.H * 0.4 }, { n: 22, w: MR.W * 0.45, h: MR.H * 0.3, dur: 700, every: 20, add: true, scale: 0.25 });
    const ps = []; for (let j = 0; j < 16; j++) ps.push(f.proj("soft", [0xa8ff8a, 0xe8ffd0], { x: MR.W / 2 + R(MR.W * 0.45), y: f.top + MR.H * 0.4 + R(MR.H * 0.3) }, f.t, { dur: 360, delay: j * 18, add: true, ease: "Sine.in" }));
    await Promise.all(ps); f.hit({ k: 6, shake: 160 }); await f.glow(f.t, 0xa8ff8a, { scale: 3, dur: 520 }); f.undim(dim);
  },
  // ---- SLIME ----
  // Rail Network: yellow oat-flake "stations" pop up around the foe, and bright tubes link them into a network, then pulse.
  rail_network: async (f) => {
    const st = []; for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; st.push({ x: f.t.x + Math.cos(a) * f.tw * 1.1, y: f.t.y + Math.sin(a) * f.th * 0.45 }); }
    await f.pop("chip", 0xd8c490, f.t, { n: 1, w: 1, h: 1, dur: 200 });
    st.forEach((p) => f.pop("chip", 0xe2d2a4, p, { n: 1, w: 1, h: 1, dur: 900 }));
    const links = []; st.forEach((p, j) => { links.push({ pts: f.path(f.t, p, 4, 8), w: 2, col: 0xf2c418 }); links.push({ pts: f.path(p, st[(j + 1) % 6], 4, 8), w: 2, col: 0xf2c418, at: 0.3, len: 0.7 }); });
    const g = await f.grow(links, { dur: 520, keep: true, depth: f.T.depth + 1 }); f.hit({ k: 5 });
    await Promise.all(st.map((p) => f.along("soft", 0xfff080, [p, f.t], { dur: 260, add: true }))); f.fade(g, 260);
  },
  // ---- LICHEN ----
  // Space Survivor: stars streak past as if in orbit; it hardens into a dormant orange crust and shrugs off the cold.
  space_survivor: async (f) => {
    const dim = f.dim(0x02020a, 0.55, 260);
    f.stream("streak", [0xffffff, 0xc8d8ff], { x: MR.W + 10, y: f.a.y - 30 }, { x: -10, y: f.a.y - 10 }, { n: 12, every: 30, dur: 320, spread: 60, aim: true, add: true, ease: "Linear" });
    await f.pop("plate", [0xe8781a, 0xf8a440], f.a, { n: 10, w: f.aw * 0.6, h: f.ah * 0.35, dur: 560, every: 30 });
    await f.shine(f.A); await f.pop("flake", 0xe0f0ff, f.a, { n: 4, w: f.aw * 0.7, h: f.ah * 0.4, dur: 300, add: true }); f.undim(dim);
  },
};
Object.assign(MR.MOVE_FX, NEW_FX);
