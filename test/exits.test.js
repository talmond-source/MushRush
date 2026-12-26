// node test/exits.test.js : walks out of every room changed for the Dec 25 themed interiors (and back in) with the real overworld code, using stand-in
// sprites that break, like Phaser's, when a destroyed one is given a new texture or frame. Build 40 crashed to a black screen leaving the Oregon gym:
// changing maps reset the cord puzzle's stumps after their sprites were already destroyed. Also leaves the gyms mid-puzzle and after solving them.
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
let errors = [];
// a stand-in game object: after destroy(), a new texture or frame throws, the way Phaser's does once the object has no scene
const DEAD_CALLS = new Set(["setTexture", "setFrame", "play", "setCrop"]);
const live = (frame) => { const o = { frame, scene: {}, active: true, displayHeight: 29, width: 32, height: 32 };
  const p = new Proxy(o, { get(t, k) {
    if (k === "destroy") return () => { t.scene = undefined; t.active = false; };
    if (k === Symbol.toPrimitive) return () => 0; if (k === "then") return undefined;
    if (DEAD_CALLS.has(k)) return (...a) => { if (!t.scene) throw new Error(`${String(k)} on a destroyed object`); if (k === "setFrame") t.frame = a[0]; return p; };
    if (k in t) return t[k];
    return () => p; } });
  return p; };
const sprite = (frame) => live(frame);
const W = Object.create(MR.WorldScene.prototype);
W.add = new Proxy({}, { get: (t, k) => (k === "sprite" ? (x, y, key, f) => sprite(f) : () => live(0)) });
Object.assign(W, { make: U, textures: U, cameras: U, tweens: U, events: U, scene: U, busy: false }); MR.world = W;
Object.assign(MR, { Tex: { ensure: (s, k) => k }, Audio: U, ui: U, UI: U, reloadArt() {}, autosave() {}, fade: async () => {}, tween: async () => {} });
// the first line of dialogue (or the battle) is the moment we look; then the script stops there
let probe = null;
const look = (kind) => { if (probe) { const p = probe; probe = null; p(kind); } throw new Error("stop"); };


MR.Input = { clear() {} }; MR.Audio = U; MR.say = async () => {}; MR.sayAll = async () => {}; MR.ask = async () => true;
async function drive(promise) {
  let done = false; promise.then(() => (done = true), (e) => { done = true; errors.push(e); });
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

W.run = function (p) { return Promise.resolve(p).catch((e) => { errors.push(e); }); };
function fresh(id) {   // a new save with this map's trainers beaten and every door flag set
  MR.G = MR.newGame("T"); MR.G.party = [MR.makeMon(Object.keys(MR.SP)[0], 50)]; MR.DEBUG_NOENC = true;
  for (const m of Object.values(MR.MAPS)) { (m.npcs || []).forEach((n) => (MR.G.defeated[m.id + ":" + n.id] = true)); (m.warps || []).forEach((w) => w.if && w.if[0] !== "!" && MR.setFlag(w.if)); }
}
function start(id) {   // where you stand on arriving: a room's entry, else where a door into it puts you
  const m = MR.MAPS[id]; if (m.entry) return [m.entry[0], m.entry[1]];
  for (const o of Object.values(MR.MAPS)) for (const w of o.warps || []) if (w.to === id) return [w.tx, w.ty];
}
async function take(w) {   // walk onto a warp cell (or step into it from a neighbour)
  const from = W.map.id;
  if (await walkTo(w.x, w.y) && W.map.id !== from) return true;
  for (const [d, [dx, dy]] of Object.entries(D)) {
    if (W.map.id !== from) break;
    if (!(await walkTo(w.x - dx, w.y - dy))) continue;
    W.player.face = d; if (W.tryMove(W.player, d, false)) { while (W.player.moving) W.stepActor(W.player, 16); await drive(W.afterStep()); }
    await drive(Promise.resolve()); for (let i = 0; i < 50 && W.map.id === from; i++) await drive(Promise.resolve());
  }
  return W.map.id !== from;
}
const check = (what) => { ok(!errors.length, what + (errors.length ? ": " + errors.map((e) => e.message).join("; ") : "")); errors = []; };
(async () => {
  const ROOMS = ["ch_station", "ch_market", "ch_lab", "ch_memorial", "ch_arena", "pr_school", "pr_plant", "or_station", "or_post", "or_nursery", "or_lab", "or_lookout", "or_arena"];
  let walked = 0;
  for (const id of ROOMS) {
    const m = MR.MAPS[id], seen = new Set();
    for (const w of m.warps) {
      if (seen.has(w.to)) continue; seen.add(w.to);
      fresh(id); const [sx, sy] = start(id); errors = []; W.loadMap(id, sx, sy, "up"); check(`loading ${id}`);
      ok(await take(w), `you can walk out of ${id} to ${w.to}`); check(`leaving ${id} for ${w.to}`);
      ok(W.map.id === w.to && W.player.x === w.tx && W.player.y === w.ty, `leaving ${id} puts you at ${w.to} ${w.tx},${w.ty} (got ${W.map.id} ${W.player.x},${W.player.y})`);
      // and back in through whichever door of that map leads here
      const back = W.map.warps.find((q) => q.to === id && MR.flag(q.if));
      ok(back, `${w.to} has a door back into ${id}`);
      if (back) { ok(await take(back), `you can walk from ${w.to} back into ${id}`); check(`entering ${id} from ${w.to}`); ok(W.map.id === id, `back in ${id}`); }
      walked++;
    }
  }
  // the Oregon gym: leave with a cord growing, after it withers, and the reload when it's solved
  fresh("or_arena"); W.loadMap("or_arena", 7, 16, "down"); W.cordBegin(); await step("up"); await step("up");
  ok(W.cord, "a cord is growing"); W.loadMap("oregon", 12, 6, "down"); check("changing maps with a cord growing"); ok(!W.cord, "leaving drops the cord");
  W.loadMap("or_arena", 7, 23, "up"); check("coming back after leaving mid-cord");
  W.loadMap("or_arena", 7, 16, "down"); W.cordBegin(); await step("up"); await drive(W.run(MR.Scripts.ora_solved(W, W.map.cord))); check("the reload when the cord reaches the plug");
  ok(MR.flag("ora_open"), "solved"); ok(await take(W.map.warps[0]), "you can leave the solved gym"); check("leaving the solved Oregon gym");
  // the Chornobyl gym: reset lever reload, the solve reload, then leave
  fresh("ch_arena"); W.loadMap("ch_arena", 7, 22, "up");
  await drive(W.run(MR.Scripts.push_reset(W, { arg: ["Reset?"] }))); check("the tray room reset");
  await drive(W.run(MR.Scripts.cha_solved(W, W.map.push))); check("the reload when the last tray lands"); ok(MR.flag("cha_open"), "solved");
  ok(await take(W.map.warps[0]), "you can leave the solved shelter"); check("leaving the solved shelter");
  console.log(fails ? `${fails} FAILED` : `exits: ALL PASSED (${walked} doors walked out of and back in)`); process.exit(fails ? 1 : 0);
})();
