// Expansion scripts (maps: 18c_data_expansion.js, gym puzzles: 19c_data_expansion_puzzles.js). Dialogue polished Dec 30 (MushRush-expansion-script-Dec30.docx).
if (MR.BADGE_INFO) Object.assign(MR.BADGE_INFO, { badge_scarab: ["Dr. Samira Nour", "Valley of the Kings"], badge_truffle: ["Nonna Rosa", "Alba"], badge_quarry: ["Bastien", "Paris"], badge_koji: ["Haruka Mori", "Tokyo"], badge_wing: ["Dr. Mirela Lupu", "Transylvania"] });

Object.assign(MR.Scripts, {
  // ---------------- the Spore Gate: the BioLab to 1922 and back ----------------
  async spore_gate(w) {
    if (!MR.flag("exp_open")) return;
    if (!MR.flag("eg_gate_intro")) {
      MR.setFlag("eg_gate_intro");
      await MR.sayAll(["PROF. ALMOND: My new Spore Gate! The Humongous Fungus has been growing for thousands of years. Its spores carry signals so old that the network still remembers where they came from.",
        "PROF. ALMOND: The gate follows them back to the winter of 1922, to the Valley of the Kings in Egypt. A royal tomb has just been opened there.",
        "PROF. ALMOND: People at the dig are getting sick, and everyone is whispering about a pharaoh's curse. I think the answer is something smaller. Much smaller.",
        "PROF. ALMOND: Step into the gate to go. When you want to come home, step back into the glowing ring where you land."]);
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
      await MR.sayAll(["Hot, dry air. Pale limestone cliffs all around. Donkeys, baskets, and people in 1920s clothes.", "You're in the Valley of the Kings, Egypt, in the winter of 1922!"]);
    }
  },
  async eg_ring(w) {
    if (!(await MR.ask("The glowing threads hum under your feet. Go back to the BioLab?"))) return;
    MR.Audio.sfx("evolve"); await MR.fade(1, 500, 0xa0e0ff); w.loadMap("lab", 6, 4, "down"); await MR.fade(0, 600, 0xa0e0ff);
  },

  // ---------------- the Valley: no curse, just fungi ----------------
  async eg_director() {
    if (MR.G.badges.includes("badge_scarab")) return MR.sayAll(["DIRECTOR: A mold, Dr. Nour says. Not a curse at all.", "DIRECTOR: The newspapers in London won't like that one bit. A curse sells far more papers than a mold!"]);
    return MR.sayAll(["DIRECTOR: You there! Are you with the newspaper men? We've opened a royal tomb, sealed for more than 3,000 years!",
      "DIRECTOR: But half my crew is sick with fevers and coughs. They say it's a curse on anyone who disturbs the king.",
      "DIRECTOR: Dr. Nour at the dig house says that's nonsense. I... certainly hope she's right."]);
  },
  async eg_clue(w, def) {
    const n = def.arg, found = MR.flag("eg_clue" + n);
    const text = { 1: ["A haze of fine yellow-green dust hangs in the corridor. It swirls every time you breathe.", "Mold spores! A tomb sealed for thousands of years can be full of them. Breathing in a lot of spores can make people sick, especially people who are already weak."],
      2: ["Food left for the king over 3,000 years ago: bread and fruit in a woven basket.", "It's furry with green-yellow mold. When the tomb was opened, warm, damp air rushed in. Spores that had waited in the dust woke up and started to grow."],
      3: ["Little brown bats hang from a crack high in the rock, where an old robbers' tunnel was filled in. The floor below is thick with their droppings.", "Bat droppings can grow a fungus called Histoplasma. If people breathe in the dusty spores, it can cause a lung sickness."] }[n];
    await MR.sayAll(text);
    if (found) return;
    MR.setFlag("eg_clue" + n); MR.Audio.sfx("select"); w.unglint && w.unglint("eg_clue" + n);
    const k = [1, 2, 3].filter((i) => MR.flag("eg_clue" + i)).length;
    await MR.say(k < 3 ? `You write it down for Dr. Nour. (${k} of 3 clues.)` : "That's three clues! Time to take them to Dr. Nour at the dig house.");
  },
  async eg_samira(w) {
    const k = [1, 2, 3].filter((i) => MR.flag("eg_clue" + i)).length;
    if (!MR.flag("eg_samira_met")) {
      MR.setFlag("eg_samira_met");
      await MR.sayAll(["DR. NOUR: A visitor? Good. I need sharp eyes. I'm Dr. Samira Nour, the doctor for this dig.",
        "DR. NOUR: Since the tomb was opened, people here have had fevers and coughs. The crew says the king has cursed us.",
        "DR. NOUR: I say: show me the evidence. Go down the steps into the tomb. Look closely at everything, and write down anything strange.",
        "DR. NOUR: Bring me three clues, and I'll open the Tomb Hall for a proper battle."]);
    }
    if (k < 3) {
      if (k === 0) return MR.say("DR. NOUR: No clues yet? The tomb steps are in the middle of the camp, just south of the road. Look closely at everything down there.");
      const where = { 1: "the dusty haze in the sloping corridor", 2: "the old food basket in the antechamber, past the food boxes on the right", 3: "the bats over the ledge in the burial chamber" };
      const left = [1, 2, 3].filter((i) => !MR.flag("eg_clue" + i)).map((i) => where[i]);
      return MR.sayAll([`DR. NOUR: ${k} of 3 clues so far. Good work!`, `DR. NOUR: Still to check: ${left.join(", and ")}. Look for the little glint.`]);
    }
    await MR.sayAll(["DR. NOUR: Mold spores in the air. Moldy food from the burial. Bat droppings in the dark. Each one can make people sick.",
      "DR. NOUR: No curse. Just fungi, a room sealed for a very long time, and people breathing in its dust.", "DR. NOUR: So: masks, gloves, fresh air and clean hands. Now come and battle me in the Tomb Hall!"]);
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
    await MR.sayAll(["The sunbeam lands on the black mold. Hot, dry light! The mold shrivels, turns grey and crumbles into dust.",
      "Most molds need damp and darkness. Sunlight dries them out, and its ultraviolet light damages their cells."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },

  // ---------------- Alba gym: Tartufo ----------------
  async al_dog(w, def) {
    return MR.sayAll(["TARTUFO: Woof!", "Tartufo noses at a mound where tiny flies are hovering. Truffle flies lay their eggs right over ripe truffles! He paws at the dirt. Dig here!"]);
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
    const D = w.map.dog, dog = (w.npcs || []).find((q) => q.def && q.def.id === "ala_dog" + s);
    if (n === 3) {
      MR.setFlag(D.flag); MR.Audio.sfx("catch");
      await MR.sayAll(["NONNA ROSA: (from behind the gate) Three truffles! Brava! Tartufo, come!", "The iron gate swings open with a long creak."]);
      if (w.showFlag) w.showFlag(D.flag);
      if (dog) await this.al_dog_run(w, dog, [D.leaderSpot]);          // through the open gate to Nonna Rosa
    } else {
      await MR.say("Tartufo barks and trots off, nose down, following a smell only he can catch.");
      if (dog) await this.al_dog_run(w, dog, D.trails[n].concat([D.dogs[n].slice(0, 2)]), D.dogs[n][2]);
    }
    MR.setFlag("ala_t" + n); if (w.showFlag) w.showFlag("ala_t" + n);                  // the walking dog hands over to the one waiting at the next mound
  },
  // Tartufo trots along his own paw prints, stopping now and then to sniff, so you can watch where he goes.
  async al_dog_run(w, dog, waypoints, endFace) {
    const N4 = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, k = (x, y) => x + "," + y;
    const stepTo = (tx, ty) => {   // first step of the shortest way round anything in the way (mounds, you)
      const prev = new Map([[k(dog.x, dog.y), null]]), q = [[dog.x, dog.y]];
      while (q.length && !prev.has(k(tx, ty))) { const [x, y] = q.shift();
        for (const [d, [dx, dy]] of Object.entries(N4)) { const nx = x + dx, ny = y + dy;
          if (!prev.has(k(nx, ny)) && !w.blocked(nx, ny, dog)) { prev.set(k(nx, ny), [x, y, d]); q.push([nx, ny]); } } }
      let c = prev.get(k(tx, ty)); if (!c) return null;
      for (;;) { const p = prev.get(k(c[0], c[1])); if (!p) return c[2]; c = p; }
    };
    let steps = 0;
    for (const [tx, ty] of waypoints) {
      if (w.blocked(tx, ty, dog) && !(dog.x === tx && dog.y === ty)) continue;   // someone's standing on that print: go on to the next
      for (let guard = 0; guard < 40 && !(dog.x === tx && dog.y === ty); guard++) {
        const d = stepTo(tx, ty); if (!d) break;
        await w.walk(dog, [d]);
        if (++steps % 5 === 0) await this.al_sniff(w, dog);
      }
    }
    await this.al_sniff(w, dog);
    if (endFace) { dog.face = endFace; w.setFrame(dog, 0); }
  },
  async al_sniff(w, dog) {   // nose to the ground: a little dip and a sniff
    MR.Audio.sfx("move");
    await MR.tween(w, { targets: dog.spr, y: dog.spr.y + 2, duration: 110, yoyo: true, repeat: 1 });
    await MR.Wait.ms(120);
  },

  // ---------------- Paris gym: the black line ----------------
  async pa_line_end(w) {
    MR.setFlag(w.map.maze.flag); MR.Audio.sfx("catch");
    await MR.sayAll(["The black line ends at the gate. You made it through the tunnels!", "Click. The old lock turns, and the iron gate swings open.",
      "A real black guide line was painted along the tunnel ceilings long ago. You can still see it under Paris today."]);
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
    const P = w.map.koji; if (MR.flag(P.flag)) return MR.say("The braziers glow just right. The koji room smells sweet, like roasted chestnuts.");
    const on = !MR.flag("tka_b" + def.arg); MR.setFlag("tka_b" + def.arg, on); MR.Audio.sfx(on ? "select" : "bump");
    const cnt = MR.Scripts.koji_draw(w);
    if (!cnt.every((c) => c === 1)) return;
    MR.Audio.sfx("catch"); MR.setFlag(P.flag);
    await MR.sayAll(["Every tray is covered in fluffy white koji! Just the right warmth for each one.", "HARUKA: (from behind the door) Perfect! Come in!",
      "Too cold, and koji grows too slowly. Too hot, and it rushes to make spores while other microbes spoil the rice."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
  async koji_tray(w, def) {
    const P = w.map.koji, c = MR.kojiCount(P, MR.Scripts.kojiLit(P))[def.arg];
    return MR.say(c === 0 ? "Plain steamed rice. Too cold for koji to grow. It needs one warm brazier next to it."
      : c === 1 ? "Fluffy white koji covers the rice. Just right!" : "Too hot! The koji is turning yellow-green as it rushes to make spores, and the rice is starting to spoil. One brazier is enough.");
  },
  // ---------------- Transylvania ----------------
  async tr_tour(w) {
    await MR.sayAll(["GUIDE: Welcome, welcome! Castle tours start right here. Mind the cape. It's from a costume shop.",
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
      "Real cave scientists work the same way: quiet steps, dim red lights, and no visits at all while the bats hibernate."]);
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
  alba: ["The roots of a giant oak let you go on a hillside of hazel trees and grapevines.", "Red brick towers rise over the rooftops. Welcome to Alba, in Piedmont, Italy!"],
  paris: ["You step out from under a huge plane tree into a square of pale stone buildings.", "Welcome to Paris! Under your feet run hundreds of kilometers of old quarry tunnels."],
  tokyo: ["Golden ginkgo leaves drift down all around you. A shrine gate glows red in the sun.", "Welcome to Tokyo, Japan, the home of koji!"],
  transylvania: ["An old beech tree lets you go in a village of painted houses. A castle watches from a rocky crag.", "Welcome to Transylvania, in Romania! Home of old forests, Saxon villages and a lot of bats."],
});

(() => {
  const S = MR.Scripts, afterBadge = S.afterBadge, objective = MR.objective;
  S.afterBadge = async function (w, b) {
    const calls = {
      badge_scarab: ["PROF. ALMOND: The Scarab Badge! A doctor in 1922 who trusted evidence over curses. Dr. Nour would have fit right in at the BioLab.",
        "PROF. ALMOND: Here's the exciting part. When you touched that old sycamore fig, the network heard roots answering from far away. One of them smells like truffles. It's Alba, in Italy!"],
      badge_truffle: ["PROF. ALMOND: The Truffle Badge! Nonna Rosa is a legend. She once found a white truffle bigger than my fist, and she still won't say where.",
        "PROF. ALMOND: Next stop is Paris. The button mushroom you've eaten on pizza grew up in the dark tunnels under that city!"],
      badge_quarry: ["PROF. ALMOND: The Quarry Badge! You didn't get lost in the old quarries. Most people do.",
        "PROF. ALMOND: The network reaches all the way to Tokyo now. Ask anyone there about koji. It's in miso, soy sauce and sake!"],
      badge_koji: ["PROF. ALMOND: The Koji Badge! That's four new badges. The network keeps growing...",
        "PROF. ALMOND: It just reached an old beech tree in Transylvania, in the Carpathian Mountains of Romania. Go take a look. And bring a flashlight!"],
      badge_wing: ["PROF. ALMOND: The Wing Badge! All five new badges. Dr. Lupu says you didn't wake a single bat.",
        "PROF. ALMOND: A tomb curse, a truffle grove, quarry tunnels, a koji room and a bat cave. Fungi were behind every one. I'm so proud of you!",
        "PROF. ALMOND: Oh! Dr. Bondar is trying to reach you from Chornobyl. She says it's urgent. I'll let you go!"],
    }, c = calls[b];
    if (!c) return afterBadge.apply(this, arguments);
    if (MR.flag("call_" + b)) return; MR.setFlag("call_" + b);
    MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!"); await MR.sayAll(c);
    if (b === "badge_wing") await S.reactorCall(w);   // all eleven badges: Dr. Bondar calls about the glow under Reactor 4
  };
  MR.objective = () => {
    const f = MR.flag, B = (b) => MR.G.badges.includes(b);
    if (!f("exp_open") || B("badge_wing")) return objective();
    if (!f("eg_arrived")) return "Professor Almond built something new in the Rhode Island BioLab. Go see the Spore Gate!";
    if (!f("eg_gym_open")) return f("eg_samira_met") ? "Find three clues in the royal tomb, then bring them to Dr. Nour at the dig house." : "In the Valley of the Kings, find Dr. Samira Nour at the dig house, in the northwest corner of the camp.";
    if (!B("badge_scarab")) return "Battle Dr. Nour in the Tomb Hall, on the south side of the dig camp. Turn the mirrors to let the sun in.";
    if (!B("badge_truffle")) return "Travel the network to Alba, Italy, and follow Tartufo the truffle dog through Nonna Rosa's grove.";
    if (!B("badge_quarry")) return "Travel the network to Paris and follow the black line through the old quarries to Bastien.";
    if (!B("badge_koji")) return "Travel the network to Tokyo and get the koji just right in Haruka's koji room.";
    return "Travel the network to Transylvania and tiptoe past the sleeping bats to Dr. Lupu's cave below the castle.";
  };
})();
