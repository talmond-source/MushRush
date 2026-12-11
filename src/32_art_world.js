// Placeholder overworld art: 16px tiles, 32x32 character frames, item icons.
MR.ArtWorld = (() => {
  const { P, hex, mix, hash } = MR.Pix;
  const L = (c, k) => MR.Pix.toHex(mix(hex(c), k));
  const GR = "#86cf62", GRD = "#5fae46", PATH = "#dcc591", SOIL = "#6e4f33";

  // ---------- tiles ----------
  function grassBase(p, ox, oy, s = 0) {
    p.rect(ox, oy, 16, 16, GR);
    for (let i = 0; i < 7; i++) { const x = ox + Math.floor(hash(i, s, 1) * 15), y = oy + 2 + Math.floor(hash(i, s, 2) * 13); p.set(x, y, hex(GRD)); p.set(x + 1, y - 1, hex(GRD)); }
    for (let i = 0; i < 4; i++) p.set(ox + Math.floor(hash(i, s, 3) * 16), oy + Math.floor(hash(i, s, 4) * 16), hex(L(GR, 1.18)));
  }
  const T = {
    grass(p, x, y) { grassBase(p, x, y, 1); },
    grass2(p, x, y) { grassBase(p, x, y, 2); p.set(x + 5, y + 6, hex(GRD)); p.set(x + 4, y + 7, hex(GRD)); p.set(x + 6, y + 7, hex(GRD)); p.set(x + 11, y + 12, hex(GRD)); p.set(x + 10, y + 13, hex(GRD)); p.set(x + 12, y + 13, hex(GRD)); },
    path(p, x, y) { p.rect(x, y, 16, 16, PATH); for (let i = 0; i < 6; i++) { const px = x + Math.floor(hash(i, 5) * 15), py = y + Math.floor(hash(i, 6) * 15); p.set(px, py, hex(L(PATH, 0.84))); } for (let i = 0; i < 3; i++) p.set(x + Math.floor(hash(i, 7) * 16), y + Math.floor(hash(i, 8) * 16), hex(L(PATH, 1.12))); },
    litter(p, x, y) {
      p.rect(x, y, 16, 16, "#7a5532");
      const cols = ["#c8702c", "#e0a040", "#a2421e", "#d9862f", "#8a5a2a", "#b7952e"];
      for (let i = 0; i < 16; i++) { const lx = x + Math.floor(hash(i, 11) * 14), ly = y + Math.floor(hash(i, 12) * 14), c = hex(cols[i % cols.length]); p.set(lx, ly, c); p.set(lx + 1, ly, c); p.set(lx, ly + 1, mix(c, 0.8)); p.set(lx + 1, ly + 1, c); }
      for (let k = 0; k < 2; k++) { const fx = x + 3 + k * 8; for (let j = 0; j < 5; j++) { p.set(fx + (j % 2), y + 1 + j * 2, hex("#3f8f3a")); p.set(fx - 1 + (j % 2) * 2, y + 2 + j * 2, hex("#5fae46")); } }
    },
    flowers(p, x, y) { grassBase(p, x, y, 3); [[3, 3, "#f04a6a"], [11, 5, "#fff7a8"], [6, 11, "#ffffff"], [12, 12, "#f04a6a"]].forEach(([dx, dy, c]) => { p.set(x + dx, y + dy, hex(c)); p.set(x + dx + 1, y + dy, hex(c)); p.set(x + dx, y + dy + 1, hex(c)); p.set(x + dx + 1, y + dy + 1, hex("#f7c531")); }); },
    water(p, x, y, top) {
      p.rect(x, y, 16, 16, "#4f96e0");
      for (let i = 0; i < 3; i++) { const wy = y + 3 + i * 5, wx = x + Math.floor(hash(i, 21) * 10); p.line(wx, wy, wx + 4, wy, "#86bff2"); }
      if (top) { p.rect(x, y, 16, 3, "#c8e6ff"); p.rect(x, y + 3, 16, 1, "#3f7fc8"); }
    },
    fence(p, x, y) { grassBase(p, x, y, 4); p.rect(x, y + 5, 16, 2, "#a8743a"); p.rect(x, y + 10, 16, 2, "#a8743a"); p.rect(x + 2, y + 3, 3, 12, "#c58c48"); p.rect(x + 11, y + 3, 3, 12, "#c58c48"); p.rect(x + 2, y + 14, 3, 1, "#6e4a24"); p.rect(x + 11, y + 14, 3, 1, "#6e4a24"); },
    sign(p, x, y) { grassBase(p, x, y, 5); p.rect(x + 7, y + 9, 2, 6, "#7a4e26"); p.rect(x + 2, y + 2, 12, 8, "#c58c48"); p.rect(x + 2, y + 9, 12, 1, "#7a4e26"); p.rect(x + 2, y + 2, 12, 1, "#e2b073"); for (let i = 0; i < 3; i++) p.rect(x + 4, y + 4 + i * 2, 8 - i * 2, 1, "#7a4e26"); },
    log(p, x, y) { grassBase(p, x, y, 6); p.rect(x, y + 5, 16, 8, "#7a4e2a"); p.rect(x, y + 5, 16, 2, "#9c6a3a"); p.rect(x, y + 12, 16, 1, "#4a2e18"); p.rect(x + 12, y + 5, 4, 8, "#d8b27a"); p.rect(x + 13, y + 7, 2, 4, "#b48a52"); p.set(x + 6, y + 4, hex("#f2a12b")); p.set(x + 7, y + 4, hex("#f2a12b")); p.set(x + 6, y + 5, hex("#fff")); },
    rock(p, x, y) { grassBase(p, x, y, 7); p.ellipse(x + 8, y + 9, 7, 6, "#9a9aa2"); p.outline(0.5); },
    ledge(p, x, y) { grassBase(p, x, y, 8); p.rect(x, y + 11, 16, 2, "#5a9a3e"); p.rect(x, y + 13, 16, 3, "#3f7030"); },
    roof(p, x, y, col, part) {
      p.rect(x, y, 16, 16, col);
      for (let r = 0; r < 4; r++) { p.rect(x, y + r * 4 + 3, 16, 1, L(col, 0.78)); for (let k = 0; k < 2; k++) p.rect(x + ((r % 2) * 4 + k * 8), y + r * 4, 1, 3, L(col, 0.85)); }
      if (part === "top") { p.rect(x, y, 16, 3, L(col, 1.3)); p.rect(x, y + 3, 16, 1, L(col, 0.7)); }
      if (part === "eave") { p.rect(x, y + 13, 16, 3, L(col, 0.6)); }
    },
    wall(p, x, y) { p.rect(x, y, 16, 16, "#efe2c4"); for (let r = 0; r < 4; r++) p.rect(x, y + r * 4 + 3, 16, 1, "#d6c39e"); },
    window(p, x, y) { T.wall(p, x, y); p.rect(x + 3, y + 3, 10, 9, "#6e4a24"); p.rect(x + 4, y + 4, 8, 7, "#8fc7f0"); p.rect(x + 4, y + 4, 3, 2, "#d9f0ff"); p.rect(x + 7, y + 4, 1, 7, "#6e4a24"); },
    door(p, x, y) { T.wall(p, x, y); p.rect(x + 3, y + 1, 10, 15, "#5a3a1e"); p.rect(x + 4, y + 2, 8, 14, "#8a5a2e"); p.rect(x + 10, y + 9, 1, 2, "#f2d06b"); p.rect(x + 4, y + 2, 8, 1, "#a8743a"); },
    floor(p, x, y) { p.rect(x, y, 16, 16, "#dcb889"); for (let r = 0; r < 4; r++) { p.rect(x, y + r * 4 + 3, 16, 1, "#c49c6a"); p.rect(x + ((r * 5) % 16), y + r * 4, 1, 3, "#c49c6a"); } },
    wall_in(p, x, y) { p.rect(x, y, 16, 16, "#c8d8b4"); for (let i = 0; i < 16; i += 4) p.rect(x + i, y, 1, 13, "#b4c79e"); p.rect(x, y + 13, 16, 3, "#8a6a44"); },
    window_in(p, x, y) { T.wall_in(p, x, y); p.rect(x + 3, y + 2, 10, 9, "#fff"); p.rect(x + 4, y + 3, 8, 7, "#9fd3f5"); p.rect(x + 7, y + 3, 1, 7, "#fff"); },
    counter(p, x, y) { T.floor(p, x, y); p.rect(x, y + 2, 16, 12, "#b07a44"); p.rect(x, y + 2, 16, 4, "#e4c592"); p.rect(x, y + 13, 16, 1, "#6e4a24"); },
    table(p, x, y) { T.floor(p, x, y); p.rect(x, y + 3, 16, 9, "#c8925a"); p.rect(x, y + 3, 16, 2, "#e4b47a"); p.rect(x + 1, y + 12, 2, 3, "#6e4a24"); p.rect(x + 13, y + 12, 2, 3, "#6e4a24"); },
    bookshelf(p, x, y) { p.rect(x, y, 16, 16, "#7a4e26"); for (let s = 0; s < 3; s++) { p.rect(x + 1, y + 1 + s * 5, 14, 4, "#4a2e18"); for (let b = 0; b < 6; b++) p.rect(x + 2 + b * 2, y + 1 + s * 5 + (b % 2), 2, 4 - (b % 2), ["#c0392b", "#2e86c1", "#27ae60", "#f1c40f", "#8e44ad", "#e67e22"][(b + s) % 6]); } },
    rug(p, x, y) { p.rect(x, y, 16, 16, "#a8423a"); p.rect(x + 2, y + 2, 12, 12, "#c45a48"); p.rect(x + 6, y + 6, 4, 4, "#e8c35a"); },
    mat(p, x, y) { T.floor(p, x, y); p.rect(x + 1, y + 3, 14, 12, "#4a7a4a"); for (let i = 0; i < 3; i++) p.rect(x + 2, y + 5 + i * 3, 12, 1, "#6aa36a"); },
    heal_machine(p, x, y) { T.floor(p, x, y); p.rect(x + 1, y + 1, 14, 14, "#b9c2cc"); p.rect(x + 1, y + 1, 14, 3, "#e5eaf0"); for (let i = 0; i < 3; i++) { p.ellipse(x + 4 + i * 4, y + 9, 1.5, 1.5, "#4fd46a", { noShade: true }); } p.rect(x + 1, y + 14, 14, 1, "#6a7480"); },
    pc(p, x, y) { T.floor(p, x, y); p.rect(x + 1, y + 2, 14, 13, "#8a929c"); p.rect(x + 3, y + 4, 10, 7, "#2a6ad0"); p.rect(x + 4, y + 5, 4, 2, "#8fc7f0"); p.rect(x + 1, y + 13, 14, 2, "#5a626c"); },
    plant(p, x, y) { T.floor(p, x, y); p.rect(x + 5, y + 10, 6, 5, "#b0603a"); p.ellipse(x + 8, y + 6, 6, 5, "#3f9a4a"); p.outline(0.55); },
    moss(p, x, y) {
      p.rect(x, y, 16, 16, "#3f7a38");
      for (let i = 0; i < 14; i++) { const mx = x + Math.floor(hash(i, 31) * 15), my = y + Math.floor(hash(i, 32) * 15); p.set(mx, my, hex("#5fa04a")); p.set(mx + 1, my, hex("#6fb85a")); p.set(mx, my + 1, hex("#2f5f2c")); }
      p.set(x + 4, y + 11, hex("#e9e2d0")); p.set(x + 3, y + 10, hex("#c95a2a")); p.set(x + 4, y + 10, hex("#c95a2a")); p.set(x + 5, y + 10, hex("#c95a2a"));
      p.set(x + 12, y + 4, hex("#e9e2d0")); p.set(x + 11, y + 3, hex("#f2c14a")); p.set(x + 12, y + 3, hex("#f2c14a")); p.set(x + 13, y + 3, hex("#f2c14a"));
    },
    stump(p, x, y) { grassBase(p, x, y, 9); p.ellipse(x + 8, y + 10, 7, 5, "#7a4e26", { half: "bottom" }); p.rect(x + 1, y + 6, 14, 5, "#7a4e26"); p.ellipse(x + 8, y + 6, 7, 3, "#d8b27a", { noShade: true }); p.ellipse(x + 8, y + 6, 4, 1.5, "#b48a52", { noShade: true }); },
    bridge(p, x, y) { p.rect(x, y, 16, 16, "#4f96e0"); p.rect(x, y + 1, 16, 14, "#b0804a"); for (let i = 0; i < 4; i++) p.rect(x, y + 1 + i * 4, 16, 1, "#7a4e26"); },
    bed(p, x, y) { T.floor(p, x, y); p.rect(x + 1, y, 14, 16, "#7a4e26"); p.rect(x + 2, y + 1, 12, 4, "#ffffff"); p.rect(x + 2, y + 5, 12, 10, "#5a8ad0"); },
    dark(p, x, y) { p.rect(x, y, 16, 16, "#101018"); },
    shelf_goods(p, x, y) { p.rect(x, y, 16, 16, "#9a6a3a"); for (let s = 0; s < 3; s++) { p.rect(x + 1, y + 1 + s * 5, 14, 4, "#5a3a1e"); for (let b = 0; b < 4; b++) p.rect(x + 2 + b * 3, y + 2 + s * 5, 2, 3, ["#e8d6a8", "#c8a060", "#e0602a", "#7ab0d8"][(b + s) % 4]); } },
  };

  function tree(p, ox, oy) { // 32x32 tree split into 4 tiles
    grassBase(p, ox, oy, 10); grassBase(p, ox + 16, oy, 11); grassBase(p, ox, oy + 16, 12); grassBase(p, ox + 16, oy + 16, 13);
    const q = new P(32, 32);
    q.rect(13, 22, 6, 9, "#7a4e26"); q.rect(13, 22, 2, 9, "#9c6a3a");
    q.ellipse(16, 14, 15, 13, "#3f8f3a"); q.ellipse(10, 10, 6, 5, "#56a84a"); q.ellipse(21, 9, 6, 5, "#56a84a"); q.ellipse(16, 17, 8, 5, "#4b9b40");
    q.outline(0.5); p.blit(q, ox, oy);
  }
  function tilesCanvas() {
    const cols = 16, rows = Math.ceil(MR.TILES.length / cols), p = new P(cols * 16, rows * 16);
    const pos = (i) => [(i % cols) * 16, Math.floor(i / cols) * 16];
    MR.TILES.forEach((t, i) => {
      const [x, y] = pos(i), k = t.key;
      if (k.startsWith("tree")) return;
      if (k.startsWith("roof")) { const c = { R: "#b5543c", G: "#4f9a5a", B: "#4a72b8", P: "#6f6f86" }[k[4]]; T.roof(p, x, y, c, k.split("_")[1]); return; }
      if (k === "water_top") { T.water(p, x, y, true); return; }
      if (k === "water") { T.water(p, x, y, false); return; }
      if (T[k]) { const q = new P(16, 16); T[k](q, 0, 0); p.blit(q, x, y); }
    });
    // tree quadrants
    const tp = new P(32, 32); tree(tp, 0, 0);
    ["tree_tl", "tree_tr", "tree_bl", "tree_br"].forEach((k, n) => { const [x, y] = pos(MR.TILE_INDEX[k]); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const c = tp.get((n % 2) * 16 + i, Math.floor(n / 2) * 16 + j); if (c) p.set(x + i, y + j, c); } });
    return p.canvas(1);
  }

  // ---------- characters (3 frames x 4 directions, 32x32) ----------
  const PAL = {
    player:   { skin: "#f2c9a0", hair: "#5a3a22", shirt: "#d9493a", pants: "#3a4a6a", hat: "#e8d6a0", hatBand: "#7a5a2a", bag: "#7a5a2a" },
    rival:    { skin: "#eec19a", hair: "#2f6a3a", shirt: "#3f7fc8", pants: "#3a3a3a", bag: "#c8a060" },
    prof:     { skin: "#f0c8a2", hair: "#d8d8d8", shirt: "#ffffff", pants: "#6a5a4a", coat: true },
    mom:      { skin: "#f2c9a0", hair: "#8a4a2a", shirt: "#e88ab0", pants: "#5a6aa0", long: true },
    ranger:   { skin: "#e8b890", hair: "#3a2a1a", shirt: "#4f8a4a", pants: "#6a5a3a", hat: "#8a6a3a", hatBand: "#4a3a1a" },
    clerk:    { skin: "#f2c9a0", hair: "#2a2a2a", shirt: "#4a72b8", pants: "#3a3a4a" },
    kid:      { skin: "#f2c9a0", hair: "#c8862a", shirt: "#f2c14a", pants: "#4a6aa0", small: true },
    oldman:   { skin: "#e8c0a0", hair: "#e8e8e8", shirt: "#8a7a5a", pants: "#5a4a3a" },
    lass:     { skin: "#f2c9a0", hair: "#e0a040", shirt: "#e86a8a", pants: "#ffffff", long: true },
    camper:   { skin: "#d8a878", hair: "#3a2a1a", shirt: "#e88a3a", pants: "#5a6a3a", hat: "#3a7a4a", hatBand: "#2a4a2a" },
    hiker:    { skin: "#d8a878", hair: "#4a3a2a", shirt: "#8a5a3a", pants: "#5a5a4a", bag: "#4a6a3a", beard: true },
    scientist:{ skin: "#f0c8a2", hair: "#3a3a5a", shirt: "#ffffff", pants: "#3a3a4a", coat: true, glasses: true },
    captain:  { skin: "#d8a878", hair: "#2a2a2a", shirt: "#6f6f86", pants: "#3a3a3a", hat: "#8a2516", hatBand: "#e2a23a", coat: true },
  };
  function charFrame(pal, dir, step) {
    const p = new P(32, 32), side = dir === "left" || dir === "right";
    const ly = pal.small ? 3 : 0, bob = step ? 1 : 0;
    // legs
    const legL = step === 1 ? -2 : step === 2 ? 1 : 0, legR = step === 2 ? -2 : step === 1 ? 1 : 0;
    if (side) { p.rect(13 + (step === 1 ? -2 : step === 2 ? 2 : 0), 24 + ly, 3, 6 - ly, pal.pants); p.rect(16 + (step === 1 ? 2 : step === 2 ? -2 : 0), 24 + ly, 3, 6 - ly, L(pal.pants, 0.8)); }
    else { p.rect(12, 24 + ly + Math.min(0, legL), 3, 6 - ly + legL, pal.pants); p.rect(17, 24 + ly + Math.min(0, legR), 3, 6 - ly + legR, pal.pants); }
    p.rect(12, 29, 3, 2, "#3a2a1a"); p.rect(17, 29, 3, 2, "#3a2a1a");
    // body
    const by = 16 + ly + bob;
    if (pal.bag && dir !== "down") p.rect(dir === "up" ? 11 : dir === "left" ? 17 : 10, by + 1, dir === "up" ? 10 : 5, 7, pal.bag);
    p.rect(11, by, 10, 9, pal.shirt);
    if (pal.coat) { p.rect(11, by, 10, 10, pal.shirt); if (dir === "down") p.rect(15, by + 1, 2, 8, "#9ab0c8"); }
    // arms
    if (!side) { p.rect(9, by + 1, 2, 7, pal.shirt); p.rect(21, by + 1, 2, 7, pal.shirt); p.rect(9, by + 7, 2, 2, pal.skin); p.rect(21, by + 7, 2, 2, pal.skin); }
    else { const ax = dir === "left" ? 14 : 16; p.rect(ax, by + 1 + (step === 1 ? -1 : 0), 3, 7, L(pal.shirt, 0.9)); p.rect(ax, by + 7, 3, 2, pal.skin); }
    // head
    const hy = 10 + ly + bob;
    p.ellipse(16, hy, 7, 7, pal.skin, { noShade: true });
    if (dir === "up") p.ellipse(16, hy, 7, 7, pal.hair, { noShade: true });
    else {
      p.ellipse(16, hy - 3, 7.5, 4.5, pal.hair, { noShade: true });
      if (pal.long) { p.rect(dir === "right" ? 10 : 9, hy - 2, 3, 9, pal.hair); if (!side) p.rect(20, hy - 2, 3, 9, pal.hair); }
      if (dir === "down") { p.rect(13, hy + 1, 2, 3, "#2a1a1a"); p.rect(18, hy + 1, 2, 3, "#2a1a1a"); if (pal.glasses) { p.rect(12, hy, 4, 1, "#3a3a3a"); p.rect(17, hy, 4, 1, "#3a3a3a"); } }
      if (dir === "left") { p.rect(11, hy + 1, 2, 3, "#2a1a1a"); p.rect(16, hy - 3, 6, 6, pal.hair); }
      if (dir === "right") { p.rect(19, hy + 1, 2, 3, "#2a1a1a"); p.rect(10, hy - 3, 6, 6, pal.hair); }
      if (pal.beard && dir !== "up") p.rect(side ? (dir === "left" ? 10 : 16) : 12, hy + 4, side ? 6 : 8, 3, pal.hair);
    }
    if (pal.hat) { p.ellipse(16, hy - 4, 10, 3, pal.hat, { noShade: true }); p.ellipse(16, hy - 6, 6.5, 4, pal.hat, { half: "top" }); p.rect(10, hy - 6, 12, 1, pal.hatBand); }
    p.outline(0.45);
    return p;
  }
  function charSheet(key) {
    const pal = PAL[key] || PAL.kid, p = new P(96, 128);
    ["down", "up", "left", "right"].forEach((d, r) => [0, 1, 2].forEach((s, c) => p.blit(charFrame(pal, d, s), c * 32, r * 32)));
    return p.canvas(1);
  }
  function trainerFront(key) { // big battle portrait from the front frame
    const f = charFrame(PAL[key] || PAL.kid, "down", 0);
    const o = new P(96, 96); o.blit(f.scaled(3, 0, 0, 96, 96), 0, 0); return o.canvas(1);
  }
  function playerBack() { const f = charFrame(PAL.player, "up", 0); const o = new P(96, 96); o.blit(f.scaled(3, 0, 6, 96, 96), 0, 0); return o.canvas(1); }

  // ---------- small items (16x16) ----------
  function itemIcon(id) {
    const p = new P(16, 16), it = MR.ITEMS[id] || {};
    if (id === "paper_bag") { p.poly([[3, 4], [13, 4], [14, 15], [2, 15]], "#c8a46a"); p.rect(3, 3, 10, 2, "#e0c48e"); p.line(5, 6, 5, 9, "#9a7a4a"); }
    else if (id === "wax_bag") { p.poly([[3, 4], [13, 4], [14, 15], [2, 15]], "#f0ead8"); p.rect(3, 3, 10, 2, "#ffffff"); p.rect(4, 8, 8, 2, "#7ab0d8"); }
    else if (id === "wicker" || id === "basket") { p.ellipse(8, 10, 7, 5, "#b48a52"); p.rect(1, 7, 14, 2, "#8a6a3a"); for (let i = 2; i < 15; i += 3) p.line(i, 8, i, 14, "#8a6a3a", { only: true }); p.line(3, 7, 8, 1, "#8a6a3a"); p.line(8, 1, 13, 7, "#8a6a3a"); if (id === "basket") p.ellipse(8, 7, 4, 2, "#c95a2a", { noShade: true }); }
    else if (id === "spore_jar") { p.rect(4, 4, 8, 11, "#cfe8f0"); p.rect(4, 2, 8, 2, "#8a6a3a"); p.ellipse(8, 11, 3, 2, "#8a49b8", { noShade: true }); }
    else if (it.kind === "heal") { p.rect(3, 5, 10, 9, id === "first_aid" ? "#ffffff" : id === "energy_bar" ? "#c8862a" : "#d8a85a"); if (id === "first_aid") { p.rect(7, 6, 2, 7, "#d9261c"); p.rect(5, 8, 6, 2, "#d9261c"); } else for (let i = 0; i < 6; i++) p.set(4 + hash(i, 1) * 8, 6 + hash(i, 2) * 7, hex("#6a3a1a")); }
    else if (id === "exp_share") { p.rect(3, 2, 10, 13, "#e8e0c8"); p.ellipse(8, 8, 4, 4, "#6a4a2a", { noShade: true }); for (let a = 0; a < 8; a++) p.line(8, 8, 8 + Math.round(Math.cos(a * 0.785) * 4), 8 + Math.round(Math.sin(a * 0.785) * 4), "#3a2414", { only: true }); p.rect(5, 1, 6, 2, "#c8a046"); }
    else if (id === "dad_hms") { p.rect(1, 4, 14, 10, "#6a4a2a"); p.rect(1, 4, 14, 2, "#8a6a3a"); p.ellipse(4, 10, 2, 2, "#7a5ad8", { noShade: true }); p.ellipse(8, 10, 2, 2, "#c8862a", { noShade: true }); p.ellipse(12, 10, 2, 2, "#5fb65f", { noShade: true }); p.rect(6, 2, 4, 2, "#3a2414"); }
    else if (id === "note_page") { p.poly([[3, 2], [13, 3], [12, 15], [2, 14]], "#efe6cc"); for (let y = 5; y < 13; y += 2) p.line(4, y, 11, y + 1, "#8a9ab8", { only: true }); p.poly([[10, 13], [12, 11], [12, 15]], "#c8bc9a"); }
    else if (it.kind === "revive") { p.ellipse(8, 10, 5, 5, "#5fb6f0"); p.poly([[8, 1], [12, 8], [4, 8]], "#5fb6f0"); p.set(6, 8, hex("#ffffff")); }
    else { p.rect(5, 3, 6, 12, "#e86a5a"); p.rect(5, 3, 6, 3, "#ffffff"); }
    p.outline(0.45); return p.canvas(1);
  }
  function emote() { const p = new P(16, 16); p.rect(2, 1, 12, 12, "#ffffff"); p.poly([[5, 13], [9, 13], [6, 16]], "#ffffff"); p.rect(7, 3, 2, 6, "#d9261c"); p.rect(7, 10, 2, 2, "#d9261c"); p.outline(0.3, "#2a2a2a"); return p.canvas(1); }

  // preview sheet for docs/testing
  function contact(c) {
    const t = tilesCanvas(); c.width = 800; c.height = 420; const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    x.fillStyle = "#334"; x.fillRect(0, 0, 800, 420); x.drawImage(t, 0, 0, t.width * 2, t.height * 2);
    Object.keys(PAL).forEach((k, i) => x.drawImage(charSheet(k), (i % 8) * 100, 120 + Math.floor(i / 8) * 132));
    ["paper_bag", "wax_bag", "wicker", "spore_jar", "trail_mix", "first_aid", "rain_drop", "antidote", "basket"].forEach((k, i) => x.drawImage(itemIcon(k), 520 + i * 30, 10, 32, 32));
  }
  return { tilesCanvas, charSheet, trainerFront, playerBack, itemIcon, emote, contact, PAL };
})();
