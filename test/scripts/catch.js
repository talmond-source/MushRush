module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); const m = MR.makeMon("chicken_woods", 15); m.xp = MR.xpForLevel(16) - 2; MR.G.party.push(m); MR.G.bag.paper_bag = 3; MR.G.bag.spore_jar = 1; MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await pg.evaluate(() => { MR.world.map.enc.litter.rate = 1; });
  await H.walk("right", 4); await H.mash(H.inBattle, 5000, "ArrowUp"); await wait(2500);
  let log = [];
  await H.battle(() => "catch", 60000, async (info, t) => { log.push(await pg.evaluate(() => JSON.stringify(MR.G.bag))); if (t === 4) await shot("4th"); });
  await wait(500); await shot("end");
  console.log("bag per turn", log.join(" | "));
  console.log("dex", JSON.stringify(await pg.evaluate(() => MR.G.dex)), "party", JSON.stringify(await pg.evaluate(() => MR.G.party.map((m) => m.sp + " stage" + m.stage))));
};
