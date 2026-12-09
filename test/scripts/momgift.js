// Mom's secret gift (2nd talk), unlimited bags/trail mix, Dad's HM Set teaching, Exp. Share, move-effectiveness line.
module.exports = async (ctx) => {
  const { pg, shot, key, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.G.bag.paper_bag = 5;
    MR.G.party.push(MR.makeMon("chicken_woods", 12), MR.makeMon("turkey_tail", 8)); MR.G.map = "home"; MR.G.x = 3; MR.G.y = 3; MR.G.face = "left"; MR.save(); });
  await wait(2500); await key("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(600);
  console.log("exp share after load:", await pg.evaluate(() => MR.expShareOn()));
  // first talk: normal heal
  await key("KeyZ"); await H.mash(H.idle, 15000); console.log("after talk 1:", JSON.stringify(await pg.evaluate(() => ({ t: MR.flag("talked_mom"), g: MR.flag("mom_gift") }))));
  // second talk: the secret
  await key("KeyZ"); await wait(400);
  for (let i = 0; i < 6; i++) { await key("KeyZ"); await wait(350); } await shot("mom_gift_msg");
  await H.mash(H.idle, 20000);
  console.log("after talk 2:", JSON.stringify(await pg.evaluate(() => ({ g: MR.flag("mom_gift"), bag: MR.G.bag }))));
  // bag
  await pg.evaluate(() => { MR.world.busy = true; MR.Screens.bag(MR.ui).then(() => (MR.world.busy = false)); }); await wait(600); await shot("bag_items");
  // select Dad's HM Set (find its row) and USE -> Hyphae Hammer -> first mushroom -> forget move 0
  const row = await pg.evaluate(() => Object.keys(MR.G.bag).filter((k) => ["heal", "status", "revive", "key"].includes(MR.ITEMS[k].kind)).indexOf("dad_hms"));
  for (let i = 0; i < row; i++) { await key("ArrowDown"); await wait(120); }
  await key("KeyZ"); await wait(300); await key("KeyZ"); await wait(400); await shot("hm_pick");
  await key("ArrowDown"); await wait(150); await key("KeyZ"); await wait(500); await key("KeyZ"); await wait(600); await shot("hm_after_pick_mon");
  for (let i = 0; i < 3; i++) { await key("KeyZ"); await wait(400); } await shot("hm_forget");
  await key("KeyZ"); await wait(400); for (let i = 0; i < 4; i++) { await key("KeyZ"); await wait(350); }
  console.log("moves:", JSON.stringify(await pg.evaluate(() => MR.G.party[0].moves.map((m) => m.id))));
  await H.mash(H.idle, 8000, "KeyX");
  // battle: move menu shows effectiveness
  pg.evaluate(() => MR.world.wildBattle(MR.makeMon("turkey_tail", 10)));
  await H.mash(H.atCmd, 20000); await key("KeyZ"); await wait(500); await shot("move_menu_0");
  await key("ArrowRight"); await wait(250); await shot("move_menu_1");
  await key("ArrowDown"); await wait(250); await shot("move_menu_2");
};
