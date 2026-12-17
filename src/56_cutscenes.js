// Short scripted "movies" drawn on the UI layer, above the black fade (depth 9000), so they play over a blacked-out world.
MR.Cutscene = (() => {
  const sleep = (s, ms) => new Promise((r) => s.time.delayedCall(ms, r));
  const mix = (a, b, t) => {
    const ch = (sh) => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * t);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  const stage = (s) => s.add.container(0, 0).setDepth(9500).setScrollFactor(0);
  const big = (s, c, x, y, str, scale = 3, color = 0xfff4d0) => { const t = MR.UI.text(s, x, y, str, { align: "center", color }); t.setScale(scale); c.add(t); return t; };
  const tw = (s, cfg) => MR.tween(s, cfg);
  function shaker(s, c, amp) {   // returns a stop() — jitters the whole stage like a camera shake
    const st = { amp }, ev = s.time.addEvent({ delay: 40, loop: true, callback: () => { c.x = (Math.random() * 2 - 1) * st.amp; c.y = (Math.random() * 2 - 1) * st.amp; } });
    return { st, stop: () => { ev.remove(); c.x = c.y = 0; } };
  }
  function stars(s, c, n, W, H) {
    const g = s.add.graphics(); c.add(g);
    for (let i = 0; i < n; i++) { g.fillStyle(0xffffff, 0.4 + Math.random() * 0.6); const r = Math.random() < 0.12 ? 2 : 1; g.fillRect(Math.random() * W | 0, Math.random() * H | 0, r, r); }
    return g;
  }
  function caption(s, c, str) {   // a dark band with centered text along the bottom
    const W = MR.W, H = MR.H, g = s.add.graphics(); g.fillStyle(0x000000, 0.55).fillRect(0, H - 34, W, 28); c.add(g);
    const t = big(s, c, W / 2, H - 29, str, 1, 0xfff4d0); g.setAlpha(0); t.setAlpha(0);
    tw(s, { targets: [g, t], alpha: 1, duration: 400 }); return [g, t];
  }

  // ---- Cape Canaveral → Moon ----
  async function rocket() {
    const s = MR.ui, W = MR.W, H = MR.H, c = stage(s), S = 1.5, gY = H - 30;
    MR.ui.fadeRect.setAlpha(1);
    // sky (redrawn as it darkens), stars, ocean horizon and scrub
    const sky = s.add.graphics(); c.add(sky);
    const drawSky = (k) => { sky.clear(); for (let i = 0; i < 18; i++) { const t = i / 17; sky.fillStyle(mix(mix(0x3f86d6, 0x01020a, k), mix(0xcfe8f4, 0x0b1030, k), t)).fillRect(0, Math.floor(i * H / 18), W, Math.ceil(H / 18) + 1); } };
    drawSky(0);
    const st = stars(s, c, 90, W, H).setAlpha(0);
    const land = s.add.container(0, 0); c.add(land);
    const lg = s.add.graphics(); land.add(lg);
    lg.fillStyle(0x2f7fb8).fillRect(0, gY - 40, W, 14); lg.fillStyle(0x7fb8d8).fillRect(0, gY - 40, W, 2);
    lg.fillStyle(0xd8c890).fillRect(0, gY - 26, W, 4); lg.fillStyle(0x6a8a4a).fillRect(0, gY - 22, W, H - gY + 60);
    for (let i = 0; i < 26; i++) { lg.fillStyle(i % 2 ? 0x4f7a3a : 0x5f9a44); lg.fillEllipse(Math.random() * W, gY - 18 + Math.random() * 30, 26 + Math.random() * 30, 10); }
    const x0 = W / 2 - 48 * S, padBottom = gY + 14, padTop = padBottom - 148 * S;
    const pad = s.add.image(x0, padBottom, MR.Tex.ensure(s, "ui/rocket_pad")).setOrigin(0, 1).setScale(S); land.add(pad);
    // the rocket: body, porthole with the player inside, and an exhaust flame
    const rk = s.add.container(x0 + 26 * S, padTop); c.add(rk);
    const flame = s.add.graphics(); rk.add(flame);
    rk.add(s.add.image(0, 0, MR.Tex.ensure(s, "ui/rocket_fly")).setOrigin(0).setScale(S));
    const port = s.add.graphics(); port.fillStyle(0x2a2a30).fillCircle(21 * S, 30 * S, 6.5).fillStyle(0x9ad0f0).fillCircle(21 * S, 30 * S, 5); rk.add(port);
    const fk = MR.UI.faceTex(s, MR.playerSprite());
    if (fk) rk.add(s.add.image(21 * S, 30 * S, fk).setDisplaySize(10, 10));
    let fl = 0; const flick = s.time.addEvent({ delay: 50, loop: true, callback: () => {
      if (!fl) return flame.clear(); flame.clear(); const bx = 21 * S, by = 120 * S, L = fl * (34 + Math.random() * 14);
      flame.fillStyle(0xff7a1a, 0.9).fillTriangle(bx - 13, by, bx + 13, by, bx + (Math.random() * 6 - 3), by + L);
      flame.fillStyle(0xffd040).fillTriangle(bx - 8, by, bx + 8, by, bx + (Math.random() * 4 - 2), by + L * 0.7);
      flame.fillStyle(0xfffbe0).fillTriangle(bx - 4, by, bx + 4, by, bx, by + L * 0.35);
    } });
    // cockpit close-up in the corner
    const cp = s.add.container(8, 8); c.add(cp);
    const cg = s.add.graphics(); cg.fillStyle(0x1c2030).fillRoundedRect(0, 0, 70, 70, 6).fillStyle(0x3a4460).fillRoundedRect(3, 3, 64, 64, 5).fillStyle(0x9ad0f0).fillCircle(35, 35, 27); cp.add(cg);
    let face = null; if (fk) { face = s.add.image(35, 37, fk).setDisplaySize(44, 44); cp.add(face); }
    const cr = s.add.graphics(); cr.lineStyle(3, 0xc8ccd8).strokeCircle(35, 35, 27); cp.add(cr);
    cp.add(MR.UI.text(s, 35, 72, MR.G.name.toUpperCase(), { align: "center", color: 0xfff4d0 }));
    // the movie
    await sleep(s, 300); await tw(s, { targets: MR.ui.fadeRect, alpha: 1, duration: 1 });
    const cap = caption(s, c, "Launch Complex 39A, Cape Canaveral");
    await sleep(s, 1300); cap.forEach((o) => o.destroy());
    for (const n of ["3", "2", "1"]) { MR.Audio.sfx("select"); const t = big(s, c, W / 2, H / 2 - 30, n, 4); await sleep(s, 520); t.destroy(); }
    MR.Audio.sfx("liftoff"); fl = 0.5;
    const shake = shaker(s, c, 2);
    const smoke = s.time.addEvent({ delay: 45, loop: true, callback: () => {
      const side = Math.random() < 0.5 ? -1 : 1, p = s.add.circle(x0 + 48 * S + side * Math.random() * 20, padBottom - 14 * S, 6 + Math.random() * 6, Math.random() < 0.5 ? 0xf2f0ea : 0xc8c4bc);
      land.add(p); s.tweens.add({ targets: p, x: p.x + side * (60 + Math.random() * 120), y: p.y - Math.random() * 30, scale: 3 + Math.random() * 2, alpha: 0, duration: 1600 + Math.random() * 800, onComplete: () => p.destroy() });
    } });
    const bsh = big(s, c, W / 2 + 60, 40, "BSH", 3, 0xffd040);
    for (let i = 0; i < 7; i++) { await sleep(s, 110); bsh.setText("BSH" + "H".repeat(i + 1) + (i === 6 ? "!" : "")); if (face) face.x = 35 + (Math.random() * 4 - 2); }
    fl = 1; shake.st.amp = 3;
    await tw(s, { targets: rk, y: rk.y - 70, duration: 1400, ease: "Quad.easeIn" });
    // climb: the ground falls away, the sky goes black, the stars come out
    const k = { v: 0 };
    tw(s, { targets: bsh, alpha: 0, duration: 900 });
    tw(s, { targets: k, v: 1, duration: 2400, onUpdate: () => drawSky(k.v) });
    tw(s, { targets: st, alpha: 1, duration: 2400, ease: "Quad.easeIn" });
    await tw(s, { targets: land, y: H + 40, duration: 1800, ease: "Quad.easeIn" });
    shake.st.amp = 1;
    await tw(s, { targets: rk, y: -260 * S, duration: 1300, ease: "Quad.easeIn" });
    smoke.remove(); shake.stop(); cp.destroy();
    // trans-lunar coast: Earth shrinks behind, the Moon grows ahead
    drawSky(1); land.destroy(); flick.remove(); rk.destroy();
    const sp = s.add.container(0, 0); c.add(sp);
    const earth = s.add.container(W * 0.24, H * 0.68); sp.add(earth);
    const eg = s.add.graphics(); eg.fillStyle(0x2a6ac8).fillCircle(0, 0, 64);
    eg.fillStyle(0x4f9a44); [[-20, -18, 34, 22], [14, 10, 30, 36], [-30, 22, 20, 14], [26, -30, 18, 10]].forEach(([x, y, w, h]) => eg.fillEllipse(x, y, w, h));
    eg.fillStyle(0xffffff, 0.7); [[-6, -40, 40, 8], [20, 36, 34, 7], [-40, 4, 18, 6]].forEach(([x, y, w, h]) => eg.fillEllipse(x, y, w, h));
    eg.fillStyle(0x000000, 0.35).fillCircle(18, 12, 58); earth.add(eg);
    const moon = s.add.container(W * 0.82, H * 0.26).setScale(0.35); sp.add(moon);
    const mg = s.add.graphics(); mg.fillStyle(0xc8c8c0).fillCircle(0, 0, 40); mg.fillStyle(0xa0a098); [[-12, -10, 9], [14, 8, 12], [-4, 20, 6], [18, -18, 5]].forEach(([x, y, r]) => mg.fillCircle(x, y, r)); moon.add(mg);
    const ship = s.add.container(W * 0.3, H * 0.58).setAngle(62); sp.add(ship);
    const sf = s.add.graphics(); sf.fillStyle(0xffb040).fillTriangle(-4, 12, 4, 12, 0, 22); ship.add(sf);
    ship.add(s.add.image(0, 0, MR.Tex.ensure(s, "ui/rocket_fly")).setScale(0.32).setOrigin(0.5, 0.75));
    const cap2 = caption(s, c, "Three days later...");
    tw(s, { targets: earth, scale: 0.35, x: W * 0.1, y: H * 0.84, duration: 3200, ease: "Sine.easeInOut" });
    tw(s, { targets: moon, scale: 1.6, x: W * 0.72, y: H * 0.36, duration: 3200, ease: "Sine.easeIn" });
    await tw(s, { targets: ship, x: W * 0.66, y: H * 0.4, scale: 0.5, duration: 3000, ease: "Sine.easeInOut" });
    await sleep(s, 400);
    await tw(s, { targets: c, alpha: 0, duration: 600 }); c.destroy(); cap2.forEach((o) => o.destroy && o.destroy());
  }

  // ---- Otzi's village: the elder's fire tells the story of fungi ----
  // The pictures are MR.FungiFilm (56b): a glowing time-lapse painted at full screen resolution on a canvas laid over the game,
  // one scene per line. The story text is the normal text box, drawn by Phaser underneath and left uncovered.
  let filmFont = null;
  function loadFilmFont() {
    if (filmFont) return filmFont;
    filmFont = (async () => {
      try {
        const face = new FontFace("MRFilm", `url(${MR.FungiFilm.fontData})`);
        await Promise.race([face.load(), new Promise((_, no) => setTimeout(() => no(new Error("font timeout")), 1500))]);
        document.fonts.add(face); return '"MRFilm", sans-serif';
      } catch (e) { console.warn("fire story font:", e); return "sans-serif"; }
    })();
    return filmFont;
  }
  async function legend(lines) {
    if (typeof document === "undefined" || !MR.FungiFilm || !MR.game || !MR.game.canvas) return legendEmber(lines);
    const s = MR.ui, W = MR.W, H = MR.H, c = stage(s);
    MR.ui.fadeRect.setAlpha(1);
    c.add(s.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0));   // black behind everything (shows only at the text box's corners)
    const cv = document.createElement("canvas"), out = cv.getContext("2d");
    Object.assign(cv.style, { position: "fixed", zIndex: 5, pointerEvents: "none", imageRendering: "auto", opacity: 0, left: "0px", top: "0px" });
    let raf = 0, film = null, done = false, alpha = 0, fadeTo = 1, fadeFrom = 0, fadeT0 = 0, fadeMs = 700;
    let maxPx = 960, avg = 0, frames = 0, lastPx = 0;
    const now = () => performance.now() / 1000;
    const fit = (rect) => {   // canvas pixels: the screen size of the game, capped, and lowered if frames run slow
      const want = Math.max(480, Math.min(maxPx, Math.round(rect.width * (window.devicePixelRatio || 1))));
      if (want !== lastPx) { lastPx = want; film.resize(want); cv.width = film.width; cv.height = film.height; }
    };
    const frame = () => {
      if (done) return;
      raf = requestAnimationFrame(frame);
      const rect = MR.game.canvas.getBoundingClientRect();
      cv.style.left = rect.left + "px"; cv.style.top = rect.top + "px"; cv.style.width = rect.width + "px"; cv.style.height = rect.height + "px";
      fit(rect);
      const p = Math.min(1, (performance.now() - fadeT0) / fadeMs); alpha = fadeFrom + (fadeTo - fadeFrom) * p; cv.style.opacity = alpha;
      const t0 = performance.now();
      try { film.draw(out, now()); } catch (e) { console.error(e); done = true; cv.remove(); return; }   // a broken frame: keep the story going without pictures
      const box = MR.ui.box, k = film.k;
      if (box && box.c.visible) out.clearRect(Math.floor(box.x * k), Math.floor(box.y * k), Math.ceil(box.w * k) + 1, Math.ceil(box.h * k) + 1);   // let the text box show through
      const ms = performance.now() - t0; avg = frames ? avg * 0.9 + ms * 0.1 : ms;
      if (++frames > 20 && avg > 22 && lastPx > 480) { maxPx = Math.max(480, Math.round(lastPx * 0.8)); frames = 0; }
    };
    const fade = (to, ms) => { fadeFrom = alpha; fadeTo = to; fadeT0 = performance.now(); fadeMs = ms; return sleep(s, ms); };
    let hit = null, line = -1;
    try {
      const font = await loadFilmFont();
      film = MR.FungiFilm.create({ makeCanvas: (w, h) => { const e = document.createElement("canvas"); e.width = w; e.height = h; return e; }, H, pxW: 480, font });
      film.warm();
    } catch (e) { console.error(e); c.destroy(); return legendEmber(lines); }
    try {
      document.body.appendChild(cv);
      film.show(0, now()); fadeT0 = performance.now(); raf = requestAnimationFrame(frame);
      MR.Audio.sfx("crackle");
      await fade(1, 700);
      for (let i = 0; i < lines.length; i++) {
        line = i; film.show(Math.min(i, film.panels - 1), now());
        if (i === 4) hit = s.time.delayedCall(1500, () => { if (line === 4) MR.Audio.sfx("superhit"); });   // the asteroid lands
        await MR.say(lines[i], { top: true, face: null });
      }
      await fade(0, 700);
    } finally {
      done = true; cancelAnimationFrame(raf); if (hit) hit.remove(); cv.remove(); c.destroy();
    }
  }

  // The older version (ember line drawings in Phaser), kept as a fallback if the film can't run.
  async function legendEmber(lines) {
    const s = MR.ui, W = MR.W, H = MR.H, c = stage(s), cx = W / 2, top = 8, bot = H - 64, cy = (top + bot) / 2 - 6;
    MR.ui.fadeRect.setAlpha(1); c.setAlpha(0);
    const bg = s.add.graphics(); c.add(bg);
    for (let i = 0; i < 20; i++) bg.fillStyle(mix(0x05030a, 0x2a1406, i / 19)).fillRect(0, Math.floor(i * H / 20), W, Math.ceil(H / 20) + 1);
    stars(s, c, 50, W, H * 0.5).setAlpha(0.6);
    // the smoke-screen the pictures appear in: a soft warm oval
    const smoke = s.add.graphics(); c.add(smoke);
    for (let i = 8; i >= 1; i--) smoke.fillStyle(0xff9a40, 0.035).fillEllipse(cx, cy, 300 * i / 8 + 40, (bot - top) * i / 8 + 20);
    const pic = s.add.container(0, 0); c.add(pic);
    // fire + elder, always at the bottom
    const fireG = s.add.graphics(); c.add(fireG); const fx = cx, fy = H - 60;
    const fireEv = s.time.addEvent({ delay: 70, loop: true, callback: () => {
      fireG.clear(); fireG.fillStyle(0x3a2010).fillRect(fx - 22, fy - 3, 44, 5); fireG.fillStyle(0x5a3018).fillRect(fx - 16, fy - 7, 32, 4);
      for (const [col, wd, ht] of [[0xff5a10, 18, 30], [0xff9a20, 12, 22], [0xffe080, 6, 13]]) for (let k = -1; k <= 1; k++) {
        const h = ht * (0.75 + Math.random() * 0.4) * (k ? 0.7 : 1); fireG.fillStyle(col, 0.95).fillTriangle(fx + k * wd * 0.6 - wd / 2, fy - 4, fx + k * wd * 0.6 + wd / 2, fy - 4, fx + k * wd * 0.5 + (Math.random() * 4 - 2), fy - 4 - h);
      }
      if (Math.random() < 0.5) { const sp = s.add.rectangle(fx + Math.random() * 16 - 8, fy - 20, 2, 2, 0xffc060); c.add(sp); s.tweens.add({ targets: sp, y: sp.y - 40 - Math.random() * 40, x: sp.x + Math.random() * 20 - 10, alpha: 0, duration: 900, onComplete: () => sp.destroy() }); }
    } });
    const fig = s.add.graphics(); c.add(fig);
    const person = (x, y, sc, hood) => { fig.fillStyle(0x0a0604).fillEllipse(x, y - 16 * sc, 18 * sc, 30 * sc).fillCircle(x, y - 34 * sc, 7 * sc); if (hood) fig.fillTriangle(x - 8 * sc, y - 32 * sc, x + 8 * sc, y - 32 * sc, x, y - 44 * sc); };
    person(fx - 70, fy + 6, 1.1, true); person(fx + 64, fy + 6, 0.9); person(fx + 90, fy + 8, 0.7); person(fx - 100, fy + 8, 0.75);
    MR.Audio.sfx("crackle");
    await tw(s, { targets: c, alpha: 1, duration: 700 });
    // picture helpers: everything drawn in glowing ember colours, like shapes in the smoke
    const EMB = 0xffb060, HOT = 0xffe0a0, DIM = 0xc06020;
    const clear = () => { s.tweens.killTweensOf(pic.list); pic.removeAll(true); };
    const g = () => { const q = s.add.graphics(); pic.add(q); return q; };
    const label = (x, y, str) => { const t = MR.UI.text(s, x, y, str, { align: "center", color: HOT }); pic.add(t); return t; };
    const grow = (o, ms, delay = 0, from = 0) => { o.setScale(from); return s.tweens.add({ targets: o, scale: 1, duration: ms, delay, ease: "Back.easeOut" }); };
    const panels = [
      () => {   // the elder begins
        const q = g(); q.lineStyle(2, EMB, 0.8); for (let i = 0; i < 5; i++) q.strokeCircle(cx, cy, 14 + i * 12);
        s.tweens.add({ targets: q, alpha: 0.3, yoyo: true, repeat: -1, duration: 900 });
      },
      () => {   // fungi meet the roots of the first land plants
        const gy = cy + 10, q = g(); q.lineStyle(2, DIM).lineBetween(cx - 140, gy, cx + 140, gy);
        for (let i = 0; i < 6; i++) {   // little leafless branching stems, like the earliest land plants
          const x = cx - 110 + i * 44, st = s.add.graphics({ x, y: gy }); pic.add(st); const h = 28 + (i % 3) * 8;
          st.lineStyle(2, EMB).lineBetween(0, 0, 0, -h).lineBetween(0, -h * 0.6, -8, -h - 6).lineBetween(0, -h * 0.6, 8, -h - 4).lineBetween(-8, -h - 6, -12, -h - 14).lineBetween(8, -h - 4, 13, -h - 11);
          st.lineStyle(1, DIM).lineBetween(0, 0, -6, 12).lineBetween(0, 0, 5, 14).lineBetween(0, 0, 0, 16);
          st.scaleY = 0; s.tweens.add({ targets: st, scaleY: 1, duration: 800, delay: i * 150, ease: "Quad.easeOut" });
        }
        const hy = g(); let n = 0; const tips = Array.from({ length: 10 }, (_, i) => [cx - 130 + i * 29, gy + 30 + (i % 3) * 8]);
        const ev = s.time.addEvent({ delay: 60, repeat: 90, callback: () => {   // white threads creep through the soil and wrap the roots
          if (!pic.list.includes(hy)) return ev.remove(); n++;
          for (const t of tips) { const nx = t[0] + (Math.random() * 10 - 5), ny = Math.max(gy + 4, Math.min(cy + 70, t[1] + (Math.random() * 10 - 6))); hy.lineStyle(1, HOT, 0.85).lineBetween(t[0], t[1], nx, ny); t[0] = nx; t[1] = ny; }
        } });
        label(cx, cy + 74 - 4, "400+ MILLION YEARS AGO");
      },
      () => {   // Rhynie chert: fossils in stone
        const q = g(); for (let i = 0; i < 6; i++) q.fillStyle(i % 2 ? 0x8a4a20 : 0x6a3418, 0.9).fillRect(cx - 140, cy - 54 + i * 18, 280, 18);
        const lens = s.add.container(cx, cy); pic.add(lens); const lg = s.add.graphics(); lens.add(lg);
        lg.fillStyle(0x2a1006).fillCircle(0, 0, 40).lineStyle(3, HOT).strokeCircle(0, 0, 40);
        lg.lineStyle(2, EMB).strokeCircle(0, 0, 24).strokeCircle(0, 0, 10);   // a fossil stem in cross-section
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 16; lg.fillStyle(HOT).fillCircle(Math.cos(a) * r, Math.sin(a) * r, 2.5); lg.lineStyle(1, HOT).lineBetween(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.4) * (r + 4), Math.sin(a + 0.4) * (r + 4)); }
        grow(lens, 700); label(cx, cy + 56, "RHYNIE CHERT, SCOTLAND - 407 MILLION YEARS");
      },
      () => {   // Prototaxites towers
        const gy = cy + 52, q = g(); q.lineStyle(2, DIM).lineBetween(cx - 150, gy, cx + 150, gy);
        for (let i = 0; i < 14; i++) q.lineStyle(1, DIM).lineBetween(cx - 140 + i * 21, gy, cx - 138 + i * 21, gy - 6);
        [[-70, 92, 12], [10, 110, 14], [80, 74, 10]].forEach(([dx, h, r], i) => {
          const t = s.add.graphics({ x: cx + dx, y: gy }); pic.add(t); t.fillStyle(EMB).fillRect(-r / 2, -h, r, h).fillCircle(0, -h, r / 2 + 1);
          t.lineStyle(1, 0x8a4010); for (let k = 12; k < h; k += 12) t.lineBetween(-r / 2, -k, r / 2, -k + 2);
          t.scaleY = 0; s.tweens.add({ targets: t, scaleY: 1, duration: 1400, delay: i * 250, ease: "Quad.easeOut" });
        });
        const sb = g(); sb.lineStyle(2, HOT).lineBetween(cx + 130, gy, cx + 130, gy - 110).lineBetween(cx + 125, gy, cx + 135, gy).lineBetween(cx + 125, gy - 110, cx + 135, gy - 110);
        label(cx + 130, gy - 124, "8 m");
      },
      () => {   // the asteroid and the fungal spike
        const gy = cy + 50, q = g(); q.lineStyle(2, DIM).lineBetween(cx - 150, gy, cx + 150, gy);
        const rock = s.add.graphics({ x: cx + 150, y: cy - 70 }); pic.add(rock); rock.fillStyle(HOT).fillCircle(0, 0, 6); rock.lineStyle(4, EMB, 0.6).lineBetween(0, 0, 30, -18);
        s.tweens.add({ targets: rock, x: cx - 40, y: gy, duration: 900, ease: "Quad.easeIn", onComplete: () => {
          rock.destroy(); MR.Audio.sfx("superhit");
          const fl = s.add.circle(cx - 40, gy, 10, 0xfff0d0); pic.add(fl); s.tweens.add({ targets: fl, scale: 30, alpha: 0, duration: 900 });
          const dead = g(); for (let i = 0; i < 7; i++) { const x = cx - 130 + i * 42; dead.lineStyle(2, DIM).lineBetween(x, gy, x, gy - 34).lineBetween(x, gy - 22, x - 9, gy - 32).lineBetween(x, gy - 16, x + 8, gy - 26); }
          for (let i = 0; i < 16; i++) {   // mushrooms boom on the dead wood
            const m = s.add.graphics({ x: cx - 140 + i * 18 + Math.random() * 8, y: gy }); pic.add(m);
            m.fillStyle(EMB).fillRect(-1, -7, 3, 7); m.fillStyle(HOT).fillEllipse(0, -8, 11, 6);
            grow(m, 400, 700 + i * 90);
          }
        } });
        label(cx, cy + 62, "66 MILLION YEARS AGO");
      },
      () => {   // people and fungi
        const items = [
          (q) => { q.fillStyle(EMB).fillEllipse(0, -18, 14, 34).fillCircle(0, -40, 8); q.lineStyle(2, HOT).beginPath().arc(10, -24, 22, -1.2, 1.2).strokePath(); q.fillStyle(0x8a4010).fillEllipse(-8, -14, 10, 8); },   // Otzi with bow and pouch
          (q) => { q.fillStyle(EMB).fillEllipse(0, -12, 42, 22); q.lineStyle(2, 0x8a4010); for (let k = -12; k <= 12; k += 8) q.lineBetween(k - 3, -18, k + 3, -8); },   // a loaf of bread
          (q) => { q.lineStyle(2, HOT).strokeEllipse(0, -14, 50, 24); q.fillStyle(DIM).fillEllipse(0, -14, 46, 20); q.fillStyle(0x2a1006).fillEllipse(6, -14, 20, 11); q.fillStyle(EMB).fillEllipse(6, -14, 9, 5); q.fillStyle(EMB).fillEllipse(-14, -16, 7, 4); },   // penicillin plate: mold with a clear zone
        ];
        const names = ["TINDER FUNGUS", "YEAST", "PENICILLIN"];
        items.forEach((d, i) => { const ct = s.add.container(cx - 110 + i * 110, cy + 30); pic.add(ct); const q = s.add.graphics(); d(q); ct.add(q); ct.add(MR.UI.text(s, 0, 8, names[i], { align: "center", color: HOT })); ct.setAlpha(0); s.tweens.add({ targets: ct, alpha: 1, y: ct.y - 10, duration: 600, delay: 300 + i * 600 }); });
      },
      () => {},   // the pictures fade
    ];
    for (let i = 0; i < lines.length; i++) {
      clear(); pic.setAlpha(0); (panels[Math.min(i, panels.length - 1)])(); s.tweens.add({ targets: pic, alpha: 1, duration: 500 });
      await MR.say(lines[i], { top: true });
      await tw(s, { targets: pic, alpha: 0, duration: 300 });
    }
    await tw(s, { targets: c, alpha: 0, duration: 700 }); fireEv.remove(); clear(); c.destroy();
  }

  return { rocket, legend, sleep, stage, big, caption, mix, stars, shaker };
})();
