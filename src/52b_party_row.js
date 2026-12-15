// Trainer battles: a row of numbered circles, one per foe mushroom, that gray out once that mushroom is knocked out
// (like the row of balls in the classic games). Redrawn every frame from the team's HP, so it works in single and double battles.
MR.PartyRow = {
  attach(scene, team, x, y, side, o = {}) {
    const R = o.r || 7, GAP = o.gap || 17, c = scene.add.container(0, 0).setDepth(410).setVisible(false), g = scene.add.graphics(); c.add(g);
    const nums = team.map((m, i) => { const t = MR.UI.text(scene, x + i * GAP, y - 4, String(i + 1), { font: "small", align: "center", color: 0x3a2a1a, shadow: null }); c.add(t); return t; });
    let sig = "";
    const draw = () => {
      if (!c.visible) return;
      // the active mushroom counts as up until its HP bar has finished emptying
      const act = MR.Battle.mon(scene.B, side);
      const up = team.map((m) => m.hp > 0 || (m === act && scene.disp && scene.disp[side] > 0));
      const s = up.join(); if (s === sig) return; sig = s;
      g.clear();
      up.forEach((u, i) => {
        const cx = x + i * GAP;
        g.fillStyle(0x2a1e14, 1).fillCircle(cx, y, R + 1);
        g.fillStyle(u ? 0xf4e4b8 : 0x6a6a6a, 1).fillCircle(cx, y, R);
        if (u) g.fillStyle(0xffffff, 0.5).fillCircle(cx - 2, y - 3, 2);
        nums[i].setAlpha(u ? 1 : 0.45);
      });
    };
    scene.events.on("update", draw);
    scene.events.once("shutdown", () => scene.events.off("update", draw));
    return { c, show() { c.setVisible(true); sig = ""; draw(); }, hide() { c.setVisible(false); } };
  },
};
