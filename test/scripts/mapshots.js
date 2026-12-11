// Whole-map screenshots (camera zoomed out to fit) for layout review. MAPS=a,b,c
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const maps = (process.env.MAPS || "s_arena,b_arena,a_arena,q_arena").split(",");
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex"].forEach((f) => MR.setFlag(f)); MR.G.party.push(MR.makeMon("king_bolete", 30)); MR.G.map = "johnston"; MR.G.x = 10; MR.G.y = 10; MR.save(); });
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  for (const id of maps) {
    const info = await pg.evaluate((id) => { const m = MR.MAPS[id]; m.w = m.rows[0].length; m.h = m.rows.length; MR.world.loadMap(id, Math.floor(m.w / 2), Math.floor(m.h / 2), "down");
      const cam = MR.world.cameras.main; cam.stopFollow(); const W = m.w * 16, Hh = m.h * 16; const z = Math.min(cam.width / W, cam.height / Hh); cam.setZoom(z); cam.setBounds(); cam.centerOn(W / 2, Hh / 2); return [m.w, m.h, z]; }, id);
    await wait(1200); console.log(id, JSON.stringify(info));
    if (process.env.OVERLAY) await pg.evaluate(() => { const w = MR.world, g = w.add.graphics().setDepth(99999);
      for (let y = 0; y < w.mh; y++) for (let x = 0; x < w.mw; x++) { const t = w.tileAt(x, y);
        if (w.map.warps.some((q) => q.x === x && q.y === y)) g.fillStyle(0x00ff00, 0.55).fillRect(x * 16, y * 16, 16, 16);
        else if (!t || t.solid) g.fillStyle(0xff0000, 0.33).fillRect(x * 16, y * 16, 16, 16);
        else if (w.propAt(x, y) || w.objAt(x, y)) g.fillStyle(0xff8800, 0.4).fillRect(x * 16, y * 16, 16, 16);
        else if (w.npcAt(x, y)) g.fillStyle(0x0066ff, 0.6).fillRect(x * 16, y * 16, 16, 16);
        g.lineStyle(1, 0x000000, 0.15).strokeRect(x * 16, y * 16, 16, 16); } });
    await wait(300);
    const box = await pg.evaluate(() => { const c = MR.game.canvas.getBoundingClientRect(), cam = MR.world.cameras.main, k = c.width / MR.game.scale.width, w = MR.world;
      return { x: c.left + (cam.x - cam.worldView.x * cam.zoom) * k, y: c.top + (cam.y - cam.worldView.y * cam.zoom) * k, w: w.mw * 16 * cam.zoom * k, h: w.mh * 16 * cam.zoom * k, dpr: devicePixelRatio }; });
    require("fs").writeFileSync("/tmp/box_" + id + ".json", JSON.stringify(box)); await shot("map_" + id);
  }
};
