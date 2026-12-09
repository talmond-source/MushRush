// Real battles: the Florida arena trainers and Marisol, then the badge.
module.exports = async (ctx) => {
  const { pg, shot, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "node_intro", "met_lan_ying", "swamp_clear"].forEach((f) => MR.setFlag(f));
    MR.G.party.push(MR.makeMon("chicken_woods", 40)); MR.G.map = "s_arena"; MR.G.x = 8; MR.G.y = 22; MR.save(); });
  await wait(2500); await ctx.press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; MR.G.defeated["s_arena:sa_t1"] = MR.G.defeated["s_arena:sa_t2"] = MR.G.defeated["s_arena:sa_t3"] = true; });
  const L = await pg.evaluate(() => { const n = MR.world.npcs.find((n) => n.def.id === "sa_leader"); return [n.x, n.y]; });
  await H.goto(L[0], L[1] + 1); await ctx.press("ArrowUp"); await wait(200); await ctx.press("KeyZ"); await wait(700); await shot("leader_talk_face");
  for (let i = 0; i < 3; i++) { await ctx.press("KeyZ"); await wait(500); }
  await wait(500); await shot("vs1"); await wait(500); await shot("vs2");
  await H.mash(H.inBattle, 20000); await wait(1500); await shot("marisol_battle");
  await H.battle(H.bestAttack, 240000); await H.mash(H.idle, 40000); await shot("after_marisol");
  console.log("badges", JSON.stringify(await pg.evaluate(() => [MR.G.badges, MR.flag("beat_marisol")])));
};
