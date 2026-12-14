// World maps. Rows use MR.LEGEND characters. Trees must sit in 2x2 blocks on even x/y.
// warps: stepping onto (x,y) moves you to map `to` at (tx,ty) facing `face`.
// npcs: sprite = character art key. trainer: {name, cls, team:[[speciesId, level]], sight, money, before, after}.
// Placeholder names/story: Tom will rewrite the story; the engine only cares about ids and flags.
MR.MAPS = {
  // Memorial Park (trail1) and Hemlock Hollow (hollow) are painted routes now: see tools/layouts/routes.py
  // Birchfield and its rooms (station, shop, birch_house, trial_hall) were cut in Build 3.
};
for (const [id, m] of Object.entries(MR.MAPS)) { m.id = id; m.warps = m.warps || []; m.npcs = m.npcs || []; m.signs = m.signs || []; m.triggers = m.triggers || []; m.objects = m.objects || []; }

// Battle backdrops: art/battle/<id>.webp. Maps not listed battle in front of their own id's art, or the procedural fallback.
MR.BATTLE_BG_ALIAS = { home: "johnston", home2: "johnston", fern_house: "johnston", j_shop: "johnston", j_station: "johnston", m_lab: "m_dome", q_cellar0: "q_arena", a_temple: "a_arena", b_donut: "lab" };
MR.BATTLE_BG_INDOOR = ["moon", "lab", "q_arena", "s_arena", "b_arena", "a_arena", "c_hall", "m_dome", "m_core"];
MR.battleBgFor = (mapId) => "battle/" + (MR.BATTLE_BG_ALIAS[mapId] || mapId);
