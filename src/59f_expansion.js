// Expansion scripts (maps: 18c_data_expansion.js, gym puzzles: 19c_data_expansion_puzzles.js). FIRST DRAFT dialogue.
if (MR.BADGE_INFO) Object.assign(MR.BADGE_INFO, { badge_scarab: ["Dr. Samira Nour", "Valley of the Kings"], badge_truffle: ["Nonna Rosa", "Alba"], badge_quarry: ["Bastien", "Paris"], badge_koji: ["Haruka Mori", "Tokyo"], badge_wing: ["Dr. Mirela Lupu", "Transylvania"] });

Object.assign(MR.Scripts, {
  // ---------------- the Spore Gate: the BioLab to 1922 and back ----------------
  async spore_gate(w) {
    if (!MR.flag("ef_caught")) return;
    if (!MR.flag("eg_gate_intro")) {
      MR.setFlag("eg_gate_intro");
      await MR.sayAll(["PROF. ALMOND: My new Spore Gate! The E.F. Radiotroph carries spores so old, the network remembers where they came from.",
        "PROF. ALMOND: The gate follows them back to a winter day in 1922, in the Valley of the Kings in Egypt. A royal tomb was just opened.",
        "PROF. ALMOND: People are getting sick at the dig, and everyone blames a pharaoh's curse. I think it's something smaller. Much smaller.",
        "PROF. ALMOND: Step into the ring to go, and step back into the glowing ring there to come home."]);
    }
    if (!(await MR.ask("Step through the Spore Gate to 1922?"))) return;
    const g = w.objs.find((o) => o.def.id === "lab_gate");
    if (g && g.spr) { g.spr.setTexture(MR.Tex.ensure(w, "props/spore_gate_on")); g.spr.setScale((3 * 16) / g.spr.width); }
    MR.Audio.sfx("evolve");
    for (let n = 0; n < 2; n++) { await MR.fade(0.7, 120, 0xa0e0ff); await MR.fade(0, 120, 0xa0e0ff); }
    await MR.fade(1, 500, 0xa0e0ff);
    w.loadMap("egypt", 10, 8, "down");
    await MR.fade(0, 600, 0xa0e0ff);
    if (!MR.flag("eg_arrived")) {
      MR.setFlag("eg_arrived"); MR.G.nodes = MR.G.nodes || ["johnston"]; if (!MR.G.nodes.includes("egypt")) MR.G.nodes.push("egypt");
      await MR.sayAll(["Hot, dry air. Pale cliffs all around. Donkeys, baskets, and people in 1920s clothes.", "This is the Valley of the Kings in Egypt, in the winter of 1922!"]);
    }
  },
  async eg_ring(w) {
    if (!(await MR.ask("The glowing threads hum under your feet. Go back to the BioLab?"))) return;
    MR.Audio.sfx("evolve"); await MR.fade(1, 500, 0xa0e0ff); w.loadMap("lab", 6, 4, "down"); await MR.fade(0, 600, 0xa0e0ff);
  },

  // ---------------- the Valley: no curse, just fungi ----------------
  async eg_director() {
    if (MR.G.badges.includes("badge_scarab")) return MR.sayAll(["DIRECTOR: A mold, the doctor says. Not a curse at all.", "DIRECTOR: The newspapers in London won't like that one bit. A curse sells far more papers!"]);
    return MR.sayAll(["DIRECTOR: You there! Did you come with the newspaper men? We've opened a royal tomb, sealed for over 3,000 years!",
      "DIRECTOR: But half my crew is sick with fevers and coughs. They say it's a curse on anyone who disturbs the king.",
      "DIRECTOR: Dr. Nour at the dig house says that's nonsense. I... certainly hope she's right."]);
  },
  async eg_clue(w, def) {
    const n = def.arg, found = MR.flag("eg_clue" + n);
    const text = { 1: ["A haze of fine yellow-green dust hangs in the corridor. It drifts when you breathe.", "These are mold spores! Sealed tombs can be full of them. Breathing in too many can make people sick, especially people who are already weak."],
      2: ["Food left for the king 3,000 years ago: bread and fruit in a basket.", "It's furry with green-yellow mold. When the tomb was opened, warm damp air rushed in, and the old molds woke up."],
      3: ["Little brown bats hang from a ledge. The floor below is covered in their droppings.", "Bat droppings can grow a fungus called Histoplasma. Its spores can cause a lung sickness if people breathe in the dust."] }[n];
    await MR.sayAll(text);
    if (found) return;
    MR.setFlag("eg_clue" + n); MR.Audio.sfx("select");
    const k = [1, 2, 3].filter((i) => MR.flag("eg_clue" + i)).length;
    await MR.say(k < 3 ? `You write it down for Dr. Nour. (${k} of 3 clues.)` : "That's three clues. Time to tell Dr. Nour at the dig house!");
  },
  async eg_samira(w) {
    const k = [1, 2, 3].filter((i) => MR.flag("eg_clue" + i)).length;
    if (!MR.flag("eg_samira_met")) {
      MR.setFlag("eg_samira_met");
      await MR.sayAll(["DR. NOUR: A visitor? Good. I need sharp eyes. I'm Dr. Samira Nour, the doctor for this dig.",
        "DR. NOUR: Ever since the tomb was opened, people have fevers and coughs. The crew says the king has cursed us.",
        "DR. NOUR: I say: show me the evidence. Go down the steps into the tomb and look closely at everything. Write down anything strange.",
        "DR. NOUR: Bring me three clues and I'll open the tomb hall for a proper battle."]);
    }
    if (k < 3) return MR.say(`DR. NOUR: ${k} of 3 clues so far. The tomb steps are in the middle of the camp, south of the road.`);
    await MR.sayAll(["DR. NOUR: Mold spores in the air. Moldy food from the burial. Bat droppings in the dark. All of these can make people sick.",
      "DR. NOUR: No curse. Just fungi, a long sealed room, and people breathing in its dust.", "DR. NOUR: So: masks, gloves, fresh air, and washing hands. Now, come and battle me in the tomb hall!"]);
    MR.setFlag("eg_gym_open"); MR.Audio.sfx("door"); w.showFlag("eg_gym_open");
  },

  // ---------------- Valley gym: mirrors ----------------
  mirror_draw(w) {
    (w.fxSpr || []).forEach((s) => s.destroy()); w.fxSpr = [];
    const P = w.map.mirror, B = MR.mirrorBeam(w.map), ms = MR.mirrorState(P);
    for (const c of B.cells) w.fxSpr.push(w.add.image(c.x * 16, c.y * 16, MR.Tex.ensure(w, "props/" + (c.dir === "left" || c.dir === "right" ? "pz_beam_h" : "pz_beam_v")))
      .setOrigin(0, 0).setDisplaySize(16, 16).setDepth(c.y * 16 + 2).setAlpha(0.9));
    ms.forEach((m, i) => { const o = w.objs.find((q) => q.def.id === "ega_m" + i);
      if (o && o.spr && o.spr.scene) { o.spr.setTexture(MR.Tex.ensure(w, "props/" + (m.dull ? "pz_mirror_dull" : m.o === "/" ? "pz_mirror_a" : "pz_mirror_b"))); o.spr.setScale(16 / o.spr.width); } });
    return B;
  },
  async mirror_turn(w, def) {
    const P = w.map.mirror, i = def.arg;
    if (MR.flag(P.flag)) return MR.say("The mirrors are set. Sunlight pours through the open doorway.");
    if (P.mirrors[i].dull && !MR.flag("ega_c" + i)) {
      await MR.say("This bronze mirror is grey with dust and mold. It won't reflect anything like this.");
      if (!(await MR.ask("Wipe it clean?"))) return;
      MR.setFlag("ega_c" + i); MR.Audio.sfx("select"); MR.Scripts.mirror_draw(w); return MR.say("It shines like gold again!");
    }
    MR.setFlag("ega_m" + i, !MR.flag("ega_m" + i)); MR.Audio.sfx("select");
    const B = MR.Scripts.mirror_draw(w);
    if (!B.solved) return;
    MR.Audio.sfx("catch"); MR.setFlag(P.flag);
    await MR.sayAll(["The sunbeam lands on the black mold. Hot, dry light! The mold shrivels, turns grey, and crumbles into dust.",
      "Most molds need damp and darkness. Sunlight dries them out, and its ultraviolet light damages their cells."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },

  // ---------------- Alba gym: Tartufo ----------------
  async al_dog(w, def) {
    return MR.sayAll(["TARTUFO: Woof!", "Tartufo noses at the mound with the little flies over it and paws the dirt. Dig there!"]);
  },
  async al_dig(w, def) {
    const a = def.arg;
    if (a.decoy !== undefined) {
      if (typeof a.decoy === "number") MR.setFlag("ala_dug" + a.decoy);
      MR.Audio.sfx("bump");
      await MR.sayAll(["You dig into the soft soil... Nothing. Just leaves and earthworms.", "Somewhere in the dark, Tartufo sneezes. Follow his fresh paw prints!"]);
      if (typeof a.decoy === "number") { const p = w.player; await MR.fade(1, 100); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 100); }
      return;
    }
    const s = a.stage, n = s + 1;
    MR.Audio.sfx("heal");
    await MR.sayAll(["You dig carefully with Nonna Rosa's little spade, right where Tartufo pawed.", `A knobbly pale truffle! It smells like garlic, honey and earth all at once. (${n} of 3)`]);
    MR.setFlag("ala_t" + n);
    if (n === 3) {
      MR.setFlag(w.map.dog.flag); MR.Audio.sfx("catch");
      await MR.sayAll(["NONNA ROSA: (from behind the gate) Three truffles! Brava! Tartufo, come!", "The iron gate swings open with a long creak."]);
    } else await MR.say("Tartufo barks and trots off into the dark, nose down. Fresh paw prints lead away.");
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },

  // ---------------- Paris gym: the black line ----------------
  async pa_line_end(w) {
    MR.setFlag(w.map.maze.flag); MR.Audio.sfx("catch");
    await MR.sayAll(["The black line ends at the gate. You made it through the tunnels!", "Click. The old lock turns, and the iron gate swings open.",
      "Quarry workers really did paint a black line on the tunnel ceilings to find their way. You can still see it under Paris today."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },

  // ---------------- Tokyo gym: koji ----------------
  kojiLit(P) { return P.braziers.map((_, i) => MR.flag("tka_b" + i)); },
  koji_draw(w) {
    const P = w.map.koji, lit = MR.Scripts.kojiLit(P), cnt = MR.kojiCount(P, lit);
    const set = (id, k) => { const o = w.objs.find((q) => q.def.id === id); if (o && o.spr && o.spr.scene) { o.spr.setTexture(MR.Tex.ensure(w, "props/" + k)); o.spr.setScale(16 / o.spr.width); } };
    lit.forEach((l, i) => set("tka_b" + i, l ? "pz_brazier_on" : "pz_brazier"));
    cnt.forEach((c, i) => set("tka_t" + i, c === 0 ? "pz_rice" : c === 1 ? "pz_koji" : "pz_koji_hot"));
    return cnt;
  },
  async koji_brazier(w, def) {
    const P = w.map.koji; if (MR.flag(P.flag)) return MR.say("The braziers glow just right. The koji room smells sweet, like chestnuts.");
    const on = !MR.flag("tka_b" + def.arg); MR.setFlag("tka_b" + def.arg, on); MR.Audio.sfx(on ? "select" : "bump");
    const cnt = MR.Scripts.koji_draw(w);
    if (!cnt.every((c) => c === 1)) return;
    MR.Audio.sfx("catch"); MR.setFlag(P.flag);
    await MR.sayAll(["Every tray is covered in fluffy white koji! Just the right warmth for each one.", "HARUKA: (from behind the door) Perfect! Come in!",
      "Too cold, and koji grows too slowly. Too hot, and other molds take over the rice."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
  async koji_tray(w, def) {
    const P = w.map.koji, c = MR.kojiCount(P, MR.Scripts.kojiLit(P))[def.arg];
    return MR.say(c === 0 ? "Plain steamed rice. Too cold for koji to grow. It needs one warm brazier next to it."
      : c === 1 ? "Fluffy white koji covers the rice. Just right!" : "Too hot! Powdery yellow-green mold is taking over. One brazier is enough.");
  },
  // ---------------- Transylvania ----------------
  async tr_tour(w) {
    await MR.sayAll(["GUIDE: Welcome, welcome! Castle tours start right here. Mind the cape, it's from a costume shop.",
      "GUIDE: Everyone comes for the vampire stories. I tell them about the bats instead. Real bats are way cooler."]);
    if (!(await MR.ask("Take the tour of the castle's great hall?"))) return MR.say("GUIDE: Come back any time! Tours run all night. Ha!");
    MR.Audio.sfx("door"); await MR.fade(1, 300);
    await MR.say("You climb a winding path of stone steps up the crag to the castle gate...");
    w.loadMap("tr_castle", 8, 11, "up"); await MR.fade(0, 300);
  },
  // a plank creaked: the bats wake and swirl, and it's back to the entrance
  async tr_creak(w) {
    MR.Audio.sfx("bump");
    w.objs.filter((o) => /^tra_bat/.test(o.def.id) && o.spr && o.spr.scene).forEach((o) => { o.spr.setTexture(MR.Tex.ensure(w, "props/pz_bats_awake")); o.spr.setScale(32 / o.spr.width); });
    await MR.sayAll(["CREAK! The plank groans under your foot.", "The bats wake up and swirl around the cave, squeaking!",
      "Waking up in winter burns fat a bat needs to last until spring. Back to the entrance, and tread softly. Stone doesn't creak."]);
    await MR.fade(1, 200); w.loadMap(w.map.id, 7, 17, "up"); await MR.fade(0, 200);
  },
  async tr_cave_end(w) {
    MR.setFlag(w.map.bats.flag); MR.Audio.sfx("catch");
    await MR.sayAll(["Not a single creak. The bats sleep on, wings wrapped tight.", "Click. The iron gate swings open without a sound.",
      "Cavers do the same in real caves: quiet steps, dim red lights, and no visits at all while the bats hibernate."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
  async tk_ferry(w) {
    if (!(await MR.ask("The ferry to Hachijo-jima is boarding. Get on?"))) return;
    MR.Audio.sfx("door"); await MR.fade(1, 400);
    await MR.say("The ferry sails south over the open Pacific, past island after island...");
    w.loadMap("tk_glow", 2, 11, "right"); await MR.fade(0, 400);
  },
});

// first trip to each town through the network
Object.assign(MR.Scripts.arrive, {
  alba: ["The roots of a giant oak let you go on a hillside covered in hazel trees and vines.", "Red brick towers stand over the rooftops. Welcome to Alba, in Piedmont, Italy!"],
  paris: ["You step out from under a huge plane tree into a square of pale stone buildings.", "Welcome to Paris! Under your feet run hundreds of kilometers of old quarry tunnels."],
  tokyo: ["Golden ginkgo leaves fall all around you. A shrine gate glows red in the sun.", "Welcome to Tokyo, Japan, the home of koji!"],
  transylvania: ["An old beech tree lets you go in a village of painted houses. A castle watches from a rocky crag.", "Welcome to Transylvania, in Romania! Home of old forests, Saxon villages and a lot of bats."],
});

(() => {
  const S = MR.Scripts, afterBadge = S.afterBadge, objective = MR.objective;
  S.afterBadge = async function (w, b) {
    const calls = {
      badge_scarab: ["PROF. ALMOND: The Scarab Badge! A doctor in 1922 who trusted evidence over curses. I like her.",
        "PROF. ALMOND: Now that you've touched the old fig tree, the network is reaching new places. I see a hill town in Italy that smells of truffles. Alba!"],
      badge_truffle: ["PROF. ALMOND: The Truffle Badge! Nonna Rosa is a legend, you know. She found a white truffle bigger than my fist once.",
        "PROF. ALMOND: Next stop: Paris. Its most famous mushroom was first farmed underground!"],
      badge_quarry: ["PROF. ALMOND: The Quarry Badge! You didn't get lost in the Catacombs. Impressive.",
        "PROF. ALMOND: The network is reaching all the way to Tokyo now. Ask about koji. It's in half the food there!"],
      badge_koji: ["PROF. ALMOND: The Koji Badge! Four new badges. The network keeps growing...",
        "PROF. ALMOND: And the network just reached an old beech tree in Transylvania, in the Carpathian mountains. Go take a look. Bring a flashlight!"],
      badge_wing: ["PROF. ALMOND: The Wing Badge! All five new badges. Dr. Lupu says you didn't wake a single bat.",
        "PROF. ALMOND: From a 1922 tomb to a Transylvanian bat cave, fungi were behind every mystery. I'm proud of you!"],
    }, c = calls[b];
    if (!c) return afterBadge.apply(this, arguments);
    if (MR.flag("call_" + b)) return; MR.setFlag("call_" + b);
    MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!"); await MR.sayAll(c);
  };
  MR.objective = () => {
    const f = MR.flag, B = (b) => MR.G.badges.includes(b);
    if (!f("ef_caught")) return objective();
    if (!f("eg_arrived")) return "Professor Almond has built a Spore Gate in the Rhode Island BioLab. Go take a look!";
    if (!f("eg_gym_open")) return f("eg_samira_met") ? "Find three clues in the royal tomb, then tell Dr. Nour at the dig house." : "In the Valley of the Kings, visit Dr. Samira Nour at the dig house, in the northwest corner of the camp.";
    if (!B("badge_scarab")) return "Beat Dr. Nour in the Tomb Hall, at the south side of the dig camp. Turn the mirrors to let the sun in.";
    if (!B("badge_truffle")) return "Travel the network to Alba, Italy, and follow Tartufo through Nonna Rosa's truffle grove.";
    if (!B("badge_quarry")) return "Travel the network to Paris and follow the black line to Bastien under the city.";
    if (!B("badge_koji")) return "Travel the network to Tokyo and get the koji just right in Haruka's koji room.";
    if (!B("badge_wing")) return "Travel the network to Transylvania and tiptoe past the sleeping bats to Dr. Lupu's cave below the castle.";
    return "The network is still growing. Professor Almond is listening for the next signal.";
  };
})();
