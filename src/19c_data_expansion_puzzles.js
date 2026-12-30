// Gym puzzles for the expansion (Tom picked option A for each, Dec 29). Art: tools/import_expansion.py and tools/art/expansion_pieces.py.
// Every gym's puzzle sits in rows 9-16 and closes the gap in row 8 (x 7-8) in front of the leader. Scripts: 59f_expansion.js.
// test/puzzles.test.js checks that each one can be solved, and the mirrors and the braziers that only one answer works.
(function () {
  const gate = (id, x, y, shut, open, flag, text) => [
    { id: id + "_gate", x, y, sprite: shut, w: 2, oy: 15, script: "pz_say", arg: text, hideIf: flag },
    { id: id + "_gate1", x: x + 1, y, sprite: null, script: "pz_say", arg: text, hideIf: flag },
    { id: id + "_opened", x, y, sprite: open, w: 2, oy: 15, pass: true, depth: (y - 1) * 16, showIf: flag }];
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ---------------- Valley of the Kings: turn the bronze mirrors to bounce the sunbeam onto the black mold ----------------
  // Sunlight falls through a hole in the ceiling onto a fixed bronze plate that throws it west. Each mirror stand turns between
  // "/" and "\". The dusty one has to be wiped clean before it reflects anything. Mold needs damp and dark, so a hot dry
  // sunbeam dries it out. Tom's puzzle pieces: pz_mirror_a ("/"), pz_mirror_b ("\"), pz_mirror_dull, pz_beam_h/v, pz_moldwall(_open), pz_skylight.
  const EG = MR.MAPS.eg_arena;
  EG.mirror = { src: [14, 15], dir: "left", box: [0, 9, 15, 16], goal: [[7, 8], [8, 8]], flag: "ega_open",
    mirrors: [{ x: 10, y: 15, start: "/" }, { x: 10, y: 11, start: "/" }, { x: 5, y: 11, start: "\\", dull: true }, { x: 5, y: 13, start: "/" }, { x: 8, y: 13, start: "\\" }, { x: 12, y: 13, start: "\\" }] };
  EG.onLoad = "mirror_draw";
  EG.puzzleReset = { solved: "ega_open", flags: EG.mirror.mirrors.map((m, i) => "ega_m" + i) };   // a wiped mirror stays clean
  const REFLECT = { "/": { left: "down", down: "left", right: "up", up: "right" }, "\\": { left: "up", up: "left", right: "down", down: "right" } };
  const STEP = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  MR.mirrorState = (P, flag = MR.flag) => P.mirrors.map((m, i) => ({ x: m.x, y: m.y, dull: !!m.dull && !flag("ega_c" + i),
    o: flag("ega_m" + i) ? (m.start === "/" ? "\\" : "/") : m.start }));
  // the sunbeam's path: [{x, y, dir}] for each lit floor tile, and whether it reached the mold door
  MR.mirrorBeam = (map, flag = MR.flag) => {
    const P = map.mirror, ms = MR.mirrorState(P, flag), out = [], hits = [];
    let [x, y] = P.src, dir = P.dir;
    const propAt = (x, y) => (map.props || []).some((p) => { const d = MR.PROPS[p.k]; return d && !d.pass && x >= p.x && x < p.x + d.w && y >= p.y && y < p.y + d.d; });
    for (let n = 0; n < 200; n++) {
      x += STEP[dir][0]; y += STEP[dir][1];
      if (P.goal.some(([gx, gy]) => gx === x && gy === y)) return { cells: out, hits, solved: dir === "up" };
      if (x < P.box[0] || y < P.box[1] || x > P.box[2] || y > P.box[3] || propAt(x, y)) return { cells: out, hits, solved: false };
      const m = ms.find((q) => q.x === x && q.y === y);
      if (m) { if (m.dull) return { cells: out, hits, solved: false }; hits.push(m.x + "," + m.y + m.o); dir = REFLECT[m.o][dir]; continue; }
      out.push({ x, y, dir });
    }
    return { cells: out, hits, solved: false };
  };
  EG.objects.push(
    { id: "ega_sky", x: 14, y: 15, sprite: "pz_skylight", pass: true, depth: 15 * 16 + 4 },
    { id: "ega_sky1", x: 14, y: 14, sprite: null, script: "pz_say", arg: ["Sunlight pours down through a square hole in the ceiling.", "A fixed bronze plate under it throws the beam west, across the floor."] },
    ...EG.mirror.mirrors.map((m, i) => ({ id: "ega_m" + i, x: m.x, y: m.y, sprite: m.dull ? "pz_mirror_dull" : m.start === "/" ? "pz_mirror_a" : "pz_mirror_b", oy: 14, script: "mirror_turn", arg: i })),
    ...gate("ega", 7, 8, "pz_moldwall", "pz_moldwall_open", "ega_open", ["Thick black mold covers the doorway, soft and fuzzy. It grows where it's damp and dark.", "A note from Dr. Nour: \"Mold hates dry sunlight. Use the mirrors.\""]));

  // ---------------- Alba: follow Tartufo the truffle dog ----------------
  // Nonna Rosa's dog runs ahead and sniffs out one truffle at a time. His fresh paw prints lead from where you are to the
  // mound with truffle flies over it (truffle flies lay their eggs over ripe truffles; hunters really watch for them). Dig
  // there. Digging anywhere else finds nothing. Three truffles and Nonna Rosa opens the grove gate.
  const AL = MR.MAPS.al_arena, line = (pts) => { const out = []; for (let i = 0; i + 1 < pts.length; i++) { let [x, y] = pts[i]; const [x1, y1] = pts[i + 1]; while (x !== x1 || y !== y1) { out.push([x, y]); x += Math.sign(x1 - x); y += Math.sign(y1 - y); } } out.push(pts[pts.length - 1]); return out; };
  AL.dog = {
    targets: [[2, 10], [13, 11], [6, 15]],
    trails: [line([[7, 16], [7, 14], [3, 14], [3, 11], [2, 11]]), line([[3, 10], [13, 10]]), line([[13, 12], [13, 13], [9, 13], [9, 15], [7, 15]])],
    dogs: [[1, 10, "right"], [14, 11, "left"], [6, 16, "up"]],
    decoys: [[1, 14], [5, 12], [11, 15], [14, 15], [10, 9]], flag: "ala_open" };
  const st = (s) => (s === 0 ? {} : { showIf: "ala_t" + s });   // stage s starts when truffle s has been found
  const en = (s) => ({ hideIf: "ala_t" + (s + 1) });
  AL.dog.trails.forEach((tr, s) => tr.forEach(([x, y], k) => AL.objects.push(Object.assign({ id: `ala_p${s}_${k}`, x, y, sprite: "pz_paws", floor: true, pass: true }, st(s), en(s)))));
  AL.dog.targets.forEach(([x, y], s) => {
    if (s) AL.objects.push(Object.assign({ id: "ala_mound" + s, x, y, sprite: "pz_mound", oy: 14, script: "al_dig", arg: { decoy: "early" + s } }, { hideIf: "ala_t" + s }));
    AL.objects.push(Object.assign({ id: "ala_flies" + s, x, y, sprite: "pz_mound_flies", oy: 14, script: "al_dig", arg: { stage: s } }, st(s), en(s)),
      { id: "ala_hole" + s, x, y, sprite: "pz_hole", oy: 14, script: "pz_say", arg: "The hole where Tartufo found a truffle.", showIf: "ala_t" + (s + 1) });
  });
  AL.dog.decoys.forEach(([x, y], j) => AL.objects.push({ id: "ala_d" + j, x, y, sprite: "pz_mound", oy: 14, script: "al_dig", arg: { decoy: j }, hideIf: "ala_dug" + j },
    { id: "ala_dh" + j, x, y, sprite: "pz_hole", oy: 14, script: "pz_say", arg: "An empty hole. Tartufo never even sniffed here.", showIf: "ala_dug" + j }));
  AL.dog.dogs.forEach(([x, y, dir], s) => AL.npcs.push(Object.assign({ id: "ala_dog" + s, x, y, sprite: "al_dog", dir, move: "still", script: "al_dog", arg: s }, st(s), en(s))));
  AL.dog.leaderSpot = [9, 5];   // where he ends up, at Nonna Rosa's side
  AL.npcs.push({ id: "ala_dog3", x: 9, y: 5, sprite: "al_dog", dir: "down", move: "still", showIf: "ala_t3", talk: ["Tartufo wags his tail and sniffs your pockets for treats."] });
  AL.props.push({ k: "pz_oakstump", x: 0, y: 9 }, { k: "pz_oakstump", x: 15, y: 10 }, { k: "pz_oakstump", x: 2, y: 16 }, { k: "pz_oakstump", x: 12, y: 16 });
  AL.objects.push(...gate("ala", 7, 8, "pz_irongate", "pz_irongate_open", "ala_open", ["A tall iron gate, locked. A tag on it says, in shaky handwriting:", "\"Three truffles opens this gate. Follow Tartufo. -Nonna Rosa\""]));

  // ---------------- Paris: follow the black line through the dark tunnels ----------------
  // Quarry workers painted a thick black line on the tunnel ceilings so they could always find the way out. Bastien
  // painted his on the floor, long ago: around every fork it has worn away, so there you have to pick a tunnel and see
  // whether the line picks up again. The maze fills the hall from the entrance (row 22) to the gate (row 8), the same
  // every time (a fixed seed, picked for a long walk with eight forks; Tom, Dec 30: "actually possible to go the wrong way").
  // Reaching the end of the line opens the gate.
  const PA = MR.MAPS.pa_arena, MZ_TOP = 9, MZ_BOT = 21, CW = [1, 3, 5, 7, 9, 11, 13], CH = [9, 11, 13, 15, 17, 19, 21];
  const open = new Set(); const key = (x, y) => x + "," + y;
  { // a maze on the odd cells, carved by a depth-first walk with a fixed seed
    let seed = 575; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const seen = new Set(), stack = [[7, MZ_BOT]]; seen.add(key(7, MZ_BOT)); open.add(key(7, MZ_BOT));
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => CW.includes(nx) && CH.includes(ny) && !seen.has(key(nx, ny)));
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny] = nb[Math.floor(rnd() * nb.length)];
      seen.add(key(nx, ny)); open.add(key(nx, ny)); open.add(key((x + nx) / 2, (y + ny) / 2)); stack.push([nx, ny]);
    }
    open.add(key(7, MZ_BOT + 1));                                            // the way in from the entrance
  }
  // the line: the shortest way from the entrance to the gate
  const path = (() => { const prev = new Map([[key(7, MZ_BOT + 1), null]]), q = [[7, MZ_BOT + 1]];
    while (q.length) { const [x, y] = q.shift(); if (x === 7 && y === 9) break;
      for (const [dx, dy] of N4) { const k = key(x + dx, y + dy); if (open.has(k) && !prev.has(k)) { prev.set(k, [x, y]); q.push([x + dx, y + dy]); } } }
    const out = []; let c = [7, 9]; while (c) { out.unshift(c); c = prev.get(key(c[0], c[1])); } return out; })();
  const deg = ([x, y]) => N4.filter(([dx, dy]) => open.has(key(x + dx, y + dy))).length;
  const forks = path.map((c, i) => (deg(c) >= 3 ? i : -1)).filter((i) => i >= 0);
  const worn = new Set(path.map((c, i) => i).filter((i) => i > 2 && i < path.length - 2 && forks.some((f) => Math.abs(f - i) <= 2)));
  PA.maze = { open: [...open], path, forks, worn: [...worn], flag: "paa_open" };
  for (let y = MZ_TOP; y <= MZ_BOT; y++) for (let x = 0; x <= 15; x++) if (!open.has(key(x, y))) PA.props.push({ k: "pz_bone1", x, y });
  for (let x = 3; x <= 12; x++) if (x !== 6 && x !== 7 && x !== 8) PA.props.push({ k: "pz_bone1", x, y: MZ_BOT + 1 });   // one way in, between the bone walls
  const side = ([x, y], [nx, ny]) => (nx < x ? "l" : nx > x ? "r" : ny < y ? "u" : "d");
  const LT = { lr: "h", rl: "h", ud: "v", du: "v", lu: "lu", ul: "lu", ld: "ld", dl: "ld", ru: "ru", ur: "ru", rd: "rd", dr: "rd" };
  path.forEach((c, i) => {
    if (worn.has(i)) return;                                                 // worn away around the forks
    const a = i ? side(c, path[i - 1]) : "d", b = i + 1 < path.length ? side(c, path[i + 1]) : "u";
    PA.objects.push({ id: "paa_l" + i, x: c[0], y: c[1], sprite: "pz_bl_" + LT[a + b], floor: true, pass: true });
  });
  PA.triggers.push({ x: 7, y: 9, if: "!paa_open", script: "pa_line_end" });
  PA.props.push(...[0, 3, 10, 13].map((x) => ({ k: "pz_bonewall", x, y: 8 })), { k: "pz_candles", x: 6, y: 8 }, { k: "pz_candles", x: 9, y: 8 },
    { k: "pz_candles", x: 0, y: 4 }, { k: "pz_candles", x: 15, y: 4 }, { k: "pz_marker", x: 6, y: 22 }, { k: "pz_bonewall", x: 0, y: 22 }, { k: "pz_bonewall", x: 13, y: 22 });
  PA.signs.push({ x: 6, y: 22, text: "A carved stone marker with an arrow. Under it: \"FOLLOW THE BLACK LINE. WHERE IT HAS WORN AWAY, CHOOSE YOUR TUNNEL CAREFULLY.\"" });
  PA.objects.push(...gate("paa", 7, 8, "pz_archgate", "pz_archgate_open", "paa_open", ["An iron gate in a limestone arch. Locked.", "The black line on the floor ends right here. Maybe you have to walk the whole line to open it?"]));
  const F = (ht) => ({ w: 1, d: 1, ht, color: "#a08a60" });
  Object.assign(MR.PROPS, {
    pz_mirror_a: F(1.2), pz_mirror_b: F(1.2), pz_mirror_dull: F(1.2), pz_beam_h: F(0), pz_beam_v: F(0), pz_skylight: F(1.2),
    pz_moldwall: { w: 2, d: 1, ht: 1.8, color: "#2a2a24" }, pz_moldwall_open: { w: 2, d: 1, ht: 1.8, color: "#3a342a" },
    pz_mound: F(0.4), pz_mound_flies: F(0.6), pz_hole_truffle: F(0.4), pz_hole: F(0.3), pz_paws: F(0),
    pz_irongate: { w: 2, d: 1, ht: 1.8, color: "#3a3a3a" }, pz_irongate_open: { w: 2, d: 1, ht: 1.8, color: "#3a3a3a" },
    pz_archgate: { w: 2, d: 1, ht: 1.8, color: "#c8c0a8" }, pz_archgate_open: { w: 2, d: 1, ht: 1.8, color: "#c8c0a8" },
    pz_rice: F(0.6), pz_koji: F(0.6), pz_koji_hot: F(0.6), pz_brazier: F(0.8), pz_brazier_on: F(0.8),
    pz_shoji: { w: 2, d: 1, ht: 1.8, color: "#c8a070" }, pz_shoji_open: { w: 2, d: 1, ht: 1.8, color: "#c8a070" },
    ...Object.fromEntries(["h", "v", "lu", "ld", "ru", "rd", "tl", "tr", "tu", "td", "end"].map((k) => ["pz_bl_" + k, F(0)])),
  });
  Object.assign(MR.PROPS, { pz_bone1: { w: 1, d: 1, ht: 1.2, color: "#c8b890" }, pz_bonewall: { w: 3, d: 1, ht: 1.2, color: "#c8b890" }, pz_candles: { w: 1, d: 1, ht: 1.4, color: "#2a2a2a" },
    pz_marker: { w: 1, d: 1, ht: 1.2, color: "#c8c0a8" }, pz_oakstump: { w: 1, d: 1, ht: 0.8, color: "#6a5a3a" } });

  // ---------------- Tokyo: warm the koji ----------------
  // Koji mold grows best around 30-40 °C. Each tray of steamed rice needs exactly one lit charcoal brazier beside it: with
  // none it stays plain rice, with two it overheats and the wrong, powdery yellow-green mold takes over. Light and put out
  // the braziers until every tray is fluffy white koji. One answer works (test/puzzles.test.js).
  const TK = MR.MAPS.tk_arena;
  TK.koji = { flag: "tka_open",
    braziers: [[2, 11], [4, 11], [6, 11], [8, 11], [8, 13], [7, 14], [9, 14], [11, 14], [13, 14]],
    trays: [[2, 10], [3, 11], [5, 11], [7, 11], [8, 12], [8, 14], [10, 14], [12, 14]] };
  TK.onLoad = "koji_draw";
  TK.puzzleReset = { solved: "tka_open", flags: TK.koji.braziers.map((b, i) => "tka_b" + i) };   // every brazier goes out again
  MR.kojiCount = (P, lit) => P.trays.map(([x, y]) => P.braziers.filter(([bx, by], i) => lit[i] && Math.abs(bx - x) + Math.abs(by - y) === 1).length);
  TK.objects.push(...TK.koji.braziers.map(([x, y], i) => ({ id: "tka_b" + i, x, y, sprite: "pz_brazier", oy: 14, script: "koji_brazier", arg: i })),
    ...TK.koji.trays.map(([x, y], i) => ({ id: "tka_t" + i, x, y, sprite: "pz_rice", oy: 14, script: "koji_tray", arg: i })),
    ...gate("tka", 7, 8, "pz_shoji", "pz_shoji_open", "tka_open", ["A heavy sliding cedar door, latched.", "A note: \"Make every tray perfect koji. One warm brazier each. -Haruka\""]));

  // ---------------- Transylvania: tiptoe past the bats ----------------
  // Bats hibernate in the cave all winter. Every time one wakes up it burns fat it needs to last until spring, so cavers walk
  // softly. Here the quiet stone tiles make a maze with dead ends; the rest of the floor is loose wooden planks. Step on a
  // plank and it creaks: the bats wake and swirl, and you start again at the entrance. Reach the gate on stone only and it opens.
  const TR = MR.MAPS.tr_arena, tkey = (x, y) => x + "," + y, topen = new Set();
  { let seed = 1897; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const CW = [1, 3, 5, 7, 9, 11, 13], CH = [9, 11, 13, 15], seen = new Set([tkey(7, 15)]), stack = [[7, 15]]; topen.add(tkey(7, 15));
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => CW.includes(nx) && CH.includes(ny) && !seen.has(tkey(nx, ny)));
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny] = nb[Math.floor(rnd() * nb.length)];
      seen.add(tkey(nx, ny)); topen.add(tkey(nx, ny)); topen.add(tkey((x + nx) / 2, (y + ny) / 2)); stack.push([nx, ny]);
    }
    topen.add(tkey(7, 16)); }
  const tpath = (() => { const prev = new Map([[tkey(7, 16), null]]), q = [[7, 16]];
    while (q.length) { const [x, y] = q.shift(); if (x === 7 && y === 9) break;
      for (const [dx, dy] of N4) { const k = tkey(x + dx, y + dy); if (topen.has(k) && !prev.has(k)) { prev.set(k, [x, y]); q.push([x + dx, y + dy]); } } }
    const out = []; let c = [7, 9]; while (c) { out.unshift(c); c = prev.get(tkey(c[0], c[1])); } return out; })();
  TR.bats = { open: [...topen], path: tpath, flag: "tra_open" };
  for (let y = 9; y <= 16; y++) for (let x = 0; x <= 15; x++) {
    if (topen.has(tkey(x, y))) TR.objects.push({ id: `tra_s${x}_${y}`, x, y, sprite: "pz_quietstone", floor: true, pass: true });
    else if (x === 0 || x === 15) TR.props.push({ k: "pz_stalagmite", x, y });
    else { TR.objects.push({ id: `tra_p${x}_${y}`, x, y, sprite: "pz_plank", floor: true, pass: true }); TR.triggers.push({ x, y, if: "!tra_open", script: "tr_creak" }); }
  }
  TR.triggers.push({ x: 7, y: 9, if: "!tra_open", script: "tr_cave_end" });
  TR.props.push(...[0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15].map((x) => ({ k: "pz_stalagmite", x, y: 8 })), { k: "pz_stalagmite", x: 0, y: 4 }, { k: "pz_stalagmite", x: 15, y: 4 },
    { k: "pz_stalagmite", x: 0, y: 18 }, { k: "pz_stalagmite", x: 15, y: 18 });
  // sleeping bats hang from the rock over the maze; they swirl awake when a plank creaks
  TR.objects.push(...[[1, 3], [3, 2], [5, 3], [10, 3], [12, 2], [14, 3], [0, 9], [15, 9], [0, 13], [15, 13]].map(([x, y], i) => ({ id: "tra_bat" + i, x, y, sprite: "pz_bats_sleep", pass: true, oy: 4, depth: 9000 })),
    ...gate("tra", 7, 8, "pz_batgate", "pz_batgate_open", "tra_open", ["An iron gate in the rock, shut.", "Dr. Lupu's note: \"Reach the gate without a single creak and it will open. The bats are sleeping. -M.L.\""]));
  TR.signs.push({ x: 6, y: 17, text: "A sign: QUIET PLEASE. BATS HIBERNATING. Wooden planks creak. Stone does not." });
  TR.props.push({ k: "wood_sign", x: 6, y: 17 });
  Object.assign(MR.PROPS, { pz_plank: F(0), pz_quietstone: F(0), pz_bats_sleep: { w: 1, d: 1, ht: 0.6, color: "#6a4a3a", pass: true }, pz_bats_awake: { w: 2, d: 1, ht: 1, color: "#6a4a3a", pass: true },
    pz_stalagmite: { w: 1, d: 1, ht: 1.6, color: "#c8b8a0" }, pz_batgate: { w: 2, d: 1, ht: 1.8, color: "#9a9a8a" }, pz_batgate_open: { w: 2, d: 1, ht: 1.8, color: "#9a9a8a" } });

  // ---------------- gym trainers you can't walk past (Tom, Dec 30; test/gym_trainers.test.js) ----------------
  // The first trainer stands by the side wall of the entrance hall and watches the whole row you have to cross; the second
  // stands in the leader's hall and watches the row in front of the leader. In the Paris tunnels the first one waits in
  // a side tunnel that opens onto the black line, about a third of the way in.
  const place = (m, id, x, y, dir, sight) => { const n = m.npcs.find((q) => q.id === id); Object.assign(n, { x, y, dir }); n.trainer.sight = sight; };
  for (const [id, p] of [["eg_arena", "ega"], ["al_arena", "ala"], ["pa_arena", "paa"], ["tk_arena", "tka"], ["tr_arena", "tra"]]) {
    // a trainer stands one tile in from the wall, and the edge tile beside him is walled off so you can't slip behind
    const wall = (m, x, y) => m.objects.push({ id: p + "_edge" + x + "_" + y, x, y, sprite: null, script: "pz_say", arg: "The wall juts out here." });
    place(MR.MAPS[id], p + "_t2", 1, 6, "right", 14); wall(MR.MAPS[id], 0, 6);
    if (id !== "pa_arena") { place(MR.MAPS[id], p + "_t1", 14, 20, "left", 14); wall(MR.MAPS[id], 15, 20); continue; }
    const onPath = new Set(path.map(([x, y]) => key(x, y))), FACE = { "1,0": "left", "-1,0": "right", "0,1": "up", "0,-1": "down" };
    for (let i = Math.floor(path.length / 3); i < path.length; i++) {
      const [x, y] = path[i], side = N4.find(([dx, dy]) => open.has(key(x + dx, y + dy)) && !onPath.has(key(x + dx, y + dy)));
      if (!side) continue;
      place(PA, "paa_t1", x + side[0], y + side[1], FACE[side.join()], 1); break;
    }
  }
})();
