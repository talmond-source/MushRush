// The Battle Tower on Easter Island (Rapa Nui): Tom's design, Dec 30-31. It opens after the Memorial Park finale.
//  - SINGLE brings 3 mushrooms, DOUBLE brings 4, the same formats and team pick as nearby link battles (22_link.js FORMATS,
//    60_link_ui.js pickTeam). Everyone fights at Lv. 100, yours and theirs; the E.F. Radiotroph is allowed, capped at 100.
//  - Battles come in sets of 7. Your team is healed before every battle and nothing you use carries back to your real team:
//    the battles use copies (MR.Link.formatTeam), give no Exp. and no money, and no items can be used.
//  - Each win adds to your winning streak and earns Battle Points (BP); a loss ends the streak. BP buy rare items at the
//    prize counter. The Tower Master waits at battle 21 (silver) and 49 (gold), in each format.
// The rules here have no Phaser in them (tested in test/tower.test.js); the scripts and screens are in 59h_tower.js,
// the island and the rooms in 18d_data_easter.js.
MR.Tower = (() => {
  const LEVEL = 100, SET = 7;
  const LEGENDS = ["tinder_polypore", "black_mold", "ef_radiotroph", "humongous_fungus"];
  const MASTER = { name: "Marama", cls: "Tower Master", sprite: "tw_master", at: { 21: "silver", 49: "gold" } };   // name: placeholder until Tom picks one

  // Tower trainers: 8 classes (art prompts 258-273). Each prefers some types, or a kind of mushroom (the chef only brings
  // edible ones), and has a few names to pick from.
  const CLASSES = [
    { id: "ace_m", cls: "Ace Forager", sprite: "tw_ace_m", names: ["Dario", "Kofi", "Mateo", "Rafael", "Tane"], types: null },
    { id: "ace_f", cls: "Ace Forager", sprite: "tw_ace_f", names: ["Ana", "Leilani", "Priya", "Sofia", "Ingrid"], types: null },
    { id: "professor", cls: "Professor", sprite: "tw_professor", names: ["Dr. Hale", "Dr. Moreau", "Dr. Okafor", "Dr. Sato"], types: ["SPORE", "LICHEN", "GLOW", "SHELF"] },
    { id: "researcher", cls: "Lab Researcher", sprite: "tw_researcher", names: ["Ben", "Hiro", "Luis", "Owen"], types: ["MOLD", "SLIME", "PARASITE"] },
    { id: "chef", cls: "Mushroom Chef", sprite: "tw_chef", names: ["Chef Rosa", "Chef Amara", "Chef Yuki", "Chef Elena"], edible: true },
    { id: "caver", cls: "Cave Explorer", sprite: "tw_caver", names: ["Gus", "Milo", "Teo", "Viktor"], types: ["GLOW", "MOLD", "SOIL", "STINK"] },
    { id: "surfer", cls: "Surfer", sprite: "tw_surfer", names: ["Kai", "Nalu", "Maile", "Jess"], types: ["JELLY", "SLIME", "LICHEN", "SPORE"] },
    { id: "captain", cls: "Ship Captain", sprite: "tw_captain", names: ["Cap'n Barlow", "Cap'n Reyes", "Cap'n Mori", "Cap'n Lund"], types: ["SHELF", "ROT", "EMBER", "PARASITE"] },
  ];
  // what each class says (placeholder lines in the game's voice, for Tom to look over)
  const LINES = {
    ace_m: [["I came all the way across the Pacific for this. Let's go!", "Fair and square. Good luck up there."]],
    ace_f: [["Every forager's dream is to reach the top of this tower. Not today, though!", "You've got a great team. I mean it."]],
    professor: [["Class is in session. Today's lesson: losing gracefully.", "Hm. I may need to revise my lecture notes."]],
    researcher: [["My data says I win this one 73 percent of the time!", "Okay, I need a bigger sample size."]],
    chef: [["Every mushroom on my team is one you could cook. Not that I'd cook a friend!", "Well done. And I don't say that about steak."]],
    caver: [["I spend most days underground. Up here, the light's a bit much!", "Back to the caves for me. Nice battle!"]],
    surfer: [["Big waves, big battles. Let's ride!", "Wiped out! Totally worth it."]],
    captain: [["I've sailed between these islands for forty years. I know a storm when I see one.", "Arr. You sail a steady ship."]],
  };

  const isLegend = (sp) => LEGENDS.includes(sp) || !!(MR.SP[sp] && MR.SP[sp].legendary);
  const finalStage = (sp) => MR.SP[sp].stages[MR.stageForLevel(MR.SP[sp], LEVEL)];
  const bst = (sp) => finalStage(sp).base.reduce((a, b) => a + b, 0);
  // every species a tower trainer can bring, weakest first
  let poolCache = null;
  function pool() {
    if (!poolCache) poolCache = Object.keys(MR.SP).filter((sp) => !isLegend(sp)).sort((a, b) => bst(a) - bst(b) || (a < b ? -1 : 1));
    return poolCache;
  }
  // which slice of the pool (weakest -> strongest) a battle draws from: battle n of the streak (1, 2, 3...)
  // battles 1-7 the lower half, 8-14 the middle, 15-28 the upper half, 29 on the top quarter
  function tierRange(n) {
    const N = pool().length, at = (f) => Math.round(N * f);
    if (n <= 7) return [0, at(0.5)];
    if (n <= 14) return [at(0.25), at(0.75)];
    if (n <= 28) return [at(0.5), N];
    return [at(0.75), N];
  }
  const R = (rng) => rng || Math.random;
  const pickOne = (list, rng) => list[Math.floor(R(rng)() * list.length) % list.length];

  // a tower trainer's team for battle n in this format, all Lv. 100, no two the same species, never a legendary.
  // About two in three come from the class's own types when it has some.
  function teamFor(cl, n, fmt, rng) {
    const want = MR.Link.FORMATS[fmt].pick, [a, b] = tierRange(n), slice = pool().slice(a, b);
    const likes = (sp) => (cl.edible ? ["choice", "edible"].includes(MR.SP[sp].edible) : cl.types ? finalStage(sp).types.some((t) => cl.types.includes(t)) : true);
    const fav = slice.filter(likes), rest = slice.filter((sp) => !fav.includes(sp)), out = [];
    while (out.length < want) {
      const fromFav = fav.length && (cl.edible || !rest.length || R(rng)() < 0.67);
      const list = (fromFav ? fav : rest).filter((sp) => !out.includes(sp));
      const any = slice.filter((sp) => !out.includes(sp));
      out.push(pickOne(list.length ? list : any, rng));
    }
    return out;
  }
  // The Tower Master's teams: fixed, and stronger the second time. Battle 21 (silver), battle 49 (gold).
  const MASTER_TEAMS = {
    silver: { single: ["noble_polypore", "lux_coeli", "physarum"], double: ["noble_polypore", "lux_coeli", "physarum", "termite_titan"] },
    gold: { single: ["destroying_angel", "noble_polypore", "humongous_fungus"], double: ["death_cap", "noble_polypore", "lux_coeli", "humongous_fungus"] },
  };
  const masterAt = (n) => MASTER.at[n] || null;

  // The trainer for battle n: { name, cls, sprite, team (species ids), lines: [before, after], master? }.
  function trainerFor(n, fmt, rng, recent = []) {
    const m = masterAt(n);
    if (m) return { name: MASTER.name, cls: MASTER.cls, sprite: MASTER.sprite, team: MASTER_TEAMS[m][fmt].slice(), master: m,
      lines: m === "silver" ? ["You've won twenty battles in a row. That's why I came down to meet you.", "Well! You're the real thing. Come back for gold."]
        : ["Forty-eight wins. I haven't seen a streak like yours in years. Show me everything!", "Magnificent. The tower has a new legend."] };
    const choices = CLASSES.filter((c) => !recent.includes(c.id)), cl = pickOne(choices.length ? choices : CLASSES, rng);
    return { name: pickOne(cl.names, rng), cls: cl.cls, sprite: cl.sprite, classId: cl.id, team: teamFor(cl, n, fmt, rng), lines: pickOne(LINES[cl.id], rng) };
  }
  const foeMons = (t) => t.team.map((sp) => MR.makeMon(sp, LEVEL));

  // ---------- Battle Points ----------
  // a win is worth 1 BP in battles 1-7, 2 in 8-14, 3 from 15 on; the 7th win of each set adds 5; beating the Tower Master
  // adds 10 (silver) or 20 (gold), and the first time gives a trophy.
  const winBP = (n) => (n <= 7 ? 1 : n <= 14 ? 2 : 3) + (n % SET === 0 ? 5 : 0) + (masterAt(n) === "silver" ? 10 : masterAt(n) === "gold" ? 20 : 0);

  // ---------- the prize counter ----------
  const PRIZES = [
    { id: "growth_medium", bp: 16 }, { id: "mycelium_mat", bp: 8 }, { id: "spore_jar", bp: 30 },
    { id: "first_aid", bp: 4 }, { id: "rain_drop", bp: 3 }, { id: "field_kit", bp: 2 },
  ];

  // ---------- the save ----------
  // G.tower = { bp, best: {single, double}, run: null or {fmt, uids (the team, in pick order), wins (this streak)}, trophies: [...] }
  function state() {
    const G = MR.G; G.tower = G.tower || {};
    const T = G.tower; T.bp = T.bp | 0; T.best = Object.assign({ single: 0, double: 0 }, T.best); T.trophies = T.trophies || [];
    if (T.run && !MR.Link.FORMATS[T.run.fmt]) T.run = null;
    return T;
  }
  // the mushrooms a saved run uses: all of them must still be on your team (not in the PC, not traded away), or null
  function runTeam(run) {
    const mons = run.uids.map((u) => MR.G.party.find((m) => m && m.uid === u));
    return mons.every(Boolean) ? mons : null;
  }
  function start(fmt, mons) {
    const T = state(); T.run = { fmt, uids: mons.map((m) => m.uid), wins: 0, recent: [] }; return T.run;
  }
  // copies of the run's team for one battle: healed, Lv. 100 (the E.F. Radiotroph too), in pick order
  function battleCopies(mons, fmt) { return MR.Link.formatTeam(mons, fmt, LEVEL); }
  // after a battle: "win" -> the BP earned; anything else ends the streak
  function record(result) {
    const T = state(), run = T.run; if (!run) return 0;
    if (result !== "win") { T.best[run.fmt] = Math.max(T.best[run.fmt], run.wins); T.run = null; return 0; }
    run.wins++; T.best[run.fmt] = Math.max(T.best[run.fmt], run.wins);
    const bp = winBP(run.wins); T.bp += bp;
    const m = masterAt(run.wins), tro = m && `tower_${m}_${run.fmt}`;
    if (tro && !T.trophies.includes(tro)) T.trophies.push(tro);
    return bp;
  }
  function retire() { const T = state(); if (T.run) { T.best[T.run.fmt] = Math.max(T.best[T.run.fmt], T.run.wins); T.run = null; } }
  function buy(id) {
    const T = state(), p = PRIZES.find((x) => x.id === id); if (!p || T.bp < p.bp) return false;
    T.bp -= p.bp; MR.addItem(id, 1); return true;
  }

  return { LEVEL, SET, LEGENDS, MASTER, CLASSES, LINES, PRIZES, MASTER_TEAMS, isLegend, pool, bst, tierRange, teamFor, trainerFor, foeMons, masterAt, winBP,
    state, runTeam, start, battleCopies, record, retire, buy };
})();

// ---------- the prizes that are new items ----------
Object.assign(MR.ITEMS, {
  growth_medium: { id: "growth_medium", name: "Growth Medium", kind: "level", price: 0, desc: "A rich jelly of sugars and nutrients from the Battle Tower. Raises a mushroom by one level." },
  mycelium_mat: { id: "mycelium_mat", name: "Mycelium Mat", kind: "revive", frac: 1, price: 0, desc: "A living mat of mycelium from the Battle Tower. Revives a wilted mushroom to full HP." },
  tower_silver_single: { id: "tower_silver_single", name: "Silver Trophy", kind: "key", price: 0, desc: "From the Tower Master, for 21 SINGLE battle wins in a row." },
  tower_gold_single: { id: "tower_gold_single", name: "Gold Trophy", kind: "key", price: 0, desc: "From the Tower Master, for 49 SINGLE battle wins in a row." },
  tower_silver_double: { id: "tower_silver_double", name: "Silver Double Trophy", kind: "key", price: 0, desc: "From the Tower Master, for 21 DOUBLE battle wins in a row." },
  tower_gold_double: { id: "tower_gold_double", name: "Gold Double Trophy", kind: "key", price: 0, desc: "From the Tower Master, for 49 DOUBLE battle wins in a row." },
});
// Growth Medium: one level up outside battle. A move it would learn at the new level goes into an empty move slot; with four
// moves already, Dad can remind it later (he teaches any level-up move). A mushroom that reaches its next life stage grows into it.
MR.growthMedium = (m) => {
  const nm = MR.monName(m);
  if (m.lvl >= MR.maxLevel(m)) return { ok: false, msg: `${nm} can't grow any more.` };
  const before = m.stats.hp; m.lvl++; m.xp = MR.xpForLevel(m.lvl); MR.refreshStats(m); m.hp = Math.min(m.stats.hp, m.hp + (m.stats.hp - before));
  const st = MR.SP[m.sp].stages[m.stage]; let msg = `${nm} grew to Lv. ${m.lvl}!`;
  for (const id of MR.movesAtLevel(m, m.lvl)) {
    if (!MR.MOVES[id] || MR.MOVES[id].sig || m.moves.some((x) => x.id === id)) continue;
    if (m.moves.length < 4) { m.moves.push({ id, pp: MR.MOVES[id].pp }); msg += ` It learned ${MR.MOVES[id].name}!`; }
    else msg += ` It could learn ${MR.MOVES[id].name}. Dad can remind it of the move any time.`;
  }
  if (st.evolve && m.lvl >= st.evolve && m.stage + 1 < MR.SP[m.sp].stages.length) { m.stage++; MR.refreshStats(m); MR.caught && MR.caught(m.sp); msg += ` It grew into ${MR.SP[m.sp].stages[m.stage].name}!`; }
  return { ok: true, msg };
};
