// Dad at home after the Moon: hidden before, there after; intro, move reminder (paged list, forget a move), skin tone match.
module.exports = async (ctx) => {
  const { pg, shot, key, wait } = ctx, H = require("./helpers")(ctx);
  const setup = (moon) => pg.evaluate((moon) => { localStorage.clear(); MR.G = MR.newGame("Tom"); MR.G.skin = 2; ["got_starter", "got_dex", "mom_gift"].concat(moon ? ["moon_done"] : []).forEach((f) => MR.setFlag(f));
    MR.G.badges = ["badge_native", "badge_helix", "badge_ember", "badge_balance"];
    MR.G.party.push(MR.makeMon("black_mold", 60), MR.makeMon("chicken_woods", 40)); MR.G.map = "home"; MR.G.x = 9; MR.G.y = 6; MR.G.face = "up"; MR.save(); }, moon);
  const boot = async () => { await pg.reload(); await wait(2500); await key("Enter"); await wait(500); await H.mash(() => pg.evaluate(() => MR.game.scene.isActive("World")), 20000); await wait(800); };
  await setup(false); await boot();
  console.log("before the Moon, Dad shown:", await pg.evaluate(() => MR.world.npcs.some((n) => n.def.id === "dad")));
  await setup(true); await boot();
  console.log("after the Moon, Dad shown:", await pg.evaluate(() => MR.world.npcs.some((n) => n.def.id === "dad")), "sprite:", await pg.evaluate(() => MR.world.npcs.find((n) => n.def.id === "dad").sprite));
  await shot("home_with_dad");
  const said = () => pg.evaluate(() => MR.ui.box && MR.ui.box.c.visible ? MR.ui.box.l1.str + " " + MR.ui.box.l2.str : "");
  const until = async (re, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await said(); if (re.test(s)) return s; await key("KeyZ", 40); await wait(250); } return null; };
  await key("KeyZ"); await wait(900); await shot("dad_intro_1");
  await key("KeyZ"); await wait(900); await shot("dad_intro_2");
  await until(/HM Set/); await wait(700); await shot("dad_hm_line");
  await until(/help a mushroom remember/); await wait(800); await shot("dad_ask");
  await key("KeyZ"); await wait(900); await shot("team_pick");
  const before = await pg.evaluate(() => ({ moves: MR.G.party[0].moves.map((m) => m.id), relearn: MR.relearnableMoves(MR.G.party[0]).map((x) => x.id) }));
  console.log("Radiotroph moves:", JSON.stringify(before));
  await key("KeyZ"); await wait(900); await shot("move_list_p1");
  await key("ArrowDown"); await wait(300); await key("ArrowDown"); await wait(300); await shot("move_list_desc");
  for (let i = 0; i < 3; i++) { await key("ArrowDown"); await wait(250); } await key("KeyZ"); await wait(700); await shot("move_list_p2");
  await key("KeyZ"); await wait(700);              // pick the first move on page 2
  await until(/Forget a move/); await wait(600); await key("KeyZ"); await wait(700); await shot("forget_menu");
  await key("KeyZ"); await wait(600);              // forget the first move
  await until(/remembered/); await wait(600); await shot("remembered");
  await until(/Anyone else/); await wait(600); await key("ArrowDown"); await wait(200); await key("KeyZ"); await wait(600);
  await until(/Go get/); await wait(500); await shot("dad_bye");
  await H.mash(H.idle, 8000);
  console.log("after:", JSON.stringify(await pg.evaluate(() => MR.G.party[0].moves.map((m) => m.id))), "dad_met:", await pg.evaluate(() => MR.flag("dad_met")));
  // second visit: short greeting, then NO
  await key("KeyZ"); await wait(900); await shot("dad_again");
  await H.mash(H.idle, 8000, "KeyX");
};
