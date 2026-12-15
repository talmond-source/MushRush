// Specimen Cabinet (PC) boxes: old saves move into boxes without losing anyone, and MOVE keeps the team legal.
const load = require("./load"); const MR = load();
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL:", msg); } };
const sp = Object.keys(MR.SP), mk = (i, lvl = 5) => MR.makeMon(sp[i % sp.length], lvl);

// 1. a save from before boxes: 6 on the team, 95 in the old flat list
MR.G = MR.newGame("T"); for (let i = 0; i < 6; i++) MR.G.party.push(mk(i));
const old = JSON.parse(JSON.stringify(MR.G)); delete old.boxes; delete old.boxAt; old.box = []; for (let i = 0; i < 95; i++) old.box.push(mk(i, 3 + (i % 30)));
const uids = old.box.map((m) => m.uid);
MR.G = old; MR.save(); MR.G = null;
ok(MR.load(), "old save loads");
ok(MR.pcCount() === 95, "all 95 stored mushrooms kept (got " + MR.pcCount() + ")");
ok(JSON.stringify(MR.pcAll().map((m) => m.uid)) === JSON.stringify(uids), "same order as the old list");
ok(MR.G.boxes.length === MR.BOX_COUNT && MR.G.boxes.every((b) => b.length === MR.BOX_SLOTS), "12 boxes of 30");
ok(MR.G.boxes[0].every(Boolean) && MR.G.boxes[3].filter(Boolean).length === 5, "boxes fill in order (30, 30, 30, 5)");
ok(Array.isArray(MR.G.box) && MR.G.box.length === 0, "old list left empty for older builds");
// an older build deposited one more into g.box: picked up on the next load
MR.G.box.push(mk(7)); MR.save(); MR.load(); ok(MR.pcCount() === 96 && MR.G.box.length === 0, "mushroom deposited by an older build is picked up");
// save and load again: nothing moves
const before = JSON.stringify(MR.G.boxes.map((b) => b.map((m) => m && m.uid))); MR.save(); MR.load();
ok(JSON.stringify(MR.G.boxes.map((b) => b.map((m) => m && m.uid))) === before, "boxes survive a save and load unchanged");

// 2. catching with a full team goes to the box being looked at, then the next with room
MR.G.boxAt = 5; MR.addMon(mk(1)); ok(MR.G.boxes[5][0] && MR.pcCount() === 97, "new catch goes to the current box");
// filling everything adds a box rather than losing a gift
while (MR.pcFree() > 0) MR.addMon(mk(2)); MR.addMon(mk(3)); ok(MR.G.boxes.length === 13 && MR.pcCount() === 361, "full cabinet grows a box for a gift");

// 3. MOVE
MR.G = MR.newGame("T"); MR.pcMigrate(MR.G); const P = MR.G.party, B = MR.G.boxes;
P.push(mk(0), mk(1)); B[0][0] = mk(2); B[0][1] = mk(3); B[2][7] = mk(4);
const [p0, p1, b0, b1, b27] = [P[0], P[1], B[0][0], B[0][1], B[2][7]];
ok(MR.pcMove(MR.G, { a: "box", b: 0, i: 0 }, { a: "box", b: 0, i: 5 }) === null && B[0][5] === b0 && !B[0][0], "box to empty box slot");
ok(MR.pcMove(MR.G, { a: "box", b: 0, i: 5 }, { a: "box", b: 2, i: 7 }) === null && B[2][7] === b0 && B[0][5] === b27, "swap across boxes");
ok(MR.pcMove(MR.G, { a: "box", b: 0, i: 1 }, { a: "team", i: 4 }) === null && P.length === 3 && P[2] === b1 && !B[0][1], "box to an empty team slot appends");
ok(MR.pcMove(MR.G, { a: "team", i: 0 }, { a: "team", i: 2 }) === null && P[0] === b1 && P[2] === p0, "reorder the team");
ok(MR.pcMove(MR.G, { a: "team", i: 1 }, { a: "box", b: 1, i: 0 }) === null && P.length === 2 && B[1][0] === p1, "team to an empty box slot");
ok(MR.pcMove(MR.G, { a: "team", i: 0 }, { a: "box", b: 2, i: 7 }) === null && P[0] === b0 && B[2][7] === b1, "team and box swap");
ok(MR.pcMove(MR.G, { a: "team", i: 0 }, { a: "box", b: 4, i: 0 }) === null && P.length === 1, "down to one");
ok(MR.pcMove(MR.G, { a: "team", i: 0 }, { a: "box", b: 4, i: 1 }) !== null && P.length === 1, "can't empty the team");
B[3][0] = mk(5); B[3][0].hp = 0; const n = MR.pcCount();
ok(MR.pcMove(MR.G, { a: "box", b: 3, i: 0 }, { a: "team", i: 0 }) !== null && P[0] !== B[3][0], "can't swap the only able mushroom for a wilted one");
while (P.length < 6) P.push(mk(9));
ok(MR.pcMove(MR.G, { a: "box", b: 3, i: 0 }, { a: "team", i: 6 }) !== null && P.length === 6, "can't add a 7th team member");
const all = new Set([...P, ...B.flat().filter(Boolean)].map((m) => m.uid)); ok(all.size === P.length + MR.pcCount(), "no mushroom duplicated");
console.log(fails ? fails + " PC TEST(S) FAILED" : "ALL PC TESTS PASSED"); process.exit(fails ? 1 : 0);
