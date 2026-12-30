// node test/story_order.test.js : the story order Tom set on Dec 30, played through the real story scripts (no Phaser).
//   Oregon gym (Rhizomorph Badge) -> the Spore Gate and the five expansion towns -> Reactor 4 and the E.F. Radiotroph
//   -> the Battle Isles (Triple Threat, champion) -> the Professor Almond double battle in Memorial Park.
// Each step must be shut before the one ahead of it is done and open right after. The phone calls, the objective line,
// the gates and the node trees all have to agree. Levels have to climb in that same order, and only the E.F. Radiotroph
// may grow past Lv. 100 (up to 110). Older saves made in the old order (Battle Isles -> finale -> Reactor 4 -> expansion)
// must not lose a place they had already reached.
const load = require("./load");
const MR = load((f) => /^(00|05|1\d|2\d|54|57|58|59)[a-z]?_/.test(f));
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };

// ---------- stand-ins for the text box, sound, fades and the credits ----------
const any = new Proxy(function () {}, { get: (t, k) => (k === "then" ? undefined : any), apply: () => any });
let said = [], answer = true;
MR.say = async (s) => { said.push(String(s)); };
MR.sayAll = async (l) => { for (const s of [].concat(l)) said.push(String(s)); };
MR.ask = async (s) => { said.push(String(s)); return answer; };
MR.fade = async () => {}; MR.tween = async () => {}; MR.Wait = { ms: async () => {}, frame: async () => {}, until: async () => {} };
MR.Audio = { sfx() {}, play() {} }; MR.ui = any; MR.UI = Object.assign(MR.UI || {}, { text: () => any });
const heard = (re) => said.some((s) => re.test(s));
const take = () => { const s = said; said = []; return s; };

// a world scene stand-in: just enough for the scripts (battles report the result we pick)
let battles = [], result = "win";
const world = (map) => ({ map: MR.MAPS[map], objs: [], npcs: [], fxSpr: [], player: { x: 0, y: 0, face: "up", spr: {} },
  cameras: { main: any }, time: any, add: any,
  loadMap(id, x, y) { Object.assign(MR.G, { map: id, x, y }); this.map = MR.MAPS[id]; },
  warp(wp) { this.loadMap(wp.to, wp.tx, wp.ty); }, showFlag() {}, unglint() {}, async walk() {},
  async battle(o) { battles.push(o); return typeof result === "function" ? result(o) : result; } });

// what a gate / node / pin says right now
const nodeOpen = (id) => !!MR.nodeTowns().find((t) => t.id === id).open();
const pinOpen = (id) => { const p = MR.GLOBE_PINS.find((q) => q.id === id); return !p.after || MR.flag(p.after); };
const shown = (map, id) => { const o = [...(MR.MAPS[map].objects || []), ...(MR.MAPS[map].npcs || [])].find((q) => q.id === id); return MR.flag(o.showIf) && !(o.hideIf && MR.flag(o.hideIf)); };
const newFinds = () => MR.MAPS.trail1.enc.litter.day.filter((e) => e.flag === "exp_open").length;
const findsOpen = () => MR.MAPS.trail1.enc.litter.day.filter((e) => !e.flag || MR.flag(e.flag)).some((e) => e.flag === "exp_open");
const EXP = ["badge_scarab", "badge_truffle", "badge_quarry", "badge_koji", "badge_wing"];
const SIX = ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield"];

(async () => {
  // ================= a save that has just beaten Dr. Calder in Oregon =================
  MR.G = MR.newGame("Tom");
  ["got_starter", "got_dex", "met_lan_ying", "seen_moon", "moon_done", "ch_open", "seen_chernobyl", "ch_quest", "ch_kit_found", "ch_kit", "seen_oregon", "or_partner", "or_heart"].forEach((f) => MR.setFlag(f));
  MR.G.badges = SIX.slice(); MR.G.nodes = ["johnston", "qingyuan", "swamp", "boston", "alpine", "chernobyl", "oregon"];
  for (const [sp, l] of [["turkey_tail", 70], ["lions_mane", 70], ["king_bolete", 70]]) MR.G.party.push(MR.makeMon(sp, l));
  ok(!MR.flag("exp_open") && !MR.flag("reactor_open") && !MR.flag("isles_open"), "before the Oregon gym: the expansion, Reactor 4 and the Battle Isles are all shut");
  ok(!shown("lab", "lab_gate") && !pinOpen("egypt") && !findsOpen(), "before the Oregon gym: no Spore Gate, no expansion pins, no new wild finds");
  ok(/Dr\. Calder/.test(MR.objective()), "objective before the badge: beat Dr. Calder (" + MR.objective() + ")");

  // ---- step 1: the Rhizomorph Badge opens the Spore Gate ----
  MR.G.badges.push("badge_rhizo"); take();
  await MR.Scripts.afterBadge(world("or_arena"), "badge_rhizo");
  const call6 = take();
  ok(call6.some((s) => /Spore Gate/.test(s)), "the six-badge call is about the Spore Gate");
  ok(!call6.some((s) => /Battle Isles|Triple Threat/.test(s)), "the six-badge call no longer sends you to the Battle Isles");
  ok(call6.some((s) => /^MOM:/.test(s)), "Mom still calls about Oregon");
  ok(!MR.flag("finale_ready"), "the six-badge call does not set up the finale");
  ok(MR.flag("exp_open") && shown("lab", "lab_gate") && ["egypt", "alba", "paris", "tokyo", "transylvania"].every(pinOpen), "after the Oregon gym: the Spore Gate and all five expansion pins open");
  ok(newFinds() > 0 && findsOpen(), `after the Oregon gym: the new wild finds in the earlier towns turn up (${newFinds()} on the Memorial Park trail)`);
  ok(!MR.flag("reactor_open") && !MR.flag("isles_open") && !nodeOpen("isle_toxic"), "after the Oregon gym: Reactor 4 and the Battle Isles stay shut");
  ok(/Spore Gate/.test(MR.objective()), "objective: go see the Spore Gate (" + MR.objective() + ")");
  ok(!shown("trail1", "fin_prof"), "the Professor is not waiting in Memorial Park yet");
  // the Spore Gate takes you to 1922
  const lab = world("lab"); await MR.Scripts.spore_gate(lab);
  const gate = take();
  ok(gate.some((s) => /Humongous Fungus/.test(s)) && !gate.some((s) => /E\.F\. Radiotroph/.test(s)), "the Spore Gate's story comes from the Humongous Fungus, not the E.F. Radiotroph");
  ok(MR.G.map === "egypt" && MR.flag("eg_arrived") && nodeOpen("egypt"), "stepping through the Spore Gate lands in the Valley of the Kings");
  ok(/Dr\. Samira Nour|dig house/.test(MR.objective()), "objective: find Dr. Nour (" + MR.objective() + ")");
  // the reactor door is still locked while the expansion is under way
  const plant = world("pr_plant"); await MR.Scripts.reactor_gate(plant);
  ok(heard(/locked tight/) && !MR.flag("ef_briefed"), "Reactor 4's door is locked during the expansion"); take();
  await MR.Scripts.plant_guard(plant); ok(heard(/No visitors past this point/), "the ranger turns you away during the expansion"); take();
  ok(!shown("pr_plant", "pl_bondar"), "Dr. Bondar is not at the plant yet");

  // ---- step 2: the five expansion badges, in Tom's order; each call points to the next town ----
  const objectives = [];
  for (const b of EXP) {
    ["eg_gym_open"].forEach((f) => MR.setFlag(f));
    objectives.push(MR.objective());
    MR.G.badges.push(b); take(); await MR.Scripts.afterBadge(world("tr_arena"), b);
    const c = take();
    ok(c.some((s) => /PROF\. ALMOND/.test(s)), `${b}: Professor Almond calls`);
    if (b !== "badge_wing") ok(!MR.flag("reactor_open") && !c.some((s) => /DR\. BONDAR/.test(s)), `${b}: Reactor 4 stays shut`);
    else {
      ok(c.some((s) => /DR\. BONDAR: Eleven badges!/.test(s)) && c.some((s) => /Reactor 4/.test(s)), "Wing Badge: Dr. Bondar calls right after the Professor, about Reactor 4");
      ok(c.findIndex((s) => /DR\. BONDAR/.test(s)) > c.findIndex((s) => /Wing Badge/.test(s)), "Wing Badge: the Professor's call comes first");
    }
  }
  ok(/Alba/.test(objectives[1]) && /Paris/.test(objectives[2]) && /Tokyo/.test(objectives[3]) && /Transylvania/.test(objectives[4]), "the objective walks the five towns in order: " + objectives.slice(1).join(" | "));
  ok(MR.flag("reactor_open") && shown("pr_plant", "pl_bondar"), "after the Wing Badge: Reactor 4 opens and Dr. Bondar waits outside");
  ok(!MR.flag("isles_open") && !nodeOpen("isle_toxic"), "after the Wing Badge: the Battle Isles are still shut");
  ok(/Dr\. Bondar at Reactor 4/.test(MR.objective()), "objective: meet Dr. Bondar at Reactor 4 (" + MR.objective() + ")");

  // ---- step 3: Reactor 4 and the E.F. Radiotroph ----
  await MR.Scripts.reactor_gate(world("pr_plant"));
  ok(MR.flag("ef_briefed") && heard(new RegExp("Level " + MR.EF_LEVEL + ", and still growing")), `Dr. Bondar's briefing says Lv. ${MR.EF_LEVEL}`);
  ok(!heard(/110 forever|Level 110!/), "nothing says the E.F. Radiotroph is stuck at 110"); take();
  ok(/Go into Reactor 4/.test(MR.objective()), "objective: go into Reactor 4");
  result = "caught"; battles = [];
  const corridor = world("pr_reactor"); await MR.Scripts.ef_battle(corridor);
  const ef = battles[0] && battles[0].foeTeam[0];
  ok(ef && ef.sp === "ef_radiotroph" && ef.lvl === MR.EF_LEVEL, `the E.F. Radiotroph is Lv. ${ef && ef.lvl}`);
  ok(battles[0] && battles[0].koCatch, "it is still caught by knocking it out");
  const afterCatch = take();
  ok(MR.flag("ef_caught") && afterCatch.some((s) => /Battle Isles/.test(s)), "right after the catch, the Professor calls about the Battle Isles");
  ok(MR.flag("isles_open") && nodeOpen("isle_toxic"), "after the catch: the Battle Isles node opens");
  ok(/Battle Isles/.test(MR.objective()), "objective: travel to the Battle Isles (" + MR.objective() + ")");
  await MR.Scripts.bondar_plant(); ok(heard(/all the way to level 110/), "Dr. Bondar says it can grow to Lv. 110"); take();
  // it can level past 100, up to 110; nothing else can
  const efm = MR.makeEF(), shelf = MR.makeMon("turkey_tail", 100);
  ok(MR.maxLevel(efm) === 110 && MR.maxLevel(shelf) === 100, "level cap: 110 for the E.F. Radiotroph, 100 for everything else");
  ok(MR.SPECIES.filter((s) => MR.maxLevel({ sp: s.id }) > 100).map((s) => s.id).join() === "ef_radiotroph", "the E.F. Radiotroph is the only species that can pass Lv. 100");
  // the Mushdex page fits 4 lines of field notes above its footer (the Dec 16 text was 251 characters)
  ok(MR.SP.ef_radiotroph.dex.length <= 251, `the E.F. Radiotroph's Mushdex text fits its page (${MR.SP.ef_radiotroph.dex.length} characters)`);
  efm.lvl = 110; MR.refreshStats(efm); ok(efm.stats.hp > 0 && isFinite(efm.stats.spa) && MR.xpForLevel(111) > MR.xpForLevel(110), "stats and the exp curve work at Lv. 110");

  // ---- step 4: the Battle Isles ----
  MR.G.nodes.push("isle_toxic"); MR.G.map = "isle_toxic";
  await MR.Scripts.isle_guide(); ok(heard(/all eleven badges/), "the Battle Isles guide talks about eleven badges"); take();
  result = "win";
  for (const [id, map, npc] of [["lucy", "isle_toxic", "is_lucy"], ["lumen", "isle_glow", "ig_lumen"], ["litlucy", "isle_ember", "ie_litlucy"]]) {
    await MR.Scripts.isle_member(world(map), { id: npc, arg: id }); take();
    ok(MR.flag(MR.ISLES[id].flag), `beat ${MR.ISLES[id].name}`);
  }
  ok(/champion/.test(MR.objective()), "objective: battle the champion");
  battles = []; await MR.Scripts.isle_champion(world("isle_proto"), { id: "ip_champ" });
  ok(MR.flag("beat_champion") && MR.flag("finale_ready") && heard(/Memorial Park/), "beating the champion sends you to Memorial Park"); take();
  ok(shown("trail1", "fin_prof"), "the Professor waits in Memorial Park");
  ok(/Memorial Park/.test(MR.objective()), "objective: meet the Professor in Memorial Park (" + MR.objective() + ")");

  // ---- step 5: the finale is last ----
  MR.G.map = "trail1"; battles = [];
  await MR.Scripts.finale(world("trail1"));
  const fin = take();
  ok(MR.flag("finale_done") && battles[0] && battles[0].double, "the double battle with Professor Almond is the finale");
  ok(fin.some((s) => /There you are, Champion/.test(s)), "the Professor greets you as the champion");
  ok(!fin.some((s) => /DR\. BONDAR|Reactor 4/.test(s)), "no Reactor 4 call after the finale any more");
  ok(!/Reactor|Battle Isles|Spore Gate/.test(MR.objective()), "nothing left after the finale points back into the story (" + MR.objective() + ")");

  // ================= levels climb in the story's order =================
  const expLeaders = MR.EXPANSION_MAPS.map((id) => MR.MAPS[id]).flatMap((m) => (m.npcs || []).filter((n) => n.trainer && n.trainer.leader).map((n) => n.trainer));
  const expTop = Math.max(...expLeaders.flatMap((t) => t.team.map((x) => x[1])));
  const isleLv = (k) => MR.ISLES[k].team.map((x) => x[1]), champ = isleLv("champion").concat([MR.ISLES.champion.aceLv]);
  const finaleLv = battles[0].foeTeam.concat(battles[0].foeTeam2).map((m) => m.lvl);
  ok(expLeaders.length === 5 && MR.EF_LEVEL > expTop && MR.EF_LEVEL <= expTop + 3, `the E.F. Radiotroph (Lv. ${MR.EF_LEVEL}) is just above the last expansion leader (Lv. ${expTop})`);
  ok(Math.min(...isleLv("lucy")) >= MR.EF_LEVEL + 2, `Liana (Lv. ${Math.min(...isleLv("lucy"))}+) is a few levels above the E.F. Radiotroph`);
  ok(Math.min(...isleLv("lumen")) >= Math.min(...isleLv("lucy")) && Math.min(...isleLv("litlucy")) >= Math.min(...isleLv("lumen")) && Math.min(...champ) >= Math.min(...isleLv("litlucy")), "Liana -> Doc Lumen -> Lit Lucy -> champion climb");
  ok(Math.max(...champ) < Math.min(...finaleLv), `the finale (Lv. ${Math.min(...finaleLv)}) is above the champion (Lv. ${Math.max(...champ)})`);
  ok([...champ, ...finaleLv, ...["lucy", "lumen", "litlucy"].flatMap(isleLv)].every((l) => l <= 100), "no trainer mushroom is over Lv. 100");
  const isleWild = ["isle_toxic", "isle_glow", "isle_ember", "isle_proto"].flatMap((id) => Object.values(MR.MAPS[id].enc).flatMap((z) => [...(z.day || []), ...(z.night || [])]));
  ok(isleWild.every((e) => e.min >= expTop && e.max <= 100), "Battle Isles wild mushrooms start at the last expansion leader's level and at most Lv. 100");

  // ================= older saves (made in the old order) =================
  // finished the old finale, never caught the E.F. Radiotroph: the expansion is open; Reactor 4 waits for the Wing Badge
  MR.G = MR.newGame("Old"); ["got_dex", "moon_done", "ch_open", "finale_ready", "finale_intro", "beat_champion", "finale_done"].forEach((f) => MR.setFlag(f));
  MR.G.badges = SIX.concat(["badge_rhizo"]); MR.G.nodes = ["johnston", "oregon", "isle_toxic"];
  ok(MR.flag("exp_open") && /Spore Gate/.test(MR.objective()), "old save past the finale: the objective points to the Spore Gate (" + MR.objective() + ")");
  ok(nodeOpen("isle_toxic"), "old save that reached the Battle Isles keeps its node");
  // briefed at the reactor in the old order: the door stays open for them
  MR.setFlag("ef_briefed"); ok(MR.flag("reactor_open"), "old save already briefed by Dr. Bondar keeps Reactor 4 open");
  // halfway across the Battle Isles in the old order: the isles still work and the objective follows them once the expansion is done
  MR.G = MR.newGame("Old2"); ["got_dex", "moon_done", "ch_open", "isle_met_guide", "beat_lucy"].forEach((f) => MR.setFlag(f));
  MR.G.badges = SIX.concat(["badge_rhizo"]); MR.G.nodes = ["johnston", "oregon", "isle_toxic"];
  ok(nodeOpen("isle_toxic") && /Spore Gate/.test(MR.objective()), "old save mid-isles: can still go back to the isles; the objective now points to the expansion");

  console.log(fails ? `${fails} story order checks failed` : "story order: ALL PASSED (Oregon gym -> expansion -> Reactor 4 -> Battle Isles -> finale)");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL", e.stack); process.exit(1); });
