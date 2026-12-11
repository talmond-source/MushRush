module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "otzi_found", "otzi_home"].forEach((f) => MR.setFlag(f)); MR.G.badges = ["badge_native", "badge_helix"]; MR.G.party.push(MR.makeMon("king_bolete", 50)); MR.G.map = "a_longhouse"; MR.G.x = 9; MR.G.y = 7; MR.G.face = "up"; MR.save(); });
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  pg.evaluate(() => { MR.world.busy = true; MR.Scripts.otzi_wife(MR.world).then(() => (MR.world.busy = false)).catch((e) => (window.__err = String(e))); });
  for (let i = 0; i < 3; i++) { await wait(900); await press("KeyZ"); }
  for (let i = 0; i < 8; i++) { await wait(2600); await shot("legend_" + i); await press("KeyZ"); }
  await H.mash(H.idle, 15000);
  console.log("end:", JSON.stringify(await pg.evaluate(() => ({ story: MR.G.flags.alpine_story, err: window.__err || null, obj: MR.objective() }))));
};
