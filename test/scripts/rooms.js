// Screenshots of the title, the look picker and each Johnston room (teleports, no walking).
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await wait(1500); await shot("title");
  await press("Enter"); await wait(300); await press("KeyZ");
  await H.mash(() => pg.evaluate(() => MR.game.scene.getScene("Title").children.list.some((o) => o.type === "Sprite")), 20000);
  await wait(300); await press("ArrowRight"); await wait(200); await shot("look_picker");
  await press("KeyZ");
  await H.mash(() => pg.evaluate(() => MR.ui.children.list.some((c) => c.type === "Container" && c.depth === 2000)), 20000);
  await pg.keyboard.type("Tom"); await press("Enter"); await H.mash(H.idle, 20000);
  for (const [m, x, y] of [["j_station", 5, 6], ["j_shop", 5, 6], ["fern_house", 5, 6], ["johnston", 20, 15]]) {
    await pg.evaluate(([m, x, y]) => MR.world.loadMap(m, x, y, "up"), [m, x, y]); await wait(500); await shot(m);
  }
};
