// node test/fx.test.js : every move has its own battle animation, and each one runs start to finish without errors
// (against a mock Phaser scene, from both sides, and as a hit, a miss and a blocked move).
const fs = require("fs"), path = require("path"), vm = require("vm");
const Phaser = { Display: { Color: { HexStringToColor: (h) => ({ color: parseInt(h.replace("#", ""), 16) }) } }, BlendModes: { ADD: 1 } };
const MR = require("./load")((f) => /^(00|05|1\d|2\d)_/.test(f) || f === "47_move_fx.js", { Phaser });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } };
const src = fs.readFileSync(path.join(__dirname, "..", "src", "47_move_fx.js"), "utf8");

for (const id of Object.keys(MR.MOVES)) ok(MR.MOVE_FX[id], `move ${id} has no animation`);
for (const id of Object.keys(MR.MOVE_FX)) if (id !== "_default") ok(MR.MOVES[id], `animation for unknown move ${id}`);
// no two moves may share the same recipe body
const bodies = new Map(); for (const [id, fn] of Object.entries(MR.MOVE_FX)) { const b = fn.toString(); ok(!bodies.has(b), `${id} reuses ${bodies.get(b)}'s animation`); bodies.set(b, id); }
// canvas renderer ignores tint, so the effects must not use it
ok(!/setTint/.test(src), "move fx must not rely on setTint (Canvas renderer ignores it)");

// ---- mock Phaser ----
let errors = [], objs = 0;
const chain = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : typeof k === "symbol" || k === "then" ? undefined : (t[k] = (...a) => { if (a.some((v) => typeof v === "number" && !Number.isFinite(v))) errors.push(`non-finite arg to ${String(k)}`); return P; })), apply: () => P });
const P = chain();
const go = (extra = {}) => { objs++; const o = Object.assign({ x: 0, y: 0, alpha: 1, angle: 0, scaleX: 1, scaleY: 1, scene: true, visible: true, depth: 0, texture: { key: "t" }, displayWidth: 40, displayHeight: 40 }, extra);
  const self = new Proxy(o, { get: (t, k) => (k in t ? t[k] : typeof k === "symbol" || k === "then" || k === "length" ? undefined : (...a) => self) });
  o.setPosition = (x, y) => { o.x = x; if (y !== undefined) o.y = y; if (!Number.isFinite(x) || (y !== undefined && !Number.isFinite(y))) errors.push("non-finite position"); return self; };
  o.setScale = (x, y = x) => { o.scaleX = x; o.scaleY = y; return self; }; o.setAlpha = (a) => { o.alpha = a; return self; }; o.setAngle = (a) => { o.angle = a; return self; };
  o.setVisible = (v) => { o.visible = v; return self; }; o.setDepth = (d) => { o.depth = d; return self; }; o.destroy = () => { o.scene = null; };
  Object.defineProperty(o, "scale", { get: () => o.scaleX, set: (v) => { o.scaleX = o.scaleY = v; } });
  return self; };
const SPECIAL = new Set(["targets", "duration", "delay", "ease", "yoyo", "hold", "repeat", "repeatDelay", "onStart", "onUpdate", "onComplete"]);
function mockScene() {
  const sc = { OY: 162, fast: false, FOE: { x: 352, y: 134 }, ME: { x: 124, y: 226 }, textures: { exists: () => true }, make: { graphics: () => P },
    add: { image: (x, y) => go({ x, y }), rectangle: (x, y) => go({ x, y }),
      // like Phaser's Graphics: circles go through arc(), and the Canvas renderer throws on a negative radius
      graphics: () => { const g = go(); const self = g; g.arc = (x, y, r) => { if (!(r >= 0)) errors.push(`negative arc radius ${r}`); return self; }; g.slice = (x, y, r) => { if (!(r >= 0)) errors.push(`negative slice radius ${r}`); return self; };
        g.fillCircle = (x, y, r) => g.arc(x, y, r); g.strokeCircle = (x, y, r) => g.arc(x, y, r); return g; } },
    time: { delayedCall: (t, fn) => { if (!Number.isFinite(t)) errors.push("bad delay"); Promise.resolve().then(fn); } },
    cameras: { main: { zoom: 1, shake: () => {}, setZoom() {} } },
    tweens: { add(c) {
      const ts = [].concat(c.targets), steps = [0.25, 0.5, 0.75, 1];
      if (!Number.isFinite(c.duration)) errors.push("bad duration");
      Promise.resolve().then(() => {
        if (c.onStart) c.onStart();
        for (const s of steps) { for (const t of ts) for (const [k, v] of Object.entries(c)) if (!SPECIAL.has(k)) {
          const to = typeof v === "object" ? (v.to !== undefined ? v.to : v.value) : v; if (typeof to !== "number" || !Number.isFinite(to)) errors.push(`bad tween value ${k}`);
          t[k] = (c.yoyo && s === 1 && typeof v === "object" && v.from !== undefined) ? v.from : to; }
          if (c.onUpdate) c.onUpdate(); }
        if (c.onComplete) c.onComplete();
      });
      return { isPlaying: () => false, stop() {}, pause() {}, resume() {}, isPaused: () => false };
    } },
  };
  sc.meSpr = go({ x: 124, y: 226, depth: 30 }); sc.foeSpr = go({ x: 352, y: 134, depth: 20 });
  sc.sprOf = (s) => (s === "p" ? sc.meSpr : sc.foeSpr);
  sc.sway = { p: { pause() {}, resume() {}, isPaused: () => true }, f: { pause() {}, resume() {}, isPaused: () => true } };
  return sc;
}
// the vm context needs Phaser for colours and blend modes, plus MR.Audio and MR.W/H
(async () => {
  MR.Audio = { sfx: () => {} }; MR.UI = MR.UI || { text: () => go() }; MR.W = MR.W || 480; MR.H = MR.H || 432; MR.BH = MR.BH || 270;
  const realErr = console.error; console.error = (...a) => errors.push(a.map(String).join(" "));
  let n = 0;
  for (const id of Object.keys(MR.MOVES)) for (const side of ["p", "f"]) for (const o of [{}, { miss: true }, { protect: true }]) {
    for (const fast of [false, true]) {
      errors = []; const sc = mockScene(); sc.fast = fast;
      let done = false; const p = new MR.MoveFx(sc, side, MR.MOVES[id], o).play().then(() => { done = true; });
      for (let k = 0; k < 20000 && !done; k++) await new Promise((r) => setImmediate(r));
      ok(done, `${id} (${side}${o.miss ? " miss" : o.protect ? " blocked" : ""}) never finished`);
      ok(!errors.length, `${id} (${side}): ${errors.slice(0, 2).join("; ")}`);
      for (const s of [sc.meSpr, sc.foeSpr]) { const b = s === sc.meSpr ? sc.ME : sc.FOE; ok(s.x === b.x && s.y === b.y && s.scaleX === 1 && s.scaleY === 1, `${id} (${side}) left a mushroom out of place`); }
      n++;
    }
  }
  console.error = realErr;
  console.log(`  ${Object.keys(MR.MOVES).length} moves, ${n} animation runs`);
  console.log(fails ? `${fails} FAILURES` : "ALL MOVE ANIMATION TESTS PASSED");
  process.exit(fails ? 1 : 0);
})();
