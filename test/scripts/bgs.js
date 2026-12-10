// Screenshot a wild battle in front of each painted battle backdrop.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const maps = (process.env.MAPS || "c_hall,m_core,lab,a_arena").split(",");
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.party.push(MR.makeMon("king_bolete", 20)); MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  for (const id of maps) {
    await pg.evaluate((id) => { MR.world.map = Object.assign({}, MR.world.map, { id }); MR.world.wildBattle(MR.makeMon("turkey_tail", 12)); }, id);
    await wait(4500); console.log(id, "bg", await pg.evaluate(() => { const b = MR.game.scene.getScene("Battle"); return b && b.B && MR.battleBgFor(MR.world.map.id); }));
    await shot("bg_" + id);
    await pg.evaluate(() => { const b = MR.game.scene.getScene("Battle"); if (b && b.B) b.B.over = true; MR.game.scene.stop("Battle"); MR.game.scene.wake("World"); MR.world.busy = false; }); await wait(800);
  }
};
