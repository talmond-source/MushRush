// node test/skin_eyes.test.js : the six skin tones of both protagonists keep the same, readable eyes on the overworld sheets.
// tools/skin_tones.py recolors skin only and lists each sheet's eye pixels in tools/player_eyes.json. For every tone this checks:
// - the eye pixels are exactly the tone-0 eyes (no tone gets its eyes recolored into skin, every tone has the same eyes)
// - no eye pixel matches or nearly matches any skin color of that tone (CIE76 color difference under NEAR)
// - every frame that shows a face has at least MIN_STRONG eye pixels whose lightness differs from the lit skin by STRONG or more
//   (lightness, not just hue: a reddish-brown eye on brown skin has a color difference but still disappears at this size)
// It also checks that the tones really are different skin, so a broken recolor can't pass by doing nothing.
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const ROOT = path.join(__dirname, ".."), NEAR = 6, STRONG = 20, MIN_STRONG = 2, FW = 40, FH = 58;

function readPNG(file) {  // 8-bit RGB/RGBA, not interlaced (what PIL writes for these sheets)
  const buf = fs.readFileSync(file); let p = 8, w, h, type, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), tag = buf.toString("ascii", p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (tag === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; if (d[8] !== 8 || d[12]) throw new Error(file + ": unsupported PNG"); }
    else if (tag === "IDAT") idat.push(d);
    p += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0; if (!bpp) throw new Error(file + ": PNG color type " + type);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride), out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? px[row + i - bpp] : 0, b = y ? px[row - stride + i] : 0, c = i >= bpp && y ? px[row - stride + i - bpp] : 0;
      let v = src[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[row + i] = v & 255;
    }
  }
  for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) out[i * 4 + k] = px[i * bpp + k]; out[i * 4 + 3] = bpp === 4 ? px[i * bpp + 3] : 255; }
  return { w, h, px: out, at: (x, y) => [...out.subarray((y * w + x) * 4, (y * w + x) * 4 + 4)] };
}

function lab([r, g, b]) {
  const lin = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const key = (c) => c.slice(0, 3).join(",");

const EYES = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/player_eyes.json"), "utf8"));
let fails = 0; const fail = (m) => { fails++; console.log("FAIL", m); };
for (const look of ["player_m", "player_f"]) {
  const eyes = EYES[look]; if (!eyes || eyes.length < 20) { fail(`${look}: no eye list (run python3 tools/skin_tones.py)`); continue; }
  const base = readPNG(path.join(ROOT, "art/chars", look + ".png"));
  const eyeSet = new Set(eyes.map(([x, y]) => x + "," + y));
  const frames = new Set(eyes.map(([x, y]) => Math.floor(x / FW) + "," + Math.floor(y / FH)));
  if (frames.size < 9) fail(`${look}: eyes found in only ${frames.size} of the 9 face frames`);
  const toneSkins = [];
  for (let t = 0; t <= 5; t++) {
    const img = t ? readPNG(path.join(ROOT, "art/chars", `${look}_s${t}.png`)) : base;
    if (img.w !== base.w || img.h !== base.h) { fail(`${look} tone ${t}: size differs`); continue; }
    // this tone's skin: the pixels tools/skin_tones.py recolors. Tone 0's are the same pixels, read from tone 1.
    const ref = t ? img : readPNG(path.join(ROOT, "art/chars", `${look}_s1.png`)), counts = {};
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      if (eyeSet.has(x + "," + y)) continue;
      const b = base.at(x, y), r = ref.at(x, y); if (b[3] && key(b) !== key(r)) { const k = key(img.at(x, y)); counts[k] = (counts[k] || 0) + 1; }
    }
    const skin = Object.keys(counts).map((k) => k.split(",").map(Number)); toneSkins.push(Object.keys(counts).sort().join(" "));
    if (skin.length < 2) { fail(`${look} tone ${t}: found no recolored skin`); continue; }
    const lit = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0].split(",").map(Number), litL = lab(lit), skinL = skin.map(lab);
    const strong = {}; if (process.env.EYES_DEBUG) console.log(look, t);
    let changed = 0, near = 0;
    for (const [x, y] of eyes) {
      const c = img.at(x, y); if (key(c) !== key(base.at(x, y)) || c[3] !== base.at(x, y)[3]) changed++;
      const l = lab(c), m = Math.min(...skinL.map((s) => dE(l, s)));
      if (m < NEAR) { near++; if (near <= 3) console.log(`  ${look} tone ${t}: eye pixel ${x},${y} rgb(${c.slice(0, 3)}) is ${m.toFixed(1)} from skin`); }
      if (Math.abs(l[0] - litL[0]) >= STRONG) { const f = Math.floor(x / FW) + "," + Math.floor(y / FH); strong[f] = (strong[f] || 0) + 1; }
    }
    if (changed) fail(`${look} tone ${t}: ${changed} eye pixels differ from the tone-0 eyes`);
    if (near) fail(`${look} tone ${t}: ${near} eye pixels nearly match the skin`);
    for (const f of frames) if ((strong[f] || 0) < MIN_STRONG) fail(`${look} tone ${t}: frame ${f} has ${strong[f] || 0} eye pixels that stand out from the skin`);
  }
  if (new Set(toneSkins).size !== toneSkins.length) fail(`${look}: two tones share the same skin colors`);
}
if (fails) { console.log(`${fails} failure(s)`); process.exit(1); }
console.log("skin eyes: both protagonists, 6 tones, 9 face frames each: same eyes on every tone, all clear of the skin");
