// Preview only (never shipped): ?fx=move1,move2&side=p&at=200,450,800  plays each move in a real battle scene and
// lays snapshots of every move side by side so they can be checked by eye.
(function () {
  const q = new URLSearchParams(location.search); if (!q.has("fx")) return;
  const errs = []; const showErr = (m) => { errs.push(m); let d = document.getElementById("fxerr"); if (!d) { d = document.createElement("div"); d.id = "fxerr"; d.style.cssText = "position:fixed;left:0;top:0;right:0;z-index:99;background:#a00;color:#fff;font:12px monospace;white-space:pre-wrap"; document.body.appendChild(d); } d.textContent = errs.slice(-6).join("\n"); };
  window.addEventListener("error", (e) => showErr("ERR " + e.message + " @" + (e.filename || "").slice(-30) + ":" + e.lineno + ":" + e.colno + " " + (e.error && e.error.stack || "").slice(0, 400)));
  const ce = console.error; console.error = (...a) => { showErr("CE " + a.map((x) => x && x.stack ? x.stack.slice(0, 400) : String(x)).join(" ")); ce.apply(console, a); };
  const ids = q.get("fx") ? q.get("fx").split(",") : Object.keys(MR.MOVES), side = q.get("side") || "p";
  const at = (q.get("at") || "250,500,800,1100,1400").split(",").map(Number), canvasMode = q.has("canvas");
  if (canvasMode) { const orig = Phaser.Game; Phaser.Game = function (c) { c.type = Phaser.CANVAS; return new orig(c); }; Phaser.Game.prototype = orig.prototype; }
  const out = []; const t0 = performance.now(); let frames = 0, slow = 0, last = 0;
  MR.BattleScene.prototype.flow = async function () {
    this.foeSpr.setVisible(false);
    await MR.fade(0, 50);
    await this.sendOut("f"); await this.sendOut("p"); await MR.Wait.ms(1500);
    this.events.on("postupdate", () => { const n = performance.now(); if (last) { frames++; if (n - last > 25) slow++; } last = n; });
    for (const id of ids) {
      const mv = MR.MOVES[id]; if (!mv) continue;
      this.tb.set(`${mv.name || id}`); this.tb.l1.setText(mv.name || id); this.tb.l2.setText(`${mv.type || "typeless"} ${mv.cat}`);
      const row = { id, imgs: [] };
      const w0 = performance.now(), g0 = this.time.now; row.ts = [];
      for (const t of at) this.time.delayedCall(t, () => { row.ts.push(Math.round(this.time.now - g0) + '/' + Math.round(performance.now() - w0)); this.game.renderer.snapshot((img) => row.imgs.push(img.src)); });
      await this.animMove(side, mv, { miss: q.has("miss"), protect: q.has("protect") });
      await MR.Wait.ms(Math.max(0, Math.max(...at) - 0) + 300);
      out.push(row);
    }
    const g = document.getElementById("game"); if (g) g.style.display = "none";
    document.documentElement.style.cssText = "overflow:auto;height:auto"; document.body.style.cssText = "overflow:auto;height:auto;background:#222;color:#eee;font:12px sans-serif;margin:4px";
    const d = document.createElement("div");
    d.innerHTML = `<div>${canvasMode ? "CANVAS" : "AUTO"} renderer=${this.game.renderer.type} frames=${frames} slow(&gt;25ms)=${slow} t=${Math.round(performance.now() - t0)}ms</div>` +
      out.map((r) => `<div style="display:flex;gap:3px;align-items:center;margin:2px 0"><div style="width:90px">${r.id}<br>${(r.ts||[]).join(" ")}</div>${r.imgs.map((s) => `<img src="${s}" style="width:${q.get("w") || 285}px">`).join("")}</div>`).join("");
    document.body.appendChild(d); document.title = "FX DONE";
  };
  window.addEventListener("load", () => {
    const iv = setInterval(() => {
      if (!MR.game || !MR.game.scene.isActive("Title")) return; clearInterval(iv);
      MR.G = MR.newGame("Tom"); MR.G.party = [MR.makeMon(q.get("me") || "king_bolete", 30)];
      MR.game.scene.stop("Title");
      MR.game.scene.start("Battle", { opts: { kind: "wild", foeTeam: [MR.makeMon(q.get("foe") || "oyster", 30)], bg: "forest", bgArt: "battle/" + (q.get("bg") || "hollow") }, done: () => {} });
    }, 200);
  });
})();
