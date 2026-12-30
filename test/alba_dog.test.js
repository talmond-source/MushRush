// node test/alba_dog.test.js : after each truffle, Tartufo walks (no teleporting) from his mound along his paw prints to the
// next one, and after the third through the open gate to Nonna Rosa (Tom, Dec 30). Runs al_dig on the real map with a
// stand-in for the World scene (same blocking rules as World.blocked) and checks every step is one tile and where he ends.
const MR = require("./load")((f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f) || f === "54_scripts.js" || f === "59b_puzzles.js" || f === "59f_expansion.js"); MR.G = MR.newGame("Dog");
MR.say = async () => {}; MR.sayAll = async () => {}; MR.fade = async () => {}; MR.Audio = Object.assign({}, MR.Audio, { sfx() {}, play() {} });
MR.tween = async () => {}; MR.Wait = Object.assign({}, MR.Wait, { ms: async () => {}, until: async () => {} });
const m = MR.MAPS.al_arena, grid = MR.buildTileGrid(m.rows), DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const vis = (d) => (!d.showIf || MR.flag(d.showIf)) && !(d.hideIf && MR.flag(d.hideIf));
const w = { map: m, player: { x: 0, y: 0, face: "up" }, npcs: [], objs: [], log: [],
  build() { this.npcs = m.npcs.filter(vis).map((d) => ({ def: d, x: d.x, y: d.y, face: d.dir, spr: { y: 0 } })); this.objs = m.objects.filter(vis).map((d) => ({ def: d })); },
  showFlag() { this.build(); }, setFrame() {}, npcAt(x, y) { return this.npcs.find((n) => n.x === x && n.y === y); },
  objAt(x, y) { return this.objs.find((o) => o.def.x === x && o.def.y === y && !o.def.pass); },
  blocked(x, y, self) { const t = MR.TILES[(grid[y] || [])[x]]; if (!t || t.solid) return true; const n = this.npcAt(x, y); if (n && n !== self) return true; if (this.objAt(x, y)) return true;
    if ((m.props || []).some((p) => { const d = MR.PROPS[p.k]; return d && !d.pass && x >= p.x && x < p.x + d.w && y >= p.y && y < p.y + d.d; })) return true;
    return self !== this.player && this.player.x === x && this.player.y === y; },
  async walk(a, dirs) { for (const d of dirs) { a.face = d; const [dx, dy] = DIRS[d]; if (this.blocked(a.x + dx, a.y + dy, a)) { this.log.push("BUMP"); continue; } a.x += dx; a.y += dy; this.log.push(a.x + "," + a.y); } } };
let fails = 0;
(async () => {
  w.build();
  for (let s = 0; s < 3; s++) {
    const [tx, ty] = m.dog.targets[s]; w.player.x = tx; w.player.y = ty + 1;             // standing just below the mound
    if (w.blocked(w.player.x, w.player.y, null)) w.player.y = ty - 1;
    w.log = []; await MR.Scripts.al_dig(w, { arg: { stage: s } });
    const dogs = w.npcs.filter((n) => n.def.sprite === "al_dog");
    const want = s < 2 ? m.dog.dogs[s + 1].slice(0, 2) : m.dog.leaderSpot, shown = dogs.map((d) => d.x + "," + d.y);
    if (w.log.includes("BUMP") || w.log.length < 5) { console.log(`FAIL stage ${s}: dog walk ${w.log.join(" ")}`); fails++; }
    if (shown.length !== 1 || shown[0] !== want.join()) { console.log(`FAIL stage ${s}: dog ends at ${shown} not ${want}`); fails++; }
    if (process.argv.includes("-v")) console.log(`truffle ${s + 1}: ${w.log.length} steps, ${w.log.join(" ")}`);
  }
  if (!MR.flag("ala_open")) { console.log("FAIL: gate not open"); fails++; }
  if (fails) process.exit(1); console.log("ok: Tartufo walks to each truffle and then to Nonna Rosa");
})();
