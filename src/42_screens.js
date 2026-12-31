// Full-screen menus. Each is an async function drawing on a scene (usually the UI scene) and resolving with a result.
MR.Screens = (() => {
  const { text, windowG, COL } = MR.UI;
  const D = 2000;
  const panel = (scene, bg = 0x9fd0a8) => { const c = scene.add.container(0, 0).setDepth(D); const g = scene.add.graphics(); g.fillStyle(bg, 1).fillRect(0, 0, MR.W, MR.H); for (let y = 0; y < MR.H; y += 8) g.fillStyle(0xffffff, 0.08).fillRect(0, y, MR.W, 4); c.add(g); return c; };
  const frame = () => MR.Wait.frame();
  const nav = () => ({ up: MR.Input.repeat("up"), down: MR.Input.repeat("down"), left: MR.Input.repeat("left"), right: MR.Input.repeat("right"), a: MR.Input.pressed.a, b: MR.Input.pressed.b });

  // ---------------- TEAM ----------------
  // mode: view | switch (battle) | force (battle, must pick) | item (pick a target) | pick (generic)
  async function team(scene, o = {}) {
    const mode = o.mode || "view", party = MR.G.party;
    const c = panel(scene, 0x6fa8c8);
    const msg = new MR.UI.TextBox(scene, { y: MR.H - 34, h: 30, depth: D + 5 }); msg.set(o.prompt || (mode === "item" ? "Use on which mushroom?" : "Choose a mushroom."));
    const slots = [], g = scene.add.graphics(); c.add(g);
    const P = (i) => [8 + (i % 2) * 236, 6 + Math.floor(i / 2) * 76];
    let sel = o.start || 0, swapFrom = -1, tapped = null;
    const out = [o.active].concat(o.out || []);   // mushrooms already on the field (two in the double battle)
    if (mode === "force" || mode === "switch") { const k = party.findIndex((m, i) => m.hp > 0 && !out.includes(i)); if (k >= 0 && o.start === undefined) sel = k; }
    for (let i = 0; i < 6; i++) {
      const [x, y] = P(i), m = party[i], s = { x, y };
      const z = scene.add.zone(x, y, 228, 70).setOrigin(0).setInteractive(); z.on("pointerdown", () => (tapped = i)); c.add(z);
      if (m) {
        s.icon = scene.add.image(x + 22, y + 26, MR.Tex.species(scene, m, "icon")).setScale(1.25); c.add(s.icon);
        s.name = text(scene, x + 46, y + 8, MR.monName(m)); s.lv = text(scene, x + 46, y + 28, "Lv" + m.lvl, { font: "small", color: 0x303030 });
        s.hp = text(scene, x + 214, y + 50, `${m.hp}/${m.stats.hp}`, { align: "right" }); s.st = text(scene, x + 90, y + 28, m.status ? MR.STATUS[m.status].name : "", { font: "small", color: 0xc03030 });
        c.add([s.name, s.lv, s.hp, s.st]);
      }
      slots.push(s);
    }
    const draw = () => {
      g.clear();
      for (let i = 0; i < 6; i++) {
        const [x, y] = P(i), m = party[i];
        const active = i === sel, fainted = m && m.hp <= 0;
        g.fillStyle(!m ? 0x4f7f98 : fainted ? 0xc88a8a : active ? 0xfff2b0 : 0xe8f4f8, m ? 1 : 0.5).fillRoundedRect(x, y, 228, 70, 8);
        g.lineStyle(2, i === swapFrom ? 0xe04040 : active ? 0xf08a20 : 0x2f5f78, 1).strokeRoundedRect(x, y, 228, 70, 8);
        if (m) MR.UI.hpBar(g, x + 96, y + 40, 116, m.hp / m.stats.hp);
      }
    };
    draw();
    let result = null; await frame();
    while (result === null) {
      const n = nav(); let moved = false;
      const N = party.length, ok = (i) => i >= 0 && i < N;
      if ((n.right || n.left) && ok(sel ^ 1)) { sel ^= 1; moved = true; }
      if (n.down) { sel = ok(sel + 2) ? sel + 2 : ok(sel % 2) ? sel % 2 : 0; moved = true; }
      if (n.up) { if (ok(sel - 2)) sel -= 2; else { let k = sel % 2; while (ok(k + 2)) k += 2; sel = k; } moved = true; }
      if (moved) { MR.Audio.sfx("move"); draw(); }
      let pick = null; if (tapped !== null) { sel = tapped; tapped = null; draw(); pick = sel; } else if (n.a) pick = sel;
      if (pick !== null && party[pick]) {
        MR.Audio.sfx("select");
        if (swapFrom >= 0) { [party[swapFrom], party[pick]] = [party[pick], party[swapFrom]]; swapFrom = -1; c.destroy(); msg.destroy(); return team(scene, Object.assign({}, o, { start: pick })); }
        if (mode === "item" || mode === "pick") { result = pick; break; }
        const opts = mode === "view" ? ["SUMMARY", "SWITCH", "CANCEL"] : ["SHIFT", "SUMMARY", "CANCEL"];
        const ch = await MR.UI.menu(scene, { items: opts, x: MR.W - 110, y: MR.H - 34 - 74, w: 106, depth: D + 10 });
        const what = opts[ch];
        if (what === "SUMMARY") { await summary(scene, pick); c.destroy(); msg.destroy(); return team(scene, Object.assign({}, o, { start: pick })); }
        if (what === "SWITCH") { swapFrom = pick; msg.set("Move to where?"); draw(); }
        if (what === "SHIFT") {
          if (party[pick].hp <= 0) { await msg.say(`${MR.monName(party[pick])} has wilted and can't battle!`); msg.set(o.prompt || "Choose a mushroom."); }
          else if (out.includes(pick)) { await msg.say(`${MR.monName(party[pick])} is already out!`); msg.set(o.prompt || "Choose a mushroom."); }
          else result = pick;
        }
      } else if (n.b && mode !== "force") { if (swapFrom >= 0) { swapFrom = -1; msg.set("Choose a mushroom."); draw(); } else { result = -1; MR.Audio.sfx("cancel"); } }
      await frame();
    }
    c.destroy(); msg.destroy(); MR.Input.clear(); return result;
  }

  // ---------------- SUMMARY ----------------
  async function summary(scene, idx, list = MR.G.party) {
    let page = 0, i = idx; const PAGES = ["INFO", "STATS", "MOVES"];
    while (true) {
      const m = list[i], sp = MR.SP[m.sp], st = sp.stages[m.stage];
      const c = panel(scene, 0xe9e2c8);
      const g = scene.add.graphics(); c.add(g);
      g.fillStyle(0x5a8f6a, 1).fillRect(0, 0, MR.W, 24); g.fillStyle(0xfbfbf6, 1).fillRoundedRect(6, 30, 168, 232, 8);
      PAGES.forEach((p, k) => { g.fillStyle(k === page ? 0xfff2b0 : 0x88b898, 1).fillRoundedRect(190 + k * 96, 4, 90, 18, 5); c.add(text(scene, 235 + k * 96, 6, p, { align: "center" })); });
      c.add(text(scene, 8, 4, MR.monName(m), { color: COL.white, shadow: COL.darkShadow }));
      const img = scene.add.image(90, 156, MR.Tex.species(scene, m, "front")).setOrigin(0.5, 1); img.setScale(Math.min(1.4, 104 / img.height, 156 / img.width)); c.add(img);   // fits between "Lv" and the name
      c.add(text(scene, 16, 36, "Lv" + m.lvl, { font: "small" }));
      c.add(text(scene, 16, 160, st.name)); c.add(text(scene, 16, 178, sp.sci, { font: "small", color: 0x506050 }));
      st.types.forEach((t, k) => MR.UI.typeBadge(scene, 16 + k * 52, 196, t, c));
      c.add(text(scene, 16, 214, `Stage ${m.stage + 1} of ${sp.stages.length}`, { font: "small" }));
      if (st.evolve) c.add(text(scene, 16, 226, `Grows up at Lv${st.evolve}`, { font: "small", color: 0x2f7a3a }));
      c.add(text(scene, 16, 244, `No.${String(sp.dexNo).padStart(3, "0")}`, { font: "small", color: 0x808080 }));
      const R = 186;
      g.fillStyle(0xfbfbf6, 1).fillRoundedRect(R, 30, 288, 232, 8);
      if (page === 0) {
        const nxt = MR.xpForLevel(m.lvl + 1) - m.xp;
        const lines = [["Status", m.status ? MR.STATUS[m.status].long : "Healthy"], ["Exp. points", String(m.xp)], ["To next level", m.lvl >= MR.maxLevel(m) ? "-" : String(nxt)], ["Habitat", ""], ];
        let y = 38; for (const [a, b] of lines.slice(0, 3)) { c.add(text(scene, R + 10, y, a)); c.add(text(scene, R + 278, y, b, { align: "right" })); y += 18; }
        c.add(text(scene, R + 10, y + 4, "FIELD NOTES", { color: 0x2f7a3a })); y += 24;
        for (const ln of MR.wrap(sp.dex, 266, (s) => MR.UI.measure(s))) { c.add(text(scene, R + 10, y, ln)); y += 17; }
        y += 4; for (const ln of MR.wrap("Habitat: " + sp.habitat, 266, (s) => MR.UI.measure(s, "small") * 1)) { c.add(text(scene, R + 10, y, ln, { font: "small", color: 0x505050 })); y += 11; }
      } else if (page === 1) {
        const v = m.stats; let y = 40;
        c.add(text(scene, R + 10, y, "HP")); c.add(text(scene, R + 278, y, `${m.hp}/${v.hp}`, { align: "right" })); MR.UI.hpBar(g, R + 60, y + 6, 120, m.hp / v.hp); y += 24;
        for (const k of ["atk", "def", "spa", "spd", "spe"]) { c.add(text(scene, R + 10, y, MR.STAT_NAMES[k])); c.add(text(scene, R + 278, y, String(v[k]), { align: "right" })); g.fillStyle(0x88b898, 1).fillRect(R + 100, y + 7, Math.min(140, v[k] / 1.5), 4); y += 22; }
        const tot = st.base.reduce((a, b) => a + b, 0); c.add(text(scene, R + 10, y + 6, `Base stat total: ${tot}`, { font: "small", color: 0x606060 }));
      } else {
        let y = 38; let mi = 0;
        const det = text(scene, R + 10, 196, ""), det2 = text(scene, R + 10, 214, ""), det3 = text(scene, R + 10, 232, ""); c.add([det, det2, det3]);
        const rows = m.moves.map((s, k) => { const mv = MR.MOVES[s.id]; const yy = y + k * 38;
          if (mv.type) MR.UI.typeBadge(scene, R + 10, yy + 3, mv.type, c); else { c.add(text(scene, R + 14, yy + 4, "------", { font: "small" })); }
          c.add(text(scene, R + 64, yy, mv.name)); c.add(text(scene, R + 278, yy + 18, `PP ${s.pp}/${mv.pp}`, { align: "right", font: "small" })); return yy; });
        const cur = scene.add.graphics(); c.add(cur);
        const showMv = () => { const mv = MR.MOVES[m.moves[mi].id]; cur.clear().lineStyle(2, 0xf08a20, 1).strokeRoundedRect(R + 4, rows[mi] - 3, 280, 34, 5);
          det.setText(`${mv.cat === "P" ? "Physical" : mv.cat === "S" ? "Special" : "Status"}   Power ${mv.eff.ohko ? "KO" : mv.pow || "-"}   Acc ${mv.eff.ohko ? 100 : mv.acc || "-"}`);
          const w = MR.wrap(mv.desc, 268, (s) => MR.UI.measure(s)); det2.setText(w[0] || ""); det3.setText(w[1] || ""); };
        showMv();
        c.moveSel = (d) => { mi = (mi + d + m.moves.length) % m.moves.length; showMv(); };
      }
      c.add(text(scene, MR.W - 8, MR.H - 14, page === 2 ? "←→ page  ↑↓ move  B back" : "←→ page  ↑↓ mushroom  B back", { font: "small", align: "right", color: 0x707070 }));
      await frame(); let act = null;
      while (!act) {
        const n = nav();
        if (n.b) act = "back"; else if (n.left) act = "pl"; else if (n.right) act = "pr";
        else if ((n.up || n.down) && c.moveSel) { c.moveSel(n.up ? -1 : 1); MR.Audio.sfx("move"); }
        else if (n.up) act = "up"; else if (n.down) act = "down";
        await frame();
      }
      c.destroy();
      if (act === "back") { MR.Input.clear(); return; }
      if (act === "pl") page = (page + 2) % 3; if (act === "pr") page = (page + 1) % 3;
      if (act === "up") i = (i - 1 + list.length) % list.length; if (act === "down") i = (i + 1) % list.length;
      MR.Audio.sfx("move");
    }
  }

  // ---------------- BAG ----------------
  const POCKETS = [{ name: "ITEMS", kinds: ["heal", "status", "revive", "level", "key"] }, { name: "CATCH", kinds: ["catch"] }];
  async function bag(scene, o = {}) {
    let pocket = o.pocket ?? (bag.last || 0), sel = 0, result = null;
    while (result === null) {
      const c = panel(scene, 0xd8b878);
      const g = scene.add.graphics(); c.add(g);
      g.fillStyle(0x7a4e26, 1).fillRoundedRect(10, 10, 140, 150, 10); g.fillStyle(0xb07a44, 1).fillRoundedRect(18, 30, 124, 120, 8);
      const bigKey = pocket ? "items/wicker" : "items/trail_mix", big = scene.add.image(80, 92, MR.Tex.ensure(scene, bigKey)).setScale(4); c.add(big);   // shows the item under the cursor
      c.add(text(scene, 80, 12, "← " + POCKETS[pocket].name + " →", { align: "center", color: COL.white, shadow: COL.darkShadow }));
      const ids = Object.keys(MR.G.bag).filter((k) => MR.ITEMS[k] && POCKETS[pocket].kinds.includes(MR.ITEMS[k].kind));
      const items = ids.map((k) => ({ label: MR.ITEMS[k].name, right: MR.ITEMS[k].kind === "key" ? (k === "exp_share" ? (MR.expShareOn() ? "ON" : "OFF") : "") : MR.itemCount(k) })).concat([{ label: "CLOSE BAG" }]);
      sel = Math.min(sel, items.length - 1);
      const desc = new MR.UI.TextBox(scene, { y: MR.H - 56, h: 52, depth: D + 5 });
      const icon = scene.add.image(26, MR.H - 30, "__DEFAULT").setDepth(D + 6).setScale(2);
      const showDesc = (i) => { big.setTexture(MR.Tex.ensure(scene, i < ids.length ? "items/" + ids[i] : bigKey)); if (i < ids.length) { desc.set(MR.ITEMS[ids[i]].desc); icon.setTexture(MR.Tex.ensure(scene, "items/" + ids[i])).setVisible(true); desc.l1.x = desc.x + 44; desc.l2.x = desc.x + 44; } else { desc.set("Close the bag."); icon.setVisible(false); } };
      let switched = 0;
      const ch = await MR.UI.menu(scene, { items, x: 160, y: 8, w: 314, h: 198, start: sel, depth: D + 4, onMove: showDesc,
        abort: () => { if (MR.Input.pressed.left) switched = -1; if (MR.Input.pressed.right) switched = 1; return switched !== 0; } });
      desc.destroy(); icon.destroy(); c.destroy();
      if (ch === -2) { pocket = (pocket + switched + POCKETS.length) % POCKETS.length; bag.last = pocket; sel = 0; MR.Audio.sfx("move"); continue; }
      if (ch === -1 || ch === items.length - 1) { result = -1; break; }
      sel = ch; const id = ids[ch], it = MR.ITEMS[id];
      if (o.battle) {
        if (it.kind === "catch") { result = { item: id }; break; }
        if (it.kind === "key" || it.kind === "level") { const tb = new MR.UI.TextBox(scene, { depth: D + 20 }); await tb.say("This isn't the time to use that!"); tb.destroy(); continue; }
        const tgt = await team(scene, { mode: "item" }); if (tgt < 0) continue;
        const r = useItemOn(id, MR.G.party[tgt]); if (r.ok) { result = { item: id, target: tgt, msg: r.msg }; break; }
        const tb = new MR.UI.TextBox(scene, { depth: D + 20 }); await tb.say(r.msg); tb.destroy(); continue;
      }
      const opts = it.kind === "key" ? ["USE", "CANCEL"] : MR.isUnlimited(id) ? (it.kind === "catch" ? ["CANCEL"] : ["USE", "CANCEL"]) : it.kind === "catch" ? ["TOSS", "CANCEL"] : ["USE", "TOSS", "CANCEL"];
      const tb = new MR.UI.TextBox(scene, { depth: D + 8 }); tb.set(`${it.name} is selected.`);
      const a = await MR.UI.menu(scene, { items: opts, x: MR.W - 90, y: MR.H - 60 - opts.length * 18 - 16, w: 86, depth: D + 9 });
      if (opts[a] === "USE" && id === "exp_share") {
        MR.setFlag("exp_share_off", MR.expShareOn()); MR.Audio.sfx("move");
        await tb.say(`The Exp. Share was turned ${MR.expShareOn() ? "ON" : "OFF"}.`);
      } else if (opts[a] === "USE" && id === "dad_hms") {
        tb.hide(); await teachHM(scene, tb);
      } else if (opts[a] === "USE") {
        tb.hide(); const tgt = await team(scene, { mode: "item" });
        if (tgt >= 0) { const r = useItemOn(id, MR.G.party[tgt]); if (r.ok) { MR.addItem(id, -1); MR.Audio.sfx("heal"); } await tb.say(r.msg); }
      } else if (opts[a] === "TOSS") {
        tb.set(`Toss how many ${it.name}?`); const n = await MR.UI.number(scene, { max: MR.G.bag[id] });
        if (n > 0) { MR.addItem(id, -n); await tb.say(`Threw away ${n} ${it.name}.`); }
      }
      tb.destroy();
    }
    MR.Input.clear(); return result;
  }
  // Dad's HM Set: pick a technique, pick a mushroom, replace a move if it already knows four. Never used up.
  async function teachHM(scene, tb) {
    const hms = MR.DAD_HMS;
    tb.show(); tb.set("Which technique?");
    const k = await MR.UI.menu(scene, { items: hms.map((h) => MR.MOVES[h].name).concat(["CANCEL"]), x: MR.W - 170, y: MR.H - 60 - 4 * 18 - 16, w: 166, depth: D + 9,
      onMove: (j) => tb.set(j < hms.length ? MR.MOVES[hms[j]].desc : "Put the HM Set away.") });
    if (k < 0 || k >= hms.length) return;
    const mv = MR.MOVES[hms[k]];
    tb.hide(); const tgt = await team(scene, { mode: "item", prompt: `Teach ${mv.name} to which mushroom?` }); tb.show();
    if (tgt < 0) return;
    const m = MR.G.party[tgt], nm = MR.monName(m);
    if (m.moves.some((s) => s.id === mv.id)) return tb.say(`${nm} already knows ${mv.name}.`);
    if (m.moves.length < 4) { m.moves.push({ id: mv.id, pp: mv.pp }); MR.Audio.sfx("levelup"); return tb.say(`${nm} learned ${mv.name}!`); }
    await tb.say(`${nm} already knows four moves. Forget one for ${mv.name}?`);
    tb.set("Which move should be forgotten?");
    const f = await MR.UI.menu(scene, { items: m.moves.map((s) => MR.MOVES[s.id].name).concat(["KEEP ALL"]), x: MR.W - 170, y: MR.H - 60 - 5 * 18 - 16, w: 166, depth: D + 9 });
    if (f < 0 || f >= m.moves.length) return tb.say(`${nm} did not learn ${mv.name}.`);
    const old = MR.MOVES[m.moves[f].id].name; m.moves[f] = { id: mv.id, pp: mv.pp };
    MR.Audio.sfx("levelup"); await tb.say(`1, 2, and... Poof! ${nm} forgot ${old}.`); return tb.say(`And... ${nm} learned ${mv.name}!`);
  }
  function useItemOn(id, m) {
    const it = MR.ITEMS[id], nm = MR.monName(m);
    if (it.kind === "revive") { if (m.hp > 0) return { ok: false, msg: "It won't have any effect." }; m.hp = Math.max(1, Math.floor(m.stats.hp * it.frac)); m.status = null; return { ok: true, msg: id === "mycelium_mat" ? `Threads of mycelium wove into ${nm}. It's back to full HP!` : `${nm} soaked up the water and revived!` }; }
    if (m.hp <= 0) return { ok: false, msg: `${nm} has wilted. Only a Rain Drop can help it.` };
    if (it.kind === "heal") { if (m.hp >= m.stats.hp) return { ok: false, msg: "It won't have any effect." }; const before = m.hp; m.hp = Math.min(m.stats.hp, m.hp + it.amount); return { ok: true, msg: `${nm}'s HP was restored by ${m.hp - before} points.` }; }
    if (it.kind === "level") return MR.growthMedium(m);   // Growth Medium (23_tower.js), a Battle Tower prize
    if (it.kind === "status") { if (!m.status || !it.cures.includes(m.status)) return { ok: false, msg: "It won't have any effect." }; m.status = null; return { ok: true, msg: `${nm} is cured!` }; }
    return { ok: false, msg: "You can't use that here." };
  }

  // ---------------- MUSHDEX ----------------
  // where a species turns up in the game world, for the Mushdex ("Found in: Memorial Park (night)")
  MR.foundIn = (id) => {
    const story = { tinder_polypore: "Ember Temple, Ötztal", black_mold: "Biodome Core, Moon" }, out = [];
    if (story[id]) return story[id];
    if (MR.STARTERS.includes(id)) return "Professor Almond's field bag";
    for (const m of Object.values(MR.MAPS)) {
      if (!m.enc) continue; let d = false, n = false;
      for (const z of Object.values(m.enc)) { if (z.day.some((e) => e.sp === id)) d = true; if ((z.night || []).some((e) => e.sp === id)) n = true; }
      if (d || n) out.push(m.name + (d && n ? "" : d ? " (day)" : " (night)"));
    }
    return out.length ? out.join(", ") : "Not found in the wild";
  };
  async function dex(scene) {
    let sel = 0, top = 0; const N = MR.SPECIES.length, ROWS = 12;
    const c = panel(scene, 0xc04a3a), g = scene.add.graphics(); c.add(g);
    const seen = Object.keys(MR.G.dex).length, caught = Object.values(MR.G.dex).filter((v) => v === 2).length;
    c.add(text(scene, 10, 6, "MUSHDEX", { color: COL.white, shadow: 0x602020 }));
    c.add(text(scene, 470, 6, `Seen ${seen}   Caught ${caught}   of ${N}`, { align: "right", color: COL.white, shadow: 0x602020 }));
    g.fillStyle(0xfbfbf6, 1).fillRoundedRect(8, 26, 200, 236, 8); g.fillStyle(0x2a2a30, 1).fillRoundedRect(216, 26, 256, 236, 8); g.fillStyle(0x9fd3a8, 1).fillRoundedRect(222, 32, 244, 176, 6);
    const rows = []; for (let r = 0; r < ROWS; r++) { const t = text(scene, 28, 32 + r * 19, ""); rows.push(t); c.add(t); }
    const cur = text(scene, 14, 0, "▶"), img = scene.add.image(344, 190, "__DEFAULT").setOrigin(0.5, 1).setScale(1.6), nm = text(scene, 228, 214, "", { color: COL.white, shadow: COL.darkShadow }), sci = text(scene, 228, 234, "", { font: "small", color: 0xc8e0c8 });
    const fnd = text(scene, 228, 248, "", { font: "small", color: 0xf0e0a0 });
    c.add([cur, img, nm, sci, fnd]);
    const mk = scene.make.graphics({ add: false }); mk.fillStyle(0xffffff, 1).fillRoundedRect(222, 32, 244, 176, 6); img.setMask(mk.createGeometryMask()); c.once("destroy", () => mk.destroy());
    const ball = []; for (let r = 0; r < ROWS; r++) { const b = scene.add.image(190, 40 + r * 19, MR.Tex.ensure(scene, "items/wicker")).setVisible(false); ball.push(b); c.add(b); }
    const draw = () => {
      if (sel < top) top = sel; if (sel >= top + ROWS) top = sel - ROWS + 1;
      for (let r = 0; r < ROWS; r++) { const i = top + r, s = MR.SPECIES[i]; if (!s) { rows[r].setText(""); ball[r].setVisible(false); continue; }
        const st = MR.G.dex[s.id] || 0; let nm = st ? s.name : "----------"; while (MR.UI.measure(nm) > 138) nm = nm.slice(0, -2) + "…"; rows[r].setText(`${String(s.dexNo).padStart(3, "0")} ${nm}`); ball[r].setVisible(st === 2); }
      cur.y = 32 + (sel - top) * 19;
      const s = MR.SPECIES[sel], st = MR.G.dex[s.id] || 0;
      if (st) { img.setTexture(MR.Tex.ensure(scene, `species/${s.id}_${st === 2 ? s.stages.length - 1 : 0}_front`)).setVisible(true).setTintFill(0xffffff).clearTint(); if (st === 1) img.setTint(0x303030); nm.setText(s.name); sci.setText(s.sci); }
      else { img.setVisible(false); nm.setText("???"); sci.setText(""); }
      if (st) { let f = "Found in: " + MR.foundIn(s.id); while (MR.UI.measure(f, "small") > 236) f = f.slice(0, -2) + "…"; fnd.setText(f); } else fnd.setText("");
    };
    draw(); await frame();
    while (true) {
      const n = nav();
      if (n.down) { sel = (sel + 1) % N; draw(); MR.Audio.sfx("move"); } if (n.up) { sel = (sel - 1 + N) % N; draw(); MR.Audio.sfx("move"); }
      if (n.right) { sel = Math.min(N - 1, sel + ROWS); draw(); } if (n.left) { sel = Math.max(0, sel - ROWS); draw(); }
      if (n.a && MR.G.dex[MR.SPECIES[sel].id]) { MR.Audio.sfx("select"); await dexEntry(scene, MR.SPECIES[sel]); }
      if (n.b) break;
      await frame();
    }
    c.destroy(); MR.Input.clear();
  }
  async function dexEntry(scene, s) {
    const caught = MR.G.dex[s.id] === 2; let stage = caught ? 0 : 0;
    while (true) {
      const c = panel(scene, 0xc04a3a), g = scene.add.graphics(); c.add(g);
      g.fillStyle(0xfbfbf6, 1).fillRoundedRect(8, 8, 464, 254, 8); g.fillStyle(0x9fd3a8, 1).fillRoundedRect(16, 16, 150, 136, 6);
      const st = s.stages[stage];
      const img = scene.add.image(91, 146, MR.Tex.ensure(scene, `species/${s.id}_${stage}_front`)).setOrigin(0.5, 1).setScale(1.3); if (!caught) img.setTint(0x303030); c.add(img);
      // keep wide sprites (logs, brackets, leaf litter) inside the green picture frame
      const mk = scene.make.graphics({ add: false }); mk.fillStyle(0xffffff, 1).fillRoundedRect(16, 16, 150, 136, 6); img.setMask(mk.createGeometryMask()); c.once("destroy", () => mk.destroy());
      c.add(text(scene, 176, 16, `No.${String(s.dexNo).padStart(3, "0")}  ${s.name}`)); c.add(text(scene, 176, 36, s.sci, { font: "small", color: 0x506050 }));
      st.types.forEach((t, k) => MR.UI.typeBadge(scene, 176 + k * 52, 50, t, c));
      c.add(text(scene, 176, 68, s.stages.length > 1 ? `Life stage ${stage + 1}/${s.stages.length}: ${st.name}` : st.name, { font: "small" }));
      if (s.stages.length > 1 && caught) c.add(text(scene, 91, 156, "← stage →", { font: "small", align: "center" }));
      let y = 84;
      const put = (label, val, col) => { const lines = MR.wrap(val, 210, (q) => MR.UI.measure(q, "small")); c.add(text(scene, 176, y, label, { font: "small", color: 0x2f7a3a })); lines.forEach((ln, k) => c.add(text(scene, 250, y + k * 11, ln, { font: "small", color: col || 0x303030 }))); y += Math.max(1, lines.length) * 11 + 4; };
      put("SEASON", s.season); put("EDIBILITY", MR.EDIBLE_LABEL[s.edible], s.edible === "deadly" || s.edible === "poison" ? 0xc02020 : null);
      const fi = MR.foundIn(s.id), fiLines = MR.wrap(fi, 210, (q) => MR.UI.measure(q, "small")).length;
      if (caught) { put("HABITAT", s.habitat); if (y + fiLines * 11 <= 170) put("FOUND IN", fi); let yy = 172; for (const ln of MR.wrap(s.dex, 440, (q) => MR.UI.measure(q))) { c.add(text(scene, 18, yy, ln)); yy += 17; } }
      else { put("FOUND IN", fi); c.add(text(scene, 18, 180, "Catch this mushroom to complete its field notes.")); }
      c.add(text(scene, 240, 248, "*" + MR.EDIBLE_WARNING, { font: "small", color: 0xa04040, align: "center" }));
      await frame(); let act = null;
      while (!act) { const n = nav(); if (n.b || n.a) act = "x"; else if (caught && n.left) act = -1; else if (caught && n.right) act = 1; await frame(); }
      c.destroy();
      if (act === "x") { MR.Input.clear(); return; }
      stage = (stage + act + s.stages.length) % s.stages.length; MR.Audio.sfx("move");
    }
  }

  // ---------------- CARD / OPTIONS ----------------
  // The Forager License: your own hero (look and skin tone), your stats, and a case of gym badges filled in as you
  // earn them. Left/right (or a tap) picks a badge to read about it; A or B closes. A newly earned badge shines.
  const BADGE_BASE = ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield", "badge_rhizo"];
  // the expansion's five badges join the case once you've crossed into it (MR.EXPANSION_BADGES, 20c_badges_expansion.js)
  const badgeOrder = () => { const X = MR.EXPANSION_BADGES || []; return MR.flag("eg_arrived") || X.some((b) => MR.G.badges.includes(b)) ? BADGE_BASE.concat(X) : BADGE_BASE; };
  MR.BADGE_INFO = {
    badge_native: ["Marisol", "Cypress Landing"], badge_helix: ["Dr. Vale", "Boston"], badge_ember: ["Chief Arak", "Ötztal"],
    badge_balance: ["Lan Ying", "Qingyuan"], badge_shield: ["Dr. Bondar", "Chornobyl"], badge_rhizo: ["Dr. Calder", "Blue Mountains"],
  };
  // An unearned badge is only its outline, pressed into the case (drawn on a canvas, so it works without WebGL tints).
  function emptySlot(scene, key) {
    const k = key + "_empty"; if (scene.textures.exists(k)) return k;
    const src = scene.textures.get(key).getSourceImage(), cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height;
    const x = cv.getContext("2d"); x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#4a3222"; x.fillRect(0, 0, cv.width, cv.height);
    scene.textures.addCanvas(k, cv); return k;
  }
  async function card(scene) {
    const G = MR.G, oy = Math.max(0, Math.floor((MR.H - 270) / 2)), BADGE_ORDER = badgeOrder(), bs = BADGE_ORDER.length > 6 ? 0.8 : 1;
    if (!G.tid) G.tid = MR.rint(10000, 99999);   // license number, made once per save
    const c = panel(scene, 0x5a8f6a), g = scene.add.graphics(); c.add(g);
    const X = 20, Y = oy + 10, W = 440, H = 250;
    // card body, with a darker green header strip
    g.fillStyle(0x000000, 0.25).fillRoundedRect(X + 3, Y + 4, W, H, 12);
    g.fillStyle(0xf4e8c8, 1).fillRoundedRect(X, Y, W, H, 12);
    g.fillStyle(0x3f7a4a, 1).fillRoundedRect(X, Y, W, 30, { tl: 12, tr: 12, bl: 0, br: 0 });
    g.fillStyle(0x2f6038, 1).fillRect(X, Y + 28, W, 3);
    for (let x = X + 8; x < X + W - 8; x += 6) g.fillStyle(0xffffff, 0.06).fillRect(x, Y + 4, 3, 22);
    g.lineStyle(3, 0x7a4e26, 1).strokeRoundedRect(X, Y, W, H, 12);
    c.add(text(scene, X + 16, Y + 7, "FORAGER LICENSE", { color: 0xffffff, shadow: 0x1e3a22 }));
    c.add(text(scene, X + W - 16, Y + 10, `ID No. ${String(G.tid).padStart(5, "0")}`, { font: "small", color: 0xe8f4d8, align: "right" }));
    // photo of your hero, in a frame
    const PX = X + 16, PY = Y + 40, PW = 92, PH = 132;
    g.fillStyle(0x7a4e26, 1).fillRect(PX - 3, PY - 3, PW + 6, PH + 6);
    g.fillStyle(0xbfe0cf, 1).fillRect(PX, PY, PW, PH);
    g.fillStyle(0xa8d2bd, 1).fillRect(PX, PY + PH * 0.62, PW, PH * 0.38);
    g.fillStyle(0xffffff, 0.18).fillRect(PX, PY, PW, 10);
    const pk = MR.Tex.ensure(scene, "trainers/" + MR.playerSprite()), img = scene.add.image(PX + PW / 2, PY + PH - 4, pk).setOrigin(0.5, 1);
    const sc = Math.min(1, (PH - 10) / img.height, (PW - 6) / img.width); img.setScale(MR.ASSETS && MR.ASSETS[pk] ? sc : sc * 1.1); c.add(img);
    // stats, on ruled lines
    const t = Math.floor(G.playTime / 60), caught = Object.values(G.dex).filter((v) => v === 2).length;
    const rows = [["NAME", G.name], ["MONEY", "$" + String(G.money).replace(/\B(?=(\d{3})+(?!\d))/g, ",")], ["MUSHDEX", `${caught} caught`], ["TYPE STAMPS", `${(G.stamps || []).length}/${Object.keys(MR.TYPES).length}`],
      ["TIME", `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`], ["BADGES", `${G.badges.filter((b) => BADGE_ORDER.includes(b)).length}/${BADGE_ORDER.length}`]];
    const FX = X + 126, FR = X + W - 18;
    rows.forEach(([a, b], k) => { const y = Y + 40 + k * 22;
      c.add(text(scene, FX, y, a, { color: 0x7a4e26 })); c.add(text(scene, FR, y, b, { align: "right" }));
      for (let x = FX; x < FR; x += 4) g.fillStyle(0xc9b48a, 1).fillRect(x, y + 17, 2, 1); });
    // the badge case
    const BX = X + 14, BY = Y + 178, BW = W - 28, BH = 66, SW = BW / BADGE_ORDER.length, SY = BY + 23;
    g.fillStyle(0x5a3a22, 1).fillRoundedRect(BX, BY, BW, BH, 8); g.fillStyle(0x3a2416, 1).fillRoundedRect(BX + 3, BY + 3, BW - 6, BH - 6, 6);
    const ring = scene.add.graphics(); c.add(ring);
    const slots = BADGE_ORDER.map((b, i) => {
      const cx = BX + SW * i + SW / 2, have = G.badges.includes(b);
      g.fillStyle(0x7a5236, 1).fillCircle(cx, SY, 19 * bs); g.fillStyle(0x24160e, 1).fillCircle(cx, SY, 17 * bs); g.fillStyle(0x2e1e14, 1).fillCircle(cx, SY + 2, 15 * bs);
      const key = "ui/badges/" + b; let im = null;
      if (scene.textures.exists(key)) { im = scene.add.image(cx, SY, have ? key : emptySlot(scene, key)).setScale(bs); c.add(im); }
      else if (have) { g.fillStyle(0xf2d264, 1).fillCircle(cx, SY, 12 * bs); }   // art missing: a plain gold disc
      return { b, cx, have, im };
    });
    const cap = text(scene, X + W / 2, BY + 45, "", { color: 0xf4e8c8, shadow: 0x1a100a, align: "center" }); c.add(cap);
    const earned = slots.filter((s) => s.have), seen = G.cardSeen | 0, fresh = earned.length > seen ? earned[earned.length - 1] : null;
    let sel = fresh ? slots.indexOf(fresh) : earned.length ? slots.indexOf(earned[earned.length - 1]) : 0, done = false;
    const show = () => {
      const s = slots[sel]; ring.clear(); ring.lineStyle(2, 0xffe27a, 1).strokeCircle(s.cx, SY, 21 * bs);
      if (s.have) { const [who, where] = MR.BADGE_INFO[s.b] || ["", ""]; cap.setText(`${MR.BADGES[s.b] || s.b} Badge: ${who}, ${where}`); }
      else cap.setText("Not earned yet. Beat this gym's leader to fill the slot.");
    };
    show();
    if (fresh && fresh.im) {   // a new badge pops in and shines the first time you look
      fresh.im.setScale(0.2); scene.tweens.add({ targets: fresh.im, scale: bs, duration: 360, ease: "Back.Out" });
      const shine = scene.add.graphics(); c.add(shine); let k = 0;
      const ev = scene.time.addEvent({ delay: 70, repeat: 14, callback: () => { shine.clear(); if (k++ >= 14) return;
        const a = (k / 14) * Math.PI * 2; shine.fillStyle(0xffffff, 0.9);
        for (let r = 0; r < 4; r++) { const ang = a + r * Math.PI / 2; shine.fillRect(fresh.cx + Math.cos(ang) * 20 * bs - 1, SY + Math.sin(ang) * 20 * bs - 1, 3, 3); } } });
      c.once("destroy", () => ev.remove());
      MR.Audio.sfx("evolve");
    }
    G.cardSeen = earned.length;
    // tap a slot to read it; tap anywhere else to close
    const zone = scene.add.zone(0, 0, MR.W, MR.H).setOrigin(0).setInteractive(); c.addAt(zone, 1);
    zone.on("pointerdown", (p) => { const i = slots.findIndex((s) => Math.abs(p.x - s.cx) < SW / 2 && Math.abs(p.y - SY) < 24);
      if (i >= 0) { if (i !== sel) { sel = i; MR.Audio.sfx("move"); show(); } } else done = true; });
    await frame(); MR.UI.tapped = false;
    while (!done) {
      const n = nav();
      if (n.a || n.b) done = true;
      else if (n.left || n.right) { sel = (sel + (n.left ? -1 : 1) + slots.length) % slots.length; MR.Audio.sfx("move"); show(); }
      MR.UI.tapped = false; await frame();
    }
    c.destroy(); MR.Input.clear();
  }
  async function options(scene) {
    const SPEEDS = ["SLOW", "MID", "FAST", "INSTANT"], VOL = ["OFF", "LOW", "MID", "HIGH"]; let sel = 0; const o = MR.G.opts;
    // a small box under the menu saying which music is playing (and, if the main player failed, why)
    const st = scene.add.container(0, 0).setDepth(D + 2).setScrollFactor(0); st.add(windowG(scene, 110, 168, 260, 58));
    const lines = [0, 1, 2].map((k) => { const t = text(scene, 120, 176 + k * 14, "", { font: "small" }); st.add(t); return t; });
    const showStatus = () => { const w = MR.wrap(MR.Audio.statusText(), 240, (q) => MR.UI.measure(q, "small"));
      lines.forEach((t, k) => t.setText(k === 2 && w.length > 3 ? w[2] + "..." : w[k] || "")); };
    showStatus(); const tick = scene.time.addEvent({ delay: 400, loop: true, callback: showStatus });
    const done = () => { tick.remove(); st.destroy(); };
    while (true) {
      const items = [{ label: "TEXT SPEED", right: SPEEDS[o.textSpeed] }, { label: "SOUND", right: o.sound ? "ON" : "OFF" },
        { label: "MUSIC", right: VOL[o.music] }, { label: "EFFECTS", right: VOL[o.sfx] }, { label: "BATTLE FX", right: o.fastAnim ? "FAST" : "FULL" }, { label: "BACK" }];
      const i = await MR.UI.menu(scene, { items, x: 110, y: 40, w: 260, start: sel, depth: D + 2 });
      if (i < 0 || i === 5) { done(); return; } sel = i;
      if (i === 0) o.textSpeed = (o.textSpeed + 1) % 4;
      if (i === 1) { o.sound = !o.sound; MR.Audio.setOn(o.sound); }
      if (i === 2) { o.music = (o.music + 1) % 4; MR.Audio.setVolumes(o.music, o.sfx); }
      if (i === 3) { o.sfx = (o.sfx + 1) % 4; MR.Audio.setVolumes(o.music, o.sfx); MR.Audio.sfx("select"); }
      if (i === 4) o.fastAnim = !o.fastAnim;
    }
  }

  // ---------------- STORAGE (the Specimen Cabinet: boxes of 30, your team down the left) ----------------
  // Cursor areas: "team" (6 slots), "box" (6 x 5 grid) and "head" (the box name; left/right changes box).
  // A on a mushroom: MOVE / SUMMARY / WITHDRAW or DEPOSIT. MOVE picks it up; A on any slot puts it down (swapping with
  // whatever is there), across boxes and between the team and the cabinet. SELECT picks up or puts down straight away.
  const BOX_COL = [0x8fbf7a, 0xd9a35f, 0x7fa9d6, 0xc98bb8, 0xb7a27a, 0x6fb8a8, 0xd77f6a, 0x9c95d0, 0xa8b85c, 0xcf9f3f, 0x7f9a8a, 0xb88a6a];
  async function box(scene) {
    MR.pcMigrate(MR.G);
    const G = MR.G, COLS = 6, ROWS = 5, CW = 40, CH = 38;
    const oy = Math.max(0, Math.floor((MR.H - 270) / 2)), TX = 6, TY = oy + 26, GX = 124, GY = oy + 28, IX = 372;
    const c = panel(scene, 0x6f9a86), bg = scene.add.graphics(), cg = scene.add.graphics(); c.add(bg);
    const msg = new MR.UI.TextBox(scene, { y: oy + 236, h: 30, depth: D + 5, noFace: true });
    // always read the live team and boxes from the save, never a copy taken when the screen opened
    const P = () => MR.G.party, BX = () => MR.G.boxes;
    let cur = G.boxAt | 0, area = "box", idx = 0, held = null, tapped = null, layer = null, result = null;
    const able = (list) => list.some((m) => m.hp > 0);
    const at = (a, i, b = cur) => (a === "team" ? P()[i] : a === "box" ? BX()[b][i] : null);
    const hint = () => msg.set(held ? `Moving ${MR.monName(held.m)}. Put it where?` : "A: choose   SELECT: move   B: close");
    // ---- static frame: team panel, box panel, info panel
    const head = text(scene, GX + COLS * CW / 2, oy + 7, "", { align: "center", color: COL.white, shadow: COL.darkShadow });
    c.add(text(scene, TX + 54, oy + 7, "TEAM", { align: "center", color: COL.white, shadow: COL.darkShadow }));
    const name = text(scene, IX + 6, oy + 70, ""), name2 = text(scene, IX + 6, oy + 86, ""), lv = text(scene, IX + 6, oy + 104, "", { font: "small" }), hp = text(scene, IX + 6, oy + 116, "", { font: "small" });
    c.add([cg, head, name, name2, lv, hp]);
    const infoImg = scene.add.image(IX + 51, oy + 50, "__DEFAULT").setVisible(false); c.add(infoImg);
    const closeT = text(scene, IX + 51, oy + 212, "CLOSE", { align: "center" }); c.add(closeT);
    // tap zones
    const zone = (x, y, w, h, fn) => { const z = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive(); z.on("pointerdown", fn); c.add(z); };
    for (let i = 0; i < 6; i++) zone(TX, TY + i * 34, 108, 32, () => (tapped = ["team", i]));
    for (let i = 0; i < 30; i++) zone(GX + (i % COLS) * CW, GY + Math.floor(i / COLS) * CH, CW, CH, () => (tapped = ["box", i]));
    zone(GX, oy + 2, 40, 22, () => (tapped = ["prev"])); zone(GX + COLS * CW - 60, oy + 2, 60, 22, () => (tapped = ["next"]));
    zone(GX + 40, oy + 2, COLS * CW - 100, 22, () => (tapped = ["head"]));
    zone(IX, oy + 204, 102, 26, () => (tapped = ["close"]));
    const slotXY = (a, i) => (a === "team" ? [TX + 2, TY + i * 34] : a === "box" ? [GX + (i % COLS) * CW, GY + Math.floor(i / COLS) * CH] : [GX + COLS * CW / 2 - 40, oy + 2]);
    // ---- everything that changes when mushrooms move or the box changes
    function drawAll() {
      if (layer) layer.destroy(); layer = scene.add.container(0, 0); c.addAt(layer, c.getIndex(bg) + 1);
      const col = BOX_COL[cur % BOX_COL.length];
      bg.clear();
      bg.fillStyle(0x2f5f50, 1).fillRoundedRect(TX - 2, oy + 2, 112, 230, 8).fillRoundedRect(GX - 4, oy + 2, COLS * CW + 8, 230, 8);
      bg.fillStyle(col, 1).fillRoundedRect(GX, GY, COLS * CW, ROWS * CH, 6);
      const ay = oy + 13; bg.fillStyle(0xffffff, 1).fillTriangle(GX + 8, ay, GX + 18, ay - 7, GX + 18, ay + 7).fillTriangle(GX + COLS * CW - 8, ay, GX + COLS * CW - 18, ay - 7, GX + COLS * CW - 18, ay + 7);
      for (let y = 0; y < ROWS * CH; y += 8) bg.fillStyle(0xffffff, 0.07).fillRect(GX, GY + y, COLS * CW, 3);
      bg.fillStyle(0xfbfbf6, 1).fillRoundedRect(IX, oy + 2, 102, 230, 8); bg.lineStyle(2, 0x2f5f50, 1).strokeRoundedRect(IX, oy + 2, 102, 230, 8);
      bg.fillStyle(0xe6efe9, 1).fillRoundedRect(IX + 21, oy + 22, 60, 50, 6);
      bg.fillStyle(0xdcd4b8, 1).fillRoundedRect(IX + 18, oy + 205, 66, 22, 6);
      for (let i = 0; i < 30; i++) { const [x, y] = slotXY("box", i); bg.fillStyle(0x000000, 0.12).fillRoundedRect(x + 3, y + 3, CW - 6, CH - 6, 6); }
      for (let i = 0; i < 6; i++) { const [x, y] = slotXY("team", i), m = P()[i]; bg.fillStyle(m ? (m.hp > 0 ? 0xe8f4f8 : 0xc88a8a) : 0x4f7f98, m ? 1 : 0.5).fillRoundedRect(x, y, 104, 32, 6);
        if (m) { MR.UI.hpBar(bg, x + 38, y + 22, 56, m.hp / m.stats.hp); } }
      const isHeld = (a, i) => held && held.a === a && held.i === i && (a === "team" || held.b === cur);
      for (let i = 0; i < 6; i++) { const m = P()[i]; if (!m) continue; const [x, y] = slotXY("team", i);
        layer.add(scene.add.image(x + 17, y + 16, MR.Tex.species(scene, m, "icon")).setAlpha(isHeld("team", i) ? 0.3 : 1));
        layer.add(text(scene, x + 38, y + 5, "Lv" + m.lvl, { font: "small", color: 0x303030 })); }
      BX()[cur].forEach((m, i) => { if (!m) return; const [x, y] = slotXY("box", i);
        layer.add(scene.add.image(x + CW / 2, y + CH / 2, MR.Tex.species(scene, m, "icon")).setAlpha(isHeld("box", i) ? 0.3 : 1)); });
      head.setText(MR.boxName(cur));
      const n = BX()[cur].filter(Boolean).length; layer.add(text(scene, GX + COLS * CW / 2, oy + 219, `${n}/30 in this box   ${MR.pcCount()} stored`, { font: "small", align: "center", color: COL.white, shadow: null }));
      drawCur();
    }
    let heldImg = null;
    function drawCur() {
      cg.clear(); const [x, y] = slotXY(area, idx);
      const w = area === "team" ? 104 : area === "box" ? CW : 80, h = area === "team" ? 32 : area === "box" ? CH : 20;
      cg.lineStyle(3, held ? 0xe04040 : 0xf08a20, 1).strokeRoundedRect(x + (area === "box" ? 1 : 0), y + (area === "box" ? 1 : 0), w - (area === "box" ? 2 : 0), h - (area === "box" ? 2 : 0), 7);
      if (heldImg) { heldImg.destroy(); heldImg = null; }
      if (held) { heldImg = scene.add.image(x + (area === "team" ? 17 : area === "box" ? CW / 2 : 40), y + (area === "head" ? 30 : 4), MR.Tex.species(scene, held.m, "icon")).setDepth(D + 4).setScrollFactor(0);
        c.add(heldImg); cg.fillStyle(0xe04040, 1).fillTriangle(heldImg.x - 5, heldImg.y + 20, heldImg.x + 5, heldImg.y + 20, heldImg.x, heldImg.y + 27); }
      const m = held ? held.m : at(area, idx);
      if (m) { const nm = MR.wrap(MR.monName(m), 92, (q) => MR.UI.measure(q)); name.setText(nm[0] || ""); name2.setText(nm[1] || ""); lv.setText("Lv" + m.lvl + (m.status ? "  " + MR.STATUS[m.status].name : "")); hp.setText(`HP ${m.hp}/${m.stats.hp}`);
        infoImg.setTexture(MR.Tex.species(scene, m, "front")).setVisible(true); infoImg.setScale(Math.min(56 / infoImg.width, 46 / infoImg.height));
        if (typesC) typesC.destroy(); typesC = scene.add.container(0, 0); c.add(typesC); MR.monTypes(m).forEach((t, k) => MR.UI.typeBadge(scene, IX + 28, oy + 134 + k * 17, t, typesC)); }
      else { name.setText(area === "head" ? "← → to change" : ""); name2.setText(area === "head" ? "box" : ""); lv.setText(""); hp.setText(""); infoImg.setVisible(false); if (typesC) { typesC.destroy(); typesC = null; } }
    }
    let typesC = null;
    const switchBox = (d) => { cur = (cur + d + BX().length) % BX().length; G.boxAt = cur; MR.Audio.sfx("move"); drawAll(); };
    async function refuse(t) { MR.Audio.sfx("bump"); await msg.say(t); hint(); }
    // put the held mushroom down at (area, idx)
    async function drop() {
      if (area === "head") { MR.Audio.sfx("bump"); return; }
      const err = MR.pcMove(G, { a: held.a, i: held.i, b: held.b }, { a: area, i: idx, b: cur });
      if (err) { await refuse(err); return; }
      if (area === "team" && idx >= P().length) idx = P().length - 1;
      held = null; MR.Audio.sfx("select"); hint(); drawAll();
    }
    const pickUp = () => { held = { a: area, i: idx, b: cur, m: at(area, idx) }; MR.Audio.sfx("select"); hint(); drawAll(); };
    async function choose() {
      const m = at(area, idx); if (!m) return;
      const third = area === "team" ? "DEPOSIT" : "WITHDRAW", opts = ["MOVE", "SUMMARY", third, "CANCEL"];
      const [x, y] = slotXY(area, idx), mx = Math.min(MR.W - 112, x + (area === "team" ? 106 : CW)), my = Math.min(oy + 232 - 88, y);
      const ch = opts[await MR.UI.menu(scene, { items: opts, x: mx, y: my, w: 108, depth: D + 10 })];
      if (ch === "MOVE") pickUp();
      else if (ch === "SUMMARY") {
        const list = area === "team" ? P() : BX()[cur].filter(Boolean), k = list.indexOf(m);
        msg.hide(); await summary(scene, k, list); msg.show(); hint();
      } else if (ch === "WITHDRAW") {
        const err = P().length >= 6 ? "Your team is full!" : MR.pcMove(MR.G, { a: "box", i: idx, b: cur }, { a: "team", i: P().length });
        if (err) { await refuse(err); return; }
        MR.Audio.sfx("select"); drawAll(); await msg.say(`Withdrew ${MR.monName(m)}.`); hint();
      } else if (ch === "DEPOSIT") {
        if (P().length <= 1) { await refuse("You can't deposit your last mushroom!"); return; }
        if (!able(P().filter((q) => q !== m))) { await refuse("You need at least one mushroom that can battle!"); return; }
        let b = cur, s = BX()[cur].indexOf(null);
        for (let k = 1; s < 0 && k < BX().length; k++) { b = (cur + k) % BX().length; s = BX()[b].indexOf(null); }
        if (s < 0) { await refuse("Every box is full!"); return; }
        const err = MR.pcMove(MR.G, { a: "team", i: idx }, { a: "box", i: s, b });
        if (err) { await refuse(err); return; }
        if (idx >= P().length) idx = P().length - 1; MR.Audio.sfx("select"); drawAll();
        await msg.say(`Stored ${MR.monName(m)} in ${MR.boxName(b)}.`); hint();
      }
      drawCur();
    }
    hint(); drawAll(); await frame();
    while (result === null) {
      const n = nav(); let moved = false;
      if (area === "box") {
        const col = idx % COLS, row = Math.floor(idx / COLS);
        if (n.left) { if (col === 0) { area = "team"; idx = Math.min(row, 5); } else idx--; moved = true; }
        else if (n.right) { idx = col === COLS - 1 ? row * COLS : idx + 1; moved = true; }
        else if (n.up) { if (row === 0) { area = "head"; idx = col; } else idx -= COLS; moved = true; }
        else if (n.down) { if (row === ROWS - 1) { area = "head"; idx = col; } else idx += COLS; moved = true; }
      } else if (area === "team") {
        const last = held ? Math.min(5, P().length - (held.a === "team" ? 1 : 0)) : Math.max(0, P().length - 1);
        if (n.up) { idx = idx <= 0 ? last : idx - 1; moved = true; } else if (n.down) { idx = idx >= last ? 0 : idx + 1; moved = true; }
        else if (n.right) { area = "box"; idx = Math.min(idx, ROWS - 1) * COLS; moved = true; }
        else if (n.left) { area = "box"; idx = Math.min(idx, ROWS - 1) * COLS + COLS - 1; moved = true; }
      } else {   // head
        if (n.left) switchBox(-1); else if (n.right) switchBox(1);
        else if (n.down) { area = "box"; idx = Math.min(idx, COLS - 1); moved = true; } else if (n.up) { area = "box"; idx = (ROWS - 1) * COLS + Math.min(idx, COLS - 1); moved = true; }
      }
      if (moved) { MR.Audio.sfx("move"); drawCur(); }
      let act = n.a, quick = MR.Input.pressed.select;
      if (tapped) { const [k, i] = tapped; tapped = null;
        if (k === "prev") switchBox(-1); else if (k === "next") switchBox(1); else if (k === "close") n.b = true; else if (k === "head") { area = "head"; drawCur(); }
        else { area = k; idx = k === "team" ? Math.min(i, held ? 5 : Math.max(0, P().length - 1)) : i; drawCur(); act = true; } }
      if (area === "head" && (act || quick) && !held) { act = quick = false; }
      if (quick) { if (held) await drop(); else if (at(area, idx)) pickUp(); }
      else if (act) { if (held) await drop(); else await choose(); }
      else if (n.b) { if (held) { held = null; MR.Audio.sfx("cancel"); hint(); drawAll(); } else { result = true; MR.Audio.sfx("cancel"); } }
      await frame();
    }
    if (typesC) typesC.destroy(); if (heldImg) heldImg.destroy(); c.destroy(); msg.destroy(); MR.Input.clear(); MR.autosave();
  }

  // ---------------- SHOP ----------------
  async function shop(scene, stock, greet) {
    stock = stock.filter((k) => !MR.isUnlimited(k));   // no point buying what Mom keeps stocked
    const tb = new MR.UI.TextBox(scene, { depth: D + 1 });
    await tb.say(greet || "Welcome to Outfitters! How can I help?", { keep: true });
    while (true) {
      const money = scene.add.container(0, 0).setDepth(D + 2); money.add(windowG(scene, 4, 4, 120, 30)); const mt = text(scene, 116, 11, "$" + MR.G.money, { align: "right" }); money.add(mt);
      const a = await MR.UI.menu(scene, { items: ["BUY", "SELL", "QUIT"], x: 4, y: 40, w: 90, depth: D + 2 });
      if (a === 0) {
        while (true) {
          tb.set("What would you like?"); mt.setText("$" + MR.G.money);
          const items = stock.map((k) => ({ label: MR.ITEMS[k].name, right: "$" + MR.ITEMS[k].price })).concat(["CANCEL"]);
          const i = await MR.UI.menu(scene, { items, x: MR.W - 250, y: 4, w: 246, h: Math.min(206, items.length * 18 + 16), depth: D + 3, onMove: (j) => tb.set(j < stock.length ? MR.ITEMS[stock[j]].desc : "Done shopping?") });
          if (i < 0 || i === stock.length) break;
          const it = MR.ITEMS[stock[i]], max = Math.min(99, Math.floor(MR.G.money / it.price));
          if (max < 1) { await tb.say("You don't have enough money."); continue; }
          tb.set(`${it.name}? How many?`); const n = await MR.UI.number(scene, { max, price: it.price });
          if (n > 0) { tb.set(`${n} ${it.name}, that's $${n * it.price}. OK?`); if (await MR.UI.yesNo(scene, { depth: D + 5 })) { MR.G.money -= n * it.price; MR.addItem(stock[i], n); MR.Audio.sfx("save"); mt.setText("$" + MR.G.money);
            if (it.kind === "catch" && n >= 10) { MR.addItem("wax_bag", 1); await tb.say("Here you go! And have a Wax Bag on the house."); } else await tb.say("Here you go! Thank you!"); } }
        }
      } else if (a === 1) {
        const ids = Object.keys(MR.G.bag).filter((k) => MR.ITEMS[k].price > 0 && !MR.isUnlimited(k));
        if (!ids.length) { await tb.say("You don't have anything to sell."); money.destroy(); continue; }
        tb.set("What would you like to sell?");
        const i = await MR.UI.menu(scene, { items: ids.map((k) => ({ label: MR.ITEMS[k].name, right: "×" + MR.G.bag[k] })), x: MR.W - 250, y: 4, w: 246, h: Math.min(206, ids.length * 18 + 16), depth: D + 3 });
        if (i >= 0) { const it = MR.ITEMS[ids[i]], pr = Math.floor(it.price / 2); tb.set(`How many? I'll pay $${pr} each.`); const n = await MR.UI.number(scene, { max: MR.G.bag[ids[i]], price: pr }); if (n > 0) { MR.addItem(ids[i], -n); MR.G.money += n * pr; MR.Audio.sfx("save"); await tb.say(`Sold for $${n * pr}.`); } }
      } else { money.destroy(); break; }
      money.destroy();
    }
    await tb.say("Please come again!"); tb.destroy();
  }

  // ---------------- NAME ENTRY ----------------
  async function nameEntry(scene, o = {}) {
    const ROWS = ["ABCDEFGHIJ", "KLMNOPQRST", "UVWXYZ .-'", "abcdefghij", "klmnopqrst", "uvwxyz!?&,"], MAX = o.max || 8;
    let name = o.start || "", r = 0, col = 0;
    const c = panel(scene, 0x6fa8c8), g = scene.add.graphics(); c.add(g);
    c.add(text(scene, 240, 12, o.title || "Your name?", { align: "center", color: COL.white, shadow: COL.darkShadow }));
    g.fillStyle(0xfbfbf6, 1).fillRoundedRect(140, 34, 200, 30, 6); g.fillStyle(0xfbfbf6, 1).fillRoundedRect(40, 72, 400, 180, 8);
    const nt = text(scene, 150, 41, ""), cells = [];
    c.add(nt);
    ROWS.forEach((row, y) => [...row].forEach((ch, x) => { const t = text(scene, 70 + x * 34, 82 + y * 24, ch === " " ? "␣".replace("␣", "_") : ch); cells.push(t); c.add(t); const z = scene.add.zone(60 + x * 34, 78 + y * 24, 30, 22).setOrigin(0).setInteractive(); z.on("pointerdown", () => { r = y; col = x; tap = true; }); c.add(z); }));
    const extra = [text(scene, 80, 230, "DEL"), text(scene, 360, 230, "OK")]; c.add(extra);
    extra.forEach((t, k) => { const z = scene.add.zone(t.x - 6, 226, 50, 22).setOrigin(0).setInteractive(); z.on("pointerdown", () => { r = 6; col = k * 9; tap = true; }); c.add(z); });
    const cur = scene.add.graphics(); c.add(cur); let tap = false;
    const typed = (e) => { if (/^[a-zA-Z .\-'!?&,]$/.test(e.key) && name.length < MAX) { name += e.key; draw(); } else if (e.key === "Backspace") { name = name.slice(0, -1); draw(); } else if (e.key === "Enter" && name.trim()) { finish = true; } };
    let finish = false; window.addEventListener("keydown", typed);
    const draw = () => { nt.setText(name + (name.length < MAX ? "_" : "")); cur.clear().lineStyle(2, 0xf08a20, 1);
      if (r < 6) cur.strokeRoundedRect(62 + col * 34, 78 + r * 24, 28, 22, 4); else cur.strokeRoundedRect(col < 5 ? 72 : 352, 226, 44, 22, 4); };
    draw(); await frame();
    while (!finish) {
      // keyboard letters are typed directly; arrows/A only when using a gamepad or touch
      const n = { up: MR.Input.repeat("up"), down: MR.Input.repeat("down"), left: MR.Input.repeat("left"), right: MR.Input.repeat("right") };
      if (n.up) r = (r + 6) % 7; if (n.down) r = (r + 1) % 7; if (n.left) col = (col + 9) % 10; if (n.right) col = (col + 1) % 10;
      if (n.up || n.down || n.left || n.right) { draw(); MR.Audio.sfx("move"); }
      if (tap || (MR.Input.pressed.a && navigatorPadOrTouch())) {
        tap = false; MR.Audio.sfx("select");
        if (r < 6) { if (name.length < MAX) name += ROWS[r][col]; } else if (col < 5) name = name.slice(0, -1); else if (name.trim()) finish = true;
        draw();
      }
      if (MR.Input.pressed.start && name.trim()) finish = true;
      await frame();
    }
    window.removeEventListener("keydown", typed); c.destroy(); MR.Input.clear();
    return name.trim().slice(0, MAX);
  }
  // On a keyboard, letter keys type directly, so Z/Space shouldn't also press a grid letter.
  const navigatorPadOrTouch = () => { const pads = (navigator.getGamepads && [...navigator.getGamepads()].some((p) => p && p.buttons.some((b) => b.pressed))) || false; return pads || MR.Input._touchA; };

  return { team, summary, bag, useItemOn, dex, dexEntry, card, options, box, shop, nameEntry };
})();
