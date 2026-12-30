// Globe fast travel (Dec 29): touching a node tree's roots opens a dark, spinning Earth with a glowing pin for every node town,
// threads of mycelium linking the towns you've opened, the Moon on its orbit, and a card for the picked town with its badge and
// a TRAVEL button. Locked towns show as dim "???" pins. Inspired by the feel of a tactical world-map screen; all art here is
// drawn in code (the land outline is Natural Earth's public-domain map, in 19c_data_globe.js).
//
// Controls: drag or swipe to spin the globe; tap a pin or its label to pick it; TRAVEL / CANCEL buttons. Keys and controller:
// left/right pick the next town east or west, up/down the next north or south (up past the top picks the Moon), A travels,
// B cancels. MR.Globe.open resolves with the picked stop (from MR.globeStops) or null; the node script does the travel.
MR.Globe = (() => {
  const D = 2100, DEG = Math.PI / 180, TAU = Math.PI * 2;
  const text = (...a) => MR.UI.text(...a);

  // ---------------- the Earth's surface, painted once into a 1024x512 map ----------------
  let SURF = null;   // { w, h, r, g, b } colour channels, equirectangular
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vnoise(x, y, s, W) {   // smooth value noise, wraps east-west every W cells
    const gx = x / s, gy = y / s, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, n = Math.round(W / s);
    const H = (a, b) => hash(((a % n) + n) % n, b);
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = H(x0, y0) + (H(x0 + 1, y0) - H(x0, y0)) * sx, b = H(x0, y0 + 1) + (H(x0 + 1, y0 + 1) - H(x0, y0 + 1)) * sx;
    return a + (b - a) * sy;
  }
  function surface() {
    if (SURF) return SURF;
    const M = MR.GLOBE_MAP, W = M.w, H = M.h, land = new Uint8Array(W * H), abc = M.abc;
    M.rle.split(".").forEach((row, y) => {
      let x = 0, v = 0;
      for (let i = 0; i < row.length; i += 2) { const n = abc.indexOf(row[i]) * 64 + abc.indexOf(row[i + 1]); if (v) land.fill(1, y * W + x, y * W + x + n); x += n; v ^= 1; }
    });
    // distance from the coast, in cells (up to 12), for the lighter shallow seas and the coastline glow
    const dist = new Uint8Array(W * H).fill(255), q = new Int32Array(W * H); let qh = 0, qt = 0;
    const at = (x, y) => y * W + ((x + W) % W);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, L = land[i];
      if ((y > 0 && land[at(x, y - 1)] !== L) || (y < H - 1 && land[at(x, y + 1)] !== L) || land[at(x - 1, y)] !== L || land[at(x + 1, y)] !== L) { dist[i] = 0; q[qt++] = i; }
    }
    while (qh < qt) {
      const i = q[qh++], x = i % W, y = (i / W) | 0, d = dist[i] + 1; if (d > 12) continue;
      for (const j of [y > 0 ? at(x, y - 1) : -1, y < H - 1 ? at(x, y + 1) : -1, at(x - 1, y), at(x + 1, y)]) if (j >= 0 && dist[j] > d && land[j] === land[i]) { dist[j] = d; q[qt++] = j; }
    }
    const r = new Uint8Array(W * H), g = new Uint8Array(W * H), b = new Uint8Array(W * H);
    const gridX = W / 24, gridY = H / 12;   // a line every 15 degrees
    for (let y = 0; y < H; y++) {
      const lat = 90 - (y + 0.5) * 180 / H, onLat = Math.abs(((y + 0.5) % gridY) - gridY / 2) > gridY / 2 - 0.6, eq = Math.abs(lat) < 0.2;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, onLon = Math.abs(((x + 0.5) % gridX) - gridX / 2) > gridX / 2 - 0.6, d = dist[i];
        const n = vnoise(x, y, 16, W) * 0.6 + vnoise(x, y, 5, W) * 0.4;
        let R, G, B;
        if (land[i]) {
          const ice = Math.abs(lat) > 66 || lat < -60;
          R = 22 + n * 18; G = 56 + n * 26; B = 44 + n * 16;
          // a faint web of mycelium veins over the land
          const v = 1 - Math.abs(2 * vnoise(x + 300, y, 22, W) - 1), v2 = 1 - Math.abs(2 * vnoise(x, y + 200, 9, W) - 1);
          if (v > 0.93 || v2 > 0.965) { R += 26; G += 64; B += 42; }
          if (ice) { R = R * 0.4 + 70; G = G * 0.4 + 92; B = B * 0.4 + 104; }
          if (d === 0) { R = 120; G = 255; B = 210; } else if (d === 1) { R = R * 0.5 + 40; G = G * 0.5 + 110; B = B * 0.5 + 90; }
        } else {
          const shelf = Math.max(0, 1 - d / 10);
          R = 7 + shelf * 10 + n * 4; G = 19 + shelf * 30 + n * 8; B = 32 + shelf * 30 + n * 10;
          if (onLat || onLon || eq) { R += 10; G += 32; B += 36; }
          if (d === 0) { R = 40; G = 120; B = 128; }
        }
        r[i] = Math.min(255, R); g[i] = Math.min(255, G); b[i] = Math.min(255, B);
      }
    }
    return (SURF = { w: W, h: H, r, g, b });
  }

  // ---------------- projection ----------------
  // the view: lon0/lat0 is the point facing you. World vector (cos lat cos lon, cos lat sin lon, sin lat) -> view (x right, y up, z toward you)
  function toView(lat, lon, v) {
    const cl = Math.cos(lat), X = cl * Math.cos(lon), Y = cl * Math.sin(lon), Z = Math.sin(lat);
    return fromWorld(X, Y, Z, v);
  }
  function fromWorld(X, Y, Z, v) {
    const s0 = Math.sin(v.lon), c0 = Math.cos(v.lon), sp = Math.sin(v.lat), cp = Math.cos(v.lat);
    return { x: -X * s0 + Y * c0, y: -X * sp * c0 - Y * sp * s0 + Z * cp, z: X * cp * c0 + Y * cp * s0 + Z * sp };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
  let ROW = null;   // sin(latitude) -> map row
  // atan2 to about 1e-5 radians, a few times faster than Math.atan2 in a tight loop
  function atan2(y, x) {
    const ax = x < 0 ? -x : x, ay = y < 0 ? -y : y, mx = ax > ay ? ax : ay, mn = ax > ay ? ay : ax;
    if (mx === 0) return 0;
    const a = mn / mx, q = a * a;
    let r = ((((((-0.0040540580 * q + 0.0218612288) * q - 0.0559098861) * q + 0.0964200441) * q - 0.1390853351) * q + 0.1994653599) * q - 0.3332985605) * q * a + a;
    if (ay > ax) r = 1.5707963267948966 - r; if (x < 0) r = 3.141592653589793 - r; return y < 0 ? -r : r;
  }
  // Everything about a pixel that doesn't change as the globe turns (where it sits on the ball, its light band, the rim glow)
  // is worked out once per size; each frame then only looks up the map under each pixel.
  const GEO = {};
  function geometry(size, R, glow) {
    const key = size + ":" + R; if (GEO[key]) return GEO[key];
    const c = size / 2, LV = 8, Lx = -0.48, Ly = 0.52, Lz = 0.71, gw = glow / R;
    const idx = [], X = [], Y = [], Z = [], lvl = [], rim = [], air = new Uint8ClampedArray(size * size * 4);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const x = (i + 0.5 - c) / R, y = (c - j - 0.5) / R, r2 = x * x + y * y, o = (j * size + i) * 4;
      if (r2 > 1) { const d = Math.sqrt(r2) - 1; if (d < gw) { const a = 1 - d / gw; air[o] = 90; air[o + 1] = 230; air[o + 2] = 190; air[o + 3] = a * a * 150; } continue; }
      const z = Math.sqrt(1 - r2), lam = x * Lx + y * Ly + z * Lz, s0 = 0.34 + 0.86 * (lam > 0 ? lam : 0);
      idx.push(o); X.push(x); Y.push(y); Z.push(z);
      lvl.push(Math.max(0, Math.min(10, Math.floor(s0 * LV + BAYER[((j & 3) << 2) | (i & 3)] + 0.5)))); rim.push(Math.round((1 - z) ** 3 * 255));
    }
    const MUL = []; for (let l = 0; l <= 10; l++) { const m = new Uint16Array(256); for (let v = 0; v < 256; v++) m[v] = Math.round(v * l / LV); MUL.push(m); }
    return (GEO[key] = { idx: Int32Array.from(idx), X: Float32Array.from(X), Y: Float32Array.from(Y), Z: Float32Array.from(Z), lvl: Uint8Array.from(lvl), rim: Uint8Array.from(rim), air, MUL });
  }
  function paintGlobe(ct, R, v, glow) {
    const S = SURF || surface(), W = S.w, H = S.h, N = 8192, size = ct.width;
    if (!ROW) { ROW = new Int16Array(N + 1); for (let k = 0; k <= N; k++) { const lat = Math.asin(k / N * 2 - 1); ROW[k] = Math.min(H - 1, Math.max(0, Math.floor((0.5 - lat / Math.PI) * H))); } }
    const Gm = geometry(size, R, glow), ctx = ct.getContext();
    if (!ct._img) { ct._img = ctx.createImageData(size, size); ct._img.data.set(Gm.air); }
    const d = ct._img.data, sp = Math.sin(v.lat), cp = Math.cos(v.lat), wrapU = W / TAU, u0 = v.lon * wrapU + W / 2 + W * 64;
    const { idx, X, Y, Z, lvl, rim, MUL } = Gm, Sr = S.r, Sg = S.g, Sb = S.b, n = idx.length;
    for (let p = 0; p < n; p++) {
      const x = X[p], y = Y[p], z = Z[p];
      const k = ROW[((y * cp + z * sp + 1) * 4096) | 0] * W + (((atan2(x, z * cp - y * sp) * wrapU + u0) | 0) % W);
      const m = MUL[lvl[p]], rr = rim[p], o = idx[p];
      d[o] = m[Sr[k]] + (rr * 40 >> 8); d[o + 1] = m[Sg[k]] + (rr * 150 >> 8); d[o + 2] = m[Sb[k]] + (rr * 140 >> 8); d[o + 3] = 255;
    }
    ctx.putImageData(ct._img, 0, 0); ct.refresh();
  }
  function moonTexture(scene, d) {
    const key = "globe_moon" + d; if (scene.textures.exists(key)) return key;
    const ct = scene.textures.createCanvas(key, d, d), ctx = ct.getContext(), img = ctx.createImageData(d, d), c = d / 2, R = d / 2 - 0.5;
    const craters = [[-0.35, 0.25, 0.22], [0.3, -0.3, 0.18], [0.15, 0.4, 0.12], [-0.1, -0.45, 0.1], [0.45, 0.15, 0.1]];
    for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) {
      const x = (i + 0.5 - c) / R, y = (c - j - 0.5) / R, r2 = x * x + y * y, o = (j * d + i) * 4; if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2), lam = Math.max(0, -0.48 * x + 0.52 * y + 0.71 * z);
      let v = 70 + 150 * lam; for (const [cx, cy, cr] of craters) if ((x - cx) ** 2 + (y - cy) ** 2 < cr * cr) v *= 0.78;
      img.data[o] = v * 0.92; img.data[o + 1] = v * 0.95; img.data[o + 2] = v; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); ct.refresh(); return key;
  }
  function background(scene) {
    const key = "globe_bg" + MR.H; if (scene.textures.exists(key)) return key;
    const ct = scene.textures.createCanvas(key, MR.W, MR.H), ctx = ct.getContext();
    const gr = ctx.createRadialGradient(MR.W * 0.4, MR.H * 0.5, 10, MR.W * 0.4, MR.H * 0.5, MR.W * 0.75);
    gr.addColorStop(0, "#0d2a30"); gr.addColorStop(0.55, "#06141b"); gr.addColorStop(1, "#02070a");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, MR.W, MR.H);
    for (let k = 0; k < 140; k++) { const x = hash(k, 1) * MR.W, y = hash(k, 2) * MR.H, a = 0.25 + hash(k, 3) * 0.6; ctx.fillStyle = `rgba(200,255,240,${a})`; ctx.fillRect(x | 0, y | 0, hash(k, 4) > 0.9 ? 2 : 1, 1); }
    ctx.fillStyle = "rgba(120,255,220,0.035)"; for (let y = 0; y < MR.H; y += 3) ctx.fillRect(0, y, MR.W, 1);
    ct.refresh(); return key;
  }

  // Keys and controller: the nearest town in the direction pressed (left/right wrap around the world, up past the top is the
  // Moon, and any direction off the Moon comes back to where you were). Returns { i: new index or -1, prev }.
  function nav(stops, sel, dir, prevEarth) {
    const cur = stops[sel], earth = stops.filter((s) => !s.moon), moon = stops.findIndex((s) => s.moon);
    if (cur.moon) return { i: prevEarth >= 0 ? prevEarth : Math.max(0, stops.findIndex((s) => s.here)) };
    const wrapD = (a) => ((a + 540) % 360) - 180;
    const best = earth.map((s) => {
      if (s === cur) return null;
      const dlon = wrapD(s.pin.lon - cur.pin.lon), dlat = s.pin.lat - cur.pin.lat;
      const along = dir === "right" ? dlon : dir === "left" ? -dlon : dir === "up" ? dlat : -dlat, across = dir === "left" || dir === "right" ? Math.abs(dlat) : Math.abs(dlon) * 0.5;
      return along > 0.01 ? { s, cost: along + across * 1.5 } : null;
    }).filter(Boolean).sort((a, b) => a.cost - b.cost)[0];
    if (best) return { i: stops.indexOf(best.s) };
    if (dir === "up" && moon >= 0) return { i: moon, prev: sel };
    if (dir === "left" || dir === "right") {
      const order = earth.slice().sort((a, b) => a.pin.lon - b.pin.lon), k = order.indexOf(cur);
      return { i: stops.indexOf(order[(k + (dir === "right" ? 1 : -1) + order.length) % order.length]) };
    }
    return { i: -1 };
  }

  // ---------------- layout ----------------
  // Every screen has the globe on the left and the list of towns on the right (Tom, Dec 30: moving town to town in order on
  // the globe alone was confusing). Wide (student build): the picked town's details sit under the globe, TRAVEL/CANCEL under
  // the list. Tall (the app, upright or sideways): a card across the bottom holds the details and the buttons.
  function layout() {
    if (MR.H >= 400) return { tall: true, cx: 166, cy: 190, R: 120, list: { x: 318, y: 30, w: 156, h: 304, rowH: 20, font: "main" },
      panel: { x: 6, y: MR.H - 92, w: MR.W - 12, h: 86 }, orbit: [1.28, 0.3], labelMaxX: 312, labelMaxY: MR.H - 100, hintY: 26 };
    return { tall: false, cx: 156, cy: 136, R: 96, list: { x: 318, y: 26, w: 156, h: 202, rowH: 12, font: "small" },
      caption: { x: 8, y: 236 }, go: { x: 318, y: 234, w: 82, h: 30 }, no: { x: 404, y: 234, w: 70, h: 30 }, orbit: [1.42, 0.3], labelMaxX: 312, labelMaxY: 230, hintX: 122, hintY: 7 };
  }
  // the order of the list: the story's order, with the Moon after Ötztal (it comes after the first four badges)
  function listOrder(stops) {
    const earth = stops.map((s, i) => i).filter((i) => !stops[i].moon), moon = stops.findIndex((s) => s.moon);
    if (moon < 0) return earth;
    const k = earth.findIndex((i) => stops[i].id === "alpine");
    earth.splice(k < 0 ? earth.length : k + 1, 0, moon); return earth;
  }
  // what a key does: up/down step through the list (wrapping), left/right pick the next town east or west on the globe
  function keyStep(stops, sel, dir, prev) {
    if (dir === "up" || dir === "down") { const o = listOrder(stops), k = o.indexOf(sel); return { i: o[(k + (dir === "down" ? 1 : -1) + o.length) % o.length] }; }
    if (stops[sel].moon) { const o = listOrder(stops), k = o.indexOf(sel); return { i: o[(k + (dir === "right" ? 1 : -1) + o.length) % o.length] }; }
    return nav(stops, sel, dir, prev);
  }

  // ---------------- the screen ----------------
  async function open(scene, o) {
    const stops = o.stops, here = stops.find((s) => s.here), L = layout(), R = L.R, GLOW = 7, SIZE = 2 * (R + GLOW);
    const cont = scene.add.container(0, 0).setDepth(D);
    cont.add(scene.add.image(0, 0, background(scene)).setOrigin(0));
    const orbitBack = scene.add.graphics(); cont.add(orbitBack);
    const moonBack = scene.add.image(0, 0, moonTexture(scene, L.tall ? 26 : 20)); cont.add(moonBack);
    const gkey = "globe_view" + SIZE; if (!scene.textures.exists(gkey)) scene.textures.createCanvas(gkey, SIZE, SIZE);
    const ct = scene.textures.get(gkey), globe = scene.add.image(L.cx, L.cy, gkey); cont.add(globe);
    const fx = scene.add.graphics(); cont.add(fx);
    const moonFront = scene.add.image(0, 0, moonBack.texture.key); cont.add(moonFront);
    const fx2 = scene.add.graphics(); cont.add(fx2);   // pins, reticle and leader lines, over the moon
    const labelLayer = scene.add.container(0, 0); cont.add(labelLayer);
    // header
    const hg = scene.add.graphics(); cont.add(hg);
    hg.fillStyle(0x7ff0c8, 0.9).fillRect(8, 21, 120, 1); hg.fillStyle(0x7ff0c8, 0.35).fillRect(128, 21, 40, 1);
    cont.add(text(scene, 8, 5, "MYCORRHIZAL MOTION", { font: "small", color: 0x9ff8d8, shadow: 0x0a2a2a }));
    const touch = document.body.classList.contains("touch");
    cont.add(text(scene, L.hintX || 8, L.hintY, touch ? "Drag to spin. Tap a town." : "Up/down: next town  A: travel  B: back", { font: "small", color: 0x5f9a94, shadow: null }));
    // the list of towns, on the right
    const LS = L.list, lc = scene.add.container(0, 0); cont.add(lc);
    const order = listOrder(stops); let rowHits = [];
    // the card for the picked town
    const pc = scene.add.container(0, 0); cont.add(pc);
    const labels = stops.map((s) => { const t = text(scene, 0, 0, "", { font: "small", color: 0xd8fff0, shadow: 0x041014 }); labelLayer.add(t); return t; });

    // camera state
    const v = { lon: 0, lat: 0 }, aim = { lon: 0, lat: 0 };
    let sel = Math.max(0, stops.indexOf(here)), moonT = 0.6, flying = true, drawn = null, t = 0, prevEarth = null;
    MR.Globe.state = { stops, layout: L, get sel() { return sel; }, get hits() { return lastHits; }, get view() { return { lon: v.lon, lat: v.lat }; }, get prev() { return prevEarth === null ? -1 : prevEarth; }, get card() { return card && { go: card.go, no: card.no }; }, get rows() { return rowHits; } };   // for tests
    const earth = stops.filter((s) => !s.moon), moonStop = stops.find((s) => s.moon);
    const pinLL = (s) => [s.pin.lat * DEG, s.pin.lon * DEG];
    const focus = (s) => { if (s.moon) { flying = false; return; } const [la, lo] = pinLL(s); aim.lat = Math.max(-55 * DEG, Math.min(55 * DEG, la)); aim.lon = lo; flying = true; };
    if (stops[sel]) { const [la, lo] = pinLL(stops[sel]); v.lat = aim.lat = Math.max(-55 * DEG, Math.min(55 * DEG, la)); v.lon = lo - 40 * DEG; aim.lon = lo; }   // opens with a quarter-turn spin onto where you are

    let card = null;
    const btn = (x, y, w, h, label, on, kind) => {
      const g = scene.add.graphics(), col = kind === "go" ? (on ? 0x2fae86 : 0x2a3c40) : 0x3a4c58;
      g.fillStyle(0x000000, 0.35).fillRoundedRect(x + 1, y + 2, w, h, 6);
      g.fillStyle(col, 1).fillRoundedRect(x, y, w, h, 6); g.fillStyle(0xffffff, on ? 0.16 : 0.05).fillRoundedRect(x + 2, y + 2, w - 4, h / 2 - 2, 4);
      g.lineStyle(1, on ? 0x9ff8d8 : 0x4f6a70, 1).strokeRoundedRect(x, y, w, h, 6);
      const tx = text(scene, x + w / 2, y + h / 2 - 7, label, { color: on ? 0xffffff : 0x7a8f94, shadow: on ? 0x0a3a2a : null, align: "center" });
      return { g, tx, x, y, w, h, on };
    };
    function drawList() {
      lc.removeAll(true); rowHits = [];
      const g = scene.add.graphics(); lc.add(g);
      g.fillStyle(0x041218, 0.88).fillRoundedRect(LS.x, LS.y, LS.w, LS.h, 8); g.lineStyle(1, 0x3fd8b0, 0.8).strokeRoundedRect(LS.x, LS.y, LS.w, LS.h, 8);
      lc.add(text(scene, LS.x + 8, LS.y + 4, "TOWNS", { font: "small", color: 0x7ff0c8, shadow: null }));
      g.fillStyle(0x3fd8b0, 0.5).fillRect(LS.x + 8, LS.y + 15, LS.w - 16, 1);
      const top0 = LS.y + 19, vis = Math.floor((LS.h - 23) / LS.rowH), k = order.indexOf(sel);
      const first = Math.max(0, Math.min(order.length - vis, k - Math.floor(vis / 2)));
      if (first > 0) lc.add(text(scene, LS.x + LS.w - 14, LS.y + 4, "▲", { font: "small", color: 0x7ff0c8, shadow: null }));
      if (first + vis < order.length) lc.add(text(scene, LS.x + LS.w - 14, LS.y + LS.h - 11, "▼", { font: "small", color: 0x7ff0c8, shadow: null }));
      order.slice(first, first + vis).forEach((i, r) => {
        const s = stops[i], y = top0 + r * LS.rowH, me = i === sel, big = LS.font === "main";
        if (me) { g.fillStyle(0x1d5a4a, 1).fillRoundedRect(LS.x + 3, y - 1, LS.w - 6, LS.rowH, 4); g.lineStyle(1, 0xffd34d, 0.9).strokeRoundedRect(LS.x + 3, y - 1, LS.w - 6, LS.rowH, 4); }
        const dot = s.here ? 0xffd34d : s.known ? 0x7ff0c8 : 0x4a6670, cy = y + LS.rowH / 2 - 1;
        g.fillStyle(dot, 1).fillCircle(LS.x + 11, cy, big ? 3 : 2);
        if (s.pin.portal && s.known) g.lineStyle(1, 0xb070ff, 0.9).strokeCircle(LS.x + 11, cy, big ? 5 : 4);
        const name = s.known ? s.name : "???", col = me ? 0xffd34d : s.here ? 0xffe9a0 : s.known ? 0xe8fff6 : 0x6a8a90;
        lc.add(text(scene, LS.x + 20, y + (big ? 1 : 1), name, { font: LS.font, color: col, shadow: big ? 0x041014 : null }));
        const badge = s.known && s.pin.badge && MR.G.badges.includes(s.pin.badge) ? s.pin.badge : null;
        if (badge && scene.textures.exists("ui/badges/" + badge)) lc.add(scene.add.image(LS.x + LS.w - 12, cy, "ui/badges/" + badge).setDisplaySize(big ? 15 : 10, big ? 15 : 10));
        rowHits.push({ i, x: LS.x, y: y - 1, w: LS.w, h: LS.rowH });
      });
    }
    function drawCard() {
      drawList();
      pc.removeAll(true); const s = stops[sel], known = s.known;
      const name = known ? s.name : "???", pin = s.pin;
      const badge = known && pin.badge && MR.G.badges.includes(pin.badge) ? pin.badge : null;
      const lines = [];   // [text, colour]
      if (known && pin.place) lines.push([pin.place, 0x7fc8c0]);
      if (pin.portal && known) lines.push([`Time rift to ${pin.year}`, 0xd8a8ff]);
      if (s.here) lines.push(["You are here.", 0xffd34d]);
      else if (s.open) lines.push([s.moon ? "The threads reach the Moon!" : "The roots will carry you here.", 0x9ff8d8]);
      else lines.push(["The roots haven't reached here yet.", 0x6a8a90]);
      if (badge) lines.push([`${MR.BADGES[badge] || badge} Badge earned`, 0xf2d264]);
      else if (known && pin.note) lines.push([pin.note, 0x7fc8c0]);
      const travelOn = s.open && !s.here;
      if (!L.tall) {   // under the globe: the name, then one line of details; the buttons sit under the list
        const C = L.caption; let x = C.x;
        if (badge && scene.textures.exists("ui/badges/" + badge)) { pc.add(scene.add.image(C.x + 9, C.y + 14, "ui/badges/" + badge).setDisplaySize(20, 20)); x += 24; }
        pc.add(text(scene, x, C.y, name, { color: known ? 0xffffff : 0x8aa6ac, shadow: 0x0a2a2a }));
        let lx = x;
        for (const [str, col] of lines) {   // as many details as fit on one line
          const w = MR.UI.measure(str, "small"); if (lx + w > 312) break;
          pc.add(text(scene, lx, C.y + 18, str, { font: "small", color: col, shadow: null })); lx += w + 10;
        }
        card = { go: btn(L.go.x, L.go.y, L.go.w, L.go.h, "TRAVEL", travelOn, "go"), no: btn(L.no.x, L.no.y, L.no.w, L.no.h, "CANCEL", true) };
      } else {
        const P = L.panel, g = scene.add.graphics(); pc.add(g);
        g.fillStyle(0x041218, 0.88).fillRoundedRect(P.x, P.y, P.w, P.h, 8); g.lineStyle(1, 0x3fd8b0, 0.8).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
        g.fillStyle(0x7ff0c8, 1); for (const [cx, cy, dx, dy] of [[P.x, P.y, 1, 1], [P.x + P.w, P.y, -1, 1], [P.x, P.y + P.h, 1, -1], [P.x + P.w, P.y + P.h, -1, -1]]) { g.fillRect(cx - (dx < 0 ? 8 : 0), cy - (dy < 0 ? 2 : 0), 8, 2); g.fillRect(cx - (dx < 0 ? 2 : 0), cy - (dy < 0 ? 8 : 0), 2, 8); }
        const bw = 128, iw = P.w - bw - 34 - (badge ? 40 : 0); let y = P.y + 8;
        pc.add(text(scene, P.x + 10, y, MR.wrap(name, iw, (q) => MR.UI.measure(q))[0], { color: known ? 0xffffff : 0x8aa6ac, shadow: 0x0a2a2a })); y += 19;
        for (const [str, col] of lines.slice(0, 4)) { pc.add(text(scene, P.x + 10, y, MR.wrap(str, iw, (q) => MR.UI.measure(q, "small"))[0], { font: "small", color: col, shadow: null })); y += 12; }
        if (badge && scene.textures.exists("ui/badges/" + badge)) pc.add(scene.add.image(P.x + P.w - bw - 34, P.y + 30, "ui/badges/" + badge).setScale(1.25));
        card = { go: btn(P.x + P.w - bw - 8, P.y + 8, bw, 36, "TRAVEL", travelOn, "go"), no: btn(P.x + P.w - bw - 8, P.y + 50, bw, 30, "CANCEL", true) };
      }
      for (const b of [card.go, card.no]) pc.add([b.g, b.tx]);
    }
    drawCard();

    // input: drag to spin, tap to pick
    let down = null, result, picked = false;
    const hitZone = scene.add.zone(0, 0, MR.W, MR.H).setOrigin(0).setInteractive(); cont.addAt(hitZone, 1);
    let spinV = 0, spinU = 0, lastHits = [];
    const inBtn = (b, x, y) => b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
    hitZone.on("pointerdown", (p) => { down = { x: p.x, y: p.y, lx: p.x, ly: p.y, drag: false }; spinV = spinU = 0; });
    const onMove = (p) => {
      if (!down || !p.isDown) return; const dx = p.x - down.lx, dy = p.y - down.ly;
      if (!down.drag && Math.hypot(p.x - down.x, p.y - down.y) > 6 && !inBtn(card.go, down.x, down.y) && !inBtn(card.no, down.x, down.y) && !inBtn(LS, down.x, down.y)) down.drag = true;
      if (down.drag) { v.lon -= dx / R; v.lat = Math.max(-75 * DEG, Math.min(75 * DEG, v.lat + dy / R)); spinU = -dx / R; spinV = dy / R; flying = false; }
      down.lx = p.x; down.ly = p.y;
    };
    const onUp = (p) => {
      if (!down) return; const d = down; down = null; if (d.drag) return;
      if (inBtn(card.go, p.x, p.y)) { if (card.go.on) result = stops[sel]; else MR.Audio.sfx("bump"); return; }
      if (inBtn(card.no, p.x, p.y)) { result = null; picked = true; return; }
      const row = rowHits.find((r) => inBtn(r, p.x, p.y)); if (row) return choose(row.i);   // a row only picks; TRAVEL goes
      if (inBtn(LS, p.x, p.y)) return;
      const hit = lastHits.filter((h) => Math.abs(p.x - h.x) <= h.w && Math.abs(p.y - h.y) <= h.h).sort((a, b) => a.d(p) - b.d(p))[0];
      if (hit) { if (hit.i === sel && stops[sel].open) { result = stops[sel]; return; } choose(hit.i); }
    };
    scene.input.on("pointermove", onMove); scene.input.on("pointerup", onUp);
    function choose(i) { if (i === sel) { focus(stops[i]); return; } sel = i; MR.Audio.sfx("move"); focus(stops[i]); drawCard(); }
    function step(dir) {
      const r = keyStep(stops, sel, dir, prevEarth === null ? -1 : prevEarth);
      if (r.prev !== undefined) prevEarth = r.prev;
      if (r.i < 0) return MR.Audio.sfx("bump");
      choose(r.i);
    }

    // threads link the towns you've opened, in story order
    const chain = earth.filter((s) => s.known);
    const arcs = [];
    for (let k = 1; k < chain.length; k++) arcs.push([chain[k - 1], chain[k]]);
    const unit = (la, lo) => [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
    const arcPts = arcs.map(([a, b]) => {
      const A = unit(...pinLL(a)), B = unit(...pinLL(b)), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), pts = [];
      const n = Math.max(8, Math.ceil(w * 28));
      for (let i = 0; i <= n; i++) {
        const tt = i / n, s1 = w < 1e-4 ? 1 - tt : Math.sin((1 - tt) * w) / Math.sin(w), s2 = w < 1e-4 ? tt : Math.sin(tt * w) / Math.sin(w), h = 1 + Math.min(0.08, 0.045 * w) * Math.sin(Math.PI * tt);
        pts.push([(A[0] * s1 + B[0] * s2) * h, (A[1] * s1 + B[1] * s2) * h, (A[2] * s1 + B[2] * s2) * h]);
      }
      return pts;
    });

    function frame() {
      t++;
      // camera
      if (!down && !flying && (Math.abs(spinU) > 1e-4 || Math.abs(spinV) > 1e-4)) { v.lon += spinU; v.lat = Math.max(-75 * DEG, Math.min(75 * DEG, v.lat - spinV)); spinU *= 0.92; spinV *= 0.92; }
      if (flying) {
        const dl = ((aim.lon - v.lon + Math.PI * 3) % TAU) - Math.PI, da = aim.lat - v.lat;
        v.lon += dl * 0.14; v.lat += da * 0.14; if (Math.abs(dl) < 1e-3 && Math.abs(da) < 1e-3) { v.lon = aim.lon; v.lat = aim.lat; flying = false; }
      }
      v.lon = ((v.lon + Math.PI) % TAU + TAU) % TAU - Math.PI;
      const key = v.lon.toFixed(4) + "," + v.lat.toFixed(4);
      if (key !== drawn) { paintGlobe(ct, R, v, GLOW); drawn = key; }
      // the Moon: eases to the front when picked, otherwise keeps circling
      const ms = stops[sel] && stops[sel].moon;
      if (ms) { const want = 1.15, d = ((want - moonT + Math.PI * 3) % TAU) - Math.PI; moonT += d * 0.12; } else moonT += 0.004;
      const [oa, ob] = L.orbit, tilt = -0.2, mxr = Math.cos(moonT) * R * oa, myr = Math.sin(moonT) * R * ob;
      const mx = L.cx + mxr * Math.cos(tilt) - myr * Math.sin(tilt), my = L.cy - R * 0.1 + mxr * Math.sin(tilt) + myr * Math.cos(tilt), front = Math.sin(moonT) > 0;
      moonBack.setPosition(mx, my).setVisible(!front); moonFront.setPosition(mx, my).setVisible(front);
      const moonKnown = moonStop && moonStop.known; moonBack.setAlpha(moonKnown ? 1 : 0.55); moonFront.setAlpha(moonKnown ? 1 : 0.55);
      orbitBack.clear(); fx.clear(); fx2.clear();
      for (let k = 0; k < 96; k += 2) {   // dashed orbit, the far half behind the globe
        const a1 = k / 96 * TAU, a2 = (k + 1) / 96 * TAU, P1 = [Math.cos(a1) * R * oa, Math.sin(a1) * R * ob], P2 = [Math.cos(a2) * R * oa, Math.sin(a2) * R * ob];
        const tp = (q) => [L.cx + q[0] * Math.cos(tilt) - q[1] * Math.sin(tilt), L.cy - R * 0.1 + q[0] * Math.sin(tilt) + q[1] * Math.cos(tilt)];
        const [x1, y1] = tp(P1), [x2, y2] = tp(P2), gph = Math.sin(a1) > 0 ? fx : orbitBack;
        gph.lineStyle(1, 0x3fd8b0, Math.sin(a1) > 0 ? 0.35 : 0.18).lineBetween(x1, y1, x2, y2);
      }
      const scr = (q) => { const p = fromWorld(q[0], q[1], q[2], v); return { x: L.cx + p.x * R, y: L.cy - p.y * R, z: p.z, r2: p.x * p.x + p.y * p.y }; };
      // mycelium threads with a pulse of light running along each
      arcPts.forEach((pts, ai) => {
        const sp = pts.map(scr), vis = (p) => p.z >= 0 || p.r2 > 1;
        for (let i = 1; i < sp.length; i++) if (vis(sp[i - 1]) && vis(sp[i])) {
          fx.lineStyle(3, 0x3fd8b0, 0.16).lineBetween(sp[i - 1].x, sp[i - 1].y, sp[i].x, sp[i].y);
          fx.lineStyle(1, 0x9ff8d8, 0.75).lineBetween(sp[i - 1].x, sp[i - 1].y, sp[i].x, sp[i].y);
        }
        const k = Math.floor(((t * 0.006 + ai * 0.37) % 1) * (sp.length - 1)), q = sp[k];
        if (q && vis(q)) { fx.fillStyle(0xffffff, 0.9).fillCircle(q.x, q.y, 1.5); fx.fillStyle(0x9ff8d8, 0.3).fillCircle(q.x, q.y, 3.5); }
      });
      if (moonKnown) {   // a thread from the launch pad up to the Moon
        const lp = scr(unit(MR.GLOBE_MOON.launch.lat * DEG, MR.GLOBE_MOON.launch.lon * DEG));
        if (lp.z > 0) { for (let i = 0; i < 20; i += 2) { const a = i / 20, b = (i + 1) / 20; fx.lineStyle(1, 0xd8a8ff, 0.6).lineBetween(lp.x + (mx - lp.x) * a, lp.y + (my - lp.y) * a - Math.sin(Math.PI * a) * 18, lp.x + (mx - lp.x) * b, lp.y + (my - lp.y) * b - Math.sin(Math.PI * b) * 18); } }
      }
      // pins
      const hits = [], lab = [];
      stops.forEach((s, i) => {
        let x, y, z = 1;
        if (s.moon) { x = mx; y = my; z = front ? 1 : 0.3; }
        else { const [la, lo] = pinLL(s), p = toView(la, lo, v); x = L.cx + p.x * R; y = L.cy - p.y * R; z = p.z; }
        const shown = s.moon ? true : z > 0.02, a = s.moon ? 1 : Math.min(1, z / 0.2);
        if (!shown) { labels[i].setVisible(false); return; }
        const g = fx2, pulse = 0.5 + 0.5 * Math.sin(t * 0.08 + i);
        if (s.moon) { g.fillStyle(0xb070ff, s.known ? 0.9 : 0.4).fillCircle(x + 2, y - 2, 1.5); if (s.known) g.fillStyle(0xb070ff, 0.25 * pulse).fillCircle(x + 2, y - 2, 4); }
        else if (s.pin.portal) {   // a swirling time rift (just a faint shimmer while it's still locked)
          const pa = s.known ? a : a * 0.35;
          for (let r = 0; r < 2; r++) { const rot = t * 0.05 * (r ? -1 : 1), rr = 6 + r * 3; g.lineStyle(1, r ? 0xffc860 : 0xb070ff, 0.75 * pa);
            g.beginPath(); g.arc(x, y, rr, rot, rot + Math.PI * 1.2); g.strokePath(); }
          g.fillStyle(0xb070ff, 0.18 * pa * (0.6 + pulse * 0.4)).fillCircle(x, y, 10);
        }
        if (s.here) { g.fillStyle(0xffd34d, 0.25 * a).fillCircle(x, y, 4 + pulse * 4); g.fillStyle(0xffd34d, a).fillCircle(x, y, 2.6); }
        else if (s.known && !s.moon) { g.fillStyle(0x3fd8b0, 0.35 * a).fillCircle(x, y, 4.5); g.fillStyle(0xe8fff6, a).fillCircle(x, y, 2.2); }
        else if (!s.moon) { g.fillStyle(0x6a8a90, 0.6 * a).fillCircle(x, y, 1.8); }
        if (i === sel) {   // a reticle on the picked town
          const k = (s.moon ? 16 : 9) + (t % 40 < 20 ? 0 : 1); g.lineStyle(1, 0xffd34d, a);
          for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.lineBetween(x + sx * k, y + sy * k, x + sx * (k - 4), y + sy * k); g.lineBetween(x + sx * k, y + sy * k, x + sx * k, y + sy * (k - 4)); }
        }
        const hr = s.moon ? 16 : 12; hits.push({ i, x, y, w: hr, h: hr, d: (p) => Math.hypot(p.x - x, p.y - y) });
        lab.push({ i, s, x, y, a, z });
      });
      // labels, pushed out from the globe's centre, kept from overlapping, with thin leader lines
      lab.forEach((q) => {
        let dx = q.x - L.cx, dy = q.y - L.cy; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; if (dl < 6) { dx = 1; dy = 0; }
        if (q.s.moon) { dx = 1; dy = 0; }
        const str = q.s.known ? q.s.name : "???", w = MR.UI.measure(str, "small"), off = q.s.moon ? 16 : 14;
        q.str = str; q.w = w; q.right = dx >= -0.15; q.ax = q.x + dx * off; q.ay = q.y + dy * off * 0.6 - 4;
        q.lx = q.right ? q.ax : q.ax - w; q.ly = q.ay;
        if (q.right && q.lx + w > L.labelMaxX) { q.right = false; q.lx = q.x - off - w; }   // no room: put it on the other side
        else if (!q.right && q.lx < 4) { q.right = true; q.lx = q.x + off; }
        q.lx = Math.max(4, Math.min(L.labelMaxX - w, q.lx)); q.ly = Math.max(L.tall ? 40 : 26, Math.min(L.labelMaxY - 10, q.ly));
      });
      for (let pass = 0; pass < 4; pass++) {
        lab.sort((a, b) => a.ly - b.ly);
        for (let m = 1; m < lab.length; m++) for (let n = 0; n < m; n++) {
          const A = lab[n], B = lab[m];
          if (B.lx < A.lx + A.w + 3 && A.lx < B.lx + B.w + 3 && B.ly - A.ly < 11) B.ly = Math.min(L.labelMaxY - 10, A.ly + 11);
        }
      }
      lab.forEach((q) => {
        const T = labels[q.i], selq = q.i === sel;
        T.setVisible(true).setText(q.str).setPosition(Math.round(q.lx), Math.round(q.ly)).setAlpha(q.a);
        const col = selq ? 0xffd34d : q.s.here ? 0xffe9a0 : q.s.known ? 0xd8fff0 : 0x6a8a90; if (T._c !== col) { T._c = col; T.setColor(col); }
        const ex = q.lx + (q.right ? -1 : q.w + 1), ey = q.ly + 5;
        fx2.lineStyle(1, selq ? 0xffd34d : 0x3fd8b0, (selq ? 0.9 : 0.45) * q.a).lineBetween(q.x, q.y, ex, ey);
        if (selq) fx2.fillStyle(0x041218, 0.7).fillRect(q.lx - 2, q.ly - 1, q.w + 4, 11);
        hits.push({ i: q.i, x: q.lx + q.w / 2, y: q.ly + 5, w: q.w / 2 + 4, h: 8, d: (p) => Math.abs(p.y - (q.ly + 5)) });
      });
      lastHits = hits;
    }

    // run until a pick or a cancel
    MR.Audio.sfx("whoosh");
    MR.Input.clear(); MR.UI.tapped = false;
    await MR.Wait.frame();
    while (result === undefined && !picked) {
      frame();
      const n = { up: MR.Input.repeat("up"), down: MR.Input.repeat("down"), left: MR.Input.repeat("left"), right: MR.Input.repeat("right") };
      for (const d of ["up", "down", "left", "right"]) if (n[d]) { step(d); break; }
      if (MR.Input.pressed.a || MR.Input.pressed.start) { if (stops[sel].open && !stops[sel].here) result = stops[sel]; else MR.Audio.sfx("bump"); }
      else if (MR.Input.pressed.b) { result = null; }
      await MR.Wait.frame();
    }
    if (result === undefined) result = null;
    scene.input.off("pointermove", onMove); scene.input.off("pointerup", onUp);
    MR.Globe.state = null;
    if (!result) { MR.Audio.sfx("cancel"); cont.destroy(); MR.Input.clear(); MR.UI.tapped = false; return null; }
    // dive into the picked town: the globe swells toward it while the light floods in
    MR.Audio.sfx("evolve"); focus(result); pc.setVisible(false); labelLayer.setVisible(false);
    const tgt = result.moon ? moonFront : globe;
    MR.tween(scene, { targets: tgt, scale: result.moon ? 4 : 2.6, duration: 650, ease: "Cubic.In" });
    MR.fade(1, 650, 0xc8fff0);
    const end = performance.now() + 680; while (performance.now() < end) { frame(); await MR.Wait.frame(); }
    cont.destroy(); MR.Input.clear(); MR.UI.tapped = false;
    return result;
  }
  return { open, surface, layout, nav, keyStep, listOrder, state: null, _paint: paintGlobe };
})();
