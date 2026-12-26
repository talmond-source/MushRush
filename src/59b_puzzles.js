// Gym puzzle scripts (data in 19b_data_puzzles.js).
Object.assign(MR.Scripts, {
  async pz_say(w, def) { await MR.sayAll([].concat(def.arg)); },
  // cord puzzles (map.cord): start or restart the cord at the living stump, and the moment it rots the plug
  async cord_start(w, def) {
    const P = w.map.cord, p = w.player;
    if (MR.flag(P.flag)) return MR.say("Black rhizomorphs run from this stump all the way to where the plug of roots used to be.");
    const a = [].concat(def.arg);
    if (w.cord) { if (await MR.ask("Pull your cord back into the stump and start over?")) { w.cordClear(); w.cordBegin(); MR.Audio.sfx("select"); } return; }
    if (p.x !== P.start[0] || p.y !== P.start[1]) return MR.say("Stand on the soil just above the stump to start a cord.");
    await MR.sayAll(a.slice(0, -1));
    if (!(await MR.ask(a[a.length - 1]))) return;
    await MR.sayAll(["The number over the tip shows how far the cord can still grow. Grow it next to a dead stump to feed it and grow farther.", "Feed it on all four dead stumps. Step back onto the cord to pull it back one tile."]);
    w.cordBegin(); MR.Audio.sfx("heal");
  },
  async ora_solved(w, P) {
    MR.Audio.sfx("catch"); MR.setFlag(P.flag); w.cordClear();
    await MR.sayAll(["The cord joins the last stump! Fed on all that wood, the honey fungus sends cords to the plug of dead roots. It rots soft and crumbles away!",
      "That's how the Humongous Fungus grew so big: cord by cord, root by root."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
  // push puzzles (map.push): put the room back as it started, and the moment the last tray lands on its plate
  async push_reset(w, def) {
    const a = [].concat(def.arg); await MR.sayAll(a.slice(0, -1));
    if (!(await MR.ask(a[a.length - 1]))) return;
    MR.Audio.sfx("select"); const p = w.player; await MR.fade(1, 200); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 200);
    await MR.say("Clank! The trays roll back to where they started.");
  },
  async cha_solved(w, P) {
    MR.Audio.sfx("catch"); MR.setFlag(P.flag);
    await MR.sayAll(["All three hot spots are covered. The Geiger counter by the blast door slows to a few quiet clicks.", "The lamp turns green, and the blast door swings open!",
      "A real layer of fungus only blocks a little radiation. Scientists are still testing it as a shield for astronauts."]);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
  async pz_switch(w, def) {
    const a = def.arg; if (MR.flag(a.flag)) return;
    if (a.needs && !MR.flag(a.needs)) return MR.sayAll([].concat(a.notYet));   // a step that has to wait for the one before it
    await MR.sayAll([].concat(a.text)); MR.Audio.sfx("heal"); MR.setFlag(a.flag);
    const n = a.group.filter((f) => MR.flag(f)).length;
    if (n === a.group.length) { MR.setFlag(a.done); MR.Audio.sfx("catch"); await MR.sayAll([].concat(a.doneText)); }
    else await MR.say(`(${n} of ${a.group.length} done.)`);
    const p = w.player; await MR.fade(1, 120); w.loadMap(w.map.id, p.x, p.y, p.face); await MR.fade(0, 120);
  },
});
Object.assign(MR.Scripts, {
  async wh_pile(w) {
    if (MR.flag("wh_cleared")) return;
    if (!MR.G.party.length) return MR.say("A heap of old grow-kit bags, bursting with yellow mushrooms.");
    await MR.sayAll(["A heap of spent grow-kit bags, bursting with golden oysters.", "The whole pile shivers. The biggest clusters break loose!"]);
    const ok = await MR.Scripts.wildSeries(w, [["golden_oyster", 21], ["golden_oyster", 23]]); if (!ok) return;
    MR.setFlag("wh_cleared"); MR.Scripts.removeHidden(w, "wh_cleared"); MR.addItem("wicker", 3); MR.Audio.sfx("catch");
    await MR.sayAll(["You bag up the old kits for the trash, so their spores can't reach the swamp.", `Under the pile, ${MR.G.name} found 3 Wicker Baskets!`]);
  },
});
