// Drives the game in headless Chrome. usage: node test/play.js <flavor> <script> ; screenshots to /tmp/shots
const { chromium } = require("playwright"); const fs = require("fs");
const flavor = process.argv[2] || "dev";
(async () => {
  fs.rmSync("/tmp/shots", { recursive: true, force: true }); fs.mkdirSync("/tmp/shots", { recursive: true });
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  const [VW, VH] = (process.env.VIEWPORT || "960x540").split("x").map(Number);
  const pg = await b.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: !!process.env.DPR });
  const errors = []; pg.on("pageerror", (e) => errors.push(e.message + "\n" + (e.stack || "").split("\n").slice(0, 3).join("\n"))); pg.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await pg.goto("file://" + process.cwd() + `/dist/${flavor}/index.html`);
  let n = 0; const shot = async (name) => { await pg.screenshot({ path: `/tmp/shots/${String(++n).padStart(2, "0")}_${name}.png` }); };
  const key = async (k, hold = 60) => { await pg.keyboard.down(k); await pg.waitForTimeout(hold); await pg.keyboard.up(k); await pg.waitForTimeout(40); };
  const press = async (k, times = 1, gap = 110) => { for (let i = 0; i < times; i++) { await key(k); await pg.waitForTimeout(gap); } };
  const G = () => pg.evaluate(() => MR.G && { map: MR.G.map, x: MR.G.x, y: MR.G.y, party: MR.G.party.map((m) => `${m.sp}@${m.lvl} ${m.hp}/${m.stats.hp}`), flags: MR.G.flags, busy: MR.world && MR.world.busy, scenes: MR.game.scene.getScenes(true).map((s) => s.scene.key) });
  const ctx = { pg, shot, key, press, G, errors, wait: (ms) => pg.waitForTimeout(ms) };
  const script = require("./scripts/" + (process.argv[3] || "smoke") + ".js");
  try { await script(ctx); } catch (e) { console.log("SCRIPT ERROR", e.message); await shot("error"); }
  console.log("state:", JSON.stringify(await G()));
  console.log(errors.length ? "PAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "no page errors");
  await b.close();
})();
