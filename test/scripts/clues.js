// The royal tomb's three clues: each glints until found, and A on the thing itself (from any side) writes it down.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await wait(1500); await press("Enter"); await wait(300); await press("KeyZ");
  await H.mash(() => pg.evaluate(() => MR.game.scene.getScene("Title").children.list.some((o) => o.type === "Sprite")), 20000);
  await press("KeyZ");
  await H.mash(() => pg.evaluate(() => MR.ui.children.list.some((c) => c.type === "Container" && c.depth === 2000)), 20000);
  await pg.keyboard.type("Tom"); await press("Enter"); await H.mash(H.idle, 20000);
  await pg.evaluate(() => MR.setFlag("eg_samira_met"));
  const tryClue = async (m, x, y, face, n, label) => {
    await pg.evaluate(([m, x, y, face]) => MR.world.loadMap(m, x, y, face), [m, x, y, face]); await wait(900); await shot(label + "_glint");
    await press("KeyZ"); await H.mash(H.idle, 15000);
    const ok = await pg.evaluate((n) => MR.flag("eg_clue" + n), n); console.log(label, "clue", n, ok ? "FOUND" : "MISSED");
    await wait(400); await shot(label + "_after");
  };
  await tryClue("eg_ante", 16, 8, "left", 2, "bread_from_right");
  await pg.evaluate(() => { delete MR.G.flags.eg_clue2; });
  await tryClue("eg_ante", 15, 9, "up", 2, "bread_from_below");
  await pg.evaluate(() => MR.world.loadMap("eg_dighouse", 8, 7, "right")); await wait(500);
  await press("KeyZ"); await wait(600); await shot("nour_hint1"); await press("KeyZ"); await wait(600); await shot("nour_hint2"); await H.mash(H.idle, 15000);
  await tryClue("eg_corridor", 4, 8, "right", 1, "haze");
  await tryClue("eg_burial", 13, 6, "up", 3, "bats");
};
