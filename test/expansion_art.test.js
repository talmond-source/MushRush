// Expansion species (held for the expansion): every one in MR.EXPANSION_ART is a real species with a painter, every stage
// paints, no back view is cut off, and every one can be met somewhere (a wild area or a trainer's team).
const load = require("./load.js"), assert = require("assert");
const MR = load((f) => /^(00|05|1\d|2\d|30|31)[a-z]?_/.test(f));
assert(Array.isArray(MR.EXPANSION_ART) && MR.EXPANSION_ART.length === 77, "77 expansion species");
const met = new Set();
for (const m of Object.values(MR.MAPS)) { if (m.enc) for (const z of Object.values(m.enc)) for (const e of [...z.day, ...(z.night || [])]) met.add(e.sp); for (const n of m.npcs || []) if (n.trainer) for (const [sp] of n.trainer.team) met.add(sp); }
const ids = new Set(); let n = 0;
for (const sp of MR.EXPANSION_ART) {
  assert(!ids.has(sp.id), `duplicate id ${sp.id}`); ids.add(sp.id);
  const S = MR.SP[sp.id]; assert(S, `${sp.id} is not a species`);
  assert.strictEqual(S.stages.length, sp.stages.length, `${sp.id}: stage count`);
  sp.stages.forEach((nm, st) => assert.strictEqual(S.stages[st].name, nm, `${sp.id} stage ${st} name`));
  assert(met.has(sp.id), `${sp.id} can't be found anywhere`);
  assert(S.dex && S.habitat && S.season && S.edible, `${sp.id}: Mushdex text`);
  assert(typeof MR.ArtMush.D[sp.id] === "function", `${sp.id}: no painter`);
  sp.stages.forEach((name, st) => {
    const f = MR.ArtMush.paint({}, sp.id, st), b = MR.ArtMush.back(f), fb = f.bounds(), bb = b.bounds();
    assert(fb.x1 > fb.x0 && fb.y1 > fb.y0, `${sp.id} stage ${st}: painted nothing`);
    if (fb.y1 < f.h - 1) assert(bb.y1 < b.h - 1, `${sp.id} stage ${st}: back view cut off at the bottom`);
    n++;
  });
  // wild and trainer mushrooms (Lv 60+) know the species' own new move
  const own = S.learn.filter(([l]) => l === 44).map(([, id]) => id)[0], m = MR.makeMon(sp.id, 62);
  assert(m.moves.some((mv) => mv.id === own), `${sp.id}: a Lv 62 one doesn't know ${own}`);
}
// the new towns use only their own species now: none of the old ones as stand-ins
const exp = ["egypt", "eg_wadi", "alba", "al_woods", "paris", "pa_quarry", "tokyo", "tk_glow", "transylvania", "tr_forest", "eg_arena", "al_arena", "pa_arena", "tk_arena", "tr_arena"];
for (const id of exp) { const m = MR.MAPS[id]; if (m.enc) for (const z of Object.values(m.enc)) for (const e of [...z.day, ...(z.night || [])]) assert(ids.has(e.sp), `${id}: stand-in ${e.sp}`);
  for (const nn of m.npcs || []) if (nn.trainer) for (const [sp] of nn.trainer.team) assert(ids.has(sp), `${id} ${nn.trainer.name}: stand-in ${sp}`); }
console.log(`expansion species: ${MR.EXPANSION_ART.length} species, ${n} sprites, all in the game`);
