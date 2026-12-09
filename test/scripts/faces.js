// Dialogue faces: a named speaker, an NPC with a design-sheet face, and an NPC with only an overworld sprite.
module.exports = async (ctx) => {
  const { pg, shot, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "heard_prof", "prof_saved"].forEach((f) => MR.setFlag(f)); MR.G.party.push(MR.makeMon("chicken_woods", 8)); MR.G.map = "johnston"; MR.G.x = 20; MR.G.y = 16; MR.save(); });
  await wait(2500); await ctx.press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800);
  for (const [line, name] of [["PROF. ALMOND: The leaf litter is full of mushrooms after a rain!", "face_prof"], ["FERN: Bet I find more species than you!", "face_fern"]]) {
    pg.evaluate((l) => MR.say(l), line); await wait(900); await shot(name); await ctx.press("KeyZ"); await wait(400);
  }
  await H.goto(21, 15); await ctx.press("ArrowLeft"); await wait(150); await ctx.press("KeyZ"); await wait(900); await shot("face_npc_sprite");
};
