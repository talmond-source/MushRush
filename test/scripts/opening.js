// New game: intro, name, home, the empty BioLab, Memorial Park rescue (starter from the Professor's bag), back to the lab for Fern and the Mushdex.
module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await wait(1200); await press("Enter"); await wait(300); await press("KeyZ"); // NEW GAME
  await wait(800); await shot("intro");
  await H.mash(() => pg.evaluate(() => !!document.querySelector("canvas") && MR.ui.children.list.some((c) => c.type === "Container" && c.depth === 2000)), 20000);
  await pg.keyboard.type("Tom"); await wait(200); await press("Enter");
  await H.mash(H.idle, 20000); await wait(300); await shot("home");
  await H.goto(10, 2); await wait(700);
  await H.goto(5, 7); await H.walk("down", 1); await wait(700); console.log("left house", JSON.stringify(await H.pos())); await shot("town");
  // the trail north is closed until you've been to the lab
  await H.goto(4, 3); await H.walk("up", 1); await H.mash(H.idle, 10000); console.log("blocked at trail", JSON.stringify(await H.pos()));
  await H.goto(17, 11); await wait(700); console.log("lab", JSON.stringify(await H.pos()));
  await H.walk("up", 1); await wait(300); await shot("lab_empty"); await H.mash(H.idle, 20000);
  console.log("heard_prof", await pg.evaluate(() => MR.flag("heard_prof")), "prof visible", await pg.evaluate(() => MR.world.npcs.some((n) => n.def.id === "prof")));
  await H.goto(8, 12); await H.walk("down", 1); await wait(800);
  await H.goto(4, 1); await H.walk("up", 1); await wait(900); console.log("park", JSON.stringify(await H.pos())); await shot("park_enter");
  await H.walk("up", 1); await wait(600); await shot("rescue_start");
  // pick the first basket: say yes to everything
  await H.mash(H.inBattle, 40000); await wait(1500); await shot("rescue_battle");
  await H.battle(H.bestAttack, 120000);
  await H.mash(async () => (await H.pos()).map === "lab" && (await H.inBattle()), 60000); await wait(1500); await shot("fern_battle");
  await H.battle(H.bestAttack, 120000);
  await H.mash(H.idle, 40000); await shot("after_fern");
  console.log("end", JSON.stringify(await G()));
};
