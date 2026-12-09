const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  for (const [name, vp] of [["portrait", { width: 390, height: 844 }], ["landscape", { width: 844, height: 390 }]]) {
    const pg = await b.newPage({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto("file:///home/claude/mushrush/dist/app/index.html"); await pg.waitForTimeout(1500);
    // tap START, then tap the menu's NEW GAME
    await pg.tap("#ss [data-b=start]"); await pg.waitForTimeout(400); await pg.tap("#ab [data-b=a]"); await pg.waitForTimeout(1200);
    await pg.screenshot({ path: `/tmp/phone_${name}.png` }); console.log(name, errs.length ? errs : "ok");
  }
  await b.close();
})();
