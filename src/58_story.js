// Story spine added in 1.0.2: phone calls after each badge, the radio signal from the Moon, Fern's arc,
// Lan Ying's visits, Dr. Reyes's notebook, side quests, leader rematches and the ending.
Object.assign(MR.Scripts, {
  // ---------------- phone calls after each badge ----------------
  async afterBadge(w, b) {
    const calls = {
      badge_native: {
        prof: ["PROF. ALMOND: The Native Badge! Marisol doesn't hand those out easily.",
          "PROF. ALMOND: Those golden oysters taught you something big. A mushroom can be tasty and pretty and still cause trouble in the wrong place. Where a species lives matters.",
          "PROF. ALMOND: The network should open a path to Boston now. Good luck!"],
        mom: ["MOM: Honey! Did you eat anything you found?", "MOM: Not even one golden oyster? Good. I'm proud of you."] },
      badge_helix: {
        prof: ["PROF. ALMOND: The Helix Badge! Mold made those patients sick, and a drug that targets fungi made them better.",
          "PROF. ALMOND: Fungi can harm and fungi can heal. Remember that one, it's on the test. Kidding! Mostly.",
          "PROF. ALMOND: The network is reaching somewhere strange now. Somewhere very old. Be careful."],
        mom: ["MOM: Boston! Did you eat anything you found?", "MOM: ...Not even a dough-nut? Sweetie, you're allowed to eat the dough-nut."] },
      badge_ember: {
        prof: ["PROF. ALMOND: The Ember Badge, from 5,300 years ago! Ötzi's people really knew their fungi: tinder fungus for fire, birch polypore for medicine.",
          "PROF. ALMOND: That's three badges. Lan Ying should be ready for you in Qingyuan."],
        mom: ["MOM: Your professor says you went back in TIME? Did you eat anything back there?", "MOM: Not even the einkorn bread? I don't know what that is, but good. Come home safe."] },
      badge_balance: {
        prof: ["PROF. ALMOND: Four badges! The gate to Cape Canaveral will open for you now. It's at the east end of Cypress Landing.",
          "PROF. ALMOND: And that voice on the radio... I think you're about to find out who's been calling."],
        mom: ["MOM: Professor Almond says you're going to SPACE?!", "MOM: Did you... no. Just don't eat anything on the Moon either. Dinner's at six when you get back."] },
    }, c = calls[b]; if (!c || MR.flag("call_" + b)) return;
    MR.setFlag("call_" + b);
    MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!"); await MR.sayAll(c.prof);
    MR.Audio.sfx("select"); await MR.say("Your phone rings again. It's Mom."); await MR.sayAll(c.mom);
  },

  // ---------------- after every trip through the network ----------------
  async afterTravel(w, k) {
    if (!MR.flag("boot_brush") && k !== "johnston") {
      MR.setFlag("boot_brush");
      await MR.sayAll(["A little post stands by the roots, with a stiff brush hanging from it. The sign says:", "\"BRUSH YOUR BOOTS. Spores and soil hitch rides to new forests.\""]);
    }
    await MR.Scripts.stowaway(w, k);
    await MR.Scripts.moonSignal(w);
  },
  // a golden oyster keeps hitching rides on your boot, all the way to the Moon
  async stowaway(w, where) {
    const lines = {
      boston: ["Something tickles your ankle... A tiny golden oyster is stuck to your boot! It hitched a ride from Florida.", "You pull it off and bag it for the trash. Maybe brush your boots next time."],
      alpine: ["Wait. ANOTHER golden oyster on your boot? This one just traveled 5,300 years into the past.", "Into the trash bag it goes. History is safe."],
      moon: ["You look down. A golden oyster is stuck to your space boot.", "...It came all the way to the Moon. You have to respect that. Into the sealed trash bag it goes."],
    };
    if (!lines[where] || !MR.flag("swamp_clear") || MR.flag("stow_" + where)) return;
    if (where === "moon" && !MR.flag("stow_boston")) return;
    MR.setFlag("stow_" + where); await MR.sayAll(lines[where]);
  },
  // a radio voice leaks into the network, one piece after each badge
  async moonSignal(w) {
    const G = MR.G, h = G.sigHeard || 0;
    if (h >= 4 || h >= G.badges.length || MR.flag("moon_done")) return;   // the mystery is solved once you've been to the Moon
    G.sigHeard = h + 1;
    const parts = [
      ["Your phone hisses with static. A faint voice cuts through:", "VOICE: \"...Biodome to Houston... cultures stable... over...\"",
        "PROF. ALMOND (phone): Did you hear that too? An old radio signal is leaking into the fungal network. I'll try to trace it."],
      ["Static again. The same voice, fainter:", "VOICE: \"...is anyone receiving... Houston, please respond...\"",
        "PROF. ALMOND (phone): Whoever it is, they're using 1960s radio codes. And the signal comes and goes on a cycle of about 27 days. That number feels familiar..."],
      ["The static crackles. The voice sounds tired:", "VOICE: \"...she's growing toward the reactor... I can't leave her here...\"",
        "PROF. ALMOND (phone): 27.3 days! That's how long the Moon takes to orbit the Earth. The signal is coming from the Moon!"],
      ["One last burst of static:", "VOICE: \"...please... is someone out there...\"",
        "PROF. ALMOND (phone): Someone is still up there. The commander at Cape Canaveral has a rocket ready. We're going to answer that call."],
    ];
    MR.Audio.sfx("bump"); await MR.sayAll(parts[h]);
  },

  // ---------------- Fern's story ----------------
  async fern_egg(w, def, npc) {
    await MR.sayAll(["FERN: Oh, hey! Look what I found under the oaks. A perfect little white puffball!", "FERN: I'm taking it home. Puffballs are edible, right?"]);
    const cut = await MR.ask("Ask Fern to slice it in half first?");
    await MR.sayAll([cut ? "FERN: Fine, fine. Professor Almond always says that too." : "FERN: Hmm... Professor Almond always says to cut them in half first. Okay.",
      "Fern slices the little white ball from top to bottom.", "Inside is the outline of a tiny mushroom: a cap, gills and a stem, all wrapped up like a baby in a blanket.",
      "That's not a puffball. It's a Destroying Angel button, still inside its egg-like sac. It's one of the deadliest mushrooms in North America.",
      "A real puffball is solid white all the way through, like a marshmallow.", "FERN: ...I was going to EAT that.", "FERN: New rule. I never eat a wild mushroom unless an expert checks it first. Thanks. I owe you one."]);
    MR.setFlag("fern_egg_done");
    await w.walk(npc, ["up", "up"]); npc.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== npc);
  },
  async fern_goldens(w, def, npc) {
    await MR.sayAll(["FERN: Hey! Look at all these golden oysters! They're so pretty.", "FERN: I'm bagging a bunch to grow in my closet back home. Endless, free & fancy mushrooms for Dad to cook at dinner time!"]);
    const tell = await MR.ask("Should you remind Fern that golden oysters are invasive? And that is a REALLY bad idea?");
    if (!tell) return MR.say("FERN: Hmm, but are they really okay to take home? Maybe I should ask someone.");
    await MR.sayAll([`${MR.G.name} explains: golden oysters came from grow kits, and their spores escaped into the wild. Now they crowd out native fungi.`,
      "FERN: Wait. So if I grow them at home and the spores get out, they could spread there too?", "FERN: People have already found them in the wild in lots of US states. ...Okay. Trash bag, not compost.",
      "FERN: Don't tell anyone I almost started an invasion in my closet."]);
    MR.setFlag("fern_swamp_done");
    await w.walk(npc, ["left", "left"]); npc.spr.destroy(); w.npcs = w.npcs.filter((n) => n !== npc);
  },
  async fern_dad() {
    if (MR.flag("moon_done")) return MR.say("FERN'S DAD: You brought a scientist home from the Moon. Fern hasn't stopped talking about it. Neither have I!");
    if (MR.flag("fern_cape_done")) return MR.say("FERN'S DAD: She's up at the radio desk. First time I've seen her sit still for an hour.");
    return MR.sayAll(["FERN'S DAD: Hi there! I'm Fern's dad. I work in Launch Control.", "FERN'S DAD: She's been waiting here all week to battle you. She talks about you nonstop. Don't tell her I said that."]);
  },
  async fern_launch_control() {
    if (MR.flag("moon_done")) return MR.sayAll(["FERN: You did it! You actually did it!", "FERN: I'm still going to beat you someday. Just so you know."]);
    return MR.sayAll(["FERN: Dad let me sit at the radio desk! I'll be your voice from Earth.", "FERN: Don't do anything up there I wouldn't do."]);
  },

  // ---------------- Lan Ying's visits between badges ----------------
  async lanYingVisit() {
    const visits = [
      { b: "badge_native", q: "Why did golden oysters spread so fast in Florida?", items: ["THEY'RE NATIVE", "SPORES FROM GROW KITS", "THE HEAT"], a: 1,
        yes: "LAN YING: Right! People bought the kits, and the spores escaped. A good product in the wrong place.", item: "first_aid", n: 2 },
      { b: "badge_helix", q: "Penicillin came from which kind of fungus?", items: ["A MOLD", "A MUSHROOM", "A YEAST"], a: 0,
        yes: "LAN YING: Yes! A Penicillium mold. Half the medicines on my shelves started with someone being curious about fungi.", item: "antidote", n: 2 },
      { b: "badge_ember", q: "What did Ötzi carry to start fires?", items: ["TINDER FUNGUS", "BIRCH POLYPORE", "SHIITAKE"], a: 0,
        yes: "LAN YING: Correct! The birch polypore was for medicine. The tinder fungus caught the spark. Smart guy.", item: "energy_bar", n: 3 },
    ];
    const v = visits.find((x) => MR.G.badges.includes(x.b) && !MR.flag("ly_" + x.b)); if (!v) return false;
    await MR.say("LAN YING: You're back! Another badge? Okay, pop quiz. I ask everyone.");
    await MR.say("LAN YING: " + v.q, { keep: true });
    const i = await MR.UI.menu(MR.ui, { items: v.items, x: MR.W - 196, y: 40, w: 192 }); MR.ui.box.hide();
    if (i !== v.a) { await MR.say("LAN YING: Not quite! Think it over and come back. I'll ask again."); return true; }
    MR.setFlag("ly_" + v.b); await MR.say(v.yes);
    MR.addItem(v.item, v.n); MR.Audio.sfx("catch");
    await MR.say(`LAN YING: Here, take these for the road. ${MR.G.name} received ${v.n} ${MR.ITEMS[v.item].name}${v.n > 1 ? "s" : ""}!`);
    return true;
  },

  // ---------------- Memorial Park night walk ----------------
  async night_walk() {
    if (!MR.isNight()) return MR.sayAll(["RANGER: I lead night walks in Memorial Park. Some mushrooms glow in the dark; we call this BIOLUMINESCENCE.",
      "RANGER: Rest at a Ranger Station and pick REST TILL NIGHT, then come find me here."]);
    await MR.sayAll(["RANGER: You came! Look down at that stump. See the faint green glow?", "RANGER: That's foxfire. Jack-o'-Lantern and Bitter Oyster mushrooms make their own light, called bioluminescence.",
      "RANGER: Nobody is sure why. Some scientists think the glow attracts insects that carry spores around."]);
    if (MR.flag("night_walk")) return;
    MR.setFlag("night_walk"); MR.addItem("wax_bag", 3); MR.Audio.sfx("catch"); await MR.say(`RANGER: Thanks for coming out for a night hunt. ${MR.G.name} received 3 Wax Bags!`);
  },

  // ---------------- Cypress Landing side quests ----------------
  async photo_kid() {
    const caught = Object.values(MR.G.dex).filter((v) => v === 2).length;
    await MR.say("KID: I post mushroom photos I take to a community science app. Real scientists use them to map where every species lives!");
    if (MR.flag("photo_done")) return MR.say("KID: Your photos are on the map now. A scientist in Brazil liked one! FunGuy67 commented from Australia!");
    if (caught < 20) return MR.say(`KID: Catch 20 different species and let me photograph them! You have ${caught}.`);
    MR.setFlag("photo_done"); MR.addItem("wicker", 3); MR.Audio.sfx("catch");
    await MR.sayAll(["KID: Whoa, 20 species! Hold still... Photoshoot time! *click click click*", `KID: Thanks! I'm totally gonna go viral with these! Take some gifts as a thank you. ${MR.G.name} received 3 Wicker Baskets!`]);
  },
  async parasol_lady() {
    if (MR.flag("parasol_done")) return MR.say("WOMAN: I dug up every green-spored parasol on my lawn. My dog says thank you too for preventing a big tummy ache!");
    if (MR.flag("parasol_print")) {
      MR.setFlag("parasol_done"); MR.addItem("antidote", 2); MR.Audio.sfx("catch");
      return MR.sayAll(["WOMAN: A GREEN spore print? And it's the most common poisonous mushroom people eat in North America?", "WOMAN: I almost made it for dinner. Thank you!", `${MR.G.name} received 2 Antidotes!`]);
    }
    MR.setFlag("parasol_ask");
    return MR.sayAll(["WOMAN: A big white mushroom popped up on my lawn. White cap with brown scales, white gills underneath.", "WOMAN: It looks just like a parasol mushroom. Those are good to eat, right?",
      "WOMAN: Could you ask at the Spore Print Workshop here in town? I'll wait. I'm not touching it till I know."]);
  },
  async parasol_print() {
    MR.setFlag("parasol_print");
    await MR.sayAll(["NATURALIST: A lawn mushroom with white gills and a scaly cap? Let's make a spore print. That's the best test.", "A few hours later...",
      "NATURALIST: Look at that. The print is green!", "NATURALIST: That's Chlorophyllum molybdites, the green-spored parasol. It looks a lot like edible parasols, but it makes people very sick.",
      "NATURALIST: It's the poisonous mushroom people eat most often in North America. The green spore print gives it away. Go tell her, before she spends a night over the toilet; or worse!"]);
  },

  // ---------------- Ötztal ----------------
  async prof_tent() {
    if (MR.flag("otzi_home")) return MR.sayAll(["PROF. ALMOND: Ötzi is home with his family. I don't fully understand time rifts, but I know a happy ending when I see one.",
      "PROF. ALMOND: The chief hunter's ice caves are at the top of the village. Rest here first if you need to."]);
    if (MR.flag("prof_tent")) return MR.say("PROF. ALMOND: The lost man is in the woods east of the bridge. Bring him home!");
    MR.setFlag("prof_tent");
    await MR.sayAll(["PROF. ALMOND: You made it! Welcome to the Rift Field Station.", "PROF. ALMOND: This valley is high in the Alps, near today's border between Austria and Italy. Italians call this region South Tyrol.",
      "PROF. ALMOND: My team says a man is lost in the woods east of the bridge. Wrapped in fur and grass, carrying a copper axe and a pouch of fungi...",
      `PROF. ALMOND: ${MR.G.name}... I think that's Ötzi. The Iceman.`,
      "PROF. ALMOND: In 1991, hikers found his body in the ice, high on a mountain pass. He died up there about 5,300 years ago, and the glacier kept him safe ever since.",
      "PROF. ALMOND: Scientists learned so much from him. His last meal had ibex meat and einkorn wheat. Pollen in his stomach says it was late spring or early summer.",
      "PROF. ALMOND: In our history, he never made it home. But here, the rift set him down near his village.", "PROF. ALMOND: Maybe this time, he can get home."]);
  },
  async otzi_kit() {
    MR.setFlag("fire_kit"); MR.Audio.sfx("catch");
    await MR.sayAll(["ÖTZI: Friend, wait. You walk far, and the nights are cold. Take my fire kit.", "ÖTZI: A flint and a lump of pyrite to strike sparks, and tinder fungus to catch them. Strike over the tinder, then blow gently.",
      `${MR.G.name} received Ötzi's Fire Kit!`, "ÖTZI: The hunters say a LEGENDARY tinder fungus sleeps behind the ice in the Ember Temple. Maybe your spark can wake it from its deep slumber."]);
  },
  async arak_post(w, def) {
    const lead = MR.MAPS.a_arena.npcs.find((n) => n.id === "aa_leader");
    if (MR.flag("moon_done") && lead) return MR.Scripts.rematch(w, lead, def.sprite);
    return MR.sayAll(["CHIEF ARAK: The ice door is open. The ember-keeper waits in the temple beyond.", "CHIEF ARAK: My people have carried its fire across these mountains for a thousand winters."]);
  },

  // ---------------- leader rematches after the Moon ----------------
  async rematch(w, def, sprite) {
    const tr = def.trainer;
    if (!(await MR.ask(`${tr.name.toUpperCase()}: You saved the Moon base! I've been training too. Want a rematch?`))) return MR.say(`${tr.name.toUpperCase()}: Anytime. I'll be here.`);
    MR.Audio.play("gym");
    const team = tr.team.map(([sp, lv]) => MR.makeMon(sp, lv + 15));
    const res = await w.battle({ kind: "trainer", foeTeam: team, trainer: { name: tr.name, cls: tr.cls, sprite: sprite || def.sprite, money: (tr.money || 2000) + 1500, after: tr.after } });
    MR.Audio.play(w.map.music);
    if (res === "win") await MR.say(`${tr.name.toUpperCase()}: You're even stronger than before. Come back anytime!`);
  },

  // ---------------- Dr. Reyes's notebook ----------------
  async note_page(w, def) {
    const pages = [
      "\"Johnston, 1962. Found my first turkey tail on a fallen oak today. I'm going to study fungi forever. -E. Reyes\"",
      "\"Qingyuan, 1964. The log farmers soak shiitake logs in cold water to wake them up. A sudden shock tells the mycelium it's time to fruit.\"",
      "\"Florida, 1965. NASA wants fungi for the Moon. Fungi can't make food from light, but they can turn waste back into food and soil.\"",
      "\"Boston, 1966. Signed the papers today. I can't tell anyone where I'm going. Not even Mom.\"",
      "\"Training in the Alps, 1967. Dark, melanin-rich fungi survive cold, UV and radiation up here. Perfect for the Moon.\" (How did this page fall through the rift?)",
      "\"Cape Canaveral, 1968. Launch day! Packed six cultures and one notebook. I've lost pages everywhere already.\"",
    ];
    const i = def.arg; MR.setFlag("note" + i); MR.Scripts.removeHidden(w, "note" + i); MR.Audio.sfx("select");
    const n = [0, 1, 2, 3, 4, 5].filter((k) => MR.flag("note" + k)).length;
    await MR.sayAll([`You found a torn notebook page! (${n} of 6)`, pages[i]]);
    if (n === 6 && !MR.flag("notes_all")) { MR.setFlag("notes_all"); await MR.sayAll(["That's every page of Dr. Reyes's notebook!", "The last page has a note: \"Final film log stored in the Lab Module.\""]); }
  },
  async reyes_last_log() {
    await MR.sayAll(["An old film reel is tucked behind a panel. You thread it into the projector.", "[FILM LOG, 1971, DR. REYES] They're bringing everyone home tomorrow. I'm staying with the cultures.",
      "[FILM LOG] If anyone ever finds my notebook... the Radiotroph isn't dangerous. She's just doing what fungi always do. She's surviving.", "The film flaps off the reel."]);
  },

  // ---------------- Professor Almond's rewards ----------------
  async profRewards(w, caught) {
    const total = Object.keys(MR.SP).length;
    if (caught >= 50 && !MR.flag("starters_gift")) {
      MR.setFlag("starters_gift");
      await MR.sayAll([`PROF. ALMOND: ${caught} species! That's real fieldwork.`, "PROF. ALMOND: I've been raising the two mushrooms you didn't pick from my field bag. They should go with someone who'll take them places."]);
      for (const id of MR.STARTERS) if (MR.G.dex[id] !== 2) { const where = MR.addMon(MR.makeMon(id, 25)); MR.seen(id); MR.caught(id); MR.Audio.sfx("catch"); await MR.say(`${MR.G.name} received ${MR.SP[id].name}${where === "box" ? " (sent to the Specimen Cabinet)" : ""}!`); }
      return true;
    }
    if (caught >= total && !MR.flag("dex_cert")) {
      MR.setFlag("dex_cert"); MR.Audio.sfx("evolve");
      await MR.sayAll([`PROF. ALMOND: Every species in the MushDex. All ${total}. I... need to sit down.`, `${MR.G.name} received the MushDex Completion Certificate!`,
        "PROF. ALMOND: Scientists think there may be millions of fungus species, and only about 150,000 have names. So, see you out there?"]);
      return true;
    }
    return false;
  },

  // ---------------- the ending ----------------
  async ending(w, caught) {
    await MR.sayAll(["The Radiotroph's glow softens, steady and calm.", "DR. REYES: She's calm. My Radiotroph. I haven't seen her calm in years.",
      "Your phone crackles with static. PROF. ALMOND: ...can you hear me? You did it!", "PROF. ALMOND: Wait, who's there with you? ...Dr. Reyes? Dr. Elias Reyes?",
      "PROF. ALMOND: I studied your declassified 1969 notes in grad school! They're the reason I became a mycologist!", "DR. REYES: Someone read my notes? ...Then maybe it's time I came home.",
      "PROF. ALMOND: A fungus that kept growing alone on the Moon. Scientists have even tested a fungus like it on the International Space Station as a radiation shield.",
      caught ? "COMMANDER (radio): Pack up, everyone. We're bringing Dr. Reyes home, and a very special mushroom too." :
        "COMMANDER (radio): Pack up, everyone. We're bringing Dr. Reyes home, with a sealed sample of the Radiotroph."]);
    await MR.fade(1, 600);
    w.loadMap("lab", 10, 8, "up");
    const p2 = w.npcs.find((n) => n.def.id === "prof"); if (p2) { p2.face = "down"; w.setFrame(p2, 0); }
    await MR.fade(0, 600);
    await MR.sayAll(["A few weeks later, back at the Rhode Island BioLab in Johnston...", "A sealed dish of Radiotroph sits on the bench, growing slowly in the dark.",
      "PROF. ALMOND: Dr. Reyes is teaching at the university now. He says hi, and he wants his notebook back.", "PROF. ALMOND: And this is for you."]);
    MR.Audio.sfx("evolve"); await MR.say(`${MR.G.name} received a Field Mycologist Certificate!`);
    await MR.sayAll(["FERN (phone): Did you hear? Dr. Reyes is letting me help in his lab after school! Mycologist AND doctor. I'm doing both.",
      "FERN (phone): Oh, and I grew a new partner from a kit. A Lion's Mane. A NATIVE one. Don't laugh.",
      "A box arrives from Boston: a dozen dough-nuts and a coffee. The card says: NO MOLD, I PROMISE. -DUNCAN",
      "A postcard from Rookie Sam on the Moon: \"STILL A LITTLE SCARED. THE FUNGI ARE NICE THOUGH.\"",
      "MOM (phone): You're back! Did you eat anything on the Moon? ...Good. Dinner's at six."]);
    await MR.Scripts.credits();
    MR.healParty(); MR.G.healPoint = { map: "home", x: 6, y: 5 }; MR.autosave();
    await MR.say("PROF. ALMOND: Leaders all over the network want rematches, you know. And there are still species out there to catch!");
  },
  async credits() {
    const s = MR.ui, W = MR.W, H = MR.H, c = s.add.container(0, 0).setDepth(9500).setScrollFactor(0);
    const bg = s.add.rectangle(0, 0, W, H, 0x05030a).setOrigin(0); c.add(bg);
    const pages = [["MUSHRUSH", "A Zanmann Studios game"], ["Story, science and field notes", "Professor Almond"], ["Every mushroom in this game is a real species.", "Never eat a wild mushroom unless an expert checks it."],
      ["Built with Phaser 3", "Fonts: Pixelify Sans and Silkscreen", "(SIL Open Font License)"], ["Thanks for playing!", "Keep exploring."]];
    c.setAlpha(0); await MR.tween(s, { targets: c, alpha: 1, duration: 600 });
    for (const pg of pages) {
      const ts = pg.map((str, i) => { const t = MR.UI.text(s, W / 2, H / 2 - pg.length * 14 + i * 28, str, { align: "center", color: i ? 0xd8d0c0 : 0xfff4d0 }); if (!i && pg[0] === "MUSHRUSH") t.setScale(2); t.setAlpha(0); c.add(t); return t; });
      await MR.tween(s, { targets: ts, alpha: 1, duration: 500 }); await MR.Wait.ms(2600); await MR.tween(s, { targets: ts, alpha: 0, duration: 500 }); ts.forEach((t) => t.destroy());
    }
    await MR.tween(s, { targets: c, alpha: 0, duration: 600 }); c.destroy();
  },
});
