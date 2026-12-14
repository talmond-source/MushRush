// Checks which painted backdrop each battle uses.   node test/battlebg.test.js
// Every map where a battle can start must point at a backdrop that exists, and no gym may borrow another gym's backdrop or interior.
const fs = require("fs"), path = require("path"), assert = require("assert");
const MR = require("./load")();
const have = new Set(fs.readdirSync(path.join(__dirname, "..", "art", "battle")).map((f) => f.replace(/\.webp$/, "")));
const key = (id) => MR.battleBgFor(id).slice(7);
const fights = Object.entries(MR.MAPS).filter(([, m]) => m.enc || (m.npcs || []).some((n) => n.trainer));
const gyms = new Map();
for (const [id, m] of fights) {
  assert.ok(have.has(key(id)), `${id} battles in front of missing art/battle/${key(id)}.webp`);
  if ((m.npcs || []).some((n) => n.trainer && n.trainer.cls === "Leader")) gyms.set(id, key(id));
}
for (const [id, k] of gyms) {
  const owner = [...gyms].find(([o, ok]) => o !== id && ok === k && o === k);
  assert.ok(!owner, `${id} uses ${owner && owner[0]}'s gym backdrop`);
}
// Gym rooms: no two gyms may be drawn on the same painted interior either.
const floors = new Map();
for (const id of gyms.keys()) { const bg = MR.MAPS[id].bg; assert.ok(!floors.has(bg), `${id} is drawn on ${floors.get(bg)}'s interior (${bg})`); floors.set(bg, id); }
console.log(`battle backdrops: ${fights.length} battle maps, ${gyms.size} gyms, none borrow another gym's backdrop`);
console.log("ALL BATTLE BACKDROP TESTS PASSED");
