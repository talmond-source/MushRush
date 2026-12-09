module.exports = async (ctx) => { const { pg, wait } = ctx; await wait(1500);
  console.log("asset keys:", await pg.evaluate(() => Object.keys(MR.ASSETS).join(",")));
  console.log("texture is real art:", await pg.evaluate(() => { const k = MR.Tex.ensure(MR.ui, "species/lobster_0_front"); const src = MR.ui.textures.get(k).getSourceImage(); return k + " " + src.constructor.name + " " + src.width + "x" + src.height; }));
  console.log("back mirrors real front:", await pg.evaluate(() => MR.ui.textures.get(MR.Tex.ensure(MR.ui, "species/lobster_0_back")).getSourceImage().constructor.name)); };
