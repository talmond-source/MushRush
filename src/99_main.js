// Entry point.
MR.start = () => {
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: "game", width: MR.W, height: MR.H, pixelArt: true, roundPixels: true, backgroundColor: "#000000",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [MR.BootScene, MR.TitleScene, MR.WorldScene, MR.BattleScene, MR.DoubleBattleScene, MR.LinkBattleScene, MR.LinkDoubleScene, MR.UIScene].filter(Boolean),
    fps: { target: 60 }, disableContextMenu: true, banner: false,
  });
  game.events.on("prestep", (time) => { MR.Input.poll(time); MR.Wait.tick(); });
  MR.game = game;
  if (MR.Touch) MR.Touch.mount();  // app build only
  if (MR.BattlePanel) MR.BattlePanel.mount();  // portrait battle panel, app build only
  // autosave safety: warn before closing with unsaved progress is annoying in class, so we don't; saving is manual (START > SAVE).
  if (MR.BUILD.debug) {
    MR.debug = {
      give(sp, lvl = 10) { MR.addMon(MR.makeMon(sp, lvl)); MR.caught(sp); },
      tp(map, x, y) { MR.world.loadMap(map, x, y, "down"); },
      noenc(v = true) { MR.DEBUG_NOENC = v; },
      money(n) { MR.G.money += n; },
    };
  }
};
window.addEventListener("load", MR.start);
