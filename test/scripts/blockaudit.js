// Dump per-cell walkability codes for each map to /tmp/grid_<id>.json, plus reachability from warps.
module.exports = async (ctx) => {
  const { pg, press, wait } = ctx, H = require("./helpers")(ctx), fs = require("fs");
  const maps = (process.env.MAPS || "swamp").split(",");
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex"].forEach((f) => MR.setFlag(f)); MR.G.party.push(MR.makeMon("king_bolete", 30)); MR.G.map = "johnston"; MR.G.x = 10; MR.G.y = 10; MR.save(); });
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  for (const id of maps) {
    const r = await pg.evaluate((id) => { MR.world.loadMap(id, 1, 1, "down"); const w = MR.world; const out = [];
      for (let y = 0; y < w.mh; y++) { let row = ""; for (let x = 0; x < w.mw; x++) { const t = w.tileAt(x, y);
        row += w.map.warps.some((q) => q.x === x && q.y === y) ? "W" : (!t || t.solid) ? (w.grid[y][x] === "~" ? "~" : "#") : w.propAt(x, y) ? "P" : w.objAt(x, y) ? "O" : w.npcAt(x, y) ? "N" : "."; } out.push(row); }
      return { rows: out, warps: w.map.warps, props: w.props.map((p) => ({ k: p.k, x: p.x, y: p.y, w: p.w, d: p.d })) }; }, id);
    fs.writeFileSync("/tmp/grid_" + id + ".json", JSON.stringify(r)); console.log("==", id);
  }
};
