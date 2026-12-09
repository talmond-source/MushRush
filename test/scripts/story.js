// Build 1 story: visit every new map, then run each quest script with battles auto-won, checking flags as it goes.
module.exports = async (ctx) => {
  const { pg, shot, wait } = ctx, H = require("./helpers")(ctx);
  await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom"); ["got_starter", "got_dex", "node_intro", "met_lan_ying"].forEach((f) => MR.setFlag(f));
    MR.G.party.push(MR.makeMon("chicken_woods", 60)); MR.G.rivalStarter = "honey_mushroom"; MR.G.map = "swamp"; MR.G.x = 12; MR.G.y = 9; MR.save(); });
  await wait(2500); await ctx.press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(1500);
  await pg.evaluate(() => { MR.DEBUG_NOENC = true; });
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  // 1) every new map renders
  const maps = ["swamp", "cape", "boston", "alpine", "moon", "s_station", "s_market", "s_spore", "s_tissue", "s_lagoon", "s_house", "s_arena", "b_station", "b_donut", "b_hospital", "b_genetitech", "b_harbor", "b_house", "b_arena",
    "a_longhouse", "a_healer", "a_copper", "a_tent", "a_arena", "m_dome", "m_lab", "m_core", "q_arena"];
  for (const id of maps) {
    await pg.evaluate((id) => { const w = MR.world; w.loadMap(id, 1, 1, "up"); let best = null;
      for (let y = w.mh - 2; y > 0 && !best; y--) for (let k = 0; k < w.mw && !best; k++) { const x = Math.floor(w.mw / 2) + (k % 2 ? 1 : -1) * Math.ceil(k / 2), t = w.tileAt(x, y);
        if (t && !t.solid && !w.propAt(x, y) && !w.map.warps.some((q) => q.x === x && q.y === y)) best = [x, y]; }
      w.loadMap(id, best[0], best[1], "up"); }, id);
    await wait(700); await shot("map_" + id);
  }
  // 2) quests, with battles auto-won
  await pg.evaluate(() => { const w = MR.world; w.battle = async (o) => (o.kind === "wild" ? "win" : "win"); });
  const run = async (label, code) => {
    await pg.evaluate((code) => { window.__r = "running"; (async () => { const w = MR.world; await eval(code); })().then(() => { window.__r = "done"; }, (e) => { window.__r = "ERR " + e.message; }); }, code);
    await H.mash(() => pg.evaluate(() => window.__r !== "running"), 60000);
    const r = await pg.evaluate(() => window.__r); console.log(label.padEnd(22), r);
  };
  const obj = (map, id) => `MR.world.map.objects.find((o) => o.id === "${id}")`;
  const npc = (id) => `MR.world.npcs.find((n) => n.def.id === "${id}")`;
  await run("load swamp", `w.loadMap("swamp", 25, 11, "down")`);
  await run("swamp_intro", `MR.Scripts.swamp_intro(w)`);
  await run("swamp_gate (locked)", `MR.Scripts.swamp_gate(w)`);
  for (let i = 0; i < 6; i++) await run("golden_log " + i, `MR.Scripts.golden_log(w, { arg: ${i} })`);
  console.log("swamp_clear/log props drawn", await pg.evaluate(() => [MR.flag("swamp_clear"), MR.world.props.filter((p) => p.k === "oyster_log").length]));
  await shot("swamp_cleared");
  await run("spore_quiz", `MR.Scripts.spore_quiz(w)`);
  await run("clone_lab", `MR.Scripts.clone_lab(w)`);
  console.log("party", await pg.evaluate(() => MR.G.party.map((m) => m.sp + "@" + m.lv).join(" ")));
  await pg.evaluate(() => { MR.G.badges.push("badge_native"); });
  await run("donut_owner", `MR.Scripts.donut_owner(w)`);
  await run("load donut", `w.loadMap("b_donut", 6, 8, "up")`);
  for (let i = 0; i < 3; i++) await run("mold " + i, `MR.Scripts.mold_patch(w, { arg: ${i} })`);
  await run("donut_owner 2", `MR.Scripts.donut_owner(w)`);
  await run("pharmacist", `MR.Scripts.pharmacist(w)`);
  await run("patients", `MR.Scripts.patient(w, { arg: 0 }).then(() => MR.Scripts.patient(w, { arg: 1 }))`);
  await run("load gt", `w.loadMap("b_genetitech", 9, 9, "up")`);
  await run("gt_president", `MR.Scripts.gt_president(w, ${npc("b_pres")}.def, ${npc("b_pres")})`);
  console.log("boston_tour", await pg.evaluate(() => MR.flag("boston_tour")));
  await run("load boston", `w.loadMap("boston", 19, 21, "up")`);
  await run("fern_boston", `MR.Scripts.fern_battle(w, ${npc("b_fern")}.def, ${npc("b_fern")})`);
  await pg.evaluate(() => { MR.G.badges.push("badge_helix"); });
  await run("load alpine", `w.loadMap("alpine", 24, 7, "down")`);
  await run("arrive alpine", `MR.sayAll(MR.Scripts.arrive.alpine)`);
  await run("otzi_meet", `MR.Scripts.otzi_meet(w, ${npc("a_otzi")}.def, ${npc("a_otzi")})`);
  await shot("otzi_walk");
  await run("load longhouse", `w.loadMap("a_longhouse", 7, 8, "up")`);
  await run("otzi_wife", `MR.Scripts.otzi_wife(w)`);
  await shot("longhouse");
  console.log("alpine_story", await pg.evaluate(() => MR.flag("alpine_story")));
  await pg.evaluate(() => { MR.setFlag("beat_arak"); MR.G.badges.push("badge_ember"); });
  await run("tinder_legend", `MR.Scripts.tinder_legend(w)`);
  await run("load q_cellar", `w.loadMap("q_cellar0", 5, 3, "up")`);
  await run("cellar_door", `MR.Scripts.cellar_door(w)`);
  console.log("after cellar", JSON.stringify(await H.pos())); await shot("q_arena_in"); await H.walk("down", 2); console.log("back out", JSON.stringify(await H.pos()));
  await pg.evaluate(() => { MR.G.badges.push("badge_balance"); });
  await run("load swamp", `w.loadMap("swamp", 33, 11, "right")`);
  await run("cape_gate", `MR.Scripts.cape_gate(w)`);
  await run("load cape", `w.loadMap("cape", 12, 9, "up")`);
  await run("commander", `MR.Scripts.commander(w)`);
  await run("fern_cape", `MR.Scripts.fern_battle(w, ${npc("c_fern")}.def, ${npc("c_fern")})`);
  await run("launch", `MR.Scripts.launch(w)`);
  console.log("on moon", JSON.stringify(await H.pos())); await shot("moon_arrive");
  await pg.evaluate(() => MR.setFlag("beat_reyes"));
  await run("load core", `w.loadMap("m_core", 8, 9, "up")`);
  await shot("core");
  await run("core_heart", `MR.Scripts.core_heart(w)`);
  console.log("moon_done", await pg.evaluate(() => MR.flag("moon_done")));
  console.log(errs.length ? "PAGE ERRORS:\n" + errs.join("\n") : "no page errors (story)");
};
