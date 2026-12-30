// Checks the soundtrack player without a browser: a fake Web Audio context and fetch.
//   node test/music.test.js
// Covers which theme each map gets, battle music choice, loop points, the decoded-track cache,
// a track change while a file is still loading, the backup <audio> player when Web Audio can't load or decode
// a track, the status line for Options, and that no chiptune music is left.
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const ROOT = path.join(__dirname, "..");

const log = [];
class Param { constructor(v) { this.value = v; } setValueAtTime(v) { this.value = v; } linearRampToValueAtTime(v) { this.value = v; } exponentialRampToValueAtTime(v) { this.value = v; } cancelScheduledValues() {} }
class Node { connect() {} }
class Gain extends Node { constructor() { super(); this.gain = new Param(1); } }
class Src extends Node {
  constructor() { super(); this.playbackRate = new Param(1); }
  start(t, off) { this.started = { t, off }; log.push(["start", this.buffer.id, off, this.loopStart, this.loopEnd]); }
  stop(t) { this.stopped = t; log.push(["stop", this.buffer && this.buffer.id]); }
}
class Osc extends Node { constructor() { super(); this.frequency = new Param(0); } start() { log.push(["chip"]); } stop() {} }
class Ctx {
  constructor() { this.state = "running"; this.currentTime = 1; this.sampleRate = 48000; this.destination = new Node(); }
  createGain() { return new Gain(); }
  createBufferSource() { return new Src(); }
  createOscillator() { return new Osc(); }
  createBiquadFilter() { const f = new Node(); f.frequency = new Param(0); return f; }
  createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  decodeAudioData(bytes) { decodes++; const id = Buffer.from(bytes).toString(); decodeIds.push(id);
    return badDecode.has(id) ? Promise.reject(Object.assign(new Error("Decoding failed"), { name: "EncodingError" })) : Promise.resolve({ id, duration: 200 }); }
  createMediaElementSource(el) { el.routed = true; return new Node(); }
}
const elems = [];
let playRule = () => Promise.resolve();
class FakeAudio {
  constructor() { this.paused = true; this.currentTime = 0; this.on = {}; elems.push(this); }
  setAttribute() {} removeAttribute(k) { if (k === "src") this.src = ""; }
  addEventListener(k, f) { this.on[k] = f; }
  play() { return playRule(this).then(() => { this.paused = false; }); }
  pause() { this.paused = true; }
}
const badDecode = new Set(), decodeIds = [];
let decodes = 0, fetches = [], failing = new Set(), slow = {};
const fakeFetch = (url) => {
  fetches.push(url);
  const id = url.replace(/^music\//, "").replace(/\.mp3$/, "");
  assert(fs.existsSync(path.join(ROOT, "music", id + ".mp3")), "missing file " + url);
  const body = { ok: !failing.has(id), status: failing.has(id) ? 404 : 200, arrayBuffer: async () => { const b = Buffer.from(id); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } };
  return new Promise((r) => setTimeout(() => r(body), slow[id] || 0));
};
const intervals = [];
const ctx = {
  console, Math, Date, JSON, Promise, Map, Error, Float32Array, Buffer,
  setTimeout, setInterval: (f) => { intervals.push(f); return intervals.length; }, clearInterval: () => {},
  fetch: fakeFetch, location: { protocol: "https:" }, Audio: FakeAudio,
  document: { addEventListener() {}, hidden: false },
};
const winListeners = {};
ctx.window = { AudioContext: Ctx, addEventListener(k, f) { winListeners[k] = f; } };
ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext("globalThis.MR = { BUILD: {flavor:'test'} };", ctx);
vm.runInContext(`(function(){ const MR = globalThis.MR;\n${fs.readFileSync(path.join(ROOT, "src/02_audio.js"), "utf8")}\n})();`, ctx);
const A = ctx.MR.Audio;
const tick = () => new Promise((r) => setTimeout(r, 5));
const lastStart = () => log.filter((e) => e[0] === "start").pop();

(async () => {
  // every map gets a theme that exists as a file
  const MR = require("./load.js")();
  const want = { johnston: "johnston", lab: "johnston", trail1: "johnston", hollow: "johnston", boston: "boston", b_arena: "boston",
    qingyuan: "qingyuan", tea_terraces: "qingyuan", q_arena: "qingyuan", swamp: "cypress", s_warehouse: "cypress", boardwalk_trail: "cypress",
    cape: "cape", c_hall: "cape", alpine: "otztal", alpine_pass: "otztal", a_temple: "otztal", moon: "moon", m_core: "moon",
    chernobyl: "chornobyl", ch_arena: "chornobyl", pripyat: "pripyat", pr_school: "pripyat", oregon: "blue_mountains", or_arena: "blue_mountains",
    malheur: "malheur", or_lookout: "malheur",
    egypt: "egypt", eg_wadi: "egypt", eg_arena: "egypt", eg_burial: "egypt", alba: "alba", al_woods: "alba", al_arena: "alba",
    paris: "paris", pa_quarry: "paris", pa_arena: "paris", tokyo: "tokyo", tk_glow: "tokyo", tk_arena: "tokyo",
    transylvania: "transylvania", tr_forest: "transylvania", tr_arena: "transylvania", tr_castle: "transylvania" };
  for (const [id, t] of Object.entries(want)) assert.strictEqual(A.areaOf(id), t, id);
  for (const id of Object.keys(MR.MAPS)) assert(fs.existsSync(path.join(ROOT, "music", A.areaOf(id) + ".mp3")), id);

  // area music, loop points from the sample counts, no restart for the same area
  A.setArea("swamp"); A.play("town"); await tick();
  let s = lastStart(); assert.strictEqual(s[1], "cypress"); assert.strictEqual(s[2], 0.5); assert.strictEqual(s[3], 0.5);
  assert(Math.abs(s[4] - (0.5 + 3256615 / 44100)) < 1e-9, "loop end");
  const n = log.length; A.setArea("s_station"); A.play("station"); await tick(); assert.strictEqual(log.length, n, "same theme indoors keeps playing");

  // battles
  for (const [name, id] of [["battle", "battle_wild"], ["trainer", "battle_trainer"], ["gym", "battle_gym"], ["final", "battle_final"], ["title", "johnston"]]) {
    A.play(name); await tick(); assert.strictEqual(lastStart()[1], id, name);
  }
  // cache keeps at most 3 decoded tracks; a cached one plays without decoding again
  const before = decodes; A.play("gym"); await tick(); A.play("final"); await tick(); assert.strictEqual(decodes, before, "cached");
  A.play("battle"); await tick(); assert.strictEqual(decodes, before + 1, "evicted track decodes again");

  // expansion towns: each town's own leader theme, one shared wild battle, the usual trainer theme
  for (const town of ["egypt", "alba", "paris", "tokyo", "transylvania"]) {
    A.setArea(town); A.play("town"); await tick(); assert.strictEqual(lastStart()[1], town, town + " town");
    for (const [name, id] of [["battle", "battle_wild_exp"], ["trainer", "battle_trainer"], ["gym", "battle_gym_" + town], ["final", "battle_final"]]) {
      A.play(name); await tick(); assert.strictEqual(lastStart()[1], id, town + " " + name);
    }
  }
  A.setArea("swamp"); A.play("gym"); await tick(); assert.strictEqual(lastStart()[1], "battle_gym", "old towns keep the old gym theme");

  // switching while a file is still loading plays only the newest request
  slow.moon = 40; A.setArea("moon"); A.play("town"); A.setArea("cape"); A.play("town"); await new Promise((r) => setTimeout(r, 80));
  assert.strictEqual(lastStart()[1], "cape"); assert(!log.some((e) => e[0] === "start" && e[1] === "moon"), "stale track never starts");

  // the victory fanfare plays once from the top, then loops after it
  A.play("victory"); await tick(); s = lastStart(); assert.strictEqual(s[1], "victory"); assert.strictEqual(s[2], 0);
  assert(Math.abs(s[3] - 168000 / 44100) < 1e-9 && Math.abs(s[4] - 840000 / 44100) < 1e-9, "victory loop points");

  // a file that won't load plays through the backup <audio> player, and Options says why
  const oscBefore = log.filter((e) => e[0] === "chip").length;
  failing.add("pripyat"); A.setArea("pripyat"); A.play("route"); await tick();
  let el = elems[elems.length - 1];
  assert.strictEqual(el.src, "music/pripyat.mp3"); assert(el.routed, "backup goes through the music volume");
  assert.strictEqual(A.status.mode, "backup"); assert(/load failed/.test(A.status.why), A.status.why);
  assert(/pripyat \(backup player\)/.test(A.statusText()), A.statusText());
  el.on.loadedmetadata(); assert.strictEqual(el.currentTime, 0.5, "backup starts past the lead-in");
  // looping: near the loop end it jumps back exactly one loop length
  const endP = 0.5 + 3528000 / 44100; el.currentTime = endP - 0.01; intervals[intervals.length - 1]();
  assert(Math.abs(el.currentTime - (0.5 - 0.01)) < 1e-9, "backup loops");
  // a file that won't decode does the same, and the next time skips straight to the backup
  badDecode.add("malheur"); A.setArea("malheur"); A.play("town"); await tick();
  assert.strictEqual(A.status.mode, "backup"); assert(/decode failed: EncodingError/.test(A.status.why), A.status.why);
  A.play("battle"); await tick(); A.play("town"); await tick(); assert.strictEqual(decodeIds.filter((d) => d === "malheur").length, 1, "no second decode of a bad file");
  assert.strictEqual(elems[elems.length - 1].src, "music/malheur.mp3");
  // backup blocked until a touch: Options says so, and the first tap starts it
  badDecode.add("qingyuan"); playRule = () => Promise.reject(Object.assign(new Error("no gesture"), { name: "NotAllowedError" }));
  A.setArea("qingyuan"); A.play("town"); await tick(); assert.strictEqual(A.status.mode, "tap"); assert(/tap the screen/.test(A.statusText()));
  playRule = () => Promise.resolve(); winListeners.pointerdown(); await tick(); assert.strictEqual(A.status.mode, "backup");
  // if the backup fails too, there is no music (no chiptune) and Options says why
  badDecode.add("otztal"); A.setArea("alpine"); A.play("town"); await tick(); el = elems[elems.length - 1]; el.on.error();
  assert.strictEqual(A.status.mode, "none"); assert(/could not play/.test(A.statusText()));
  assert.strictEqual(log.filter((e) => e[0] === "chip").length, oscBefore, "no chiptune music");
  // switching away stops the backup player
  A.play("victory"); await tick(); assert(el.paused, "old backup paused"); assert.strictEqual(A.status.mode, "soundtrack");
  assert(!/TRACKS|playChip/.test(fs.readFileSync(path.join(ROOT, "src/02_audio.js"), "utf8")), "chiptune music removed");

  // volume steps and sound off
  A.play("battle"); await tick(); A.setOn(false); assert.strictEqual(A.music, null); A.setOn(true); await tick(); assert.strictEqual(lastStart()[1], "battle_wild");
  A.stop(); assert.strictEqual(A.track, null);
  console.log(`music: ${Object.keys(want).length} map checks, ${fetches.length} fetches, ${decodes} decodes`);
  console.log("ALL MUSIC TESTS PASSED");
})().catch((e) => { console.error(e); process.exit(1); });
