// For each painted room: draw every walkable tile's player position and screenshot, so clipping into furniture is visible.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.map = "lab"; MR.G.x = 8; MR.G.y = 11; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  for (const m of ["home", "home2", "lab", "fern_house", "j_station", "j_shop", "q_station", "q_market", "q_renewal", "q_museum", "q_pharmacy", "q_teahouse", "q_home", "q_cellar0"]) {
    await pg.evaluate((m) => {
      const w = MR.world, mp = MR.MAPS[m]; const mat = mp.warps[0]; w.loadMap(m, mat.x, mat.y, "down");
      (w.ghosts || []).forEach((g) => g.destroy()); w.ghosts = [];
      const key = "chars/" + MR.playerSprite();
      for (let y = 0; y < w.mh; y++) for (let x = 0; x < w.mw; x++) { const t = w.tileAt(x, y); if (!t || t.solid) continue;
        w.ghosts.push(w.add.sprite(x * 16 + 8, y * 16 + 17, key, 0).setOrigin(0.5, 1).setScale(MR.charScale(key)).setAlpha(0.55).setDepth(y * 16 + 16)); }
      const c = w.cameras.main; c.stopFollow(); c.removeBounds(); c.setZoom(1.6).centerOn(w.mw * 8, w.mh * 8);
    }, m);
    await wait(300); await shot("clip_" + m);
  }
};
