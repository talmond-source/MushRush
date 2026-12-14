// Sound effects (tiny chiptune synth) and music. Music is the original MushRush soundtrack: looping mp3s in music/
// (one per area and battle type), with the old chiptune tunes as a fallback when a file can't be loaded (for example file://).
MR.Audio = (() => {
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  const A = { on: true, music: null, track: null };
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.35; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.6; sfxGain.connect(master); A.setVolumes(A.vol.music, A.vol.sfx);
    document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });
    return ctx;
  }
  if (typeof window !== "undefined") {
    const unlock = () => { ensure(); if (A.track && !A.music) A.play(A.track); };
    ["pointerdown", "keydown", "touchstart"].forEach((e) => window.addEventListener(e, unlock, { passive: true }));
  }
  function tone(freq, t0, dur, type = "square", vol = 0.2, dest = sfxGain, slide = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, vol = 0.2, hp = 800) {
    const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = hp; s.buffer = buf;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t0);
  }
  // like noise(), but low-passed: a deep rumble
  function rumble(t0, dur, vol = 0.3, lp = 300) {
    const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "lowpass"; f.frequency.setValueAtTime(lp, t0); f.frequency.exponentialRampToValueAtTime(Math.max(40, lp * 0.25), t0 + dur); s.buffer = buf;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t0);
  }
  const SFX = {
    select: (t) => tone(1320, t, 0.05, "square", 0.12),
    move: (t) => tone(880, t, 0.03, "square", 0.08),
    cancel: (t) => tone(660, t, 0.06, "square", 0.1, sfxGain, 0.6),
    bump: (t) => tone(110, t, 0.08, "square", 0.15),
    door: (t) => { noise(t, 0.12, 0.15, 400); tone(220, t, 0.12, "triangle", 0.2, sfxGain, 0.5); },
    hit: (t) => { noise(t, 0.15, 0.3, 300); tone(160, t, 0.12, "square", 0.2, sfxGain, 0.4); },
    superhit: (t) => { noise(t, 0.25, 0.35, 200); tone(240, t, 0.2, "sawtooth", 0.2, sfxGain, 0.3); },
    weakhit: (t) => { noise(t, 0.08, 0.2, 1200); },
    faint: (t) => tone(440, t, 0.6, "square", 0.18, sfxGain, 0.2),
    throw: (t) => tone(300, t, 0.25, "triangle", 0.2, sfxGain, 3),
    shake: (t) => { tone(200, t, 0.06, "square", 0.15); tone(150, t + 0.08, 0.06, "square", 0.15); },
    catch: (t) => [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.09, 0.12, "square", 0.15)),
    heal: (t) => [523, 659, 784, 659, 1046].forEach((f, i) => tone(f, t + i * 0.12, 0.14, "triangle", 0.2)),
    levelup: (t) => [659, 784, 880, 1046].forEach((f, i) => tone(f, t + i * 0.07, 0.1, "square", 0.15)),
    statup: (t) => tone(400, t, 0.3, "triangle", 0.2, sfxGain, 2.5),
    statdown: (t) => tone(900, t, 0.3, "triangle", 0.2, sfxGain, 0.4),
    spot: (t) => { tone(988, t, 0.08, "square", 0.15); tone(1318, t + 0.09, 0.15, "square", 0.15); },
    evolve: (t) => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * 0.1, 0.2, "triangle", 0.18)),
    save: (t) => [784, 1046].forEach((f, i) => tone(f, t + i * 0.1, 0.1, "square", 0.12)),
    rustle: (t) => noise(t, 0.07, 0.07, 2500),
    liftoff: (t) => { noise(t, 4.5, 0.5, 90); noise(t + 0.3, 4, 0.25, 900); tone(55, t, 4, "sawtooth", 0.14, sfxGain, 0.6); },
    crackle: (t) => { for (let i = 0; i < 6; i++) noise(t + i * 0.13 + Math.random() * 0.05, 0.03, 0.12, 2000); },
    // Nuclear Redirect: a rising hum as the Radiotroph charges, then a deep boom with a long rumble and crackle
    charge: (t) => { tone(140, t, 1.0, "triangle", 0.18, sfxGain, 5); tone(280, t + 0.1, 0.9, "sine", 0.08, sfxGain, 4); for (let i = 0; i < 6; i++) tone(1200 + i * 180, t + 0.15 * i, 0.06, "square", 0.04); },
    nuke: (t) => { rumble(t, 2.6, 0.7, 260); rumble(t, 0.35, 0.45, 1400); noise(t, 0.25, 0.35, 900); tone(90, t, 2.2, "sawtooth", 0.22, sfxGain, 0.35); tone(55, t, 2.6, "sine", 0.3, sfxGain, 0.6);
      for (let i = 0; i < 10; i++) noise(t + 0.6 + i * 0.16 + Math.random() * 0.08, 0.04, 0.08, 1800); },
    whoosh: (t) => { noise(t, 0.4, 0.28, 1600); noise(t + 0.05, 0.3, 0.16, 4000); tone(180, t, 0.35, "sawtooth", 0.07, sfxGain, 4); },
    skybeam: (t) => { tone(300, t, 0.45, "square", 0.08, sfxGain, 4); tone(600, t + 0.05, 0.4, "sine", 0.06, sfxGain, 3); noise(t, 0.4, 0.18, 2500); },
    fallwhistle: (t) => tone(1700, t, 0.34, "sine", 0.1, sfxGain, 0.3),
  };
  A.sfx = (name) => { if (!A.on || !ensure() || !SFX[name]) return; SFX[name](ctx.currentTime + 0.01); };

  // ---- music: each track is [bpm, lead, bass] in note-letter strings; "-" holds, "." rests ----
  const TRACKS = {
    title: [112, "e5 - g5 - a5 - g5 e5 d5 - e5 - - - . . c5 d5 e5 - g5 - e5 d5 c5 - d5 - - - . . . .", "a2 . a3 . a2 . a3 . f2 . f3 . f2 . f3 . c3 . c4 . c3 . c4 . g2 . g3 . g2 . g3 ."],
    town: [100, "c5 - e5 g5 - e5 d5 - c5 - a4 - g4 - - - a4 - c5 e5 - d5 c5 - d5 - - - - - . .", "c3 . g3 . c3 . g3 . f2 . c3 . f2 . c3 . a2 . e3 . a2 . e3 . g2 . d3 . g2 . d3 ."],
    route: [126, "g4 a4 b4 - d5 - b4 a4 g4 - e4 - d4 - - - e4 g4 a4 - b4 - d5 e5 d5 - b4 - a4 - - -", "g2 . d3 . g2 . d3 . e2 . b2 . e2 . b2 . c3 . g3 . c3 . g3 . d3 . a3 . d3 . a3 ."],
    woods: [92, "e4 - g4 - b4 - a4 g4 e4 - - - d4 - e4 - g4 - f#4 - e4 - d4 - b3 - - - . . . .", "e2 . . . b2 . . . c3 . . . g2 . . . a2 . . . e2 . . . b2 . . . b2 . . ."],
    battle: [160, "e5 e5 . e5 . c5 e5 . g5 - - - g4 - - - c5 . g4 . e4 . a4 b4 a#4 a4 g4 e5 g5 a5 f5 g5", "c3 c3 c3 c3 c3 c3 c3 c3 g2 g2 g2 g2 g2 g2 g2 g2 a2 a2 a2 a2 a2 a2 a2 a2 f2 f2 g2 g2 a2 a2 b2 b2"],
    trainer: [168, "a4 c5 e5 a5 g5 e5 c5 e5 g4 b4 d5 g5 f5 d5 b4 d5 f4 a4 c5 f5 e5 c5 a4 c5 e4 g#4 b4 e5 d5 b4 g#4 b4", "a2 . a2 a2 . a2 a2 . g2 . g2 g2 . g2 g2 . f2 . f2 f2 . f2 f2 . e2 . e2 e2 . e2 e2 ."],
    victory: [120, "c5 e5 g5 c6 - - b5 - a5 - g5 - - - - - f5 a5 c6 - b5 - g5 - c6 - - - - - . .", "c3 . g3 . c3 . g3 . f2 . c3 . f2 . c3 . g2 . d3 . g2 . d3 . c3 . . . . . . ."],
    station: [96, "e5 - d5 c5 d5 - g4 - c5 - e5 - d5 - - - e5 - d5 c5 d5 - g5 - c6 - - - - - . .", "c3 . . . g2 . . . a2 . . . g2 . . . c3 . . . g2 . . . c3 . . . . . . ."],
  };
  const NOTE = { c: 0, "c#": 1, d: 2, "d#": 3, e: 4, f: 5, "f#": 6, g: 7, "g#": 8, a: 9, "a#": 10, b: 11 };
  const freq = (n) => { const m = n.match(/^([a-g]#?)(\d)$/); if (!m) return 0; return 440 * Math.pow(2, (NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  function parse(str) { return str.trim().split(/\s+/); }
  function playChip(name) {
    if (!TRACKS[name]) { A.stop(true); return; }
    if (A.music && A.music.name === name && !A.music.id) return;
    A.stop(true);
    const [bpm, lead, bass] = TRACKS[name]; const L = parse(lead), B = parse(bass);
    const step = 60 / bpm / 2; const n = Math.max(L.length, B.length);
    const m = { name, i: 0, next: ctx.currentTime + 0.1, timer: null };
    const lenOf = (arr, i) => { let k = 1; while (arr[(i + k) % arr.length] === "-" && k < 8) k++; return k; };
    m.timer = setInterval(() => {
      if (!ctx || ctx.state !== "running") return;
      while (m.next < ctx.currentTime + 0.25) {
        const i = m.i % n, l = L[i % L.length], b = B[i % B.length];
        if (l && l !== "-" && l !== ".") tone(freq(l), m.next, step * lenOf(L, i % L.length) * 0.95, "square", 0.07, musicGain);
        if (b && b !== "-" && b !== ".") tone(freq(b), m.next, step * lenOf(B, i % B.length) * 0.9, "triangle", 0.16, musicGain);
        m.next += step; m.i++;
      }
    }, 50);
    A.music = m;
  }

  // ---- the soundtrack: each file is [0.5 s of the loop's end] + loop + [0.5 s of its start], so looping between
  // PAD and PAD + loop length stays seamless even if a decoder adds a few milliseconds of delay at the front ----
  const SR = 44100, PAD = 0.5, TRIM = 0.8, KEEP = 3;
  const LOOPS = { johnston: 4233600, cypress: 3256615, otztal: 3247364, qingyuan: 3681391, cape: 3307500, moon: 4233600,
    chornobyl: 3207273, pripyat: 3528000, blue_mountains: 3528000, malheur: 4233600,
    battle_wild: 2257920, battle_trainer: 2171077, battle_gym: 2581463, battle_final: 2910600, boston: 2646000,
    victory: [672000, 168000] };   // [loop, intro]: the fanfare plays once, then the loop (file has no 0.5 s lead-in)
  // which theme each map uses (the Johnston trails share the Johnston theme)
  A.areaOf = (id) => {
    if (/^(malheur|or_lookout)$/.test(id)) return "malheur";
    if (/^(ch_|chernobyl$)/.test(id)) return "chornobyl";
    if (/^(pr_|pripyat$)/.test(id)) return "pripyat";
    if (/^(or_|oregon$)/.test(id)) return "blue_mountains";
    if (/^(q_|qingyuan$|tea_terraces$)/.test(id)) return "qingyuan";
    if (/^(s_|swamp$|boardwalk_trail$)/.test(id)) return "cypress";
    if (/^(c_|cape$)/.test(id)) return "cape";
    if (/^(a_|alpine)/.test(id)) return "otztal";
    if (/^(m_|moon$)/.test(id)) return "moon";
    if (/^(b_|boston$)/.test(id)) return "boston";
    return "johnston";
  };
  A.area = null;
  A.setArea = (mapId) => { A.area = A.areaOf(mapId); };
  const BATTLE = { battle: "battle_wild", trainer: "battle_trainer", gym: "battle_gym", final: "battle_final" };
  const CHIP = { gym: "trainer", final: "trainer" };   // fallback chiptune for names that only the soundtrack has
  function resolve(name) {
    if (BATTLE[name]) return BATTLE[name];
    if (name === "title") return "johnston";
    if (name === "victory") return "victory";
    if (name === "town" || name === "route" || name === "station" || name === "woods") return A.area || "johnston";
    return null;
  }
  const files = {}, decoded = new Map(), failedAt = {};
  const canFetch = () => typeof fetch === "function" && typeof location !== "undefined" && location.protocol !== "file:";
  function fetchFile(id) {
    if (!files[id]) files[id] = fetch("music/" + id + ".mp3").then((r) => { if (!r.ok) throw new Error("music " + r.status); return r.arrayBuffer(); })
      .catch((e) => { delete files[id]; failedAt[id] = Date.now(); throw e; });
    return files[id];
  }
  function decode(bytes) {   // callback form too, for older Safari
    return new Promise((res, rej) => { const p = ctx.decodeAudioData(bytes.slice(0), res, rej); if (p && p.then) p.then(res, rej); });
  }
  async function buffer(id) {
    if (decoded.has(id)) { const b = decoded.get(id); decoded.delete(id); decoded.set(id, b); return b; }
    const b = await decode(await fetchFile(id));
    decoded.set(id, b);
    while (decoded.size > KEEP) decoded.delete(decoded.keys().next().value);   // a playing track keeps its own copy
    return b;
  }
  const usable = (id) => LOOPS[id] && canFetch() && !(failedAt[id] && Date.now() - failedAt[id] < 60000);
  function playReal(id, name) {
    if (A.music && A.music.id === id) return;
    A.stop(true);
    const m = { id, name, src: null, gain: null };
    A.music = m;
    buffer(id).then((buf) => {
      if (A.music !== m || !ctx) return;
      const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + 0.02;
      src.buffer = buf; src.loop = true;
      const [len, intro] = Array.isArray(LOOPS[id]) ? LOOPS[id] : [LOOPS[id], null];
      const from = intro === null ? PAD : intro / SR;
      src.loopStart = from; src.loopEnd = Math.min(from + len / SR, buf.duration);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(TRIM, t + 0.06);
      src.connect(g); g.connect(musicGain); src.start(t, intro === null ? PAD : 0);
      m.src = src; m.gain = g;
    }).catch(() => { if (A.music === m) { A.music = null; playChip(CHIP[name] || name); } });
  }
  function prefetch() { if (canFetch()) ["battle_wild", "battle_trainer", "victory"].forEach((id) => fetchFile(id).catch(() => {})); }
  let prefetched = false;
  A.play = (name) => {
    A.track = name;
    if (!A.on || !ensure()) return;
    if (!prefetched && ctx.state === "running") { prefetched = true; prefetch(); }
    const id = resolve(name);
    if (id && usable(id)) playReal(id, name); else playChip(CHIP[name] || name);
  };
  A.stop = (keepName, fade = 0.3) => {
    const m = A.music;
    if (m) {
      if (m.timer) clearInterval(m.timer);
      if (m.src && ctx) {
        const t = ctx.currentTime, g = m.gain.gain;
        g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
        try { m.src.stop(t + fade + 0.02); } catch (e) { /* already stopped */ }
      }
      A.music = null;
    }
    if (!keepName) A.track = null;
  };
  const LV = [0, 0.4, 0.7, 1]; A.vol = { music: 2, sfx: 2 };
  A.setVolumes = (m, s) => { A.vol = { music: m, sfx: s }; if (musicGain) { musicGain.gain.value = 0.5 * LV[m]; sfxGain.gain.value = 0.85 * LV[s]; } };
  A.setOn = (v) => { A.on = v; if (!v) A.stop(true); else if (A.track) A.play(A.track); };
  return A;
})();
