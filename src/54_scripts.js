// Event scripts referenced by maps (npc.script / object.script / trigger.script).
// The story here is a placeholder that exercises the engine; rewrite freely.
MR.Scripts = {
  async mom(w) {
    // Secret: the SECOND time you talk to Mom she hands over Dad's old gear.
    if (MR.flag("talked_mom") && !MR.flag("mom_gift")) await MR.Scripts.momGift(w);
    MR.setFlag("talked_mom");
    if (!MR.G.party.length) return MR.sayAll(["MOM: Professor Almond called for you! The Rhode Island BioLab is the big building with the glass roof.", "MOM: Don't forget, NEVER eat anything you find in the woods!"]);
    await MR.say("MOM: You look exhausted; have you been getting enough sleep?! Let you & your mushrooms rest a while.");
    await MR.fade(1, 250); MR.healParty(); MR.Audio.sfx("heal"); await MR.Wait.ms(900); await MR.fade(0, 250);
    MR.G.healPoint = { map: "home", x: 6, y: 5 };
    await MR.say("MOM: All better! Be careful out there.");
  },

  async momGift(w) {
    await MR.sayAll(["MOM: Oh! Before you go... come here a second.", "MOM: Your dad was a forager too, you know. He told me he wanted you to have his old gear."]);
    MR.setFlag("mom_gift");
    MR.G.bag.paper_bag = Math.max(1, MR.G.bag.paper_bag || 0); MR.G.bag.trail_mix = Math.max(1, MR.G.bag.trail_mix || 0); MR.G.bag.dad_hms = 1;
    MR.Audio.sfx("catch");
    await MR.say(`${MR.poss(MR.G.name)} Paper Bags will never run out!`);
    await MR.say(`${MR.poss(MR.G.name)} Trail Mix will never run out!`);
    await MR.say(`${MR.G.name} received Dad's HM Set!`);
    await MR.sayAll(["MOM: That supply of paper bags is bottomless, and I'll keep the trail mix supplied. Wax Bags and Wicker Baskets you'll have to buy at the mart, though!",
      "MOM: Dad's HM Set has three techniques any mushroom can learn: Haunted Spores, Hyphae Hammer and Biosynthesis.",
      "MOM: Open your BAG and USE it to teach them. It never runs out. Don't tell anyone, okay?"]);
  },

  async prof(w) {
    if (!MR.flag("got_starter")) return MR.say(`PROF. ALMOND: Ah, ${MR.G.name}! Right on time.`);
    if (!MR.flag("got_dex")) return MR.Scripts.giveDex(w);
    const caught = Object.values(MR.G.dex).filter((v) => v === 2).length;
    if (await MR.Scripts.profRewards(w, caught)) return;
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
    await MR.say("PROF. ALMOND: A fine choice! That mushroom will grow up as you battle together. You two will do amazing things together!");
    // rival picks the counter
    const fern = w.npcs.find((n) => n.def.id === "fern_lab"); if (!fern) return;
    const rivalPick = MR.STARTERS[(def.arg + 2) % 3]; MR.G.rivalStarter = rivalPick;
    await MR.say(`FERN: Then I'll take this one! ${MR.SP[rivalPick].stages[0].name}!`);
    await MR.say("FERN: Hey, YOU! Let's see whose mushroom is stronger! Battle me, YOU WIMP!");
    const res = await w.battle({ kind: "trainer", foeTeam: [MR.makeMon(rivalPick, 5)], trainer: { name: "Fern", cls: "Rival", sprite: "rival", money: 100, after: ["Not bad... for a beginner!"], noBlackout: true } });
    MR.Audio.play("town");
    if (res === "win") await MR.say("FERN: Hmph! Lucky win. My mushroom just needs more practice. You will never achieve victory against me again!");
    else await MR.say("FERN: Ha! Told you mine was stronger!");
    MR.healParty();
    await MR.say("FERN: See you out on the trail! Adiós, Professor Almond!");
    await w.walk(fern, ["down", "down", "down", "down", "down", "right", "right", "right"]);
    fern.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== fern); MR.setFlag("fern_lab_done");
    await MR.Scripts.giveDex(w);
  },
  async giveDex(w) {
    await MR.sayAll(["PROF. ALMOND: Take this too. It's the MUSHDEX, a field guide that fills itself in.", "PROF. ALMOND: Every species you see or catch gets recorded, with real field notes."]);
    MR.setFlag("got_dex"); MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received the MUSHDEX!`);
    MR.addItem("paper_bag", 5); await MR.say(`${MR.G.name} received 5 Paper Bags! Use these to catch wild fungi!`);
    MR.addItem("exp_share", 1); await MR.say(`${MR.G.name} received the Exp. Share!`);
    await MR.say("PROF. ALMOND: With the Exp. Share on, every mushroom in your party earns full Exp. from each battle.");
    await MR.sayAll(["PROF. ALMOND: Weaken a wild mushroom in battle, then toss a bag to catch it.", "PROF. ALMOND: Now go find the great oak at the north end of town and touch its roots. You'll see why... It's worth the surprise! Good luck!"]);
  },
  async fern_lab() {
    if (!MR.flag("fern_lab_done")) return MR.say("FERN: Next time a slime mold attacks, I'm doing the rescuing! I would've saved Professor in half the time...");
  },
  // ---------------- Opening (after Hoenn's "save the professor") ----------------
  async need_starter(w) {
    await MR.sayAll(["That trail leads into Memorial Park; it's a treasure trove for hunting fungi!", "Mom said Professor Almond was looking for you. Better stop by the BioLab first."]);
    w.player.face = "down"; await w.walk(w.player, ["down"]);
  },
  async lab_empty(w) {
    MR.setFlag("heard_prof");
    await MR.say("The BioLab is quiet. Professor Almond isn't here...");
    // you walk in a little way, and the assistant walks over from her bench and stands beside you, facing you, before she talks
    // (two rows in from the door, so the text box doesn't cover the two of you)
    const a = w && w.npcs.find((n) => n.def && n.def.id === "aide"), p = w && w.player;
    if (a && p) {
      await w.walk(p, ["up", "up"]);
      const tx = p.x + 1, ty = p.y, dirs = [];
      for (let y = a.y; y < ty; y++) dirs.push("down");
      for (let y = a.y; y > ty; y--) dirs.push("up");
      for (let x = a.x; x > tx; x--) dirs.push("left");
      for (let x = a.x; x < tx; x++) dirs.push("right");
      await w.walk(a, dirs);
      w.faceTo(a, p); w.faceTo(p, a);
    }
    await MR.sayAll([`ASSISTANT: Oh! You must be ${MR.G.name}. The Professor was expecting you!`,
      "ASSISTANT: After last night's rain he ran out to Memorial Park to check the leaf litter for new mushrooms. He's a bit impulsive... This happens every few days.", "ASSISTANT: That was hours ago. Could you go find him? He kinda gets lost in his own world; who knows what he's gotten himself into now. The park is north of town, past the top-left corner."]);
  },
  async aide() {
    if (!MR.flag("prof_saved")) { MR.setFlag("heard_prof"); return MR.sayAll(["ASSISTANT: The Professor went to Memorial Park, north of town. He should have been back by now..."]); }
    return MR.sayAll(["ASSISTANT: We sort every specimen by its life stage: button, young, mature.", "ASSISTANT: Same species, same DNA. It just grows up!"]);
  },
  async prof_rescue(w) {
    const prof = w.npcs.find((n) => n.def.id === "p_prof"); if (!prof) return;
    const foeId = "dog_vomit_slime", foeLv = 2;
    // the wild slime mold, bobbing right behind him
    const slime = w.add.image(prof.x * 16 + 8, (prof.y - 1) * 16 + 16, MR.Tex.ensure(w, `species/${foeId}_0_front`)).setOrigin(0.5, 1).setDepth((prof.y - 1) * 16 + 16);
    slime.setScale(22 / slime.width); const bob = w.tweens.add({ targets: slime, y: slime.y - 3, duration: 260, yoyo: true, repeat: -1 });
    MR.Audio.sfx("bump"); await MR.say("PROF. ALMOND: H-help! SOMEBODY, HELP MEEEEEEEE!");
    prof.face = "down"; w.setFrame(prof, 0);
    await MR.sayAll([`PROF. ALMOND: ${MR.G.name}! Is that you? Thank goodness! PLEASE DON'T TELL THE LAB THIS IS HAPPENING AGAIN!`, "PROF. ALMOND: A wild Dog Vomit Slime Mold oozed out of the leaf pile and it won't let me go!",
      "PROF. ALMOND: My field bag! I dropped it by the trail. There are three young mushrooms inside. Grab one, quick!"]);
    await w.walk(w.player, w.player.x > 11 ? ["up", "left"] : ["up"]); w.player.face = "left"; w.setFrame(w.player, 0);
    await MR.say("You open the Professor's field bag. Three little baskets are tucked inside!");
    let pick = -1;
    while (pick < 0) {
      const i = await MR.UI.menu(MR.ui, { items: MR.STARTERS.map((id) => MR.SP[id].stages[0].name.toUpperCase()), x: MR.W - 160, y: 40, w: 156, cancel: false });
      const id = MR.STARTERS[i], sp = MR.SP[id], st = sp.stages[0];
      const c = MR.ui.add.container(0, 0).setDepth(1500);
      c.add(MR.UI.windowG(MR.ui, MR.W / 2 - 70, 30, 140, 140));
      c.add(MR.ui.add.image(MR.W / 2, 160, MR.Tex.ensure(MR.ui, `species/${id}_0_front`)).setOrigin(0.5, 1).setScale(1.2));
      const yes = await MR.ask(`Use ${st.name}, the young ${sp.name}? It's a ${MR.TYPES[st.types[0]].name}-type mushroom.`);
      c.destroy(); if (yes) pick = i;
    }
    const id = MR.STARTERS[pick], m = MR.makeMon(id, 5); MR.addMon(m); MR.seen(id); MR.G.starter = pick;
    const bag = w.objs.find((o) => o.def.id === "prof_bag"); if (bag) { bag.spr && bag.spr.destroy(); w.objs = w.objs.filter((o) => o !== bag); }
    MR.Audio.sfx("select"); await MR.say(`Go! ${MR.SP[id].stages[0].name}!`);
    const res = await w.battle({ kind: "wild", foeTeam: [MR.makeMon(foeId, foeLv)], noRun: true, noBlackout: true });
    bob.stop(); slime.destroy(); MR.Audio.play(w.map.music); MR.healParty();
    if (res !== "win" && res !== "caught") await MR.say("The slime mold loses interest and oozes back into the leaves.");
    MR.setFlag("prof_saved"); MR.setFlag("got_starter"); MR.caught(id);
    prof.face = "right"; w.setFrame(prof, 0);
    await MR.sayAll(["PROF. ALMOND: Whew... Thank you! That was close.", "PROF. ALMOND: Slime molds aren't even fungi, you know. They just look like them. It was only hungry for the bacteria in my leaf sample!",
      `PROF. ALMOND: And you and that ${MR.SP[id].stages[0].name} worked together like you'd been partners for years.`, "PROF. ALMOND: Come back to the lab with me. There's something I want to give you, now that you have shown you are more than worthy of being a forager!"]);
    await MR.fade(1, 400);
    w.loadMap("lab", 10, 8, "up");
    const p2 = w.npcs.find((n) => n.def.id === "prof"); if (p2) { p2.face = "down"; w.setFrame(p2, 0); }
    await MR.fade(0, 400);
    await MR.sayAll([`PROF. ALMOND: ${MR.G.name}, that ${MR.SP[id].stages[0].name} seems to like you. I'd like you to keep it as your partner.`, "PROF. ALMOND: Every forager needs a mushroom they can count on."]);
    MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received ${MR.SP[id].stages[0].name}!`);
    await MR.Scripts.fernArrives(w, pick);
  },
  async fernArrives(w, pick) {
    const fern = w.npcs.find((n) => n.def.id === "fern_lab"); if (!fern) return MR.Scripts.giveDex(w);
    const rivalPick = MR.STARTERS[(pick + 2) % 3]; MR.G.rivalStarter = rivalPick;
    await MR.sayAll(["FERN: Professor! I heard you got chased by a slime mold!", `FERN: Wait, ${MR.G.name} saved you? And got a partner mushroom out of it? No fair!`,
      `PROF. ALMOND: Ha! Don't worry, Fern. There are two more in my field bag. Take your pick.`, `FERN: Yes! I'll take ${MR.SP[rivalPick].stages[0].name}!`, "FERN: Let's see whose mushroom is stronger! Battle me!"]);
    const res = await w.battle({ kind: "trainer", foeTeam: [MR.makeMon(rivalPick, 5)], trainer: { name: "Fern", cls: "Rival", sprite: "rival", money: 100, after: ["Not bad... for a beginner!"], noBlackout: true } });
    MR.Audio.play("town");
    await MR.say(res === "win" ? "FERN: Hmph! Lucky win. My mushroom just needs more practice." : "FERN: Ha! Told you mine was stronger!");
    MR.healParty();
    await MR.say("FERN: See you out on the trail! Bye, Professor Almond!");
    await w.walk(fern, ["down", "down", "down", "down", "down", "right", "right", "right"]);
    fern.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== fern); MR.setFlag("fern_lab_done");
    await MR.Scripts.giveDex(w);
  },
  // Mycorrhizal Motion: touch a glowing node tree to travel the network.
  async node(w, def) {
    if (!MR.flag("got_dex")) return MR.sayAll(["The roots of the giant tree glow faintly, like threads of light in the soil.", "Maybe Professor Almond knows what this is."]);
    const G = MR.G; G.nodes = G.nodes || ["johnston"]; if (!G.nodes.includes(def.arg)) G.nodes.push(def.arg);
    if (!MR.flag("node_intro")) {
      MR.setFlag("node_intro");
      await MR.sayAll(["Your phone buzzes. It's Professor Almond!", "PROF. ALMOND: You found the great oak! Look closely at its roots.",
        "PROF. ALMOND: Fungi wrap tree roots and trade water and minerals for the tree's sugars. Their threads can link many trees together underground in what scientists like to call the \"WOOD-WIDE WEB!\"",
        "PROF. ALMOND: Scientists are still arguing about how much trees share with each other through those links. It's a big open question!",
        "PROF. ALMOND: In a real forest, those networks reach across the woods, not across the planet. But this oak's network is... magical.",
        "PROF. ALMOND: Touch the roots and the mycelium will carry you to another node tree. I call it Mycorrhizal Motion!",
        "PROF. ALMOND: Start with Qingyuan, in Zhejiang, China. It's where people first learned to grow shiitake!"]);
    }
    const all = [["johnston", "Johnston", 17, 5], ["qingyuan", "Qingyuan", 17, 4], ["swamp", "Cypress Landing", 12, 9], ["boston", "Boston", 18, 5], ["alpine", "Ötztal", 24, 7]].concat((MR.NODE_EXTRA || []).map((d) => d.slice(0, 4)));   // later chapters add towns in MR.NODE_EXTRA
    const open = { johnston: true, qingyuan: true, swamp: MR.flag("met_lan_ying"), boston: MR.G.badges.includes("badge_native"), alpine: MR.G.badges.includes("badge_helix") };
    (MR.NODE_EXTRA || []).forEach((d) => { open[d[0]] = !!d[4](); });
    const dests = all.filter(([k]) => k !== def.arg && (open[k] || G.nodes.includes(k)));
    if (!dests.length) return MR.say("The roots pulse softly. No other node answers yet.");
    await MR.say("The roots pulse with light. Where will the network carry you?", { keep: true });
    const i = await MR.UI.menu(MR.ui, { items: dests.map((d) => d[1].toUpperCase()).concat(["CANCEL"]), y: 40 });   // width fits the longest town name
    MR.ui.box.hide();
    if (i < 0 || i >= dests.length) return;
    const [k, , tx, ty] = dests[i];
    MR.Audio.sfx("evolve");
    for (let n = 0; n < 2; n++) { await MR.fade(0.7, 120, 0xc8fff0); await MR.fade(0, 120, 0xc8fff0); }
    await MR.fade(1, 400, 0xc8fff0);
    w.loadMap(k, tx, ty, "down"); if (!G.nodes.includes(k)) G.nodes.push(k);
    await MR.fade(0, 500, 0xc8fff0);
    if (MR.Scripts.arrive[k] && !MR.flag("seen_" + k)) { MR.setFlag("seen_" + k); if (k === "alpine") { w.cameras.main.shake(1200, 0.008); MR.Audio.sfx("superhit"); } await MR.sayAll(MR.Scripts.arrive[k]); }
    if (k === "qingyuan" && !MR.flag("seen_qingyuan")) { MR.setFlag("seen_qingyuan"); await MR.sayAll(["The roots of an ancient tree release you into misty mountain air.", "Stacks of oak logs, sprouting shiitake, lean beneath the trees. Welcome to Qingyuan!"]); }
    await MR.Scripts.afterTravel(w, k);
  },
  async lan_ying() {
    if (!MR.flag("met_lan_ying")) {
      MR.setFlag("met_lan_ying");
      return MR.sayAll(["LAN YING: Hi! You came through the old tree? Professor Almond texted me you might show up. I'm Lan Ying. I run this pharmacy.",
        "LAN YING: My grandmother taught me the old remedies, then pharmacy school taught me how to test them. I need both to be an effective doctor.",
        "LAN YING: I also lead the Mycelium Cellars. You want a battle? Not just yet, bud. A team is like a prescription: the right mix, at the right strength.",
        "LAN YING: Travel the network and learn what fungi can do. Come back with three badges. And stop by between badges. I like hearing what you find!"]);
    }
    if (await MR.Scripts.lanYingVisit()) return;
    if (MR.Scripts.badges3() < 3) return MR.say(`LAN YING: Three badges opens the cellar door. You have ${MR.Scripts.badges3()}. You've got this!`);
    if (MR.G.badges.includes("badge_balance")) return MR.say(MR.flag("moon_done") ? "LAN YING: You went to the Moon and came back. My grandmother wants to meet you. She was kind of a fangirl for the Apollo missions... You'll be her new hero!" : "LAN YING: The Moon is waiting. Pack some first aid, and call me when you land.");
    return MR.say("LAN YING: Three badges! You're ready. I'll meet you at the bottom of the Mycelium Cellars.");
  },
  async cellar_door(w) {
    if (MR.Scripts.badges3() < 3) return MR.sayAll(["A round wooden door, barred and locked with bronze.", "Lan Ying keeps the key. The Cellars stay sealed until you've earned three badges."]);
    await MR.say("The bar has been lifted. Cool air rises from the dark below...");
    const rows = MR.MAPS.q_arena.rows, my = rows.findIndex((r) => r.includes("E")), mx = rows[my].indexOf("E");
    MR.Audio.sfx("door"); await MR.fade(1, 250); w.loadMap("q_arena", mx, my - 1, "up"); await MR.fade(0, 250);
  },
  async heal(w) {
    const night = MR.isNight(), items = ["REST", night ? "REST TILL MORNING" : "REST TILL NIGHT", "CANCEL"];
    await MR.say("RANGER: Welcome to the Ranger Station! Shall we rest and restore your mushrooms?", { keep: true });
    const i = await MR.UI.menu(MR.ui, { items, x: MR.W - 166, y: 40, w: 162 }); MR.ui.box.hide();
    if (i < 0 || i === 2) return MR.say("RANGER: We hope to see you again!");
    await MR.fade(i === 1 ? 1 : 0.6, 250); MR.healParty(); MR.Audio.sfx("heal");
    if (i === 1) { const real = MR.realNight(); MR.G.clock = night ? (real ? "day" : null) : (real ? null : "night"); if (w.updateTint) w.updateTint(); }
    await MR.Wait.ms(i === 1 ? 1400 : 1000); await MR.fade(0, 250);
    MR.G.healPoint = (w.map.heal) || { map: "home", x: 6, y: 5 };
    if (i === 1) return MR.say(night ? "RANGER: Good morning! Your mushrooms are fully restored. The day mushrooms are back out." :
      "RANGER: The sun has set and your mushrooms are fully restored. Night mushrooms like Jack-o'-Lantern and Bitter Oyster are out now!");
    await MR.say("RANGER: Your mushrooms are fully restored. Stay safe out there!");
  },
  async shop(w, def) {
    const greet = { j_shop: "Welcome to Johnston Outfitters! Bags, snacks and field kits.", q_market: "Good morning! Fresh from the morning market. What do you need?",
      s_market: "Hey there! Stock up before you head into the swamp.", boston: "Supplies! Get your foraging supplies here!",
      alpine: "I trade goods from over the mountains. I'll take your strange coins, too. What do you want?" };
    await MR.Screens.shop(MR.ui, def.arg, greet[w.map.id]);
  },
  async pc(w) { MR.Audio.sfx("select"); await MR.say(`${MR.G.name} opened the Specimen Cabinet.`); await MR.Screens.box(MR.ui); },
  async gift(w, def) {
    const a = def.arg;
    if (MR.flag(a.flag)) return MR.say("Happy foraging!");
    await MR.sayAll(a.text); MR.addItem(a.item, a.n); MR.setFlag(a.flag); MR.Audio.sfx("catch");
    await MR.say(`${MR.G.name} received ${a.n} ${MR.ITEMS[a.item].name}${a.n > 1 ? "s" : ""}!`);
  },

  // ===================================== Build 1: the four towns and the Moon =====================================
  badges3: () => ["badge_native", "badge_helix", "badge_ember"].filter((b) => MR.G.badges.includes(b)).length,
  arrive: {
    swamp: ["Hot, wet air and the hum of insects. Spanish moss hangs from the cypress trees. You are on Florida's Space Coast, by the Indian River Lagoon!", "Wait... bright yellow mushrooms are growing on every fallen log. Welcome to Cypress Landing, Florida!"],
    boston: ["The roots of an old elm release you onto a city lawn. Red brick, church bells and falling leaves.", "Welcome to Boston, Massachusetts!"],
    alpine: ["The network twists... and keeps twisting... A blast of snow, wind and cosmic energy! The ground shakes under your feet.", "The storm clears. Your phone buzzes.", "PROF. ALMOND: Your signal's coming from the Ötztal Alps, but the date stamp says about 3300 BCE. That's 5,300 years ago!",
             "PROF. ALMOND: That portal must be a rift in time. My field team followed your signal; they've set up a tent nearby. Stay safe!",
             "Cold mountain air. Smoke rises from roofs. This is the Copper Age."],
  },
  async stepBack(w) { const back = { up: "down", down: "up", left: "right", right: "left" }[w.player.face] || "down"; await w.walk(w.player, [back]); },
  async exhibit(w, def) { await MR.say(def.arg); },
  async heal_free(w, def) { if (def.arg) await MR.say(def.arg); await MR.fade(0.6, 200); MR.healParty(); MR.Audio.sfx("heal"); await MR.Wait.ms(800); await MR.fade(0, 200); await MR.say("Your mushrooms are fully restored!"); },
  removeHidden(w, flag) {
    w.objs.filter((o) => o.def.hideIf === flag).forEach((o) => o.spr && o.spr.destroy()); w.objs = w.objs.filter((o) => o.def.hideIf !== flag);
    (w.props || []).filter((p) => p.hideIf === flag || (w.map.props.find((q) => q.hideIf === flag && q.x === p.x && q.y === p.y))).forEach((p) => p.spr.destroy());
    w.props = (w.props || []).filter((p) => !w.map.props.find((q) => q.hideIf === flag && q.x === p.x && q.y === p.y));
  },
  async wildSeries(w, list) { for (const [sp, lv] of list) { const r = await w.battle({ kind: "wild", foeTeam: [MR.makeMon(sp, lv)] }); MR.Audio.play(w.map.music); if (r === "lose" || r === "run") return false; } return true; },
  // ---------------- Florida ----------------
  async swamp_intro() {
    if (!MR.flag("swamp_intro")) { MR.setFlag("swamp_intro"); return MR.sayAll([
      "RANGER: Whoa, you came out of the mangrove roots! You must be the trainer Professor Almond called about.",
      "RANGER: See all that yellow? Golden oyster mushrooms. They're native to East Asia and sold in home grow kits.",
      "RANGER: A grow-kit company dumped its spent kits out here. The spores escaped, and now golden oysters are on every log, crowding out our native wood-decay fungi. It's an ecological disaster!",
      "RANGER: Marisol, our master cultivator, sealed her Fruiting Tunnels until the logs are cleared. Six logs. Can you help?"]); }
    const n = [0, 1, 2, 3, 4, 5].filter((i) => MR.flag("slog" + i)).length;
    return MR.say(n >= 6 ? "RANGER: All six logs are clean! Marisol's bunker is open now. Thank you!" : `RANGER: ${n} of 6 logs cleared. The big one by the bunker is the worst. Save it for last!`);
  },
  async golden_log(w, def) {
    const i = def.arg;
    if (!MR.G.party.length) return MR.say("Bright yellow mushrooms cover the whole log.");
    if (i === 5 && [0, 1, 2, 3, 4].some((k) => !MR.flag("slog" + k))) return MR.sayAll(["This log is crawling with golden oysters. A whole swarm!", "Better clear the smaller logs first."]);
    await MR.say(i === 5 ? "The whole log shivers. A swarm of golden oysters bursts out!" : "Golden oysters cling to the log. One of them stirs!");
    const ok = await MR.Scripts.wildSeries(w, i === 5 ? [["golden_oyster", 18], ["golden_oyster", 19], ["golden_oyster", 20]] : [["golden_oyster", 13 + i]]);
    if (!ok) return;
    MR.setFlag("slog" + i); MR.Scripts.removeHidden(w, "slog" + i); MR.Audio.sfx("select");
    await MR.say("You pulled the golden oysters off the log and bagged them for the trash, not the compost, so the spores can't spread.");
    if ([0, 1, 2, 3, 4, 5].every((k) => MR.flag("slog" + k))) { MR.setFlag("swamp_clear"); await MR.say("Somewhere nearby, a heavy steel door clanks open."); }
  },
  async swamp_gate(w) { await MR.sayAll(["The steel door is sealed. A note is taped to it:", "\"Fruiting Tunnels closed until the golden oyster logs are cleared. -M.\""]); await MR.Scripts.stepBack(w); },
  async spore_quiz() {
    if (MR.flag("parasol_ask") && !MR.flag("parasol_print")) return MR.Scripts.parasol_print();
    await MR.sayAll(["NATURALIST: Welcome to the Spore Print Workshop!", "NATURALIST: Set a cap gills-down on paper that's half black and half white, cover it, and wait a few hours.",
      "NATURALIST: The spores drop and leave a print. Its color helps you identify the mushroom: white, cream, pink, brown, purple-brown or black."]);
    if (MR.flag("spore_quiz")) return MR.say("NATURALIST: Pink oysters drop a pale pinkish print. Write that in your field notes!");
    await MR.say("NATURALIST: Quiz time! Which of these helps you tell mushrooms apart?", { keep: true });
    const i = await MR.UI.menu(MR.ui, { items: ["CAP SIZE ONLY", "A SPORE PRINT", "THE WEATHER"], x: MR.W - 150, y: 40, w: 146 }); MR.ui.box.hide();
    if (i !== 1) return MR.say("NATURALIST: Not quite! The spore print is one of the best clues. Try again anytime.");
    MR.setFlag("spore_quiz"); MR.addItem("wax_bag", 3); MR.Audio.sfx("catch"); await MR.say(`Correct! ${MR.G.name} received 3 Wax Bags!`);
  },
  async clone_lab() {
    await MR.sayAll(["MYCOMANIAC: Welcome to the clean room! Here's how you clone a mushroom.",
      "MYCOMANIAC: Flame the scalpel. Split a fresh mushroom and cut a tiny piece of clean tissue from the inside, where no spores or dirt have touched it.",
      "MYCOMANIAC: Drop it on sterile agar and seal the plate. It grows out as mycelium that's a genetic copy of that mushroom.",
      "MYCOMANIAC: Rush it, and a green mold spore lands on the plate and takes over. Sterile technique is the whole game!"]);
    if (MR.flag("got_pink")) return MR.say("MYCOMANIAC: How's your Pink Oyster? Native to Florida, so it's safe to grow here!");
    const m = MR.makeMon("pink_oyster", 16); const where = MR.addMon(m); MR.seen("pink_oyster"); MR.caught("pink_oyster"); MR.setFlag("got_pink"); MR.Audio.sfx("catch");
    await MR.say(`MYCOMANIAC: Here, I cloned a native Pink Oyster this morning. Take it! ${MR.G.name} received a Pink Oyster${where === "box" ? " (sent to the Specimen Cabinet)" : ""}!`);
  },
  // ---------------- Boston ----------------
  async donut_owner(w) {
    const done = [0, 1, 2].every((i) => MR.flag("bmold" + i));
    if (MR.flag("donut_clean")) return MR.say("DUNCAN: Leak fixed, walls cleaned. We reopen tomorrow! Coffee's on me for all your help pal.");
    if (!done) return MR.sayAll(["DUNCAN: Sorry, we're closed. Mold in the walls!", "DUNCAN: Mold grows wherever water collects. Could you help get it out of the store? Check the corners."]);
    MR.setFlag("donut_clean");
    await MR.sayAll(["DUNCAN: You got it all! I found the problem, too: a leaky pipe behind the wall. All fixed now!", "DUNCAN: There's no medicine that fixes a moldy building. You remove the mold and fix the water that feeds it.",
      "DUNCAN: But my plumber says spores drifted into the hospital next door. Some patients there have weak immune systems. Please check on them at Commonwealth General!"]);
    MR.addItem("energy_bar", 3); MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received 3 Energy Bars!`);
  },
  async mold_patch(w, def) {
    if (!MR.G.party.length) return MR.say("A fuzzy patch of mold. It smells musty.");
    await MR.say("A fuzzy patch of mold spreads across the wall... and puffs out a cloud of spores! EW!");
    if (!(await MR.Scripts.wildSeries(w, [[def.arg === 2 ? "citric_mold" : "green_mold", 22 + def.arg]]))) return;
    MR.setFlag("bmold" + def.arg); MR.Scripts.removeHidden(w, "bmold" + def.arg); await MR.say("You scrubbed the patch clean.");
  },
  async pharmacist() {
    if (!MR.flag("donut_clean")) return MR.sayAll(["PHARMACIST: We've had patients with weak immune systems come down with a fungal infection from mold spores.",
      "PHARMACIST: Antifungal drugs are tricky. Fungi are eukaryotes, like us, so most of their cell parts match ours. A drug that hurts them can hurt us too.",
      "PHARMACIST: Until we find where the spores are coming from, more patients could get sick."]);
    if (!MR.flag("got_antifungal")) { MR.setFlag("got_antifungal"); MR.Audio.sfx("catch"); return MR.sayAll(["PHARMACIST: The donut shop next door? That explains it; these two are both regulars there. Thank you!",
      "PHARMACIST: This antifungal targets ergosterol, a molecule in fungal cell membranes that our own cells don't use.", `${MR.G.name} received the ANTIFUNGAL!`,
      "PHARMACIST: Please bring it to the two patients in the ward."]); }
    return MR.say(MR.flag("boston_ready") ? "PHARMACIST: Both patients are recovering. The president of Genetitech wants to meet you!" : "PHARMACIST: The patients are in the beds on each side of the room.");
  },
  async patient(w, def) {
    const f = "bpat" + def.arg;
    const two = def.arg === 1;   // each patient has their own lines
    if (MR.flag(f)) return MR.say(two ? "PATIENT: My grandkids are visiting tomorrow. I'll be out of this bed by then!" : "PATIENT: I'm feeling much better. Thank you!");
    if (!MR.flag("got_antifungal")) return MR.say(two ? "PATIENT: I'm on medicine that keeps my immune system low, after a transplant. Mold spores that most people shrug off made me sick." : "PATIENT: *cough* The doctors say it's a fungal infection. From mold spores, of all things.");
    MR.setFlag(f); MR.Audio.sfx("heal"); await MR.say(two ? "You delivered the antifungal. PATIENT: Thank you, dear. Funny to think this medicine started with a fungus too." : "You delivered the antifungal. PATIENT: Thank you. I already feel a little stronger.");
    if (MR.flag("bpat0") && MR.flag("bpat1")) { MR.setFlag("boston_ready"); await MR.say("Your phone buzzes. A message from Genetitech: \"The president would like to meet you at our HQ.\""); }
  },
  async gt_president(w, def, npc) {
    if (!MR.flag("boston_ready")) return MR.say("PRESIDENT: Not now, please. I am far too busy to chat with a kid. We have a mold crisis at the hospital next door.");
    await MR.sayAll(["PRESIDENT: Wait... YOU?! You're the trainer who traced the hospital outbreak to a leaky donut shop... I'm impressed! Welcome to Genetitech!", "PRESIDENT: I'm Dr. Vale. I run Genetitech, and I'm also Boston's gym leader.",
      "PRESIDENT: Fungi can make us sick, and fungi can make us well. Look around: penicillin, transplant drugs, statins, even plastic-eating fungus.",
      "DR. VALE: My gym is in the old T tunnels under the city. Meet me at the bottom, and we'll see what your team is made of."]);
    MR.setFlag("boston_tour"); npc.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== npc);
  },
  async boston_gate(w) { await MR.sayAll(MR.flag("boston_ready") ? ["The old subway entrance is chained shut.", "Maybe the people at Genetitech HQ know how to get in."] : ["The old subway entrance is chained shut. A sign shows a mushroom emblem: private property."]); await MR.Scripts.stepBack(w); },
  async fern_battle(w, def, npc) {
    const a = def.arg, lv = a.lv, sp = MR.G.rivalStarter || "honey_mushroom";
    await MR.sayAll(a.text);
    const team = lv < 40 ? [MR.makeMon("oyster", lv - 2), MR.makeMon("turkey_tail", lv - 2), MR.makeMon(sp, lv)] : [MR.makeMon("pink_oyster", lv - 3), MR.makeMon("lions_mane", lv - 2), MR.makeMon("hemlock_reishi", lv - 2), MR.makeMon(sp, lv)];
    const res = await w.battle({ kind: "trainer", foeTeam: team, trainer: { name: "Fern", cls: "Rival", sprite: "rival", money: lv * 40, after: [a.after || "Argh! Again?!"], noBlackout: true } });
    MR.Audio.play(w.map.music);
    await MR.sayAll(res === "win" ? (a.win || ["FERN: You're getting really good. I'll catch up, you'll see!"]) : (a.lose || ["FERN: Ha! Better luck next time!"]));
    MR.healParty(); MR.setFlag(a.flag); npc.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== npc);
    if (a.flag === "fern_cape_done") { const lc = w.map.npcs.find((n) => n.id === "c_fern_lc"); if (lc && !w.npcs.some((n) => n.def === lc)) w.npcs.push(Object.assign(w.makeActor(lc.sprite, lc.x, lc.y, lc.dir), { def: lc, home: [lc.x, lc.y], wanderT: 9 })); }
  },
  // ---------------- Otzi's village ----------------
  async otzi_meet(w, def, npc) {
    if (!MR.flag("otzi_met")) {
      MR.setFlag("otzi_met");
      await MR.sayAll(["The man is wrapped in grass and fur, with a copper axe and a bow at his side.", "ÖTZI: You came out of the glowing stones too? Strange... I understand your words. The stones must be speaking for us.",
        "ÖTZI: I am Ötzi. I was crossing the high pass when the light swallowed me. I woke up here in the woods, so close to home, but I cannot see the path.",
        "ÖTZI: In my belt pouch I carry tinder fungus and flint to make fire, and birch fungus on leather strips for when I am sick. Every traveler should.",
        "ÖTZI: My village is just across the stream. Will you lead me home? My eyes are still full of that light from your stone portal turning on."]);
    }
    if (!(await MR.ask("Lead Ötzi home to his family's house?"))) return MR.say("ÖTZI: I will rest here a little longer, then.");
    await MR.say("ÖTZI: Lead the way. I will follow your steps.");
    MR.setFlag("otzi_found"); MR.G.follower = { sprite: "otzi", id: "otzi" };
    const f = w.makeActor("otzi", npc.x, npc.y, npc.face); npc.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== npc); w.follower = f;
  },
  async otzi_arrive(w) {   // trigger on the step in front of the longhouse door
    if (!w.follower || MR.G.follower?.id !== "otzi") return;
    const f = w.follower, p = w.player;
    await MR.say("ÖTZI: My house! I can smell the fire from here.");
    await w.walk(p, ["right"]); p.face = "left"; w.setFrame(p, 0); await MR.Wait.until(() => !f.moving);
    await w.walk(f, ["up"]); f.spr.destroy(); w.follower = null; MR.G.follower = null; MR.setFlag("otzi_home");
    await MR.say("Ötzi ducks into the house. You hear a shout of joy from inside!");
  },
  async otzi_wife() {
    if (!MR.flag("otzi_home")) return MR.sayAll(["WOMAN: My husband went over the high pass to trade. He should have been home long ago.", "WOMAN: The mountains are cruel in the cold season... You must go save him, PLEASE!"]);
    if (MR.flag("alpine_story")) return MR.say("WOMAN: The portal is calm now. You are always welcome at our fire.");
    MR.setFlag("alpine_story");
    await MR.sayAll(["WOMAN: You brought him home! The whole village is gathering. Come, come!", "The villagers sing and dance in a circle around the glowing stones. The portal's swirling slows... and steadies.",
      "PROF. ALMOND (on the phone): The rift just stabilized! The network has a permanent node here now. Amazing!"]);
    await MR.fade(1, 500);
    try {
      await MR.Cutscene.legend(["The village elder raises her arms. \"Sit. I will show you the story the mushrooms tell.\" The fire flickers into pictures...",
        "More than 400 million years ago, fungi partnered with the roots of the first land plants, helping them survive out of the water.",
        "In Scotland, rocks about 407 million years old still hold fungi preserved inside some of the earliest land plants.",
        "Around 420 to 375 million years ago, Prototaxites towers stood up to 8 meters tall, long before the dinosaurs. Scientists still debate whether it was truly a fungus.",
        "66 million years ago an asteroid struck. Forests died, and the fossil record shows a fungal spike: fungi boomed as they broke down & recycled the dead world.",
        "Then came people. Ötzi's tinder fungus and birch fungus. Yeast for bread and beer. And one day, as your scientist friend tells me, penicillin.",
        "The pictures fade. The elder smiles. \"The chief hunter will see you in the ice caves now. You are now and forever a friend of this village.\""]);
    } catch (e) { console.error(e); }
    MR.ui.fadeRect.setAlpha(1); await MR.fade(0, 500);
  },
  async otzi_home() {
    if (MR.flag("alpine_story") && !MR.flag("fire_kit")) return MR.Scripts.otzi_kit();
    return MR.sayAll(["ÖTZI: Home, warm, and my family safe. Thank you, friend.", "ÖTZI: My copper axe came from far to the south, traded hand to hand over the mountains. Our coppersmith says the ore there is the best.",
      "ÖTZI: Our chief hunter guards the ice caves at the top of the valley. He watches how people treat the mushrooms of the mountain."]);
  },
  async alpine_gate(w) { await MR.sayAll(["A hunter blocks the ice cave: \"Only friends of the village may enter the deep ice.\""]); await MR.Scripts.stepBack(w); },
  async arak_door(w) {   // after Chief Arak's badge: the ice behind him splits open onto the Ember Temple
    w.cameras.main.shake(900, 0.006); MR.Audio.sfx("superhit");
    await MR.sayAll(["CRACK! The ice wall behind Chief Arak splits open...", "Warm orange light spills out of a hidden doorway!"]);
    await MR.fade(1, 300); const p = w.player; w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 300);
    await MR.say("CHIEF ARAK: Go. The ember-keeper has waited a long time for someone who treats mushrooms kindly.", { face: "chief_hunter" });
    if (!MR.flag("arak_jar")) { MR.setFlag("arak_jar"); MR.addItem("spore_jar", 1); MR.Audio.sfx("catch"); await MR.sayAll(["CHIEF ARAK: Take this too. A sealed jar that holds even the wildest spores.", `${MR.G.name} received a Spore Jar!`], { face: "chief_hunter" }); }
  },
  async locked_door(w, o) { MR.Audio.sfx("bump"); await MR.say((o && o.arg) || "The door is locked."); },
  async birch_note() { await MR.sayAll(["An old birch, rooted in a ring of stones. Its white bark peels like paper.", "Ötzi carried this fungus on his belt. Its dried flesh catches a spark and smolders for hours."]); },
  async tinder_legend(w) {
    if (!MR.flag("fire_kit")) return MR.sayAll(["On the old birch, a hoof-shaped bracket sits dark and cold.", "It looks like it's waiting for a spark. Ötzi always carried a fire kit..."]);
    await MR.sayAll(["On the old birch, a hoof-shaped bracket sits dark and cold.", `${MR.G.name} strikes Ötzi's flint against the pyrite. Sparks jump onto the tinder fungus...`]);
    for (let n = 0; n < 3; n++) { await MR.fade(0.5, 90, 0xff8a2a); await MR.fade(0, 90, 0xff8a2a); }
    w.cameras.main.shake(700, 0.006); MR.Audio.sfx("superhit");
    await MR.sayAll(["The ember catches! The whole bracket glows like a coal.", "The Tinder Polypore stirs!"]);
    const r = await w.battle({ kind: "wild", foeTeam: [MR.makeMon("tinder_polypore", 40)] }); MR.Audio.play(w.map.music);
    if (r === "lose" || r === "run") return;
    if (r === "caught") { MR.setFlag("tinder_done"); MR.Scripts.removeHidden(w, "tinder_done"); return; }
    await MR.say("The ember dims to a quiet glow and settles back into the birch bark. Strike another spark when you're ready.");
  },
  // ---------------- Cape Canaveral and the Moon ----------------
  async cape_gate(w) {
    const n = MR.G.badges.length;
    if (n >= 4) {
      await MR.sayAll(["A tall chain-link gate blocks the boardwalk. A speaker on the gate post crackles.", "GUARD: Hold on there, kiddo! Let me see those badges... Native, Helix, Ember, Balance. All four!"]);
      MR.setFlag("cape_open"); MR.Audio.sfx("door");
      const pr = (w.props || []).find((p) => p.k === "cape_gate");
      if (pr) { pr.spr.setTexture(MR.Tex.ensure(w, "props/cape_gate_open")); pr.spr.setScale((pr.w * 16) / pr.spr.width); pr.pass = true; }
      return MR.sayAll(["The padlock clicks and the gate swings open!", "GUARD: Cape Canaveral is straight ahead. The commander's expecting you."]);
    }
    await MR.sayAll(["A tall chain-link gate blocks the boardwalk. Rocket towers rise far beyond it, and the smell of jet fuel wafts past you.", "A speaker on the gate post crackles.",
      `GUARD: Launch site's closed to visitors. Come back with all four badges and I might let you through. You have ${n}.`]);
    await MR.Scripts.stepBack(w);
  },
  async commander() {
    if (!MR.flag("commander_ok")) { MR.setFlag("commander_ok"); return MR.sayAll(["COMMANDER: You must be the trainer with four badges. Professor Almond briefed me on everything.",
      "COMMANDER: In the 1960s, a secret program built a fungal research base on the Moon. We were researching radiotrophic fungi for an advantage in the Cold War. They shut it down and left the cultures behind.",
      "COMMANDER: Those radio messages you've been hearing on your phone? Our dishes picked them up too. They're coming from the Moon.",
      "COMMANDER: Fifty years later, our telescopes see the domes glowing. Something up there is still growing, and maybe someone. We fly at your word.",
      "COMMANDER: The rocket's on the pad. Climb aboard when you're ready."]); }
    return MR.say("COMMANDER: Rocket's fueled. Climb aboard when you're ready!");
  },
  async launch(w) {
    if (!MR.flag("commander_ok")) return MR.say("A towering rocket. You should talk to the commander first.");
    if (!(await MR.ask("Board the rocket for the Moon?"))) return;
    if (MR.flag("fern_cape_done")) await MR.sayAll(["FERN (radio): Launch Control to rocket. Fern here. Dad says I can do the countdown!", "FERN (radio): Ten, nine, eight, seven, six, five, four, three, two, one... LIFTOFF!"]);
    await MR.fade(1, 400);
    try { await MR.Cutscene.rocket(); } catch (e) { console.error(e); }   // never strand the player on a black screen
    MR.ui.fadeRect.setAlpha(1);
    w.loadMap("moon", 17, 20, "up"); await MR.fade(0, 500);
    if (!MR.flag("seen_moon")) { MR.setFlag("seen_moon"); await MR.sayAll(["Grey dust. Black sky. Earth hangs over the horizon.", "Inside the domes, something glows purple and teal..."]);
      if (MR.flag("fern_cape_done")) await MR.say("FERN (radio): You made it! Okay, I'm officially jealous. Go find out who's been calling!"); }
    await MR.Scripts.stowaway(w, "moon");
  },
  async commander_moon(w) {
    await MR.say("COMMANDER: I'll keep the lander warm. Rest up first.");
    MR.healParty(); MR.Audio.sfx("heal"); MR.G.healPoint = { map: "moon", x: 18, y: 20 };
    if (await MR.ask("COMMANDER: Ready to head back to Earth?")) { await MR.fade(1, 400); w.loadMap("cape", 17, 7, "down"); await MR.fade(0, 400); }
  },
  async core_heart(w) {
    const again = MR.flag("moon_done");
    await MR.sayAll(again ? ["The Radiotroph pulses softly around the old reactor. It senses you again!"] : ["A huge black fungus wraps the old reactor, pulsing with a faint purple glow.",
      "It's the Radiotroph, a melanin-rich fungus. It seems to grow better near radiation, and scientists think its dark melanin helps it use that energy. It senses you!"]);
    const r = await w.battle({ kind: "wild", foeTeam: [MR.makeMon("black_mold", 50)] }); MR.Audio.play(w.map.music);
    if (r === "lose" || r === "run") return;
    if (r === "caught") { MR.setFlag("radiotroph_caught"); MR.Scripts.removeHidden(w, "radiotroph_caught"); }
    if (again) return r === "caught" ? null : MR.say("The Radiotroph settles back around the reactor. It will still be here.");
    MR.setFlag("moon_done");
    await MR.Scripts.ending(w, r === "caught");
  },
};