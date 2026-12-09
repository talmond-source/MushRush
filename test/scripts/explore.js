module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); const m = MR.makeMon("chicken_woods", 15); m.xp = MR.xpForLevel(16) - 2; MR.G.party.push(m, MR.makeMon("honey_mushroom", 9)); MR.caught("chicken_woods"); MR.G.bag.paper_bag = 10; MR.G.bag.wicker = 5; MR.G.bag.trail_mix = 3; MR.G.map = "trail1"; MR.G.x = 12; MR.G.y = 20; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  // 1) wild battle: catch with wicker baskets until caught
  await pg.evaluate(() => { MR.world.map.enc.litter.rate = 1; });
  await H.walk("right", 4); await H.mash(H.inBattle, 5000, "ArrowUp"); await wait(2500); await shot("wild_appear");
  await H.battle(() => "catch", 90000, async (info, t) => { if (t === 1) await shot("command"); });
  await H.mash(H.idle, 20000); console.log("after catch", JSON.stringify(await G()), "dex", JSON.stringify(await pg.evaluate(() => MR.G.dex)));
  // 2) wild battle won with the starter -> level 16 -> grows into Sulphur Shelf
  await H.walk("up", 1); await H.mash(H.inBattle, 5000, "ArrowDown"); await wait(2000);
  let shotEvo = false;
  await H.battle(H.bestAttack, 90000, async (i, t) => {});
  // evolution screen appears after the win: grab it
  for (let k = 0; k < 200 && !(await H.idle()); k++) { const evo = await pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"); return MR.game.scene.isActive("Battle") && s.tb.l1.str.includes("growing"); }); if (evo && !shotEvo) { await wait(400); await shot("evolving"); shotEvo = true; } await ctx.key("KeyZ", 40); await wait(90); if (shotEvo && k % 10 === 0) await shot("evo_" + k); }
  console.log("after evolve battle", JSON.stringify(await G()));
  // 3) trainer spots you
  await pg.evaluate(() => { MR.world.map.enc.litter.rate = 0.12; MR.DEBUG_NOENC = true; MR.debug.tp("trail1", 13, 10); }); await wait(400);
  await H.walk("up", 5); await wait(1300); await shot("trainer_spot");
  await H.mash(H.inBattle, 15000); await wait(1800); await shot("trainer_battle");
  await H.battle(H.bestAttack, 120000);
  await H.mash(H.idle, 30000); console.log("after trainer", JSON.stringify(await G()), "money", await pg.evaluate(() => MR.G.money), "defeated", JSON.stringify(await pg.evaluate(() => MR.G.defeated)));
  // 4) menus
  await press("Enter"); await wait(400); await shot("start_menu"); await press("KeyZ"); await wait(500); await shot("dex");
  await press("KeyZ"); await wait(500); await shot("dex_entry"); await press("KeyX"); await wait(200); await press("KeyX"); await wait(300);
  await press("ArrowDown"); await press("KeyZ"); await wait(500); await shot("team"); await press("KeyZ"); await wait(300); await press("KeyZ"); await wait(500); await shot("summary");
  await press("ArrowRight"); await wait(300); await shot("summary_stats"); await press("ArrowRight"); await wait(300); await shot("summary_moves");
  await press("KeyX"); await wait(300); await press("KeyX"); await wait(300); await press("KeyX"); await wait(300);
};
