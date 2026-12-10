// App Store screenshots at the real app layout (run with VIEWPORT/DPR, app flavor).
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await wait(3000); await shot("title");
  const go = async (map, x, y, face = "down") => { await pg.evaluate(([map, x, y, face]) => { MR.world.loadMap(map, x, y, face); }, [map, x, y, face]); await wait(1500); };
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex"].forEach((f) => MR.setFlag(f)); MR.G.party.push(MR.makeMon("king_bolete", 24), MR.makeMon("turkey_tail", 22), MR.makeMon("chicken_woods", 23)); MR.addItem("paper_bag", 10); MR.addItem("exp_share"); MR.G.map = "boston"; MR.G.x = 18; MR.G.y = 16; MR.save(); });
  await pg.reload(); await wait(3000); await press("Enter"); await wait(600); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1500);
  await shot("boston");
  for (const [map, x, y] of [["alpine", 14, 14], ["moon", 12, 12], ["qingyuan", 14, 14]]) { await go(map, x, y); await wait(2600); await shot("town_" + map); }
  await go("boston", 18, 16);
  pg.evaluate(() => MR.world.wildBattle(MR.makeMon("chicken_woods", 21))); await wait(4500); await press("KeyZ"); await wait(1200); await press("KeyZ"); await wait(700); await shot("battle_moves");
};
