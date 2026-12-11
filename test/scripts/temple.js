// Arena back walls + Ember Temple: beat Arak's flag, door opens, walk in, meet the Tinder Polypore on the birch.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const boot = async (flags, map, x, y) => { await pg.evaluate(([flags, map, x, y]) => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", ...flags].forEach((f) => MR.setFlag(f)); MR.G.party.push(MR.makeMon("king_bolete", 50)); MR.G.map = map; MR.G.x = x; MR.G.y = y; MR.save(); }, [flags, map, x, y]);
    await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800); };
  await boot([], "a_arena", 7, 8); await shot("a_before");
  for (const id of ["s_arena", "b_arena", "q_arena"]) { await pg.evaluate((id) => { MR.world.loadMap(id, 7, 7, "up"); }, id); await wait(600); await shot("arena_" + id); }
  await boot(["beat_arak"], "a_arena", 7, 8);
  await pg.evaluate(() => { MR.world.busy = true; MR.Scripts.arak_door(MR.world).then(() => (MR.world.busy = false)); });
  for (let i = 0; i < 6; i++) { await wait(700); await press("KeyZ"); }
  await wait(800); await shot("a_after");
  console.log("door:", JSON.stringify(await H.goto(7, 6)));
  await wait(800); await shot("temple");
  console.log("at birch:", JSON.stringify(await H.goto(6, 7)));
  await H.walk("up", 1); await press("KeyZ"); await wait(1500); await press("KeyZ"); await wait(4000);
  console.log("battle:", JSON.stringify(await pg.evaluate(() => ({ battle: MR.game.scene.isActive("Battle"), map: MR.G.map }))));
  await shot("legend_battle");
};
