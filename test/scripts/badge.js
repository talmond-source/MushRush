module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex");
    MR.G.party.push(MR.makeMon("british_soldiers", 40)); MR.G.defeated["trial_hall:trial1"] = true; MR.G.map = "trial_hall"; MR.G.x = 6; MR.G.y = 4; MR.G.face = "up"; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await press("KeyZ"); await H.mash(H.inBattle, 15000); await wait(1500); await shot("captain");
  await H.battle(H.bestAttack, 180000);
  for (let k = 0; k < 120 && !(await H.idle()); k++) { await ctx.key("KeyZ", 40); await wait(90); if (k === 6) await shot("post"); }
  console.log("badges", JSON.stringify(await pg.evaluate(() => MR.G.badges)), "money", await pg.evaluate(() => MR.G.money), JSON.stringify(await pg.evaluate(() => MR.textLog.slice(-8))));
};
