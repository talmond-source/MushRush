// The fire story in Ötzi's village, as a glowing time-lapse "film" of fungi.
// Plain canvas 2D, no Phaser: it is drawn at high resolution on its own canvas (an overlay in the game; frames for the preview video).
// Coordinates are game units (480 wide); one transform scales everything to the real canvas size.
const FungiFilm = (() => {
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const easeOut = (v) => { v = clamp(v); return 1 - (1 - v) * (1 - v) * (1 - v); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, "0")).join(""); };
  // Fantastic-Fungi-ish palette: deep night with electric threads
  const C = { cyan: "#6ff6ff", blue: "#3f86ff", mag: "#ff47c0", vio: "#a066ff", gold: "#ffcf55", lime: "#b8ff62", coral: "#ff7a48", white: "#f4fbff", ember: "#ff8a2a" };

  function create(o) {
    const mk = o.makeCanvas, W = 480, H = o.H || 270, FONT = o.font || "sans-serif";
    const storyBot = H - 58, SH = 200, oy = Math.max(4, storyBot - 6 - SH);   // the stage: 480 x 200, above the text box
    let k = 1, scene, sc, layA, la, layB, lb, bl = [];
    function resize(pxW) {
      k = pxW / W; const pw = Math.round(W * k), ph = Math.round(H * k);
      scene = mk(pw, ph); sc = scene.getContext("2d"); layA = mk(pw, ph); la = layA.getContext("2d"); layB = mk(pw, ph); lb = layB.getContext("2d");
      bl = []; let w = pw, h = ph; for (let i = 0; i < 4; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); const cv = mk(w, h); bl.push(cv); }
    }
    resize(o.pxW || 1280);

    // ---- glow sprites (soft dots), cached by colour ----
    const sprites = {};
    function sprite(col) {
      if (sprites[col]) return sprites[col];
      const cv = mk(64, 64), g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, rgba(col, 0.9)); gr.addColorStop(0.45, rgba(col, 0.28)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprites[col] = cv);
    }
    function soft(col) {   // no white core: for smoke and light pools
      const key = "s" + col; if (sprites[key]) return sprites[key];
      const cv = mk(64, 64), g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(0.5, rgba(col, 0.35)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprites[key] = cv);
    }
    const dot = (c, x, y, r, col, a = 1) => { if (a <= 0.003 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(sprite(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
    const haze = (c, x, y, rx, ry, col, a = 1) => { if (a <= 0.003) return; c.globalAlpha = Math.min(1, a); c.drawImage(soft(col), x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; };
    const add = (c) => { c.globalCompositeOperation = "lighter"; };
    const norm = (c) => { c.globalCompositeOperation = "source-over"; };
    function label(c, x, y, str, a, size = 9, col = "#fff0d8") {
      if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = `${size}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "rgba(0,0,0,0.55)"; c.fillText(str, x + 0.6, y + 0.6); c.fillStyle = col; c.fillText(str, x, y); c.restore();
    }

    // ---- mycelium: hyphal tips that wander, branch and leave timed segments ----
    function grow(R, g) {
      const tips = g.starts.map(([x, y, a, t0 = 0]) => ({ x, y, a, t: t0, life: 0, p: -1, d: 0 })); const segs = [];
      const maxTips = g.maxTips || 160, speed = g.speed || 40, len = g.len || 2.2;
      while (tips.length && segs.length < g.n) {
        const i = (R() * tips.length) | 0, tp = tips[i];
        let a = tp.a + (R() - 0.5) * g.turn;
        if (g.pull) { const [px, py] = g.pull(tp.x, tp.y); if (px || py) { const ta = Math.atan2(py, px); let d = ta - a; d = Math.atan2(Math.sin(d), Math.cos(d)); a += d * g.pullK; } }
        const nx = tp.x + Math.cos(a) * len, ny = tp.y + Math.sin(a) * len;
        if (!g.ok(nx, ny) || tp.life > (g.life || 1e9)) { tips.splice(i, 1); continue; }
        const t = tp.t + (len / speed) * (0.7 + R() * 0.6);
        segs.push({ x1: tp.x, y1: tp.y, x2: nx, y2: ny, t, p: tp.p, d: tp.d + len, w: tp.life < 6 && tp.p < 0 ? 1 : 0 });
        const si = segs.length - 1; tp.x = nx; tp.y = ny; tp.a = a; tp.t = t; tp.life++; tp.p = si; tp.d += len;
        if (R() < g.branch && tips.length < maxTips) tips.push({ x: nx, y: ny, a: a + (R() < 0.5 ? -1 : 1) * (0.45 + R() * 0.7), t, life: 0, p: si, d: tp.d });
      }
      const order = segs.map((s, i) => i).sort((a, b) => segs[a].t - segs[b].t), remap = new Array(segs.length);
      order.forEach((oi, ni) => (remap[oi] = ni));
      const out = order.map((oi) => { const s = segs[oi]; return { ...s, p: s.p < 0 ? -1 : remap[s.p] }; });
      out.end = out.length ? out[out.length - 1].t : 0; return out;
    }
    function upto(segs, t) { let lo = 0, hi = segs.length; while (lo < hi) { const m = (lo + hi) >> 1; if (segs[m].t <= t) lo = m + 1; else hi = m; } return lo; }
    function chain(segs, i) { const pts = []; for (let j = i; j >= 0; j = segs[j].p) { pts.push([segs[j].x2, segs[j].y2]); if (segs[j].p < 0) pts.push([segs[j].x1, segs[j].y1]); } return pts.reverse(); }
    // draw the network as it stood at time t: old threads settle into `col`, fresh ones burn white, tips glow `tip`
    function net(c, segs, t, s = {}) {
      const n = upto(segs, t), col = s.col || C.cyan, tip = s.tip || C.mag, A = s.a ?? 1, wv = s.wave;
      if (!n || A <= 0) return;
      add(c); c.lineCap = "round";
      const pass = (from, to, filt, style, wd, a) => {
        c.beginPath(); let any = false;
        for (let i = from; i < to; i++) { const q = segs[i]; if (filt(q)) { c.moveTo(q.x1, q.y1); c.lineTo(q.x2, q.y2); any = true; } }
        if (any) { c.globalAlpha = a; c.strokeStyle = style; c.lineWidth = wd; c.stroke(); c.globalAlpha = 1; }
      };
      const fresh = (q) => t - q.t < 0.35, old = (q) => t - q.t >= 0.35;
      pass(0, n, old, col, (s.wd || 0.55) * 2.6, 0.10 * A);           // halo
      pass(0, n, old, col, s.wd || 0.55, 0.55 * A);
      pass(0, n, (q) => old(q) && q.w, s.trunk || col, (s.wd || 0.55) * 1.8, 0.7 * A);
      const f0 = upto(segs, t - 0.35); pass(f0, n, fresh, C.white, (s.wd || 0.55) * 1.1, 0.95 * A);
      if (wv) {   // a pulse of signals running through the network
        pass(0, n, (q) => { const v = wv(q, t); return v > 0.5; }, s.waveCol || C.gold, (s.wd || 0.55) * 1.6, 0.8 * A);
      }
      const tipFrom = upto(segs, t - 0.12);
      for (let i = tipFrom; i < n; i++) { const q = segs[i]; if (i % 2) continue; dot(c, q.x2, q.y2, s.tipR || 2.4, tip, 0.65 * A); }
      norm(c);
    }
    // a spark that travels along one hypha (root to tip, or back)
    function runner(c, pts, u, col, r = 2.2, a = 1) {
      if (u < 0 || u > 1 || pts.length < 2) return; const f = u * (pts.length - 1), i = Math.floor(f), w = f - i, A = pts[i], B = pts[Math.min(i + 1, pts.length - 1)];
      add(c); dot(c, lerp(A[0], B[0], w), lerp(A[1], B[1], w), r, col, a); norm(c);
    }

    // ---- mushrooms, drawn smooth and lit from within ----
    // g = growth 0..1 (time-lapse: pin, stem shoots up, cap opens from a cone to an umbrella)
    function shroom(c, x, y, s, g, st, tilt = 0) {
      if (g <= 0) return; const gs = easeOut(g / 0.55), go = ease((g - 0.25) / 0.75);
      const h = s * (0.12 + 0.88 * gs), r = s * (st.cap || 0.42) * (0.25 + 0.75 * go), dome = r * lerp(1.25, st.flat ?? 0.55, go), sw = s * (st.stem || 0.09);
      c.save(); c.translate(x, y); c.rotate(tilt);
      // stem
      const sg = c.createLinearGradient(-sw, 0, sw, 0); sg.addColorStop(0, rgba(st.stemC || "#d9cdb8", 0.75)); sg.addColorStop(0.5, rgba(st.stemHi || "#fff8ec", 0.95)); sg.addColorStop(1, rgba(st.stemC || "#d9cdb8", 0.7));
      c.fillStyle = sg; c.beginPath(); c.moveTo(-sw * 1.25, 0); c.quadraticCurveTo(-sw * 0.8, -h * 0.5, -sw * 0.75, -h); c.lineTo(sw * 0.75, -h); c.quadraticCurveTo(sw * 0.8, -h * 0.5, sw * 1.25, 0); c.closePath(); c.fill();
      // gills (glowing underside)
      add(c); c.strokeStyle = rgba(st.gill || st.glow, 0.85); c.lineWidth = 0.35;
      c.beginPath(); const gy = -h; for (let i = -6; i <= 6; i++) { const ex = (i / 6) * r * 0.98; c.moveTo(ex * 0.15, gy + 0.3); c.lineTo(ex, gy + dome * 0.05 + 0.6); } c.stroke(); norm(c);
      // cap
      const cg = c.createRadialGradient(-r * 0.25, gy - dome * 0.85, 0, 0, gy - dome * 0.3, r * 1.2);
      cg.addColorStop(0, st.hi || mixHex(st.capC, "#ffffff", 0.45)); cg.addColorStop(0.35, st.capC); cg.addColorStop(1, st.edge || st.capC);
      c.fillStyle = cg; c.beginPath(); c.moveTo(-r, gy + 0.8); c.bezierCurveTo(-r * 0.95, gy - dome * 0.75, -r * 0.45, gy - dome * 1.05, 0, gy - dome); c.bezierCurveTo(r * 0.45, gy - dome * 1.05, r * 0.95, gy - dome * 0.75, r, gy + 0.8);
      c.quadraticCurveTo(0, gy + dome * 0.18, -r, gy + 0.8); c.closePath(); c.fill();
      if (st.spots) { c.fillStyle = "rgba(255,250,235,0.9)"; for (const [u, v, rr] of st.spots) { c.beginPath(); c.ellipse(u * r, gy - v * dome, rr * r, rr * r * 0.7, 0, 0, TAU); c.fill(); } }
      // inner light: rim + glow
      add(c); c.strokeStyle = rgba(st.glow, 0.9); c.lineWidth = 0.5; c.beginPath(); c.moveTo(-r, gy + 0.8); c.quadraticCurveTo(0, gy + dome * 0.18, r, gy + 0.8); c.stroke();
      haze(c, 0, gy - dome * 0.3, r * 1.5, dome * 1.3 + 2, st.glow, 0.22 * go + 0.06);
      norm(c); c.restore();
    }
    function bracket(c, x, y, w, g, st, side = 1) {   // shelf fungus on a trunk, concentric growth bands
      if (g <= 0) return; const e = easeOut(g), ww = w * e, hh = w * 0.42 * e;
      c.save(); c.translate(x, y); c.scale(side, 1);
      for (let i = 4; i >= 0; i--) { const f = 0.45 + i * 0.14; c.fillStyle = i % 2 ? st.a : st.b; c.beginPath(); c.ellipse(0, 0, ww * f, hh * f, 0, -PI / 2, PI / 2); c.closePath(); c.fill(); }
      add(c); c.strokeStyle = rgba(st.glow, 0.9); c.lineWidth = 0.5; c.beginPath(); c.ellipse(0, 0, ww, hh, 0, -PI / 2, PI / 2); c.stroke(); haze(c, ww * 0.5, 0, ww, hh * 1.4, st.glow, 0.25 * e); norm(c);
      c.restore();
    }
    function sky(c, top, mid, bot, y0 = 0, y1 = SH) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(-20, y0, W + 40, y1 - y0); }
    function drift(c, t, n, seed, col, opt = {}) {   // floating spores / bokeh
      const R = rng(seed); add(c);
      for (let i = 0; i < n; i++) {
        const x0 = R() * W, y0 = R() * SH, sp = 3 + R() * 6, ph = R() * TAU, r = (opt.r || 1.4) * (0.5 + R());
        const x = (x0 + Math.sin(t * 0.4 + ph) * 8 + t * (opt.vx || 2)) % (W + 20) - 10, y = ((y0 - t * sp * (opt.up ?? 1)) % SH + SH) % SH;
        dot(c, x, y, r, R() < 0.5 ? col : (opt.col2 || col), (opt.a || 0.5) * (0.5 + 0.5 * Math.sin(t * 2 + ph)));
      }
      norm(c);
    }

    // ================= the seven pictures =================
    const P = [];
    // 0 — the elder begins: a spore lands in the smoke and grows into a glowing colony
    P.push(() => {
      const R = rng(11), cx = 240, cy = 92;
      const segs = grow(R, { starts: Array.from({ length: 7 }, (_, i) => [cx, cy, (i / 7) * TAU, 1.6]), n: 2600, len: 2.0, turn: 0.75, branch: 0.075, maxTips: 240, speed: 34,
        ok: (x, y) => ((x - cx) / 96) ** 2 + ((y - cy) / 78) ** 2 < 1 });
      const ring = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU + 0.2; return [cx + Math.cos(a) * 92, cy + Math.sin(a) * 75, 5.5 + R() * 1.5, R()]; });
      return (c, t) => {
        haze(c, cx, cy, 170, 110, "#2a0e55", 0.9); haze(c, cx - 60, cy - 20, 120, 80, "#0c2f5a", 0.7); haze(c, cx + 80, cy + 10, 110, 70, "#46113f", 0.6);
        drift(c, t, 60, 5, C.vio, { col2: C.cyan, a: 0.35, r: 1 });
        // the spore drifting down
        const fall = clamp(t / 1.5); if (t < 1.9) { add(c); dot(c, cx + Math.sin(t * 3) * 10 * (1 - fall), lerp(-10, cy, easeOut(fall)), 3.5, C.gold, 1); norm(c); }
        if (t > 1.45 && t < 2.3) { add(c); dot(c, cx, cy, 30 * easeOut((t - 1.45) / 0.8), C.gold, 0.6 * (1 - (t - 1.45) / 0.85)); norm(c); }
        const wave = (q, tt) => { const d = Math.hypot(q.x2 - cx, q.y2 - cy), front = ((tt - 3) * 38) % 140; return tt > 3 && Math.abs(d - front) < 4 ? 1 : 0; };
        net(c, segs, t, { col: C.cyan, tip: C.mag, wave, waveCol: C.gold, trunk: C.white });
        ring.forEach(([x, y, s, d], i) => shroom(c, x, y, s, clamp((t - 4.2 - i * 0.07 - d * 0.3) / 1.4), { capC: i % 2 ? "#ff6cc8" : "#7ff0ff", edge: i % 2 ? "#a3127a" : "#1f6fb0", glow: i % 2 ? C.mag : C.cyan, cap: 0.5, flat: 0.45 }));
      };
    });
    // 1 — 400+ million years ago: fungi meet the first land plants
    P.push(() => {
      const R = rng(21), gy = 96, bases = [70, 128, 186, 252, 318, 384, 432];
      const plants = bases.map((x, i) => { const parts = []; const br = (x0, y0, a, l, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; parts.push([x0, y0, x1, y1, d]); if (d < 3) { const sp = 0.32 + R() * 0.2; br(x1, y1, a - sp, l * 0.72, d + 1); br(x1, y1, a + sp, l * 0.72, d + 1); } else parts.push(["spor", x1, y1]); }; br(x, gy, -PI / 2 + (R() - 0.5) * 0.15, 16 + R() * 10, 0); return { x, parts, t0: 0.3 + i * 0.22 }; });
      const spores = [[60, 175], [150, 182], [230, 168], [300, 184], [400, 176], [460, 160], [20, 150]];
      const segs = grow(R, { starts: spores.flatMap(([x, y]) => [[x, y, -PI / 2 - 0.4, 1.2], [x, y, -PI / 2 + 0.4, 1.3], [x, y, 0.3, 1.4]]), n: 3200, len: 2.0, turn: 0.9, branch: 0.06, maxTips: 300, speed: 30,
        ok: (x, y) => y > gy + 5 && y < SH - 2 && x > -5 && x < W + 5, pull: (x, y) => { const b = bases.reduce((m, v) => (Math.abs(v - x) < Math.abs(m - x) ? v : m)); return [b - x, gy + 8 - y]; }, pullK: 0.06 });
      // where hyphae reach each plant's underground stem: the partnership (arbuscules) lights up there
      const meets = bases.map((bx) => { let best = -1; segs.forEach((q, i) => { if (q.y2 < gy + 14 && Math.abs(q.x2 - bx) < 12 && (best < 0 || q.t < segs[best].t)) best = i; }); return best; }).filter((i) => i >= 0);
      const meetPaths = meets.map((i) => ({ pts: chain(segs, i), t: segs[i].t, x: segs[i].x2, y: segs[i].y2 }));
      const grains = Array.from({ length: 260 }, () => [R() * W, gy + 6 + R() * (SH - gy), R()]);
      return (c, t) => {
        sky(c, "#081436", "#3a1d5a", "#d6658a", 0, gy);   // dawn over a bare, wet world
        haze(c, 300, gy - 4, 200, 24, "#ffb37a", 0.45); add(c); dot(c, 330, gy - 18, 9, "#ffd9a0", 0.9); norm(c);
        c.fillStyle = "#1a2c3e"; c.fillRect(380, gy - 4, 110, 6); add(c); for (let i = 0; i < 14; i++) { const x = 384 + ((i * 37 + t * 6) % 96); c.strokeStyle = rgba("#ffd2a8", 0.35); c.lineWidth = 0.4; c.beginPath(); c.moveTo(x, gy - 1 + (i % 3)); c.lineTo(x + 6, gy - 1 + (i % 3)); c.stroke(); } norm(c);
        // soil
        const sg = c.createLinearGradient(0, gy, 0, SH); sg.addColorStop(0, "#2c1630"); sg.addColorStop(1, "#090512"); c.fillStyle = sg; c.fillRect(-20, gy, W + 40, SH - gy);
        for (const [x, y, v] of grains) { c.fillStyle = v < 0.2 ? "rgba(120,90,150,0.5)" : "rgba(70,40,80,0.55)"; c.beginPath(); c.ellipse(x, y, 1 + v * 2.5, 0.8 + v * 1.6, v * 3, 0, TAU); c.fill(); }
        c.strokeStyle = "#5a3a2a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, gy + 2); for (let x = 0; x <= W + 10; x += 12) c.lineTo(x, gy + Math.sin(x * 0.05) * 1.2); c.stroke();
        // rhizomes: the plants' creeping underground stems, with hair-like rhizoids
        add(c); c.strokeStyle = rgba("#7be07a", 0.55); c.lineWidth = 1.4; c.beginPath(); c.moveTo(40, gy + 8); bases.forEach((b) => c.lineTo(b, gy + 7 + Math.sin(b) * 1.5)); c.lineTo(470, gy + 8); c.stroke();
        c.strokeStyle = rgba("#bfffa0", 0.25); c.lineWidth = 0.3; c.beginPath(); for (let x = 44; x < 466; x += 3.3) { c.moveTo(x, gy + 8); c.lineTo(x + Math.sin(x) * 1.5, gy + 12 + (x * 7 % 4)); } c.stroke(); norm(c);
        // early land plants: leafless forked stems tipped with spore cases (like Cooksonia)
        for (const p of plants) {
          const g = clamp((t - p.t0) / 2.2);
          add(c); c.lineCap = "round";
          for (const q of p.parts) {
            if (q[0] === "spor") { const gg = clamp((g - 0.8) / 0.2); if (gg > 0) { c.fillStyle = rgba("#ffb030", 0.9); c.beginPath(); c.ellipse(q[1], q[2] - 1, 1.6 * gg, 1.2 * gg, 0, 0, TAU); c.fill(); dot(c, q[1], q[2] - 1, 3 * gg, C.gold, 0.28); } continue; }
            const [x0, y0, x1, y1, d] = q, lg = clamp(g * 4 - d); if (lg <= 0) continue;
            c.strokeStyle = rgba(d ? "#7ce86a" : "#3fb45a", 0.8); c.lineWidth = 1.3 - d * 0.25; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, lg), lerp(y0, y1, lg)); c.stroke();
          }
          norm(c);
        }
        net(c, segs, t, { col: C.cyan, tip: C.white, wd: 0.5 });
        // partnerships: tree-like arbuscules light up; minerals (gold) climb to the plant, sugars (green) come down
        meetPaths.forEach((m, i) => {
          const e = clamp((t - m.t) / 0.8); if (e <= 0) return; add(c); dot(c, m.x, m.y - 2, 7 * easeOut(e), C.mag, 0.8);
          c.strokeStyle = rgba("#ffd0f4", 0.9); c.lineWidth = 0.35; c.beginPath(); for (let b = 0; b < 7; b++) { const a = -PI / 2 + (b - 3) * 0.35; c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(a) * 4 * e, m.y - 1 + Math.sin(a) * 4 * e); } c.stroke(); norm(c);
          for (let j = 0; j < 3; j++) { const u = ((t - m.t - 0.6) * 0.35 + j / 3) % 1; if (t - m.t > 0.6) { runner(c, m.pts, u, C.gold, 2.0, 0.9); runner(c, m.pts, 1 - ((u + 0.5) % 1), C.lime, 1.6, 0.7); } }
        });
        label(c, 240, 12, "400+ MILLION YEARS AGO", clamp(t - 0.6));
      };
    });
    // 2 — the Rhynie chert: fossil plants in stone, and the fungi still inside their cells
    P.push(() => {
      const R = rng(31), cx = 240, cy = 96;
      const bands = Array.from({ length: 9 }, (_, i) => ({ y: -10 + i * 26, c: ["#2c1d2a", "#5a3a2e", "#8a5a34", "#3a2a3e", "#6a4a3a", "#2a2030", "#7a5030", "#40304a", "#5c3c30"][i], ph: R() * TAU }));
      const fossils = Array.from({ length: 10 }, () => [R() * W, 10 + R() * 180, 4 + R() * 7]);
      const grains = Array.from({ length: 70 }, () => [(R() - 0.5) * 170, (R() - 0.5) * 170, 6 + R() * 14, R()]);
      const cells = []; for (let ring = 0; ring < 7; ring++) { const rr = 19 + ring * 5.6, n = Math.round((TAU * rr) / 6.2); for (let i = 0; i < n; i++) cells.push([rr, (i / n) * TAU + ring * 0.21, 2.6 + ring * 0.12, ring]); }
      const arb = cells.filter((q) => q[3] >= 2 && q[3] <= 5 && R() < 0.42).map((q) => ({ q, t: 1.6 + R() * 3.2, br: Array.from({ length: 9 }, () => [R() * TAU, 0.4 + R() * 0.6]) }));
      const ves = Array.from({ length: 5 }, () => [24 + R() * 30, R() * TAU, 2.2 + R()]);
      const hue = ["#ff4fd0", "#5ff2ff", "#ffd45a", "#7a6bff", "#62ffa8", "#ff8a4a"];
      return (c, t) => {
        // the polished stone: banded chert
        for (const b of bands) { c.fillStyle = b.c; c.beginPath(); c.moveTo(-20, b.y); for (let x = -20; x <= W + 20; x += 10) c.lineTo(x, b.y + Math.sin(x * 0.02 + b.ph) * 7); c.lineTo(W + 20, b.y + 40); c.lineTo(-20, b.y + 40); c.closePath(); c.fill(); }
        c.strokeStyle = "rgba(230,190,150,0.18)"; c.lineWidth = 0.6; for (const [x, y, r] of fossils) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.35, 0, TAU); c.stroke(); }
        add(c); haze(c, 120 + Math.sin(t * 0.5) * 60, 40, 140, 30, "#ffe0b0", 0.12); norm(c);
        // the microscope view opens
        const e = easeOut((t - 0.4) / 1.1), LR = 82 * e; if (LR <= 1) return;
        c.save(); c.beginPath(); c.arc(cx, cy, LR, 0, TAU); c.clip();
        c.fillStyle = "#07040c"; c.fillRect(cx - LR, cy - LR, LR * 2, LR * 2);
        const z = lerp(0.75, 1.05, ease(t / 9)); c.translate(cx, cy); c.scale(z, z); c.rotate(t * 0.02);
        // crossed polarised light: quartz grains glow in interference colours
        add(c); for (const [x, y, r, v] of grains) haze(c, x, y, r * 1.3, r, hue[(v * 6) | 0], 0.16 + 0.08 * Math.sin(t + v * 9)); norm(c);
        // a 407-million-year-old plant stem in cross-section
        c.fillStyle = "rgba(60,30,20,0.75)"; c.beginPath(); c.arc(0, 0, 61, 0, TAU); c.fill();
        c.strokeStyle = "rgba(255,200,140,0.9)"; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 61, 0, TAU); c.stroke();
        for (const [rr, a, s] of cells) { const x = Math.cos(a) * rr, y = Math.sin(a) * rr; c.fillStyle = "rgba(150,80,40,0.35)"; c.strokeStyle = "rgba(255,190,130,0.5)"; c.lineWidth = 0.45; c.beginPath(); c.ellipse(x, y, s, s * 0.8, a, 0, TAU); c.fill(); c.stroke(); }
        c.fillStyle = "rgba(120,50,30,0.8)"; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,220,160,0.7)"; c.lineWidth = 0.4; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; c.beginPath(); c.arc(Math.cos(a) * 7, Math.sin(a) * 7, 1.8, 0, TAU); c.stroke(); }
        // the fungus inside: hyphae between cells, tree-like arbuscules inside them, round storage vesicles
        add(c); const hy = clamp((t - 1.0) / 1.5); c.strokeStyle = rgba(C.cyan, 0.8 * hy); c.lineWidth = 0.5;
        for (let r0 = 0; r0 < 2; r0++) { const rr = 33 + r0 * 11; c.beginPath(); for (let a = 0; a <= TAU * hy; a += 0.05) { const x = Math.cos(a) * (rr + Math.sin(a * 9 + r0) * 2), y = Math.sin(a) * (rr + Math.sin(a * 9 + r0) * 2); a === 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
        for (const A of arb) {
          const g = clamp((t - A.t) / 0.9); if (g <= 0) continue; const [rr, a, s] = A.q, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
          c.strokeStyle = rgba("#ffb8f2", 0.95); c.lineWidth = 0.32; c.beginPath();
          for (const [ba, bl] of A.br) { const ex = x + Math.cos(ba) * s * bl * g, ey = y + Math.sin(ba) * s * bl * g; c.moveTo(x, y); c.lineTo(ex, ey); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(ba + 0.7) * s * 0.3 * g, ey + Math.sin(ba + 0.7) * s * 0.3 * g); }
          c.stroke(); dot(c, x, y, s * 1.6 * g, C.mag, 0.55 + 0.2 * Math.sin(t * 3 + a));
        }
        for (const [rr, a, s] of ves) { const g = clamp((t - 3.2) / 1); if (g > 0) { const x = Math.cos(a) * rr, y = Math.sin(a) * rr; c.strokeStyle = rgba(C.gold, 0.9); c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, s * g, 0, TAU); c.stroke(); dot(c, x, y, s * 2 * g, C.gold, 0.5); } }
        norm(c); c.restore();
        // lens rim
        add(c); c.strokeStyle = rgba("#ffe6b8", 0.9); c.lineWidth = 1.8; c.beginPath(); c.arc(cx, cy, LR, 0, TAU); c.stroke(); haze(c, cx - LR * 0.5, cy - LR * 0.55, LR * 0.6, LR * 0.3, "#ffffff", 0.08); norm(c);
        label(c, 240, 12, "RHYNIE CHERT, SCOTLAND  -  407 MILLION YEARS", clamp(t - 0.8));
        label(c, cx + 112, cy + 52, "fungus inside", clamp(t - 2.5), 7, "#ffc8f0"); add(c); c.strokeStyle = rgba("#ffc8f0", 0.6 * clamp(t - 2.5)); c.lineWidth = 0.5; c.beginPath(); c.moveTo(cx + 86, cy + 48); c.lineTo(cx + 40, cy + 22); c.stroke(); norm(c);
        label(c, cx - 116, cy + 52, "plant cells", clamp(t - 2), 7, "#ffd9b0"); add(c); c.strokeStyle = rgba("#ffd9b0", 0.6 * clamp(t - 2)); c.lineWidth = 0.5; c.beginPath(); c.moveTo(cx - 92, cy + 48); c.lineTo(cx - 44, cy + 16); c.stroke(); norm(c);
      };
    });
    // 3 — Prototaxites: trunks up to 8 m tall, long before trees
    P.push(() => {
      const R = rng(41), gy = 172, unit = 140 / 8;   // 8 m = 140 units
      const trunks = [[150, 8, 13, 0.2], [252, 7.2 * 0 + 8, 16, 0.5], [338, 5.6, 11, 0.8], [96, 3.4, 8, 1.0], [410, 4.2, 9, 1.1]].map(([x, m, w, d]) => ({ x, h: m * unit, w, d, rings: Array.from({ length: 14 }, () => R()) }));
      const low = Array.from({ length: 60 }, () => [R() * W, 4 + R() * 8, R()]);
      const tubes = Array.from({ length: 22 }, () => [R() * 2 - 1, 0.3 + R() * 1.3, R() * TAU, R() < 0.25]);
      return (c, t) => {
        sky(c, "#060a26", "#2a1a52", "#b25a6a", -10, gy);
        add(c); dot(c, 400, 40, 11, "#e8f0ff", 0.9); haze(c, 400, 40, 60, 60, "#7a8cff", 0.25); norm(c);
        drift(c, t, 40, 9, "#cfd8ff", { a: 0.35, r: 0.8, up: 0.2 });
        c.fillStyle = "#1a1030"; c.beginPath(); c.moveTo(-20, gy); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, gy - 3 - Math.sin(x * 0.03) * 3); c.lineTo(W + 20, SH); c.lineTo(-20, SH); c.fill();
        add(c); c.strokeStyle = rgba("#8fe07a", 0.6); c.lineWidth = 0.6; for (const [x, h, v] of low) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + v * 2, gy - h); c.lineTo(x + v * 2 - 2, gy - h - 3); c.moveTo(x + v * 2, gy - h); c.lineTo(x + v * 2 + 2, gy - h - 3); c.stroke(); } norm(c);
        for (const tr of trunks) {
          const g = easeOut((t - 0.3 - tr.d * 0.6) / 2.6); if (g <= 0) continue; const h = tr.h * g, x = tr.x, w = tr.w;
          const tg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); tg.addColorStop(0, "#1a1022"); tg.addColorStop(0.35, "#7a5a4a"); tg.addColorStop(0.6, "#c4a070"); tg.addColorStop(1, "#2a1a26");
          c.fillStyle = tg; c.beginPath(); c.moveTo(x - w / 2, gy); c.lineTo(x - w * 0.42, gy - h + w * 0.4); c.quadraticCurveTo(x, gy - h - w * 0.35, x + w * 0.42, gy - h + w * 0.4); c.lineTo(x + w / 2, gy); c.closePath(); c.fill();
          c.strokeStyle = "rgba(30,15,20,0.45)"; c.lineWidth = 0.5; tr.rings.forEach((v, i) => { const y = gy - (i + 0.5) * (h / 14); c.beginPath(); c.moveTo(x - w * 0.46, y); c.quadraticCurveTo(x, y + 1.5 + v, x + w * 0.46, y); c.stroke(); });
          add(c); c.strokeStyle = rgba("#b8c4ff", 0.5); c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + w * 0.44, gy - 2); c.lineTo(x + w * 0.38, gy - h + w * 0.5); c.stroke(); norm(c);
        }
        // a window into the big trunk: a tangle of fine and wide tubes, the fungus-like anatomy
        const T = trunks[1], cw = clamp((t - 3.4) / 1); if (cw > 0) {
          const wx = T.x, wy = gy - T.h * 0.55, ww = T.w * 0.75, wh = 38 * cw;
          c.save(); c.beginPath(); c.ellipse(wx, wy, ww / 2, wh / 2, 0, 0, TAU); c.clip(); c.fillStyle = "#14081c"; c.fillRect(wx - ww, wy - wh, ww * 2, wh * 2);
          add(c); for (const [u, wd, ph, big] of tubes) { c.strokeStyle = rgba(big ? C.gold : C.cyan, big ? 0.9 : 0.7); c.lineWidth = big ? 0.9 : 0.35; c.beginPath(); for (let y = -wh / 2; y <= wh / 2; y += 1.5) { const x = wx + u * ww * 0.4 + Math.sin(y * 0.25 * wd + ph + t * 0.8) * 2.2; y === -wh / 2 ? c.moveTo(x, wy + y) : c.lineTo(x, wy + y); } c.stroke(); }
          norm(c); c.restore(); add(c); c.strokeStyle = rgba("#ffe0b0", 0.9 * cw); c.lineWidth = 0.8; c.beginPath(); c.ellipse(wx, wy, ww / 2, wh / 2, 0, 0, TAU); c.stroke(); haze(c, wx, wy, ww * 1.4, wh * 0.8, C.gold, 0.25 * cw); norm(c);
          label(c, wx + 58, wy - 6, "woven tubes", cw, 7, "#ffe2a8"); add(c); c.strokeStyle = rgba("#ffe2a8", 0.6 * cw); c.lineWidth = 0.5; c.beginPath(); c.moveTo(wx + 36, wy - 4); c.lineTo(wx + ww / 2 + 1, wy); c.stroke(); norm(c);
        }
        // scale: 8 m bar and a person (1.7 m) drawn as a ghost outline
        const sb = clamp((t - 2.2) / 0.8); if (sb > 0) {
          const bx = 424, top = gy - 8 * unit * sb; add(c); c.strokeStyle = rgba("#fff0d8", 0.85); c.lineWidth = 0.8; c.beginPath(); c.moveTo(bx, gy); c.lineTo(bx, top); c.moveTo(bx - 4, gy); c.lineTo(bx + 4, gy); c.moveTo(bx - 4, top); c.lineTo(bx + 4, top);
          for (let m = 1; m < 8; m++) { const y = gy - m * unit; if (y > top) { c.moveTo(bx - 2, y); c.lineTo(bx + 2, y); } } c.stroke(); norm(c);
          label(c, bx - 14, top + 2, "8 m", sb, 8);
          const px = 196, ph = 1.7 * unit; c.save(); c.globalAlpha = 0.75 * sb; add(c); c.strokeStyle = "#cfe6ff"; c.lineWidth = 0.6; c.setLineDash([1.5, 1.2]);
          c.beginPath(); c.arc(px, gy - ph + 2.4, 2.4, 0, TAU); c.moveTo(px, gy - ph + 4.8); c.lineTo(px, gy - ph * 0.45); c.lineTo(px - 2.5, gy); c.moveTo(px, gy - ph * 0.45); c.lineTo(px + 2.5, gy); c.moveTo(px - 4, gy - ph * 0.7); c.lineTo(px + 4, gy - ph * 0.7); c.stroke(); c.restore(); norm(c);
          label(c, px, gy - ph - 7, "you", sb, 7, "#cfe6ff");
        }
        add(c); haze(c, 240, gy + 4, 300, 14, "#a080ff", 0.25); norm(c);
        label(c, 240, 12, "PROTOTAXITES  -  420 TO 375 MILLION YEARS AGO", clamp(t - 0.6));
      };
    });
    // 4 — 66 million years ago: the asteroid, the dead forests, and the fungal spike
    P.push(() => {
      const R = rng(51), gy = 160;
      const trees = Array.from({ length: 11 }, (_, i) => ({ x: 18 + i * 44 + (R() - 0.5) * 14, h: 46 + R() * 46, fern: i % 3 === 1, br: Array.from({ length: 5 }, () => [R(), R()]) }));
      const ground = grow(R, { starts: Array.from({ length: 9 }, (_, i) => [20 + i * 55, gy + 6, (R() - 0.5) * PI, 4.4 + R() * 0.8]), n: 2600, len: 2.0, turn: 0.9, branch: 0.07, maxTips: 260, speed: 32, ok: (x, y) => y > gy - 2 && y < SH && x > -5 && x < W + 5 });
      const climb = grow(R, { starts: trees.filter((tr) => !tr.fern).map((tr) => [tr.x, gy, -PI / 2, 5.2 + R() * 0.8]), n: 900, len: 1.8, turn: 0.8, branch: 0.1, maxTips: 90, speed: 22,
        ok: (x, y) => { const tr = trees.reduce((m, v) => (Math.abs(v.x - x) < Math.abs(m.x - x) ? v : m)); return Math.abs(x - tr.x) < 3.2 && y > gy - tr.h * 0.85 && y <= gy; } });
      const SP = [{ capC: "#ff8a3a", edge: "#a8301a", glow: C.coral }, { capC: "#ff6ad0", edge: "#8a1270", glow: C.mag }, { capC: "#7ff6ff", edge: "#1a6aa0", glow: C.cyan }, { capC: "#ffe066", edge: "#b0701a", glow: C.gold }, { capC: "#c4a0ff", edge: "#4a2a9a", glow: C.vio }];
      const crop = Array.from({ length: 64 }, () => ({ x: R() * W, s: 6 + R() * 13, d: 5.2 + R() * 3.6, sp: SP[(R() * SP.length) | 0], tilt: (R() - 0.5) * 0.3 }));
      const brk = trees.filter((tr) => !tr.fern).flatMap((tr) => [[tr.x, gy - tr.h * (0.3 + R() * 0.4), 5 + R() * 3, R() < 0.5 ? 1 : -1, 6.2 + R() * 2]]);
      const puffs = Array.from({ length: 24 }, () => [R() * W, 7 + R() * 3, R()]);
      return (c, t) => {
        const hit = 1.5, dark = ease((t - hit) / 1.6), bloom = ease((t - 5) / 3);
        const top = mixHex(mixHex("#1a2a5a", "#1a1012", dark), "#100626", bloom), mid = mixHex(mixHex("#c86a4a", "#4a2a26", dark), "#2a0f40", bloom), bot = mixHex(mixHex("#ffb070", "#8a3a20", dark), "#5a2060", bloom);
        sky(c, top, mid, bot, -10, gy + 4);
        // the impact: a streak, a flash, a glow on the horizon
        if (t < hit) { const u = t / hit, x = lerp(500, 150, u), y = lerp(-20, gy - 6, u * u); add(c); for (let i = 0; i < 12; i++) dot(c, x + i * 6 * (1 - u * 0.3), y - i * 2.4, 6 - i * 0.4, i < 2 ? "#ffffff" : C.ember, 0.9 - i * 0.07); norm(c); }
        if (t > hit) { add(c); haze(c, 150, gy, 260 * easeOut((t - hit) / 1.2), 90 * easeOut((t - hit) / 1.2), "#ff7a30", 0.7 * (1 - dark * 0.7) * (1 - bloom)); norm(c); }
        // forest: living silhouettes, then dead snags
        for (const tr of trees) {
          const x = tr.x, h = tr.h, dead = clamp((t - hit - 0.3) / 1.2);
          c.fillStyle = mixHex("#0c1a14", "#140a0c", dead); c.strokeStyle = c.fillStyle; c.lineCap = "round";
          if (tr.fern) { const hh = h * 0.45 * (1 - dead * 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - hh); c.stroke(); if (dead < 1) { c.globalAlpha = 1 - dead; for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.42; c.beginPath(); c.moveTo(x, gy - hh); c.quadraticCurveTo(x + Math.cos(a) * 12, gy - hh + Math.sin(a) * 12, x + Math.cos(a) * 20, gy - hh + Math.sin(a) * 6 + 8); c.lineWidth = 1.2; c.stroke(); } c.globalAlpha = 1; } continue; }
          c.lineWidth = 3; c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - h); c.stroke();
          if (dead < 1) { c.globalAlpha = 1 - dead; for (let i = 0; i < 6; i++) { const y = gy - h * (0.35 + i * 0.11), wd = (1 - i / 6) * 16 + 3; c.beginPath(); c.moveTo(x - wd, y + 6); c.lineTo(x, y - 6); c.lineTo(x + wd, y + 6); c.closePath(); c.fill(); } c.globalAlpha = 1; }
          if (dead > 0) { c.globalAlpha = dead; c.lineWidth = 1; for (const [u, v] of tr.br) { const y = gy - h * (0.4 + u * 0.5), s = v < 0.5 ? -1 : 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * (5 + v * 8), y - 4 - v * 5); c.stroke(); } c.globalAlpha = 1; }
        }
        c.fillStyle = mixHex("#0a1410", "#120808", dark); c.fillRect(-20, gy, W + 40, SH - gy);
        if (t > hit && t < hit + 0.7) { add(c); c.globalAlpha = 1 - (t - hit) / 0.7; c.fillStyle = "#fff4e0"; c.fillRect(-20, -20, W + 40, SH + 40); c.globalAlpha = 1; norm(c); }
        // ash falls
        if (t > hit) { const R2 = rng(7); for (let i = 0; i < 70; i++) { const x = (R2() * W + Math.sin(t + i) * 6) % W, y = ((R2() * SH + (t - hit) * (8 + R2() * 10)) % SH); c.fillStyle = `rgba(180,170,165,${0.5 * (1 - bloom * 0.8)})`; c.fillRect(x, y, 0.9, 0.9); } }
        // the fungal spike
        net(c, ground, t, { col: C.cyan, tip: C.gold, wd: 0.5 }); net(c, climb, t, { col: "#9affd8", tip: C.white, wd: 0.45 });
        for (const b of brk) bracket(c, b[0] + b[3] * 1.5, b[1], b[2], clamp((t - b[4]) / 1.2), { a: "#e08a3a", b: "#ffbf6a", glow: C.gold }, b[3]);
        crop.forEach((m) => shroom(c, m.x, gy + 1, m.s, clamp((t - m.d) / 1.3), m.sp, m.tilt));
        add(c); for (const [x, d, v] of puffs) { const u = (t - d) / 3; if (u > 0 && u < 1) for (let j = 0; j < 6; j++) dot(c, x + Math.sin(j * 2 + v * 9) * 12 * u, gy - 6 - u * (30 + j * 8), 1.4, j % 2 ? C.mag : C.cyan, 0.7 * (1 - u)); } norm(c);
        drift(c, t, bloom > 0 ? 50 : 0, 13, C.cyan, { col2: C.mag, a: 0.45 * bloom, r: 1.1 });
        label(c, 240, 12, "66 MILLION YEARS AGO", clamp(t - 0.6));
        label(c, 240, 24, "THE FUNGAL SPIKE", clamp((t - 6) / 0.8), 7, "#ffd0f4");
      };
    });
    // 5 — people and fungi: Ötzi's fire-starting fungi, yeast, and penicillin
    P.push(() => {
      const R = rng(61), Y = 92, r = 52, X = [96, 240, 384];
      const yeast = [[-14, -8, 9, 0.4], [10, -14, 8, 1.2], [6, 12, 10, 0.8], [-18, 16, 7, 2.0], [24, 6, 7, 1.6], [-4, -26, 7, 2.4]];
      const bacteria = Array.from({ length: 70 }, () => { const a = R() * TAU, d = 8 + Math.sqrt(R()) * 34; return [Math.cos(a) * d, Math.sin(a) * d * 0.62, 0.9 + R() * 1.3, d]; });
      const fuzz = Array.from({ length: 90 }, () => [R() * TAU, R()]);
      const bubble = (c, x, y, a, draw) => {
        c.save(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = "#0a0716"; c.fillRect(x - r, y - r, r * 2, r * 2); draw(); c.restore();
        add(c); c.strokeStyle = rgba("#ffe6c0", 0.85 * a); c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); haze(c, x, y, r * 1.5, r * 1.5, "#6a3aa0", 0.25 * a); norm(c);
      };
      return (c, t) => {
        haze(c, 240, 95, 260, 110, "#1c0a33", 0.8);
        drift(c, t, 40, 17, C.gold, { col2: C.vio, a: 0.35, r: 1 });
        // Ötzi's tinder fungus (a hoof-shaped bracket on birch) catching a spark, and his strung birch fungus
        const a1 = clamp((t - 0.2) / 0.6), x1 = X[0];
        if (a1 > 0) bubble(c, x1, Y, a1, () => {
          c.fillStyle = "#e8e4dc"; c.fillRect(x1 - 40, Y - 60, 18, 120); c.fillStyle = "#2a2626"; for (let i = 0; i < 8; i++) c.fillRect(x1 - 40 + (i * 7) % 14, Y - 52 + i * 14, 8, 1.6);
          const bx = x1 - 22, by = Y - 6; for (let i = 0; i < 6; i++) { c.fillStyle = ["#3a3430", "#5a524a", "#2e2824", "#6e6458", "#262020", "#4a4038"][i]; c.beginPath(); c.ellipse(bx, by - i * 3.2, 30 - i * 3.4, 9, 0, -PI / 2, PI / 2); c.fill(); }
          c.fillStyle = "#8a6440"; c.beginPath(); c.ellipse(bx, by + 6, 28, 4, 0, -PI / 2, PI / 2); c.fill();
          const sp = t - 1.6; if (sp > 0) { add(c); const gl = clamp(sp / 1.5); haze(c, bx + 18, by + 2, 16 * gl, 7 * gl, C.ember, 0.55); dot(c, bx + 18, by + 2, 3 + Math.sin(t * 9) * 0.6, "#ffb060", gl * 0.8);
            for (let j = 0; j < 10; j++) { const u = ((t * 0.5 + j / 10) % 1); dot(c, bx + 14 + Math.sin(j * 5 + u * 6) * 8 * u, by - 10 - u * 50, 1.2, C.ember, gl * (1 - u)); } norm(c); }
          if (sp > -0.3 && sp < 0.3) { add(c); for (let j = 0; j < 8; j++) { const a = j * 0.8, d = (sp + 0.3) * 50; dot(c, bx + 14 + Math.cos(a) * d, by - 6 + Math.sin(a) * d, 1.5, "#fff0b0", 1 - (sp + 0.3) / 0.6); } norm(c); }
          c.strokeStyle = "#8a5a30"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x1 + 4, Y + 18); c.quadraticCurveTo(x1 + 22, Y + 30, x1 + 40, Y + 18); c.stroke();
          for (const [u, s] of [[x1 + 14, 5], [x1 + 30, 4.2]]) { c.fillStyle = "#efe6d4"; c.beginPath(); c.ellipse(u, Y + 26, s, s * 0.8, 0, 0, TAU); c.fill(); c.strokeStyle = "#a08a6a"; c.lineWidth = 0.5; c.stroke(); }
        });
        // yeast: budding cells and bubbles of carbon dioxide (what makes bread rise)
        const a2 = clamp((t - 1.0) / 0.6), x2 = X[1];
        if (a2 > 0) bubble(c, x2, Y, a2, () => {
          add(c); for (let j = 0; j < 14; j++) { const u = ((t * 0.18 + j / 14) % 1), bx = x2 + Math.sin(j * 3.3) * 38, by = Y + 50 - u * 100; c.strokeStyle = rgba("#bfe8ff", 0.6 * (1 - u)); c.lineWidth = 0.5; c.beginPath(); c.arc(bx, by, 1.5 + (j % 3), 0, TAU); c.stroke(); } norm(c);
          for (const [dx, dy, s, d] of yeast) {
            const x = x2 + dx, y = Y + dy, bud = clamp((t - 1.2 - d) / 2.2);
            const cell = (cx2, cy2, rr, ang) => { const g = c.createRadialGradient(cx2 - rr * 0.3, cy2 - rr * 0.3, 0, cx2, cy2, rr * 1.1); g.addColorStop(0, "rgba(230,240,255,0.95)"); g.addColorStop(0.6, "rgba(150,170,255,0.55)"); g.addColorStop(1, "rgba(80,60,200,0.35)"); c.fillStyle = g; c.beginPath(); c.ellipse(cx2, cy2, rr, rr * 0.82, ang, 0, TAU); c.fill(); add(c); c.strokeStyle = rgba(C.cyan, 0.8); c.lineWidth = 0.5; c.stroke(); norm(c); c.fillStyle = "rgba(255,120,210,0.55)"; c.beginPath(); c.arc(cx2 + rr * 0.15, cy2 + rr * 0.1, rr * 0.3, 0, TAU); c.fill(); };
            cell(x, y, s, d); if (bud > 0) { const a = d * 2.1; cell(x + Math.cos(a) * s * (0.85 + bud * 0.35), y + Math.sin(a) * s * (0.85 + bud * 0.35), s * 0.62 * easeOut(bud), a); }
          }
        });
        // penicillin: the blue-green mould, and the clear ring where bacteria cannot grow
        const a3 = clamp((t - 1.8) / 0.6), x3 = X[2];
        if (a3 > 0) bubble(c, x3, Y, a3, () => {
          c.fillStyle = "#6a4418"; c.beginPath(); c.ellipse(x3, Y, 46, 30, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,200,120,0.12)"; c.beginPath(); c.ellipse(x3 - 8, Y - 6, 30, 16, 0, 0, TAU); c.fill();
          const m = easeOut((t - 2.2) / 4), mr = 4 + m * 13, halo = mr + m * 9;
          for (const [bx, by, s, d] of bacteria) { const gone = clamp((halo - Math.hypot(bx, by / 0.62)) / 4); if (gone >= 1) continue; c.fillStyle = `rgba(255,236,200,${0.8 * (1 - gone)})`; c.beginPath(); c.ellipse(x3 + bx, Y + by, s, s * 0.7, 0, 0, TAU); c.fill(); }
          add(c); c.strokeStyle = rgba(C.cyan, 0.35 * m); c.lineWidth = 0.5; c.beginPath(); c.ellipse(x3, Y, halo, halo * 0.62, 0, 0, TAU); c.stroke(); norm(c);
          const pg = c.createRadialGradient(x3, Y, 0, x3, Y, mr); pg.addColorStop(0, "#2a8a7a"); pg.addColorStop(0.65, "#4ab89a"); pg.addColorStop(0.85, "#9ae8c8"); pg.addColorStop(1, "#f4fff8");
          c.fillStyle = pg; c.beginPath(); c.ellipse(x3, Y, mr, mr * 0.62, 0, 0, TAU); c.fill();
          c.strokeStyle = "rgba(20,70,60,0.5)"; c.lineWidth = 0.35; c.beginPath(); for (const [a, v] of fuzz.slice(0, 24)) { c.moveTo(x3 + Math.cos(a) * mr * 0.2, Y + Math.sin(a) * mr * 0.12); c.lineTo(x3 + Math.cos(a) * mr * (0.6 + v * 0.3), Y + Math.sin(a) * mr * 0.62 * (0.6 + v * 0.3)); } c.stroke();
          add(c); for (const [a, v] of fuzz) dot(c, x3 + Math.cos(a) * mr * (0.9 + v * 0.15), Y + Math.sin(a) * mr * 0.62 * (0.9 + v * 0.15), 1, "#c8fff0", 0.35 * m); haze(c, x3, Y, mr * 1.8, mr * 1.2, "#3affc0", 0.3 * m); norm(c);
          add(c); c.strokeStyle = rgba("#ffffff", 0.5); c.lineWidth = 0.8; c.beginPath(); c.ellipse(x3, Y, 46, 30, 0, PI * 1.1, PI * 1.7); c.stroke(); norm(c);
        });
        label(c, X[0], Y + r + 10, "ÖTZI'S FUNGI", a1); label(c, X[1], Y + r + 10, "YEAST", a2); label(c, X[2], Y + r + 10, "PENICILLIN", a3);
      };
    });
    // 6 — the pictures fade: the last glowing spores rise and drift away
    P.push(() => (c, t) => {
      haze(c, 240, 100, 200, 90, "#1a0a2e", 0.6 * (1 - clamp(t / 3)));
      add(c); const R = rng(77); for (let i = 0; i < 40; i++) { const x = 160 + R() * 160 + Math.sin(t + i) * 10, y = 190 - ((R() * 40 + t * (14 + R() * 18)) % 220); dot(c, x, y, 1.6, i % 3 ? C.cyan : C.mag, 0.7 * (1 - clamp(t / 4.5))); } norm(c);
    });

    // ================= the fire, the smoke and the people around it =================
    const fx = 240, fy = H - 60 - oy;   // in stage coordinates
    function smoke(c, t) {
      add(c);
      for (let j = 0; j < 46; j++) { const ph = (t * 0.045 + j / 46) % 1, y = fy - 20 - ph * 240, x = fx + Math.sin(ph * 5 + j * 1.7) * ph * 150 + Math.sin(t * 0.3 + j) * 8, r = 16 + ph * 70;
        haze(c, x, y, r, r * 0.8, ph < 0.25 ? "#6a2a1a" : ph < 0.6 ? "#3a1a5a" : "#123a5a", 0.11 * Math.sin(ph * PI)); }
      norm(c);
    }
    function fire(c, t, armsUp) {
      add(c); haze(c, fx, fy - 6, 120, 60, "#ff6a1a", 0.45 + 0.05 * Math.sin(t * 7)); haze(c, fx, fy - 2, 46, 18, "#ffb050", 0.5); norm(c);
      // logs and stones
      c.fillStyle = "#24140c"; for (const [a, dx] of [[0.22, -2], [-0.25, 3]]) { c.save(); c.translate(fx + dx, fy + 1); c.rotate(a); c.fillRect(-22, -3, 44, 6); c.restore(); }
      add(c); c.strokeStyle = rgba(C.ember, 0.9); c.lineWidth = 0.6; c.beginPath(); c.moveTo(fx - 12, fy); c.lineTo(fx - 4, fy - 2); c.moveTo(fx + 6, fy + 1); c.lineTo(fx + 14, fy - 1); c.stroke(); norm(c);
      for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#2a2028" : "#3a2e30"; c.beginPath(); c.ellipse(fx - 30 + i * 7.5, fy + 4 - Math.sin((i / 8) * PI) * 2, 4, 2.6, 0, 0, TAU); c.fill(); }
      // flames
      add(c);
      for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 7; i++) {
        const u = i / 6 - 0.5, n = Math.sin(t * 8.3 + i * 2.1) * 0.5 + Math.sin(t * 13.7 + i * 4.3) * 0.3 + Math.sin(t * 21 + i) * 0.2;
        const h = (layer ? 20 : 36) * (1 - Math.abs(u) * 1.2) * (0.8 + 0.25 * n), w = (layer ? 4 : 7) * (1 - Math.abs(u) * 0.6), x = fx + u * (layer ? 14 : 28), sw = Math.sin(t * 4.1 + i * 1.3) * 3 + n * 2;
        const g = c.createLinearGradient(0, fy - 2, 0, fy - 2 - h);
        if (layer) { g.addColorStop(0, "rgba(255,255,230,0.95)"); g.addColorStop(0.5, "rgba(255,220,120,0.7)"); g.addColorStop(1, "rgba(255,160,40,0)"); } else { g.addColorStop(0, "rgba(255,200,90,0.85)"); g.addColorStop(0.45, "rgba(255,110,30,0.6)"); g.addColorStop(1, "rgba(200,30,20,0)"); }
        c.fillStyle = g; c.beginPath(); c.moveTo(x - w, fy - 1); c.quadraticCurveTo(x - w * 0.9 + sw * 0.4, fy - h * 0.55, x + sw, fy - h); c.quadraticCurveTo(x + w * 0.9 + sw * 0.4, fy - h * 0.55, x + w, fy - 1); c.closePath(); c.fill();
      }
      for (let j = 0; j < 30; j++) { const ph = (t * 0.55 + j * 0.618) % 1, x = fx + Math.sin(j * 12.9) * 10 + Math.sin(ph * 7 + j) * 12 * ph, y = fy - 8 - ph * 110; dot(c, x, y, 1.3 * (1 - ph * 0.6), j % 4 ? C.ember : "#ffe0a0", (1 - ph) * 0.9); }
      norm(c);
      // the circle of listeners, lit from the front by the fire
      const person = (x, s, opt = {}) => {
        const y = fy + 20; c.fillStyle = "#07040a";
        c.beginPath(); c.ellipse(x, y - 16 * s, 10 * s, 18 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y - 36 * s, 6.5 * s, 0, TAU); c.fill();
        if (opt.hood) { c.beginPath(); c.moveTo(x - 7.5 * s, y - 34 * s); c.lineTo(x + 7.5 * s, y - 34 * s); c.lineTo(x + (opt.side || 0) * 2 * s, y - 47 * s); c.fill(); }
        if (opt.cap) { c.beginPath(); c.ellipse(x, y - 40 * s, 7.5 * s, 4.5 * s, 0, PI, TAU); c.fill(); }
        if (opt.arms != null) { const a = opt.arms; c.strokeStyle = "#07040a"; c.lineWidth = 3.2 * s; c.lineCap = "round"; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(x + sd * 6 * s, y - 28 * s); c.lineTo(x + sd * lerp(9, 13, a) * s, y - lerp(14, 40, a) * s); c.lineTo(x + sd * lerp(8, 15, a) * s, y - lerp(4, 52, a) * s); c.stroke(); } }
        add(c); const sd = x < fx ? 1 : -1; c.strokeStyle = rgba(C.ember, 0.55); c.lineWidth = 0.9; c.beginPath(); c.arc(x, y - 36 * s, 6.5 * s, sd > 0 ? -1.2 : PI - 0.2, sd > 0 ? 0.6 : PI + 1.2); c.stroke(); c.beginPath(); c.ellipse(x, y - 16 * s, 10 * s, 18 * s, 0, sd > 0 ? -1.3 : PI - 0.4, sd > 0 ? 0.4 : PI + 1.3); c.stroke(); norm(c);
      };
      person(fx - 66, 1.1, { hood: true, arms: armsUp, side: 1 }); person(fx - 102, 0.78); person(fx + 62, 0.98, { cap: true }); person(fx + 94, 0.85, { hood: true, side: -1 });
    }

    // ================= putting a frame together =================
    let cur = -1, curT = 0, built = [], prev = -1, prevT = 0, fadeAt = -9;
    const panel = (i) => built[i] || (built[i] = P[Math.min(i, P.length - 1)]());
    function show(i, t) { if (i === cur) return; prev = cur; prevT = curT; cur = i; curT = t; fadeAt = t; panel(i); }
    function warm() { for (let i = 0; i < P.length; i++) panel(i); }
    function drawPanel(L, i, pt, alpha) {   // a picture "in the smoke": drawn on its own layer, its edges dissolved
      L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, L.canvas.width, L.canvas.height); L.setTransform(k, 0, 0, k, 0, k * oy);
      panel(i)(L, pt);
      L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = "destination-in";
      const cx = (W / 2) * k, cy = (oy + SH / 2) * k, rx = 262 * k, ry = 118 * k;
      L.save(); L.translate(cx, cy); L.scale(1, ry / rx); const g = L.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.72, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
      L.fillStyle = g; L.fillRect(-rx * 3, -rx * 3, rx * 6, rx * 6); L.restore(); L.globalCompositeOperation = "source-over";
      sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalAlpha = alpha; sc.drawImage(L.canvas, 0, 0); sc.globalAlpha = 1;
    }
    // t = seconds since the film started. Draws onto `out` (a 2D context the same pixel size as the film).
    function draw(out, t, opt = {}) {
      const c = sc; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over";
      const bg = c.createLinearGradient(0, 0, 0, scene.height); bg.addColorStop(0, "#03020a"); bg.addColorStop(0.65, "#0c0614"); bg.addColorStop(1, "#2a1206"); c.fillStyle = bg; c.fillRect(0, 0, scene.width, scene.height);
      c.setTransform(k, 0, 0, k, 0, k * oy); smoke(c, t);
      const fade = opt.fadeOut ?? 1, xf = clamp((t - fadeAt) / 0.7);
      if (prev >= 0 && xf < 1) drawPanel(lb, prev, t - prevT, (1 - xf) * fade);
      if (cur >= 0) drawPanel(la, cur, t - curT, xf * fade * (opt.picAlpha ?? 1));
      c.setTransform(k, 0, 0, k, 0, k * oy); fire(c, t, cur === 0 ? ease((t - curT - 0.2) / 0.8) * (1 - ease((t - curT - 4.5) / 1)) : 0);
      // bloom: halve the frame down a few times, then add the blurry copies back on top
      let src = scene; for (const b of bl) { const bc = b.getContext("2d"); bc.clearRect(0, 0, b.width, b.height); bc.drawImage(src, 0, 0, b.width, b.height); src = b; }
      out.setTransform(1, 0, 0, 1, 0, 0); out.globalCompositeOperation = "source-over"; out.globalAlpha = 1;
      out.drawImage(scene, 0, 0);
      out.globalCompositeOperation = "lighter"; out.globalAlpha = 0.26; out.drawImage(bl[1], 0, 0, scene.width, scene.height); out.globalAlpha = 0.24; out.drawImage(bl[3], 0, 0, scene.width, scene.height); out.globalAlpha = 1;
      out.globalCompositeOperation = "source-over";
      const v = out.createRadialGradient(scene.width / 2, scene.height * 0.45, scene.height * 0.35, scene.width / 2, scene.height * 0.45, scene.width * 0.62); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)");
      out.fillStyle = v; out.fillRect(0, 0, scene.width, scene.height);
    }
    return { draw, show, warm, resize, get k() { return k; }, get width() { return scene.width; }, get height() { return scene.height; }, panels: P.length, H, storyBot };
  }
  // Fusion Pixel 12 (TakWolf, SIL OFL 1.1, tools/fonts/fusion-pixel-12-OFL.txt), cut down to ASCII + Ö/ö for the film's labels:
  // pyftsubset tools/fonts/fusion-pixel-12.woff --unicodes="U+0020-007E,U+00D6,U+00F6" --flavor=woff2 --layout-features=''
  const fontData = "data:font/woff2;base64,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";
  return { create, fontData };
})();
(typeof MR !== "undefined" ? MR : (globalThis.MR = globalThis.MR || {})).FungiFilm = FungiFilm;
if (typeof module !== "undefined" && module.exports) module.exports = FungiFilm;
