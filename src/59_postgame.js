// After the Moon: the Biodome tape, Chornobyl and Pripyat, the Blue Mountains of Oregon, and the final double battle with
// Professor Almond and the forager of the other gender in Memorial Park. Maps and species: 18_data_postgame.js.
Object.assign(MR.BADGES, { badge_shield: "Shield", badge_rhizo: "Rhizomorph" });

// The other forager: whoever the player didn't pick on the title screen.
MR.partner = () => (MR.G && MR.G.look === "f" ? { name: "Jonah", sprite: "player_m" } : { name: "Nora", sprite: "player_f" });
for (const [map, id] of [["malheur", "ml_partner"], ["trail1", "fin_partner"]]) {
  const n = MR.MAPS[map].npcs.find((q) => q.id === id); if (n) Object.defineProperty(n, "sprite", { get: () => MR.partner().sprite, enumerable: true });
}

// ---------------- placeholder art until new art is made ----------------
(() => {
  const A = MR.ASSETS || (MR.ASSETS = {});
  const alias = {};   // every post-Moon building now has its own art in art/props
  for (const [k, v] of Object.entries(alias)) if (!A["props/" + k] && A["props/" + v]) A["props/" + k] = A["props/" + v];
  if (typeof document === "undefined") return;
  // A few landmarks drawn in code (simple pixel art) so they read as what they are.
  const paint = (key, w, h, fn) => { if (A["props/" + key]) return; const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    const r = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
    const ln = (x0, y0, x1, y1, col, t = 2) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - t / 2, y0 + (y1 - y0) * i / n - t / 2, t, t, col); };
    fn(r, ln, g); A["props/" + key] = c.toDataURL(); };
  paint("ferris_wheel", 192, 200, (r, ln) => {          // Pripyat's yellow Ferris wheel, rusting
    const cx = 96, cy = 88, R = 78;
    ln(cx, cy, 40, 196, "#6a5a4a", 5); ln(cx, cy, 152, 196, "#6a5a4a", 5); ln(56, 150, 136, 150, "#6a5a4a", 3);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ln(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, "#b8a040", 2); }
    for (let i = 0; i < 360; i += 1) { const a = i / 180 * Math.PI; r(cx + Math.cos(a) * R - 2, cy + Math.sin(a) * R - 2, 4, 4, i % 40 < 6 ? "#8a5a2a" : "#d8c040"); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; r(x - 7, y, 14, 12, "#e8d040"); r(x - 7, y, 14, 3, "#a87a2a"); r(x - 5, y + 4, 10, 4, "#4a4a3a"); }
    r(cx - 6, cy - 6, 12, 12, "#8a6a3a"); r(30, 194, 132, 6, "#5a5a52");
  });
  paint("ch_arch", 192, 96, (r) => {                     // the New Safe Confinement arch, far away on the skyline
    for (let x = 0; x < 192; x++) { const t = (x - 96) / 96, h = 86 * Math.sqrt(Math.max(0, 1 - t * t)); r(x, 96 - h, 1, h, x % 16 < 2 ? "#8a96a4" : "#c8d0da"); r(x, 96 - h, 1, 3, "#eef2f6"); }
  });
  paint("fire_lookout", 96, 176, (r, ln) => {            // a Forest Service fire lookout tower
    ln(14, 174, 30, 60, "#6a4a2a", 4); ln(82, 174, 66, 60, "#6a4a2a", 4);
    for (let y = 70; y < 170; y += 24) { ln(17 + (170 - y) * -0.0, y, 79, y + 22, "#7a5a32", 2); ln(79, y, 17, y + 22, "#7a5a32", 2); r(16, y, 64, 3, "#7a5a32"); }
    r(18, 36, 60, 26, "#c8a870"); for (let x = 22; x < 76; x += 12) r(x, 40, 9, 12, "#8ab0c8");
    r(12, 60, 72, 4, "#6a4a2a"); for (let i = 0; i < 14; i++) r(48 - i * 3.4, 22 + i, 6.8 * i, 1.4, "#5a3a22"); r(10, 34, 76, 4, "#4a2a18");
  });
  paint("fungus_heart", 128, 72, (r, ln) => {            // a fir stump wrapped in black rhizomorphs, honey mushrooms on top
    r(14, 30, 100, 42, "#6a4a30"); r(14, 28, 100, 6, "#b89060"); for (let x = 16; x < 112; x += 7) r(x, 36, 2, 34, "#4a3220");
    for (let i = 0; i < 8; i++) ln(18 + i * 13, 72, 10 + i * 15 + (i % 2 ? 10 : -6), 36, "#14100c", 2);
    for (let i = 0; i < 9; i++) { const x = 24 + i * 10 + (i % 2) * 3, h = 10 + (i % 3) * 5; r(x + 3, 28 - h, 3, h, "#d8b880"); r(x - 3, 24 - h, 14, 6, "#a8743a"); r(x, 23 - h, 6, 2, "#6a4220"); }
  });
  paint("burnt_snag", 32, 96, (r, ln) => {               // a tree killed by fire, still standing
    r(12, 6, 8, 90, "#221c18"); r(14, 6, 2, 88, "#3a302a"); ln(16, 30, 4, 20, "#221c18", 3); ln(16, 46, 28, 36, "#221c18", 3); ln(16, 62, 6, 56, "#221c18", 2);
  });
})();

// ---------------- the Biodome tape: opens Chornobyl ----------------
Object.assign(MR.Scripts.arrive, {
  chernobyl: ["The roots let go of you in a quiet birch wood. Old houses peek through the trees, some with their windows boarded up.",
    "It's very still. A bird calls somewhere. A ranger in a green jacket waves you over."],
  oregon: ["The roots release you under tall pines. The air smells like warm bark and pine needles.", "Blue-gray ridges roll away to the horizon. Welcome to the Blue Mountains of eastern Oregon!"],
});

Object.assign(MR.Scripts, {
  async postMoonCall(w) {
    if (MR.flag("ch_open")) return false;
    await MR.sayAll(["PROF. ALMOND: Oh, one more thing! Dr. Reyes left me the old Biodome tape reels. I've been listening to them all week.", "PROF. ALMOND: Listen to this one."]);
    MR.Audio.sfx("select");
    await MR.sayAll(["TAPE: \"Biodome log, day 211. Houston relayed a rumor today. A Soviet team is testing dark, melanin-rich fungi as radiation shielding too.\"",
      "TAPE: \"If they're right, black fungi could protect a crew someday. Note to self: compare cultures with them, if we're ever allowed to talk.\"",
      "PROF. ALMOND: Dark fungi turned up again years later, in a place nobody expected.",
      "PROF. ALMOND: In 1986, a reactor exploded at the Chornobyl power plant in Ukraine. You may know it as Chernobyl. Over 100,000 people had to leave their homes.",
      "PROF. ALMOND: Years later, scientists found black, melanin-rich fungi growing on the walls inside the ruined reactor building. Some even seemed to grow toward the radiation.",
      "PROF. ALMOND: Do they actually use radiation for energy? That's still an open question. A radiobiologist there, Dr. Olena Bondar, is trying to find out.",
      "PROF. ALMOND: And here's the strange part. The network has started pulling TOWARD Chornobyl. Touch the great oak's roots and see for yourself.",
      "PROF. ALMOND: The Zone is safe to visit on the marked paths with the rangers. Listen to them, and don't eat ANYTHING that grows there. I mean it!"]);
    MR.setFlag("ch_open"); MR.autosave();
    return true;
  },
  async ch_guide() {
    if (!MR.flag("ch_met_guide")) {
      MR.setFlag("ch_met_guide");
      return MR.sayAll(["RANGER KATERYNA: You came out of the old oak? Professor Almond said you might. Welcome to Chornobyl!",
        "RANGER KATERYNA: Most of the world says Chernobyl, the Russian way. In Ukrainian we say Chornobyl.",
        "RANGER KATERYNA: This town is inside the Exclusion Zone, the land around the power plant. Scientists, rangers and firefighters work here in shifts.",
        "RANGER KATERYNA: Three rules. Stay on the paths. Don't eat anything that grows here, not mushrooms, not berries. And don't sit on the moss.",
        "RANGER KATERYNA: Mushrooms are some of the worst for cesium. They pull it up out of the soil into their caps.",
        "RANGER KATERYNA: Battling the wild mushrooms is fine. Just no snacking! Dr. Bondar is waiting for you at the Fungi Lab, on the south side of town."]);
    }
    return MR.sayAll(["RANGER KATERYNA: Paths, no snacking, no moss naps. The Fungi Lab is on the south side of town.", "RANGER KATERYNA: Pripyat is down the road to the east, 3 km from the power plant."]);
  },
  async bondar_lab(w) {
    if (MR.flag("ch_kit_found")) {
      MR.setFlag("ch_kit"); MR.Scripts.removeHidden(w, "ch_kit"); MR.Audio.sfx("catch");
      return MR.sayAll([`${MR.G.name} handed over the sample kit.`, "DR. BONDAR: The kit! And every vial still sealed. Thank you!",
        "DR. BONDAR: I've opened the hatch to the Root Tunnels. It's by the road, south of the great oak. Meet me at the bottom, and bring your best team!"]);
    }
    if (MR.flag("ch_quest")) return MR.say("DR. BONDAR: The school is in Pripyat, east of town. The kit should still be in one of the classrooms.");
    MR.setFlag("ch_quest");
    return MR.sayAll(["DR. BONDAR: You must be Professor Almond's forager! I'm Olena Bondar. Welcome to my lab.",
      "DR. BONDAR: In the 1990s, Ukrainian scientists led by Nelli Zhdanova found black fungi growing on the walls inside the ruined reactor building.",
      "DR. BONDAR: Their dark pigment is melanin, the same pigment that colors your skin and hair. Some of them even grew toward the radiation.",
      "DR. BONDAR: In 2007, a lab in New York found that some melanin-rich fungi grew faster under radiation. Do they feed on it? Maybe. We're still testing that.",
      "DR. BONDAR: And in 2018, a fungus like these, Cladosporium, flew on the International Space Station to see if it could block radiation. It blocked a little!",
      "DR. BONDAR: Now, a favor. My student left our sample kit in the old school in Pripyat when a storm rolled in. Could you bring it back?",
      "DR. BONDAR: Pripyat is east of town. Bring the kit back, and I'll open the Root Tunnels so we can battle."]);
  },
  async pr_kit(w) {
    MR.setFlag("ch_kit_found"); MR.Scripts.removeHidden(w, "ch_kit_found"); MR.Audio.sfx("catch");
    await MR.say(`${MR.G.name} found Dr. Bondar's sample kit! The vials of fungus cultures are all sealed tight.`);
    return MR.say(MR.flag("ch_quest") ? "Better bring it back to the Fungi Lab in Chornobyl." : "A label reads: ZONE FUNGI LAB, CHORNOBYL. DR. O. BONDAR.");
  },
  async bondar_win() {
    await MR.sayAll(["DR. BONDAR: Fungi can't undo what happened here. But they show us how life comes back, slowly, in its own way.",
      "DR. BONDAR: Your network is humming toward the west now. Toward a forest in Oregon with a fungus so humongous, you can spot it from an airplane."]);
  },
  async bondar_post() {
    return MR.sayAll(["DR. BONDAR: Thank you for the kit. My student is very embarrassed.", "DR. BONDAR: Say hello to Professor Almond. And to your Moon fungus, from its cousins on the reactor walls."]);
  },
  async or_ranger() {
    const P = MR.partner();
    if (!MR.flag("or_met_ranger")) {
      MR.setFlag("or_met_ranger");
      return MR.sayAll(["RANGER DALE: Well, look at that. Somebody just stepped out of the old tree. Welcome to the Blue Mountains!",
        "RANGER DALE: You here for the Humongous Fungus too? Everybody is, sooner or later.",
        "RANGER DALE: Most of it is underground, under the Malheur National Forest north of town. Up top you just see rings of dead firs, and honey-colored mushrooms in the fall.",
        `RANGER DALE: Another young forager, ${P.name}, went up the trail this morning. Said the roots were glowing up at the Fungus Heart.`,
        "RANGER DALE: Dr. Calder closed the Rhizomorph Tunnels until somebody checks on that. Maybe you can help."]);
    }
    return MR.say("RANGER DALE: The Malheur Forest trail starts at the north edge of town. The Fungus Heart is at the very top.");
  },
  async partner_heart(w) {
    const P = MR.partner();
    if (MR.flag("or_partner")) return MR.say(`${P.name.toUpperCase()}: Go on, touch the Fungus Heart! I'll be right here.`);
    MR.setFlag("or_partner");
    await MR.sayAll(["???: Oh! Did you come through the network too? I knew it!",
      `${P.name.toUpperCase()}: I'm ${P.name}. I started out on the West Coast, with the professor's field notes and a map of glowing roots.`,
      `${P.name.toUpperCase()}: Everywhere I went, I found node trees. And they all seem to lead here. Look at the cords on that stump. They're pulsing!`,
      `${P.name.toUpperCase()}: I think this is the oldest node of all. Go on, touch it. I'll watch your back.`]);
  },
  async fungus_heart(w) {
    if (!MR.flag("or_partner")) await MR.Scripts.partner_heart(w);
    if (MR.flag("humongous_caught")) return MR.say("The old stump is quiet. Under your feet, the Humongous Fungus keeps growing, a few inches a year, like it has for thousands of years.");
    await MR.say("The black root cords around the stump pulse with light. Deep under your feet, something enormous stirs.");
    for (let n = 0; n < 2; n++) { await MR.fade(0.5, 110, 0xe8c070); await MR.fade(0, 110, 0xe8c070); }
    w.cameras.main.shake(900, 0.007); MR.Audio.sfx("superhit");
    await MR.say("The Humongous Fungus rises!");
    const r = await w.battle({ kind: "wild", foeTeam: [MR.makeMon("humongous_fungus", 60)] }); MR.Audio.play(w.map.music);
    if (r === "lose") return;
    if (r === "caught") MR.setFlag("humongous_caught");
    else await MR.say(r === "run" ? "You back away. The cords keep pulsing softly." : "The cords sink back into the soil. A fungus this big never really goes anywhere. You could try again.");
    if (MR.flag("or_heart") || r === "run") return;
    MR.setFlag("or_heart");
    const P = MR.partner(), n = w.npcs.find((q) => q.def.id === "ml_partner");
    await MR.sayAll([`${P.name.toUpperCase()}: Did you feel that? Every node we've touched connects to this one. Johnston, Qingyuan, Florida, Boston, the Alps, Chornobyl...`,
      `${P.name.toUpperCase()}: Real fungi can't carry people around the world, of course. But this network is special. It's like a map of everywhere fungi matter.`,
      `${P.name.toUpperCase()}: I have to tell the professor! See you around, ${MR.G.name}!`]);
    if (n) { await MR.fade(1, 300); n.spr.destroy(); w.npcs = w.npcs.filter((q) => q !== n); await MR.fade(0, 300); }
    MR.Audio.sfx("select"); await MR.say("Your phone buzzes. A text from Ranger Dale: TUNNELS ARE OPEN. DR. CALDER IS WAITING FOR YOU.");
    MR.autosave();
  },
  async calder_win() {
    await MR.say("DR. CALDER: That old fungus up north was growing here THOUSANDS of years before any of us showed up. Treat it with respect, and it'll outlast us all.");
  },
  async calder_post() {
    return MR.sayAll(["DR. CALDER: Fire, root rot, recovery. Out here it's all one cycle, and fungi are in every part of it.", "DR. CALDER: Professor Almond called. Sounds like you've got somewhere to be!"]);
  },

  // ---------------- the finale ----------------
  async finale(w) {
    const P = MR.partner(), G = MR.G, Pn = P.name.toUpperCase();
    if (!MR.flag("finale_intro")) {
      MR.setFlag("finale_intro");
      await MR.sayAll([...(MR.flag("beat_champion") ? ["PROF. ALMOND: There you are, Champion! I hear you two already met on the Battle Isles.", `${Pn}: We did. You never told me your other student was this good, Professor!`] : ["PROF. ALMOND: There you are! I'd like you to meet my other student.", `${Pn}: Hi again! So YOU'RE the student the Professor kept talking about.`]), `PROF. ALMOND: Those field notes ${P.name} carried out west? I wrote them. I sent a copy to each coast.`,
        `PROF. ALMOND: While you traveled the network from the east, ${P.name} traveled it from the west. You two mapped it from both ends!`,
        "PROF. ALMOND: Every node tree, every tunnel, every town. One network, and it comes back here, to Memorial Park, where you saved me from a slime mold.",
        "PROF. ALMOND: So here's my last lesson. Fungi almost never work alone. They partner with trees, with algae, with bacteria, with each other.",
        `PROF. ALMOND: So let's battle the way fungi live: symbiotically! ${P.name} and I, against you and your team.`, `${Pn}: Don't hold back. We won't!`]);
    }
    const ready = G.party.filter((m) => m.hp > 0).length;
    if (ready < 2) return MR.say("PROF. ALMOND: A double battle needs at least two mushrooms that can still battle. Rest up first!");
    if (!(await MR.ask("PROF. ALMOND: Ready for the final battle?"))) return MR.say("PROF. ALMOND: Take your time. We'll be right here.");
    const mine = MR.STARTERS[G.starter || 0], left = MR.STARTERS.find((s) => s !== mine && s !== G.rivalStarter) || "king_bolete";
    MR.Audio.play("final");
    const res = await w.battle({ kind: "trainer", double: true, noBlackout: true, music: "final", versusName: `Almond & ${P.name}`,
      // Tom: everyone on Almond's and the partner's teams is level 100
      foeTeam: [MR.makeMon("turkey_tail", 100), MR.makeMon("lions_mane", 100), MR.makeMon("artists_conk", 100)],
      foeTeam2: [MR.makeMon("titan_mushroom", 100), MR.makeMon("american_caesars", 100), MR.makeMon(left, 100)],
      trainer: { name: "Almond", cls: "Professor", sprite: "prof", money: 9000, after: ["Immaculate. Simply immaculate!"] },
      trainer2: { name: P.name, sprite: P.sprite, after: ["You two make a great team. I mean you and ALL your mushrooms."] } });
    MR.Audio.play(w.map.music);
    if (res !== "win") { MR.healParty(); return MR.sayAll(["PROF. ALMOND: Ha! A good try. Partners take practice.", "PROF. ALMOND: I patched up your team. Come back when you're ready."]); }
    await MR.sayAll(["PROF. ALMOND: When I was young, I read Dr. Reyes's notes and dreamed of a world where people understood fungi. Now look at you two.",
      "PROF. ALMOND: You've seen fungi feed forests, heal patients, start fires, clean water, shield astronauts, and help a hurt place slowly come back to life.",
      `${Pn}: And we only met because a fungus connected us. That's kind of perfect.`,
      "PROF. ALMOND: Never stop being curious. And never eat a wild mushroom unless an expert checks it!"]);
    MR.setFlag("finale_done");
    await MR.fade(1, 600);
    w.npcs.filter((q) => /^fin_/.test(q.def.id)).forEach((q) => q.spr.destroy()); w.npcs = w.npcs.filter((q) => !/^fin_/.test(q.def.id));
    await MR.fade(0, 1);
    await MR.Scripts.credits();
    MR.healParty(); G.healPoint = { map: "home", x: 6, y: 5 }; MR.autosave();
    await MR.say("PROF. ALMOND (phone): There are still species out there to catch, you know. The network will always be there.");
  },
});

// ---------------- hooks into the main story ----------------
(() => {
  const S = MR.Scripts;
  const credits = S.credits, ending = S.ending, prof = S.prof, afterBadge = S.afterBadge, shop = S.shop;
  S.credits = async function () { if (!MR.flag("finale_done")) return; return credits.apply(this, arguments); };   // the credits roll after the finale now
  S.ending = async function (w) { await ending.apply(this, arguments); await S.postMoonCall(w); };
  S.prof = async function (w) { if (MR.flag("moon_done") && !MR.flag("ch_open")) return S.postMoonCall(w); return prof.apply(this, arguments); };
  S.afterBadge = async function (w, b) {
    const calls = {
      badge_shield: { prof: ["PROF. ALMOND: The Shield Badge! Dark fungi as a shield... the Biodome team would be thrilled.",
          "PROF. ALMOND: Something new just lit up on my network map. A huge signal under the Blue Mountains of eastern Oregon. Huge! The network should take you there now."],
        mom: ["MOM: Honey, were you really in Chornobyl? Did you eat anything you found?", "MOM: Not one mushroom? Good. ESPECIALLY there. Grandma says she's proud of you."] },
      badge_rhizo: { prof: ["PROF. ALMOND: The Rhizomorph Badge! You've done it all.", "PROF. ALMOND: I can finally see the whole map. Every town you visited is on one network.",
          "PROF. ALMOND: Meet me in Memorial Park, north of Johnston, by the war memorial. Where we first met. I'm bringing someone."],
        mom: ["MOM: Oregon! How exciting! Did you eat anything you found?", "MOM: You found morels and DIDN'T eat them? Who raised you? ...Oh, right. Me. Good job, sweetie."] },
    }, c = calls[b];
    if (!c) return afterBadge.apply(this, arguments);
    if (MR.flag("call_" + b)) return; MR.setFlag("call_" + b);
    if (b === "badge_rhizo") MR.setFlag("finale_ready");
    MR.Audio.sfx("select"); await MR.say("Your phone rings. It's Professor Almond!"); await MR.sayAll(c.prof);
    MR.Audio.sfx("select"); await MR.say("Your phone rings again. It's Mom."); await MR.sayAll(c.mom);
  };
  const greet = { ch_market: "Dobryi den! Good day! Everything here comes from outside the Zone.", or_post: "Howdy! Heading up the mountain? You'll want supplies." };
  S.shop = async function (w, def) { if (greet[w.map.id]) return MR.Screens.shop(MR.ui, def.arg, greet[w.map.id]); return shop.apply(this, arguments); };

  const objective = MR.objective;
  MR.objective = () => {
    const f = MR.flag, B = (b) => MR.G.badges.includes(b);
    if (!f("moon_done") || f("finale_done")) return objective();
    if (!f("ch_open")) return "Talk to Professor Almond at the Rhode Island BioLab in Johnston.";
    if (!B("badge_shield")) {
      if (!f("seen_chernobyl")) return "Touch the great oak's roots in Johnston and travel the network to Chornobyl, Ukraine.";
      if (!f("ch_quest")) return "In Chornobyl, visit Dr. Bondar at the Zone Fungi Lab on the south side of town.";
      if (!f("ch_kit_found")) return "Find Dr. Bondar's sample kit in the old school in Pripyat, east of Chornobyl.";
      if (!f("ch_kit")) return "Bring the sample kit back to Dr. Bondar at the Zone Fungi Lab in Chornobyl.";
      return "Beat Dr. Bondar in the Polissya Root Tunnels. The hatch is by the road, south of the great oak in Chornobyl.";
    }
    if (!B("badge_rhizo")) {
      if (!f("seen_oregon")) return "Travel the fungal network to the Blue Mountains of Oregon.";
      if (!f("or_heart")) return "Hike north through the Malheur Forest to the Fungus Heart.";
      return "Beat Dr. Calder in the Rhizomorph Tunnels in the Blue Mountains. The cave is north of the ranger station.";
    }
    return "Meet Professor Almond by the war memorial in Memorial Park, north of Johnston.";
  };
})();
