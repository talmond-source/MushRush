// Globe fast travel: opens the node tree globe at Johnston with everything unlocked, spins it, picks towns, travels.
// node test/play.js dev globe   (VIEWPORT=390x844 DPR=3 for the upright app build: node test/play.js app globe)
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const flags = (process.env.GLOBE_FLAGS || "got_starter,got_dex,node_intro,met_lan_ying,seen_moon,moon_done,ch_open,boot_brush").split(",");
  await pg.evaluate((flags) => { localStorage.clear(); MR.G = MR.newGame("Tom"); flags.forEach((f) => MR.setFlag(f));
    MR.G.badges = ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield", "badge_rhizo"];
    MR.G.nodes = ["johnston", "qingyuan", "swamp", "boston", "alpine", "chernobyl", "oregon"];
    MR.G.party.push(MR.makeMon("turkey_tail", 50)); MR.G.map = "johnston"; MR.G.x = 17; MR.G.y = 5; MR.G.face = "down"; MR.save(); }, flags);
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500);
  await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(900); await H.mash(H.idle, 6000);
  const open = () => pg.evaluate(() => { MR.world.busy = true; MR.Scripts.node(MR.world, { arg: MR.G.map }).finally(() => { MR.world.busy = false; }); });
  await open(); await wait(1600); await shot("globe_open");
  for (const k of (process.env.GLOBE_KEYS || "ArrowRight,ArrowRight,ArrowRight,ArrowUp,ArrowDown,ArrowLeft").split(",")) { await press(k); await wait(900); await shot("key_" + k); }
  await press("KeyZ"); await wait(2500); await shot("arrived");
  console.log("after travel:", JSON.stringify(await pg.evaluate(() => ({ map: MR.G.map, x: MR.G.x, y: MR.G.y }))));
};
