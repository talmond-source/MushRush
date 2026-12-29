// Renders the expansion species (MR.EXPANSION_ART) with their procedural painters, no browser, to /tmp/exp.raw + /tmp/exp.json.
// usage: node tools/expansion_sheet.js [id,id...]   then: python3 tools/expansion_sheet.py OUTDIR
const fs = require("fs"), vm = require("vm");
const ctx = { Math, console }; vm.createContext(ctx); vm.runInContext("globalThis.MR = { clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };", ctx);
for (const f of ["src/30_pixel.js", "src/31_art_mushrooms.js", "src/31b_art_postgame.js", "src/31c_art_expansion.js"])
  vm.runInContext(`(function(){ const MR = globalThis.MR;\n${fs.readFileSync(f, "utf8")}\n})();`, ctx, { filename: f });
const MR = vm.runInContext("MR", ctx), only = process.argv[2] ? process.argv[2].split(",") : null, bufs = [], meta = [];
for (const sp of MR.EXPANSION_ART) sp.stages.forEach((name, st) => {
  if (only && !only.includes(sp.id)) return;
  if (!MR.ArtMush.D[sp.id]) { console.error("no painter:", sp.id); return; }
  const f = MR.ArtMush.paint({}, sp.id, st), b = MR.ArtMush.back(f);
  bufs.push(Buffer.from(f.d), Buffer.from(b.d)); meta.push({ id: sp.id, st, name, species: sp.name, sci: sp.sci, town: sp.town, group: sp.group || sp.town, bw: b.w });
});
fs.writeFileSync("/tmp/exp.raw", Buffer.concat(bufs)); fs.writeFileSync("/tmp/exp.json", JSON.stringify(meta)); console.log(meta.length, "sprites");
