// node test/globe.js : the globe fast-travel map in the real game (headless Chrome). From Johnston's node tree, with every
// town open, it travels to EVERY open town and the Moon through the globe and checks where you land:
//  - student build (wide, keyboard): picks each town with the arrow keys, then A
//  - app build upright and sideways (touch): taps each town's row in the town list (Cypress Landing: its pin), then TRAVEL
// Also: a drag spins the globe, B and CANCEL close it, a locked "???" town won't travel. Needs: python3 tools/build.py
// Screenshots in /tmp/globe.
const { chromium } = require("playwright"); const fs = require("fs");
const OUT = "/tmp/globe"; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL: " + msg); } else console.log("  ok  " + msg); };
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  for (const [name, flavor, vp, touch] of [["wide", "student", { width: 960, height: 540 }, false], ["upright", "app", { width: 390, height: 844 }, true], ["sideways", "app", { width: 844, height: 390 }, true]]) {
    console.log(`-- ${name} (${flavor} ${vp.width}x${vp.height})`);
    const pg = await b.newPage(touch ? { viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: vp });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto("file://" + process.cwd() + `/dist/${flavor}/index.html${touch ? "?touch" : ""}`); await pg.waitForTimeout(2000);
    await pg.evaluate(() => { localStorage.clear(); MR.G = MR.newGame("Tom");
      ["got_starter", "got_dex", "node_intro", "met_lan_ying", "seen_moon", "moon_done", "ch_open", "boot_brush", "seen_qingyuan", "seen_swamp", "seen_boston", "seen_alpine", "seen_chernobyl", "seen_oregon", "seen_isle_toxic", "globe_moon",
        "stow_boston", "stow_alpine", "stow_moon", "ef_caught", "eg_arrived", "seen_egypt", "seen_alba", "seen_paris", "seen_tokyo", "seen_transylvania"].forEach((f) => MR.setFlag(f));
      MR.G.badges = ["badge_native", "badge_helix", "badge_ember", "badge_balance", "badge_shield", "badge_rhizo", "badge_scarab", "badge_truffle", "badge_quarry", "badge_koji"];
      MR.G.nodes = ["johnston", "qingyuan", "swamp", "boston", "alpine", "chernobyl", "oregon", "isle_toxic", "egypt", "alba", "paris", "tokyo", "transylvania"];
      MR.G.party.push(MR.makeMon("turkey_tail", 60)); MR.G.map = "johnston"; MR.G.x = 17; MR.G.y = 5; MR.G.face = "down"; MR.save(); });
    await pg.reload(); await pg.waitForTimeout(2200);
    const idle = () => pg.evaluate(() => MR.game.scene.isActive("World") && MR.world && !MR.world.busy && !MR.Globe.state);
    for (let i = 0; i < 60 && !(await idle()); i++) { await pg.keyboard.press(i ? "KeyZ" : "Enter"); await pg.waitForTimeout(250); }
    await pg.evaluate(() => { MR.DEBUG_NOENC = true; });
    const until = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await pg.waitForTimeout(100); } return false; };
    const openGlobe = async () => {
      await pg.evaluate(() => { const w = MR.world; w.loadMap("johnston", 17, 5, "down"); MR.G.map = "johnston"; MR.ui.fadeRect.setAlpha(0);
        w.busy = true; MR.Scripts.node(w, { arg: "johnston" }).catch((e) => console.error(e)).finally(() => { w.busy = false; }); });
      await until(() => pg.evaluate(() => !!MR.Globe.state)); await pg.waitForTimeout(700);
    };
    const toPage = async ([x, y]) => pg.evaluate(([x, y]) => { const r = MR.game.canvas.getBoundingClientRect(); return [r.left + x * r.width / MR.W, r.top + y * r.height / MR.H]; }, [x, y]);
    const tapAt = async (gx, gy) => { const [x, y] = await toPage([gx, gy]); await pg.touchscreen.tap(x, y); await pg.waitForTimeout(250); };
    const keysTo = async (target) => {   // shortest arrow-key path from the current pick to the target, using the globe's own rules
      const path = await pg.evaluate((target) => { const S = MR.Globe.state, q = [[S.sel, S.prev, []]], seen = new Set();
        while (q.length) { const [i, prev, p] = q.shift(); if (S.stops[i].id === target) return p;
          for (const d of ["up", "down", "left", "right"]) { const r = MR.Globe.keyStep(S.stops, i, d, prev); if (r.i < 0) continue; const np = r.prev !== undefined ? r.prev : prev, k = r.i + ":" + np;
            if (!seen.has(k)) { seen.add(k); q.push([r.i, np, p.concat(d)]); } } } return null; }, target);
      for (const d of path || []) { await pg.keyboard.press({ up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[d]); await pg.waitForTimeout(140); }
      return path;
    };
    const targets = await pg.evaluate(() => MR.globeStops("johnston").filter((s) => s.open).map((s) => ({ id: s.id, x: s.x, y: s.y })));
    ok(targets.length === 13, `${targets.length} places to travel to from Johnston (12 towns and the Moon)`);
    let first = true;
    for (const t of targets) {
      await openGlobe();
      if (first) { await pg.screenshot({ path: `${OUT}/${name}_open.png` }); first = false; }
      if (!touch) { const p = await keysTo(t.id); ok(!!p, `${t.id}: reachable with the arrow keys (${(p || []).join(" ")})`); await pg.waitForTimeout(700); await pg.keyboard.press("KeyZ"); }
      else {
        // tap its row in the town list (and, for Cypress Landing, its pin on the globe instead)
        if (t.id === "swamp") {
          const hit = await pg.evaluate((id) => { const S = MR.Globe.state, i = S.stops.findIndex((s) => s.id === id); return S.hits.find((h) => h.i === i) || null; }, t.id);
          ok(!!hit, "swamp: its pin is on screen to tap"); if (hit) await tapAt(hit.x, hit.y);
        } else {
          const row = await pg.evaluate((id) => { const S = MR.Globe.state, i = S.stops.findIndex((s) => s.id === id); return S.rows.find((r) => r.i === i) || null; }, t.id);
          ok(!!row, `${t.id}: has a row in the town list`); if (row) await tapAt(row.x + row.w / 2, row.y + row.h / 2);
        }
        await pg.waitForTimeout(900);
        const picked = await pg.evaluate(() => MR.Globe.state && MR.Globe.state.stops[MR.Globe.state.sel].id); ok(picked === t.id, `${t.id}: tapping picks it (picked ${picked})`);
        if (t.id === "alpine") await pg.screenshot({ path: `${OUT}/${name}_picked_alpine.png` });
        if (t.id === "moon") await pg.screenshot({ path: `${OUT}/${name}_picked_moon.png` });
        const go = await pg.evaluate(() => { const c = MR.Globe.state.card.go; return [c.x + c.w / 2, c.y + c.h / 2, c.on]; }); ok(go[2], `${t.id}: TRAVEL is lit`);
        await tapAt(go[0], go[1]);
      }
      const arrived = await until(() => pg.evaluate((id) => MR.G.map === id, t.id), 8000);
      for (let i = 0; i < 40 && !(await idle()); i++) { await pg.keyboard.press("KeyZ"); await pg.waitForTimeout(200); }
      const at = await pg.evaluate(() => ({ map: MR.G.map, x: MR.G.x, y: MR.G.y }));
      ok(arrived && at.map === t.id && at.x === t.x && at.y === t.y, `${t.id}: landed at ${at.map} ${at.x},${at.y} (want ${t.x},${t.y})`);
    }
    // down steps through the town list in story order
    await openGlobe();
    const walked = [];
    for (let k = 0; k < 14; k++) { walked.push(await pg.evaluate(() => MR.Globe.state.stops[MR.Globe.state.sel].id)); await pg.keyboard.press("ArrowDown"); await pg.waitForTimeout(120); }
    ok(walked.join(" ") === "johnston qingyuan swamp boston alpine moon chernobyl oregon egypt alba paris tokyo transylvania isle_toxic", "down walks the list in story order: " + walked.join(" "));
    ok(await pg.evaluate(() => MR.Globe.state.stops[MR.Globe.state.sel].id) === "johnston", "and wraps back to the top");
    await pg.screenshot({ path: `${OUT}/${name}_list.png` });
    // drag spins it; a locked town won't travel; B / CANCEL close it
    const v0 = await pg.evaluate(() => MR.Globe.state.view), L = await pg.evaluate(() => MR.Globe.state.layout);
    const [ax, ay] = await toPage([L.cx - 40, L.cy]), [bx, by] = await toPage([L.cx + 40, L.cy + 10]);
    if (touch) { const c = await pg.context().newCDPSession(pg);
      await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: ax, y: ay }] });
      for (let k = 1; k <= 10; k++) { await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: ax + (bx - ax) * k / 10, y: ay + (by - ay) * k / 10 }] }); await pg.waitForTimeout(16); }
      await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }
    else { await pg.mouse.move(ax, ay); await pg.mouse.down(); for (let k = 1; k <= 10; k++) { await pg.mouse.move(ax + (bx - ax) * k / 10, ay + (by - ay) * k / 10); await pg.waitForTimeout(16); } await pg.mouse.up(); }
    await pg.waitForTimeout(300);
    const v1 = await pg.evaluate(() => MR.Globe.state.view); ok(Math.abs(v1.lon - v0.lon) > 0.3, `dragging spins the globe (${(v1.lon - v0.lon).toFixed(2)} rad)`);
    await pg.screenshot({ path: `${OUT}/${name}_dragged.png` });
    await pg.evaluate(() => { MR.Globe.state.stops.forEach((s) => { if (s.id === "tokyo") { s.open = false; s.known = false; } }); });   // as if Tokyo were still locked
    await keysTo("tokyo"); await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/${name}_locked.png` });
    await pg.keyboard.press("KeyZ"); await pg.waitForTimeout(600);
    ok(await pg.evaluate(() => !!MR.Globe.state && MR.G.map === "johnston"), "a locked ??? town won't travel");
    if (touch) { const no = await pg.evaluate(() => { const c = MR.Globe.state.card.no; return [c.x + c.w / 2, c.y + c.h / 2]; }); await tapAt(no[0], no[1]); }
    else await pg.keyboard.press("KeyX");
    await pg.waitForTimeout(500);
    ok(await pg.evaluate(() => !MR.Globe.state && MR.G.map === "johnston"), touch ? "CANCEL closes the globe" : "B closes the globe");
    ok(!errs.length, "no page errors " + errs.join(" | "));
    await pg.close();
  }
  await b.close();
  console.log(fails ? `${fails} FAILED` : "globe travel: all checks passed"); process.exit(fails ? 1 : 0);
})();
