// The fire story in Ötzi's village (MR.FungiFilm + MR.Cutscene.legend), run headless with a stand-in canvas:
// every scene draws at both screen heights without errors, and legend() lays its canvas over the game, steps through
// every line with the normal text box, and takes the canvas away again at the end.
const load = require("./load");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
// a 2D context that accepts every call (gradients included) and counts draws
let draws = 0;
function fakeCanvas(w, h) {
  const cv = { width: w, height: h, style: {}, remove() { cv.removed = true; } };
  const grad = { addColorStop() {} };
  cv.getContext = () => cv.ctx || (cv.ctx = new Proxy({ canvas: cv }, {
    get(t, k) { if (k in t) return t[k]; if (/^create/.test(k)) return () => grad; return (...a) => { if (k === "drawImage" || k === "fill" || k === "stroke") draws++; if (k === "drawImage" && a.some((v) => typeof v === "number" && !isFinite(v))) throw new Error("drawImage with " + a); }; },
    set(t, k, v) { t[k] = v; return true; },
  }));
  return cv;
}
// the page, as the cutscene sees it (looked up only when legend() runs)
let frames = 0;
const body = { kids: [], appendChild(c) { this.kids.push(c); c.remove = () => { body.kids = body.kids.filter((x) => x !== c); }; } };
const page = { window: { devicePixelRatio: 2 }, document: { body, fonts: { add() {} }, createElement: () => fakeCanvas(300, 150) },
  requestAnimationFrame: (f) => setTimeout(() => { frames++; f(); }, 4), cancelAnimationFrame: (id) => clearTimeout(id),
  FontFace: function () { this.load = async () => this; }, Promise, Error };
const MR = load((f) => /^(00_|56b_|56_)/.test(f), page);
ok(MR.FungiFilm && MR.FungiFilm.create, "FungiFilm loads inside the build wrapper");
ok(/^data:font\/woff2;base64,/.test(MR.FungiFilm.fontData), "label font is embedded");
for (const H of [270, 432]) {
  const film = MR.FungiFilm.create({ makeCanvas: fakeCanvas, H, pxW: 480 });
  film.warm(); film.resize(960);
  const out = fakeCanvas(film.width, film.height).getContext("2d");
  ok(film.width === 960 && film.height === Math.round(H * 2), `H ${H}: canvas size follows the screen`);
  for (let i = 0; i < film.panels; i++) {
    film.show(i, i * 20);
    for (const dt of [0, 0.3, 0.7, 1.5, 3, 6, 9, 14]) { try { film.draw(out, i * 20 + dt); } catch (e) { ok(false, `H ${H} scene ${i} at ${dt}s: ${e.message}`); break; } }
  }
  ok(draws > 5000, `H ${H}: scenes draw (${draws} draws)`); draws = 0;
}
// legend(): stand-ins for Phaser, the page and the text box
(async () => {
  const objs = [], added = [];
  const obj = () => { const o = { setDepth: () => o, setScrollFactor: () => o, setOrigin: () => o, add: (x) => o, destroy() { o.destroyed = true; } }; objs.push(o); return o; };
  const timers = [];
  MR.ui = { fadeRect: { alpha: 1, setAlpha(a) { this.alpha = a; } }, add: { container: obj, rectangle: obj },
    time: { delayedCall: (ms, fn) => { const t = { fn, remove() { t.gone = true; } }; timers.push(t); setTimeout(() => { if (!t.gone) fn(); }, 1); return t; } },
    box: { x: 4, y: 270 - 56, w: 472, h: 52, c: { visible: false } } };
  MR.game = { canvas: { getBoundingClientRect: () => ({ left: 10, top: 20, width: 960, height: 540 }) } };
  const sfx = []; MR.Audio = { sfx: (n) => sfx.push(n) };
  const said = []; MR.say = async (str, o) => { said.push([str, o]); MR.ui.box.c.visible = true; await new Promise((r) => setTimeout(r, 30)); MR.ui.box.c.visible = false; };
  const lines = ["a", "b", "c", "d", "e", "f", "g"];
  const run = MR.Cutscene.legend(lines);
  await new Promise((r) => setTimeout(r, 200));
  ok(body.kids.length === 1, "the film canvas is laid over the game while the story plays");
  const cv = body.kids[0];
  if (cv) { ok(cv.style.left === "10px" && cv.style.width === "960px", "it sits exactly over the game canvas"); ok(cv.width === 960, `it is capped at 960 pixels wide (${cv.width})`); ok(cv.style.pointerEvents === "none", "taps go through to the game"); }
  await run;
  ok(said.length === 7 && said.every(([, o]) => o.top && o.face === null), "every line goes through the normal text box, with no face window");
  ok(said.map((x) => x[0]).join("") === lines.join(""), "lines are shown in order, unchanged");
  ok(sfx.includes("crackle") && sfx.includes("superhit"), "the fire crackles and the asteroid lands with a crash");
  ok(frames > 10, `frames were drawn (${frames})`);
  ok(body.kids.length === 0, "the film canvas is removed at the end");
  const before = frames; await new Promise((r) => setTimeout(r, 50)); ok(frames === before, "drawing stops at the end");
  ok(objs.every((o) => o.destroyed || objs.indexOf(o) > 0), "the stage is cleaned up");
  console.log(fails ? `${fails} FIRE STORY TEST(S) FAILED` : "ALL FIRE STORY TESTS PASSED"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL", e.stack); process.exit(1); });
