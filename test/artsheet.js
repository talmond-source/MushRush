// Renders a contact sheet of placeholder art in headless Chrome. usage: node test/artsheet.js out.png [what]
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
(async () => {
  const out = process.argv[2] || "/tmp/sheet.png", what = process.argv[3] || "species";
  const files = fs.readdirSync("src").filter((f) => /^(00|10|11|12|13|14|30|31|32)_/.test(f)).sort();
  const code = files.map((f) => `(function(){const MR=globalThis.MR;\n${fs.readFileSync("src/" + f, "utf8")}\n})();`).join("\n");
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const pg = await b.newPage(); pg.on("pageerror", (e) => console.log("ERR", e.message)); pg.on("console", (m) => console.log("log", m.text()));
  await pg.setContent(`<body style="margin:0;background:#cfe3c4"><script>globalThis.MR={BUILD:{}};${code}</script><canvas id=c></canvas></body>`);
  await pg.evaluate((what) => {
    const c = document.getElementById("c"), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    if (what === "species") {
      const items = []; MR.SPECIES.forEach((s) => s.stages.forEach((st, i) => items.push([s, st, i])));
      const cols = 8; c.width = cols * 200; c.height = Math.ceil(items.length / cols) * 118;
      x.fillStyle = "#e8f0e0"; x.fillRect(0, 0, c.width, c.height);
      items.forEach(([s, st, i], k) => { const p = MR.ArtMush.paint(st.art), bx = (k % cols) * 200, by = Math.floor(k / cols) * 118;
        x.drawImage(p.canvas(1), bx, by); x.drawImage(MR.ArtMush.back(p).canvas(1), bx + 100, by);
        x.fillStyle = "#000"; x.font = "10px sans-serif"; x.fillText(st.name, bx + 2, by + 110); });
    } else if (what === "world") { MR.ArtWorld.contact(c); }
  }, what);
  const buf = Buffer.from((await pg.evaluate(() => document.getElementById("c").toDataURL())).split(",")[1], "base64");
  fs.writeFileSync(out, buf); await b.close(); console.log("wrote", out);
})();
