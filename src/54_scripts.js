// Event scripts referenced by maps (npc.script / object.script / trigger.script).
// The story here is a placeholder that exercises the engine; rewrite freely.
MR.Scripts = {
  async mom(w) {
    if (!MR.G.party.length) return MR.sayAll(["MOM: Professor Almond called for you! The BioLab is the big building just east of here.", "MOM: Don't forget, never eat anything you find in the woods!"]);
    await MR.say("MOM: You look tired. Let your mushrooms rest a while.");
    await MR.fade(1, 250); MR.healParty(); MR.Audio.sfx("heal"); await MR.Wait.ms(900); await MR.fade(0, 250);
    MR.G.healPoint = { map: "home", x: 6, y: 5 };
    await MR.say("MOM: All better! Be careful out there.");
  },

  async prof(w) {
    if (!MR.flag("got_starter")) return MR.sayAll([`PROF. ALMOND: Ah, ${MR.G.name}! Right on time.`, "PROF. ALMOND: On that table are three baskets, each with a young mushroom inside.", "PROF. ALMOND: Pick the one you'd like as your partner!"]);
    if (!MR.flag("got_dex")) return MR.Scripts.giveDex(w);
    const caught = Object.values(MR.G.dex).filter((v) => v === 2).length;
    return MR.sayAll([`PROF. ALMOND: You've caught ${caught} species so far!`, caught < 10 ? "PROF. ALMOND: Keep exploring. Hemlock Hollow is full of mossy ground where mushrooms hide." : "PROF. ALMOND: Wonderful work! You're a real field mycologist."]);
  },

  async starter(w, def, obj) {
    const id = MR.STARTERS[def.arg], sp = MR.SP[id], st = sp.stages[0];
    const c = MR.ui.add.container(0, 0).setDepth(1500);
    c.add(MR.UI.windowG(MR.ui, MR.W / 2 - 70, 30, 140, 140));
    c.add(MR.ui.add.image(MR.W / 2, 160, MR.Tex.ensure(MR.ui, `species/${id}_0_front`)).setOrigin(0.5, 1).setScale(1.2));
    const yes = await MR.ask(`Do you want ${st.name}, the young ${sp.name}? It's a ${MR.TYPES[st.types[0]].name}-type mushroom.`);
    c.destroy(); if (!yes) return;
    const m = MR.makeMon(id, 5); MR.addMon(m); MR.seen(id); MR.caught(id); MR.setFlag("got_starter"); MR.G.starter = def.arg;
    // hide all three baskets
    w.objs.filter((o) => o.def.script === "starter").forEach((o) => o.spr && o.spr.destroy()); w.objs = w.objs.filter((o) => o.def.script !== "starter");
    MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received ${st.name}!`);
    await MR.say("PROF. ALMOND: A fine choice! That mushroom will grow up as you battle together.");
    // rival picks the counter
    const fern = w.npcs.find((n) => n.def.id === "fern_lab"); if (!fern) return;
    const rivalPick = MR.STARTERS[(def.arg + 2) % 3]; MR.G.rivalStarter = rivalPick;
    await MR.say(`FERN: Then I'll take this one! ${MR.SP[rivalPick].stages[0].name}!`);
    await MR.say("FERN: Hey, let's see whose mushroom is stronger! Battle me!");
    const res = await w.battle({ kind: "trainer", foeTeam: [MR.makeMon(rivalPick, 5)], trainer: { name: "Fern", cls: "Rival", sprite: "rival", money: 100, after: ["Not bad... for a beginner!"], noBlackout: true } });
    MR.Audio.play("town");
    if (res === "win") await MR.say("FERN: Hmph! Lucky win. My mushroom just needs more practice.");
    else await MR.say("FERN: Ha! Told you mine was stronger!");
    MR.healParty();
    await MR.say("FERN: See you out on the trail! Bye, Professor Almond!");
    await w.walk(fern, ["down", "down", "down", "down", "down", "right", "right", "right"]);
    fern.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== fern); MR.setFlag("fern_lab_done");
    await MR.Scripts.giveDex(w);
  },
  async giveDex(w) {
    await MR.sayAll(["PROF. ALMOND: Take this too. It's the MUSHDEX, a field guide that fills itself in.", "PROF. ALMOND: Every species you see or catch gets recorded, with real field notes."]);
    MR.setFlag("got_dex"); MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received the MUSHDEX!`);
    MR.addItem("paper_bag", 5); await MR.say(`${MR.G.name} received 5 Paper Bags!`);
    await MR.sayAll(["PROF. ALMOND: Weaken a wild mushroom in battle, then toss a bag to catch it.", "PROF. ALMOND: Head north into Memorial Park. Good luck!"]);
  },
  async fern_lab() {
    if (!MR.flag("got_starter")) return MR.say("FERN: Professor Almond said you get first pick. So hurry up already!");
  },
  async need_starter(w) {
    await MR.say("PROF. ALMOND: Wait! Hold on!");
    await MR.sayAll(["PROF. ALMOND: Wild mushrooms live in that leaf litter. You need a partner of your own first!", "PROF. ALMOND: Come to my lab. It's the big building with the purple roof."]);
    w.player.face = "down"; await w.walk(w.player, ["down"]);
  },
  // Mycorrhizal Motion: touch a glowing node tree to travel the network.
  async node(w, def) {
    if (!MR.flag("got_dex")) return MR.sayAll(["The roots of the giant tree glow faintly, like threads of light in the soil.", "Maybe Professor Almond knows what this is."]);
    const G = MR.G; G.nodes = G.nodes || ["johnston"]; if (!G.nodes.includes(def.arg)) G.nodes.push(def.arg);
    if (!MR.flag("node_intro")) {
      MR.setFlag("node_intro");
      await MR.sayAll(["Your phone buzzes. It's Professor Almond!", "PROF. ALMOND: You found the great oak! Look closely at its roots.",
        "PROF. ALMOND: Fungi wrap tree roots and link them into huge underground networks. Trees even pass sugars and chemical signals through them.",
        "PROF. ALMOND: In a real forest, those networks reach across the woods, not across the planet. But this oak's network is... special.",
        "PROF. ALMOND: Touch the roots and the mycelium will carry you to another node tree. I call it Mycorrhizal Motion!",
        "PROF. ALMOND: Start with Qingyuan, in Zhejiang, China. It's where people first learned to grow shiitake!"]);
    }
    const all = [["johnston", "Johnston", 17, 5], ["qingyuan", "Qingyuan", 17, 4]];
    const dests = all.filter(([k]) => k !== def.arg && (k === "qingyuan" || G.nodes.includes(k)));
    if (!dests.length) return MR.say("The roots pulse softly. No other node answers yet.");
    await MR.say("The roots pulse with light. Where will the network carry you?", { keep: true });
    const i = await MR.UI.menu(MR.ui, { items: dests.map((d) => d[1].toUpperCase()).concat(["CANCEL"]), x: MR.W - 130, y: 60, w: 126 });
    MR.ui.box.hide();
    if (i < 0 || i >= dests.length) return;
    const [k, , tx, ty] = dests[i];
    MR.Audio.sfx("evolve");
    for (let n = 0; n < 2; n++) { await MR.fade(0.7, 120, 0xc8fff0); await MR.fade(0, 120, 0xc8fff0); }
    await MR.fade(1, 400, 0xc8fff0);
    w.loadMap(k, tx, ty, "down"); if (!G.nodes.includes(k)) G.nodes.push(k);
    await MR.fade(0, 500, 0xc8fff0);
    if (k === "qingyuan" && !MR.flag("seen_qingyuan")) { MR.setFlag("seen_qingyuan"); await MR.sayAll(["The roots of an ancient tree release you into misty mountain air.", "Stacks of oak logs, sprouting shiitake, lean beneath the trees. Welcome to Qingyuan!"]); }
  },
  async lan_ying() {
    if (!MR.flag("met_lan_ying")) {
      MR.setFlag("met_lan_ying");
      return MR.sayAll(["LAN YING: A forager from the network. I felt the roots stir.", "LAN YING: I tend the logs, the cellars and this pharmacy. People here have balanced remedies for centuries, the way you balance a team.",
        "LAN YING: You want to battle me? Not yet. A team is like a formula. You don't understand yours yet.", "LAN YING: Travel the network. Learn what fungi can do. When you have three badges, come back."]);
    }
    if (MR.G.badges.length < 3) return MR.say("LAN YING: Three badges. Then the cellar door opens for you.");
    return MR.say("LAN YING: You're ready. Meet me at the bottom of the Mycelium Cellars.");
  },
  async cellar_door() {
    if (MR.G.badges.length < 3) return MR.sayAll(["A round wooden door, barred and locked with bronze.", "Lan Ying keeps the key. The Cellars stay sealed until you've earned three badges."]);
    return MR.say("The bar has been lifted... but the way down isn't finished yet. (Coming in a future update!)");
  },
  async heal(w) {
    const yes = await MR.ask("RANGER: Welcome to the Ranger Station! Shall we rest and restore your mushrooms?");
    if (!yes) return MR.say("RANGER: We hope to see you again!");
    await MR.fade(0.6, 200); MR.healParty(); MR.Audio.sfx("heal"); await MR.Wait.ms(1000); await MR.fade(0, 200);
    MR.G.healPoint = (w.map.heal) || { map: "station", x: 2, y: 4 };
    await MR.say("RANGER: Your mushrooms are fully restored. Stay safe out there!");
  },
  async shop(w, def) { await MR.Screens.shop(MR.ui, def.arg); },
  async pc(w) { MR.Audio.sfx("select"); await MR.say(`${MR.G.name} opened the Specimen Cabinet.`); await MR.Screens.box(MR.ui); },
  async gift(w, def) {
    const a = def.arg;
    if (MR.flag(a.flag)) return MR.say("Happy foraging!");
    await MR.sayAll(a.text); MR.addItem(a.item, a.n); MR.setFlag(a.flag); MR.Audio.sfx("catch");
    await MR.say(`${MR.G.name} received ${a.n} ${MR.ITEMS[a.item].name}${a.n > 1 ? "s" : ""}!`);
  },
};
