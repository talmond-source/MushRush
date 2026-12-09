// Render every species stage's front sprite into one sheet.
module.exports = async (ctx) => {
  const { pg, wait } = ctx;
  await wait(2500);
  const data = await pg.evaluate(() => {
    const out = []; const ids = Object.keys(MR.SP);
    const cols = 10, n = ids.reduce((a, k) => a + MR.SP[k].stages.length, 0), rows = Math.ceil(n / cols);
    const cv = document.createElement("canvas"); cv.width = cols * 132; cv.height = rows * 146; const x = cv.getContext("2d"); x.fillStyle = "#7fb07a"; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingEnabled = false;
    let i = 0; for (const id of ids) MR.SP[id].stages.forEach((st, s) => { const c = MR.ArtMush.paint(st.art, id, s).canvas(1); x.drawImage(c, (i % cols) * 132 + 2, Math.floor(i / cols) * 146 + 2); x.fillStyle = "#000"; x.font = "9px sans-serif"; x.fillText(st.name, (i % cols) * 132 + 2, Math.floor(i / cols) * 146 + 140); i++; });
    return cv.toDataURL();
  });
  require("fs").writeFileSync("/tmp/allmush.png", Buffer.from(data.split(",")[1], "base64"));
};
