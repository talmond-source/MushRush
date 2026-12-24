// Battle sprites: no mushroom is cut off. Your mushroom's back view stands above the text box, so its base must be on the canvas.
const load = require("./load.js"), assert = require("assert");
const MR = load((f) => /^(00|05|1\d|2\d|30|31)[a-z]?_/.test(f));
let n = 0;
for (const [id, sp] of Object.entries(MR.SP)) sp.stages.forEach((s, st) => {
  const f = MR.ArtMush.paint(s.art, id, st), b = MR.ArtMush.back(f), fb = f.bounds(), bb = b.bounds();
  // a few fronts are drawn on a soil block or slab that runs to the canvas edge on purpose; every other base must be whole
  if (fb.y1 < f.h - 1) assert(bb.y1 < b.h - 1, `${id} stage ${st}: back view cut off at the bottom`);
  // the whole front survives the scale: same number of filled rows, give or take rounding
  assert(Math.abs((bb.y1 - bb.y0) - Math.round((fb.y1 - fb.y0) * 1.2)) <= 2, `${id} stage ${st}: back view lost rows (${bb.y1 - bb.y0} vs front ${fb.y1 - fb.y0})`);
  n++;
});
assert(MR.ArtMush.backGround > 0 && MR.ArtMush.backGround < 20, "ground line of the back view");
console.log(`battle sprites: ${n} back views, none cut off`);
