// Touch controls on phone viewports: upright (painted handheld) and sideways (floating buttons). Screenshots in /tmp.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  for (const [name, vp] of [["se", { width: 375, height: 667 }], ["portrait", { width: 390, height: 844 }], ["promax", { width: 430, height: 932 }], ["landscape", { width: 844, height: 390 }]]) {
    const pg = await b.newPage({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto("file:///home/claude/mushrush/dist/app/index.html"); await pg.waitForTimeout(2500);
    const tap = async (k) => { await pg.tap(`#touchpad [data-b=${k}] >> visible=true`); await pg.waitForTimeout(400); };
    await tap("start"); await tap("a"); await pg.waitForTimeout(1200);
    for (let i = 0; i < 6; i++) await tap("a");
    // hold the d-pad's down arm for a moment, to show the pressed state
    const dz = await pg.locator(".dz >> visible=true").boundingBox();
    await pg.screenshot({ path: `/tmp/phone_${name}.png` });
    console.log(name, vp.width + "x" + vp.height, "dpad", dz && [Math.round(dz.width), Math.round(dz.height)].join("x"), errs.length ? errs : "ok");
  }
  await b.close();
})();
