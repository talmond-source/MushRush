// node test/expansion.test.js : every piece the expansion towns use has its art (18c_data_expansion.js, 19c_data_expansion_puzzles.js).
// Props and object sprites need an MR.PROPS entry (or they draw as a placeholder box) and a file in art/props; people need a
// walking sheet in art/chars; every map has a painted ground or room shell and a painted battle backdrop.
const MR = require("./load")(), fs = require("fs"), path = require("path");
const art = (rel) => fs.existsSync(path.join(__dirname, "..", "art", rel));
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } };
ok(MR.EXPANSION_MAPS.length >= 30, `expansion maps listed (${MR.EXPANSION_MAPS.length})`);
for (const id of MR.EXPANSION_MAPS.concat("lab")) {
  const m = MR.MAPS[id];
  for (const p of m.props || []) { ok(MR.PROPS[p.k], `${id}: prop ${p.k} has no footprint`); ok(art(`props/${p.k}.png`), `${id}: art for prop ${p.k}`); }
  for (const o of m.objects || []) if (o.sprite && !(id === "lab" && !/^lab_gate/.test(o.id))) { ok(MR.PROPS[o.sprite], `${id}: object ${o.id} sprite ${o.sprite} has no footprint`); ok(art(`props/${o.sprite}.png`), `${id}: art for ${o.sprite}`); }
  for (const n of m.npcs || []) ok(art(`chars/${n.sprite}.png`), `${id}: walking sheet for ${n.sprite}`);
  if (m.tuft) ok(art(`props/${m.tuft}.png`), `${id}: tuft art`);
  if (id === "lab") continue;
  ok(m.bg && art(m.bg + ".webp"), `${id}: painted background ${m.bg}`);
  ok(art(MR.battleBgFor(id) + ".webp"), `${id}: battle backdrop ${MR.battleBgFor(id)}`);
}
for (const s of ["eg_samira", "al_rosa", "pa_bastien", "tk_haruka", "tr_mirela"]) { ok(art(`trainers/${s}.png`), `portrait for ${s}`); ok(art(`faces/${s}.png`), `face for ${s}`); }
// every expansion badge has a name, a leader on the license, a pin on the globe and its 32 x 32 art
for (const b of MR.EXPANSION_BADGES) { ok(MR.BADGES[b], `${b} has a name`); ok(art(`ui/badges/${b}.png`), `${b} has art`); ok(MR.GLOBE_PINS.some((p) => p.badge === b), `${b} is a globe pin's badge`);
  ok(Object.values(MR.MAPS).some((m) => (m.npcs || []).some((n) => n.trainer && n.trainer.leader === b)), `${b} is given by a leader`); }
// the royal tomb's clues sit on the thing they describe (so A works from any side) and each one glints until found
for (const [n, map, prop] of [[1, "eg_corridor", "spore_cloud"], [2, "eg_ante", "moldy_bread"], [3, "eg_burial", "bat_ledge"]]) {
  const m = MR.MAPS[map], p = m.props.find((q) => q.k === prop), w = MR.PROPS[prop].w || 1, cl = m.objects.filter((o) => o.script === "eg_clue" && o.arg === n);
  for (let x = p.x; x < p.x + w; x++) ok(cl.some((o) => o.x === x && o.y === p.y), `clue ${n}: A on ${prop} tile ${x},${p.y} finds it`);
  ok(cl.filter((o) => o.glint === "eg_clue" + n).length === 1, `clue ${n} has one glint`);
}
console.log(fails ? `${fails} FAILED` : "expansion: ALL PASSED"); process.exit(fails ? 1 : 0);
