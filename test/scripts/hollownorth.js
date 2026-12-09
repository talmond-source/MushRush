module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.party.push(MR.makeMon("chicken_woods", 20)); MR.G.map = "hollow"; MR.G.x = 15; MR.G.y = 4; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; });
  await H.walk("up", 4); await wait(400); console.log("pos", JSON.stringify(await H.pos())); await press("KeyZ"); await wait(900); await shot("north_log");
};
