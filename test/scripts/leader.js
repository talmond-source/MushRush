module.exports = async (ctx) => {
  const { pg, shot, press, wait, G } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex");
    MR.G.party.push(MR.makeMon("british_soldiers", 22), MR.makeMon("chicken_woods", 20)); MR.G.party[0].hp = 30;
    MR.G.map = "station"; MR.G.x = 5; MR.G.y = 6; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await H.walk("up", 2); await H.walk("left", 3); await press("ArrowUp"); await wait(200); console.log("at", JSON.stringify(await H.pos()));
  await press("KeyZ"); await wait(1200); await H.mash(H.idle, 15000);
  console.log("healed:", JSON.stringify((await G()).party), "healPoint", JSON.stringify(await pg.evaluate(() => MR.G.healPoint)));
  // Trial hall: walk up the rug; ranger Cody spots, then talk to Captain Birch
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; MR.debug.tp("trial_hall", 6, 10); }); await wait(500); await shot("hall");
  await H.walk("up", 6); await wait(1500);
  await H.mash(H.inBattle, 15000); await H.battle(H.bestAttack, 120000); await H.mash(H.idle, 20000);
  console.log("after Cody", JSON.stringify(await G()));
  await H.walk("up", 4); await press("ArrowUp"); await press("KeyZ"); await wait(500);
  await H.mash(H.inBattle, 15000); await wait(1500); await shot("captain");
  await H.battle(H.bestAttack, 180000); await H.mash(H.idle, 30000); await shot("after_captain");
  console.log("badges", JSON.stringify(await pg.evaluate(() => MR.G.badges)), "money", await pg.evaluate(() => MR.G.money), JSON.stringify(await G()));
  // blackout: weak team vs strong wild mushroom
  await pg.evaluate(() => { MR.G.party.forEach((m) => (m.hp = 1)); MR.debug.tp("hollow", 12, 18); MR.DEBUG_NOENC = false; MR.world.map.enc.moss.rate = 1; }); await wait(500);
  await H.walk("left", 8); await H.mash(H.inBattle, 5000, "ArrowUp"); await H.battle(H.bestAttack, 90000); await H.mash(H.idle, 20000); await shot("blackout");
  console.log("after blackout", JSON.stringify(await G()), "money", await pg.evaluate(() => MR.G.money));
};
