// Screenshots the wild areas in the four towns and checks each town's encounter table works.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.party.push(MR.makeMon("chicken_woods", 40)); MR.G.map = "qingyuan"; MR.G.x = 4; MR.G.y = 17; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  for (const [id, x, y] of [["qingyuan", 4, 18], ["swamp", 9, 19], ["boston", 15, 5], ["alpine", 6, 11]]) {
    await pg.evaluate(([id, x, y]) => MR.world.loadMap(id, x, y, "down"), [id, x, y]); await wait(900);
    const info = await pg.evaluate(() => { const m = MR.world.map; let n = 0; m.rows.forEach((r) => { for (const c of r) if (c === '"') n++; }); return { tiles: n, tufts: Object.keys(MR.world.tufts).length, day: m.enc.litter.day.map((e) => e.sp).join(","), tex: MR.game.textures.exists("props/" + m.tuft) }; });
    console.log(id, JSON.stringify(info)); await shot("wild_" + id);
  }
  // walk in the alpine grass with certain encounters
  await pg.evaluate(() => { MR.world.map.enc.litter.rate = 1; });
  await H.walk("right", 2); await wait(4000); console.log("in battle:", await H.inBattle()); await shot("alpine_battle");
};
