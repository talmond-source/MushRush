module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex");
    MR.G.party.push(MR.makeMon("chicken_woods", 18), MR.makeMon("fly_agaric", 26), MR.makeMon("jack_o_lantern", 12)); MR.G.party[1].hp = 10; MR.G.party[2].status = "PSN";
    ["chicken_woods", "fly_agaric", "jack_o_lantern", "king_bolete", "giant_puffball"].forEach((s) => MR.caught(s)); MR.seen("destroying_angel");
    MR.G.bag.paper_bag = 4; MR.G.bag.trail_mix = 2; MR.G.bag.antidote = 1; MR.G.money = 3000; MR.G.map = "johnston"; MR.G.x = 6; MR.G.y = 8; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await shot("johnston");
  // TEAM -> summary pages
  await press("Enter"); await wait(300); await press("ArrowDown"); await press("KeyZ"); await wait(500); await shot("team");
  await press("ArrowRight"); await press("KeyZ"); await wait(300); await press("KeyZ"); await wait(500); await shot("summary_info");
  await press("ArrowRight"); await wait(200); await shot("summary_stats"); await press("ArrowRight"); await wait(200); await press("ArrowDown"); await wait(200); await shot("summary_moves");
  await press("KeyX"); await wait(400); await press("KeyX"); await wait(300);
  // BAG -> use antidote on jack o lantern
  await press("ArrowDown"); await press("KeyZ"); await wait(500); await press("ArrowDown"); await wait(200); await shot("bag"); await press("KeyZ"); await wait(300); await press("KeyZ"); await wait(500);
  await press("ArrowDown"); await press("ArrowLeft"); await wait(200); await shot("bag_target"); await press("KeyZ"); await wait(1500); await shot("used"); await press("KeyZ"); await wait(300);
  await press("KeyX"); await wait(300); await press("KeyX"); await wait(300);
  console.log("status after antidote", await pg.evaluate(() => MR.G.party.map((m) => m.status).join(",")), JSON.stringify(await pg.evaluate(() => MR.G.bag)));
  // MUSHDEX entry
  await press("Enter"); await wait(300); await press("ArrowUp", 2); await press("ArrowUp", 4); await wait(200);
  await pg.evaluate(() => { MR.UI.cur = 0; }); await press("Escape"); await wait(300);
  await press("Enter"); await wait(300); for (let i = 0; i < 7; i++) await press("ArrowUp"); await press("KeyZ"); await wait(500);
  await press("ArrowDown", 3); await press("KeyZ"); await wait(500); await shot("dex_entry_fly"); await press("ArrowRight"); await wait(300); await shot("dex_entry_stage2"); await press("KeyX"); await wait(200); await press("ArrowDown", 1); await press("KeyZ"); await wait(400); await shot("dex_seen_only"); await press("KeyX"); await press("KeyX"); await press("KeyX"); await wait(300);
  // Ranger station heal + PC + shop
  await H.mash(H.idle, 5000, "KeyX");
  await pg.evaluate(() => MR.debug.tp("j_station", 7, 6)); await wait(500); await press("ArrowUp"); await wait(200);
  console.log("at counter", JSON.stringify(await H.pos()));
  await press("KeyZ"); await wait(900); await shot("ranger"); await press("KeyZ"); await wait(300);
  await H.mash(H.idle, 15000); console.log("healed", JSON.stringify(await G()), "heal point", JSON.stringify(await pg.evaluate(() => MR.G.healPoint)));
  // shop
  await pg.evaluate(() => MR.debug.tp("j_shop", 1, 3)); await wait(400); await press("ArrowUp"); await wait(200); await press("KeyZ"); await wait(900);
  await H.mash(() => pg.evaluate(() => MR.UI.cur === 0 && MR.ui.children.list.length > 5), 4000); await shot("shop_menu"); await press("KeyZ"); await wait(500); await shot("shop_buy"); await press("KeyZ"); await wait(300); await press("ArrowUp", 2); await wait(200); await shot("shop_qty"); await press("KeyZ"); await wait(400); await press("KeyZ"); await wait(800);
  await H.mash(H.idle, 15000, "KeyX"); console.log("after shop money", await pg.evaluate(() => MR.G.money), JSON.stringify(await pg.evaluate(() => MR.G.bag)));
  // save + reload
  await press("Enter"); await wait(300); for (let i = 0; i < 4; i++) await press("ArrowDown"); await wait(200); await press("KeyZ"); await wait(600); await press("KeyZ"); await wait(300); await H.mash(H.idle, 8000);
  const before = await G(); await pg.reload(); await wait(2800); await press("Enter"); await wait(600); await press("KeyZ"); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 15000); await wait(800);
  const after = await G(); console.log("save/load same:", JSON.stringify(before.party) === JSON.stringify(after.party) && before.map === after.map, after.map, after.x, after.y);
};
