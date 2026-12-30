// Reactor 4 and the E.F. Radiotroph: Pripyat skyline, the locked plant, the briefing after the Wing Badge (all eleven badges,
// Dec 30 story order), the corridor, the Lv. 91 battle (bags refused), and the KO cutscene catch. node test/play.js student reactor
module.exports = async (ctx) => {
  const { pg, shot, press, wait } = ctx, H = require("./helpers")(ctx);
  const SIX = ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield", "badge_rhizo"], ALL = SIX.concat(["badge_scarab", "badge_truffle", "badge_quarry", "badge_koji", "badge_wing"]);
  const setup = (flags, map, x, y, face, badges = SIX) => pg.evaluate(([flags, map, x, y, face, badges]) => { localStorage.clear(); MR.G = MR.newGame("Tom");
    flags.forEach((f) => MR.setFlag(f)); MR.G.badges = badges.slice();
    for (const [sp, l] of [["turkey_tail", 100], ["lions_mane", 100], ["black_mold", 100]]) MR.G.party.push(MR.makeMon(sp, l));
    MR.G.bag.wax_bag = 5; MR.G.map = map; MR.G.x = x; MR.G.y = y; MR.G.face = face; MR.save(); }, [flags, map, x, y, face, badges]);
  const boot = async () => { await pg.reload(); await wait(2500); await press("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(900); };
  const base = ["got_starter", "got_dex", "moon_done", "ch_open", "seen_chernobyl", "ch_quest", "ch_kit_found", "ch_kit", "beat_bondar", "seen_oregon", "or_heart", "eg_arrived"];
  // during the expansion: Pripyat's skyline and the locked door
  await setup(base, "pripyat", 30, 13, "right"); await boot();
  await shot("pripyat_east"); await H.goto(33, 13); await H.walk("right", 3); await wait(800); await shot("plant_arrive");
  await H.goto(14, 14); await wait(300); await shot("plant_door"); await H.walk("up", 1); await wait(600); await shot("locked"); await H.mash(H.idle, 8000);
  await H.goto(16, 15); await pg.evaluate(() => { MR.world.player.face = "right"; }); await press("KeyZ"); await wait(900); await shot("guard"); await H.mash(H.idle, 10000);
  console.log("objective before:", await pg.evaluate(() => MR.objective()));
  // after the Wing Badge: Dr. Bondar outside, then the corridor
  await setup(base.concat(["call_badge_wing"]), "pr_plant", 14, 16, "up", ALL); await boot();
  console.log("objective after:", await pg.evaluate(() => MR.objective()));
  await shot("plant_after"); await H.walk("up", 2); await wait(700);
  for (let i = 0; i < 10; i++) { await shot("brief_" + i); await press("KeyZ"); await wait(500); }
  await H.mash(H.idle, 15000); await wait(800); await shot("corridor");
  console.log("objective inside:", await pg.evaluate(() => MR.objective()), await pg.evaluate(() => MR.G.map));
  await H.goto(7, 6); await pg.evaluate(() => { MR.world.player.face = "up"; }); await press("KeyZ");
  for (let i = 0; i < 4; i++) { await wait(1300); await shot("meet_" + i); await press("KeyZ"); }
  await H.mash(H.atCmd, 20000); await wait(400); await shot("battle_start");
  console.log("foe:", await pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"), f = MR.Battle.mon(s.B, "f"); return `${f.sp} Lv${f.lvl} ${f.hp}/${f.stats.hp} ${f.moves.map((m) => m.id)} scale ${s.foeSpr.scaleX}`; }));
  // try a bag: refused
  await pg.evaluate(() => { MR.Screens.bag.last = 1; }); await press("ArrowRight"); await press("KeyZ"); await wait(800); await shot("bag"); await press("KeyZ"); await wait(600); await shot("nocatch"); await H.mash(H.atCmd, 6000);
  // weaken it, then knock it out
  await pg.evaluate(() => { const s = MR.game.scene.getScene("Battle"); MR.Battle.mon(s.B, "f").hp = 1; MR.Battle.mon(s.B, "f").moves.forEach((m) => (m.pp = 0)); });
  await H.battle(H.bestAttack, 30000, async () => {});
  await wait(100);
  console.log("after:", JSON.stringify(await pg.evaluate(() => ({ flags: { caught: MR.G.flags.ef_caught, seen: MR.G.flags.ef_seen }, party: MR.G.party.map((m) => `${m.sp}@${m.lvl}`), dex: MR.G.dex.ef_radiotroph, map: MR.G.map }))));
  await shot("after"); await H.mash(H.idle, 10000); await shot("corridor_after");
};
