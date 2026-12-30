// Sound effects (tiny chiptune synth) and music. Music is the original MushRush soundtrack: looping mp3s in music/
// (one per area and battle type). If Web Audio can't load a track, the browser's own audio player plays it instead.
MR.Audio = (() => {
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  const A = { on: true, music: null, track: null };
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.35; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.6; sfxGain.connect(master); A.setVolumes(A.vol.music, A.vol.sfx);
    document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume();
      const el = A.music && A.music.el; if (el) { if (document.hidden) el.pause(); else resumeElem(A.music); } });
    return ctx;
  }
  if (typeof window !== "undefined") {
    const unlock = () => { ensure(); if (A.track && !A.music) A.play(A.track); else if (A.music && A.music.el && A.music.el.paused) resumeElem(A.music); };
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

  // ---- music: the original MushRush soundtrack, looping mp3s in music/ (one per area and battle type).
  // Each file is [0.5 s of the loop's end] + loop + [0.5 s of its start], so looping between PAD and PAD + loop
  // length stays seamless even if a decoder adds a few milliseconds of delay at the front.
  // First choice: fetch + decode into Web Audio (sample-exact loops). If that fails on a device, the same file
  // plays through an <audio> element instead (the browser's own player). A.status says which, and why. ----
  const SR = 44100, PAD = 0.5, TRIM = 0.8, KEEP = 3;
  const LOOPS = { johnston: 4233600, cypress: 3256615, otztal: 3247364, qingyuan: 3681391, cape: 3307500, moon: 4233600,
    chornobyl: 3207273, pripyat: 3528000, blue_mountains: 3528000, malheur: 4233600,
    battle_wild: 2257920, battle_trainer: 2171077, battle_gym: 2581463, battle_final: 2910600, boston: 2646000,
    victory: [672000, 168000],
    // expansion: five town themes, a leader theme per town, one shared wild battle
    egypt: 3528000, alba: 2761043, paris: 2540160, tokyo: 4032000, transylvania: 2940000,
    battle_gym_egypt: 2646000, battle_gym_alba: 2520000, battle_gym_paris: 2613333, battle_gym_tokyo: 2490353,
    battle_gym_transylvania: 2461395, battle_wild_exp: 2199273 };   // [loop, intro]: the fanfare plays once, then the loop (file has no 0.5 s lead-in)
  const span = (id) => { const [len, intro] = Array.isArray(LOOPS[id]) ? LOOPS[id] : [LOOPS[id], null];
    const from = intro === null ? PAD : intro / SR; return { from, to: from + len / SR, len: len / SR, startAt: intro === null ? PAD : 0 }; };
  // which theme each map uses (the Johnston trails share the Johnston theme)
  const EXPANSION = ["egypt", "alba", "paris", "tokyo", "transylvania"];
  A.areaOf = (id) => {
    if (/^(eg_|egypt$)/.test(id)) return "egypt";
    if (/^(al_|alba$)/.test(id)) return "alba";
    if (/^(pa_|paris$)/.test(id)) return "paris";
    if (/^(tk_|tokyo$)/.test(id)) return "tokyo";
    if (/^(tr_|transylvania$)/.test(id)) return "transylvania";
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
  function resolve(name) {
    // in the five expansion towns: that town's leader theme, and the shared expansion wild battle
    if (EXPANSION.includes(A.area) && name === "gym") return "battle_gym_" + A.area;
    if (EXPANSION.includes(A.area) && name === "battle") return "battle_wild_exp";
    if (BATTLE[name]) return BATTLE[name];
    if (name === "title") return "johnston";
    if (name === "victory") return "victory";
    if (name === "town" || name === "route" || name === "station" || name === "woods") return A.area || "johnston";
    return null;
  }

  // what the music is doing, for the line in Options
  A.status = { mode: "idle", track: null, why: "" };
  const setStatus = (mode, track, why = "") => { A.status = { mode, track, why }; };
  A.statusText = () => {
    const s = A.status, t = s.track ? s.track.replace(/_/g, " ") : "";
    if (!A.on) return "Music: sound is off";
    if (A.vol.music === 0) return "Music: volume is off";
    switch (s.mode) {
      case "loading": return `Music: loading ${t}`;
      case "soundtrack": return `Music: ${t} (soundtrack)`;
      case "backup": return `Music: ${t} (backup player). Main player: ${s.why}`;
      case "tap": return `Music: tap the screen to start ${t}`;
      case "none": return `Music: ${t} could not play. ${s.why}`;
      default: return "Music: none on this screen";
    }
  };
  const errText = (step, e) => {
    const name = e && e.name && e.name !== "Error" ? e.name : "", msg = e && e.message ? e.message : "";
    return `${step} failed${name || msg ? ": " : ""}${[name, msg].filter(Boolean).join(" ")}`.slice(0, 90);
  };

  const files = {}, decoded = new Map(), failed = {};
  const canFetch = () => typeof fetch === "function" && typeof location !== "undefined" && location.protocol !== "file:";
  function fetchFile(id) {
    if (!files[id]) files[id] = fetch("music/" + id + ".mp3").then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .catch((e) => { delete files[id]; throw e; });
    return files[id];
  }
  function decode(bytes) {   // callback form too, for older Safari (whose error callback may pass nothing)
    return new Promise((res, rej) => {
      const no = (e) => rej(e || new Error("could not decode"));
      const p = ctx.decodeAudioData(bytes.slice(0), res, no); if (p && p.then) p.then(res, no);
    });
  }
  async function buffer(id) {
    if (decoded.has(id)) { const b = decoded.get(id); decoded.delete(id); decoded.set(id, b); return b; }
    let bytes, b;
    try { bytes = await fetchFile(id); } catch (e) { throw errText("load", e); }
    try { b = await decode(bytes); } catch (e) { throw errText("decode", e); }
    decoded.set(id, b);
    while (decoded.size > KEEP) decoded.delete(decoded.keys().next().value);   // a playing track keeps its own copy
    return b;
  }
  function playReal(id) {
    if (A.music && A.music.id === id) return;
    A.stop(true);
    const m = { id, src: null, gain: null, el: null, timer: null };
    A.music = m; setStatus("loading", id);
    // a track that already failed the main way goes straight to the backup player (load failures retry after a minute)
    const f = failed[id];
    if (!canFetch()) { playElem(m, "not available here"); return; }
    if (f && (f.decode || Date.now() - f.at < 60000)) { playElem(m, f.why); return; }
    buffer(id).then((buf) => {
      if (A.music !== m || !ctx) return;
      try {
        const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + 0.02, sp = span(id);
        src.buffer = buf; src.loop = true;
        src.loopStart = sp.from; src.loopEnd = Math.min(sp.to, buf.duration);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(TRIM, t + 0.06);
        src.connect(g); g.connect(musicGain); src.start(t, sp.startAt);
        m.src = src; m.gain = g; setStatus("soundtrack", id);
      } catch (e) { throw errText("start", e); }
    }).catch((why) => {
      why = typeof why === "string" ? why : errText("play", why);
      failed[id] = { why, at: Date.now(), decode: !/^load/.test(why) };
      if (A.music === m) playElem(m, why);
    });
  }
  // the backup: the browser's own audio player, looped by jumping back one loop length near the end
  function playElem(m, why) {
    if (A.music !== m) return;
    const id = m.id, sp = span(id);
    if (typeof Audio === "undefined") { setStatus("none", id, why + "; no backup player"); return; }
    const el = new Audio(); m.el = el; m.why = why;
    el.preload = "auto"; el.setAttribute && el.setAttribute("playsinline", ""); el.playsInline = true;
    try {   // through Web Audio so the MUSIC volume works (iPhones ignore an audio element's own volume)
      const node = ctx.createMediaElementSource(el), g = ctx.createGain(); g.gain.value = TRIM;
      node.connect(g); g.connect(musicGain); m.gain = g;
    } catch (e) { m.direct = true; }
    applyElemVolume(m);
    let placed = false;
    const place = () => { if (placed) return; try { el.currentTime = sp.startAt; placed = true; } catch (e) { /* not seekable yet */ } };
    el.addEventListener("loadedmetadata", place);
    el.addEventListener("ended", () => { if (A.music === m) { el.currentTime = sp.from; el.play().catch(() => {}); } });
    el.addEventListener("error", () => { if (A.music === m) setStatus("none", id, why + "; backup could not load the file"); });
    el.src = "music/" + id + ".mp3";
    m.timer = setInterval(() => { if (A.music === m && !el.paused && el.currentTime >= sp.to - 0.03) el.currentTime -= sp.len; }, 20);
    resumeElem(m);
  }
  function resumeElem(m) {
    const el = m.el; if (!el) return;
    const p = el.play();
    const ok = () => { if (A.music === m) setStatus("backup", m.id, m.why); };
    if (p && p.then) p.then(ok, (e) => { if (A.music !== m) return;
      if (e && e.name === "NotAllowedError") setStatus("tap", m.id, m.why);   // needs a touch first; the unlock listener retries
      else setStatus("none", m.id, m.why + "; " + errText("backup", e)); });
    else ok();
  }
  function applyElemVolume(m) { if (m && m.el && m.direct) { const v = 0.5 * LV[A.vol.music] * TRIM; m.el.volume = Math.min(1, v * 2); m.el.muted = v === 0; } }
  function prefetch() { if (canFetch()) ["battle_wild", "battle_trainer", "victory"].forEach((id) => fetchFile(id).catch(() => {})); }
  let prefetched = false;
  A.play = (name) => {
    A.track = name;
    if (!A.on || !ensure()) return;
    if (!prefetched && ctx.state === "running") { prefetched = true; prefetch(); }
    const id = resolve(name);
    if (id && LOOPS[id]) playReal(id); else { A.stop(true); setStatus("idle", null); }
  };
  A.stop = (keepName, fade = 0.3) => {
    const m = A.music;
    if (m) {
      if (m.timer) clearInterval(m.timer);
      if (m.el) { try { m.el.pause(); m.el.removeAttribute && m.el.removeAttribute("src"); } catch (e) { /* gone */ } }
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
  A.setVolumes = (m, s) => { A.vol = { music: m, sfx: s }; if (musicGain) { musicGain.gain.value = 0.5 * LV[m]; sfxGain.gain.value = 0.85 * LV[s]; } applyElemVolume(A.music); };
  A.setOn = (v) => { A.on = v; if (!v) A.stop(true); else if (A.track) A.play(A.track); };
  return A;
})();
