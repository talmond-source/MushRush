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
MR.playerSprite = () => { const k = "player_" + ((MR.G && MR.G.look) || "m"); return MR.ASSETS && MR.ASSETS["chars/" + k] ? k : "player"; };
MR.VERSION = "0.1.0-engine";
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
