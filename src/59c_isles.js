// Battle Isles scripts: the Triple Threat (Liana, Doc Lumen, Lit Lucy) and the champion, the forager of the other gender.
// Maps and teams: 18b_data_isles.js. Since the Dec 30 story order, Professor Almond's call after you catch the E.F. Radiotroph
// sends you here (59e_reactor.js islesCall); beating the champion opens the finale. The six-badge call now opens the Spore Gate.

// stand-in art until the ChatGPT sprites exist (art/chars/tt_*.png)
if (MR.ArtWorld && MR.ArtWorld.PAL) Object.assign(MR.ArtWorld.PAL, {
  tt_lucy: { skin: "#c88a58", hair: "#8a3ab8", shirt: "#8a3ab8", pants: "#5fb64f" },
  tt_lumen: { skin: "#a8ffd0", hair: "#7ed957", shirt: "#f4f4f4", pants: "#7ed957", coat: true, glasses: true },
  tt_litlucy: { skin: "#7a4a2a", hair: "#1a1010", shirt: "#e0582b", pants: "#2a2226", long: true },
});

MR.ISLE_TEXT = {
  lucy: {
    before: ["LIANA: ¡Bienvenidos! I am LIANA, first of the TRIPLE THREAT!",
      "LIANA: In the ring, I wear a mask. In the forest, the deadliest mushrooms wear no warning at all.",
      "LIANA: The Destroying Angel is pure white and smells like nothing much. One cap holds enough amatoxin to destroy a person's liver.",
      "LIANA: Strong muscles, strong team. Let's wrestle!"],
    after: ["LIANA: ¡Qué fuerza! You pinned me fair and square."],
    defeated: ["LIANA: Amatoxins stop your cells from copying their genes into RNA. No RNA, no new proteins, and liver cells start to die. Cooking does not destroy them.",
      "LIANA: About nine out of ten deaths from mushroom poisoning come from amatoxins. So: never eat a wild mushroom unless an expert checks it.",
      "LIANA: The bridge is open. Doc Lumen is next. Bring sunglasses!"],
    post: ["LIANA: I train every morning on this island. Push-ups, squats, and identifying white mushrooms.", "LIANA: Mostly identifying white mushrooms."],
  },
  lumen: {
    before: ["DOC LUMEN: Ah, a visitor! Forgive the brightness. I am Doc Lumen, second of the Triple Threat.",
      "DOC LUMEN: Glowing fungi make light with a molecule called luciferin. An enzyme called luciferase joins it with oxygen, and out comes green light.",
      "DOC LUMEN: In 2018, scientists finally worked out the fungal luciferin. Fungi build it from caffeic acid, a molecule plants make too.",
      "DOC LUMEN: Shall we run an experiment? You, me, and our teams are the experimental variables!"],
    after: ["DOC LUMEN: Remarkable data. You win."],
    defeated: ["DOC LUMEN: In Brazil, scientists set glowing fake mushrooms in the forest at night. Insects visited the lit ones more than the dark ones.",
      "DOC LUMEN: The insects may carry spores to new places. Light as a lure! We think so, anyway. Good science always leaves a question.",
      "DOC LUMEN: The light wall is down. Lit Lucy is warming up on the next island."],
    post: ["DOC LUMEN: Real glowing fungi are dim. Sit in a dark forest for twenty minutes and your eyes adjust. Then the logs start to glow.", "DOC LUMEN: People called it foxfire. I call it a friend."],
  },
  litlucy: {
    before: ["LIT LUCY: Is this thing on? Battle Isles, make some NOISE! I'm Lit Lucy, last of the Triple Threat!",
      "LIT LUCY: My band plays songs about fungi that love fire. After a forest burns, burn morels and charcoal cups pop right up out of the ash.",
      "LIT LUCY: And tinder fungus? People carried it to start fires for thousands of years. Ötzi had some in his pouch!",
      "LIT LUCY: This next song is called Your Team Is Cooked. One, two, three, four, YOU'LL BE CRYING ON THE FLOOR!"],
    after: ["LIT LUCY: Okay, that was a killer set. You win!"],
    defeated: ["LIT LUCY: Why do fire fungi wait for a fire? The heat clears out their competition, and the ash changes the soil. For a spring or two, they get the place to themselves.",
      "LIT LUCY: The last bridge is open. The champion is on the next island. Fair warning: they've never lost."],
    post: ["LIT LUCY: Want an autograph? I sign in charcoal. Get it? Charcoal cup?", "LIT LUCY: I'll work on it."],
  },
};

Object.assign(MR.Scripts.arrive, {
  isle_toxic: ["The roots let go of you on a small island. Waves slap against wooden piers, and gulls circle overhead.",
    "To the north, a chain of islands stretches out to sea, joined by long walking bridges. Welcome to the Battle Isles!"],
});

Object.assign(MR.Scripts, {
  async isle_gate(w, o) { MR.Audio.sfx("bump"); await MR.say((o && o.arg) || "The bridge is closed."); },
  async isle_guide() {
    const P = MR.partner();
    if (MR.flag("beat_champion")) return MR.sayAll(["GUIDE: The new champion! Everybody's talking about you.", "GUIDE: Come back any time. These islands have some of the strongest wild mushrooms anywhere."]);
    if (!MR.flag("isle_met_guide")) {
      MR.setFlag("isle_met_guide");
      return MR.sayAll(["GUIDE: Welcome to the Battle Isles! Only foragers with all eleven badges can reach these islands.",
        "GUIDE: Each island belongs to one member of the Triple Threat: Liana, Doc Lumen and Lit Lucy. Beat one, and the bridge to the next island opens.",
        `GUIDE: Beat all three and you can face the champion. A young forager named ${P.name} showed up from the west a while back and beat everybody.`,
        "GUIDE: The kiosk by the pier heals your team and sells supplies. The wild mushrooms out here are tough, so it's a good place to train."]);
    }
    return MR.say("GUIDE: Liana's ring is right in the middle of this island. Heal at the kiosk first!");
  },
  async isle_member(w, def) {
    const id = def.arg, T = MR.ISLES[id], X = MR.ISLE_TEXT[id];
    if (MR.flag(T.flag)) return MR.sayAll(X.post, { face: T.sprite });
    MR.Audio.play(T.music);
    await MR.sayAll(X.before, { face: T.sprite });
    const res = await w.battle({ kind: "trainer", music: T.music, foeTeam: T.team.map(([sp, lv]) => MR.makeMon(sp, lv)),
      trainer: { name: T.name, cls: T.cls, sprite: T.sprite, money: T.money, after: X.after } });
    MR.Audio.play(w.map.music);
    if (res !== "win") return;
    MR.G.defeated[w.map.id + ":" + def.id] = true;
    MR.setFlag(T.flag);
    await MR.sayAll(X.defeated, { face: T.sprite });
    w.showFlag(T.flag);
    MR.autosave();
  },
  async isle_member_post(w, def) { return MR.sayAll(MR.ISLE_TEXT[def.arg].post, { face: MR.ISLES[def.arg].sprite }); },
  async isle_champion(w, def) {
    const P = MR.partner(), Pn = P.name.toUpperCase(), G = MR.G, C = MR.ISLES.champion;
    if (!MR.flag("beat_litlucy")) return MR.say(`${Pn}: How did you get here? Go beat the Triple Threat first. I'll wait!`);
    if (!MR.flag("champ_intro")) {
      MR.setFlag("champ_intro");
      await MR.sayAll([`${Pn}: ${G.name}! I hoped it would be you.`,
        `${Pn}: After the Fungus Heart, I came straight here. I beat Liana, Doc Lumen and Lit Lucy, and the Battle Isles made me champion.`,
        `${Pn}: Look at these towers. They're Prototaxites. Around 400 million years ago, they stood up to 8 meters tall, back when most land plants were shorter than your knee.`,
        `${Pn}: For years, most scientists called Prototaxites a giant fungus. A 2025 study argued it might be a kind of life with no living relatives at all. The argument isn't over.`,
        `${Pn}: The Professor sent us both out into the network. Let's find out which of us learned more!`], { face: P.sprite });
    } else await MR.say(`${Pn}: Back for another try? Good. I'm not going easy on you.`, { face: P.sprite });
    if (!(await MR.ask(`${Pn}: Ready for the champion battle?`))) return MR.say(`${Pn}: Take your time. Heal up at the kiosk on the first island.`, { face: P.sprite });
    const mine = MR.STARTERS[G.starter || 0], left = MR.STARTERS.find((s) => s !== mine && s !== G.rivalStarter) || "king_bolete";
    MR.Audio.play(C.music);
    const team = C.team.map(([sp, lv]) => MR.makeMon(sp, lv)).concat([MR.makeMon(left, C.aceLv)]);
    const res = await w.battle({ kind: "trainer", music: C.music, foeTeam: team,
      trainer: { name: P.name, cls: C.cls, sprite: P.sprite, money: C.money, after: ["...Wow. You really are good."] } });
    MR.Audio.play(w.map.music);
    if (res !== "win") return;
    MR.setFlag(C.flag); MR.G.defeated[w.map.id + ":" + def.id] = true;
    await MR.sayAll([`${Pn}: You're the champion now. And honestly? I'm happy it's you. You & your team earned it!`,
      `${Pn}: Prototaxites ruled the land for millions of years, and then forests of real trees took over. Every champion gets beaten someday.`,
      `${Pn}: Oh! My phone's buzzing. It's the Professor.`], { face: P.sprite });
    if (!MR.flag("finale_done")) {
      MR.Audio.sfx("select"); await MR.say("Your phone rings too. It's Professor Almond!");
      await MR.sayAll(["PROF. ALMOND: Champion! I just heard. I'm so proud of you. Of both of you!",
        `PROF. ALMOND: Now, I have one last lesson for you two. Meet me in Memorial Park, north of Johnston, by the war memorial. Where we first met.`,
        `${Pn}: We'll be there!`]);
      MR.setFlag("finale_ready");
    }
    await MR.fade(1, 300);
    const n = w.npcs.find((q) => q.def.id === "ip_champ"); if (n) { n.spr.destroy(); w.npcs = w.npcs.filter((q) => q !== n); }
    await MR.fade(0, 300);
    MR.autosave();
  },
});

(() => {
  const S = MR.Scripts, afterBadge = S.afterBadge;
  // the six-badge call now points to the Spore Gate in the BioLab (the expansion); the Battle Isles call comes after the
  // E.F. Radiotroph (59e_reactor.js), and the champion's win sets finale_ready
  S.afterBadge = async function (w, b) {
    if (b !== "badge_rhizo") return afterBadge.apply(this, arguments);
    if (MR.flag("call_" + b)) return; MR.setFlag("call_" + b);
    MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!");
    await MR.sayAll(["PROF. ALMOND: The Rhizomorph Badge! That's all six.",
      "PROF. ALMOND: Dr. Calder sent me a sample from the Humongous Fungus. Parts of it have been growing for thousands of years, so its spores carry the oldest signals on the whole network.",
      "PROF. ALMOND: I used them to build something new here at the BioLab. I call it the Spore Gate. Come and see it!"]);
    MR.Audio.sfx("select"); await MR.say("Your phone rings again. It's Mom.");
    await MR.sayAll(["MOM: Oregon! Did you eat anything you found?", "MOM: You found morels and DIDN'T eat them? Who raised you? ...Oh, right. Me. Good job, sweetie."]);
  };
  const objective = MR.objective;
  MR.objective = () => {
    const f = MR.flag, B = (b) => MR.G.badges.includes(b);
    if (!f("isles_open") || f("finale_done") || f("beat_champion") || f("finale_ready")) return objective();
    if (!(MR.G.nodes || []).includes("isle_toxic")) return "Touch any node tree and travel the network to the Battle Isles.";
    if (!f("beat_lucy")) return "Beat Liana of the Triple Threat on Toxic Isle, the first of the Battle Isles.";
    if (!f("beat_lumen")) return "Cross the bridge north and beat Doc Lumen on Glow Isle.";
    if (!f("beat_litlucy")) return "Cross the bridge north and beat Lit Lucy on Ember Isle.";
    return "Cross the last bridge and battle the champion on Champion's Isle.";
  };
})();
