// node test/facing.test.js : everyone faces you when they talk or battle.
// Runs the real overworld code (52_scene_world.js) and the event scripts with stand-in graphics, then checks
// which way each person's sprite is drawn at the moment their first line or battle starts:
//  - every person on every map, talked to from every side you can stand on
//  - every trainer that spots you, from every distance in their line of sight
//  - people who wander, talked to while they're mid-step
//  - the BioLab assistant, who walks over to you before she talks
//  The art half of the fix (right-facing rows that showed the back of the head) is tools/mirror_side.py.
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
MR.say = async () => look("say"); MR.sayAll = async () => look("say"); MR.ask = async () => look("say");
W.battle = async () => look("battle");
async function drive(promise) {
  let done = false; promise.then(() => (done = true), () => (done = true));
  for (let i = 0; i < 4000 && !done; i++) { ctx.__now += 16; for (const n of W.npcs) W.stepActor(n, 16); if (W.player.moving) W.stepActor(W.player, 16); MR.Wait.tick(); await new Promise((r) => setImmediate(r)); }
}
const shows = (a) => ROWDIR[Math.floor(a.spr.frame / 3)];
const toward = (a, b) => (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? (b.x > a.x ? "right" : "left") : b.y > a.y ? "down" : "up");
const newGame = () => { MR.G = MR.newGame("T"); MR.G.party = [MR.makeMon(Object.keys(MR.SP)[0], 50)]; MR.DEBUG_NOENC = true; };
const standable = (x, y, except) => { const t = W.tileAt(x, y); return t && !t.solid && !W.propAt(x, y) && !W.objAt(x, y) && !W.npcs.some((n) => n !== except && n.x === x && n.y === y); };
let fails = 0; const counts = { talks: 0, spots: 0, walkers: 0 };
const fail = (msg) => { fails++; if (fails <= 40) console.log("FAIL: " + msg); };
async function check(label, npc, run) {
  let got = null; probe = (kind) => (got = { kind, npc: shows(npc), want: toward(npc, W.player), me: shows(W.player), meWant: toward(W.player, npc) });
  await drive(W.run(run())); probe = null;
  if (!got) return false;
  if (got.npc !== got.want) fail(`${label}: shows ${got.npc}, you are to the ${got.want} [${got.kind}]`);
  if (got.me !== got.meWant) fail(`${label}: you face ${got.me}, they are to the ${got.meWant} [${got.kind}]`);
  return true;
}

(async () => {
  for (const [id, m] of Object.entries(MR.MAPS)) for (const def of m.npcs) {
    // talk from every side
    for (const [side, [dx, dy]] of Object.entries(DIRS)) {
      newGame(); if (def.showIf) MR.G.flags[def.showIf] = true;
      const px = def.x + dx, py = def.y + dy; W.loadMap(id, px, py, OPP[side]);
      const npc = W.npcs.find((n) => n.def === def); if (!npc || !standable(px, py, npc)) continue;
      if (await check(`${id} ${def.id} talked to from the ${side}`, npc, () => W.interact())) counts.talks++;
      // the same, while they're mid-step (people who wander)
      if (def.move === "wander") for (const md of Object.keys(DIRS)) {
        newGame(); W.loadMap(id, px, py, OPP[side]);
        const w = W.npcs.find((n) => n.def === def); w.face = md; if (!W.tryMove(w, md)) continue; W.stepActor(w, 60);
        if (await check(`${id} ${def.id} talked to from the ${side} while stepping ${md}`, w, () => W.interact())) counts.walkers++;
      }
    }
    // trainers who spot you
    const tr = def.trainer; if (!tr || !tr.sight) continue;
    const [dx, dy] = DIRS[def.dir];
    for (let k = 1; k <= tr.sight; k++) {
      newGame(); if (def.showIf) MR.G.flags[def.showIf] = true;
      const px = def.x + dx * k, py = def.y + dy * k; W.loadMap(id, px, py, "down");
      const npc = W.npcs.find((n) => n.def === def); if (!npc || !standable(px, py, npc)) break;
      if (await check(`${id} ${def.id} spotting you ${k} away`, npc, () => W.afterStep())) counts.spots++;
      else fail(`${id} ${def.id} didn't spot you ${k} away`);
    }
  }
  // the BioLab assistant walks over before she talks (the trigger tiles just inside the door)
  for (const x of [8, 9]) {
    newGame(); W.loadMap("lab", x, 11, "up"); const a = W.npcs.find((n) => n.def.id === "aide");
    let n = 0; MR.say = async () => { if (n++ === 1) look("say"); };   // her line is the second one
    let got = null; probe = () => (got = { a: shows(a), want: toward(a, W.player), me: shows(W.player), meWant: toward(W.player, a), near: Math.abs(a.x - W.player.x) + Math.abs(a.y - W.player.y) });
    await drive(W.run(W.afterStep())); MR.say = async () => look("say");
    if (!got) fail(`lab assistant never spoke (player at ${x},11)`);
    else if (got.a !== got.want || got.me !== got.meWant || got.near !== 1 || W.player.y > 9) fail(`lab assistant (player at ${x},11): she shows ${got.a} (want ${got.want}), you face ${got.me} (want ${got.meWant}), ${got.near} tiles apart, you on row ${W.player.y} (the text box covers rows 10-11)`);
  }
  // sheets whose right-facing row is the left row mirrored (tools/mirror_side.py) must still exist
  const mirror = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "sheets.json"), "utf8")).mirrorright || [];
  for (const n of mirror) if (!fs.existsSync(path.join(ROOT, "art", "chars", n + ".png"))) fail(`mirrorright names missing art: ${n}`);
  if (counts.talks < 500) fail(`only ${counts.talks} talks checked`);
  console.log(`checked ${counts.talks} talks, ${counts.spots} trainer spots, ${counts.walkers} mid-step talks, the lab assistant`);
  console.log(fails ? `${fails} FAILED` : "all passed");
  process.exit(fails ? 1 : 0);
})();
