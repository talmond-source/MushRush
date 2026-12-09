// Placeholder battle sprites for every species stage, painted from the `art` params in the species data.
// Real ChatGPT art (art/species/<id>_<stage>_front.png etc.) replaces these automatically.
MR.ArtMush = (() => {
  const { P, hex, mix, hash } = MR.Pix;
  const S = 96, G = 90; // canvas size, ground line
  const L = (c, k) => MR.Pix.toHex(mix(hex(c), k));

  function wood(p, x0, x1, y0, y1, birch) {   // a chunk of log/bark the shelf fungi grow on
    const bark = birch ? "#e9e6df" : "#6b4a2e";
    p.poly([[x0, y1], [x0 + 4, y0], [x1, y0 + 2], [x1 - 2, y1]], bark);
    for (let i = 0; i < 9; i++) { const yy = y0 + 4 + ((y1 - y0 - 8) * i) / 9; if (birch) p.line(x0 + 3, yy, x0 + 3 + 3 + hash(i, 3) * 6, yy, "#2b2622", { only: true }); else p.line(x0 + 2 + hash(i, 1) * (x1 - x0 - 4), y0 + 3, x0 + 2 + hash(i, 1) * (x1 - x0 - 4), y1 - 2, L(bark, 0.7), { only: true }); }
  }
  function moss(p, cx, w) { for (let i = 0; i < w; i += 2) { const h = 2 + Math.floor(hash(i, 9) * 4); p.column(cx - w / 2 + i, G - h, G + 2, 2, 2, hash(i, 2) > 0.5 ? "#4f8a3a" : "#6aa84c"); } }

  const SH = {
    cap(p, a) {
      const stemH = a.stemH * 70, stemW = a.stemW * 44, capY = G - stemH, rx = Math.min(47, a.w * 50), ry = a.h * 74 * (1 - 0.5 * (a.flat || 0));
      if (a.volva) p.ellipse(48, G - 3, stemW * 0.95, 6, L(a.stem, 0.95), { half: "top" });
      p.column(48, capY - 2, G - 1, stemW * 0.85, stemW * (a.reticulate ? 1.35 : 1.05), a.stem);
      if (a.reticulate) for (let y = capY + 4; y < G - 4; y += 4) for (let x = 48 - stemW; x < 48 + stemW; x += 4) p.line(x, y, x + 2, y + 2, L(a.stem, 0.86), { only: true });
      if (a.ring) p.ellipse(48, capY + stemH * 0.28, stemW * 0.62, 3.5, L(a.stem, 0.97));
      const under = a.pores || a.gills || L(a.cap, 1.25);
      p.ellipse(48, capY, rx * 0.9, Math.max(3, ry * 0.2), under, { half: "bottom", flat: true });
      if (a.gills) for (let x = 48 - rx * 0.85; x < 48 + rx * 0.85; x += 3) p.line(x, capY + 1, 48 + (x - 48) * 0.3, capY + ry * 0.12, L(a.gills, 0.82), { only: true });
      p.ellipse(48, capY, rx, ry, a.cap, { half: "top" });
      if (a.dip) p.ellipse(48, capY - ry * 0.72, rx * 0.45, ry * 0.22, L(a.cap, 0.82), { noShade: true, clip: (x, y) => p.filled(x, y) });
      if (a.zones) for (let k = 1; k <= 3; k++) p.ellipse(48, capY, rx * (1 - k * 0.22), ry * (1 - k * 0.22), a.zones, { half: "top", clip: (x, y) => { const nx = (x - 48) / (rx * (1 - k * 0.22)), ny = (y - capY) / (ry * (1 - k * 0.22)); return nx * nx + ny * ny > 0.82; } });
      if (a.warts) for (let i = 0; i < 26; i++) { const t = hash(i, 7) * Math.PI, rr = 0.25 + hash(i, 8) * 0.65; const x = 48 + Math.cos(t) * rx * rr, y = capY - Math.sin(t) * ry * rr * 0.95; p.ellipse(x, y, 2.2, 1.6, a.warts, { noShade: true }); }
    },
    egg(p, a) {
      if (a.pink) { for (let i = 0; i < 5; i++) p.line(48 + (i - 2) * 6, G - 2, 48 + (i - 2) * 12, G + 4, "#e7b8c8", { w: 2 }); }
      p.ellipse(48, G - 26, 24, 27, a.veil);
      if (!a.pink) { p.ellipse(48, G - 42, 15, 10, a.cap, { clip: (x, y) => p.filled(x, y) }); for (let i = 0; i < 7; i++) p.ellipse(40 + hash(i, 4) * 16, G - 47 + hash(i, 5) * 10, 2.5, 2, a.veil, { noShade: true }); }
      else for (let i = 0; i < 4; i++) p.line(36 + i * 8, G - 48 + i * 3, 40 + i * 8, G - 10, L(a.veil, 0.88), { only: true });
    },
    knob(p, a) {
      if (a.tip) { // reishi antler
        moss(p, 48, 40); p.column(48, G - 60, G, 14, 22, a.cap, { lean: -4 }); p.column(66, G - 38, G, 10, 14, a.cap, { lean: 4 });
        p.ellipse(46, G - 60, 9, 7, a.tip); p.ellipse(67, G - 38, 6, 5, a.tip);
        if (a.glossy) for (let y = G - 55; y < G - 5; y += 9) p.line(42, y, 44, y + 4, L(a.cap, 1.5), { only: true });
        return;
      }
      wood(p, 4, 30, 18, G, false);
      const blobs = [[46, 64, 18, 14], [64, 54, 14, 12], [56, 76, 16, 11], [72, 72, 11, 9], [40, 44, 10, 9]];
      for (const [x, y, rx, ry] of blobs) { p.ellipse(x, y, rx, ry, a.cap); p.ellipse(x + rx * 0.2, y + ry * 0.35, rx * 0.7, ry * 0.45, a.pore, { clip: (xx, yy) => p.filled(xx, yy), half: "bottom" }); }
    },
    shelf(p, a) {
      wood(p, 4, 26, 6, G, false);
      const n = a.tiers, step = 72 / (n + 0.5);
      for (let i = 0; i < n; i++) {
        const y = 14 + step * (i + 0.6), rx = (a.tiers === 1 ? 52 : 40 + (i % 2) * 8) * (a.thin ? 0.95 : 1), ry = a.tiers === 1 ? 30 : step * 0.9;
        p.ellipse(22, y, rx, ry * 0.32, a.pore, { half: "bottom", flat: true });
        p.ellipse(22, y, rx, ry * (a.thin ? 0.7 : 0.9), a.cap, { half: "top" });
        if (a.bands) a.bands.forEach((bc, k) => { const f = 1 - (k + 1) / (a.bands.length + 1.2); p.ellipse(22, y, rx * f, ry * (a.thin ? 0.7 : 0.9) * f, bc, { half: "top", clip: (x, yy) => { const nx = (x - 22) / (rx * f), ny = (yy - y) / (ry * (a.thin ? 0.7 : 0.9) * f); return nx * nx + ny * ny > 0.72; } }); });
        if (a.glossy) p.line(22 + rx * 0.3, y - ry * 0.55, 22 + rx * 0.55, y - ry * 0.3, "#ffffff", { only: true, alpha: 150 });
      }
    },
    hoof(p, a) {
      wood(p, 4, 28, 2, G, true);
      for (let k = 0; k < 2; k++) {
        const cy = 30 + k * 38, rx = 46 - k * 8, ry = 22 - k * 3;
        p.ellipse(26, cy, rx, ry, a.cap, { clip: (x, y) => x > 26 && y < cy + ry * 0.55 });
        for (let r = 1; r <= 4; r++) { const f = 1 - r * 0.17; p.ellipse(26, cy + 2, rx * f, ry * f, a.bands[r % 2], { clip: (x, y) => x > 26 && y < cy + ry * 0.55 && (() => { const nx = (x - 26) / (rx * f), ny = (y - cy - 2) / (ry * f); return nx * nx + ny * ny > 0.86; })() }); }
        p.line(28, Math.round(cy + ry * 0.55), 26 + rx * 0.8, Math.round(cy + ry * 0.55), a.pore, { w: 2, only: true });
      }
    },
    puff(p, a) {
      moss(p, 48, 60); const r = 34 * a.size;
      p.ellipse(48, G - r * 0.85, r, r * 0.86, a.cap);
      if (a.pointed) p.poly([[44, G - r * 1.65], [48, G - r * 1.95], [52, G - r * 1.65]], a.cap);
      if (a.cracked) for (let i = 0; i < 16; i++) { const x = 48 + (hash(i, 1) - 0.5) * r * 1.6, y = G - r * 0.85 + (hash(i, 2) - 0.6) * r * 1.2; p.line(x, y, x + (hash(i, 3) - 0.5) * 12, y + (hash(i, 4) - 0.5) * 8, L(a.cap, 0.7), { only: true }); }
      else for (let i = 0; i < 10; i++) p.set(48 + (hash(i, 5) - 0.5) * r * 1.4, G - r * (0.4 + hash(i, 6)), hex(L(a.cap, 0.9)));
    },
    star(p, a) {
      const n = 8; for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2 + 0.2, ex = 48 + Math.cos(t) * 44, ey = G - 16 + Math.sin(t) * 12;
        const t1 = t - 0.28, t2 = t + 0.28; p.poly([[48 + Math.cos(t1) * 16, G - 16 + Math.sin(t1) * 6], [ex, ey], [48 + Math.cos(t2) * 16, G - 16 + Math.sin(t2) * 6]], Math.sin(t) > 0 ? L(a.cap, 0.8) : a.cap);
      }
      p.ellipse(48, G - 30, 19, 17, a.sac); p.poly([[44, G - 45], [48, G - 52], [52, G - 45]], a.sac); p.ellipse(48, G - 49, 2, 2, L(a.sac, 0.55), { noShade: true });
    },
    tooth(p, a) {
      wood(p, 70, 94, 4, G, false);
      const cy = 38, rx = 30 + a.len * 6, ry = 22;
      p.ellipse(50, cy, rx, ry, a.cap);
      for (let x = 50 - rx + 3; x < 50 + rx - 2; x += 2) { const top = cy + Math.sqrt(Math.max(0, 1 - ((x - 50) / rx) ** 2)) * ry * 0.4, len = (14 + hash(x, 1) * 18) * a.len + 6; p.column(x, top, top + len, 2, 1, hash(x, 2) > 0.5 ? a.cap : L(a.cap, 0.92)); }
    },
    cluster(p, a) {
      const n = a.n, sc = a.scale;
      const pos = Array.from({ length: n }, (_, i) => { const t = n === 1 ? 0 : i / (n - 1) - 0.5; return { x: 48 + t * 62 * sc, h: (46 + (1 - Math.abs(t) * 1.6) * 18) * sc, r: (15 + hash(i, 3) * 5) * sc, lean: t * 18 }; });
      pos.sort((u, v) => v.h - u.h);
      for (const q of pos) {
        p.column(48 + q.lean * 0.2, G - q.h, G, 6 * sc + 2, 9 * sc, a.stem, { lean: -q.lean });
        const cx = 48 + q.lean * 0.2 + q.lean * -0.1, cy = G - q.h;
        if (a.funnel) { p.ellipse(q.x, cy, q.r, q.r * 0.4, L(a.cap, 0.85), { half: "bottom" }); p.ellipse(q.x, cy, q.r, q.r * 0.45, a.cap, { half: "top" }); p.ellipse(q.x, cy - 1, q.r * 0.55, q.r * 0.2, L(a.cap, 0.75), { noShade: true }); }
        else { p.ellipse(q.x, cy, q.r * 0.9, q.r * 0.25, L(a.stem, 1.05), { half: "bottom" }); p.ellipse(q.x, cy, q.r, q.r * 0.62, a.cap, { half: "top" }); for (let i = 0; i < 5; i++) p.ellipse(q.x + (hash(i, q.x) - 0.5) * q.r, cy - q.r * 0.35 * hash(i, 2), 1.4, 1, L(a.cap, 0.6), { noShade: true }); }
        if (a.ring) p.ellipse(q.x * 0.5 + (48 + q.lean * 0.2) * 0.5, cy + q.h * 0.25, 4 * sc + 1, 2, "#f3ead2");
      }
      if (a.glow) p.glow(a.glow, 4, 80);
    },
    oyster(p, a) {
      wood(p, 2, 24, 4, G, false);
      for (let i = 0; i < a.n; i++) {
        const y = 16 + (i * 66) / a.n + 6, rx = (24 + hash(i, 1) * 10) * a.scale + 8, ry = (14 + hash(i, 2) * 6) * a.scale + 4, cx = 24 + rx * 0.6;
        p.ellipse(cx, y, rx, ry * 0.45, L(a.cap, 1.35), { half: "bottom", flat: true });
        for (let k = 0; k < 8; k++) p.line(24, y + 1, cx + (k / 7 - 0.3) * rx * 1.3, y + ry * 0.38, L(a.cap, 1.1), { only: true });
        p.ellipse(cx, y, rx, ry, a.cap, { half: "top" });
      }
      if (a.glow) p.glow(a.glow, 3, 90);
    },
    strands(p, a) {
      p.ellipse(48, G + 2, 44, 10, "#5a3d27", { half: "top" });
      const tips = [];
      const branch = (x, y, ang, len, d) => { if (d > 4 || len < 5) { tips.push([x, y]); return; } const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; p.line(x, y, x2, y2, a.cap, { w: d < 2 ? 3 : 2 }); branch(x2, y2, ang - 0.45 + hash(d, x | 0) * 0.3, len * 0.78, d + 1); branch(x2, y2, ang + 0.4 - hash(d, y | 0) * 0.3, len * 0.72, d + 1); };
      branch(48, G - 4, -Math.PI / 2, 22, 0); branch(38, G - 2, -Math.PI / 2 - 0.5, 16, 1); branch(60, G - 2, -Math.PI / 2 + 0.5, 16, 1);
      for (const [x, y] of tips) p.ellipse(x, y, 2, 2, a.tip);
    },
    lobster(p, a) {
      moss(p, 48, 50); p.column(48, G - 34, G, 18, 14, L(a.cap, 0.95));
      const pts = []; for (let i = 0; i <= 24; i++) { const t = Math.PI + (i / 24) * Math.PI; pts.push([48 + Math.cos(t) * 40, G - 38 + Math.sin(t) * 22 + Math.sin(i * 1.7) * 4]); }
      pts.push([86, G - 30], [70, G - 26], [48, G - 30], [26, G - 26], [10, G - 30]);
      p.poly(pts, a.cap);
      for (let i = 0; i < 40; i++) p.set(20 + hash(i, 1) * 56, G - 52 + hash(i, 2) * 22, hex(L(a.cap, 0.75)));
      for (let x = 16; x < 82; x += 5) p.line(x, G - 30, 48 + (x - 48) * 0.4, G - 22, L(a.cap, 0.78), { only: true });
    },
    club(p, a) {
      moss(p, 48, 56);
      for (let i = 0; i < a.n; i++) { const x = 30 + i * 18, h = 52 + hash(i, 1) * 18, lean = (i - 1) * 6; p.column(x, G - h * 0.6, G, 5, 6, a.stem, { lean: -lean }); p.column(x + lean * 0.1, G - h, G - h * 0.55, 8, 9, a.cap); p.ellipse(x + lean * 0.1, G - h, 4.5, 4, a.cap); for (let k = 0; k < 10; k++) p.set(x - 3 + hash(k, i) * 7, G - h + hash(k, i + 9) * h * 0.45, hex(L(a.cap, 0.75))); }
    },
    jelly(p, a) {
      wood(p, 6, 90, 70, G, false);
      const lobes = [[48, 46, 22, 18], [30, 54, 16, 14], [66, 54, 17, 15], [40, 34, 13, 11], [58, 36, 14, 11], [48, 62, 18, 10]];
      for (const [x, y, rx, ry] of lobes) p.ellipse(x, y, rx, ry, a.cap);
      for (const [x, y, rx] of lobes) p.line(x - rx * 0.4, y - 4, x - rx * 0.1, y - 7, "#fff6c8", { only: true });
    },
    slime(p, a) {
      if (a.mound) {
        p.ellipse(48, G - 18, 40, 22, a.cap, { half: "top" }); p.ellipse(48, G - 18, 40, 6, L(a.cap, 0.85), { half: "bottom" });
        for (let i = 0; i < 60; i++) p.ellipse(16 + hash(i, 1) * 64, G - 36 + hash(i, 2) * 22, 1.5, 1.2, hash(i, 3) > 0.5 ? L(a.cap, 0.7) : L(a.cap, 1.25), { noShade: true, clip: (x, y) => p.filled(x, y) });
        return;
      }
      const br = (x, y, ang, len, d) => { if (d > 5) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len * 0.45; p.line(x, y, x2, y2, a.cap, { w: Math.max(1, 4 - d) }); br(x2, y2, ang - 0.5, len * 0.75, d + 1); br(x2, y2, ang + 0.5, len * 0.75, d + 1); };
      p.ellipse(48, G - 10, 16, 8, a.cap); for (let k = 0; k < 6; k++) br(48, G - 10, (k / 6) * Math.PI * 2, 14, 0);
    },
    lichen(p, a) {
      for (let i = 0; i < 12; i++) p.ellipse(18 + hash(i, 1) * 60, G - 2 - hash(i, 2) * 6, 6, 3, L(a.cap, 0.9));
      for (let i = 0; i < 6; i++) { const x = 22 + i * 10 + hash(i, 3) * 4, h = 30 + hash(i, 4) * 26; p.column(x, G - h, G - 2, 3, 4, a.cap); if (hash(i, 5) > 0.3) { p.line(x, G - h * 0.7, x + 6, G - h * 0.85, a.cap, { w: 2 }); p.ellipse(x + 6, G - h * 0.88, 3, 2.5, a.tip); } p.ellipse(x, G - h - 1, 4, 3.5, a.tip); }
    },
    stinkhorn(p, a) {
      p.ellipse(48, G - 8, 16, 10, "#efe6da");
      p.column(48, G - 62, G - 8, 9, 13, a.stem);
      for (let y = G - 58; y < G - 10; y += 3) for (let x = 40; x < 56; x += 3) p.set(x + (y % 2), y, hex(L(a.stem, 0.85)));
      p.poly([[40, G - 60], [48, G - 82], [56, G - 60]], a.cap); p.ellipse(48, G - 81, 3, 2, "#f7f1e6", { noShade: true });
    },
    trumpet(p, a) {
      moss(p, 48, 64);
      for (let i = 0; i < a.n; i++) { const x = 30 + i * 18, h = 54 + hash(i, 1) * 14, s = 0.8 + hash(i, 2) * 0.3;
        p.poly([[x - 4, G], [x + 4, G], [x + 14 * s, G - h], [x - 14 * s, G - h]], a.cap);
        p.ellipse(x, G - h, 14 * s, 5, a.inner, { noShade: true }); p.ellipse(x, G - h + 1, 8 * s, 2.5, L(a.inner, 0.6), { noShade: true }); }
    },
    morel(p, a) {
      moss(p, 48, 40); p.column(48, G - 38, G, 16, 20, a.stem);
      p.poly([[30, G - 34], [34, G - 64], [48, G - 86], [62, G - 64], [66, G - 34]], a.cap);
      for (let y = G - 80; y < G - 36; y += 7) for (let x = 30; x < 68; x += 8) { const xx = x + ((y / 7) % 2) * 4; if (p.filled(xx, y) && p.filled(xx + 4, y + 4)) p.ellipse(xx + 2, y + 2, 2.6, 2.8, a.pit, { noShade: true }); }
    },
    shaggy(p, a) {
      p.column(48, G - 40, G, 8, 10, a.stem); p.ellipse(48, G - 36, 6, 2, "#ffffff");
      const top = G - 86, bot = a.inky ? G - 44 : G - 34;
      p.poly([[34, bot], [33, top + 18], [40, top], [56, top], [63, top + 18], [62, bot]], a.cap);
      for (let y = top + 6; y < bot; y += 6) for (let x = 36; x < 62; x += 7) { const xx = x + ((y / 6) % 2) * 3; p.poly([[xx, y], [xx + 4, y + 1], [xx + 2, y + 4]], a.scales, { noShade: true }); }
      if (a.inky) { p.rect(33, bot - 6, 30, 8, "#1c1a1f"); for (let i = 0; i < 6; i++) p.column(35 + i * 5, bot, bot + 6 + hash(i, 1) * 16, 3, 2, "#1c1a1f", { noShade: true }); }
    },
  };

  function paint(art) {
    const p = new P(S, S);
    (SH[art.shape] || SH.cap)(p, art);
    p.outline(0.42);
    if (art.glow && !["cluster", "oyster"].includes(art.shape)) p.glow(art.glow, 3, 60);
    return p;
  }
  function back(front) { // DS-style back view: mirrored, larger, cropped at the bottom, a touch darker
    const b = front.flipped().scaled(1.2, -10, 4); return b.tint(0.9);
  }
  return { paint, back };
})();
