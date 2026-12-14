// Gym puzzle scripts (data in 19b_data_puzzles.js).
Object.assign(MR.Scripts, {
  async pz_say(w, def) { await MR.sayAll([].concat(def.arg)); },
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
