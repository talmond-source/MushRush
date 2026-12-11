// Board the rocket at Cape Canaveral, film the launch movie, make sure we arrive on the Moon.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "commander_ok"].forEach((f) => MR.setFlag(f)); MR.G.badges = ["a", "b", "c", "d"]; MR.G.party.push(MR.makeMon("king_bolete", 50)); MR.G.map = "cape"; MR.G.x = 17; MR.G.y = 7; MR.save(); });
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  pg.evaluate(() => { MR.world.busy = true; MR.Scripts.launch(MR.world).then(() => (MR.world.busy = false)).catch((e) => (window.__err = String(e))); });
  await wait(900); await press("KeyZ"); // yes
  for (const t of [1500, 2400, 3000, 4200, 5200, 6400, 8000, 10000]) { await wait(t - (ctx._t || 0)); ctx._t = t; await shot("rk_" + t); }
  for (let i = 0; i < 8; i++) { await wait(900); await press("KeyZ"); }
  await wait(1200); await shot("after_launch");
  console.log("after:", JSON.stringify(await pg.evaluate(() => ({ map: MR.world.map.id, busy: MR.world.busy, err: window.__err || null, fade: MR.ui.fadeRect.alpha }))));
};
