// Ötzi escort: find him in the woods across the stream, lead him home, campfire legend movie, OBJECTIVE menu.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "talked_mom", "heard_prof", "prof_saved", "seen_qingyuan", "met_lan_ying", "swamp_intro", "swamp_clear", "donut_clean", "got_antifungal", "boston_ready", "boston_tour"].forEach((f) => MR.setFlag(f)); MR.G.badges = ["badge_native", "badge_helix"]; MR.G.party.push(MR.makeMon("king_bolete", 50)); MR.G.map = "alpine"; MR.G.x = 33; MR.G.y = 10; MR.save(); });
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  const objective = async (name) => { await press("Enter"); await wait(500); await press("KeyZ"); await wait(900); await shot(name); await H.mash(H.idle, 6000); };
  await objective("obj_find");
  console.log("to otzi:", JSON.stringify(await H.goto(33, 17)));
  await H.walk("down", 1); await press("KeyZ");
  await H.mash(() => pg.evaluate(() => !!(MR.ui.box && MR.ui.box.c.visible && MR.UI.cur !== undefined && document.title) && MR.G.flags.otzi_met), 15000);
  for (let i = 0; i < 12; i++) { await press("KeyZ"); await wait(250); }
  await H.mash(H.idle, 8000);
  console.log("following:", JSON.stringify(await pg.evaluate(() => ({ f: MR.G.follower, found: MR.G.flags.otzi_found }))));
  console.log("bridge:", JSON.stringify(await H.goto(29, 8))); await shot("following");
  await objective("obj_lead");
  console.log("door:", JSON.stringify(await H.goto(6, 7)));
  await wait(400); await H.mash(H.idle, 10000); await shot("home");
  console.log("home:", JSON.stringify(await pg.evaluate(() => ({ home: MR.G.flags.otzi_home, f: MR.G.follower }))));
  await H.walk("up", 1); await wait(1200);
  console.log("in:", JSON.stringify(await H.pos()));
  await H.goto(9, 5); await H.walk("up", 1); await press("KeyZ");
  for (let i = 0; i < 4; i++) { await wait(700); await press("KeyZ"); }
  for (let i = 0; i < 8; i++) { await wait(2200); await shot("legend_" + i); await press("KeyZ"); }
  await H.mash(H.idle, 15000); await objective("obj_arak");
  console.log("end:", JSON.stringify(await pg.evaluate(() => ({ story: MR.G.flags.alpine_story, map: MR.G.map }))));
};
