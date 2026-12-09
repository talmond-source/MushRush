// Memorial Park: walk through the leaf litter and take pictures mid-step.
module.exports = async (ctx) => {
  const { pg, shot, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex"].forEach((f) => MR.setFlag(f));
    MR.G.party.push(MR.makeMon("chicken_woods", 8)); MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); });
  await wait(2500); await ctx.press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; MR.G.defeated["trail1:lass1"] = MR.G.defeated["trail1:camper1"] = true; });
  await shot("park_start");
  const lit = await pg.evaluate(() => { const w = MR.world, out = []; for (let y = 0; y < w.mh; y++) for (let x = 0; x < w.mw; x++) { const t = w.tileAt(x, y); if (t && t.enc) out.push([x, y]); } return out; });
  console.log("litter tiles", lit.length, JSON.stringify(lit.slice(0, 6)));
  await H.goto(18, 26); await wait(200); await ctx.press("ArrowUp"); await wait(100); await wait(100);
  await pg.keyboard.down("ArrowUp"); for (let i = 0; i < 4; i++) { await wait(60); await shot("litter_walk" + i); } await pg.keyboard.up("ArrowUp"); await wait(400); await shot("litter_stand");
};
