// Screens on the tall app screen: title, menu, team, bag, dex, summary, a wild battle with the move menu.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await wait(2500); await shot("title"); await press("Enter"); await wait(600); await shot("title_menu");
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "heard_prof", "prof_saved", "fern_lab_done"].forEach((f) => MR.setFlag(f));
    MR.G.party.push(MR.makeMon("chicken_woods", 12), MR.makeMon("fly_agaric", 9)); MR.addItem("paper_bag", 5); MR.G.dex.fly_agaric = 2; MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 30; MR.save(); });
  await press("KeyX"); await wait(400);
  await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; }); await shot("world");
  await press("Enter"); await wait(500); await shot("start_menu");
  await press("KeyZ"); await wait(700); await shot("dex"); await press("KeyX"); await wait(400);
  await press("ArrowDown"); await press("KeyZ"); await wait(700); await shot("team"); await press("KeyZ"); await wait(400); await press("KeyZ"); await wait(700); await shot("summary");
  await press("KeyX"); await wait(300); await press("KeyX"); await wait(300); await press("KeyX"); await wait(300);
  await press("ArrowDown"); await press("KeyZ"); await wait(700); await shot("bag"); await press("KeyX"); await wait(300); await press("KeyX"); await wait(400);
  await pg.evaluate(() => { MR.world.run(MR.world.wildBattle(MR.makeMon("shaggy_mane", 4))); });
  await H.mash(H.atCmd, 20000); await wait(400); await shot("battle_cmd"); await press("KeyZ"); await wait(500); await shot("battle_moves");
};
