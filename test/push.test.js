// node test/push.test.js : plays the Chornobyl shelter tray room and the Oregon cord puzzle with the real overworld code (52_scene_world.js): walks to
// each tray and pushes it, the fewest-push way, until the blast door opens. Also checks a tray can't leave the tray room.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const U = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : U), apply: () => U, construct: () => U });
const quiet = { log: console.log, error() {}, warn() {} };
const ctx = { console: quiet, Math, Date, JSON, Promise, Object, Array, Set, Map, Error, __now: 0, performance: { now: () => ctx.__now }, setTimeout: () => 0, clearTimeout() {},
  Phaser: U, document: U, window: U, Image: U, navigator: U, addEventListener() {}, requestAnimationFrame() {},
  localStorage: { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; }, removeItem(k) { delete this._[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext("globalThis.MR = { BUILD: {flavor:'test'} };", ctx);
const dir = path.join(ROOT, "src");
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js") && /^(00|05|1\d|2\d|52|54|56|57|58|59)[a-z]?_/.test(f) && !/^56b/.test(f)).sort())
  vm.runInContext(`(function(){ const MR = globalThis.MR;\n${fs.readFileSync(path.join(dir, f), "utf8")}\n})();`, ctx, { filename: f });
const MR = ctx.MR, DIRS = MR.DIRS, OPP = MR.OPP, ROWDIR = ["down", "up", "left", "right"];

// ---------- a World with stand-in graphics: sprites only remember their frame ----------
let last;
const sprite = (frame) => (last = new Proxy({ frame, setFrame(f) { this.frame = f; return this; }, displayHeight: 29 }, { get: (t, k) => (k in t ? t[k] : () => last) }));
const W = Object.create(MR.WorldScene.prototype);
W.add = new Proxy({}, { get: (t, k) => (k === "sprite" ? (x, y, key, f) => sprite(f) : () => U) });
Object.assign(W, { make: U, textures: U, cameras: U, tweens: U, events: U, scene: U, busy: false }); MR.world = W;
Object.assign(MR, { Tex: { ensure: (s, k) => k }, Audio: U, ui: U, UI: U, reloadArt() {}, autosave() {}, fade: async () => {}, tween: async () => {} });
// the first line of dialogue (or the battle) is the moment we look; then the script stops there
let probe = null;
const look = (kind) => { if (probe) { const p = probe; probe = null; p(kind); } throw new Error("stop"); };


MR.Input = { clear() {} }; MR.Audio = U; MR.say = async () => {}; MR.sayAll = async () => {}; MR.ask = async () => true;
async function drive(promise) {
  let done = false; promise.then(() => (done = true), (e) => { done = true; console.log(e); });
  for (let i = 0; i < 4000 && !done; i++) { ctx.__now += 16; MR.Wait.tick(); await new Promise((r) => setImmediate(r)); }
}
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL: " + m); } };
const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
async function step(d) {   // one press of the D-pad, like World.update
  const p = W.player; p.face = d; if (!W.tryMove(p, d, false)) return false;
  while (p.moving) W.stepActor(p, 16);
  await drive(W.afterStep()); return true;
}
async function walkTo(tx, ty) {   // shortest walk around everything in the way
  const p = W.player, prev = new Map([[p.x + "," + p.y, null]]), q = [[p.x, p.y]];
  while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break;
    for (const [d, [dx, dy]] of Object.entries(D)) { const k = (x + dx) + "," + (y + dy); if (prev.has(k) || W.blocked(x + dx, y + dy, p)) continue; prev.set(k, [x, y, d]); q.push([x + dx, y + dy]); } }
  const path = []; let k = tx + "," + ty; if (!prev.has(k)) return false;
  while (prev.get(k)) { const [x, y, d] = prev.get(k); path.unshift(d); k = x + "," + y; }
  for (const d of path) if (!(await step(d))) return false;
  return true;
}
(async () => {
  MR.G = MR.newGame("T"); MR.G.party = [MR.makeMon(Object.keys(MR.SP)[0], 50)]; MR.DEBUG_NOENC = true;
  ["cha_t1", "cha_t2", "cha_t3"].forEach((id) => (MR.G.defeated["ch_arena:" + id] = true));
  W.loadMap("ch_arena", 7, 22, "up");
  // the fewest-push solution (same search as test/puzzles.test.js): tray from -> to, one cell per push
  const plan = [[[6, 11], "up"], [[6, 10], "up"], [[3, 12], "left"], [[2, 12], "up"], [[6, 9], "right"], [[10, 12], "right"], [[11, 12], "right"], [[12, 12], "right"],
    [[13, 12], "up"], [[13, 11], "up"], [[2, 11], "up"]];
  for (const [[x, y], d] of plan) {
    const [dx, dy] = D[d]; ok(await walkTo(x - dx, y - dy), `can walk behind the tray at ${x},${y}`);
    const before = W.objAt(x, y); ok(before && before.def.push, `a tray is at ${x},${y}`);
    ok(await step(d), `pushing the tray at ${x},${y} ${d}`);
    ok(MR.flag("cha_open") || W.objAt(x + dx, y + dy) === before, `the tray rolled to ${x + dx},${y + dy}`);
  }
  ok(MR.flag("cha_open"), "the blast door opens when all three hot spots are covered");
  ok(W.objs.every((o) => !o.def.push), "after it opens, the plain trays are replaced by trays sitting on the plates");
  ok(await walkTo(7, 6), "you can walk through the open blast door to Dr. Bondar");
  // a tray can't be pushed out of the tray room into the doorway
  MR.G = MR.newGame("T"); ["cha_t1", "cha_t2", "cha_t3"].forEach((id) => (MR.G.defeated["ch_arena:" + id] = true)); W.loadMap("ch_arena", 7, 22, "up");
  const t = W.objs.find((o) => o.def.push); t.x = 7; t.y = 15; await walkTo(7, 14);
  ok(!(await step("down")) && t.y === 15, "a tray stops at the edge of the tray room");
  // Oregon Rhizomorph Tunnels: grow the cord with the real overworld code along a path found by search
  {
    MR.G = MR.newGame("T"); ["ora_t1", "ora_t2"].forEach((id) => (MR.G.defeated["or_arena:" + id] = true)); W.loadMap("or_arena", 7, 23, "up");
    const P = W.map.cord; ok(await walkTo(P.start[0], P.start[1]), "you can walk to the soil above the honey stump");
    W.player.face = "down"; await drive(W.run(W.interact())); ok(W.cord && W.cord.path.length === 1, "talking to the honey stump starts a cord");
    // undo: a step forward and back leaves the cord as it was; the cord can't cross itself
    ok(await step("right") && W.cord.path.length === 2, "a step grows the cord"); ok(await step("left") && W.cord.path.length === 1, "stepping back onto the cord pulls it back");
    const solid = (x, y) => x < P.box[0] || y < P.box[1] || x > P.box[2] || y > P.box[3] || W.blocked(x, y, W.player);
    const found = []; const seen = new Set([P.start.join()]), path = [P.start], order = [];
    const rec = (e) => { const [x, y] = path[path.length - 1];
      if (order.length === P.stumps.length) { found.push(path.slice()); return true; }
      if (e === 0) return false;
      for (const [d, [dx, dy]] of Object.entries(D)) { const nx = x + dx, ny = y + dy, k = nx + "," + ny; if (seen.has(k) || solid(nx, ny)) continue;
        const fed = P.stumps.map((s, i) => i).filter((i) => !order.includes(i) && Math.abs(P.stumps[i][0] - nx) + Math.abs(P.stumps[i][1] - ny) === 1);
        seen.add(k); path.push([nx, ny]); order.push(...fed); if (rec(fed.length ? P.reach : e - 1)) return true; order.length -= fed.length; path.pop(); seen.delete(k); }
      return false; };
    rec(P.reach); ok(found.length === 1, "search finds a way for the cord");
    const route = found[0] || [];
    for (let i = 1; i < route.length; i++) { const d = Object.entries(D).find(([, [dx, dy]]) => route[i - 1][0] + dx === route[i][0] && route[i - 1][1] + dy === route[i][1])[0];
      if (!(await step(d))) { ok(false, `the cord grows to ${route[i]}`); break; } }
    ok(MR.flag("ora_open"), "the moment the cord feeds on the fourth stump, the plug rots away");
    ok(!W.cord, "once it's solved the cord is gone, so you walk freely");
    ok(await walkTo(10, 7), "you can walk through to Dr. Calder");
    // running out: grow straight away from every stump until it withers
    MR.G = MR.newGame("T"); ["ora_t1", "ora_t2"].forEach((id) => (MR.G.defeated["or_arena:" + id] = true)); W.loadMap("or_arena", 7, 16, "down");
    W.cordBegin(); for (const d of ["up", "up", "up", "up", "up", "up", "up", "left"]) await step(d);
    ok(W.cord, "8 tiles without feeding: still growing");
    await step("left"); ok(!W.cord, "a cord that grows 9 tiles without feeding withers");
  }
  console.log(fails ? `${fails} FAILED` : "push: ALL PASSED"); process.exit(fails ? 1 : 0);
})();
