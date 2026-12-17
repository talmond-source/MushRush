// Dad: home from a long field survey once you're back from the Moon. He helps any mushroom remember a move it learned by
// leveling up, for free (MR.relearnableMoves in 20_state.js). His sprite matches the player's skin tone (MR.dadSprite).
(() => {
  const S = MR.Scripts, PAGE = 5;

  S.dad = async function (w) {
    if (!MR.flag("dad_met")) {
      await MR.sayAll(["DAD: There's my explorer! Come here!",
        "DAD: I was out on a long fungus survey in the far north. No phone, no radio, just me and a whole HECK of a lot of lichen. They are a fascinating case study of how symbiosis in nature can lead to a creature stronger than the sum of its parts.",
        "DAD: Then a ranger told me a kid from Johnston flew to the Moon. I KNEW it had to be you. I came straight home."]);
      if (MR.flag("mom_gift")) await MR.say("DAD: And I hear Mom gave you my old HM Set. Good. It was gathering dust in the closet. I hung up my foraging boots a long time ago to take up my research... but I'm \"LICHEN\" it so far!");
      await MR.sayAll(["DAD: Here's something I learned in the field. A mushroom never really forgets a move. It just needs reminding. Mycelium NEVER forgets.",
        "DAD: Any move your mushrooms learned as they grew, I can help them remember. Free, of course. I'm your dad. That little punk Fern, though? $50,000 per move, minimum! BAHAHA!!!"]);
      MR.setFlag("dad_met");
    } else await MR.say("DAD: Hey, kiddo! How's the team? Those HM's helping to give you a boost?");
    if (!(await MR.ask("DAD: Want me to help a mushroom remember a move?"))) return MR.say("DAD: Okay. I'll be right here if you need me.");
    do await remind(); while (await MR.ask("DAD: Anyone else need reminding?"));
    return MR.say("DAD: Go get 'em. And listen to your mom about never eating wild mushrooms. I ignored her advice on our first date... then I had to cancel our second & third date while I was in the hospital!");
  };

  async function remind() {
    const tgt = await MR.Screens.team(MR.ui, { mode: "item", prompt: "Which mushroom should remember a move?" });
    if (tgt < 0) return;
    const m = MR.G.party[tgt], nm = MR.monName(m), list = MR.relearnableMoves(m);
    if (!list.length) return MR.say(`DAD: ${nm} remembers every move it has learned so far. Try again after it grows a little.`);
    const id = await pickMove(m, list);
    if (!id) return;
    const mv = MR.MOVES[id];
    if (m.moves.length < 4) { m.moves.push({ id, pp: mv.pp }); MR.Audio.sfx("levelup"); return MR.say(`${nm} remembered ${mv.name}!`); }
    await MR.say(`${nm} already knows four moves.`);
    if (await MR.ask(`Forget a move to make room for ${mv.name}?`)) {
      const tb = MR.ui.box; tb.c.setDepth(1000); tb.show(); tb.set("Which move should be forgotten?");
      const i = await MR.UI.menu(MR.ui, { items: m.moves.map((s) => MR.MOVES[s.id].name).concat(["KEEP ALL"]), x: MR.W - 170, y: MR.H - 60 - 5 * 18 - 16, w: 166, depth: 1200 });
      tb.hide();
      if (i >= 0 && i < m.moves.length) {
        const old = MR.MOVES[m.moves[i].id].name; m.moves[i] = { id, pp: mv.pp };
        await MR.say(`1, 2, and... Poof! ${nm} forgot ${old}.`); MR.Audio.sfx("levelup"); return MR.say(`And... ${nm} remembered ${mv.name}!`);
      }
    }
    return MR.say(`${nm} did not learn ${mv.name}.`);
  }

  // five moves to a page (the menu has no scrolling), with the move's type on the right and its description in the box
  async function pickMove(m, list) {
    const tb = MR.ui.box || (MR.ui.box = new MR.UI.TextBox(MR.ui)); let page = 0;
    const pages = Math.ceil(list.length / PAGE);
    for (;;) {
      const here = list.slice(page * PAGE, page * PAGE + PAGE);
      const items = here.map(({ id }) => ({ label: MR.MOVES[id].name, right: MR.MOVES[id].type ? MR.TYPES[MR.MOVES[id].type].name : "Normal" }));
      if (pages > 1) items.push({ label: `MORE (${page + 1}/${pages})` });
      items.push({ label: "CANCEL" });
      tb.c.setDepth(1000); tb.show();
      const k = await MR.UI.menu(MR.ui, { items, x: MR.W - 214, y: 4, w: 210, depth: 1200,
        onMove: (j) => tb.set(j < here.length ? moveLine(here[j]) : j === here.length && pages > 1 ? "See more moves." : `Which move should ${MR.monName(m)} remember?`) });
      tb.hide();
      if (k >= 0 && k < here.length) return here[k].id;
      if (pages > 1 && k === here.length) { page = (page + 1) % pages; continue; }
      return null;
    }
  }
  function moveLine({ id, lvl }) {
    const mv = MR.MOVES[id], pow = mv.cat === "X" ? "" : mv.eff.ohko ? " One-hit KO." : mv.pow > 1 ? ` Power ${mv.pow}.` : "";
    return `Lv. ${lvl}.${pow} ${mv.desc}`;
  }

  // a word from Mom at the end of the Moon trip, so players know to go home
  const ending = S.ending;
  S.ending = async function (w) { await ending.apply(this, arguments); if (!MR.flag("dad_met")) await MR.say("MOM (phone): Oh, and come home soon, sweetie. Someone's here who REALLYYYYY wants to see you!"); };
})();
