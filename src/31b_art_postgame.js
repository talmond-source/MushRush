// Battle sprites for the after-the-Moon species, painted with the same kit as 31_art_mushrooms.js.
(() => {
  const { D, kit } = MR.ArtMush;
  const { CX, G, hash, tone, px, blob, stem, poly, line, soil, moss, lyingLog, gills, pores, cap, sheen } = kit;

  // Bay Bolete (Imleria badia): smooth chestnut-to-bay cap, slightly tacky; pale yellow pores that bruise blue-green; slim, streaky
  // brownish stem with no net. Under pines in sandy soil.
  D.bay_bolete = (p, st) => {
    soil(p, CX, 100, { leaves: ["#8a5a2a", "#b07a3a", "#5a7a2a"] });
    for (let i = 0; i < 10; i++) line(p, 14 + i * 10, 118, 20 + i * 10 + hash(i, 3) * 4, 112, "#6a8a3a");   // pine needles
    const capRx = st ? 40 : 26, capH = st ? 20 : 17, stemH = st ? 46 : 32, rimY = G - stemH;
    stem(p, CX + 2, rimY - 2, G - 1, st ? 15 : 13, st ? 19 : 17, "#c8a26a", { occTop: 0.25,
      col: (x, y, nx, t) => (((x + y * 0.3) | 0) % 5 === 0 ? "#a8804a" : t > 0.85 ? "#e8d8b0" : "#c8a26a") });   // streaky, darker than the pores
    pores(p, CX, rimY, capRx * 0.92, 5 + st * 2, "#e6d870");
    if (st) { blob(p, CX + 18, rimY + 3, 6, 2.4, "#4a8a7a", { depth: 0.2 }); blob(p, CX + 14, rimY + 3, 3, 1.4, "#3a6a6a", { depth: 0.2 }); }   // blue bruise
    cap(p, CX, rimY, capRx, capH, st ? "#6a3a1e" : "#7a4424", { depth: 0.85, spec: 0.7,
      col: (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.9 ? "#8a5230" : st ? "#6a3a1e" : "#7a4424") });
    sheen(p, CX - capRx * 0.55, rimY - capH * 0.7, CX - capRx * 0.1, rimY - capH * 0.95, 150);
  };

  // Brown Rollrim (Paxillus involutus): olive-brown cap, flat then funnel-shaped, with a felty rim rolled under like a cuff; soft
  // yellowish decurrent gills that bruise dark brown; short stem. With birch.
  D.brown_rollrim = (p, st) => {
    soil(p, CX, 98, { leaves: ["#d0b040", "#a88a30", "#8a5a2a"] });
    const rx = st ? 42 : 28, rimY = G - (st ? 40 : 28);
    stem(p, CX, rimY + 2, G - 1, st ? 13 : 11, st ? 15 : 13, "#a8885a", { occTop: 0.3, col: (x, y) => (hash(x, y) > 0.8 ? "#8a6a40" : "#a8885a") });
    gills(p, CX, rimY, rx * 0.95, st ? 9 : 6, "#c8b070");
    if (st) for (let i = 0; i < 5; i++) blob(p, CX - 20 + i * 10, rimY + 4 + hash(i, 1) * 3, 2.4, 1.6, "#5a3a1e", { depth: 0.1 });   // brown bruises on the gills
    // funnel: the centre dips, the rim curls down and under
    cap(p, CX, rimY, rx, st ? 12 : 10, "#7a5a30", { depth: 0.6, spec: 0.3,
      col: (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r < 0.35 ? "#5a4020" : r > 0.86 ? "#9a7a48" : hash(x, y) > 0.92 ? "#6a4a26" : "#7a5a30"; } });
    blob(p, CX, rimY - (st ? 9 : 7), rx * 0.42, 3, "#4a3418", { depth: 0.3 });           // the dip in the middle
    for (let x = CX - rx + 3; x < CX + rx - 2; x += 2) blob(p, x, rimY + 1.5, 2.2, 2, "#8a6a3a", { depth: 0.5 });   // rolled-under rim
  };

  // Burn Morel (black morel group): a dark grey-brown to black cone with long vertical ridges and pits between, on blackened ground
  // with charcoal and ash after a fire. Hollow, whitish stem.
  D.burn_morel = (p) => {
    for (let x = 4; x < 124; x++) for (let y = 100; y < 126; y++) if (y > 106 + Math.sin(x * 0.2) * 2 + hash(x, 3) * 3 && ((x - CX) / 50) ** 2 + ((y - 112) / 13) ** 2 < 1 - hash(x, y, 7) * 0.12) px(p, x, y, hash(x, y) > 0.8 ? "#5a5650" : hash(x, y) > 0.4 ? "#2a2622" : "#1a1816");   // ash and char
    blob(p, 22, 110, 10, 4, "#141210", { depth: 0.4 }); blob(p, 104, 112, 12, 4, "#141210", { depth: 0.4 });
    line(p, 6, 106, 30, 98, "#1c1a18", { w: 3 });                                       // a burnt twig
    stem(p, CX, G - 42, G - 6, 18, 24, "#e8dcc4", { col: (x, y) => (hash(x, y) > 0.86 ? "#cdbf9e" : "#e8dcc4") });
    const outline = [[CX - 18, G - 38], [CX - 20, G - 64], [CX - 12, G - 94], [CX, G - 110], [CX + 12, G - 94], [CX + 20, G - 64], [CX + 18, G - 38]];
    poly(p, outline, "#5a5048", { curve: 0.9 });
    for (let c = 0; c < 7; c++) for (let y = G - 104 + (c % 2) * 5; y < G - 40; y += 8 + hash(c, y) * 4) { const xx = CX - 18 + c * 6 + (hash(c, y, 2) - 0.5) * 2;   // elongated pits between ridges
      if (p.filled(xx | 0, y | 0) && p.filled((xx + 3) | 0, (y + 6) | 0)) blob(p, xx + 2, y + 4, 2 + hash(y, c) * 0.8, 3 + hash(c, y, 5) * 2, "#231e1a", { depth: 0.4, bias: -0.8 }); }
    for (let c = 0; c < 6; c++) { const x = CX - 16 + c * 6.4; for (let y = G - 98 + Math.abs(x - CX) * 0.8; y < G - 42; y++) if (p.filled(x | 0, y | 0) && hash(c, y) > 0.35) px(p, x + Math.sin(y * 0.3 + c) * 0.8, y, "#7a6e62"); }   // pale, wavy ridge edges
    sheen(p, CX - 14, G - 90, CX - 8, G - 100, 70);
  };

  // False truffle (Rhizopogon): lumpy, potato-like tubers, whitish turning reddish-brown, with dark root-like strands on the skin,
  // half dug out of the soil among fir roots (as a squirrel would leave them).
  D.false_truffle = (p) => {
    soil(p, CX, 92, { n: 8, leaves: ["#6a8a3a", "#8a6a3a", "#4a6a2a"] });
    for (let y = 96; y < 124; y++) for (let x = 6; x < 122; x++) if (y > 98 + Math.sin(x * 0.12) * 3 && ((x - CX) / 54) ** 2 + ((y - 108) / 14) ** 2 < 1 - hash(x, y, 7) * 0.12) px(p, x, y, hash(x, y) > 0.75 ? "#5a4028" : "#6e5034");   // dug soil
    line(p, 2, 104, 120, 96, "#8a5a32", { w: 4 }); line(p, 30, 102, 14, 124, "#7a4a2a", { w: 3 }); line(p, 90, 98, 112, 124, "#7a4a2a", { w: 3 });   // fir roots
    const tubers = [[48, 92, 20, 15], [80, 96, 16, 13], [66, 108, 13, 10], [32, 110, 10, 8]];
    for (const [x, y, rx, ry] of tubers) {
      blob(p, x, y, rx, ry, "#a8603a", { depth: 1, spec: 0.3, col: (xx, yy, nx, ny) => (ny < -0.3 ? "#c88a5a" : hash(xx, yy) > 0.9 ? "#7a4026" : "#a8603a") });
      for (let k = 0; k < 4; k++) { const a = hash(k, x) * 6.28, r = 0.6; line(p, x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, x + Math.cos(a + 0.6) * rx * 0.95, y + Math.sin(a + 0.6) * ry * 0.95, "#4a2a18"); }   // rhizomorph strands
    }
    blob(p, 50, 88, 6, 3, "#e8d0b0", { depth: 0.5 });   // a pale, freshly exposed patch
  };

  // Humongous Fungus (Armillaria ostoyae): what you can see of it. A fir stump wrapped in black bootlace rhizomorphs, white mycelial
  // fans under the bark, and a big tuft of honey-brown caps with dark scales and a ring, fruiting in fall.
  D.humongous_fungus = (p) => {
    soil(p, CX, 120, { n: 6, leaves: ["#8a5a2a", "#6a8a3a", "#a87a3a"] });
    poly(p, [[18, 122], [22, 78], [30, 70], [96, 70], [104, 78], [110, 122]], "#6a4a30", { curve: 0.2 });   // fir stump
    for (let y = 74; y < 120; y++) for (let x = 20; x < 108; x++) if (p.filled(x, y)) { if ((x * 5 + y) % 13 === 0) px(p, x, y, "#4a3220"); }
    blob(p, 63, 72, 34, 5, "#b89060", { depth: 0.3 });                                   // cut top
    for (let k = 0; k < 5; k++) { const x = 30 + k * 16, y = 92 + hash(k, 2) * 14; for (let j = -3; j <= 3; j++) line(p, x, y + 10, x + j * 2.2, y - 4, "#efe6d0"); }   // white mycelial fans under loose bark
    const lace = (x, y, a, len, d) => { if (d > 5 || len < 4) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      line(p, x, y, x2, y2, "#14100c", { w: d < 2 ? 3 : 2 }); lace(x2, y2, a - 0.5, len * 0.75, d + 1); lace(x2, y2, a + 0.45, len * 0.7, d + 1); };
    lace(24, 116, -1.2, 18, 0); lace(104, 116, -1.9, 18, 0); lace(60, 120, 3.0, 20, 1); lace(70, 120, 0.1, 22, 1);
    // the tuft, fused at the base on the stump top
    const q = []; for (let i = 0; i < 9; i++) { const t = i / 8 - 0.5; q.push({ x: CX + t * 84 + (hash(i, 9) - 0.5) * 6, h: 18 + (1 - Math.abs(t) * 1.6) * 16 + hash(i, 3) * 5, r: 12 + hash(i, 4) * 5 }); }
    q.sort((a, b) => a.h - b.h);
    for (const m of q) {
      const top = 70 - m.h;
      stem(p, m.x, top, 72, 4, 7, "#d8b880", { lean: (CX - m.x) * 0.15, occTop: 0.18, col: (x, y, nx, t) => (t > 0.55 ? "#8a6a42" : "#d8b880") });
      gills(p, m.x, top, m.r * 0.9, m.r * 0.2, "#ecdcb4");
      cap(p, m.x, top, m.r, m.r * 0.45, "#a8743a", { depth: 0.8, spec: 0.2, col: (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.3 ? "#6a4220" : "#a8743a") });
      for (let k = 0; k < 18; k++) { const a = 0.2 + hash(k, m.x | 0) * 2.7, rr = Math.sqrt(hash(k, m.h | 0)) * 0.75, x = m.x + Math.cos(a) * m.r * rr, y = top - Math.sin(a) * m.r * 0.45 * rr - 1;
        if (p.filled(x | 0, y | 0)) px(p, x, y, tone("#4a2e18", rr < 0.35 ? 0 : 1)); }
    }
    moss(p, 26, 122, "#5a8a3a");
  };
})();

// E.F. Radiotroph: the Radiotroph that grew over the Elephant's Foot, the mass of corium (melted reactor fuel mixed with sand, concrete
// and steel) that cooled into a wrinkled, foot-shaped lump in a corridor under Reactor 4 in 1986. Black, melanin-rich colonies with
// pale fuzzy growing edges smother the lump. (The glow is game licence: radiotrophic fungi don't actually glow.)
(() => {
  const { D, kit } = MR.ArtMush;
  const { CX, G, hash, px, blob, line } = kit;
  D.ef_radiotroph = (p) => {
    // cracked concrete corridor floor
    blob(p, CX, G + 1, 62, 12, "#7a7a76", { top: true, depth: 0.25, col: (x, y) => (hash(x >> 2, y >> 1) > 0.9 ? "#5a5a56" : hash(x, y) > 0.92 ? "#8e8e88" : "#7a7a76") });
    // the foot: a wide wrinkled base that flows out into toe-like lobes, and a thick wrinkled column
    const lava = (x, y, nx, ny) => { const w = Math.sin(y * 0.55 + Math.sin(x * 0.12) * 2.2 + nx * 2); return w > 0.55 ? "#5a4434" : w < -0.6 ? "#241a16" : "#3a2c24"; };
    blob(p, CX, G - 8, 52, 14, "#3a2c24", { depth: 0.6, col: lava });
    for (const [x, y, r] of [[CX - 44, G - 4, 10], [CX - 26, G - 1, 11], [CX - 6, G + 1, 11], [CX + 16, G, 11], [CX + 36, G - 2, 10]]) blob(p, x, y - 4, r, r * 0.7, "#3a2c24", { depth: 0.9, col: lava });
    blob(p, CX + 2, G - 36, 38, 30, "#3a2c24", { depth: 0.9, col: lava });
    blob(p, CX - 2, G - 62, 30, 20, "#3a2c24", { depth: 0.9, col: lava });
    blob(p, CX + 4, G - 80, 22, 12, "#3a2c24", { depth: 0.9, col: lava });
    for (let i = 0; i < 9; i++) { const x = CX - 30 + i * 8 + hash(i, 7) * 4, y = G - 70 + hash(i, 9) * 50; line(p, x, y, x + (hash(i, 3) - 0.5) * 10, y + 8 + hash(i, 4) * 8, "#7a6450"); }   // glassy cracks
    // the Radiotroph: velvety black colonies with paler olive growing edges, all over the foot
    const C = [[CX - 4, G - 86, 20, 10], [CX - 22, G - 60, 16, 10], [CX + 20, G - 58, 18, 11], [CX - 30, G - 30, 15, 10], [CX + 30, G - 26, 16, 10],
      [CX + 2, G - 40, 14, 9], [CX - 40, G - 8, 12, 7], [CX + 42, G - 8, 12, 7], [CX + 6, G - 10, 16, 8], [CX - 14, G - 14, 10, 6]];
    for (const [x, y, rx, ry] of C) {
      blob(p, x, y + ry * 0.4, rx + 2, ry * 0.5, "#343a30", { depth: 0.3, col: (xx, yy) => (hash(xx, yy) > 0.7 ? "#4a5442" : "#2a3026") });   // fuzzy margin
      blob(p, x, y + ry * 0.4, rx, ry, "#222024", { top: true, depth: 0.8, col: (xx, yy, nx, ny) => { const d = Math.hypot(nx, ny); return d > 0.88 ? (hash(xx, yy) > 0.5 ? "#4a5442" : "#2e3428") : Math.floor(d * 5) % 2 ? "#2c2a30" : "#18161a"; } });
      for (let i = 0; i < rx * 1.4; i++) { const xx = x - rx + hash(i, x | 0) * rx * 2, yy = y + ry * 0.4 - Math.sqrt(Math.max(0, 1 - ((xx - x) / rx) ** 2)) * ry; px(p, xx, yy - 1, "#5a6250", 180); }   // velvet
      for (let i = 0; i < 3; i++) px(p, x - rx * 0.5 + hash(i, y | 0) * rx, y - ry * 0.2 + hash(y | 0, i) * ry * 0.6, "#b89aff", 230);   // faint glow points
    }
    for (let i = 0; i < 26; i++) px(p, 10 + hash(i, 11) * 108, 8 + hash(i, 12) * 80, hash(i, 13) > 0.5 ? "#c8a8ff" : "#9a7aff", 210);   // drifting glow specks
    p.glow("#a07aff", 4, 70);
  };
})();
