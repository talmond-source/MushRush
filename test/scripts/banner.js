// Area-name banner: shows on load, on crossing into a new outdoor area, not when stepping out of a house.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.party.push(MR.makeMon("chicken_woods", 10)); MR.G.map = "johnston"; MR.G.x = 10; MR.G.y = 10; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(400);
  await shot("banner_load");
  await pg.evaluate(() => MR.world.loadMap("trail1", 5, 5, "down")); await wait(500); await shot("banner_route");
  console.log("area:", await pg.evaluate(() => MR.world.lastArea));
  await wait(3000); await shot("banner_gone");
  await pg.evaluate(() => MR.world.loadMap("alpine", 8, 8, "down")); await wait(500); await shot("banner_alpine");
};
