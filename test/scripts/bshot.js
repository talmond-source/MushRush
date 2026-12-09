// Screenshots a few wild battles to check the battle sprites at real size.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const list = (process.env.MONS || "king_bolete:2,oyster:1,honey_mushroom:2").split(",");
  await pg.evaluate((l) => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); const [id, st] = l[0].split(":"); const m = MR.makeMon(id, 20); m.stage = +st || 0; MR.G.party.push(m); MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); }, list);
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  for (const s of list.slice(1)) {
    const [id, st] = s.split(":");
    pg.evaluate(([id, st]) => { const m = MR.makeMon(id, 12); m.stage = +st || 0; MR.world.wildBattle(m); }, [id, st]);
    await wait(9000); await shot("battle_" + id);
    await pg.evaluate(() => { const b = MR.game.scene.getScene("Battle"); if (b && b.B) b.B.over = true; });
    await wait(500); await pg.evaluate(() => { MR.game.scene.stop("Battle"); MR.game.scene.wake && MR.game.scene.wake("World"); });
    await wait(800);
  }
};
