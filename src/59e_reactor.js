// Reactor 4 and the E.F. (Elephant's Foot) Radiotroph (Tom, Dec 16), after all eleven badges since the Dec 30 story order.
// The power plant is at the east end of Pripyat's main avenue (maps: 18_data_postgame.js). Until the Wing Badge the door is
// locked. After it, Dr. Bondar calls, meets you outside, and the E.F. Radiotroph waits by the Elephant's Foot at Lv. 91, just
// above the last expansion leader (Dr. Lupu, Lv. 87-89). Its battle is different: bags don't work, you beat it to 0 HP, and then
// a cutscene catches it (53_scene_battle.js koCatch). You can battle it again until it is caught. It is the only mushroom that
// can grow past Lv. 100, up to Lv. 110 (MR.LEVEL_CAP). Catching it opens the Battle Isles (isles_open).
MR.EF_LEVEL = 91;
MR.makeEF = () => {
  const m = MR.makeMon("ef_radiotroph", MR.EF_LEVEL);
  m.moves = ["nuclear_redirect", "spore_storm", "luciferin_beam", "bioluminate"].map((id) => ({ id, pp: MR.MOVES[id].pp }));
  return m;
};

Object.assign(MR.Scripts, {
  async reactorCall() {
    MR.Audio.sfx("select"); await MR.say("Your phone rings again. It's Dr. Bondar, calling from Chornobyl!");
    await MR.sayAll(["DR. BONDAR: Eleven badges! Professor Almond told me everything. Now I have news for you.",
      "DR. BONDAR: Our cameras picked up a purple glow deep under Reactor 4, in the corridor with the Elephant's Foot.",
      "DR. BONDAR: Something huge is growing down there. Meet me at the power plant, at the east end of Pripyat's main avenue. Bring your strongest team!"]);
  },
  async plant_guard() {
    if (MR.flag("reactor_open")) return MR.sayAll(["RANGER: Dr. Bondar got special permission for you. Do exactly what she says in there.",
      "RANGER: In real life, nobody walks into Reactor 4. Robots and cameras go in for us."]);
    return MR.sayAll(["RANGER: This is Reactor 4 of the Chornobyl Nuclear Power Plant. No visitors past this point.",
      "RANGER: On 26 April 1986, a safety test went wrong and this reactor exploded. Radioactive dust blew across much of Europe.",
      "RANGER: The building is still far too dangerous to go inside. Only scientists with special permission get near that door."]);
  },
  // first visit: the camera pulls back so the whole reactor building fits on screen, then returns to the player
  async plant_reveal(w) {
    MR.setFlag("seen_plant");
    const cam = w.cameras.main, Z = MR.ZOOM, wait = (ms) => new Promise((r) => w.time.delayedCall(ms, r));
    cam.stopFollow(); cam.removeBounds();
    cam.pan(17 * 16, 150, 1600, "Sine.easeInOut"); cam.zoomTo(Math.max(1, Z / 2), 1600, "Sine.easeInOut");
    await wait(1700);
    await MR.sayAll(["Past the trees stands Reactor 4 of the Chornobyl Nuclear Power Plant.",
      "This is how the world first saw it in 1986: the roof blown open and the walls scorched."]);
    cam.pan(w.player.spr.x, w.player.spr.y - 8, 1200, "Sine.easeInOut"); cam.zoomTo(Z, 1200, "Sine.easeInOut");
    await wait(1300);
    const pw = w.mw * 16, ph = w.mh * 16, vw = MR.W / Z, vh = MR.H / Z;
    cam.setBounds(Math.min(0, (pw - vw) / 2), Math.min(0, (ph - vh) / 2), Math.max(pw, vw), Math.max(ph, vh));
    cam.startFollow(w.player.spr, true, 1, 1, 0, -8);
  },
  async reactor_gate(w) {
    if (!MR.flag("reactor_open")) {
      await MR.say("The steel door is locked tight. A sign on it reads: AUTHORIZED SCIENTISTS ONLY.");
      return MR.Scripts.stepBack(w);
    }
    await MR.Scripts.bondar_plant(w);
    const wd = w.map.warps.find((q) => q.to === "pr_reactor");
    if (MR.flag("ef_briefed") && wd) return w.warp(wd);
  },
  async bondar_plant() {
    if (MR.flag("ef_caught")) return MR.sayAll(["DR. BONDAR: A fungus living on the Elephant's Foot itself. I'll be writing about this one for years!",
      "DR. BONDAR: Take good care of it. It can keep growing all the way to level 110. No other mushroom can ever pass level 100."]);
    if (MR.flag("ef_briefed")) return MR.say("DR. BONDAR: Down the corridor, by the Elephant's Foot. Beat it until it can't fight, then use the Spore Jar. Quickly!");
    await MR.sayAll(["DR. BONDAR: You came! This is Reactor 4, the one that exploded in 1986.",
      "DR. BONDAR: After the explosion, the nuclear fuel got so hot that it melted through concrete and steel and flowed down into the basement.",
      "DR. BONDAR: It cooled into a wrinkled black lump. Workers named it the Elephant's Foot, because that's what it looked like.",
      "DR. BONDAR: When they found it, standing next to it for a few minutes could kill a person. It's much weaker now, but still dangerous.",
      "DR. BONDAR: Real scientists send robots and cameras down there. You'll wear my heaviest protective suit, and you'll stay only a few minutes.",
      `DR. BONDAR: Our cameras saw a Radiotroph growing on the Foot, bigger than any I've ever seen. Level ${MR.EF_LEVEL}, and still growing!`,
      "DR. BONDAR: A bag won't hold it. Battle it until it can't fight anymore. Then my sterile Spore Jar will do the rest."]);
    MR.setFlag("ef_briefed"); MR.Audio.sfx("select");
    await MR.say(`${MR.G.name} put on the protective suit. Dr. Bondar unlocked the steel door.`);
    MR.autosave();
  },
  async ef_battle(w) {
    if (MR.flag("ef_caught")) return;
    const again = MR.flag("ef_seen");
    await MR.sayAll(again ? ["The E.F. Radiotroph glows on the Elephant's Foot. It senses you again!"]
      : ["A wrinkled black mass fills the end of the corridor: the Elephant's Foot.", "Black fungus covers it like velvet, glowing a faint purple. The whole corridor hums."]);
    if (!MR.G.party.some((m) => m.hp > 0)) return MR.say("Your mushrooms can't battle right now. Better heal them first!");
    if (MR.G.party.length >= 6 && MR.pcFree() <= 0) return MR.say("Your team and your Specimen Cabinet are full. Make room before you battle it!");
    MR.setFlag("ef_seen");
    for (let n = 0; n < 2; n++) { await MR.fade(0.5, 110, 0xb89aff); await MR.fade(0, 110, 0xb89aff); }
    w.cameras.main.shake(900, 0.008); MR.Audio.sfx("superhit");
    await MR.say(`The E.F. Radiotroph rises! It's level ${MR.EF_LEVEL}!`);
    const r = await w.battle({ kind: "wild", foeTeam: [MR.makeEF()], koCatch: true, noCatch: "It's far too strong for that! Battle it until it can't fight anymore." });
    MR.Audio.play(w.map.music);
    if (r === "caught") {
      MR.setFlag("ef_caught"); MR.Scripts.removeHidden(w, "ef_caught");
      await MR.sayAll(["The corridor goes quiet. Only the old Elephant's Foot is left, dark and cracked.", "Time's up in here. Dr. Bondar is waiting outside!"]);
      await MR.Scripts.islesCall(w);
      return MR.autosave();
    }
    if (r === "run") return MR.say("You back away down the corridor. The E.F. Radiotroph keeps glowing. It will still be here.");
  },
});

// Right after the catch, Professor Almond calls: the network can now reach the Battle Isles.
MR.Scripts.islesCall = async function () {
  if (MR.flag("call_isles")) return; MR.setFlag("call_isles");
  MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!");
  await MR.sayAll(["PROF. ALMOND: Dr. Bondar just told me. You caught the E.F. Radiotroph! It's the only mushroom that can grow past level 100. Train it well.",
    "PROF. ALMOND: And now that the network has felt it, I can see the whole map. Every town you visited is on it... and one node I've never reached. A chain of islands, far out at sea.",
    "PROF. ALMOND: Foragers call them the Battle Isles. Three of the strongest trainers anywhere wait there, the Triple Threat, and a champion after them.",
    "PROF. ALMOND: Any node tree will take you there now. Go see how far you've come!"]);
};

// Dr. Bondar's call comes after Professor Almond's Wing Badge call (59f_expansion.js).
(() => {
  const objective = MR.objective;
  MR.objective = () => {
    if (MR.flag("reactor_open") && !MR.flag("ef_caught"))
      return MR.flag("ef_briefed") ? "Go into Reactor 4 and find the E.F. Radiotroph by the Elephant's Foot." : "Meet Dr. Bondar at Reactor 4, at the east end of Pripyat's main avenue.";
    return objective();
  };
})();
