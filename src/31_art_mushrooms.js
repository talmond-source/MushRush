// Battle sprites for every species stage, painted in code (no image files): 128x128 pixel art.
// Each species is drawn from its own field marks (see the notes on each painter) with a small patch of its real substrate.
// Lighting: one light from the upper left, a 6-tone hue-shifted ramp per colour, ordered dithering between tones,
// soft occlusion where parts meet, and a coloured outline. Real art in art/species/<id>_<stage>_front.png still wins.
MR.ArtMush = (() => {
  const { P, hex, hash } = MR.Pix;
  const S = 128, CX = 64, G = 118;                       // canvas, centre line, ground line
  const LX = -0.48, LY = -0.62, LZ = 0.62;               // light direction (normalised below)
  const LN = Math.hypot(LX, LY, LZ), lx = LX / LN, ly = LY / LN, lz = LZ / LN;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

  // ---------- colour ----------
  const rgb2hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const hsl2rgb = ([h, s, l]) => { if (!s) return [l * 255, l * 255, l * 255].map(Math.round); const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)); };
  const RAMPS = new Map();
  // 6 tones, darkest to lightest. Shadows drift toward blue-violet and gain saturation; highlights drift toward warm yellow.
  function ramp(col) {
    if (RAMPS.has(col)) return RAMPS.get(col);
    const [h, s, l] = rgb2hsl(hex(col)), out = [];
    const steps = [-0.36, -0.22, -0.1, 0, 0.1, 0.2];
    // shadows lean slightly toward violet (warm colours) or blue-grey (pale, unsaturated colours: no pink whites);
    // highlights lean slightly toward warm yellow
    const C_ = hex(col), pale = Math.max(...C_) - Math.min(...C_) < 34 && l > 0.7, sh = pale ? 0.6 : 0.76;
    const toward = (a, b, f) => { let d = b - a; if (d > 0.5) d -= 1; if (d < -0.5) d += 1; return (a + d * f + 1) % 1; };
    for (const k of steps) {
      const hh = k < 0 ? (pale ? sh : toward(h, sh, Math.min(0.18, -k * 0.45))) : toward(h, 0.14, Math.min(0.1, k * 0.35));
      const ss = MR.clamp(k < 0 ? (pale ? 0.05 + -k * 0.22 : s * (1 + -k * 0.35)) : s * (1 - k * 0.6), 0, 1);
      const ll = MR.clamp(k < 0 ? l * (1 + k * 1.15) : l + (1 - l) * k * 1.7, 0.03, 0.98);
      out.push(hsl2rgb([hh, ss, ll]));
    }
    RAMPS.set(col, out); return out;
  }
  const tone = (col, i) => ramp(col)[MR.clamp(i, 0, 5)];
  const H = (col, i) => MR.Pix.toHex(tone(col, i));

  // ---------- lighting ----------
  // n = surface normal (nx right, ny down, nz toward viewer). Returns a ramp colour with dithered transitions.
  function lit(col, nx, ny, nz, x, y, o = {}) {
    let d = -(nx * lx + ny * ly) * 1 + nz * lz;                 // our ny points down, light comes from above
    d = nx * lx + ny * ly + nz * lz;
    let I = 0.28 + 0.72 * Math.max(0, d) + (o.amb || 0);
    if (o.spec) I += Math.pow(Math.max(0, d), 18) * o.spec;
    if (o.occ) I -= o.occ;
    const v = MR.clamp(I, 0, 1.25) * 4.4 + (o.bias || 0) - 0.2;
    const i = Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.9);
    return tone(col, MR.clamp(i, 0, 5));
  }

  // ---------- primitives (all draw onto a MR.Pix.P) ----------
  // ellipsoid: (cx, cy) centre, rx/ry radii on screen, depth = z-flattening. o.clip(x,y), o.top/o.bottom halves, o.tex(x,y,nx,ny) -> colour override
  function blob(p, cx, cy, rx, ry, col, o = {}) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = nx * nx + ny * ny; if (r > 1) continue;
      if (o.top && y + 0.5 > cy) continue; if (o.bottom && y + 0.5 < cy) continue; if (o.clip && !o.clip(x, y, nx, ny)) continue;
      let nz = Math.sqrt(1 - r) * (o.depth ?? 1), c = o.col ? o.col(x, y, nx, ny) : col;
      const n = Math.hypot(nx, ny * (o.squash ?? 1), nz) || 1;
      p.set(x, y, lit(c, nx / n, ny * (o.squash ?? 1) / n, nz / n, x, y, o), o.alpha || 255, o.tag || 1);
    }
  }
  // cylinder / tapered stem: widths w0 at y0 and w1 at y1, optional lean and bulge(t)->extra width
  function stem(p, cx, y0, y1, w0, w1, col, o = {}) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const t = (y - y0) / Math.max(1, y1 - y0), w = (w0 + (w1 - w0) * t + (o.bulge ? o.bulge(t) : 0)) / 2, c0 = cx + (o.lean || 0) * t;
      for (let x = Math.floor(c0 - w); x <= Math.ceil(c0 + w); x++) {
        const nx = (x + 0.5 - c0) / (w + 0.01); if (Math.abs(nx) > 1) continue;
        const c = o.col ? o.col(x, y, nx, t) : col, occ = o.occTop ? Math.max(0, 1 - t / o.occTop) * 0.45 : 0;
        p.set(x, y, lit(c, nx, -0.05, Math.sqrt(Math.max(0, 1 - nx * nx)), x, y, { occ, amb: o.amb }), 255, o.tag || 1);
      }
    }
  }
  function poly(p, pts, col, o = {}) {   // flat-ish polygon with a gentle gradient (used for rays, lobes, etc.)
    const ys = pts.map((q) => q[1]), xs = pts.map((q) => q[0]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    const cxp = (Math.min(...xs) + Math.max(...xs)) / 2, cyp = (y0 + y1) / 2, hw = (Math.max(...xs) - Math.min(...xs)) / 2 + 0.01, hh = (y1 - y0) / 2 + 0.01;
    for (let y = y0; y <= y1; y++) {
      const nodes = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi < y + 0.5 && yj >= y + 0.5) || (yj < y + 0.5 && yi >= y + 0.5)) nodes.push(xi + ((y + 0.5 - yi) / (yj - yi)) * (xj - xi)); }
      nodes.sort((a, b) => a - b);
      for (let k = 0; k < nodes.length; k += 2) for (let x = Math.ceil(nodes[k] - 0.5); x < nodes[k + 1] - 0.5; x++) {
        const nx = ((x - cxp) / hw) * (o.curve ?? 0.6), ny = ((y - cyp) / hh) * (o.curve ?? 0.6), nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
        p.set(x, y, lit(o.col ? o.col(x, y) : col, nx, ny + (o.tilt || 0), nz, x, y, o), o.alpha || 255, o.tag || 1);
      }
    }
  }
  const px = (p, x, y, c, a = 255) => p.set(Math.round(x), Math.round(y), typeof c === "string" ? hex(c) : c, a, 1);
  function line(p, x0, y0, x1, y1, c, o = {}) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), cc = typeof c === "string" ? hex(c) : c;
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let a = 0; a < (o.w || 1); a++) { if (o.only && !p.filled(x + a, y)) continue; p.set(x + a, y, cc, o.alpha || 255, o.tag || 1); } }
  }
  // darken already-painted pixels (occlusion, cast shadow)
  function shade(p, x, y, k) { const c = p.get(x, y); if (c) p.set(x, y, [c[0] * k, c[1] * k, c[2] * k], c[3]); }
  function shadeEllipse(p, cx, cy, rx, ry, k) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1 && BAYER[(y & 3) * 4 + (x & 3)] < 1 - d * 0.6) shade(p, x, y, k); } }

  // ---------- substrates ----------
  function soil(p, cx = CX, w = 92, o = {}) {
    // humus mound with leaf litter: dark soil, a few fallen leaves and needles
    blob(p, cx, G + 2, w / 2, 9, o.col || "#5b412b", { top: true, depth: 0.5 });
    const leaves = o.leaves ?? ["#b8662a", "#d39a3a", "#8a4a26", "#c88a2e"];
    for (let i = 0; i < (o.n ?? 9); i++) {
      const x = cx - w / 2 + 6 + hash(i, 11) * (w - 12), y = G - 2 + hash(i, 12) * 7, ang = hash(i, 13) * Math.PI, c = leaves[i % leaves.length];
      for (let k = -3; k <= 3; k++) { const ww = 2 - Math.abs(k) * 0.5; for (let j = -ww; j <= ww; j++) px(p, x + Math.cos(ang) * k - Math.sin(ang) * j, y + Math.sin(ang) * k * 0.45 + Math.cos(ang) * j * 0.45, tone(c, 2 + (j > 0 ? -1 : 1))); }
    }
    for (let i = 0; i < 14; i++) { const x = cx - w / 2 + hash(i, 21) * w, y = G + 1 + hash(i, 22) * 5; line(p, x, y, x + 4 * (hash(i, 23) - 0.5) * 2, y - 1, tone("#7a5a36", 3)); }
  }
  function moss(p, cx = CX, w = 80, col = "#5f8f3a") {
    for (let i = 0; i < w; i += 3) { const x = cx - w / 2 + i, h = 3 + hash(i, 31) * 5, ry = 3 + hash(i, 32) * 2;
      blob(p, x, G - h * 0.4, 3.2, ry, hash(i, 33) > 0.5 ? col : "#7aa84a", { depth: 0.8 });
      if (hash(i, 34) > 0.6) line(p, x, G - h, x + 1, G - h - 3, tone("#8fbf5a", 4)); }
  }
  // a log seen end-on/at an angle. kind: "oak" (furrowed dark bark), "birch" (white, black lenticels), "hemlock" (red-brown scaly)
  function log(p, x0, y0, x1, y1, kind = "oak") {
    const bark = kind === "birch" ? "#ece8df" : kind === "hemlock" ? "#6e3f2a" : "#5e4330";
    const w = x1 - x0, h = y1 - y0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const nx = ((x - x0) / w) * 2 - 1, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      let c = bark;
      if (kind === "oak") { const k = (x + Math.floor(hash(Math.floor(y / 7), Math.floor(x / 5)) * 3)) % 6; c = k === 0 ? "#3a291c" : k === 1 ? "#4c3626" : k === 3 && hash(x, Math.floor(y / 3)) > 0.6 ? "#6e5340" : bark; }
      if (kind === "hemlock" && ((y + Math.floor(hash(Math.floor(x / 5), 1) * 6)) % 7 === 0)) c = "#4a2a1c";
      p.set(x, y, lit(c, nx * 0.9, 0, nz, x, y), y0 <= 6 && y < 30 ? Math.round(255 * Math.pow(y / 30, 1.5)) : 255, 1);   // standing trunks fade out upward
    }
    if (kind === "birch") for (let i = 0; i < 18; i++) { const x = x0 + 2 + hash(i, 41) * (w - 6), y = y0 + (y0 <= 2 ? 22 : 3) + hash(i, 42) * (h - (y0 <= 2 ? 26 : 6)), l = 3 + hash(i, 43) * 6; line(p, x, y, x + l, y, "#2a2522"); if (hash(i, 44) > 0.5) line(p, x + 1, y + 1, x + l - 2, y + 1, "#5a524c"); }
  }
  // a fallen log lying left-right with its sawn end showing on the right (for wood-rotters that sit on top)
  function lyingLog(p, x0, x1, yc, r, kind = "oak") {
    const bark = kind === "birch" ? "#ece8df" : "#5e4330";
    for (let x = x0; x <= x1; x++) for (let y = yc - r; y <= yc + r; y++) {
      const ny = (y - yc) / r; const c = kind === "oak" && hash(Math.floor(x / 9), Math.floor(y / 3)) > 0.65 ? "#4a3424" : bark;
      p.set(x, y, lit(c, 0, ny, Math.sqrt(Math.max(0, 1 - ny * ny)), x, y), 255, 1);
    }
    blob(p, x1, yc, r * 0.45, r, "#c9a06a", { depth: 0.3, col: (x, y, nx, ny) => (Math.floor(Math.hypot(nx * 2.2, ny) * 5) % 2 ? "#b88c56" : "#d2ab74") });
  }

  // bracket: a shelf fungus growing out of a trunk toward the viewer, seen from a little below so both the top surface (an arch)
  // and the fertile underside (pores or gills, a flattened half-ellipse) show. o.zone(f, ang) -> colour for the top by distance
  // from the attachment (f 0..1); o.gills = draw radiating gills converging on the attachment point; o.wave = wavy margin.
  function bracket(p, cx, y, rx, h, col, o = {}) {
    const under = o.under || "#f2ead6", uh = h * (o.uh ?? 0.42), wave = o.wave ?? 0.05, seed = o.seed || 0;
    const edge = (ang) => 1 + Math.sin(ang * (o.lobes || 6) + seed) * wave;
    // underside
    for (let yy = Math.floor(y); yy <= y + uh + 1; yy++) for (let xx = Math.floor(cx - rx * 1.1); xx <= cx + rx * 1.1; xx++) {
      const nx = (xx + 0.5 - cx) / rx, ny = (yy + 0.5 - y) / uh, ang = Math.atan2(-ny, nx), r = Math.hypot(nx, ny);
      if (ny < 0 || r > edge(ang) * 0.96) continue;
      let k = 3 - Math.round(r * 1.2);
      if (o.gills) { const a2 = Math.atan2(yy - (y - uh * 0.6), xx - cx); if (Math.floor(a2 * (o.gillN || 34)) % 2) k -= 1; }
      else if ((xx + (yy % 2)) % 2 === 0 && r < 0.9) k -= 1;                  // pores
      p.set(xx, yy, tone(under, k), 255, 1);
    }
    // top surface
    for (let yy = Math.floor(y - h * 1.1); yy <= y; yy++) for (let xx = Math.floor(cx - rx * 1.1); xx <= cx + rx * 1.1; xx++) {
      const nx = (xx + 0.5 - cx) / rx, ny = (yy + 0.5 - y) / h, ang = Math.atan2(-ny, nx), r = Math.hypot(nx, ny), e = edge(ang);
      if (ny > 0 || r > e) continue;
      const f = r / e, nz = Math.sqrt(Math.max(0.05, 1 - f * f)) * (o.depth ?? 0.7), n = Math.hypot(nx, ny, nz);
      const c = o.zone ? o.zone(f, ang, xx, yy) : col;
      p.set(xx, yy, lit(c, nx / n, ny / n, nz / n, xx, yy, { spec: o.spec, bias: o.bias }), 255, 1);
    }
  }
  // a standing trunk filling the back of the scene: bark texture by kind
  function trunk(p, x0, x1, kind = "oak") { log(p, x0, 0, x1, G + 2, kind); }

  // ---------- reusable mushroom parts ----------
  // gilled underside seen from slightly below: a flattened half-ellipse with radial gill lines converging on the stem
  function gills(p, cx, cy, rx, ry, col, o = {}) {
    blob(p, cx, cy, rx, ry, col, { bottom: true, depth: 0.25, bias: -0.6 });
    const n = Math.floor(rx * 1.1);
    for (let i = 0; i <= n; i++) { const t = i / n, x = cx - rx + t * rx * 2; const yb = cy + Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) * ry;
      line(p, x, cy + 1, cx + (x - cx) * (o.decurrent ? 0.1 : 0.32), yb - (o.decurrent ? -4 : 0.5), tone(col, i % 2 ? 1 : 2), { only: !o.decurrent });
      if (o.glow && i % 2) line(p, x, cy + 1, cx + (x - cx) * 0.32, yb - 1, hex(o.glow), { only: true, alpha: 90 }); }
  }
  function pores(p, cx, cy, rx, ry, col) {
    blob(p, cx, cy, rx, ry, col, { bottom: true, depth: 0.3, bias: -0.3 });
    for (let y = Math.floor(cy) + 1; y < cy + ry; y += 2) for (let x = Math.floor(cx - rx); x < cx + rx; x += 2) if (p.filled(x, y) && ((x / 2 + y / 2) | 0) % 2) px(p, x + (y % 4 ? 1 : 0), y, tone(col, 1));
  }
  function cap(p, cx, rimY, rx, h, col, o = {}) {           // domed cap: upper half-ellipsoid sitting on rimY
    blob(p, cx, rimY, rx, h, col, Object.assign({ top: true, depth: o.depth ?? 0.9, spec: o.spec }, o));
  }
  function warts(p, cx, rimY, rx, h, n, col, seed = 1) {
    for (let i = 0; i < n; i++) { const a = 0.15 + hash(i, seed) * (Math.PI - 0.3), rr = 0.18 + hash(i, seed + 1) * 0.72;
      const x = cx + Math.cos(a) * rx * rr, y = rimY - Math.sin(a) * h * rr * 0.98; const s = 1.4 + hash(i, seed + 2) * 1.8;
      if (!p.filled(Math.round(x), Math.round(y))) continue; blob(p, x, y, s, s * 0.75, col, { depth: 1 }); }
  }
  function ring(p, cx, y, w, col, o = {}) {                 // skirt-like ring on the stem
    blob(p, cx, y, w, o.h || 3.2, col, { depth: 0.8 });
    for (let x = cx - w + 1; x < cx + w; x += 2) line(p, x, y + 1, x + (x - cx) * 0.15, y + (o.drop || 5), tone(col, 2), { alpha: 255 });
  }
  function sheen(p, x0, y0, x1, y1, a = 150) { line(p, x0, y0, x1, y1, [255, 255, 255], { only: true, alpha: a }); }
  function droplet(p, x, y, col) { blob(p, x, y, 2.2, 3, col, { depth: 1, spec: 1.2 }); px(p, x - 1, y - 1, [255, 255, 255]); }

  // ---------- species painters (field marks in the comments) ----------
  const D = {};

  // King Bolete (Boletus edulis group): bun-shaped smooth brown cap, sponge-like pores (white when young -> yellow -> olive),
  // fat club-shaped pale stem with a fine white net (reticulation) on its upper part. No gills, no ring.
  D.king_bolete = (p, st) => {
    soil(p, CX, 100);
    const sc = [0.62, 0.82, 1][st], capRx = [24, 34, 44][st] , capH = [18, 21, 24][st], stemH = [30, 40, 48][st], stemW = [36, 30, 28][st];
    const rimY = G - stemH * 0.86, poreCol = ["#f1ead4", "#e3d27a", "#b9b05a"][st];
    stem(p, CX, rimY - 2, G - 1, stemW * 0.62, stemW, "#e9dcbc", { bulge: (t) => Math.sin(t * Math.PI) * stemW * 0.35, occTop: 0.25,
      col: (x, y, nx, t) => (t < 0.7 && ((x * 3 + y * 2) % 7 === 0 || (x * 2 - y * 3) % 7 === 0) ? "#fbf6e8" : "#e4d4ae") });
    pores(p, CX, rimY, capRx * 0.94, 5 + st * 1.5, poreCol);
    cap(p, CX, rimY, capRx, capH, ["#a06a3a", "#8e5a2e", "#7a4a26"][st], { depth: 0.85, spec: 0.35 });
    sheen(p, CX - capRx * 0.5, rimY - capH * 0.72, CX - capRx * 0.15, rimY - capH * 0.92, 90);
    for (let i = 0; i < 8 * sc; i++) px(p, CX - capRx * 0.7 + hash(i, 5) * capRx * 1.4, rimY - 3 - hash(i, 6) * capH * 0.8, tone("#7a4a26", 1));   // slug nibbles
  };

  // Chicken of the Woods (Laetiporus sulphureus): bright orange overlapping shelves with wavy sulphur-yellow margins, a yellow pore
  // surface underneath (no gills), growing in tiers from oak. Young = lumpy knobs.
  D.chicken_woods = (p, st) => {
    trunk(p, 30, 98, "oak"); soil(p, CX, 120, { n: 6 });
    if (st === 0) {
      const lumps = [[54, 76, 16, 13], [72, 70, 14, 12], [62, 94, 17, 13], [80, 90, 11, 10], [48, 58, 10, 9]];
      for (const [x, y, rx, ry] of lumps) blob(p, x, y, rx, ry, "#f29a26", { col: (xx, yy, nx, ny) => (nx * nx + ny * ny > 0.6 ? "#ffd94a" : hash(xx, yy) > 0.9 ? "#e8861c" : "#f29a26") });
      return;
    }
    const tiers = st === 1 ? [[60, 52, 34, 16], [66, 88, 38, 17]] : [[46, 36, 30, 13], [82, 46, 30, 13], [62, 66, 46, 18], [58, 98, 52, 19]];
    for (const [x, y, rx, h] of tiers) bracket(p, x, y, rx, h, "#f27c16", { under: "#ffe04a", wave: 0.07, lobes: 5, seed: y, uh: 0.36,
      zone: (f, ang) => { const z = f + Math.sin(ang * 11) * 0.025; return z > 0.84 ? "#ffd63c" : z > 0.64 ? "#f9a22c" : "#ef7512"; } });
  };

    // Honey Mushroom (Armillaria): black "bootlace" rhizomorphs under bark; clusters of honey-coloured caps with fine dark hairy
  // scales concentrated at the centre, whitish gills, a ring on the stem, stems fused at the base on wood. The mycelium in the wood
  // glows faintly (foxfire); the mushrooms themselves don't.
  D.honey_mushroom = (p, st) => {
    if (st === 0) {
      lyingLog(p, 6, 118, 96, 22, "oak");
      for (let y = 78; y < 116; y++) for (let x = 8; x < 112; x++) if (hash(x, y, 3) > 0.995) blob(p, x, y, 4, 2, "#a8ff7a", { alpha: 60, depth: 0.2 });   // foxfire
      const branch = (x, y, a, len, d) => { if (d > 5 || len < 4) { blob(p, x, y, 2.2, 2.2, "#e8c56a"); return; }
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.6; line(p, x, y, x2, y2, "#1f1612", { w: d < 2 ? 3 : 2 }); line(p, x, y - 1, x2, y2 - 1, "#4a382c");
        branch(x2, y2, a - 0.5 + hash(d, x | 0) * 0.4, len * 0.78, d + 1); branch(x2, y2, a + 0.45 - hash(d, y | 0) * 0.3, len * 0.7, d + 1); };
      branch(30, 92, -0.25, 22, 0); branch(60, 100, 0.15, 20, 1); branch(44, 108, -0.1, 18, 1);
      return;
    }
    lyingLog(p, 4, 124, 112, 10, "oak");
    for (let x = 10; x < 120; x += 7) blob(p, x + hash(x, 1) * 4, 112 + hash(x, 2) * 6, 3, 1.4, "#a8ff7a", { alpha: 70, depth: 0.2 });
    // a tuft: stems fused at a common base on the wood, caps overlapping
    const n = st === 1 ? 5 : 8, q = [], spread = st === 1 ? 54 : 92;
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; q.push({ x: CX + t * spread + (hash(i, 9) - 0.5) * 6, h: (st === 1 ? 34 : 44) + (1 - Math.abs(t) * 1.5) * 26 + hash(i, 3) * 8, r: (st === 1 ? 12 : 16) + hash(i, 4) * 5, open: st === 2 || hash(i, 5) > 0.6 }); }
    q.sort((a, b) => a.h - b.h);
    const base = 104;
    for (const m of q) {
      const top = base - m.h, bx = CX + (m.x - CX) * 0.2;
      stem(p, m.x, top, base, 5, 9, "#e8d2a0", { lean: bx - m.x, occTop: 0.18, col: (x, y, nx, t) => (t > 0.5 ? (hash(x, y) > 0.5 ? "#a8824e" : "#bf9a62") : hash(x, y) > 0.8 ? "#d6bc88" : "#ead7a8") });
      ring(p, m.x + (bx - m.x) * 0.18, top + 7, 5.5, "#f6ecd2", { drop: 3, h: 2.4 });
      if (m.open) gills(p, m.x, top, m.r * 0.92, m.r * 0.22, "#efe0bc");
      cap(p, m.x, top + (m.open ? 0 : 2), m.r, m.r * (m.open ? 0.42 : 0.7), "#d29a3c", { depth: 0.8, spec: 0.2,
        col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.3 ? "#9a6426" : Math.hypot(nx, ny) > 0.88 ? "#e4b45a" : "#d29a3c") });
      for (let k = 0; k < 22; k++) { const a = 0.2 + hash(k, m.x | 0) * (Math.PI - 0.4), rr = Math.sqrt(hash(k, 7 + m.h | 0)) * 0.7; const x = m.x + Math.cos(a) * m.r * rr, y = top - Math.sin(a) * m.r * 0.4 * rr - 1;
        if (p.filled(x | 0, y | 0)) px(p, x, y, tone("#6a4422", rr < 0.35 ? 0 : 1)); }   // dark hair-like scales, densest at the centre
    }
  };
  // Fly Agaric, American yellow-orange (Amanita muscaria var. guessowii): yellow-orange cap studded with cream warts (universal-veil
  // remnants), white free gills, white stem with a skirt-like ring, bulbous base wrapped in concentric rings of veil tissue.
  // Button: an egg still wrapped in warty veil.
  D.fly_agaric = (p, st) => {
    soil(p, CX, 98, { leaves: ["#d0a03a", "#8a4a26", "#e2c060"] });
    if (st === 0) {
      blob(p, CX, G - 26, 22, 25, "#f7efd6", { depth: 1 });
      blob(p, CX, G - 36, 17, 13, "#f2a12b", { top: true, depth: 0.9, clip: (x, y) => p.filled(x, y) });
      warts(p, CX, G - 30, 19, 22, 30, "#fbf3dc", 3);
      for (let k = 0; k < 3; k++) line(p, CX - 16 + k * 2, G - 8 - k * 4, CX + 16 - k * 2, G - 8 - k * 4, tone("#f7efd6", 1), { only: true });
      return;
    }
    const rimY = G - 52;
    stem(p, CX, rimY, G - 10, 13, 17, "#fbf6e6", { occTop: 0.2, col: (x, y, nx, t) => (hash(x, y) > 0.92 ? "#e8dfc4" : "#fbf6e6") });
    blob(p, CX, G - 9, 16, 11, "#f7f0dc", { depth: 1, col: (x, y) => ((y - (G - 9)) % 3 === 0 && y > G - 12 ? "#d9ccaa" : "#f7f0dc") });   // bulb with rings
    ring(p, CX, rimY + 12, 12, "#fdf9ee", { drop: 7 });
    gills(p, CX, rimY, 40, 6, "#fbf6e6");
    cap(p, CX, rimY, 44, 17, "#f2a12b", { depth: 0.7, spec: 0.3, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.45 ? "#e88c1c" : Math.hypot(nx, ny) > 0.9 ? "#f7c25a" : "#f2a12b") });
    warts(p, CX, rimY, 42, 16, 40, "#fbf3dc", 5);
  };

  // Destroying Angel (Amanita bisporigera): entirely pure white: cap, free gills, skirt-like ring and a big sac-like volva cupping
  // the base. Deadly. Egg: a smooth white egg half-buried in the litter.
  D.destroying_angel = (p, st) => {
    soil(p, CX, 96, { leaves: ["#8a4a26", "#b8662a", "#5a3a22"] });
    if (st === 0) { blob(p, CX, G - 22, 19, 22, "#fbfaf6", { depth: 1, spec: 0.3 }); line(p, CX - 6, G - 36, CX - 2, G - 40, [255, 255, 255], { only: true }); return; }
    const rimY = G - 62;
    stem(p, CX, rimY, G - 10, 6, 8, "#fdfdfa", { occTop: 0.18, col: (x, y) => (hash(x, y) > 0.9 ? "#efeee8" : "#fdfdfa") });
    poly(p, [[CX - 13, G - 2], [CX - 10, G - 20], [CX - 5, G - 14], [CX, G - 22], [CX + 5, G - 14], [CX + 10, G - 20], [CX + 13, G - 2]], "#f4f2ea");   // volva sac
    ring(p, CX, rimY + 10, 8, "#ffffff", { drop: 7 });
    gills(p, CX, rimY, 30, 5, "#fbfbf7");
    cap(p, CX, rimY, 33, 22, "#fbfaf6", { depth: 0.8, spec: 0.4 });
  };

  // Oyster (Pleurotus ostreatus): overlapping shelf-like fans, grey-brown to blue-grey, white gills running down onto a short
  // off-centre stem, on hardwood. Pins: tight clusters of tiny caps.
  const oysterFans = (p, n, scale, capCol, gillCol, o = {}) => {
    trunk(p, 36, 92, o.wood || "oak"); soil(p, CX, 120, { n: 5 });
    const spots = [[64, 30], [44, 56], [84, 54], [64, 80], [42, 100], [86, 98], [64, 110]].slice(0, n);
    spots.sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < spots.length; i++) { const [x, y] = spots[i], rx = (22 + hash(i, 1) * 8) * scale + 6;
      bracket(p, x, y, rx, rx * 0.55, capCol, { under: gillCol, gills: true, gillN: 30, wave: o.ruffle ? 0.06 : 0.04, lobes: o.ruffle ? 7 : 4, seed: i, uh: 0.5, depth: 0.8,
        zone: (f) => (f > 0.9 ? MR.Pix.toHex(tone(capCol, o.ruffle ? 4 : 3)) : f < 0.3 ? MR.Pix.toHex(tone(capCol, 2)) : capCol) });
      if (o.glow) for (let k = -5; k <= 5; k++) line(p, x, y + 1, x + k * rx * 0.17, y + rx * 0.26, hex(o.glow), { only: true, alpha: 120 }); }
  };
  D.oyster = (p, st) => oysterFans(p, st ? 5 : 3, st ? 1 : 0.55, "#8e98a6", "#f2efe6");

  // Turkey Tail (Trametes versicolor): thin, leathery, velvety fans in overlapping rosettes with sharply contrasting concentric
  // zones (browns, blue-greys, tans) and a pale margin; white pore surface underneath (no gills).
  D.turkey_tail = (p) => {
    lyingLog(p, 0, 124, 104, 16, "oak");
    const Z = ["#f3ece0", "#5a4636", "#a89272", "#3c4b66", "#c8b48c", "#6b5444", "#8c96a8", "#2f3a52"];
    const fans = [[30, 92, 26], [62, 90, 30], [94, 92, 24], [44, 76, 24], [78, 74, 26], [60, 62, 20]];
    fans.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of fans) bracket(p, x, y, r, r * 0.6, "#6b5444", { under: "#f6f0e4", uh: 0.18, wave: 0.07, lobes: 8, seed: x, depth: 0.4, bias: 0.2,
      zone: (f, ang) => Z[MR.clamp(Math.floor((1 - f + Math.sin(ang * 9) * 0.02) * 10), 0, 7)] });
  };

    // Hemlock Reishi (Ganoderma tsugae): fan-shaped cap with a hard lacquered red-mahogany crust, a growing white-to-yellow margin,
  // white pores, lateral stem; on hemlock. Young: an antler-like knob with a white growing tip.
  D.hemlock_reishi = (p, st) => {
    log(p, 2, 4, 30, G, "hemlock"); moss(p, 80, 70);
    if (st === 0) {
      stem(p, 46, 70, 98, 10, 13, "#9a2a1a", { lean: -6 }); blob(p, 52, 68, 12, 10, "#a8331c", { col: (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? "#f2e4b8" : "#a8331c"), spec: 0.8 });
      stem(p, 72, 84, 104, 7, 9, "#9a2a1a", { lean: 4 }); blob(p, 74, 82, 8, 7, "#a8331c", { col: (x, y, nx, ny) => (nx * nx + ny * ny > 0.5 ? "#f6eed2" : "#a8331c"), spec: 0.8 });
      sheen(p, 46, 64, 50, 62); return;
    }
    stem(p, 36, 72, 80, 8, 9, "#5a1a10");
    blob(p, 62, 70, 40, 7, "#f2ead6", { bottom: true, depth: 0.2 });
    cap(p, 62, 70, 42, 26, "#8a2616", { depth: 0.6, spec: 1.1, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny * 1.1) + Math.sin(nx * 10) * 0.02; return d > 0.9 ? "#f0d27a" : d > 0.82 ? "#c84a1c" : d > 0.55 ? "#8a2616" : "#6a1c10"; } });
    sheen(p, 40, 56, 58, 48, 170); sheen(p, 70, 50, 80, 49, 110);
  };

  // Tinder Conk (Fomes excavatus): woody, hoof-shaped, grey crust with concentric ridges (yearly growth), brown pore surface; on birch.
  const hoof = (p, colTop, bands, pore, o = {}) => {
    log(p, 2, 2, 32, G, "birch"); soil(p, 30, 64, { n: 4, leaves: ["#d0a03a", "#b8662a"] });
    for (const [cy, rx, ry] of o.two ? [[46, 44, 22], [88, 36, 18]] : [[60, 48, 26]]) {
      blob(p, 30, cy + ry * 0.55, rx * 0.86, 4, pore, { bottom: true, depth: 0.2, clip: (x) => x > 30 });
      blob(p, 30, cy, rx, ry, colTop, { clip: (x, y) => x > 30 && y < cy + ry * 0.55, depth: 0.9,
        col: (x, y, nx, ny) => { const k = Math.floor((1 - Math.hypot(nx, ny * 1.15)) * 9); return bands[(k + 99) % bands.length]; } });
      for (let k = 1; k < 5; k++) { const f = 1 - k * 0.18; for (let x = 31; x < 30 + rx * f; x++) { const y = cy + ry * f * Math.sqrt(Math.max(0, 1 - ((x - 30) / (rx * f)) ** 2)) * 0.55; px(p, x, y, tone(colTop, 0)); } }
      if (o.ember) for (let x = 34; x < 30 + rx * 0.8; x += 2) px(p, x, cy + ry * 0.56, hex(o.ember), 220);
    }
  };
  D.tinder_conk = (p) => hoof(p, "#8b8681", ["#7a756f", "#9c968e", "#6a655f", "#b4aea4"], "#a07850");

  // Lion's Mane (Hericium erinaceus): a single white clump of long dangling icicle spines (no cap, no gills); yellows with age.
  D.lions_mane = (p, st) => {
    log(p, 92, 2, 124, G, "oak"); soil(p, 92, 70, { n: 5 });
    const len = st ? 1 : 0.55, cy = st ? 40 : 52, rx = st ? 38 : 26;
    blob(p, 62, cy, rx, st ? 18 : 14, "#f6f0e2", { depth: 0.9, clip: (x) => x < 96, col: (x, y) => ((x + (hash(x, 3) * 3 | 0) + (y >> 1)) % 3 === 0 ? "#e4dac4" : "#f6f0e2") });   // the clump is spines all the way up, not a smooth cap
    for (let x = 62 - rx + 2; x < Math.min(96, 62 + rx - 1); x += 2) {
      const top = cy + Math.sqrt(Math.max(0, 1 - ((x - 62) / rx) ** 2)) * (st ? 18 : 14) * 0.6, L = (16 + hash(x, 1) * 26) * len + 6;
      stem(p, x, top, top + L, 2.4, 0.8, hash(x, 2) > 0.85 ? "#ece6d6" : "#f8f4ea", { tag: 2 });
    }
  };

  // Shaggy Mane (Coprinus comatus): tall white cylindrical cap covered in upturned shaggy scales tipped brown, a brown patch at the
  // top, white stem with a loose low ring. Inky stage: the cap auto-digests from the margin into black ink.
  D.shaggy_mane = (p, st) => {
    soil(p, CX, 80, { col: "#6a5a3a", leaves: ["#7aa84a", "#5f8f3a"] });
    const top = 18, bot = st ? 70 : 82;
    stem(p, CX, bot - 6, G - 2, 9, 11, "#fbf9f2", { occTop: 0.1 });
    ring(p, CX, G - 24, 6, "#fffdf6", { h: 2, drop: 2 });
    poly(p, [[CX - 18, bot], [CX - 20, top + 22], [CX - 13, top + 3], [CX - 5, top - 1], [CX + 5, top - 1], [CX + 13, top + 3], [CX + 20, top + 22], [CX + 18, bot]], "#f4efe4", { curve: 0.9 });
    blob(p, CX, top + 7, 9, 6, "#b48a5a", { depth: 0.8, clip: (x, y) => p.filled(x, y) });
    for (let y = top + 12; y < bot - 3; y += 5) for (let x = CX - 19; x < CX + 19; x += 6) { const xx = x + ((y / 5) % 2) * 3 + (hash(x, y) - 0.5) * 4, y_ = y + (hash(y, x) * 2 | 0);
      if (!p.filled(xx | 0, y) || !p.filled((xx + 3) | 0, y)) continue; const brown = (y - top) / (bot - top) < 0.45;
      const w2 = 1 + (hash(xx | 0, y, 4) * 2 | 0); line(p, xx - w2, y + 2, xx + w2, y + 2, tone("#b8aa96", 2), { only: true }); line(p, xx - w2 + 1, y + 1, xx + w2 - 1, y + 1, tone("#f6f0e6", 5), { only: true });   // a lifted scale and its shadow
      px(p, xx + 1, y, tone(brown ? "#a07848" : "#c8b090", 2)); px(p, xx + 2, y - 1, tone(brown ? "#a07848" : "#c8b090", 1)); }
    if (st) { for (let x = CX - 19; x <= CX + 19; x++) { const drip = 4 + hash(x, 5) * 18; for (let y = bot - 8; y < bot + drip; y++) if (p.filled(x, y) || y >= bot) px(p, x, y, y > bot ? [28, 24, 30] : [42, 36, 44]); }
      for (let i = 0; i < 6; i++) droplet(p, CX - 14 + i * 6, bot + 22 + hash(i, 9) * 10, "#1c1a1f"); }
  };

  // Giant Puffball (Calvatia gigantea): a big smooth white ball, no stem, attached by a cord; with age the skin turns olive-brown,
  // cracks and peels to release spores.
  D.giant_puffball = (p, st) => {
    soil(p, CX, 112, { col: "#5f7a3a", leaves: ["#7aa84a", "#5f8f3a", "#8a4a26"] });
    const r = st ? 46 : 30, cy = G - r * 0.8;
    if (!st) { blob(p, CX, cy, r, r * 0.84, "#fbf9f2", { depth: 1, spec: 0.25, col: (x, y) => (hash(x, y) > 0.96 ? "#ece8dc" : "#fbf9f2") }); line(p, CX - 4, G, CX - 6, G + 4, "#e8e2d0", { w: 2 }); return; }
    // mature: skin yellowing to olive-brown, cracking into irregular plates that flake away to show the spore mass
    const cell = (x, y) => { let best = 9, id = 0; for (let i = 0; i < 70; i++) { const px_ = CX + (hash(i, 1) - 0.5) * r * 2, py = cy + (hash(i, 2) - 0.5) * r * 1.7, d = Math.hypot(x - px_, (y - py) * 1.1); if (d < best) { best = d; id = i; } } return id; };
    blob(p, CX, cy, r, r * 0.82, "#c8b48a", { depth: 1, col: (x, y) => { const a = cell(x, y), b = cell(x + 1, y), c = cell(x, y + 1); if (a !== b || a !== c) return "#6a5a36"; return hash(a, 7) > 0.8 ? "#8a7a4c" : hash(a, 8) > 0.5 ? "#d2c098" : "#c4b088"; } });
    for (let i = 0; i < 20; i++) blob(p, CX - 22 + hash(i, 6) * 44, cy - r * 0.9 - hash(i, 7) * 16, 1.6 + hash(i, 5), 1.4, "#7a6a42", { alpha: 140, depth: 0.5 });   // spore puff
  };
  // Earthstar (Geastrum saccatum): the outer skin splits into 5-8 pointed rays that curl back, leaving a round spore sac sitting in
  // a saucer, with a pale ring (peristome) around the pore at the top. Young: an onion-shaped bulb with a pointed tip.
  D.earthstar = (p, st) => {
    soil(p, CX, 112);
    if (!st) { blob(p, CX, G - 20, 21, 19, "#a58a66", { depth: 1, col: (x, y) => (hash(x, y) > 0.9 ? "#8e7454" : "#a58a66") }); poly(p, [[CX - 8, G - 35], [CX, G - 48], [CX + 8, G - 35]], "#9a7e5a"); return; }
    // the outer skin has split into pointed rays that bend back flat; the inner (upper) face of each ray is pale and cracks
    const n = 7, cy = G - 12, star = (a) => { const k = (((a / (2 * Math.PI)) * n + 0.25) % 1 + 1) % 1, d = Math.abs(k - 0.5) * 2; return 0.36 + 0.64 * Math.pow(1 - d, 1.4); };
    for (let y = cy - 18; y <= cy + 16; y++) for (let x = CX - 60; x <= CX + 60; x++) {
      const X = (x - CX) / 58, Y = (y - cy) / 15, a = Math.atan2(Y, X), r = Math.hypot(X, Y), R = star(a); if (r > R) continue;
      const f = r / R, edge = R - r < 0.06, back = Y < 0;
      const c = edge ? "#8a7050" : f > 0.82 ? "#a88c64" : hash(x, y) > 0.88 ? "#b8a07a" : back ? "#cdb88e" : "#e0d0aa";
      p.set(x, y, lit(c, X * 0.3, -0.5 + (back ? -0.2 : 0.2), 0.8, x, y), 255, 1);
    }
    for (let i = 0; i < n; i++) { const a = ((i - 0.25) / n) * Math.PI * 2; line(p, CX + Math.cos(a) * 14, cy + Math.sin(a) * 4, CX + Math.cos(a) * 46, cy + Math.sin(a) * 12, tone("#cdb88e", 1), { only: true }); }
    blob(p, CX, G - 17, 24, 7, "#e4d6b2", { depth: 0.5 });   // the collar / saucer the sac sits in
    blob(p, CX, G - 31, 19, 16, "#a88e66", { depth: 1, col: (x, y) => (hash(x, y) > 0.86 ? "#97805a" : "#a88e66") });
    blob(p, CX, G - 46, 6.5, 3.6, "#ddd0b2", { depth: 0.7 }); blob(p, CX, G - 47, 2.4, 1.6, "#4a3a28", { depth: 0.4 });   // peristome: pale, sharply delimited
    for (let i = 0; i < 5; i++) blob(p, CX - 4 + hash(i, 3) * 8, G - 53 - i * 3, 1.5 + i * 0.3, 1.2 + i * 0.2, "#8a7656", { alpha: 120 - i * 18, depth: 0.5 });
  };
  // Jack-o'-Lantern (Omphalotus illudens): dense clusters of bright orange funnel-shaped caps on buried roots/stumps, orange gills
  // running down the stems. The gills glow faint green in the dark.
  D.jack_o_lantern = (p, st) => {
    log(p, 34, 100, 94, 120, "oak");
    const n = st ? 7 : 4, q = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; q.push({ x: CX + t * (st ? 92 : 56) + (hash(i, 8) - 0.5) * 6, h: (st ? 34 : 24) + (1 - Math.abs(t) * 1.6) * (st ? 34 : 22) + hash(i, 2) * 6, r: (st ? 17 : 11) + hash(i, 3) * 5 }); }
    q.sort((a, b) => a.h - b.h);
    for (const m of q) { const top = 104 - m.h, depth = m.r * (st ? 0.42 : 0.2);
      stem(p, m.x, top, 104, 9, 5, "#e8700e", { lean: CX - m.x, col: (x, y, nx, t) => (t < 0.4 ? (Math.floor((x - m.x) * 1.3 + t * 9) % 2 ? "#f78a20" : "#d8620a") : "#e8700e") });   // gills run down the stem
      blob(p, m.x, top + 1, m.r, m.r * 0.42, "#ff9a2a", { bottom: true, depth: 0.3, bias: -0.3 });
      for (let k = -m.r; k < m.r; k += 2) line(p, m.x + k, top + 2, m.x + k * 0.18, top + m.r * 0.45, tone("#e8700e", 2), { only: true });
      for (let k = -m.r; k < m.r; k += 4) line(p, m.x + k, top + 2, m.x + k * 0.18, top + m.r * 0.45, hex("#b8ff7a"), { only: true, alpha: 70 });   // faint bioluminescence
      cap(p, m.x, top + 1, m.r, m.r * 0.28 + 2, "#f47610", { depth: 0.4, spec: 0.2 });
      blob(p, m.x, top - m.r * 0.22, m.r * 0.72, depth * 0.55 + 1, "#c95408", { depth: 0.3, bias: -0.6, clip: (x, y) => p.filled(x, y) });   // the funnel: a sunken centre
      line(p, m.x - m.r + 2, top - 1, m.x - m.r * 0.4, top - m.r * 0.32, tone("#f47610", 5), { only: true });
    }
    p.glow("#a8ff7a", 2, 30);
  };
  // Bitter Oyster (Panellus stipticus): small tan kidney-shaped fans with a stubby lateral stem, crowded on dead hardwood; the gills
  // glow green in the dark.
  D.bitter_oyster = (p) => oysterFans(p, 7, 0.42, "#c89c62", "#d9b47c", { glow: "#b8ff7a" });

  // Lobster Mushroom (Hypomyces lactifluorum): a mould that coats a Russula or Lactarius in bright orange-red, pimpled crust;
  // the gills become blunt ridges and the shape turns lumpy and top-shaped. White flesh inside.
  D.lobster = (p) => {
    soil(p, CX, 104, { leaves: ["#d39a3a", "#8a4a26", "#6a4a2a"] });
    // a contorted, top-shaped body: stout stem flaring into an irregular, sunken, wavy-edged cap; blunt ridges where gills were
    const top = G - 66, rim = (a) => 1 + Math.sin(a * 3 + 1) * 0.1 + Math.sin(a * 7) * 0.05;
    stem(p, CX, top + 12, G - 2, 52, 20, "#e2481c", { bulge: (t) => -Math.sin(t * Math.PI) * 6 });
    for (let k = -24; k <= 24; k += 4) line(p, CX + k, top + 14, CX + k * 0.3, G - 16, tone("#e2481c", 1), { only: true });   // blunt vein-like ridges
    for (let y = top - 12; y <= top + 16; y++) for (let x = CX - 50; x <= CX + 50; x++) {
      const nx = (x - CX) / 44, ny = (y - top) / 11, a = Math.atan2(ny, nx), r = Math.hypot(nx, ny); if (r > rim(a)) continue;
      const inner = Math.hypot(nx / 0.8, (ny + 0.25) / 0.6) < 1;   // sunken top
      const nz = Math.sqrt(Math.max(0.05, 1 - r * r)), n = Math.hypot(nx, ny, nz);
      p.set(x, y, lit(inner ? "#c43a16" : "#ea5420", inner ? -nx / n : nx / n, inner ? -ny / n : ny / n, nz / n, x, y, { bias: inner ? -0.4 : 0 }), 255, 1);
    }
    for (let i = 0; i < 200; i++) { const x = CX - 44 + hash(i, 1) * 88, y = top - 10 + hash(i, 2) * 74; if (p.filled(x | 0, y | 0)) px(p, x, y, tone("#e2481c", hash(i, 3) > 0.45 ? 1 : 5)); }   // pimply perithecia
    blob(p, CX + 26, top + 4, 7, 4, "#fbf4e8", { depth: 0.4, clip: (x, y) => p.filled(x, y) });   // a bite: white flesh inside
  };
  // Scarlet Caterpillarclub (Cordyceps militaris): orange club-shaped stromata rising from a buried, mummified moth pupa; the upper
  // part is covered in tiny bumps (the perithecia).
  D.caterpillar_club = (p) => {
    soil(p, CX, 104, { col: "#4a3424" });
    // the mummified pupa, dug out a little: segmented, tan, packed with white mycelium inside
    blob(p, CX - 4, G + 1, 24, 7, "#cfa878", { depth: 0.7, col: (x) => ((x + 2) % 6 < 1 ? "#a8845a" : "#cfa878") });
    blob(p, CX + 20, G, 5, 4, "#b48a5e", { depth: 0.8 });
    const C = [[CX - 18, 62, -5], [CX - 2, 78, 1], [CX + 14, 56, 6]];
    for (const [x, h, lean] of C) {
      stem(p, x, G - h * 0.55, G - 2, 4, 5, "#f5a052", { lean: -lean * 0.5 });   // smooth paler stalk
      const hx = x - lean * 0.5 + lean;
      stem(p, hx, G - h, G - h * 0.52, 8, 9, "#f0641c", { lean: -lean * 0.5, bulge: (t) => Math.sin(t * Math.PI) * 2 });   // fertile club head
      blob(p, hx, G - h, 4.4, 3.4, "#f0641c", { depth: 0.9 });
      for (let k = 0; k < 40; k++) { const yy = G - h + hash(k, x) * h * 0.46, xx = hx - 4 + hash(k, x + 5) * 9; if (p.filled(xx | 0, yy | 0)) px(p, xx, yy, tone("#f0641c", hash(k, 2) > 0.5 ? 4 : 1)); }   // perithecia: tiny bumps
    }
  };
  // Witch's Butter (Tremella mesenterica): bright yellow-orange, jelly-like, brain-folded lobes on dead hardwood branches;
  // shrivels to an orange crust when dry and revives in rain.
  D.witchs_butter = (p) => {
    lyingLog(p, 0, 124, 106, 14, "oak");
    const lobes = [[64, 72, 24, 18], [42, 80, 18, 14], [86, 80, 19, 15], [52, 60, 15, 12], [76, 60, 16, 12], [64, 88, 20, 9], [64, 52, 11, 8]];
    for (const [x, y, rx, ry] of lobes) blob(p, x, y, rx, ry, "#f4b40c", { spec: 1.2, col: (xx, yy, nx, ny) => (Math.abs(Math.sin(nx * 6 + ny * 3)) < 0.14 ? "#d98c08" : "#f4b40c") });
    for (const [x, y, rx] of lobes) sheen(p, x - rx * 0.45, y - 5, x - rx * 0.1, y - 8, 200);
  };

  // Dog Vomit Slime Mold (Fuligo septica) is not a fungus. Plasmodium: a bright yellow network of veins streaming over mulch.
  // Mature: a frothy yellow cushion (aethalium) that dries tan and crusty and fills with dark spores.
  D.dog_vomit_slime = (p, st) => {
    soil(p, CX, 120, { col: "#6a4a30", leaves: ["#9a6a3a", "#7a5a36"], n: 14 });
    if (!st) {
      const br = (x, y, a, len, d) => { if (d > 6) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.4; line(p, x, y, x2, y2, tone("#f3dc28", 3), { w: Math.max(1, 5 - d) }); line(p, x, y - 1, x2, y2 - 1, tone("#f3dc28", 5));
        br(x2, y2, a - 0.45, len * 0.76, d + 1); br(x2, y2, a + 0.45, len * 0.76, d + 1); };
      for (let k = 0; k < 7; k++) br(CX, G - 8, -Math.PI + (k / 6) * Math.PI, 16, 0);
      blob(p, CX, G - 8, 16, 7, "#f3dc28", { spec: 0.6 }); return;
    }
    blob(p, CX, G - 14, 50, 26, "#ecd24a", { top: true, depth: 0.6, col: (x, y) => (hash(Math.floor(x / 3), Math.floor(y / 3)) > 0.72 ? "#fff08a" : hash(x, y, 2) > 0.85 ? "#cfae3a" : "#ecd24a") });
    for (let i = 0; i < 70; i++) { const x = CX - 44 + hash(i, 1) * 88, y = G - 36 + hash(i, 2) * 22; if (p.filled(x | 0, y | 0)) blob(p, x, y, 1.6, 1.4, "#fff6b0", { depth: 1 }); }
    blob(p, CX + 30, G - 18, 14, 8, "#b89a5a", { depth: 0.5, clip: (x, y) => p.filled(x, y) });   // the drying, crusty edge
  };

  // British Soldiers (Cladonia cristatella): a lichen. Grey-green scaly crust (squamules) with upright grey-green stalks (podetia)
  // capped by bright scarlet fruiting bodies; on mossy rotting wood.
  D.british_soldiers = (p) => {
    lyingLog(p, 0, 124, 112, 10, "oak");
    for (let i = 0; i < 26; i++) blob(p, 10 + hash(i, 1) * 108, 100 + hash(i, 2) * 6, 5, 2.4, "#a4ba98", { depth: 0.4 });
    for (let i = 0; i < 9; i++) { const x = 20 + i * 11 + hash(i, 3) * 4, h = 28 + hash(i, 4) * 30;
      stem(p, x, 102 - h, 102, 4, 5, "#9fb79a", { col: (xx, yy) => (hash(xx, yy) > 0.8 ? "#7f9a7c" : "#9fb79a") });
      if (hash(i, 5) > 0.4) { line(p, x, 102 - h * 0.6, x + 6, 102 - h * 0.78, "#9fb79a", { w: 2 }); blob(p, x + 6, 102 - h * 0.8, 3.4, 3, "#d9261c", { spec: 0.5 }); }
      blob(p, x, 102 - h - 2, 4.6, 4, "#d9261c", { spec: 0.5 }); }
  };

  // Ravenel's Stinkhorn (Phallus ravenelii): hatches from a whitish "egg" with pink cords at its base. Mature: a white spongy stalk
  // rising from a sac (volva), the head coated in dark olive-brown spore slime with a white ring around the tip; smells of rot and
  // draws flies, which carry the spores.
  D.stinkhorn = (p, st) => {
    soil(p, CX, 100, { col: "#5a3c26" });
    if (!st) { for (let i = 0; i < 5; i++) line(p, CX + (i - 2) * 5, G - 2, CX + (i - 2) * 11, G + 6, "#e7aac0", { w: 2 });
      blob(p, CX, G - 22, 20, 22, "#f4ebe0", { depth: 1, col: (x, y) => (hash(x, y) > 0.94 ? "#e3d3c4" : "#f4ebe0") }); return; }
    poly(p, [[CX - 15, G - 1], [CX - 13, G - 18], [CX, G - 22], [CX + 13, G - 18], [CX + 15, G - 1]], "#f1e6da");
    stem(p, CX, G - 82, G - 14, 13, 16, "#f6eee2", { col: (x, y) => ((x * 7 + y * 3) % 9 < 2 ? "#ddd0bc" : "#f6eee2") });   // spongy pits
    poly(p, [[CX - 9, G - 78], [CX - 7, G - 102], [CX, G - 108], [CX + 7, G - 102], [CX + 9, G - 78]], "#4a4320", { curve: 0.8 });
    for (let i = 0; i < 20; i++) px(p, CX - 6 + hash(i, 1) * 12, G - 104 + hash(i, 2) * 24, tone("#4a4320", 4));
    blob(p, CX, G - 107, 3, 2, "#f7f1e6", { depth: 0.6 });
    for (const [x, y] of [[CX + 22, G - 104], [CX - 24, G - 92]]) { blob(p, x, y, 3, 2, "#2a2a2e"); blob(p, x - 1, y - 2, 2, 1.4, "#c8e0f0", { alpha: 170 }); blob(p, x + 2, y - 2, 2, 1.4, "#c8e0f0", { alpha: 170 }); }
  };

  // Black Trumpet (Craterellus fallax): hollow, thin, grey-black trumpets with flaring wavy rims; the outer surface is smooth to
  // slightly wrinkled and greyer (that's where spores form), the inside dark and scaly. In moss under oaks.
  D.black_trumpet = (p) => {
    moss(p, CX, 104); soil(p, CX, 108, { n: 5 });
    const T = [[CX - 30, 58, 0.8, -4], [CX + 26, 66, 0.95, 5], [CX - 2, 80, 1.05, 0], [CX + 44, 40, 0.6, 3]];
    T.sort((a, b) => a[1] - b[1]);
    for (const [x, h, s, lean] of T) {
      const lip = G - h, w = 17 * s, pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([x - 2.5 - (w - 2.5) * Math.pow(t, 2.6) + lean * t + Math.sin(t * 9 + x) * 1.2, G - h * t]); }
      for (let i = 12; i >= 0; i--) { const t = i / 12; pts.push([x + 2.5 + (w - 2.5) * Math.pow(t, 2.6) + lean * t + Math.sin(t * 7 + x) * 1.2, G - h * t]); }
      poly(p, pts, "#57505a", { curve: 0.8, col: (xx, yy) => (Math.floor((xx - x) * 0.7 + (yy - lip) * 0.15) % 3 === 0 ? "#6c6470" : hash(xx, yy) > 0.9 ? "#7a7280" : "#57505a") });   // grey, faintly wrinkled outer (spore-bearing) face
      blob(p, x + lean, lip, w + 1, 5.5 * s, "#2c2228", { depth: 0.3, col: (xx, yy, nx) => (Math.abs(Math.sin(nx * 10 + x)) < 0.22 ? "#5a4e56" : "#2c2228") });   // wavy flared lip
      blob(p, x + lean, lip + 1, w * 0.55, 2.6 * s, "#120e10", { depth: 0.2 });   // the hollow throat
    }
  };
  // Indigo Milk Cap (Lactarius indigo): everything is blue: cap with darker concentric zones and a sunken centre, blue gills, blue
  // stem with darker spots. Cut it and it bleeds blue latex, then stains green.
  D.indigo_milkcap = (p) => {
    soil(p, CX, 104, { leaves: ["#8a4a26", "#b8662a", "#c88a2e"] });
    const rimY = G - 42;
    stem(p, CX, rimY, G - 2, 18, 15, "#5a82b0", { occTop: 0.25, col: (x, y) => (hash(x, y) > 0.93 ? "#365c98" : "#5a82b0") });   // short stout stem with darker pits
    gills(p, CX, rimY, 42, 7, "#4170a8", { decurrent: true });
    // shallow funnel: the far rim is raised, the centre sunken, concentric darker zones
    blob(p, CX, rimY, 46, 15, "#4c74a6", { top: true, depth: 0.45, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny * 1.6); return Math.floor(d * 8) % 2 ? "#6f97c6" : "#4c74a6"; } });
    blob(p, CX, rimY - 8, 38, 6, "#3a6096", { depth: 0.3, bias: -0.6, col: (x, y, nx, ny) => (Math.floor(Math.hypot(nx, ny) * 4) % 2 ? "#5880b4" : "#2f5388") });
    line(p, CX - 38, rimY - 9, CX + 38, rimY - 9, tone("#8fb2da", 4), { only: true });
    droplet(p, CX + 38, rimY + 8, "#2f6ae0"); droplet(p, CX + 41, rimY + 14, "#2f6ae0");   // blue latex where the gills were cut
    for (let x = CX + 30; x < CX + 42; x++) px(p, x, rimY + 2, "#4f9a7a", 210);   // slow green staining
  };
  // Yellow Morel (Morchella americana): honeycomb cap of irregular pits and pale ridges, attached directly to a hollow, whitish,
  // slightly grainy stem (no skirt). Spring, under ash, elm and old apple trees.
  D.morel = (p) => {
    soil(p, CX, 92, { leaves: ["#8a4a26", "#b8662a", "#6a4a2a"] });
    stem(p, CX, G - 42, G - 2, 20, 26, "#efe4c8", { col: (x, y) => (hash(x, y) > 0.86 ? "#d8c8a4" : "#efe4c8") });
    const outline = [[CX - 20, G - 38], [CX - 22, G - 62], [CX - 14, G - 92], [CX, G - 106], [CX + 14, G - 92], [CX + 22, G - 62], [CX + 20, G - 38]];
    poly(p, outline, "#d6b06a", { curve: 0.9 });
    for (let y = G - 100; y < G - 40; y += 7) for (let x = CX - 22; x < CX + 22; x += 8) { const xx = x + ((y / 7) % 2) * 4 + hash(x, y) * 2;
      if (p.filled(xx | 0, y | 0) && p.filled((xx + 5) | 0, (y + 5) | 0)) blob(p, xx + 2.5, y + 3, 3, 3.2, "#7a5a2e", { depth: 0.4, bias: -0.8 }); }
  };

  // The Sickener (Russula emetica group): a slightly sticky scarlet cap, brittle pure-white gills, white stem, no ring. Under conifers
  // in sphagnum. Peppery and poisonous raw.
  D.sickener = (p) => {
    moss(p, CX, 96, "#6a9a3a");
    const rimY = G - 44;
    stem(p, CX, rimY, G - 4, 13, 14, "#fbfaf4", { occTop: 0.2 });
    gills(p, CX, rimY, 38, 5, "#fbf8ec");
    cap(p, CX, rimY, 42, 12, "#d8202a", { depth: 0.5, spec: 1.1, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.3 ? "#b0141e" : "#d8202a") });
    sheen(p, CX - 26, rimY - 8, CX - 8, rimY - 11, 190);
  };

  // Golden Oyster (Pleurotus citrinopileatus): bouquets of small, bright lemon-yellow funnel-shaped caps on fused stems, white
  // decurrent gills. Native to East Asia; escaped from grow kits it is now invasive in North American forests.
  D.golden_oyster = (p, st) => {
    log(p, 4, 98, 124, 120, "oak");
    // a bouquet: many small funnel caps on thin stems that fuse into one base
    const n = st ? 9 : 5, q = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; q.push({ x: CX + t * (st ? 88 : 52) + (hash(i, 6) - 0.5) * 6, h: (st ? 30 : 22) + (1 - Math.abs(t) * 1.4) * (st ? 34 : 20) + hash(i, 2) * 6, r: (st ? 13 : 9) + hash(i, 3) * 4 }); }
    q.sort((a, b) => a.h - b.h);
    for (const m of q) { const top = 100 - m.h;
      stem(p, m.x, top, 100, 6, 9, "#f6f0dc", { lean: (CX - m.x) * 0.8, occTop: 0.2 });
      gills(p, m.x, top + 1, m.r * 0.92, m.r * 0.36, "#fbf4dc", { decurrent: true });
      blob(p, m.x, top, m.r, m.r * 0.36, "#f6d42a", { top: true, depth: 0.45, spec: 0.3, col: (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.88 ? "#fae66a" : "#f6d42a") });
      blob(p, m.x, top - m.r * 0.2, m.r * 0.5, m.r * 0.12 + 1, "#d8ac12", { depth: 0.3, bias: -0.5, clip: (x, y) => p.filled(x, y) }); }   // funnel centre
  };
  // Pink Oyster (Pleurotus djamor): pink fans with ruffled, wavy margins and pink gills; fades toward cream with age. Tropical and
  // subtropical, including Florida.
  D.pink_oyster = (p, st) => oysterFans(p, st ? 5 : 3, st ? 1 : 0.55, "#ee7fa0", "#f6b2c6", { ruffle: true, wood: "hemlock" });

  // Titan Mushroom (Macrocybe titans): the biggest gilled mushroom in the Americas: a broad cream-tan cap, cream gills, a massive
  // stem; often in clusters on rich soil, lawns and mulch in Florida.
  D.titan_mushroom = (p) => {
    soil(p, CX, 124, { col: "#5a4a32", leaves: ["#7aa84a", "#a8b05a"] });
    const rimY = G - 48;
    stem(p, CX, rimY, G - 2, 24, 30, "#f2ead6", { occTop: 0.2, bulge: (t) => t * 4 });
    gills(p, CX, rimY, 56, 8, "#efe6cc");
    cap(p, CX, rimY, 60, 20, "#e2d2b0", { depth: 0.5, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.35 ? "#cdb88e" : hash(Math.floor(x / 4), Math.floor(y / 3)) > 0.86 ? "#d4c29c" : "#e2d2b0") });
    blob(p, CX - 50, G - 10, 10, 8, "#e2d2b0", { depth: 0.8 }); stem(p, CX - 50, G - 6, G - 1, 6, 7, "#f2ead6");   // a pup
  };

  // Blue-Green Mould (Penicillium): velvety blue-green colonies with a white growing edge, each spreading in rings; here on an
  // orange, the way most people meet it. Under a lens, brush-shaped chains of spores (the "penicillus").
  D.green_mold = (p) => {
    blob(p, CX, G - 34, 50, 36, "#f08a1e", { depth: 1, spec: 0.4, col: (x, y) => (hash(x, y) > 0.93 ? "#d87414" : "#f08a1e") });
    for (const [x, y, r] of [[CX - 10, G - 44, 22], [CX + 22, G - 26, 14], [CX - 26, G - 20, 11]])
      blob(p, x, y, r, r * 0.8, "#5f9c8a", { depth: 0.9, clip: (xx, yy) => p.filled(xx, yy), col: (xx, yy, nx, ny) => { const d = Math.hypot(nx, ny); return d > 0.82 ? "#f2f2ea" : Math.floor(d * 6) % 2 ? "#4f8c7a" : "#6fae98"; } });
    for (let i = 0; i < 60; i++) { const x = CX - 30 + hash(i, 1) * 50, y = G - 62 + hash(i, 2) * 40; if (p.filled(x | 0, y | 0)) px(p, x, y, hash(i, 3) > 0.5 ? "#8fd0bc" : "#3f7a6a"); }
  };

  // Birch Polypore (Fomitopsis betulina): smooth, kidney-shaped, pale tan-brown cap with a rounded, inrolled margin and a white pore
  // surface, only on birch. Ötzi the Iceman carried pieces of it.
  D.birch_polypore = (p) => {
    log(p, 2, 2, 34, G, "birch"); soil(p, 30, 64, { n: 4, leaves: ["#d0a03a", "#b8662a"] });
    for (const [cy, rx, ry] of [[44, 40, 22], [86, 32, 17]]) {
      blob(p, 34, cy + ry * 0.5, rx * 0.86, 6, "#f6f1e6", { bottom: true, depth: 0.3, clip: (x) => x > 34 });
      blob(p, 34, cy, rx, ry, "#cdb894", { clip: (x, y) => x > 34 && y < cy + ry * 0.55, depth: 1, col: (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.86 ? "#efe6d4" : "#cdb894") });
      for (let x = 36; x < 34 + rx * 0.95; x++) px(p, x, cy + ry * 0.56, "#fbf8ee");
    }
  };

  // Tinder Polypore / Hoof Fungus (Fomes fomentarius): grey, hoof-shaped and banded with yearly ridges, brown pores. Its inner layer
  // (amadou) catches a spark and smoulders: people carried it to start fires for thousands of years.
  D.tinder_polypore = (p) => { hoof(p, "#7a6d60", ["#6a6058", "#8c8074", "#5a5048", "#a09486"], "#8a5a30", { two: true, ember: "#ff8a2a" }); p.glow("#ff9a3a", 3, 60); };

  // Radiotroph (Cladosporium sphaerospermum): a melanised black mould that grows toward radiation and seems to use it for energy;
  // found growing in the Chernobyl reactor ruins. (The glow is game licence: the real thing doesn't glow.)
  D.black_mold = (p) => {
    // a corroded steel plate, with raised velvety olive-black colonies; each colony has a dark centre and a paler, fuzzy growing edge
    blob(p, CX, G + 2, 62, 16, "#6a6c70", { top: true, depth: 0.25, col: (x, y) => (hash(Math.floor(x / 4), Math.floor(y / 2)) > 0.86 ? "#8a5a3a" : hash(x, y) > 0.9 ? "#7c7e82" : "#6a6c70") });
    const C = [[CX - 6, G - 18, 34, 22], [CX + 30, G - 8, 18, 10], [CX - 38, G - 8, 15, 9], [CX + 18, G - 26, 14, 10]];
    for (const [x, y, rx, ry] of C) {
      blob(p, x, y + ry * 0.4, rx + 3, ry * 0.5, "#4a5040", { depth: 0.3, col: (xx, yy) => (hash(xx, yy) > 0.6 ? "#5a6250" : "#3a4034") });   // fuzzy margin
      blob(p, x, y + ry * 0.4, rx, ry, "#2c2a2c", { top: true, depth: 0.8, col: (xx, yy, nx, ny) => { const d = Math.hypot(nx, ny); return d > 0.82 ? (hash(xx, yy) > 0.4 ? "#56604a" : "#3a4236") : Math.floor(d * 5) % 2 ? "#36343a" : "#242226"; } });
      for (let i = 0; i < rx * 2; i++) { const xx = x - rx + hash(i, x | 0) * rx * 2, yy = y + ry * 0.4 - Math.sqrt(Math.max(0, 1 - ((xx - x) / rx) ** 2)) * ry; px(p, xx, yy - 1, "#6a7258", 200); }   // velvet
    }
    p.glow("#9a7aff", 3, 40);   // game licence: radiotrophic fungi don't actually glow
  };
  // ======================= Build 3 roster =======================
  // ---- Qingyuan ----
  // a lying log with the diagonal axe notches shiitake farmers cut so spores can get in
  const notchedLog = (p, x0, x1, yc, r) => { lyingLog(p, x0, x1, yc, r, "oak"); for (let x = x0 + 10; x < x1 - 14; x += 16) line(p, x, yc - r * 0.5, x + 5, yc + r * 0.3, "#2e2016", { w: 2, only: true }); };
  // Shiitake (Lentinula edodes): brown cap with white cottony veil scales near the margin (often a pale crackled pattern in dry cold air),
  // white gills, a short tough off-centre stem curving out of the log. Pin: a tight dark button edged with white veil.
  D.shiitake = (p, st) => {
    notchedLog(p, 2, 120, 104, 16);
    const M = st ? [[38, 80, 24], [88, 76, 28], [62, 90, 16]] : [[40, 90, 13], [66, 86, 16], [92, 92, 11]];
    M.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of M) {
      if (st) { stem(p, x + 3, y - 2, y + 12, 7, 8, "#f1e6d0", { lean: -3 }); gills(p, x, y - 3, r * 0.9, r * 0.26, "#f6efe0"); }
      cap(p, x, y - 3 + (st ? 0 : 2), r, r * (st ? 0.5 : 0.95), "#7a4a2a", { depth: 0.8, col: (xx, yy, nx, ny) => { const d = Math.hypot(nx, ny);
        if (st && d > 0.8 && hash(xx, yy) > 0.45) return "#f2e6d4";          // white cottony scales toward the margin
        if (st && d < 0.7 && d > 0.2 && hash(Math.floor(Math.atan2(ny, nx) * 14), Math.floor(d * 10)) > 0.8) return "#a07250";   // crackle
        return d < 0.4 ? "#5e3620" : "#7a4a2a"; } });
      if (!st) for (let k = -r; k <= r; k += 2) px(p, x + k, y - 1 + Math.abs(k) * 0.1, "#efe4d2");
    }
  };
  // Lingzhi (Ganoderma lingzhi): a kidney-shaped cap with a hard, lacquered red-brown crust, concentric furrows, a yellow-white growing
  // margin, a long glossy stalk set to the side; cream pores below. Knob: glossy red stalks with pale growing tips.
  D.lingzhi = (p, st) => {
    soil(p, CX, 112, { leaves: ["#8a4a26", "#6a4a2a", "#b8662a"] }); log(p, 6, 104, 46, 118, "oak");
    if (!st) { for (const [x, h, l] of [[54, 46, -6], [74, 60, 4], [90, 34, 8]]) { stem(p, x, G - h, G - 2, 8, 10, "#8a1e12", { lean: l }); blob(p, x + l, G - h, 6, 5, "#a52a16", { spec: 1, col: (xx, yy, nx, ny) => (nx * nx + ny * ny > 0.5 ? "#f2e2a8" : "#a52a16") }); sheen(p, x - 2, G - h + 6, x - 1, G - 8, 140); } return; }
    stem(p, 80, 66, G - 2, 7, 9, "#6e1a10", { lean: -6, col: (x, y, nx) => (nx < -0.2 ? "#a83a22" : "#6e1a10") }); sheen(p, 77, 70, 75, 110, 150);
    blob(p, 64, 64, 40, 6, "#f0e2c2", { bottom: true, depth: 0.2 });
    cap(p, 64, 64, 44, 22, "#8a2014", { depth: 0.55, spec: 1.3, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny * 1.15); if (d > 0.9) return "#f0d070"; if (d > 0.84) return "#d0601c"; return Math.floor(d * 9) % 2 ? "#7a1c12" : "#94281a"; } });
    sheen(p, 34, 54, 56, 47, 190); sheen(p, 66, 46, 78, 46, 120);
  };
  // Wood Ear (Auricularia heimuer): thin, rubbery, ear-shaped brown jelly; the upper (outer) side is finely velvety and greyer, the
  // inner side smooth, glossy and darker with fine veins; translucent where thin. On a dead branch.
  D.wood_ear = (p) => {
    lyingLog(p, 0, 124, 100, 11, "oak");
    const ears = [[30, 82, 24], [64, 74, 28], [96, 84, 22], [48, 96, 14], [80, 98, 13]];
    ears.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of ears) {
      bracket(p, x, y, r, r * 0.9, "#6a3a24", { under: "#3a1c12", uh: 0.32, wave: 0.12, lobes: 5, seed: x, depth: 0.35, spec: 1.2,
        zone: (f, ang, xx, yy) => (f > 0.9 ? "#9a6448" : f < 0.35 ? "#3e1e14" : Math.abs(Math.sin(ang * 7 + f * 3)) < 0.12 ? "#4a2618" : "#6a3a24") });   // thin margin lets light through; fine veins
      blob(p, x, y - r * 0.35, r * 0.5, r * 0.28, "#2a120c", { depth: 0.3, alpha: 220, clip: (xx, yy) => p.filled(xx, yy) });   // the cupped inside of the ear
      sheen(p, x - r * 0.6, y - r * 0.5, x - r * 0.2, y - r * 0.8, 170);
    }
  };
  // Snow Fungus (Tremella fuciformis): a translucent white mass of thin, wavy, seaweed-like lobes, glistening when wet; on dead hardwood.
  D.snow_fungus = (p) => {
    lyingLog(p, 0, 124, 104, 12, "oak");
    blob(p, CX, 74, 38, 24, "#cfcfd8", { depth: 0.8, alpha: 235 });
    // a stack of thin, wavy, translucent lobes (like seaweed): each one a flat frill, bright on its upper face, with a grey-blue fold below
    const L = []; for (let i = 0; i < 46; i++) { const a = hash(i, 1) * Math.PI, r = Math.sqrt(hash(i, 2)); L.push([CX + Math.cos(a * 2) * r * 32, 54 + (1 - Math.sin(a)) * 4 + hash(i, 3) * 36, 7 + hash(i, 4) * 7, i]); }
    L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, w, i] of L) { if (((x - CX) / 40) ** 2 + ((y - 74) / 26) ** 2 > 1) continue;
      for (let k = -w; k <= w; k++) { const yy = y + Math.sin(k * 0.6 + i) * 1.6 - (1 - (k / w) ** 2) * 2.5;
        px(p, x + k, yy + 1, [178, 182, 200]); px(p, x + k, yy, [244, 244, 248]); px(p, x + k, yy - 1, [252, 252, 255], 200); } }
    sheen(p, CX - 24, 58, CX - 8, 52, 200);
  };
  // Fu Ling (Wolfiporia cocos): an underground sclerotium on a pine root: coconut-sized, lumpy, with rough cracked dark-brown rind and
  // dense white flesh. Shown in a soil cut-away with one piece broken open.
  D.fu_ling = (p) => {
    for (let y = 56; y < 128; y++) for (let x = 0; x < S; x++) p.set(x, y, lit(hash(x >> 2, y >> 2) > 0.85 ? "#4a3624" : "#5e442c", 0, -0.2, 0.9, x, y), 255, 1);   // soil profile
    for (let x = 0; x < S; x++) { const h = 54 + Math.sin(x * 0.2) * 2; for (let y = h; y < 58; y++) px(p, x, y, x % 3 ? "#7aa84a" : "#5f8f3a"); }
    line(p, 0, 70, 128, 96, "#8a5a36", { w: 5 }); line(p, 0, 69, 128, 95, "#a8784a");   // pine root
    blob(p, 58, 94, 34, 24, "#4a2e1c", { depth: 1, col: (x, y) => (hash(Math.floor(x / 5), Math.floor(y / 4)) > 0.7 ? "#2e1c12" : hash(x, y) > 0.9 ? "#6a4a30" : "#4a2e1c") });
    for (let i = 0; i < 16; i++) { const x = 30 + hash(i, 5) * 56, y = 76 + hash(i, 6) * 36; line(p, x, y, x + (hash(i, 7) - 0.5) * 12, y + 4, "#1e120c", { only: true }); }
    blob(p, 102, 108, 14, 11, "#4a2e1c", { depth: 1 }); blob(p, 98, 106, 9, 8, "#f6f2e8", { depth: 0.6, clip: (x, y) => p.filled(x, y), col: (x, y) => (hash(x, y) > 0.9 ? "#e6dcc8" : "#f6f2e8") });   // a broken piece: white inside
  };
  // Velvet Foot (Flammulina velutipes): clusters of small, sticky, shiny orange-brown caps (darker in the centre), pale gills, and stems
  // that go dark brown and velvety toward the base; on stumps in winter. Snow on the stump.
  D.velvet_foot = (p) => {
    log(p, 26, 96, 102, 124, "oak"); blob(p, 64, 97, 38, 5, "#c9a06a", { depth: 0.3, col: (x, y, nx, ny) => (Math.floor(Math.hypot(nx * 2.2, ny * 6) * 5) % 2 ? "#b88c56" : "#d2ab74") });
    const q = [[44, 30, 12], [58, 36, 14], [74, 32, 13], [88, 26, 11], [66, 22, 10], [50, 22, 9]];
    q.sort((a, b) => a[1] - b[1]);
    for (const [x, h, r] of q) { const top = 96 - h;
      stem(p, x, top, 96, 5, 7, "#3a2418", { lean: (64 - x) * 0.3, col: (xx, yy, nx, t) => (t < 0.3 ? "#e6c88a" : t < 0.5 ? "#8a5a30" : "#3a2418") });
      gills(p, x, top, r * 0.9, r * 0.25, "#f2e6c8");
      cap(p, x, top, r, r * 0.45, "#c8641c", { depth: 0.7, spec: 1.4, col: (xx, yy, nx, ny) => (Math.hypot(nx, ny) < 0.4 ? "#8a3a12" : Math.hypot(nx, ny) > 0.85 ? "#e8a050" : "#c8641c") }); }
    for (const [x, y, w] of [[30, 96, 14], [92, 95, 12], [62, 95, 8]]) blob(p, x, y, w, 3, "#f6f8fc", { top: true, depth: 0.4 });   // snow
  };
  // Bamboo Fungus (Phallus indusiatus): from a white egg, a white spongy hollow stalk with a conical, net-ridged cap coated in olive-brown
  // spore slime (gleba), and a long lacy white net skirt (indusium) hanging from under the cap. In bamboo litter.
  D.bamboo_fungus = (p, st) => {
    soil(p, CX, 104, { leaves: ["#c8b060", "#a89048", "#d8c070"], n: 12 });
    for (const x of [8, 116]) { stem(p, x, 0, G + 2, 9, 9, "#6a9a3a", { col: (xx, yy) => (yy % 26 < 2 ? "#4a7a2a" : "#7aaa44") }); }   // bamboo culms
    if (!st) { blob(p, CX, G - 18, 18, 18, "#f2eadc", { depth: 1, col: (x, y) => (hash(x, y) > 0.94 ? "#e0d0bc" : "#f2eadc") }); line(p, CX - 4, G, CX - 10, G + 6, "#e8d8c8", { w: 2 }); return; }
    poly(p, [[CX - 12, G - 1], [CX - 10, G - 14], [CX, G - 17], [CX + 10, G - 14], [CX + 12, G - 1]], "#efe6d8");   // volva
    stem(p, CX, G - 82, G - 12, 12, 15, "#f6f0e4", { col: (x, y) => ((x * 7 + y * 3) % 9 < 2 ? "#ddd2c0" : "#f6f0e4") });
    // indusium: a lacy net skirt from under the cap nearly to the ground
    for (let y = G - 80; y < G - 20; y++) { const t = (y - (G - 80)) / 60, w = 12 + t * 26 + Math.sin(t * 9) * 2;
      for (let x = CX - w; x <= CX + w; x++) { const u = (x - CX) / w; if (Math.abs(u) < 0.42 && t < 0.98) continue;
        const cell = ((Math.round((x - CX) * 0.55 + y * 0.28) % 3) === 0) || ((Math.round((x - CX) * 0.55 - y * 0.28) % 3) === 0); if (cell) p.set(x, y, lit("#fbf8f2", u * 0.8, 0.1, 0.6, x, y), 235, 2); } }
    poly(p, [[CX - 11, G - 78], [CX - 9, G - 100], [CX, G - 108], [CX + 9, G - 100], [CX + 11, G - 78]], "#4e4422", { curve: 0.8 });
    for (let y = G - 104; y < G - 78; y += 4) for (let x = CX - 10; x < CX + 10; x += 4) if (p.filled(x, y)) blob(p, x + 1, y + 1, 1.4, 1.2, "#2e2814", { depth: 0.4 });
    blob(p, CX, G - 107, 3, 2, "#f6f2e6", { depth: 0.6 });
  };
  // Straw Mushroom (Volvariella volvacea): grey-brown egg-shaped buttons wrapped in a cup-like volva, on rice straw; when it opens, a
  // grey cap with dark radial streaks, free gills that turn pink, no ring.
  D.straw_mushroom = (p) => {
    for (let i = 0; i < 70; i++) { const x = 4 + hash(i, 1) * 120, y = G - 4 + hash(i, 2) * 10, a = (hash(i, 3) - 0.5) * 0.6; line(p, x - 12, y - a * 12, x + 12, y + a * 12, hash(i, 4) > 0.5 ? "#d8bc6a" : "#b89848"); }   // rice straw
    for (const [x, h, r] of [[34, 30, 11], [56, 36, 13], [92, 26, 10]]) {
      blob(p, x, G - h * 0.5, r, h * 0.55, "#7a7068", { depth: 1, col: (xx, yy, nx, ny) => (ny < -0.2 ? (Math.abs(Math.sin(nx * 8)) < 0.2 ? "#3e3630" : "#5a5048") : "#a49a8c") });
      poly(p, [[x - r - 1, G + 1], [x - r, G - h * 0.35], [x - r * 0.3, G - h * 0.25], [x, G - h * 0.4], [x + r * 0.4, G - h * 0.25], [x + r, G - h * 0.36], [x + r + 1, G + 1]], "#eae2d2", { curve: 0.6 });   // volva cup
    }
    // one opened: grey streaked cap, pink gills
    stem(p, 76, G - 50, G - 6, 6, 8, "#f2ece0"); poly(p, [[68, G], [69, G - 12], [76, G - 15], [83, G - 12], [84, G]], "#e6dcc8");
    gills(p, 76, G - 50, 22, 5, "#e8a4a0");
    cap(p, 76, G - 50, 24, 9, "#8a8278", { depth: 0.5, col: (x, y, nx, ny) => (Math.abs(Math.sin(Math.atan2(ny, nx) * 22)) < 0.25 ? "#4a443e" : Math.hypot(nx, ny) < 0.3 ? "#4a443e" : "#8a8278") });
  };
  // Matsutake (Tricholoma matsutake): a stout, firm mushroom with a brown cap streaked with fibrous scales over white, a cottony ring
  // zone and brown-banded scales on a thick stem, in pine needle duff with a pine cone.
  D.matsutake = (p) => {
    soil(p, CX, 104, { leaves: ["#a8703a", "#8a5a30", "#c08a4a"], n: 6 });
    for (let i = 0; i < 40; i++) { const x = 10 + hash(i, 8) * 108, y = G - 3 + hash(i, 9) * 8; line(p, x, y, x + (hash(i, 10) - 0.5) * 18, y + (hash(i, 11) - 0.5) * 3, "#9a6a3a"); }   // pine needles
    blob(p, 104, G - 6, 9, 6, "#7a4a28", { depth: 1, col: (x, y) => ((x + y) % 4 < 2 ? "#5a3418" : "#8a5a30") });   // pine cone
    const rimY = G - 46;
    stem(p, CX, rimY, G - 2, 22, 24, "#f2ece0", { occTop: 0.2, col: (x, y, nx, t) => (t > 0.3 && hash(x >> 1, y) > 0.75 - t * 0.25 ? "#a87448" : "#f2ece0") });   // brown fibrous scales below the ring
    blob(p, CX, rimY + 10, 13, 3, "#f6f2ea", { depth: 0.6, col: (x, y) => (hash(x, y) > 0.6 ? "#e6dccc" : "#fbf8f2") });   // cottony ring zone
    gills(p, CX, rimY, 34, 5, "#f4efe4");
    cap(p, CX, rimY, 38, 20, "#8a5a32", { depth: 0.85, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny); if (d < 0.35) return "#5e3820"; return hash(Math.floor(Math.atan2(ny, nx) * 40), Math.floor(d * 14)) > 0.86 - d * 0.3 ? "#efe2cc" : "#8a5a32"; } });   // fibrils torn over white flesh, paler at the edge
  };
  // Green Pepe (Mycena chlorophos): tiny pale grey-brown, sticky, striate caps on thin stems, on fallen twigs; the whole mushroom glows green.
  D.green_pepe = (p) => {
    lyingLog(p, 6, 122, 110, 7, "oak"); soil(p, CX, 112, { n: 6 });
    const q = [[30, 26, 7], [44, 38, 9], [58, 30, 8], [72, 44, 10], [86, 32, 8], [98, 24, 6], [64, 18, 5]];
    q.sort((a, b) => a[1] - b[1]);
    for (const [x, h, r] of q) { const top = 104 - h;
      stem(p, x, top, 104, 2.2, 2.6, "#c8f0b0", { lean: (hash(x, 1) - 0.5) * 6 });
      cap(p, x, top + 1, r, r * 0.65, "#b8f08a", { depth: 0.8, bias: 0.6, col: (xx, yy, nx, ny) => (Math.abs(Math.sin(Math.atan2(ny, nx) * 9)) < 0.2 ? "#8ad86a" : "#c8fca0") }); }
    p.glow("#9aff6a", 4, 80);
  };

  // a curved tube along a polyline (arms, stalks): round shading across the tube
  // a curved tube along a polyline (arms, stalks): each pixel is shaded by its distance across the tube, so it reads as one smooth cylinder
  const tube = (p, pts, w0, w1, col, o = {}) => { const n = pts.length - 1, segs = [];
    for (let i = 0; i < n; i++) segs.push([pts[i], pts[i + 1], i]);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), W = Math.max(w0, w1);
    for (let y = Math.floor(Math.min(...ys) - W); y <= Math.max(...ys) + W; y++) for (let x = Math.floor(Math.min(...xs) - W); x <= Math.max(...xs) + W; x++) {
      let best = 1e9, bt = 0, bs = 0, side = 0;
      for (const [a, b, i] of segs) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1; const u = MR.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1);
        const qx = a[0] + dx * u, qy = a[1] + dy * u, d = Math.hypot(x - qx, y - qy); if (d < best) { best = d; bt = (i + u) / n; side = ((x - qx) * dy - (y - qy) * dx) / Math.sqrt(L2); } }
      const r = (w0 + (w1 - w0) * bt) / 2; if (best > r) continue;
      const nx = MR.clamp(side / r, -1, 1);
      p.set(x, y, lit(o.col ? o.col(x, y, bt) : col, nx, -0.1, Math.sqrt(Math.max(0, 1 - nx * nx)), x, y), 255, o.tag || 1); } };
  // ---- Cypress Landing, Florida ----
  // Column Stinkhorn (Clathrus columnatus): 2-5 spongy orange-red arms joined at the top, rising from a white egg cup; dark olive-brown
  // spore slime on the inner faces near the top. Egg: white, with white cords at its base, half sunk in mulch.
  D.column_stinkhorn = (p, st) => {
    soil(p, CX, 112, { col: "#5a3a22", leaves: ["#8a5a30", "#a8703a", "#6a4224"], n: 14 });
    if (!st) { for (let i = 0; i < 4; i++) line(p, CX + (i - 1.5) * 6, G - 2, CX + (i - 1.5) * 13, G + 6, "#f4eee6", { w: 2 });
      blob(p, CX, G - 20, 21, 20, "#f4eee4", { depth: 1, col: (x, y, nx, ny) => (Math.abs(Math.sin(nx * 7)) < 0.12 && ny < 0.3 ? "#e2d8c8" : "#f4eee4") }); return; }
    poly(p, [[CX - 16, G - 1], [CX - 14, G - 14], [CX - 6, G - 10], [CX, G - 16], [CX + 6, G - 10], [CX + 14, G - 14], [CX + 16, G - 1]], "#efe6d8");
    const top = [CX, G - 92];
    for (const [bx, mx] of [[-13, -30], [13, 30], [-4, -10], [5, 11]]) {
      const pts = [[CX + bx, G - 12], [CX + mx, G - 50], [CX + mx * 0.55, G - 80], [top[0] + bx * 0.25, top[1]]];
      tube(p, pts, 11, 8, "#e8442a", { col: (x, y, t) => (t > 0.55 && hash(x, y) > 0.35 ? "#4e4a24" : (x + y) % 5 === 0 ? "#c8301e" : "#ee5232") });
    }
    blob(p, CX, top[1] + 1, 10, 6, "#e8442a", { depth: 1 });
    for (const [x, y] of [[CX + 30, G - 94], [CX - 26, G - 70]]) { blob(p, x, y, 3, 2, "#20201e"); blob(p, x - 1, y - 2, 2, 1.4, "#c8e0f0", { alpha: 170 }); }   // flies
  };
  // American Caesar's (Amanita jacksonii): orange-red cap with a lined (striate) margin, yellow gills, yellow stem with a yellow skirt ring,
  // all rising from a thick white cup-like volva. Egg: a white sac splitting at the top to show the red cap.
  D.american_caesars = (p, st) => {
    soil(p, CX, 104, { leaves: ["#8a4a26", "#b8662a", "#6a4a2a"] });
    if (!st) { blob(p, CX, G - 22, 18, 22, "#f6f2ea", { depth: 1 }); blob(p, CX, G - 34, 13, 10, "#e0401c", { top: true, depth: 0.9, spec: 0.6, clip: (x, y) => p.filled(x, y) });
      line(p, CX - 13, G - 34, CX - 8, G - 30, "#f6f2ea", { w: 2 }); line(p, CX + 13, G - 34, CX + 8, G - 30, "#f6f2ea", { w: 2 }); return; }
    const rimY = G - 56;
    stem(p, CX, rimY, G - 12, 9, 11, "#f4d23a", { occTop: 0.2, col: (x, y) => ((y + (x >> 1)) % 6 === 0 ? "#e8b820" : "#f4d23a") });   // yellow, with faint orange bands
    poly(p, [[CX - 17, G - 1], [CX - 15, G - 24], [CX - 7, G - 18], [CX, G - 26], [CX + 7, G - 18], [CX + 15, G - 24], [CX + 17, G - 1]], "#f6f2ea");   // big white sac volva
    ring(p, CX, rimY + 10, 10, "#f2c82a", { drop: 6 });
    gills(p, CX, rimY, 36, 5, "#f6d64a");
    cap(p, CX, rimY, 40, 17, "#e2481a", { depth: 0.7, spec: 0.8, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny); if (d > 0.82 && Math.abs(Math.sin(Math.atan2(ny, nx) * 30)) < 0.4) return "#f08a2a"; return d < 0.35 ? "#c8300e" : "#e2481a"; } });   // striate margin
  };
  // Zombie-Ant Fungus (Ophiocordyceps unilateralis complex): a dead carpenter ant locked onto a leaf vein by its jaws, with a thin dark stalk
  // growing from behind its head, carrying a cushion-like fertile pad partway up; pale fungal threads sprout from its leg joints.
  D.zombie_ant = (p) => {
    poly(p, [[6, 26], [40, 6], [100, 4], [126, 20], [96, 36], [40, 38]], "#4f8a3a", { curve: 0.4, col: (x, y) => (Math.abs(y - (20 - (x - 6) * 0.02)) < 1.2 ? "#a8c87a" : hash(x >> 2, y >> 2) > 0.9 ? "#3e7030" : "#4f8a3a") });   // leaf, seen from below
    const hx = 62, hy = 32;                         // ant head under the midrib, jaws clamped on it
    line(p, hx - 3, hy - 4, hx - 1, hy - 10, "#2a1a14", { w: 2 }); line(p, hx + 3, hy - 4, hx + 1, hy - 10, "#2a1a14", { w: 2 });
    blob(p, hx, hy, 7, 6, "#3a2218", { depth: 1, spec: 0.8 });
    blob(p, hx + 2, hy + 12, 5, 7, "#4a2a1c", { depth: 1 });       // thorax
    blob(p, hx + 8, hy + 30, 10, 14, "#3a2218", { depth: 1, spec: 0.6 });   // abdomen hanging below
    for (const [ax, ay, bx, by] of [[hx, hy + 10, hx - 18, hy + 22], [hx + 3, hy + 13, hx + 22, hy + 20], [hx + 1, hy + 15, hx - 14, hy + 34], [hx + 4, hy + 16, hx + 24, hy + 36], [hx + 2, hy + 16, hx - 6, hy + 44], [hx + 4, hy + 16, hx + 14, hy + 48]]) {
      line(p, ax, ay, bx, by, "#2a1a14", { w: 2 }); blob(p, (ax + bx) / 2, (ay + by) / 2, 2, 2, "#e8dcc0"); }   // legs, with mycelium bursting from the joints
    line(p, hx - 6, hy - 1, hx - 18, hy - 12, "#3a2218"); line(p, hx + 6, hy - 1, hx + 18, hy - 12, "#3a2218");   // antennae
    tube(p, [[hx + 4, hy + 4], [hx + 22, hy + 10], [hx + 38, hy + 26], [hx + 46, hy + 52], [hx + 48, hy + 76]], 4, 2.5, "#5a4030");   // stalk from behind the head
    blob(p, hx + 40, hy + 34, 6, 7, "#8a6a42", { depth: 1, col: (x, y) => (hash(x, y) > 0.6 ? "#6a4e30" : "#9a7a4e") });   // fertile cushion (ascoma)
    for (let i = 0; i < 8; i++) px(p, hx + 34 + hash(i, 1) * 14, hy + 42 + hash(i, 2) * 20, [230, 230, 220], 160);   // falling spores
  };
  // Green-Spored Parasol (Chlorophyllum molybdites): a big white cap with a smooth brown centre that breaks into scattered brown scales,
  // gills that turn grey-green as spores ripen, a tall smooth stem with a thick double-edged ring; on a lawn.
  D.green_parasol = (p) => {
    for (let x = 4; x < 124; x++) for (let k = 0; k < 4; k++) if (hash(x, k) > 0.4) line(p, x, G + 6, x + (hash(x, k + 4) - 0.5) * 4, G - 2 - hash(x, k + 8) * 6, tone("#5f9a3a", 2 + (k & 1)));   // lawn
    const rimY = G - 70;
    stem(p, CX, rimY, G, 7, 10, "#f4efe6", { occTop: 0.2, bulge: (t) => t * 2 });
    blob(p, CX, rimY + 18, 11, 3, "#f8f4ee", { depth: 0.6 }); line(p, CX - 10, rimY + 20, CX + 10, rimY + 20, tone("#a88a6a", 2));   // thick ring with a brown edge
    gills(p, CX, rimY, 42, 6, "#9aa890");
    cap(p, CX, rimY, 46, 18, "#f2ece2", { depth: 0.7, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny * 1.4); if (d < 0.3) return "#8a6a4a"; if (d < 0.85 && hash(x >> 1, y >> 1) > 0.55 + d * 0.3) return "#a88262"; return "#f2ece2"; } });
  };
  // Tropical Cinnabar Polypore (Trametes sanguinea): thin, flat, blazing red-orange brackets, the same colour on the pore surface below,
  // on a sunny dead branch.
  D.cinnabar_polypore = (p) => {
    lyingLog(p, 0, 124, 98, 14, "oak");
    for (const [x, y, r] of [[34, 82, 26], [72, 78, 30], [102, 86, 20], [54, 94, 16]]) bracket(p, x, y, r, r * 0.62, "#e04a1c", { under: "#e8602a", uh: 0.24, wave: 0.05, lobes: 6, seed: x, depth: 0.35, spec: 0.3,
      zone: (f) => (f > 0.88 ? "#f08a3a" : f < 0.3 ? "#c8381a" : Math.floor(f * 6) % 2 ? "#e04a1c" : "#d8401a") });
  };
  // Common Earthball (Scleroderma citrinum): a tough, thick-skinned yellow-brown ball covered in coarse warty scales, attached by a root-like
  // base; inside, firm purple-black spore mass. One broken open.
  D.earthball = (p) => {
    soil(p, CX, 112, { col: "#8a7a5a", leaves: ["#7aa84a", "#5f8f3a", "#8a4a26"], n: 8 });
    const cellOf = (x, y, cx, cy, r) => { let b = 9e9, b2 = 9e9, id = 0; for (let i = 0; i < 40; i++) { const px_ = cx + (hash(i, 11) - 0.5) * r * 2.2, py = cy + (hash(i, 12) - 0.5) * r * 1.9, d = Math.hypot(x - px_, y - py); if (d < b) { b2 = b; b = d; id = i; } else if (d < b2) b2 = d; } return [id, b2 - b]; };
    for (const [x, r, open] of [[50, 30, false], [94, 20, true]]) { const cy = G - r * 0.78;
      blob(p, x, cy, r, r * 0.84, "#c8a860", { depth: 1, col: (xx, yy) => { const [id, edge] = cellOf(xx, yy, x, cy, r); return edge < 1.3 ? "#7a5a30" : hash(id, x) > 0.6 ? "#b89450" : "#ccac64"; } });   // coarse warty scales with dark cracks between
      for (let k = -3; k <= 3; k++) line(p, x + k * 3, G - 2, x + k * 5, G + 4, "#d8c8a0");
      if (open) { blob(p, x + 2, cy - 4, r * 0.62, r * 0.5, "#2a1e2a", { depth: 0.5, clip: (xx, yy) => p.filled(xx, yy), col: (xx, yy) => (hash(xx, yy) > 0.8 ? "#4a3a4a" : "#2a1e2a") }); line(p, x - r * 0.6, cy - 4, x + r * 0.7, cy - 6, "#f2ead6", { only: true }); }
    }
  };
  // ---- Boston ----
  // Black Mold (Stachybotrys chartarum): slimy, sooty black-green blotches on a broken, water-soaked chunk of drywall lying on the floor,
  // ringed by brown water-stain tide marks. (A small chunk, not a whole wall panel, so there's no big square behind the mold.)
  D.stachybotrys = (p) => {
    const top = (x) => G - 54 + Math.sin(x * 0.19) * 3 + hash(x >> 2, 7) * 6 + Math.max(0, Math.abs(x - 64) - 34) * 0.5;   // crumbled, jagged top edge, lower at the ends
    for (let x = 18; x < 110; x++) { const t = top(x); for (let y = Math.floor(t); y < G; y++) {
      const edge = y < t + 3, side = x < 21 || x > 106;
      p.set(x, y, lit(edge || side ? "#c4bba8" : y > G - 6 ? "#cfc9bc" : "#dcd7cb", side ? (x < 64 ? -0.6 : 0.6) : 0, edge ? -0.7 : 0, 0.8, x, y), 255, 1); } }   // gypsum core shows at the broken edges
    for (let x = 22; x < 106; x++) px(p, x, G, "#5a5048", 150);   // soft shadow where the chunk sits on the floor
    for (const [cx, cy, r] of [[52, G - 22, 26], [84, G - 26, 19]]) for (let k = 0; k < 3; k++) { const rr = r + k * 5; for (let a = 0; a < Math.PI * 2; a += 0.02) { const x = cx + Math.cos(a) * rr * 1.1, y = cy + Math.sin(a) * rr * 0.6 + Math.sin(a * 5 + k) * 2; if (y < G && p.filled(x | 0, y | 0)) px(p, x, y, tone("#b89a6a", 2 + k)); } }   // tide marks
    for (let i = 0; i < 36; i++) { const x = 28 + hash(i, 1) * 72, y = G - 44 + hash(i, 2) * 38, r = 3 + hash(i, 3) * 8;
      blob(p, x, y, r, r * 0.8, "#1c241c", { depth: 0.12, alpha: 235, clip: (xx, yy, nx, ny) => p.filled(xx, yy) && yy < G && Math.hypot(nx, ny) < 0.75 + hash(xx >> 1, yy >> 1) * 0.3, col: (xx, yy, nx, ny) => (Math.hypot(nx, ny) > 0.7 ? "#3a4a30" : hash(xx, yy) > 0.85 ? "#2e3a2a" : "#1c241c") }); }   // flat, sooty, irregular
  };
  // Citric Mold (Aspergillus niger): black powdery patches on an onion (a common place to meet it), with a magnified view of its
  // spore heads: round black balls of spores on long upright stalks.
  D.citric_mold = (p) => {
    blob(p, 42, G - 28, 30, 28, "#c8904a", { depth: 1, spec: 0.5, col: (x, y, nx) => (Math.abs(Math.sin(Math.asin(MR.clamp(nx, -1, 1)) * 7)) < 0.1 ? "#8a5a2a" : "#c8904a") });   // onion: papery skin with lines running pole to pole
    for (let k = -2; k <= 2; k++) line(p, 42 + k * 3, G - 1, 42 + k * 5, G + 3, "#e8dcc0");   // roots
    poly(p, [[36, G - 58], [42, G - 74], [48, G - 58]], "#a87a4a");
    for (let i = 0; i < 260; i++) { const a = hash(i, 1) * Math.PI * 2, r = Math.sqrt(hash(i, 2)), x = 30 + Math.cos(a) * r * 16, y = G - 26 + Math.sin(a) * r * 12; if (p.filled(x | 0, y | 0)) px(p, x, y, hash(i, 3) > 0.3 ? [26, 26, 30] : [70, 70, 76]); }   // black spore powder in the onion's neck and layers
    blob(p, 98, G - 44, 28, 40, "#e8eef2", { alpha: 90, depth: 0.2 });   // the lens view
    for (const [x, h] of [[86, 54], [98, 68], [110, 48]]) { line(p, x, G - 6, x, G - h, "#d8d2c4", { w: 2 }); blob(p, x, G - h - 6, 8, 8, "#222226", { depth: 1, col: (xx, yy) => (hash(xx, yy) > 0.7 ? "#4a4a50" : "#222226") }); }   // conidiophores
  };
  // Plastic Eater (Pestalotiopsis microspora): white, cottony mycelium spreading over a yellow block of polyurethane foam, with
  // pitted, eaten-away hollows where it has digested the plastic.
  D.plastic_eater = (p) => {
    for (let y = 70; y < G; y++) for (let x = 20; x < 108; x++) { const hole = ((x - 58) / 20) ** 2 + ((y - 76) / 10) ** 2 < 1; if (hole && y < 84) continue;
      p.set(x, y, lit(hash(x >> 1, y >> 1) > 0.8 ? "#d8b030" : "#f0cc48", 0, y < 74 ? -1 : 0, 0.8, x, y), 255, 1); }   // foam block with an eaten hollow
    for (let i = 0; i < 40; i++) { const x = 22 + hash(i, 1) * 84, y = 66 + hash(i, 2) * 18; blob(p, x, y, 4 + hash(i, 3) * 6, 3 + hash(i, 4) * 3, "#f6f4f0", { depth: 0.8, alpha: 220 }); }
    for (let i = 0; i < 50; i++) { const x = 22 + hash(i, 5) * 84, y = 60 + hash(i, 6) * 14; line(p, x, y, x + (hash(i, 7) - 0.5) * 8, y - 4 - hash(i, 8) * 6, [250, 250, 250], { alpha: 170 }); }   // aerial hyphae
    for (let i = 0; i < 6; i++) blob(p, 30 + i * 13, 80 + hash(i, 9) * 18, 2.5, 1.6, "#2a2a2a");   // black acervuli (spore pustules)
  };
  // Brewer's Yeast (Saccharomyces cerevisiae): a magnified cluster of oval cells, several with small daughter buds, a few vacuoles, and
  // rising CO2 bubbles from fermentation.
  D.brewers_yeast = (p) => {
    blob(p, CX, G - 4, 56, 8, "#e8d8a8", { top: true, depth: 0.3 });
    const C = [[40, 84, 16], [64, 74, 18], [88, 86, 15], [52, 54, 14], [80, 50, 15], [66, 98, 14], [30, 64, 11]];
    for (const [x, y, r] of C) { blob(p, x, y, r, r * 0.82, "#f2e2b8", { depth: 1, spec: 0.5 }); blob(p, x - r * 0.2, y + r * 0.1, r * 0.34, r * 0.3, "#d8c8a8", { depth: 0.6, alpha: 200 });
      if (hash(x, y) > 0.35) blob(p, x + r * 0.95, y - r * 0.55, r * 0.38, r * 0.32, "#f6e8c4", { depth: 1 }); }   // daughter buds
    for (let i = 0; i < 9; i++) { const x = 20 + hash(i, 4) * 88, y = 14 + hash(i, 5) * 30, r = 2 + hash(i, 6) * 3; blob(p, x, y, r, r, "#e6f2fa", { alpha: 140, spec: 1.5 }); }
  };
  // Common Inky Cap (Coprinopsis atramentaria): clustered grey, bell-shaped, finely grooved caps (no shaggy scales), whitish stems;
  // within a day the gills and cap edge dissolve into black ink. Coming up through a sidewalk crack.
  D.inky_cap = (p) => {
    for (let y = G - 4; y < G + 10; y++) for (let x = 0; x < S; x++) if (Math.abs(x - 64 - Math.sin(y) * 2) > 7) px(p, x, y, hash(x >> 2, y >> 1) > 0.85 ? "#a8a8a4" : "#c4c2bc");   // sidewalk
    for (const [x, h, r, melt] of [[46, 60, 15, 0], [66, 74, 17, 1], [84, 54, 13, 1]]) { const top = G - h;
      stem(p, x, top + r * 1.3, G, 5, 7, "#f4f2ee", { lean: (64 - x) * 0.25 });
      poly(p, [[x - r, top + r * 1.6], [x - r * 1.02, top + r * 0.6], [x - r * 0.6, top], [x + r * 0.6, top], [x + r * 1.02, top + r * 0.6], [x + r, top + r * 1.6]], "#9a948c", { curve: 0.9, col: (xx) => ((xx - x) % 3 === 0 ? "#7a746e" : "#9a948c") });
      blob(p, x, top + 3, r * 0.5, 3, "#7a6a5a", { depth: 0.6 });
      if (melt) for (let xx = x - r; xx <= x + r; xx++) { const d = 3 + hash(xx, 3) * 8; for (let yy = top + r * 1.4; yy < top + r * 1.6 + d; yy++) px(p, xx, yy, [26, 22, 26]); } }
    droplet(p, 72, G - 6, "#16141a");
  };
  // Fairy Ring Mushroom (Marasmius oreades): small tan caps with a broad bump (umbo) in the middle, widely spaced pale gills, tough thin
  // stems; growing in an arc on a lawn, where the grass is a darker green band.
  D.fairy_ring = (p) => {
    for (let x = 0; x < S; x++) { const ring = Math.abs(((x - 64) / 70) ** 2 * 30 + 96 - (G + 2)) < 6; for (let k = 0; k < 4; k++) if (hash(x, k) > 0.35) line(p, x, G + 6, x + (hash(x, k + 4) - 0.5) * 4, G - 3 - hash(x, k + 8) * 6, tone(ring ? "#3a7a2a" : "#7aaa4a", 2 + (k & 1))); }
    for (const [x, h, r] of [[18, 22, 9], [40, 30, 11], [64, 34, 12], [88, 30, 11], [110, 22, 9]]) { const top = G - h;
      stem(p, x, top, G, 3, 3.5, "#d8c09a");
      gills(p, x, top, r * 0.9, r * 0.3, "#f0e2c4");
      cap(p, x, top, r, r * 0.5, "#d2a46a", { depth: 0.8, col: (xx, yy, nx, ny) => (Math.hypot(nx, ny) < 0.35 ? "#b07a42" : "#d2a46a") });
      blob(p, x, top - r * 0.45, r * 0.35, r * 0.22, "#b07a42", { depth: 0.8 }); }   // the umbo
  };
  // Dryad's Saddle (Cerioporus squamosus): a big fan-shaped cream-tan cap covered in brown, feather-like scales arranged in rings, a short
  // stem that is black at the base, and big angular cream pores below; on an elm stump.
  D.dryads_saddle = (p) => {
    log(p, 4, 84, 60, G, "oak"); blob(p, 32, 85, 28, 5, "#c9a06a", { depth: 0.3 });
    stem(p, 52, 74, 92, 8, 10, "#1e1814", { lean: -6, col: (x, y, nx, t) => (t < 0.4 ? "#d8c8a0" : "#1e1814") });
    bracket(p, 76, 72, 44, 26, "#e2cc98", { under: "#f2e6c8", uh: 0.32, wave: 0.04, lobes: 5, depth: 0.5,
      zone: (f, ang, x, y) => { const ringIx = Math.floor(f * 7); return (Math.abs(Math.sin(ang * (8 + ringIx * 2))) < 0.35 && f > 0.2 && f < 0.95 && (ringIx & 1)) ? "#8a5a32" : f < 0.2 ? "#b8986a" : "#e2cc98"; } });
    for (let x = 42; x < 116; x += 5) for (let y = 74; y < 82; y += 3) if (p.filled(x, y) && p.get(x, y)[1] > 200) blob(p, x + (y % 6 ? 2 : 0), y, 1.6, 1, "#c8b088", { depth: 0.3 });   // angular pores
  };
  // Artist's Conk (Ganoderma applanatum): a big, flat, woody shelf: grey-brown crust with ridged growth zones on top and a white pore
  // surface below that bruises brown, here with a little drawing scratched into it.
  D.artists_conk = (p) => {
    log(p, 2, 2, 30, G, "oak"); soil(p, 40, 70, { n: 4 });
    bracket(p, 30, 58, 64, 26, "#6e5e4e", { under: "#f6f2e8", uh: 0.62, wave: 0.03, lobes: 4, depth: 0.45,
      zone: (f) => (f > 0.92 ? "#f2ece2" : Math.floor(f * 8) % 2 ? "#6e5e4e" : "#5a4c3e") });
    const sx = 44, sy = 66;   // a simple drawing scratched into the pores: a tree on a hill
    line(p, sx, sy + 10, sx + 36, sy + 10, "#7a4a2a"); line(p, sx + 16, sy + 10, sx + 16, sy + 2, "#7a4a2a"); blob(p, sx + 16, sy, 6, 4, "#8a5a32", { alpha: 200, depth: 0.2, clip: (x, y) => p.filled(x, y) });
    line(p, sx + 26, sy + 6, sx + 34, sy + 4, "#7a4a2a");
  };

  // an open cup fungus seen from a little above: a bowl (outer surface) with the inner disc showing as an ellipse on top
  const cupF = (p, x, y, r, outCol, inCol, o = {}) => {
    blob(p, x, y, r, r * (o.deep ?? 0.7), outCol, { bottom: true, depth: 0.9, col: o.outTex });
    blob(p, x, y, r, r * 0.34, inCol, { depth: 0.25, bias: -0.1, col: (xx, yy, nx, ny) => (ny < -0.2 ? MR.Pix.toHex(tone(inCol, 1)) : inCol) });   // far inner wall shaded, near side lit
    for (let k = -r; k <= r; k++) { const yy = y - Math.sqrt(Math.max(0, 1 - (k / r) ** 2)) * r * 0.34; px(p, x + k, yy, o.rim || tone(outCol, 4)); px(p, x + k, y + Math.sqrt(Math.max(0, 1 - (k / r) ** 2)) * r * 0.34, o.rim || tone(outCol, 4)); }
  };
  // ---- Otztal, Copper Age Alps ----
  // Red Fly Agaric (Amanita muscaria var. muscaria): scarlet cap with white pyramidal warts, white free gills, a white skirt ring and a
  // bulbous base ringed with veil scraps; under birch. Button: a white warty egg with red showing through.
  D.red_fly_agaric = (p, st) => {
    soil(p, CX, 100, { leaves: ["#e0b030", "#c89020", "#8a4a26"] });
    if (st === 0) { blob(p, CX, G - 26, 22, 25, "#f7f2e6", { depth: 1 }); blob(p, CX, G - 36, 17, 13, "#d8241a", { top: true, depth: 0.9, clip: (x, y) => p.filled(x, y) }); warts(p, CX, G - 30, 19, 22, 34, "#fbf6ea", 7); return; }
    const rimY = G - 52;
    stem(p, CX, rimY, G - 10, 13, 17, "#fbf8ee", { occTop: 0.2 });
    blob(p, CX, G - 9, 16, 11, "#f7f2e4", { depth: 1, col: (x, y) => ((y - (G - 9)) % 3 === 0 && y > G - 12 ? "#ddd2b6" : "#f7f2e4") });
    ring(p, CX, rimY + 12, 12, "#fdfaf2", { drop: 7 });
    gills(p, CX, rimY, 40, 6, "#fbf8ee");
    cap(p, CX, rimY, 44, 17, "#d8241a", { depth: 0.7, spec: 0.6, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.45 ? "#c01812" : Math.hypot(nx, ny) > 0.9 ? "#e85a2a" : "#d8241a") });
    warts(p, CX, rimY, 42, 16, 44, "#fbf6ea", 9);
  };
  // Chaga (Inonotus obliquus): a black, deeply cracked, charcoal-like canker bursting from a white birch trunk; where it's broken, the inside
  // is rusty yellow-orange.
  D.chaga = (p) => {
    log(p, 30, 0, 98, G + 2, "birch"); soil(p, CX, 110, { n: 5 });
    const cell = (x, y) => { let b = 9e9, b2 = 9e9; for (let i = 0; i < 30; i++) { const d = Math.hypot(x - (40 + hash(i, 1) * 56), y - (30 + hash(i, 2) * 64)); if (d < b) { b2 = b; b = d; } else if (d < b2) b2 = d; } return b2 - b; };
    for (const [x, y, rx, ry] of [[62, 56, 22, 20], [74, 70, 20, 18], [56, 76, 16, 14], [70, 44, 14, 12]])
      blob(p, x, y, rx, ry, "#1e1a18", { depth: 1, col: (xx, yy) => (cell(xx, yy) < 1.6 ? "#060404" : hash(xx >> 1, yy >> 1) > 0.8 ? "#3a3230" : "#1e1a18") });   // black, deeply cracked crust
    blob(p, 84, 78, 10, 8, "#c0661e", { depth: 0.5, clip: (x, y) => p.filled(x, y), col: (x, y) => (hash(x, y) > 0.7 ? "#e09a3a" : "#c0661e") });   // broken face: rusty orange
  };
  // Larch Bolete (Suillus grevillei): slimy, glossy golden-orange cap, bright yellow pores (no gills), a stem with a whitish-yellow ring;
  // in larch needles. Button: the cap's edge still joined to the stem by a white veil.
  D.larch_bolete = (p, st) => {
    soil(p, CX, 104, { leaves: ["#e0c040", "#c8a030", "#d8b84a"], n: 16 });
    const rimY = G - (st ? 44 : 30), r = st ? 38 : 22;
    stem(p, CX, rimY, G - 2, st ? 12 : 10, st ? 14 : 12, "#e8c45a", { occTop: 0.2, col: (x, y, nx, t) => (t > 0.4 ? "#c8902a" : "#e8c45a") });
    if (st) ring(p, CX, rimY + 10, 9, "#f2e6b0", { drop: 4 }); else blob(p, CX, rimY + 4, r * 0.8, 4, "#f6f0dc", { depth: 0.5 });   // veil
    pores(p, CX, rimY, r * 0.92, st ? 6 : 4, "#f2d23a");
    cap(p, CX, rimY, r, st ? 15 : 13, "#e8901a", { depth: 0.8, spec: 1.6, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.45 ? "#c86a10" : "#e8901a") });
    sheen(p, CX - r * 0.6, rimY - 10, CX - r * 0.15, rimY - 13, 210);
  };
  // Amethyst Deceiver (Laccaria amethystina): small, deep violet caps (fading as they dry), thick widely spaced violet gills, fibrous violet stems.
  D.amethyst_deceiver = (p) => {
    soil(p, CX, 104, { leaves: ["#a8703a", "#8a5a30", "#c89040"] }); moss(p, 40, 40);
    for (const [x, h, r, dry] of [[42, 34, 17, 0], [72, 42, 21, 0], [100, 28, 14, 1]]) { const top = G - h, c = dry ? "#a894a8" : "#6a3a8a";
      stem(p, x, top, G, 7, 8, dry ? "#b8a4b4" : "#7a4a96", { col: (xx, yy) => (hash(xx, yy) > 0.7 ? "#5a2a76" : dry ? "#b8a4b4" : "#7a4a96") });
      blob(p, x, top + 1, r * 0.92, r * 0.34, c, { bottom: true, depth: 0.3, bias: -0.4 });
      for (let k = -r; k <= r; k += 3) line(p, x + k * 0.9, top + 2, x + k * 0.25, top + r * 0.32, MR.Pix.toHex(tone(c, 0)), { only: true });   // thick, widely spaced gills
      cap(p, x, top + 1, r, r * 0.62, c, { depth: 0.75, col: (xx, yy, nx, ny) => (Math.hypot(nx, ny) < 0.3 ? MR.Pix.toHex(tone(c, 2)) : Math.abs(Math.sin(Math.atan2(ny, nx) * 14)) < 0.15 ? MR.Pix.toHex(tone(c, 2)) : c) }); }   // finely scurfy, slightly striate
  };
  // Saffron Milk Cap (Lactarius deliciosus): an orange cap with darker concentric zones and a sunken centre, orange gills that stain green,
  // a short hollow orange stem with darker pits; cut, it bleeds carrot-orange latex.
  D.saffron_milkcap = (p) => {
    soil(p, CX, 100, { leaves: ["#a87038", "#8a5a30"], n: 6 });
    for (let i = 0; i < 30; i++) { const x = 10 + hash(i, 8) * 108, y = G - 3 + hash(i, 9) * 8; line(p, x, y, x + (hash(i, 10) - 0.5) * 18, y + (hash(i, 11) - 0.5) * 3, "#9a6a3a"); }   // pine needles
    const rimY = G - 38;
    stem(p, CX, rimY, G - 2, 15, 13, "#e8903a", { occTop: 0.25, col: (x, y) => (hash(x >> 1, y >> 1) > 0.88 ? "#c0601a" : "#e8903a") });
    gills(p, CX, rimY, 40, 6, "#f0902a", { decurrent: true });
    for (let x = CX - 34; x < CX - 20; x++) px(p, x, rimY + 3, "#5a9a6a", 210);   // green staining
    blob(p, CX, rimY, 44, 12, "#e2782a", { top: true, depth: 0.45, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny * 2); return d < 0.3 ? "#c85a1a" : Math.floor(d * 7) % 2 ? "#f0a050" : "#e2782a"; } });
    blob(p, CX, rimY - 7, 34, 5, "#c85a1a", { depth: 0.3, bias: -0.5, col: (x, y, nx, ny) => (Math.floor(Math.hypot(nx, ny) * 4) % 2 ? "#e2782a" : "#c05a1e") });
    droplet(p, CX + 36, rimY + 7, "#f07a1a"); droplet(p, CX + 39, rimY + 13, "#f07a1a");
  };
  // Parasol Mushroom (Macrolepiota procera): a huge cap with a dark brown central bump and brown scales on a pale background, free white
  // gills, a tall slender stem banded with a brown snakeskin pattern, a thick movable double ring. Young: a closed 'drumstick'.
  D.parasol = (p, st) => {
    for (let x = 4; x < 124; x++) for (let k = 0; k < 3; k++) if (hash(x, k) > 0.45) line(p, x, G + 6, x + (hash(x, k + 4) - 0.5) * 4, G - 3 - hash(x, k + 8) * 8, tone("#8ab04a", 2 + (k & 1)));   // meadow
    const snake = (x, y, nx, t) => ((y + Math.floor(Math.abs(nx) * 3)) % 6 < 3 && t > 0.08 ? "#9a7050" : "#efe6d6");
    if (!st) { stem(p, CX, G - 70, G, 6, 9, "#efe6d6", { col: snake, bulge: (t) => t * t * 6 }); blob(p, CX, G - 76, 14, 16, "#8a6a4a", { depth: 1, col: (x, y, nx, ny) => (ny < -0.4 ? "#5a3e28" : hash(x >> 1, y >> 1) > 0.5 ? "#8a6a4a" : "#d8c8b0") }); return; }
    const rimY = G - 86;
    stem(p, CX, rimY, G, 6, 9, "#efe6d6", { col: snake, bulge: (t) => t * t * 7 });
    blob(p, CX, rimY + 22, 10, 4, "#f2ece0", { depth: 0.7 }); line(p, CX - 9, rimY + 24, CX + 9, rimY + 24, tone("#9a7050", 2));   // movable ring
    gills(p, CX, rimY, 50, 6, "#f6f2ea");
    cap(p, CX, rimY, 56, 16, "#e6dccc", { depth: 0.6, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny); if (d < 0.22) return "#5a3e28"; return hash(Math.floor(Math.atan2(ny, nx) * 12), Math.floor(d * 7)) > 0.5 && d < 0.9 ? "#9a7a5a" : "#e6dccc"; } });
  };
  // Ergot (Claviceps purpurea): hard, dark purple-black, curved horn-like sclerotia sticking out of a grass/rye seed head in place of grains.
  D.ergot = (p) => {
    for (const [x, lean] of [[40, -6], [70, 2], [98, 8]]) {
      line(p, x, G + 4, x + lean, 30, "#b8a868", { w: 2 });
      for (let k = 0; k < 9; k++) { const y = 34 + k * 7, xx = x + lean * (1 - (y - 30) / (G - 26)); const side = k % 2 ? 1 : -1;
        if (k === 3 || k === 6) { tube(p, [[xx, y], [xx + side * 6, y - 8], [xx + side * 9, y - 18]], 5, 3, "#3a1e3a", { col: (a, b, t) => (t > 0.85 ? "#6a4a6a" : "#3a1e3a") }); }
        else { blob(p, xx + side * 4, y - 3, 3.4, 6, "#d8c070", { depth: 1 }); line(p, xx + side * 6, y - 8, xx + side * 9, y - 16, "#c8b060"); } } }   // grains with long awns, and ergots in their place
    soil(p, CX, 104, { col: "#6a5a3a", leaves: ["#c8b060", "#a89048"], n: 6 });
  };
  // Charcoal Loving Elf Cup (Geopyxis carbonaria): tiny shallow orange cups with a toothed white rim and a short stalk, by the hundreds on
  // burned, blackened ground.
  D.charcoal_cup = (p) => {
    blob(p, CX, G + 2, 62, 12, "#2a2422", { top: true, depth: 0.4, col: (x, y) => (hash(x >> 1, y) > 0.85 ? "#5a4e46" : "#2a2422") });   // burned soil and ash
    stem(p, 24, G - 30, G - 4, 7, 8, "#1a1414", { lean: 3, col: (x, y) => ((x + y) % 4 ? "#1a1414" : "#3a302a") });   // a charred stub
    const C = [[44, 10, 10], [66, 14, 12], [90, 10, 10], [56, 4, 7], [78, 4, 7], [102, 4, 6], [34, 2, 6]];
    C.sort((a, b) => a[1] - b[1]);
    for (const [x, h, r] of C) { const y = G - h - r * 0.5; stem(p, x, y, G - 2, 3, 3, "#e0b080"); cupF(p, x, y, r, "#e8844a", "#e8601a", { rim: [248, 236, 220], deep: 0.6 }); }
  };
  // ---- New England: Johnston, Memorial Park, Hemlock Hollow ----
  // Golden Chanterelle (Cantharellus flavus): egg-yolk yellow vase-shaped caps with wavy edges, blunt forking false gills (ridges) running
  // down the stem, solid stem; in moss under oaks.
  D.chanterelle = (p) => {
    moss(p, CX, 100); soil(p, CX, 104, { n: 5 });
    for (const [x, h, r] of [[40, 46, 18], [74, 60, 22], [100, 36, 14]]) { const top = G - h;
      poly(p, [[x - 6, G], [x + 6, G], [x + r, top + 6], [x - r, top + 6]], "#f2b63a", { curve: 0.7, col: (xx, yy) => { const u = (xx - x) / (6 + (r - 6) * (G - yy) / h); return Math.abs(Math.sin(u * 7 + (yy % 9 < 4 ? 0.4 : 0))) < 0.3 && yy < G - 6 ? "#d8941e" : "#f2b63a"; } });   // forking false gills
      blob(p, x, top + 4, r, 6, "#f6c040", { depth: 0.6, col: (xx, yy, nx) => (Math.abs(Math.sin(nx * 6 + x)) < 0.15 ? "#e8a428" : "#f6c040") });
      blob(p, x, top + 3, r * 0.6, 3, "#e8a830", { depth: 0.3, bias: -0.3 }); }   // depressed centre
  };
  // Hen of the Woods (Grifola frondosa): a large rosette of many overlapping grey-brown spoon-shaped caps on branching white stems,
  // white pores beneath; at the base of an oak.
  D.hen_of_the_woods = (p) => {
    log(p, 92, 0, 126, G, "oak"); soil(p, 60, 112, { n: 8 });
    blob(p, 56, G - 10, 26, 12, "#f2ece0", { depth: 0.8, col: (x, y) => (hash(x, y) > 0.7 ? "#e2d8c8" : "#f2ece0") });   // white branching base
    const F = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + hash(i, 5), rr = 6 + (i % 4) * 9, x = 56 + Math.cos(a) * rr * 1.3, y = G - 12 - (3 - (i % 4)) * 9 - Math.sin(a) * rr * 0.3; F.push([x, y, i]); }
    F.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of F) bracket(p, x, y, 10 + hash(i, 1) * 5, 7 + hash(i, 2) * 3, "#7a6a5a", { under: "#f2ece0", uh: 0.4, wave: 0.12, lobes: 4, seed: i, depth: 0.6,
        zone: (f) => (f > 0.86 ? "#a89a88" : f < 0.3 ? "#5a4c40" : "#7a6a5a") });
  };
  // Cauliflower Mushroom (Sparassis spathulata): a big creamy rounded mass of flat, wavy, ribbon-like lobes with faint zones, from a rooting
  // base at the foot of an oak.
  D.cauliflower = (p) => {
    soil(p, CX, 112, { n: 9 });
    blob(p, CX, G - 14, 42, 30, "#c8b488", { top: true, depth: 0.6 });   // shadowed core between the lobes
    blob(p, CX, G - 14, 42, 8, "#c8b488", { bottom: true, depth: 0.4 });
    // flat, wavy, ribbon-like lobes packed into a rounded mass, seen edge-on: bright upper edge, cream face, dark crevice below
    const Lb = []; for (let i = 0; i < 80; i++) { const a = Math.PI * (0.04 + 0.92 * hash(i, 1)), r = 0.25 + 0.75 * Math.sqrt(hash(i, 2)); Lb.push([CX + Math.cos(a) * r * 40, G - 10 - Math.sin(a) * r * 30, 7 + hash(i, 3) * 6, i]); }
    Lb.sort((a, b) => a[1] - b[1]);
    for (const [x, y, w, i] of Lb) { const h = 3 + hash(i, 4) * 2.5, tilt = (hash(i, 5) - 0.5) * 0.5;
      for (let k = -w; k <= w; k++) { const t = k / w, top = y - Math.sqrt(1 - t * t) * h + Math.sin(k * 0.8 + i) * 1.3 + k * tilt, bot = y + 2 + k * tilt;
        for (let yy = Math.floor(top); yy <= bot; yy++) px(p, x + k, yy, yy <= top + 1 ? "#fbf2dc" : yy >= bot - 0.5 ? "#9a8660" : MR.Pix.toHex(tone("#ead8ae", 3 - (t > 0.4 ? 1 : 0)))); } }
  };
  // Bleeding Tooth (Hydnellum peckii): a white, felty, corky cap that oozes bright red droplets when young, pinkish-brown with age; spines
  // (teeth) underneath; in conifer moss.
  D.bleeding_tooth = (p) => {
    moss(p, CX, 96, "#5a8a34");
    const rimY = G - 26;
    stem(p, CX, rimY, G - 2, 16, 20, "#7a5a4a");
    for (let x = CX - 28; x <= CX + 28; x += 2) line(p, x, rimY + 1, x + (x - CX) * 0.04, rimY + 6 + hash(x, 2) * 3, "#a8806a", { only: false });   // teeth under the cap
    cap(p, CX, rimY, 34, 18, "#f0e6e2", { depth: 0.6, col: (x, y, nx, ny) => { const d = Math.hypot(nx, ny); return d < 0.5 && hash(x >> 2, y >> 2) > 0.5 ? "#c89a8e" : d > 0.85 ? "#f8f2f0" : "#ece0dc"; } });
    for (let i = 0; i < 16; i++) { const a = 0.3 + hash(i, 1) * 2.5, rr = 0.2 + hash(i, 2) * 0.7, x = CX + Math.cos(a) * 34 * rr, y = rimY - Math.sin(a) * 16 * rr; if (p.filled(x | 0, y | 0)) droplet(p, x, y, "#d81e2a"); }
  };
  // Scarlet Cup (Sarcoscypha austriaca): a bright scarlet cup, whitish and finely hairy outside, on a short stalk from a buried twig.
  D.scarlet_cup = (p) => {
    soil(p, CX, 108, { leaves: ["#8a4a26", "#6a4a2a", "#a8703a"] }); moss(p, CX, 70);
    line(p, 14, G - 4, 116, G - 10, "#5a3e28", { w: 4 });   // the buried stick
    for (const [x, h, r] of [[46, 26, 17], [84, 34, 21]]) { const y = G - h;
      stem(p, x, y, G - 6, 5, 6, "#f0e6e2");
      cupF(p, x, y, r, "#f2e8e4", "#d8141e", { outTex: (xx, yy) => (hash(xx, yy) > 0.75 ? "#e0d0cc" : "#f2e8e4"), rim: [250, 240, 236] }); }   // pale, finely hairy outside; scarlet inside
  };
  // Old Man of the Woods (Strobilomyces strobilaceus): a bolete covered in coarse, shaggy grey-black scales over white, like a pinecone,
  // a woolly ring-zone veil hanging from the edge, grey-white pores, a shaggy grey stem.
  D.old_man_woods = (p) => {
    soil(p, CX, 100, { leaves: ["#8a4a26", "#b8662a"] });
    const rimY = G - 44;
    stem(p, CX, rimY, G - 2, 12, 15, "#8a8682", { col: (x, y) => (hash(x >> 1, y >> 1) > 0.6 ? "#3a3634" : "#9a9692") });
    pores(p, CX, rimY, 34, 6, "#c8c4bc");
    cap(p, CX, rimY, 38, 22, "#e8e4de", { depth: 0.85, col: (x, y, nx, ny) => { const ix = Math.floor((x + (Math.floor(y / 5) % 2) * 3) / 6), iy = Math.floor(y / 5); const u = ((x + (iy % 2) * 3) % 6) / 6, v = (y % 5) / 5; return (u + v * 0.6 > 0.45 && hash(ix, iy) > 0.15) ? "#2e2a28" : "#e8e4de"; } });   // pinecone-like scales
    for (let x = CX - 36; x <= CX + 36; x += 3) line(p, x, rimY, x + (hash(x, 1) - 0.5) * 2, rimY + 4 + hash(x, 2) * 3, "#4a4644");   // ragged veil remnants on the margin
  };
  // Bird's Nest Fungus (Crucibulum laeve): tiny tawny cups, each holding several flat whitish 'eggs' (peridioles) full of spores; a raindrop
  // splashing one out. On wood chips.
  D.birds_nest = (p) => {
    for (let i = 0; i < 40; i++) { const x = 6 + hash(i, 1) * 116, y = G - 2 + hash(i, 2) * 10; blob(p, x, y, 5 + hash(i, 3) * 4, 2, hash(i, 4) > 0.5 ? "#c89a5a" : "#a8784a", { depth: 0.4 }); }   // wood chips
    for (const [x, h, r] of [[34, 22, 13], [66, 30, 17], [98, 20, 12]]) { const y = G - h;
      poly(p, [[x - r, y], [x + r, y], [x + r * 0.55, G - 2], [x - r * 0.55, G - 2]], "#c8a060", { curve: 0.7, col: (xx, yy) => (hash(xx, yy) > 0.75 ? "#a8804a" : "#c8a060") });   // the cup (bristly outside)
      blob(p, x, y, r, r * 0.3, "#3a2a1a", { depth: 0.3 });
      for (let k = 0; k < 5; k++) blob(p, x - r * 0.5 + k * r * 0.25, y + 0.5 + (k % 2), r * 0.17, r * 0.12, "#ece4d0", { depth: 1 }); }   // the eggs
    droplet(p, 66, 40, "#a8d0f0"); for (const [dx, dy] of [[-10, -6], [12, -8], [-4, -12]]) blob(p, 66 + dx, G - 34 + dy, 2, 1.4, "#ece4d0");
  };
  // Bolete Eater (Hypomyces chrysospermus): a bolete swallowed by a mold: first a white fuzzy coat, then bright golden-yellow powdery spores.
  D.bolete_eater = (p) => {
    soil(p, CX, 100, { leaves: ["#8a4a26", "#b8662a"] });
    const rimY = G - 40;
    stem(p, CX, rimY, G - 2, 16, 20, "#f2e8b8", { col: (x, y) => (hash(x, y) > 0.6 ? "#e8c838" : "#f6ecc0") });
    blob(p, CX, rimY, 34, 6, "#e8c838", { bottom: true, depth: 0.3 });
    cap(p, CX, rimY, 38, 20, "#f0d040", { depth: 0.8, col: (x, y, nx, ny) => { const d = Math.hypot(nx + 0.3, ny); return d < 0.45 ? (hash(x, y) > 0.5 ? "#fbf6ea" : "#f2ecdc") : hash(x, y) > 0.7 ? "#d8b020" : "#f0d040"; } });   // white where the mold is young, gold where it's sporing
    for (let i = 0; i < 12; i++) blob(p, CX - 20 + hash(i, 5) * 40, rimY - 26 - hash(i, 6) * 12, 1.4, 1.4, "#f0d040", { alpha: 170 });   // spore dust
  };
  // Old Man's Beard (Usnea): pale grey-green, hair-like branching strands hanging from a twig, each with a stretchy white central cord.
  D.usnea = (p) => {
    line(p, 4, 18, 124, 26, "#4a3a2e", { w: 5 }); line(p, 70, 23, 96, 6, "#4a3a2e", { w: 3 });
    // hanging tufts: each a few thick main strands that fork repeatedly, covered in short perpendicular fibrils; pale grey-green
    const strand = (x, y, a, len, d, w) => { if (d > 3 || len < 3) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      line(p, x, y, x2, y2, d < 1 ? "#6e8e62" : d < 3 ? "#86a676" : "#9cba8a", { w, tag: 2 });
      for (let k = 2; k < len; k += 5) { const sx = x + Math.cos(a) * k, sy = y + Math.sin(a) * k, s = k % 6 < 3 ? 1 : -1; line(p, sx, sy, sx - Math.sin(a) * 2 * s, sy + Math.cos(a) * 2 * s, "#a8c498", { tag: 2 }); }
      strand(x2, y2, a - 0.3 - hash(d, x | 0) * 0.2, len * 0.72, d + 1, Math.max(1, w - 1)); strand(x2, y2, a + 0.25 + hash(d, y | 0) * 0.2, len * 0.68, d + 1, Math.max(1, w - 1)); };
    for (const [x, y, len] of [[20, 20, 26], [44, 22, 34], [66, 24, 30], [90, 25, 36], [112, 26, 24], [82, 14, 18]]) for (let j = 0; j < 3; j++) strand(x + (j - 1) * 4, y, Math.PI / 2 + (j - 1) * 0.18, len * (0.8 + hash(x, j) * 0.3), 0, 2);
  };
  // Wolf's Milk (Lycogala epidendrum): a slime mold's pinkish-orange to grey-brown pea-sized beads clustered on a rotting log; one popped,
  // oozing pink paste.
  D.wolfs_milk = (p) => {
    lyingLog(p, 0, 124, 98, 18, "oak");
    for (let i = 0; i < 16; i++) { const x = 18 + hash(i, 1) * 92, y = 80 + hash(i, 2) * 10 - (hash(i, 7) > 0.5 ? 6 : 0), r = 4 + hash(i, 3) * 4, old = hash(i, 4) > 0.65;
      blob(p, x, y, r, r * 0.92, old ? "#8a7a6a" : "#e07a62", { depth: 1, spec: 0.7, col: (xx, yy) => (hash(xx, yy) > 0.85 ? (old ? "#6a5a4a" : "#c85a4a") : old ? "#8a7a6a" : "#e07a62") }); }
    blob(p, 64, 74, 7, 6, "#d86a56", { depth: 1 }); blob(p, 68, 70, 4, 3, "#f2a4a0", { depth: 1, spec: 1 }); droplet(p, 72, 76, "#f4a4a4");   // popped: pink paste
  };
  // Chocolate Tube Slime (Stemonitis): clusters of slender, fuzzy rust-brown cylinders on hair-thin shiny black stalks, on rotting wood.
  D.chocolate_tube = (p) => {
    lyingLog(p, 0, 124, 108, 12, "oak");
    for (let i = 0; i < 16; i++) { const x = 30 + i * 4.5 + (hash(i, 1) - 0.5) * 3, h = 44 + hash(i, 2) * 24, lean = (i - 8) * 0.8;
      line(p, x, 96, x + lean * 0.3, 96 - h * 0.25, "#141012");
      stem(p, x + lean * 0.3, 96 - h, 96 - h * 0.25, 4, 4.4, "#7a3e22", { lean: -lean * 0.15, col: (xx, yy) => (hash(xx, yy) > 0.6 ? "#9a5634" : "#6a321c") }); }
  };

  // ---------- entry points ----------
  const ID = new Map(); // art object -> [species id, stage]
  function lookup(art) { if (!ID.size) for (const [id, sp] of Object.entries(MR.SP)) sp.stages.forEach((s, i) => ID.set(s.art, [id, i])); return ID.get(art) || [null, 0]; }
  function paint(art, id, stage) {
    if (id === undefined) [id, stage] = lookup(art);
    const p = new P(S, S), fn = D[id];
    if (fn) fn(p, stage || 0, art); else blob(p, CX, G - 30, 30, 30, art.cap || "#c0a080");
    outline(p);
    return p;
  }
  // coloured outline: each edge pixel becomes a deep, hue-kept version of itself; a few pixels on the lit edge stay light
  function outline(p) {
    const edge = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (p.filled(x, y) && (!p.filled(x - 1, y) || !p.filled(x + 1, y) || !p.filled(x, y - 1) || !p.filled(x, y + 1))) edge.push([x, y]);
    for (const [x, y] of edge) { const c = p.get(x, y); if (c[3] < 255 || p.tag[y * S + x] === 2) continue; const lit_ = !p.filled(x - 1, y - 1) && x < S / 2 && y < S * 0.6 && hash(x, y) > 0.55;
      p.set(x, y, lit_ ? [c[0], c[1], c[2]] : [c[0] * 0.32 + 10, c[1] * 0.3 + 6, c[2] * 0.34 + 14]); }
  }
  // back view: mirrored, larger and slightly darker (seen against the light). The canvas grows with the scale (128 -> 154)
  // so nothing is cropped: your mushroom stands above the text box, so a cropped base showed as cut-off feet.
  // Its ground line sits backGround px above the canvas bottom (the battle scene puts a shadow there).
  const BS = 1.2, BW = Math.ceil(S * BS);
  function back(front) { const b = front.flipped().scaled(BS, 0, 0, BW, BW); return b.tint(0.88); }
  // D and kit let later files (59_postgame.js) add painters for their own species with the same tools.
  return { paint, back, size: S, backGround: Math.round(BW - G * BS), D, kit: { S, CX, G, hash, tone, H, lit, px, blob, stem, poly, line, shade, shadeEllipse, soil, moss, log, lyingLog, bracket, trunk, gills, pores, cap, warts, ring, sheen, droplet, tube, cupF, hoof, oysterFans, notchedLog } };
})();
