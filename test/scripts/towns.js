// Walk Johnston and Qingyuan by pathfinding: every door in and back out, then ride the node.
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.setFlag("got_starter"); MR.setFlag("got_dex"); MR.setFlag("node_intro");
    MR.G.party.push(MR.makeMon("chicken_woods", 8)); MR.G.map = "johnston"; MR.G.x = 6; MR.G.y = 20; MR.save(); });
  await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1000);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; });
  const visit = async (town, door, back) => {
    const p0 = await H.goto(...door); await wait(600); const p1 = await H.pos();
    const inside = p1.map !== town; await shot(p1.map);
    await H.walk("down", 1); await wait(700); const p2 = await H.pos();
    console.log(`${town} door ${door} -> ${p1.map} (${inside ? "in" : "FAILED"}) -> back ${p2.map} ${p2.x},${p2.y}`);
  };
  for (const d of [[6, 12], [17, 11], [28, 12], [29, 19], [6, 19]]) await visit("johnston", d);
  await H.goto(17, 5); await press("ArrowUp"); await wait(150); await shot("oak");
  await press("KeyZ"); await wait(1200); await press("KeyZ"); await H.mash(async () => (await H.pos()).map === "qingyuan", 15000); await H.mash(H.idle, 15000); await wait(400);
  console.log("arrived", JSON.stringify(await H.pos())); await shot("qingyuan_node");
  for (const [k, cells] of Object.entries(await pg.evaluate(() => { const o = {}; MR.MAPS.qingyuan.warps.forEach((w) => { o[w.to] = o[w.to] || [w.x, w.y]; }); return o; }))) await visit("qingyuan", cells);
};
