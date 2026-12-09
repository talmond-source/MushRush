module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); const m = MR.makeMon("chicken_woods", 15); m.xp = MR.xpForLevel(16) - 2; MR.G.party.push(m); MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await pg.evaluate(() => { MR.world.map.enc.litter.rate = 1; });
  await H.walk("right", 4); await H.mash(H.inBattle, 5000, "ArrowUp"); await wait(2500);
  let n = 0;
  await H.battle(H.bestAttack, 90000);
  await H.mash(H.idle, 30000); console.log("texts", JSON.stringify(await pg.evaluate(() => MR.textLog.slice(-14))));
  console.log("stage now", await pg.evaluate(() => MR.G.party.map((m) => m.sp + " stage " + m.stage + " lvl " + m.lvl + " moves " + m.moves.map((x) => x.id).join(","))));
};
