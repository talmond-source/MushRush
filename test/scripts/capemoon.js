// Visits the overgrown Mission wing at Cape Canaveral and the Moon's Fungal Dome; checks wild battles start in both.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.party.push(MR.makeMon("chicken_woods", 50)); MR.G.map = "cape"; MR.G.x = 6; MR.G.y = 7; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  await shot("cape");
  await H.walk("up", 2); await wait(1200); console.log("after door:", JSON.stringify(await H.pos()));
  await shot("hall");
  for (const [id, x, y] of [["c_hall", 6, 3], ["m_dome", 3, 6]]) {
    await pg.evaluate(([id, x, y]) => MR.world.loadMap(id, x, y, "down"), [id, x, y]); await wait(900);
    const info = await pg.evaluate(() => ({ map: MR.world.map.id, tufts: Object.keys(MR.world.tufts).length, rate: MR.world.map.enc && MR.world.map.enc.litter.rate }));
    console.log(id, JSON.stringify(info)); await shot("wild_" + id);
    await pg.evaluate(() => { MR.world.map.enc.litter.rate = 1; });
    await H.walk("right", 2); await wait(4000); console.log(id, "in battle:", await H.inBattle());
    await pg.evaluate(() => { MR.game.scene.stop("Battle"); MR.game.scene.wake && MR.game.scene.wake("World"); MR.world.busy = false; }); await wait(800);
  }
};
