// Renders every species stage with the procedural painter (no browser) to /tmp/mush.raw + /tmp/mush.json; tools/mushsheet.py makes the PNG.
const fs = require("fs"), vm = require("vm");
const MR = { clamp: (v, a, b) => Math.max(a, Math.min(b, v)) }; const ctx = { MR, Math, console }; vm.createContext(ctx);
for (const f of ["src/30_pixel.js", "src/12_data_species.js", "src/31_art_mushrooms.js"]) vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
const only = process.argv[2] ? process.argv[2].split(",") : null, items = [];
for (const [id, sp] of Object.entries(MR.SP)) sp.stages.forEach((s, i) => { if (!only || only.includes(id) || only.includes(id + ":" + i)) items.push([id, i, s.name]); });
const bufs = [], meta = [];
for (const [id, i, name] of items) { const p = MR.ArtMush.paint(null, id, i); bufs.push(Buffer.from(p.d)); meta.push(name || id + i); if (process.argv[3] === "back") { bufs.push(Buffer.from(MR.ArtMush.back(p).d)); meta.push("back"); } }
fs.writeFileSync("/tmp/mush.raw", Buffer.concat(bufs)); fs.writeFileSync("/tmp/mush.json", JSON.stringify(meta));
