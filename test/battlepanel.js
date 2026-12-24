// node test/battlepanel.js : the portrait touch battle panel (src/55b_touch_battle.js) on an upright phone.
// Plays a wild battle and the finale-style double battle with taps only, and checks that:
//  - the handheld gives way to the panel in battle, and comes back for the bag and team screens and after the battle
//  - FIGHT / BAG / TEAM / RUN, the four moves (with BACK), the double battle's "which one?" list and the text all answer taps
//  - turned sideways, battles keep the sideways handheld (no panel)
// Needs a build first: python3 tools/build.py dev. Screenshots in /tmp/bpanel.
const { chromium } = require("playwright"); const fs = require("fs");
const OUT = "/tmp/bpanel"; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL: " + msg); } else console.log("  ok  " + msg); };
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  const page = async (vp) => {
    const pg = await b.newPage({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); pg.errs = errs;
    await pg.goto("file://" + process.cwd() + "/dist/dev/index.html"); await pg.waitForTimeout(2000);
    await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "node_intro", "met_lan_ying"].forEach((f) => MR.setFlag(f));
      MR.G.party = [MR.makeMon("chicken_woods", 40), MR.makeMon("king_bolete", 38), MR.makeMon("fly_agaric", 36)]; MR.G.party.forEach((m) => MR.caught(m.sp));
      MR.addItem("rain_drop", 3); MR.save(); });
    if (process.env.LOOK) await pg.evaluate(([look, skin]) => { MR.G.look = look; MR.G.skin = +skin; MR.save(); }, process.env.LOOK.split(":"));   // e.g. LOOK=f:4
    await pg.reload(); await pg.waitForTimeout(2200);
    for (let i = 0; i < 60 && !(await pg.evaluate(() => MR.game.scene.isActive("World") && MR.world && !MR.world.busy)); i++) { await pg.keyboard.press(i ? "KeyZ" : "Enter"); await pg.waitForTimeout(250); }
    await pg.evaluate(() => { MR.DEBUG_NOENC = true; });
    return pg;
  };
  const settle = () => new Promise((r) => setTimeout(r, 350));
  const vis = (pg, sel) => pg.locator(sel).first().isVisible().catch(() => false);
  const until = async (pg, fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await pg.waitForTimeout(120); } return false; };
  // tap the panel (not a button) to move the text along, until cond() holds
  const tapOn = async (pg, cond, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await cond()) return true;
    if (await vis(pg, "#battlePanel .bpText")) await pg.tap("#battlePanel .bpText", { timeout: 1500 }).catch(() => {}); await pg.waitForTimeout(160); } return false; };
  const atCmd = (pg) => () => vis(pg, "#battlePanel .bpCmd");
  const inBattle = (pg) => pg.evaluate(() => MR.game.scene.isActive("Battle") || MR.game.scene.isActive("Battle2"));

  // ---------- upright iPhone: a wild battle ----------
  const [UW, UH] = (process.env.UPRIGHT || "390x844").split("x").map(Number), pg = await page({ width: UW, height: UH });
  ok(await vis(pg, "#padArt") && !(await vis(pg, "#battlePanel")), "overworld shows the handheld, no panel");
  const foe = await pg.evaluate(() => { const s = MR.SPECIES.find((s) => s.catchRate >= 30 && s.id !== "chicken_woods"); MR.world.wildBattle(MR.makeMon(s.id, 8)); return s.id; });
  ok(await until(pg, () => inBattle(pg)), "wild battle started (" + foe + ")");
  ok(await until(pg, () => vis(pg, "#battlePanel")) && !(await vis(pg, "#padArt")), "in battle the panel replaces the handheld");
  ok(await tapOn(pg, atCmd(pg)), "taps move the opening text along to FIGHT / BAG / TEAM / RUN");
  const labels = await pg.locator("#battlePanel .bpCmd .cmd .lb").allInnerTexts();
  ok(labels.join(",") === "FIGHT,BAG,TEAM,RUN", "four big buttons: " + labels.join(", "));
  ok((await pg.locator("#battlePanel .bpPrompt").innerText()).startsWith("What will"), "prompt: What will ... do?");
  ok(await pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"); return !s.children.list.some((o) => o.type === "Container" && o.depth === 600 && o.visible); }), "the small menu on the game is hidden while the panel shows it");
  await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + "/1-main-panel.png" });

  await settle(); await pg.tap("#battlePanel .cmd.fight"); ok(await until(pg, () => vis(pg, "#battlePanel .bpMoves")), "FIGHT opens the four moves");
  const moves = await pg.locator("#battlePanel .move:not(.empty) .nm").allInnerTexts();
  const want = await pg.evaluate(() => MR.G.party[0].moves.map((s) => MR.MOVES[s.id].name));
  ok(moves.join("|") === want.join("|"), "move buttons match the mushroom's moves: " + moves.join(", "));
  ok((await pg.locator("#battlePanel .move .pp").count()) === want.length, "each move shows its PP");
  await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + "/2-move-menu.png" });
  await settle(); await pg.tap("#battlePanel .back"); ok(await until(pg, atCmd(pg)), "BACK returns to FIGHT / BAG / TEAM / RUN");

  await settle(); await pg.tap("#battlePanel .cmd.bag");
  ok(await until(pg, () => vis(pg, "#padArt")) && !(await vis(pg, "#battlePanel")), "BAG opens the bag screen, with the handheld back for it");
  await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + "/3-bag.png" });
  await pg.tap("#touchpad [data-b=b] >> visible=true"); ok(await until(pg, atCmd(pg)), "B closes the bag, panel back");

  await settle(); await pg.tap("#battlePanel .cmd.team");
  ok(await until(pg, () => vis(pg, "#padArt")), "TEAM opens the team screen, with the handheld back for it");
  await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + "/4-team.png" });
  await pg.tap("#touchpad [data-b=b] >> visible=true"); ok(await until(pg, atCmd(pg)), "B closes the team screen, panel back");

  // a real turn: tap a damaging move, then read the text big on the panel
  const mi = await pg.evaluate(() => Math.max(0, MR.G.party[0].moves.findIndex((s) => MR.MOVES[s.id].cat !== "X" && s.pp > 0)));
  await settle(); await pg.tap("#battlePanel .cmd.fight"); await until(pg, () => vis(pg, "#battlePanel .bpMoves"));
  await settle(); await pg.tap(`#battlePanel .move[data-i="${mi}"]`);
  ok(await until(pg, () => vis(pg, "#battlePanel .bpText"), 5000), "after a move the panel shows the battle text");
  await until(pg, async () => (await pg.locator("#battlePanel .bpText .t").innerText()).length > 12, 4000); await pg.waitForTimeout(200);
  await pg.screenshot({ path: OUT + "/5-battle-text.png" });
  const used = await pg.evaluate(() => (MR.textLog || []).slice(-8).join(" | ")); ok(/used/.test(used), "the move was used: " + used.slice(0, 90));
  // RUN (taps only) until the battle is over
  let t = 0; while ((await inBattle(pg)) && t++ < 30) { if (await atCmd(pg)()) { await settle(); await pg.tap("#battlePanel .cmd.run"); } else await tapOn(pg, async () => (await atCmd(pg)()) || !(await inBattle(pg)), 8000); }
  ok(!(await inBattle(pg)), "RUN ends the wild battle");
  ok(await until(pg, () => vis(pg, "#padArt")) && !(await vis(pg, "#battlePanel")), "after the battle the handheld is back");

  // ---------- the double battle (the finale's kind): FIGHT, a move, then "which one?" as a list ----------
  await pg.evaluate(() => { const sp = MR.SPECIES.filter((s) => s.catchRate >= 30).slice(0, 4).map((s) => s.id);
    MR.world.battle({ kind: "trainer", double: true, foeTeam: [MR.makeMon(sp[0], 20)], foeTeam2: [MR.makeMon(sp[1], 20)], noBlackout: true,
      trainer: { name: "Almond", cls: "Prof.", sprite: "prof", money: 0, after: [] }, trainer2: { name: "Fern", sprite: "rival" } }); });
  ok(await until(pg, () => pg.evaluate(() => MR.game.scene.isActive("Battle2")), 20000), "double battle started");
  ok(await tapOn(pg, atCmd(pg), 40000), "double battle reaches FIGHT / BAG / TEAM / RUN on the panel");
  const fightPic = () => pg.locator("#battlePanel .cmd.fight img").getAttribute("src").catch(() => "");
  const pic1 = await fightPic();
  await settle(); await pg.tap("#battlePanel .cmd.fight"); await until(pg, () => vis(pg, "#battlePanel .bpMoves"));
  const di = await pg.evaluate(() => { const m = MR.game.scene.getScene("Battle2").slotMon("p"); return Math.max(0, m.moves.findIndex((s) => MR.MOVES[s.id].cat !== "X" && s.pp > 0)); });
  await settle(); await pg.tap(`#battlePanel .move[data-i="${di}"]`);
  ok(await until(pg, () => vis(pg, "#battlePanel .bpList"), 4000), "the double battle asks which foe on the panel");
  ok((await pg.locator("#battlePanel .bpList .item").count()) === 2, "two foes to pick from");
  await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + "/6-double-target.png" });
  await settle(); await pg.tap("#battlePanel .bpList .item >> nth=0");
  ok(await until(pg, async () => (await atCmd(pg)()) && (await pg.locator("#battlePanel .bpCmd .cmd .lb").allInnerTexts()).includes("BACK"), 5000), "second mushroom's turn shows BACK in place of RUN");
  const pic2 = await fightPic(); ok(pic1 && pic2 && pic1 !== pic2, "FIGHT shows whichever mushroom is choosing (first, then second)");
  await settle(); await pg.tap("#battlePanel .cmd.run"); ok(await until(pg, async () => (await pg.locator("#battlePanel .bpCmd .cmd .lb").allInnerTexts().catch(() => [])).includes("RUN"), 4000), "BACK goes back to the first mushroom");
  // YES / NO (as when a mushroom wants to learn a fifth move) shows as two big buttons, and a tap answers it
  await pg.evaluate(() => { window.__yn = null; MR.UI.yesNo(MR.game.scene.getScene("Battle2"), { depth: 700, panel: { kind: "list", prompt: "Forget an older move to make room for Spore Cloud?" } }).then((r) => (window.__yn = r)); });
  ok(await until(pg, () => vis(pg, "#battlePanel .bpList.pair"), 3000), "YES / NO show side by side");
  await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + "/7-yes-no.png" });
  await settle(); await pg.tap("#battlePanel .bpList .item >> nth=0"); ok(await until(pg, () => pg.evaluate(() => window.__yn === true), 3000), "tapping YES answers yes");
  ok(await until(pg, atCmd(pg), 3000), "back to the battle menu after YES / NO");
  ok(!pg.errs.length, "no page errors (upright)" + (pg.errs.length ? ": " + pg.errs.join(" / ") : ""));

  // ---------- sideways: battles keep the sideways handheld ----------
  const ls = await page({ width: 844, height: 390 });
  await ls.evaluate(() => { const s = MR.SPECIES.find((s) => s.catchRate >= 30); MR.world.wildBattle(MR.makeMon(s.id, 8)); });
  await until(ls, () => inBattle(ls)); await ls.waitForTimeout(2500);
  ok(!(await vis(ls, "#battlePanel")) && (await vis(ls, "#padMicro .ab")), "sideways battle: no panel, sideways handheld buttons");
  ok(!ls.errs.length, "no page errors (sideways)" + (ls.errs.length ? ": " + ls.errs.join(" / ") : ""));
  await b.close();
  console.log(fails ? fails + " FAILURES" : "ALL BATTLE PANEL TESTS PASSED"); process.exit(fails ? 1 : 0);
})();
