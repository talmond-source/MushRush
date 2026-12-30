// node test/globe.test.js : the globe fast-travel map (19c_data_globe.js, 57b_globe.js) in plain node.
// - the land map decodes, and real places land on land or water as they should
// - every node town has a pin, and the globe opens exactly the towns the old node menu did, save by save
// - every town (and the Moon) can be picked with the arrow keys, from every node tree
// - expansion towns stay dim "???" pins until they exist and the E.F. Radiotroph is caught
const MR = require("./load")((f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f) || f === "57b_globe.js");
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL", msg); } };

// ---- the land map ----
const M = MR.GLOBE_MAP, S = MR.Globe.surface();
const rows = M.rle.split("."); ok(rows.length === M.h, "map has " + M.h + " rows");
rows.forEach((r, y) => { let n = 0; for (let i = 0; i < r.length; i += 2) n += M.abc.indexOf(r[i]) * 64 + M.abc.indexOf(r[i + 1]); ok(n === M.w, `row ${y} is ${M.w} wide (got ${n})`); });
const land = new Uint8Array(M.w * M.h);
rows.forEach((r, y) => { let x = 0, v = 0; for (let i = 0; i < r.length; i += 2) { const n = M.abc.indexOf(r[i]) * 64 + M.abc.indexOf(r[i + 1]); if (v) land.fill(1, y * M.w + x, y * M.w + x + n); x += n; v ^= 1; } });
const isLand = (lat, lon) => land[Math.floor((90 - lat) / 180 * M.h) * M.w + Math.floor((lon + 180) / 360 * M.w) % M.w] === 1;
const share = land.reduce((a, b) => a + b, 0) / land.length; ok(share > 0.25 && share < 0.4, "about a third of the map is land: " + share.toFixed(2));
for (const [name, lat, lon, want] of [["Sahara", 23, 12, 1], ["Brazil", -10, -52, 1], ["Australia", -25, 134, 1], ["mid-Pacific", 0, -150, 0], ["mid-Atlantic", 10, -35, 0], ["Indian Ocean", -20, 75, 0], ["Siberia", 62, 100, 1]])
  ok(isLand(lat, lon) === !!want, `${name} is ${want ? "land" : "water"}`);
ok(S.r.length === M.w * M.h, "surface colours painted");

// ---- pins ----
const towns = MR.nodeTowns();
for (const t of towns) ok(MR.GLOBE_PINS.some((p) => p.id === t.id), `node town ${t.id} has a globe pin`);
for (const p of MR.GLOBE_PINS) {
  ok(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180, `${p.id} has a real latitude and longitude`);
  if (p.id === "isle_toxic") ok(!isLand(p.lat, p.lon), "the Battle Isles pin is out in the ocean");
  else if (p.id === "swamp") ok(isLand(p.lat, p.lon) || isLand(p.lat, p.lon - 0.4), "Cypress Landing sits on the Florida coast");
  else ok(isLand(p.lat, p.lon), `${p.id} pin is on land`);
}
ok(new Set(MR.GLOBE_PINS.map((p) => p.id)).size === MR.GLOBE_PINS.length, "pin ids are unique");
for (const p of MR.GLOBE_PINS) if (p.badge && MR.MAPS[p.id]) ok(!!MR.BADGES[p.badge] || /^badge_(shield|rhizo)$/.test(p.badge), `${p.id}'s badge ${p.badge} is a real badge`);

// ---- unlocks match the old node menu exactly ----
const oldDests = (here) => {   // the node menu as it was before the globe (54_scripts.js, Dec 28)
  const all = [["johnston"], ["qingyuan"], ["swamp"], ["boston"], ["alpine"]].concat((MR.NODE_EXTRA || []).map((d) => d.slice(0, 4)));
  const open = { johnston: true, qingyuan: true, swamp: MR.flag("met_lan_ying"), boston: MR.G.badges.includes("badge_native"), alpine: MR.G.badges.includes("badge_helix") };
  (MR.NODE_EXTRA || []).forEach((d) => { open[d[0]] = !!d[4](); });
  return all.filter(([k]) => k !== here && (open[k] || MR.G.nodes.includes(k))).map(([k]) => k).sort();
};
const SAVES = [
  { flags: ["got_dex"], badges: [], nodes: ["johnston"] },
  { flags: ["got_dex", "met_lan_ying"], badges: ["badge_native"], nodes: ["johnston", "qingyuan", "swamp"] },
  { flags: ["got_dex", "met_lan_ying"], badges: ["badge_native", "badge_helix"], nodes: ["johnston", "qingyuan", "swamp", "boston"] },
  { flags: ["got_dex", "met_lan_ying", "seen_moon", "moon_done", "ch_open"], badges: ["badge_native", "badge_helix", "badge_ember", "badge_balance"], nodes: ["johnston", "qingyuan", "swamp", "boston", "alpine"] },
  { flags: ["got_dex", "met_lan_ying", "seen_moon", "moon_done", "ch_open", "ef_caught"], badges: ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield", "badge_rhizo"], nodes: ["johnston", "qingyuan", "swamp", "boston", "alpine", "chernobyl", "oregon", "isle_toxic"] },
  { flags: ["got_dex"], badges: [], nodes: ["johnston", "boston"] },   // an old save that had visited a node it can't open yet
];
const load = (sv) => { MR.G = MR.newGame("Test"); sv.flags.forEach((f) => MR.setFlag(f)); MR.G.badges = sv.badges.slice(); MR.G.nodes = sv.nodes.slice(); };
for (const [k, sv] of SAVES.entries()) {
  load(sv);
  for (const here of sv.nodes) {
    const stops = MR.globeStops(here), got = stops.filter((s) => s.open && !s.moon).map((s) => s.id).sort(), want = oldDests(here);
    ok(JSON.stringify(got) === JSON.stringify(want), `save ${k} at ${here}: globe opens ${got} (node menu opened ${want})`);
    ok(stops.filter((s) => s.here).length === 1 && stops.find((s) => s.here).id === here, `save ${k}: the globe marks ${here} as "you are here"`);
    ok(stops.find((s) => s.moon).open === MR.flag("seen_moon"), `save ${k}: the Moon opens once you've flown there`);
    for (const s of stops.filter((q) => q.open && !q.moon)) {
      const t = towns.find((q) => q.id === s.id), m = MR.MAPS[s.id];
      ok(t && s.x === t.x && s.y === t.y, `${s.id}: lands on the node tree's arrival spot`);
      const g = MR.buildTileGrid(m.rows), tile = MR.TILES[g[s.y][s.x]]; ok(tile && !tile.solid, `${s.id}: arrival cell ${s.x},${s.y} is walkable`);
    }
  }
}
// the Moon: you land where the rocket set down
{ const mo = MR.GLOBE_MOON, g = MR.buildTileGrid(MR.MAPS.moon.rows); ok(!MR.TILES[g[mo.y][mo.x]].solid, "the Moon landing cell is walkable"); }

// ---- every stop can be picked with the arrow keys, from every node tree ----
load(SAVES[4]);
for (const here of SAVES[4].nodes) {
  const stops = MR.globeStops(here), start = stops.findIndex((s) => s.here), seen = new Map([[start + ":-1", true]]), q = [[start, -1]], reached = new Set([start]);
  while (q.length) {
    const [i, prev] = q.shift();
    for (const d of ["up", "down", "left", "right"]) {
      const r = MR.Globe.nav(stops, i, d, prev); if (r.i < 0) continue;
      const np = r.prev !== undefined ? r.prev : prev, key = r.i + ":" + np;
      reached.add(r.i); if (!seen.has(key)) { seen.set(key, true); q.push([r.i, np]); }
    }
  }
  const missed = stops.filter((s, i) => !reached.has(i)).map((s) => s.id);
  ok(!missed.length, `from ${here} the arrow keys reach every pin (missed: ${missed})`);
}

// ---- the town list: up/down walk it in story order (the Moon after Ötztal), and the keys still reach every stop ----
{
  load(SAVES[4]); const stops = MR.globeStops("johnston"), o = MR.Globe.listOrder(stops).map((i) => stops[i].id);
  ok(o.length === stops.length && new Set(o).size === o.length, "the list holds every stop once");
  ok(o.slice(0, 6).join(" ") === "johnston qingyuan swamp boston alpine moon", "list starts in story order with the Moon after Ötztal: " + o.join(" "));
  let i = stops.findIndex((s) => s.here); const seenDown = [];
  for (let k = 0; k < stops.length; k++) { seenDown.push(stops[i].id); i = MR.Globe.keyStep(stops, i, "down", -1).i; }
  ok(seenDown.join(" ") === o.join(" ") && stops[i].here, "down walks the whole list and wraps");
  for (let k = 0; k < stops.length; k++) { const u = MR.Globe.keyStep(stops, MR.Globe.keyStep(stops, k, "down", -1).i, "up", -1).i; ok(u === k, `up undoes down at ${stops[k].id}`); }
}

// ---- expansion towns: dim until built AND the Oregon gym is beaten (exp_open, the Dec 30 story order) ----
load(SAVES[4]); MR.G.badges = MR.G.badges.filter((x) => x !== "badge_rhizo");
const exp = MR.GLOBE_PINS.filter((p) => p.after === "exp_open").map((p) => p.id);
ok(exp.length === 5 && exp.includes("egypt"), "five expansion pins, Valley of the Kings among them");
ok(MR.globeStops("johnston").filter((s) => exp.includes(s.id)).every((s) => !s.open && !s.known), "expansion pins are dim ??? before the Rhizomorph Badge");
// the built towns open through their node trees: the Valley once you've been through the Spore Gate, the rest badge by badge
ok(!MR.globeStops("johnston").find((s) => s.id === "egypt").open, "the Valley waits for the Rhizomorph Badge");
MR.G.badges.push("badge_rhizo"); MR.setFlag("eg_arrived");
const eg = MR.globeStops("johnston").find((s) => s.id === "egypt"), egNode = MR.NODE_EXTRA.find((n) => n[0] === "egypt");
ok(eg.open && eg.x === egNode[2] && eg.y === egNode[3], "after the Rhizomorph Badge and the Spore Gate, the Valley opens with its node tree's arrival spot");
ok(!MR.globeStops("johnston").find((s) => s.id === "tokyo").open, "an expansion town waits for its own unlock (Tokyo: the Paris badge)");
ok(!MR.globeStops("johnston").find((s) => s.id === "transylvania").open, "Transylvania waits for the Koji Badge");
// ---- the Battle Isles: shut until the E.F. Radiotroph is caught, even with every badge (an old save that already stood there keeps it) ----
MR.G = MR.newGame("Test"); MR.G.badges = SAVES[4].badges.concat(["badge_scarab", "badge_truffle", "badge_quarry", "badge_koji", "badge_wing"]); MR.G.nodes = ["johnston", "oregon"];
ok(!MR.globeStops("johnston").find((s) => s.id === "isle_toxic").open, "the Battle Isles stay shut with all eleven badges until the catch");
MR.setFlag("ef_caught");
ok(MR.globeStops("johnston").find((s) => s.id === "isle_toxic").open, "catching the E.F. Radiotroph opens the Battle Isles");
MR.G.flags.ef_caught = false; MR.G.nodes.push("isle_toxic");
ok(MR.globeStops("johnston").find((s) => s.id === "isle_toxic").open, "an old save that already reached the Battle Isles can still go back");

console.log(fails ? `${fails} globe checks failed` : "globe: all checks passed");
process.exit(fails ? 1 : 0);
