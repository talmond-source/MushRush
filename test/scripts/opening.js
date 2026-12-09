module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await wait(1200); await press("Enter"); await wait(300); await press("KeyZ"); // NEW GAME
  await wait(800); await shot("intro");
  await H.mash(() => pg.evaluate(() => !!document.querySelector("canvas") && MR.ui.children.list.some((c) => c.type === "Container" && c.depth === 2000)), 20000);
  await shot("name_entry");
  await pg.keyboard.type("Tom"); await wait(200); await shot("name_typed"); await press("Enter");
  await H.mash(H.idle, 20000); await wait(300); await shot("home");
  console.log("after intro", JSON.stringify(await G()));
  // bedroom -> stairs -> kitchen -> front door -> BioLab, all by pathfinding
  await H.goto(10, 2); await wait(700); console.log("downstairs", JSON.stringify(await H.pos())); await shot("downstairs");
  await H.goto(5, 7); await H.walk("down", 1); await wait(700); console.log("left house", JSON.stringify(await H.pos())); await shot("town");
  await H.goto(17, 11); await wait(700); console.log("lab?", JSON.stringify(await H.pos())); await shot("lab");
  await H.goto(8, 7); await press("ArrowUp"); await wait(200);
  console.log("at table", JSON.stringify(await H.pos()));
  await press("KeyZ"); await wait(600); await shot("starter_prompt");
  await H.mash(H.inBattle, 15000); await wait(1500); await shot("battle_start");
  await H.mash(async () => !(await H.inBattle()), 90000); await wait(500);
  console.log("after rival", JSON.stringify(await G()));
  await H.mash(H.idle, 30000); await shot("after_rival");
  await pg.evaluate(() => MR.save());
};
