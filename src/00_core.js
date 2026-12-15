// MushRush core: namespace, constants, helpers, frame waits.
// Every src file is wrapped in its own function by tools/build.py, which also declares
// `const MR = globalThis.MR` at the top, so all files share one namespace.

MR.W = 480;            // logical screen size: 16:9 for the student web build (Chromebooks are wide)...
MR.H = MR.BUILD && MR.BUILD.touch ? 432 : 270;   // ...and 10:9 (Game Boy Color shape) in the phone app, where the controller sits underneath
MR.BH = 270;           // battles are laid out on a 480x270 stage; taller screens show more sky above it
MR.TILE = 16;
MR.ZOOM = 2;           // overworld camera zoom: 16px tiles show as 32px, like the DS games
// Real character art (art/chars) is drawn at screen resolution, so it sits at half scale under the zoom; placeholders are 32px frames.
MR.charScale = (key) => (MR.ASSETS && MR.ASSETS[key] ? 0.5 : 0.75);
// look is "m" or "f"; skin is 0-5 (0 = the original art, 1-5 recolored by tools/skin_tones.py, light to deep)
MR.SKIN_TONES = 6;
MR.SKIN_SWATCH = ["#fecc9a", "#e8b284", "#cc9264", "#aa7048", "#825234", "#5c3824"];  // lit-skin color of each tone, for the picker
MR.playerSpriteFor = (look, skin) => { const base = "player_" + (look || "m"); if (!(MR.ASSETS && MR.ASSETS["chars/" + base])) return "player";
  const k = skin ? base + "_s" + skin : base; return MR.ASSETS["chars/" + k] ? k : base; };
MR.playerSprite = () => MR.playerSpriteFor(MR.G && MR.G.look, (MR.G && MR.G.skin) | 0);
// Dad (home after the Moon) is drawn from the player's own art by tools/make_dad.py, so his skin matches the tone the player picked
MR.dadSprite = () => { const s = (MR.G && MR.G.skin) | 0, k = s ? "dad_s" + s : "dad"; return MR.ASSETS && MR.ASSETS["chars/" + k] ? k : "dad"; };

// Art that the loader dropped (an image that failed to decode at startup, which some phones do when hundreds load at once)
// is loaded again on its own, one at a time. cb runs once the texture exists (or right away if it already does).
MR.reloadArt = (scene, key, cb) => {
  const T = scene.textures; if (T.exists(key)) { if (cb) cb(); return; }
  const uri = MR.ASSETS && MR.ASSETS[key]; if (!uri) return;
  MR._reload = MR._reload || {}; const q = MR._reload[key];
  if (q) { if (cb) q.push(cb); return; }
  const cbs = MR._reload[key] = cb ? [cb] : [], img = new Image(), tries = { n: 0 };
  img.onload = () => { if (!T.exists(key)) T.addImage(key, img); delete MR._reload[key]; cbs.forEach((f) => f()); };
  img.onerror = () => { if (++tries.n < 3) setTimeout(() => { img.src = ""; img.src = uri; }, 300 * tries.n); else delete MR._reload[key]; };
  img.src = uri;
};
MR.VERSION = "1.0.2";
MR.BUILD = MR.BUILD || { flavor: "dev", touch: true };  // build.py overrides this

// ---------- random ----------
MR.rand = () => Math.random();
MR.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
MR.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
MR.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// weighted pick: [{w, ...}]
MR.wpick = (arr) => {
  const t = arr.reduce((s, e) => s + (e.w || 1), 0);
  let r = Math.random() * t;
  for (const e of arr) { r -= (e.w || 1); if (r < 0) return e; }
  return arr[arr.length - 1];
};

// ---------- text helpers ----------
MR.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Word-wrap using a width function (pixels)
MR.wrap = (text, maxW, measure) => {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const test = line ? line + " " + word : word;
      if (measure(test) > maxW && line) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
};

// ---------- frame waits (async scripting) ----------
// Scripts (dialog, battles, cutscenes) are async functions that await frames.
MR.Wait = {
  queue: [],
  frame() { return new Promise((res) => MR.Wait.queue.push(res)); },
  tick() { const q = MR.Wait.queue; MR.Wait.queue = []; for (const r of q) r(); },
  async frames(n) { for (let i = 0; i < n; i++) await MR.Wait.frame(); },
  async ms(t) { const end = performance.now() + t; while (performance.now() < end) await MR.Wait.frame(); },
  async until(fn) { while (!fn()) await MR.Wait.frame(); },
};
// Promise wrapper for Phaser tweens
MR.tween = (scene, cfg) => new Promise((res) => {
  scene.tweens.add(Object.assign({}, cfg, { onComplete: () => { if (cfg.onComplete) cfg.onComplete(); res(); } }));
});

MR.log = (...a) => { if (MR.DEBUG) console.log("[MR]", ...a); };
