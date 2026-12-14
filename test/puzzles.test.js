// node test/puzzles.test.js : plays every gym puzzle's switches in plain node (dialogue, sound and fades stubbed out).
// Checks each gym opens after its three switches, that the Rhizomorph Tunnels only take its stumps in order,
// and that every puzzle sprite has its art file.
const MR = require("./load")((f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f) || f === "54_scripts.js" || f === "59b_puzzles.js"), fs = require("fs");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } };
const said = []; MR.say = async (t) => { said.push(t); }; MR.sayAll = async (l) => { said.push(...[].concat(l)); };
MR.fade = async () => {}; MR.Audio = Object.assign({}, MR.Audio, { sfx() {}, play() {} });
const w = { player: { x: 0, y: 0, face: "up" }, map: { id: "" }, loadMap() {} };
const run = async (gym, mapId, order) => {
  MR.G = MR.newGame("Puzzle"); w.map.id = mapId;
  const sw = (n) => MR.MAPS[mapId].objects.find((o) => o.id === `${gym}_sw${n}`);
  for (const n of order) await MR.Scripts.pz_switch(w, sw(n));
  return MR.flag(gym + "_open");
};
(async () => {
  for (const [gym, mapId] of [["sa", "s_arena"], ["qa", "q_arena"], ["ba", "b_arena"], ["cha", "ch_arena"]]) {
    ok(await run(gym, mapId, [3, 1, 2]), `${mapId}: any order opens the way`);
    ok(!(await run(gym, mapId, [1, 2])), `${mapId}: two switches are not enough`);
  }
  ok(await run("ora", "or_arena", [1, 2, 3]), "or_arena: stumps in order open the roots");
  ok(!(await run("ora", "or_arena", [3, 2])) && !MR.flag("ora_sw3") && !MR.flag("ora_sw2"), "or_arena: a stump the cords haven't reached does nothing");
  ok(!(await run("ora", "or_arena", [1, 3])) && !MR.flag("ora_sw3"), "or_arena: skipping the middle stump does nothing");
  ok(await run("ora", "or_arena", [2, 1, 3, 2, 3]), "or_arena: retrying in the right order works");
  for (const m of ["s_arena", "q_arena", "b_arena", "ch_arena", "or_arena", "a_arena"]) for (const o of MR.MAPS[m].objects)
    if (o.sprite && MR.PROPS[o.sprite]) ok(fs.existsSync(`${__dirname}/../art/props/${o.sprite}.png`), `${m}: art for ${o.sprite}`);
  console.log(fails ? `${fails} FAILED` : "puzzles: ALL PASSED"); process.exit(fails ? 1 : 0);
})();
