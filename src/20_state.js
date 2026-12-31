// Game state, creature model, saving.
MR.STAT_KEYS = ["hp", "atk", "def", "spa", "spd", "spe"];
MR.STAT_NAMES = { hp: "HP", atk: "Attack", def: "Defense", spa: "Sp. Atk", spd: "Sp. Def", spe: "Speed" };

let uidCounter = 1;
// Stage a species is in at a given level (wild/trainer mushrooms are already grown up)
MR.stageForLevel = (sp, lvl) => {
  let st = 0;
  while (sp.stages[st].evolve && lvl >= sp.stages[st].evolve && st < sp.stages.length - 1) st++;
  return st;
};
MR.xpForLevel = (lvl) => lvl * lvl * lvl;   // medium-fast curve
// Level cap: 100 for every mushroom, except the E.F. Radiotroph, which can keep growing to 110 (Tom, Dec 30).
MR.LEVEL_CAP = { ef_radiotroph: 110 };
MR.maxLevel = (m) => MR.LEVEL_CAP[m && m.sp] || 100;
MR.calcStats = (m) => {
  const sp = MR.SP[m.sp], b = sp.stages[m.stage].base, L = m.lvl, out = {};
  out.hp = Math.floor((2 * b[0] * L) / 100) + L + 10;
  ["atk", "def", "spa", "spd", "spe"].forEach((k, i) => (out[k] = Math.floor((2 * b[i + 1] * L) / 100) + 5));
  return out;
};
MR.monTypes = (m) => MR.SP[m.sp].stages[m.stage].types;
MR.monName = (m) => m.nick || MR.SP[m.sp].stages[m.stage].name;
// possessive: "Lantern Buds'" and "Chicken of the Woods'", not "Buds's"
MR.poss = (name) => (/s$/i.test(name) ? name + "'" : name + "'s");
MR.makeMon = (spId, lvl, stage) => {
  const sp = MR.SP[spId]; if (!sp) throw new Error("No species " + spId);
  const m = { uid: uidCounter++ + "-" + Date.now().toString(36), sp: spId, stage: stage !== undefined ? stage : MR.stageForLevel(sp, lvl), lvl, xp: MR.xpForLevel(lvl), status: null, moves: [] };
  // last 4 moves learned at or below level
  // signature moves (sig) are never given out for free: trainers' and wild mushrooms keep their usual moves,
  // and the player's own mushroom is asked whether to learn it
  const learned = sp.learn.filter(([l, id]) => l <= lvl && !MR.MOVES[id].sig).map(([, id]) => id);
  const uniq = [...new Set(learned)].slice(-4);
  m.moves = uniq.map((id) => ({ id, pp: MR.MOVES[id].pp }));
  m.stats = MR.calcStats(m); m.hp = m.stats.hp;
  return m;
};
// Self-healing moves (Tom, Dec 17): wild and trainer mushrooms never get them, because foes healing made the playthrough
// too hard. The player's own mushrooms keep them. A move counts if it restores its user's HP in any way: a heal (Mycorrhizal
// Web, Algal Boost, Rehydrate, Biosynthesis), an HP drain on a hit (Nutrient Swap, Pathogen Bite) or Hyphal Leech's HP steal.
MR.isSelfHeal = (id) => { const e = (MR.MOVES[id] && MR.MOVES[id].eff) || {}; return !!(e.heal || e.healMissing || e.drain || e.leech); };
// Swaps a foe's self-healing moves for its latest other level-up moves (never a signature move). The moves it had are kept
// in m._ownMoves so a caught mushroom gets its usual moveset back (MR.restoreOwnMoves).
MR.noFoeHeals = (m) => {
  if (!m || !m.moves || !m.moves.some((mv) => MR.isSelfHeal(mv.id))) return m;
  if (!m._ownMoves) m._ownMoves = m.moves.map((mv) => ({ id: mv.id, pp: mv.pp }));
  const keep = m.moves.filter((mv) => !MR.isSelfHeal(mv.id)), have = new Set(keep.map((mv) => mv.id));
  const extra = MR.SP[m.sp].learn.filter(([l, id]) => l <= m.lvl && MR.MOVES[id] && !MR.MOVES[id].sig && !MR.isSelfHeal(id) && !have.has(id)).map(([, id]) => id);
  for (const id of [...new Set(extra)].reverse()) { if (keep.length >= m._ownMoves.length) break; keep.push({ id, pp: MR.MOVES[id].pp }); have.add(id); }
  m.moves = keep.length ? keep : [{ id: "tumble", pp: MR.MOVES.tumble.pp }];
  return m;
};
MR.restoreOwnMoves = (m) => {
  if (!m || !m._ownMoves) return m;
  const pp = new Map(m.moves.map((mv) => [mv.id, mv.pp]));
  m.moves = m._ownMoves.map((mv) => ({ id: mv.id, pp: pp.has(mv.id) ? pp.get(mv.id) : MR.MOVES[mv.id].pp }));
  delete m._ownMoves; return m;
};
// battle sprite size: E.F. Radiotroph is drawn bigger than everything else
MR.battleScale = (m) => (MR.SP[m.sp] && MR.SP[m.sp].battleScale) || 1;
MR.refreshStats = (m) => { const old = m.stats ? m.stats.hp : 0; m.stats = MR.calcStats(m); if (old) m.hp = Math.min(m.stats.hp, m.hp + (m.stats.hp - old)); };
MR.healMon = (m) => { m.stats = MR.calcStats(m); m.hp = m.stats.hp; m.status = null; m.moves.forEach((mv) => (mv.pp = MR.MOVES[mv.id].pp)); };
// signature moves a mushroom has reached the level for but never learned or turned down: from older saves (Nuclear Redirect
// moved from Lv. 65 to Lv. 52) and from mushrooms made above that level
MR.missedSigMoves = (m) => MR.SP[m.sp].learn.filter(([l, id]) => l <= m.lvl && MR.MOVES[id].sig && !m.moves.some((s) => s.id === id) && !(m.offered || []).includes(id)).map(([, id]) => id);
MR.markOffered = (m, id) => { if (MR.MOVES[id].sig) { m.offered = m.offered || []; if (!m.offered.includes(id)) m.offered.push(id); } };
// Dad's move reminder (home after the Moon): every level-up move at or below the mushroom's level that it doesn't know now,
// in the order it learns them, signature moves included
MR.relearnableMoves = (m) => { const seen = new Set(), out = [];
  for (const [l, id] of MR.SP[m.sp].learn) if (l <= m.lvl && MR.MOVES[id] && !seen.has(id) && !m.moves.some((s) => s.id === id)) { seen.add(id); out.push({ id, lvl: l }); }
  return out; };
MR.movesAtLevel = (m, lvl) => MR.SP[m.sp].learn.filter(([l]) => l === lvl).map(([, id]) => id);

// ---------- the save ----------
MR.newGame = (name) => ({
  v: 1, name: name || "Forager", money: 500, map: "home2", x: 6, y: 4, face: "down", look: "m", skin: 0,
  party: [], box: [], boxes: [], boxAt: 0, bag: { trail_mix: 2 }, dex: {}, flags: {}, defeated: {}, badges: [],
  healPoint: { map: "home", x: 6, y: 5 }, steps: 0, playTime: 0, opts: { textSpeed: 2, sound: true, music: 2, sfx: 2, fastAnim: false },
});
MR.G = null;  // current game
MR.seen = (spId) => { const d = MR.G.dex; d[spId] = Math.max(d[spId] || 0, 1); };
MR.caught = (spId) => { MR.G.dex[spId] = 2; };
// Virtual flags: worked out from the save each time instead of stored, so older saves follow story changes with no migration.
// The story order (below) adds exp_open, reactor_open and isles_open. The story never stores these; a stored flag of the same
// name also counts, so tests and the dev console can still switch one on by hand.
MR.VFLAGS = MR.VFLAGS || {};
MR.flag = (f) => { if (!f) return true; if (f[0] === "!") return !MR.flag(f.slice(1)); if (MR.VFLAGS[f] && MR.VFLAGS[f]()) return true; return !!MR.G.flags[f]; };
MR.setFlag = (f, v = true) => { MR.G.flags[f] = v; };
// The story order (Tom, Dec 30): Oregon gym -> the five expansion towns -> Reactor 4 and the E.F. Radiotroph -> the Battle Isles
// -> the Memorial Park finale. Each step opens from the one before it. The legacy parts keep older saves (made when the order
// was Battle Isles -> finale -> Reactor 4 -> expansion) from losing a place they had already reached.
Object.assign(MR.VFLAGS, {
  exp_open: () => MR.G.badges.includes("badge_rhizo"),                                              // Spore Gate, expansion pins, new wild finds
  reactor_open: () => MR.G.badges.includes("badge_wing") || !!MR.G.flags.ef_briefed,                // Reactor 4's door and Dr. Bondar outside it
  isles_open: () => !!MR.G.flags.ef_caught || (MR.G.nodes || []).includes("isle_toxic"),            // the Battle Isles node
});
MR.addItem = (id, n = 1) => { if (n < 0 && MR.isUnlimited && MR.isUnlimited(id)) return; MR.G.bag[id] = (MR.G.bag[id] || 0) + n; if (MR.G.bag[id] <= 0) delete MR.G.bag[id]; };
MR.addMon = (m) => { if (MR.G.party.length < 6) { MR.G.party.push(m); return "party"; } MR.pcAdd(m); return "box"; };

// ---------- the Specimen Cabinet (PC): boxes of 30 slots, 6 across and 5 down, with empty slots allowed ----------
MR.BOX_SLOTS = 30; MR.BOX_COUNT = 12;
MR.boxName = (i) => "BOX " + (i + 1);
// Older saves kept the cabinet as one flat list (g.box). Move every mushroom from it into boxes, in order, and keep
// g.box as an empty list so an older build that opens this save still works (and anything it deposits is picked up here).
MR.pcMigrate = (g) => {
  if (!Array.isArray(g.boxes)) g.boxes = [];
  // Pad the boxes IN PLACE. The box screen holds on to these arrays while you move mushrooms, so replacing them here
  // (as this used to) left the screen drawing and editing an old copy: a swap didn't show until you reopened the PC,
  // a withdrawn mushroom stayed in the real box, and a deposited one could be lost.
  const flat = Array.isArray(g.box) ? g.box.slice() : [];
  for (let k = 0; k < g.boxes.length; k++) {
    let b = g.boxes[k]; if (!Array.isArray(b)) b = g.boxes[k] = [];
    if (b.length > MR.BOX_SLOTS) flat.push(...b.splice(MR.BOX_SLOTS).filter(Boolean));   // never drop a mushroom
    for (let i = 0; i < b.length; i++) if (!b[i]) b[i] = null;
    while (b.length < MR.BOX_SLOTS) b.push(null);
  }
  const need = Math.max(MR.BOX_COUNT, Math.ceil((MR.pcCountIn(g) + flat.length) / MR.BOX_SLOTS));
  while (g.boxes.length < need) g.boxes.push(Array(MR.BOX_SLOTS).fill(null));
  for (const m of flat) MR.pcAddIn(g, m);
  if (!Array.isArray(g.box) || g.box.length) g.box = [];
  if (typeof g.boxAt !== "number" || !g.boxes[g.boxAt]) g.boxAt = 0;
  return g;
};
// The old box screen bug above could leave one mushroom in two places at once (same uid). Keep the team copy, or the
// first box copy, and clear the rest, so a save never holds a phantom twin.
MR.pcDedupe = (g) => {
  const seen = new Set(g.party.map((m) => m && m.uid).filter(Boolean)); let n = 0;
  for (const b of g.boxes) for (let i = 0; i < b.length; i++) { const m = b[i]; if (!m || !m.uid) continue; if (seen.has(m.uid)) { b[i] = null; n++; } else seen.add(m.uid); }
  return n;
};
MR.pcCountIn = (g) => (g.boxes || []).reduce((n, b) => n + (b || []).filter(Boolean).length, 0);
MR.pcAddIn = (g, m) => {
  const start = g.boxAt | 0;   // fill the box the player last looked at first, then the ones after it
  for (let k = 0; k < g.boxes.length; k++) { const b = g.boxes[(start + k) % g.boxes.length], i = b.indexOf(null); if (i >= 0) { b[i] = m; return { box: (start + k) % g.boxes.length, slot: i }; } }
  // every box is full (only gifts get here; catching stops first): add a box so no mushroom is ever lost
  const nb = Array(MR.BOX_SLOTS).fill(null); nb[0] = m; g.boxes.push(nb); return { box: g.boxes.length - 1, slot: 0 };
};
MR.pcAdd = (m) => { MR.pcMigrate(MR.G); return MR.pcAddIn(MR.G, m); };
MR.pcAll = () => { MR.pcMigrate(MR.G); return MR.G.boxes.flat().filter(Boolean); };
MR.pcCount = () => { MR.pcMigrate(MR.G); return MR.pcCountIn(MR.G); };
MR.pcFree = () => { const n = MR.pcCount(); return MR.G.boxes.length * MR.BOX_SLOTS - n; };
// Move the mushroom at `from` to `to` (each { a: "team" | "box", i, b }), swapping with whatever is there. Returns an
// error message and changes nothing if the team would be left empty or without a mushroom that can battle.
MR.pcMove = (g, from, to) => {
  const party = g.party, boxes = g.boxes, get = (p) => (p.a === "team" ? party[p.i] : boxes[p.b][p.i]) || null;
  const m = get(from); if (!m) return "Nothing there.";
  if (from.a === to.a && from.i === to.i && (from.a === "team" || from.b === to.b)) return null;
  const tgt = to.a === "team" ? party[to.i] || null : boxes[to.b][to.i] || null, team = party.slice();
  if (from.a === "team" && to.a === "team") { if (tgt) [team[from.i], team[to.i]] = [tgt, m]; else { team.splice(from.i, 1); team.push(m); } }
  else if (from.a === "team") { if (tgt) team[from.i] = tgt; else team.splice(from.i, 1); }
  else if (to.a === "team") { if (tgt) team[to.i] = m; else { if (team.length >= 6) return "Your team is full!"; team.push(m); } }
  if (!team.length) return "You can't leave your team empty!";
  if (!team.some((q) => q.hp > 0)) return "You need at least one mushroom that can battle!";
  if (from.a === "box") boxes[from.b][from.i] = to.a === "box" || tgt ? tgt : null;
  if (to.a === "box") boxes[to.b][to.i] = m;
  party.length = 0; team.forEach((q) => party.push(q));
  return null;
};
MR.firstAble = () => MR.G.party.findIndex((m) => m.hp > 0);
MR.allWilted = () => MR.G.party.every((m) => m.hp <= 0);
MR.healParty = () => MR.G.party.forEach(MR.healMon);

const SAVE_KEY = "mushrush_save_v1";
// In the iPhone app the save is also kept in Capacitor Preferences (native storage iOS doesn't clear when the phone
// is low on space). localStorage stays the working copy; the web build only uses localStorage.
MR.native = () => { const C = globalThis.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.nativePromise ? C : null; };
MR.nativeCall = (plugin, method, opts) => { const C = MR.native(); if (!C) return Promise.resolve(null);
  try { return C.nativePromise(plugin, method, opts || {}).catch(() => null); } catch (e) { return Promise.resolve(null); } };
// During a link battle MR.G.party holds the battle copies (60_link_ui.js); the save always keeps the real team.
MR.save = () => {
  try { const s = JSON.stringify(MR.Link && MR.Link.realParty ? Object.assign({}, MR.G, { party: MR.Link.realParty }) : MR.G); localStorage.setItem(SAVE_KEY, s); MR.nativeCall("Preferences", "set", { key: SAVE_KEY, value: s }); return true; } catch (e) { return false; }
};
// Autosave: after map changes, battles and badges, and when the app goes to the background. Only once a game is
// actually being played (the World scene turns it on), so looking at OPTIONS on the title screen never overwrites a save.
MR.autosaveOn = false;
MR.autosave = () => { if (MR.autosaveOn && MR.G && MR.G.party) MR.save(); };
// At boot: if iOS cleared localStorage but the native copy survived, bring it back.
MR.restoreSave = async () => {
  if (!MR.native()) return;
  try { if (localStorage.getItem(SAVE_KEY)) return; } catch (e) { return; }
  const r = await Promise.race([MR.nativeCall("Preferences", "get", { key: SAVE_KEY }), new Promise((ok) => setTimeout(() => ok(null), 1500))]);
  if (r && r.value) { try { localStorage.setItem(SAVE_KEY, r.value); } catch (e) {} }
};
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") MR.autosave(); });
  addEventListener("pagehide", () => MR.autosave());
  document.addEventListener("pause", () => MR.autosave());   // Capacitor App plugin event
}
MR.haptic = () => { if (MR.native()) MR.nativeCall("Haptics", "impact", { style: "LIGHT" }); else if (navigator.vibrate) navigator.vibrate(8); };
MR.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
MR.load = () => {
  try {
    const g = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!g) return false;
    // drop anything that no longer exists in the data (species/moves renamed during development)
    const ok = (m) => MR.SP[m.sp] && m.stage < MR.SP[m.sp].stages.length;
    g.party = g.party.filter(ok); g.box = (g.box || []).filter(ok);
    g.boxes = (g.boxes || []).map((b) => (b || []).map((m) => (m && ok(m) ? m : null)));
    MR.pcMigrate(g); MR.pcDedupe(g);
    for (const m of [...g.party, ...g.boxes.flat().filter(Boolean)]) { m.moves = m.moves.filter((mv) => MR.MOVES[mv.id]); if (!m.moves.length) m.moves = [{ id: "tumble", pp: 35 }]; MR.refreshStats(m); m.hp = Math.min(m.hp, m.stats.hp); }
    for (const k of Object.keys(g.bag)) if (!MR.ITEMS[k]) delete g.bag[k];
    if (!MR.MAPS[g.map]) Object.assign(g, { map: "home2", x: 6, y: 4 });
    if (!g.healPoint || !MR.MAPS[g.healPoint.map]) g.healPoint = { map: "home", x: 6, y: 5 };   // e.g. the cut Birchfield station
    g.opts = Object.assign({ textSpeed: 2, sound: true, music: 2, sfx: 2, fastAnim: false }, g.opts || {});
    if (g.flags.got_dex && !g.bag.exp_share) g.bag.exp_share = 1;   // saves from before the Exp. Share existed
    MR.G = g; return true;
  } catch (e) { console.warn(e); return false; }
};
// The device clock decides day and night, unless the player rested at a Ranger Station (MR.G.clock = "night" or "day"),
// so students playing in class can still find the night-only mushrooms.
MR.realNight = (d = new Date()) => { const h = d.getHours(); return h < 6 || h >= 19; };
MR.isNight = (d) => { if (MR.G && MR.G.clock) return MR.G.clock === "night"; return MR.realNight(d); };
MR.timeTint = (d = new Date()) => {
  if (MR.G && MR.G.clock === "night") return { color: 0x1a2a6c, alpha: 0.38 };
  if (MR.G && MR.G.clock === "day") return null;
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 19.5 || h < 5.5) return { color: 0x1a2a6c, alpha: 0.38 };
  if (h >= 17.5) return { color: 0xff7a2a, alpha: 0.16 };
  if (h < 7) return { color: 0x6a5acd, alpha: 0.16 };
  return null; };
MR.BADGES = { badge_native: "Native", badge_helix: "Helix", badge_ember: "Ember", badge_balance: "Balance" };
