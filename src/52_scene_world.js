// Overworld: tile maps, grid movement, NPCs, trainers, encounters, warps.
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: "down", down: "up", left: "right", right: "left" };
const ROW = { down: 0, up: 1, left: 2, right: 3 };
MR.DIRS = DIRS; MR.OPP = OPP;

MR.WorldScene = class extends Phaser.Scene {
  constructor() { super("World"); }
  create() {
    MR.world = this; this.busy = false;
    this.cameras.main.setBackgroundColor("#101018").setRoundPixels(true);
    this.tint = this.add.rectangle(-MR.W, -MR.H, MR.W * 3, MR.H * 3, 0x000000, 0).setOrigin(0).setScrollFactor(0).setDepth(5000);
    MR.autosaveOn = true;
    this.loadMap(MR.G.map, MR.G.x, MR.G.y, MR.G.face);
    this.events.on("wake", () => { this.cameras.main.fadeIn(1); MR.Audio.play(this.map.music); this.updateTint(); });
    this.run(this.onEnter(true));
  }
  // ---------- map ----------
  loadMap(id, x, y, face) {
    this.cordClear(); this.stepNews = null;   // first, while the old room's stumps still exist (they're destroyed just below)
    (this.fxSpr || []).forEach((s) => s.destroy()); this.fxSpr = [];   // a map's own drawn effects (the Valley gym's sunbeam)
    if (this.layer) { this.layer.destroy(); this.tmap.destroy(); }
    (this.npcs || []).forEach((n) => n.spr.destroy()); (this.objs || []).forEach((o) => o.spr && (this.tweens.killTweensOf(o.spr), o.spr.destroy())); (this.props || []).forEach((p) => p.spr.destroy());
    if (this.player) this.player.spr.destroy();
    if (this.follower) { this.follower.spr.destroy(); this.follower = null; }
    if (this.over) this.over.destroy();
    Object.values(this.tufts || {}).forEach((t) => t.destroy()); this.tufts = {};
    if (!this.map || this.map.id !== id) MR.enterPuzzle(MR.MAPS[id]);   // an unsolved puzzle room starts over when you walk in
    const map = this.map = MR.MAPS[id];
    this.grid = MR.buildTileGrid(map.rows); this.mw = this.grid[0].length; this.mh = this.grid.length;
    this.tmap = this.make.tilemap({ data: this.grid, tileWidth: 16, tileHeight: 16 });
    const ts = this.tmap.addTilesetImage("tiles", "tiles", 16, 16, 0, 0);
    this.layer = this.tmap.createLayer(0, ts, 0, 0).setDepth(0);
    if (this.bgImg) { this.bgImg.destroy(); this.bgImg = null; }
    // Painted rooms and towns: the painting replaces the tile layer. If the painting isn't loaded yet, load it now and keep the
    // tiles hidden indoors (their wall rows would show as one back wall stacked on another until the painting arrives).
    const showBg = () => { if (this.map !== map || this.bgImg) return; this.layer.setVisible(false); this.bgImg = this.add.image(0, 0, map.bg).setOrigin(0, 0).setScale(0.5).setDepth(-1); };
    if (map.bg && this.textures.exists(map.bg)) showBg();
    else if (map.bg && MR.ASSETS && MR.ASSETS[map.bg]) { if (!map.outdoor) this.layer.setVisible(false); MR.reloadArt(this, map.bg, showBg);
      setTimeout(() => { if (this.map === map && !this.bgImg) this.layer.setVisible(true); }, 4000); }   // never leave a room dark
    Object.assign(MR.G, { map: id, x, y, face });
    setTimeout(MR.autosave, 0);   // autosave on every map change
    this.player = this.makeActor("player", x, y, face);
    if (MR.G.follower) this.follower = this.makeActor(MR.G.follower.sprite, x, y, face);   // someone walking behind you (Otzi)
    this.over = this.add.image(0, 0, "tiles", 3).setOrigin(0, 0).setCrop(0, 9, 16, 7).setVisible(false);
    this.npcs = map.npcs.filter((n) => MR.flag(n.showIf) && !(n.hideIf && MR.flag(n.hideIf))).map((n) => Object.assign(this.makeActor(n.sprite, n.x, n.y, n.dir), { def: n, home: [n.x, n.y], wanderT: 1 + Math.random() * 2 }));
    // Separately drawn furniture, buildings and trees: scaled to their footprint width, bottom edge on the footprint's
    // bottom, depth = that bottom edge, so anything standing behind them is hidden by them.
    this.props = (map.props || []).filter((p) => MR.flag(p.showIf) && !(p.hideIf && MR.flag(p.hideIf))).map((p) => {
      const d = MR.PROPS[p.k], key = MR.Tex.ensure(this, "props/" + p.k), spr = this.add.image(p.x * 16, (p.y + d.d) * 16, key).setOrigin(0, 1);
      spr.setScale((d.w * 16) / spr.width).setDepth(d.pass ? 1 : (p.y + d.d) * 16);   // a walkable prop (Liana's ring) is floor, drawn under whoever stands on it
      return { k: p.k, x: p.x, y: p.y, w: d.w, d: d.d, counter: !!d.counter, pass: !!d.pass, spr };
    });
    // Tall grass / leaf litter / moss: one tuft per encounter tile, drawn over the lower half of whoever stands in it
    if (map.tuft && MR.PROPS[map.tuft]) {
      const key = MR.Tex.ensure(this, "props/" + map.tuft), bed = map.tuftBed ? this.add.graphics().setDepth(1) : null, wide = map.tuftBed ? 4 : 0;
      this.tufts.__bed = bed || { destroy() {} };
      for (let ty = 0; ty < this.mh; ty++) for (let tx = 0; tx < this.mw; tx++) {
        const t = this.tileAt(tx, ty); if (!t || !t.enc || this.props.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.d)) continue;
        const h = (tx * 7 + ty * 13) % 5, alt = map.tuftAlt && (tx * 5 + ty * 3) % 7 === 0 ? map.tuftAlt[(tx + ty) % map.tuftAlt.length] : null;   // a few flowering tufts mixed in
        const s = this.add.image(tx * 16 + 8 + (h % 3) - 1, ty * 16 + 17, alt && MR.PROPS[alt] ? MR.Tex.ensure(this, "props/" + alt) : key).setOrigin(0.5, 1);
        s.tw = 15 + (h % 3) + wide; s.setScale(s.tw / s.width).setDepth(ty * 16 + 18).setFlipX(h % 2 === 1);
        if (bed) { bed.fillStyle(Phaser.Display.Color.HexStringToColor(map.tuftBed).color, 0.42).fillRect(tx * 16, ty * 16, 16, 16); }   // a darker bed of grass under town wild areas
        if (h === 3) s.setTint(0xe8e0d0);
        this.tufts[tx + "," + ty] = s;
      }
    }
    this.objs = map.objects.filter((o) => MR.flag(o.showIf) && !(o.hideIf && MR.flag(o.hideIf))).map((o) => this.makeObj(o));
    const cam = this.cameras.main, pw = this.mw * 16, ph = this.mh * 16, Z = MR.ZOOM, vw = MR.W / Z, vh = MR.H / Z;
    cam.stopFollow(); cam.removeBounds(); cam.setZoom(Z);
    if (pw <= vw && ph <= vh) cam.centerOn(pw / 2, ph / 2);
    else { cam.setBounds(Math.min(0, (pw - vw) / 2), Math.min(0, (ph - vh) / 2), Math.max(pw, vw), Math.max(ph, vh)); cam.startFollow(this.player.spr, true, 1, 1, 0, -8); }
    this.updateTint(); this.updateOver();
    MR.Audio.setArea(id); MR.Audio.play(map.music);
    // Pokemon-style area name: outdoor areas, arenas and dungeons, only when the area actually changes
    // (stepping into a house and back out doesn't re-announce the town)
    const named = map.outdoor || map.banner || /_arena$|^c_hall$|^m_dome$|^m_core$|^q_cellar0$/.test(id);
    if (named && map.name && map.name !== this.lastArea) { this.lastArea = map.name; if (MR.ui && MR.UI.locationBanner) MR.UI.locationBanner(MR.ui, map.name); }
    if (map.onLoad && MR.Scripts[map.onLoad]) MR.Scripts[map.onLoad](this);   // a puzzle that draws its own state (mirrors, koji braziers)
  }
  updateTint() {
    const t = this.map.outdoor ? MR.timeTint() : null;
    const dark = this.map.dark || 0;
    if (t) { this.tint.fillColor = t.color; this.tint.fillAlpha = Math.min(0.6, t.alpha + dark); }
    else if (dark) { this.tint.fillColor = 0x0a2a14; this.tint.fillAlpha = dark; }
    else this.tint.fillAlpha = 0;
  }
  makeActor(sprite, x, y, face) {
    if (sprite === "player") sprite = MR.playerSprite();
    else if (sprite === "dad") sprite = MR.dadSprite();
    const key = MR.Tex.ensure(this, "chars/" + sprite);
    const spr = this.add.sprite(x * 16 + 8, y * 16 + 17, key, ROW[face] * 3).setOrigin(0.5, 1).setScale(MR.charScale(key));
    const a = { sprite, x, y, face, spr, moving: null, stepAlt: 0 };
    spr.setDepth(y * 16 + 16); return a;
  }
  setFrame(a, f = 0) { a.spr.setFrame(ROW[a.face] * 3 + f); }
  // Turn actor a to look at b (the side b is mostly on). Everyone who talks or battles turns this way first.
  faceTo(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y; if (!dx && !dy) return;
    a.face = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    if (!a.moving) this.setFrame(a, 0);
  }
  tileAt(x, y) { if (x < 0 || y < 0 || x >= this.mw || y >= this.mh) return null; return MR.TILES[this.grid[y][x]]; }
  npcAt(x, y) { return this.npcs.find((n) => (n.x === x && n.y === y) || (n.moving && n.moving.tx === x && n.moving.ty === y)); }
  objAt(x, y) { return this.objs.find((o) => o.x === x && o.y === y && !o.def.pass); }
  iceAt(x, y) { return this.map.ice && this.objs.some((o) => o.x === x && o.y === y && o.def.ice); }
  propAt(x, y) { return (this.props || []).find((p) => !p.pass && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.d); }
  blocked(x, y, self) {
    const t = this.tileAt(x, y); if (!t || t.solid) return true;
    if (this.npcAt(x, y) && this.npcAt(x, y) !== self) return true;
    if (this.objAt(x, y)) return true;
    if (this.propAt(x, y) && !(this.map.warps.some((w) => w.x === x && w.y === y))) return true;
    if (self !== this.player && this.player.x === x && this.player.y === y) return true;
    return false;
  }
  // ---------- main loop ----------
  update(time, dt) {
    MR.G.playTime += dt / 1000;
    for (const n of this.npcs) this.stepActor(n, dt);
    if (this.follower) this.stepActor(this.follower, dt);
    const p = this.player;
    if (p.moving) { if (this.stepActor(p, dt)) { if (!this.busy) this.afterStep(); else Object.assign(MR.G, { x: p.x, y: p.y, face: p.face }); } return; }
    if (this.busy) return;
    this.wander(dt);
    if (MR.Input.pressed.start) return this.run(this.startMenu());
    if (MR.Input.pressed.a) return this.run(this.interact());
    const d = MR.Input.dir();
    if (!d) { p.cont = false; this.setFrame(p, 0); return; }
    if (d !== p.face && !p.cont) { p.face = d; this.setFrame(p, 0); p.turnT = 5; return; }
    if (p.turnT > 0) { p.turnT--; if (MR.Input.held[d]) return; }
    p.face = d; this.tryMove(p, d, MR.Input.held.b);
  }
  tryMove(a, d, run) {
    const [dx, dy] = DIRS[d], nx = a.x + dx, ny = a.y + dy, t = this.tileAt(nx, ny);
    if (a === this.player && t && t.ledge === d && !this.blocked(nx + dx, ny + dy, a)) {
      a.moving = { fx: a.x, fy: a.y, tx: nx + dx, ty: ny + dy, t: 0, dur: 0.38, jump: true }; MR.Audio.sfx("move"); this.followStep(a); return true;
    }
    if (t && t.ledge && a === this.player) { this.bump(a); return false; }
    if (a === this.player && !t) { const w = this.map.warps.find((q) => q.x === a.x && q.y === a.y); if (w) { this.run(this.warp(w)); return false; } }
    const grow = a === this.player && this.cord ? this.cordStep(nx, ny) : null;   // a cord puzzle that's growing
    if (grow === false) { this.bump(a); this.setFrame(a, 0); return false; }
    if (grow || (a === this.player && this.tryPush(nx, ny, dx, dy))) { /* the tray rolled ahead, or the cord grew: the player follows */ }
    else if (this.blocked(nx, ny, a)) { if (a === this.player) this.bump(a); this.setFrame(a, 0); return false; }
    a.moving = { fx: a.x, fy: a.y, tx: nx, ty: ny, t: 0, dur: a === this.player ? (run ? 0.11 : 0.2) : 0.26, run };
    a.stepAlt ^= 1; this.rustle(nx, ny, a.moving.dur); if (a === this.player) this.followStep(a); return true;
  }
  followStep(p) {   // the follower steps into the cell the player just left
    const f = this.follower; if (!f) return;
    const tx = p.moving.fx, ty = p.moving.fy; if (f.x === tx && f.y === ty) return;
    if (Math.abs(f.x - tx) + Math.abs(f.y - ty) > 1) { f.x = tx; f.y = ty; f.spr.setPosition(tx * 16 + 8, ty * 16 + 17); return; }
    f.face = tx > f.x ? "right" : tx < f.x ? "left" : ty > f.y ? "down" : "up";
    f.moving = { fx: f.x, fy: f.y, tx, ty, t: 0, dur: p.moving.dur }; f.stepAlt ^= 1;
  }
  // Push puzzles (map.push): walking into a pushable object rolls it one cell ahead, if that cell is open and inside the
  // puzzle's box. Positions live on the room's objects only, so leaving the room puts everything back where it started.
  tryPush(x, y, dx, dy) {
    const P = this.map.push, o = P && this.objAt(x, y); if (!o || !o.def.push) return false;
    const tx = x + dx, ty = y + dy, [x0, y0, x1, y1] = P.box;
    if (tx < x0 || ty < y0 || tx > x1 || ty > y1 || this.blocked(tx, ty, o) || (this.propAt(tx, ty))) return false;
    o.x = tx; o.y = ty; MR.Audio.sfx("bump");
    const tw = o.def.w || 1, on = P.plates.some(([px, py]) => px === tx && py === ty);
    if (o.spr) {
      o.spr.setTexture(MR.Tex.ensure(this, "props/" + (on ? P.on : o.def.sprite))); o.spr.setScale((tw * 16) / o.spr.width);
      this.tweens.add({ targets: o.spr, x: tx * 16 + tw * 8, y: ty * 16 + (o.def.oy || 12), duration: 200 });
      o.spr.setDepth(ty * 16 + 17);
    }
    const left = P.plates.filter(([px, py]) => !this.objs.some((q) => q.def.push && q.x === px && q.y === py)).length;
    if (on) this.stepNews = left ? () => MR.say(`(${P.plates.length - left} of ${P.plates.length} hot spots covered.)`) : () => MR.Scripts[P.solved](this, P);
    return true;
  }
  // Cord puzzles (map.cord): after cord_start, every step grows the cord one tile. It can't cross itself (stepping back onto
  // the tile behind the tip pulls the cord back one tile), it withers outside the box, and it can grow `reach` tiles past
  // the last stump it fed on (a stump feeds it when the cord grows right next to it). Returns false to refuse a step,
  // true when the step grew or shrank the cord, null to let the usual rules decide.
  cordBegin() {
    const P = this.map.cord; this.cordClear();
    this.cord = { path: [P.start.slice()], e: [P.reach], got: [[]] }; this.cordDraw();
  }
  cordStep(x, y) {
    const P = this.map.cord, C = this.cord, path = C.path, n = path.length, at = (c) => c[0] === x && c[1] === y;
    if (n > 1 && at(path[n - 2])) { path.pop(); C.e.pop(); C.got.pop(); this.cordDraw(); return true; }
    if (path.some(at)) return false;
    if (this.blocked(x, y, this.player)) return null;
    if (x < P.box[0] || y < P.box[1] || x > P.box[2] || y > P.box[3]) {
      this.stepNews = () => this.cordWither("Your cord can only grow through the soil. It withers back to the honey stump."); return true;
    }
    const got = C.got[n - 1], fed = P.stumps.map((s, i) => i).filter((i) => !got.includes(i) && Math.abs(P.stumps[i][0] - x) + Math.abs(P.stumps[i][1] - y) === 1);
    path.push([x, y]); C.got.push(got.concat(fed)); C.e.push(fed.length ? P.reach : C.e[n - 1] - 1); this.cordDraw();
    if (fed.length) MR.Audio.sfx("heal");
    const all = C.got[n].length === P.stumps.length;
    if (!P.goals && all && fed.length) this.stepNews = () => MR.Scripts[P.solved](this, P);   // no plug to reach: joining the last stump solves it
    else if (P.goals && P.goals.some(([gx, gy]) => gx === x && gy === y)) {
      this.stepNews = all ? () => MR.Scripts[P.solved](this, P) : () => MR.say("The cord reaches the plug, but it's too weak to rot it. It has to feed on every stump first.");
    } else if (C.e[n] === 0) this.stepNews = () => this.cordWither("The cord has grown as far as it can without new wood. It withers back to the honey stump.");
    else if (fed.length) this.stepNews = () => MR.say(`The cord feeds on the old stump! (${C.got[n].length} of ${P.stumps.length} stumps.)`);
    return true;
  }
  async cordWither(msg) { this.cordClear(); MR.Audio.sfx("bump"); if (msg) await MR.say(msg); }
  cordClear() {
    (this.cordSpr || []).forEach((s) => s.destroy()); this.cordSpr = []; this.cord = null;
    const P = this.map && this.map.cord; if (P) this.cordStumps([]);
  }
  cordStumps(got) {   // dead stumps the cord has fed on show honey mushrooms
    const P = this.map.cord;
    P.stumps.forEach(([x, y], i) => { const o = (this.objs || []).find((q) => q.x === x && q.y === y && q.def.sprite === "pz_dead_stump");
      if (o && o.spr && o.spr.scene && o.spr.setTexture) { o.spr.setTexture(MR.Tex.ensure(this, "props/" + (got.includes(i) ? "pz_stump_on" : "pz_dead_stump"))); o.spr.setScale(16 / o.spr.width); } });
  }
  cordDraw() {
    (this.cordSpr || []).forEach((s) => s.destroy()); this.cordSpr = [];
    const P = this.map.cord, C = this.cord, path = C.path;
    const side = ([x, y], [nx, ny]) => (nx < x ? "l" : nx > x ? "r" : ny < y ? "u" : "d");
    const T = { lr: "h", rl: "h", ud: "v", du: "v", lu: "lu", ul: "lu", ld: "ld", dl: "ld", ru: "ru", ur: "ru", rd: "rd", dr: "rd" };
    path.forEach((c, i) => {
      const prev = i ? path[i - 1] : P.from, next = path[i + 1];
      const key = next ? "pz_cords_" + T[side(c, prev) + side(c, next)] : "pz_root_tip";
      this.cordSpr.push(this.add.image(c[0] * 16, c[1] * 16, MR.Tex.ensure(this, "props/" + key)).setOrigin(0, 0).setDisplaySize(16, 16).setDepth(2));
    });
    const tip = path[path.length - 1], e = C.e[C.e.length - 1];
    this.cordSpr.push(MR.UI.text(this, tip[0] * 16 + 8, tip[1] * 16 - 22, String(e), { align: "center", color: e <= 2 ? 0xff7050 : 0xfff2b0, shadow: 0x201008 }).setDepth(9000));
    this.cordStumps(C.got[C.got.length - 1]);
  }
  bump(a) { const now = performance.now(); if (!this._bump || now - this._bump > 400) { MR.Audio.sfx("bump"); this._bump = now; } }
  stepActor(a, dt) {
    const m = a.moving; if (!m) return false;
    m.t += dt / 1000; const k = Math.min(1, m.t / m.dur);
    const px = (m.fx + (m.tx - m.fx) * k) * 16 + 8, py = (m.fy + (m.ty - m.fy) * k) * 16 + 17;
    a.spr.setPosition(Math.round(px), Math.round(py - (m.jump ? Math.sin(k * Math.PI) * 10 : 0)));
    a.spr.setDepth(py);
    this.setFrame(a, m.slide ? 0 : k < 0.5 ? 1 + a.stepAlt : 0);
    if (a === this.player && k > 0.5) this.updateOver(m.tx, m.ty);
    if (k >= 1) { a.x = m.tx; a.y = m.ty; a.moving = null; if (a === this.player) a.cont = true; return true; }
    return false;
  }
  rustle(x, y, dur = 0.2) {
    const s = this.tufts && this.tufts[x + "," + y]; if (!s) return;
    this.tweens.killTweensOf(s); s.setAngle(0).setScale(s.tw / s.width);
    const sc = s.scaleX, ms = dur * 1000;
    this.tweens.add({ targets: s, angle: { from: -9, to: 7 }, scaleY: sc * 0.82, duration: ms * 0.45, yoyo: true, ease: "Sine.easeInOut", delay: ms * 0.35,
      onComplete: () => this.tweens.add({ targets: s, angle: 0, scaleY: sc, duration: 160, ease: "Back.easeOut" }) });
    const cols = { summer_tuft: [0x8ac84a, 0x4f8f2f, 0xd870c0], moss_tuft: [0x7fbf4f, 0x4f8f3f, 0xb8d870], sawgrass_tuft: [0x9ab04a, 0x6a8a34, 0xc8b070], alpine_tuft: [0x8ac060, 0x5a9a44, 0xf0f0e0, 0x5070d8], glow_tuft: [0xb070ff, 0x60f0e0, 0xffffff] }[this.map.tuft] || [0xe07a2a, 0xc8502a, 0xf0b040, 0x9a6a3a];
    for (let i = 0; i < 3; i++) {
      const leaf = this.add.rectangle(x * 16 + 4 + Math.random() * 8, y * 16 + 10, 2, 2, cols[i % cols.length]).setDepth(y * 16 + 19);
      this.tweens.add({ targets: leaf, x: leaf.x + (Math.random() * 14 - 7), y: leaf.y - 6 - Math.random() * 8, angle: 180, alpha: 0, duration: 380 + Math.random() * 200, delay: ms * 0.4, ease: "Quad.easeOut", onComplete: () => leaf.destroy() });
    }
  }
  updateOver(x = this.player.x, y = this.player.y) {
    const t = this.tileAt(x, y);
    if (t && t.over && !this.map.tuft && !this.bgImg) { this.over.setTexture("tiles", this.grid[y][x]).setCrop(0, 9, 16, 7).setPosition(x * 16, y * 16).setDepth(y * 16 + 40).setVisible(true); }
    else this.over.setVisible(false);
  }
  wander(dt) {
    for (const n of this.npcs) {
      if (n.def.move !== "wander" || n.moving) continue;
      n.wanderT -= dt / 1000; if (n.wanderT > 0) continue;
      n.wanderT = 1.5 + Math.random() * 2.5;
      const d = MR.pick(Object.keys(DIRS)), [dx, dy] = DIRS[d];
      n.face = d;
      if (Math.abs(n.x + dx - n.home[0]) > 2 || Math.abs(n.y + dy - n.home[1]) > 2) { this.setFrame(n, 0); continue; }
      this.tryMove(n, d);
    }
  }
  async afterStep() {
    const p = this.player, G = MR.G; Object.assign(G, { x: p.x, y: p.y, face: p.face }); G.steps++;
    if (Object.prototype.hasOwnProperty.call(this, "stepNews") && this.stepNews) { const f = this.stepNews; this.stepNews = null; return this.run(f()); }   // a tray landed on a plate, a cord fed or withered
    const w = this.map.warps.find((q) => q.x === p.x && q.y === p.y && MR.flag(q.if));
    if (w) return this.run(this.warp(w));
    const tr = this.map.triggers.find((q) => q.x === p.x && q.y === p.y && MR.flag(q.if));
    if (tr) return this.run(MR.Scripts[tr.script](this, tr));
    if (this.iceAt(p.x, p.y)) {   // ice floor: keep sliding until something stops you
      const [dx, dy] = DIRS[p.face], nx = p.x + dx, ny = p.y + dy;
      if (this.tileAt(nx, ny) && !this.blocked(nx, ny, p)) { p.moving = { fx: p.x, fy: p.y, tx: nx, ty: ny, t: 0, dur: 0.09, slide: true }; this.followStep(p); return; }
    }
    const spotter = this.checkSight(); if (spotter) return this.run(this.trainerSpot(spotter));
    const t = this.tileAt(p.x, p.y);
    if (t.enc && this.map.enc && this.map.enc[t.enc]) {
      MR.Audio.sfx("rustle");
      const z = this.map.enc[t.enc];
      if (MR.G.party.length && !MR.DEBUG_NOENC && Math.random() < z.rate) {
        const table = (MR.isNight() && z.night ? z.night : z.day).filter((w) => !w.flag || MR.flag(w.flag)), e = MR.wpick(table);   // some finds only appear after a flag (the expansion's new species: exp_open)
        return this.run(this.wildBattle(MR.makeMon(e.sp, MR.rint(e.min, e.max))));
      }
    }
  }
  run(promise) {
    this.busy = true; this.player.cont = false;
    return Promise.resolve(promise).catch((e) => console.error(e)).finally(() => { this.busy = false; MR.Input.clear(); if (this.player && !this.player.moving) this.setFrame(this.player, 0); });
  }
  async onEnter(first) { if (first) await MR.fade(0, 300); await this.offerMissedMoves(); }
  // A party mushroom past the level for its signature move, without it (an older save, or one just taken out of the cabinet)
  async offerMissedMoves() {
    for (const m of MR.G.party) for (const id of MR.missedSigMoves(m)) {
      const mv = MR.MOVES[id], nm = MR.monName(m);
      MR.markOffered(m, id);
      if (m.moves.length < 4) { m.moves.push({ id, pp: mv.pp }); MR.Audio.sfx("levelup"); await MR.say(`${nm} learned ${mv.name}!`); continue; }
      await MR.say(`${nm} wants to learn ${mv.name}.`); await MR.say(`But ${nm} can't learn more than four moves.`);
      if (await MR.ask(`Forget an older move to make room for ${mv.name}?`)) {
        const tb = MR.ui.box || (MR.ui.box = new MR.UI.TextBox(MR.ui)); tb.c.setDepth(1000); tb.show(); tb.set("Which move should be forgotten?");
        const i = await MR.UI.menu(MR.ui, { items: m.moves.map((s) => MR.MOVES[s.id].name).concat(["KEEP ALL"]), x: MR.W - 170, y: MR.H - 60 - 5 * 18 - 16, w: 166, depth: 1200 });
        MR.ui.box.hide();
        if (i >= 0 && i < m.moves.length) { const old = MR.MOVES[m.moves[i].id].name; m.moves[i] = { id, pp: mv.pp }; await MR.say(`1, 2, and... Poof! ${nm} forgot ${old}.`); MR.Audio.sfx("levelup"); await MR.say(`And... ${nm} learned ${mv.name}!`); continue; }
      }
      await MR.say(`${nm} did not learn ${mv.name}.`);
    }
  }
  async warp(w) {
    const t = this.tileAt(w.x, w.y);
    if (t && (t.key === "door" || t.key === "mat")) MR.Audio.sfx("door");
    await MR.fade(1, 200);
    this.loadMap(w.to, w.tx, w.ty, w.face || this.player.face);
    await MR.fade(0, 200);
    await this.offerMissedMoves();
  }
  // ---------- interaction ----------
  async interact() {
    const p = this.player, [dx, dy] = DIRS[p.face]; let fx = p.x + dx, fy = p.y + dy;
    let obj = this.objAt(fx, fy), npc = this.npcAt(fx, fy);
    const t = this.tileAt(fx, fy);
    const pr = this.propAt(fx, fy);
    if (!obj && !npc && ((t && t.counter) || (pr && pr.counter))) { obj = this.objAt(fx + dx, fy + dy); npc = this.npcAt(fx + dx, fy + dy); }
    if (obj) return MR.Scripts[obj.def.script](this, obj.def, obj);
    if (npc) {
      if (npc.moving) await MR.Wait.until(() => !npc.moving);   // someone mid-step finishes the step first
      this.faceTo(npc, p); this.faceTo(p, npc);
      const d = npc.def;
      if (d.trainer) { if (MR.G.defeated[this.map.id + ":" + d.id]) { if (d.trainer.leader && MR.flag("moon_done")) return MR.Scripts.rematch(this, d); return MR.sayAll(d.trainer.defeated || d.trainer.after, { face: d.sprite }); } return this.trainerBattle(npc); }
      if (d.script) { MR.UI.npcFace = d.sprite; try { return await MR.Scripts[d.script](this, d, npc); } finally { MR.UI.npcFace = null; } }
      if (d.talk) return MR.sayAll(d.talk, { face: d.sprite });
      return;
    }
    const sign = this.map.signs.find((s) => s.x === fx && s.y === fy);
    if (sign) return MR.say(sign.text.replace("\n", " — ").replace(/\n/g, " "), { style: "sign" });
    if (t && t.key === "bookshelf") return MR.say("It's packed with field guides to mushrooms of the Northeast.");
    if (t && t.key === "pc") return MR.Scripts.pc(this);
  }
  // ---------- trainers ----------
  checkSight() {
    for (const n of this.npcs) {
      const tr = n.def.trainer; if (!tr || !tr.sight || MR.G.defeated[this.map.id + ":" + n.def.id] || n.moving) continue;
      const [dx, dy] = DIRS[n.face];
      for (let k = 1; k <= tr.sight; k++) {
        const x = n.x + dx * k, y = n.y + dy * k;
        if (x === this.player.x && y === this.player.y) return n;
        const t = this.tileAt(x, y); if (!t || t.solid || this.npcAt(x, y)) break;
      }
    }
    return null;
  }
  // One map object (an item, a scripted spot, a floor panel...) and its sprite.
  makeObj(o) {
      let spr = null;
      if (o.sprite === "mold_spot") { // fuzzy mold blotch drawn on the floor tile
        const g = this.add.graphics().setDepth(o.y * 16 + 1), cx = o.x * 16 + 8, cy = o.y * 16 + 8;
        [[0, 0, 6, 0x2f4a2a], [-3, -2, 4, 0x3f6b35], [3, 2, 4, 0x1e2b1a], [2, -3, 3, 0x6b8f4e], [-4, 3, 3, 0x2a3b24], [0, 1, 2, 0x9fbf7a]].forEach(([dx, dy, r, c]) => g.fillStyle(c, 0.9).fillCircle(cx + dx, cy + dy, r));
        spr = g;
      } else if (o.sprite && o.sprite.startsWith("ui/")) { spr = this.add.image(o.x * 16 + 8, o.y * 16 + 2, MR.Tex.ensure(this, o.sprite)).setOrigin(0.5, 1).setDepth(o.y * 16 - 1); }   // wall decor (e.g. a door that opens)
      else if (o.sprite && MR.PROPS[o.sprite] && o.floor) { spr = this.add.image(o.x * 16, o.y * 16, MR.Tex.ensure(this, "props/" + o.sprite)).setOrigin(0, 0).setDisplaySize(16, 16).setDepth(1); }   // floor panel (gym puzzles: ice, snow)
      else if (o.sprite && MR.PROPS[o.sprite]) { const tw = o.w || 1; spr = this.add.image(o.x * 16 + tw * 8, o.y * 16 + (o.oy || 12), MR.Tex.ensure(this, "props/" + o.sprite)).setOrigin(0.5, 1); spr.setScale((tw * 16) / spr.width).setDepth(o.depth ?? o.y * 16 + 17); }
      else if (o.sprite) spr = this.add.image(o.x * 16 + 8, o.y * 16 + 12, MR.Tex.ensure(this, "items/" + o.sprite)).setDepth(o.y * 16 + 15);
      if (!spr && o.glint && !MR.flag(o.glint)) spr = this.glint(o);
      return { def: o, x: o.x, y: o.y, spr };
  }
  // A little twinkle over something worth a closer look (a clue still to find). o.glint is the flag that ends it;
  // o.gx/o.gy put it over the thing itself when the object sits beside it, o.goy lifts it to the top of a tall prop.
  glint(o) {
    const x = (o.gx ?? o.x) * 16 + 8, y = (o.gy ?? o.y) * 16 + (o.goy ?? 6), g = this.add.graphics().setPosition(x, y).setDepth(5001);
    g.fillStyle(0xfff0a0, 1).fillTriangle(0, -5, -1.2, 0, 1.2, 0).fillTriangle(0, 5, -1.2, 0, 1.2, 0).fillTriangle(-5, 0, 0, -1.2, 0, 1.2).fillTriangle(5, 0, 0, -1.2, 0, 1.2);
    g.fillStyle(0xffffff, 1).fillRect(-1, -1, 2, 2);
    g.setScale(0.2).setAlpha(0);
    this.tweens.add({ targets: g, scale: 1, alpha: 1, angle: 45, duration: 320, yoyo: true, hold: 160, repeat: -1, repeatDelay: 1000, delay: Math.random() * 800, ease: "Sine.easeOut" });
    return g;
  }
  unglint(flag) {
    for (const q of this.objs || []) if (q.def.glint === flag && q.spr) { this.tweens.killTweensOf(q.spr); q.spr.destroy(); q.spr = null; }
  }
  // A flag just changed mid-map (a trainer beaten, a quest step done): swap out what it hides for what was waiting on it.
  // Runs after the trainer's own win script, so a scripted moment (Chief Arak's door cracking open) happens first.
  showFlag(flag) {
    if (!flag) return;
    for (const q of this.objs.filter((q) => q.def.hideIf === flag)) q.spr && q.spr.destroy();
    this.objs = this.objs.filter((q) => q.def.hideIf !== flag);
    for (const q of this.npcs.filter((q) => q.def && q.def.hideIf === flag)) q.spr.destroy();
    this.npcs = this.npcs.filter((q) => !(q.def && q.def.hideIf === flag));
    for (const o of this.map.objects) if (o.showIf === flag && !(o.hideIf && MR.flag(o.hideIf)) && !this.objs.some((q) => q.def === o)) this.objs.push(this.makeObj(o));
    for (const n of this.map.npcs) if (n.showIf === flag && !(n.hideIf && MR.flag(n.hideIf)) && !this.npcs.some((q) => q.def === n || (q.x === n.x && q.y === n.y))) this.npcs.push(Object.assign(this.makeActor(n.sprite, n.x, n.y, n.dir), { def: n, home: [n.x, n.y], wanderT: 1 + Math.random() * 2 }));
  }
  async trainerSpot(n) {
    MR.Audio.play(n.def.trainer && n.def.trainer.cls === "Leader" ? "gym" : "trainer"); MR.Audio.sfx("spot");
    const e = this.add.image(n.spr.x, n.spr.y - n.spr.displayHeight - 6, MR.Tex.ensure(this, "ui/emote")).setDepth(9999);
    await MR.tween(this, { targets: e, y: e.y - 4, duration: 120, yoyo: true }); await MR.Wait.ms(400); e.destroy();
    while (Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y) > 1) { if (!this.tryMove(n, n.face)) break; await MR.Wait.until(() => !n.moving); }
    this.player.face = OPP[n.face]; this.setFrame(this.player, 0);
    await this.trainerBattle(n);
  }
  async trainerBattle(n) {
    const d = n.def, tr = d.trainer;
    this.faceTo(n, this.player); this.faceTo(this.player, n);
    MR.Audio.play(tr.cls === "Leader" ? "gym" : "trainer");
    await MR.sayAll(tr.before, { face: d.sprite });
    const team = tr.team.map(([sp, lv, st]) => MR.makeMon(sp, lv, st));
    const res = await this.battle({ kind: "trainer", foeTeam: team, trainer: { name: tr.name, cls: tr.cls, sprite: d.sprite, money: tr.money, after: tr.after } });
    if (res === "win") {
      MR.G.defeated[this.map.id + ":" + d.id] = true;
      if (tr.flag) MR.setFlag(tr.flag);
      if (tr.leader && !MR.G.badges.includes(tr.leader)) { MR.G.badges.push(tr.leader); MR.Audio.sfx("evolve"); await MR.say(`${MR.G.name} received the ${(MR.BADGES[tr.leader] || tr.leader)} Badge!`); MR.G.badgeNew = tr.leader; }
      if (tr.defeated) await MR.sayAll(tr.defeated, { face: d.sprite });
      if (tr.win && MR.Scripts[tr.win]) await MR.Scripts[tr.win](this, d, n);
      if (tr.flag) this.showFlag(tr.flag);
      if (MR.G.badgeNew) { const b = MR.G.badgeNew; delete MR.G.badgeNew; await MR.Scripts.afterBadge(this, b); }
      MR.autosave();
    }
    MR.Audio.play(this.map.music);
  }
  async wildBattle(m) { return this.battle({ kind: "wild", foeTeam: [m] }); }
  async battle(opts) {
    // flashy transition, then hand off to the battle scene
    MR.Audio.play(opts.music || (opts.kind !== "trainer" ? "battle" : opts.trainer && opts.trainer.cls === "Leader" ? "gym" : "trainer"));
    if (opts.kind === "trainer" && opts.trainer) await MR.UI.versus(MR.ui, { foe: opts.trainer.sprite, me: MR.playerSprite(), name: opts.versusName || opts.trainer.name, cls: opts.trainer.cls, leader: opts.trainer.cls === "Leader" });
    for (let i = 0; i < 3; i++) { await MR.fade(0.8, 70, 0xffffff); await MR.fade(0, 70, 0xffffff); }
    await MR.fade(1, 250);
    opts.bg = this.map.id === "hollow" ? "forest" : this.map.outdoor ? "meadow" : "indoor";
    opts.bgArt = MR.battleBgFor(this.map.id);   // painted backdrop (art/battle/<area>.webp) when one exists
    const res = await new Promise((done) => { this.scene.launch(opts.double ? "Battle2" : "Battle", { opts, done }); this.scene.sleep(); });
    if (res === "lose" && !opts.noBlackout) await this.blackout();
    await this.offerMissedMoves();
    MR.autosave();
    return res;
  }
  async blackout() {
    const G = MR.G; G.money = Math.floor(G.money / 2);
    await MR.fade(1, 1);
    const h = G.healPoint; this.loadMap(h.map, h.x, h.y, "up"); MR.healParty();
    await MR.say(`${G.name} hurried back to safety and patched up the team.`);
    await MR.fade(0, 300);
  }
  // ---------- start menu ----------
  async startMenu() {
    MR.Audio.sfx("select"); let start = 0;
    while (true) {
      const items = ["OBJECTIVE"];
      if (MR.flag("got_dex")) items.push("MUSHDEX"); if (MR.G.party.length) items.push("TEAM");
      if (MR.LinkUI && MR.LinkUI.shown()) items.push("NEARBY");   // trade and battle a friend in the same room (60_link_ui.js); iPhone/iPad app only
      items.push("BAG", MR.G.name.toUpperCase(), "SAVE", "OPTIONS", "EXIT");
      const i = await MR.UI.menu(MR.ui, { items, x: MR.W - 110, y: 4, w: 106, start });
      if (i < 0 || items[i] === "EXIT") return;
      start = i; const ch = items[i];
      if (ch === "OBJECTIVE") { await MR.say(MR.objective()); return; }
      else if (ch === "MUSHDEX") await MR.Screens.dex(MR.ui);
      else if (ch === "TEAM") await MR.Screens.team(MR.ui, { mode: "view" });
      else if (ch === "NEARBY") { await MR.LinkUI.open(this); return; }
      else if (ch === "BAG") await MR.Screens.bag(MR.ui);
      else if (ch === "SAVE") { if (await MR.ask("Would you like to save the game?")) { const ok = MR.save(); MR.Audio.sfx("save"); await MR.say(ok ? `${MR.G.name} saved the game.` : "Saving failed. Storage may be full or blocked."); } return; }
      else if (ch === "OPTIONS") await MR.Screens.options(MR.ui);
      else await MR.Screens.card(MR.ui);
    }
  }
  // helper for scripts: walk an actor along directions
  async walk(a, dirs) { for (const d of dirs) { a.face = d; if (!this.tryMove(a, d)) { this.setFrame(a, 0); continue; } await MR.Wait.until(() => !a.moving); } this.setFrame(a, 0); }
};
