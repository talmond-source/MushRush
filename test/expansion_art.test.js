// Expansion species art (held for the expansion): every listed species has a painter, every stage paints, and no back view is cut off.
const load = require("./load.js"), assert = require("assert");
const MR = load((f) => /^(00|05|1\d|2\d|30|31)[a-z]?_/.test(f));
assert(Array.isArray(MR.EXPANSION_ART) && MR.EXPANSION_ART.length > 60, "expansion species list");
const ids = new Set(); let n = 0;
for (const sp of MR.EXPANSION_ART) {
  assert(!ids.has(sp.id), `duplicate id ${sp.id}`); ids.add(sp.id);
  assert(!MR.SP[sp.id], `${sp.id} clashes with a species already in the game`);
  assert(typeof MR.ArtMush.D[sp.id] === "function", `${sp.id}: no painter`);
  sp.stages.forEach((name, st) => {
    const f = MR.ArtMush.paint({}, sp.id, st), b = MR.ArtMush.back(f), fb = f.bounds(), bb = b.bounds();
    assert(fb.x1 > fb.x0 && fb.y1 > fb.y0, `${sp.id} stage ${st}: painted nothing`);
    if (fb.y1 < f.h - 1) assert(bb.y1 < b.h - 1, `${sp.id} stage ${st}: back view cut off at the bottom`);
    n++;
  });
}
console.log(`expansion art: ${MR.EXPANSION_ART.length} species, ${n} sprites, all painted`);
