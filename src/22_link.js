// Nearby play: trading mushrooms and link battles between two players in the same room (Tom, Dec 30).
// iPhone/iPad only: the app's NearbyPlugin (mobile/ios/App/App/NearbyPlugin.swift) connects two devices directly over
// Bluetooth and peer-to-peer Wi-Fi. No server, no sign-in, no chat; nothing leaves the two devices, so the App Store
// "Data Not Collected" answer stays true. The student website has no NEARBY option.
// This file is pure logic (no Phaser) so test/link.test.js can run two copies of the game against each other over a
// fake connection. The NEARBY screens and the link battle scene are in 60_link_ui.js.
//
// How the two copies stay in step:
//  - Trades: both pick, both see both offers, both accept. Before sending its accept, each side writes the trade into its
//    save (G.linkPending), and swaps when it has both accepts. If the link drops in between, the next time the same two
//    players link up they compare notes and finish (or drop) the trade, so a mushroom is never lost or copied.
//  - Battles: both run the same battle. The host (picked at random when the link opens) sends a seed; every random roll
//    during a turn comes from that seed, both sides send their choice, and the host sends back both choices with a check
//    of the battle state. If the guest's state ever differs, the host's copy replaces it before the turn is played.
//    Link battles never change the save: each side fights with copies of the teams, healed and (by default) set to Lv 100.
MR.Link = (() => {
  const PROTO = 1;
  // Tom's rules: legendaries can't be traded (Dec 31). Link battles at Lv 100 like the planned battle tower.
  const RULES = { level: 100, tradeLegendaries: false };

  // ---------- seeded random numbers ----------
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.state = () => a; f.set = (s) => { a = s >>> 0; };
    return f;
  }
  // every Math.random() inside fn (the battle rules use it directly) comes from r instead
  function withRng(r, fn) { const old = Math.random; Math.random = r; try { return fn(); } finally { Math.random = old; } }
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  const nonce = () => Math.floor(Math.random() * 2 ** 32).toString(36) + Date.now().toString(36);

  // ---------- mushrooms over the link ----------
  const clean = (s, n) => String(s == null ? "" : s).replace(/[^\x20-\x7E]/g, "").trim().slice(0, n);
  const isLegend = (sp) => !!(MR.SP[sp] && (MR.SP[sp].legendary || ["tinder_polypore", "radiotroph", "humongous_fungus", "ef_radiotroph"].includes(sp)));
  function pack(m) {
    const o = { sp: m.sp, stage: m.stage, lvl: m.lvl, xp: m.xp, moves: m.moves.map((mv) => ({ id: mv.id, pp: mv.pp })) };
    if (m.nick) o.nick = m.nick;
    if (m.offered && m.offered.length) o.offered = m.offered.slice();
    return o;
  }
  // Checks a mushroom that came over the link and makes a fresh one from it (new uid, full health). null if it's not valid.
  let uidN = 0;
  function unpack(o) {
    if (!o || typeof o !== "object") return null;
    const sp = MR.SP[o.sp]; if (!sp) return null;
    const stage = o.stage, lvl = o.lvl;
    if (!Number.isInteger(stage) || stage < 0 || stage >= sp.stages.length) return null;
    if (!Number.isInteger(lvl) || lvl < 1 || lvl > MR.maxLevel({ sp: o.sp })) return null;
    if (!Array.isArray(o.moves) || !o.moves.length || o.moves.length > 4) return null;
    const seen = new Set(), moves = [];
    for (const mv of o.moves) {
      if (!mv || !MR.MOVES[mv.id] || seen.has(mv.id) || mv.id === "struggle") return null;
      seen.add(mv.id); moves.push({ id: mv.id, pp: MR.clamp(Number.isInteger(mv.pp) ? mv.pp : 0, 0, MR.MOVES[mv.id].pp) });
    }
    const lo = MR.xpForLevel(lvl), hi = lvl >= MR.maxLevel({ sp: o.sp }) ? lo : MR.xpForLevel(lvl + 1) - 1;
    const m = { uid: "L" + (++uidN) + "-" + nonce(), sp: o.sp, stage, lvl, xp: MR.clamp(Number(o.xp) || lo, lo, hi), status: null, moves };
    const nick = clean(o.nick, 12); if (nick) m.nick = nick;
    if (Array.isArray(o.offered)) { const off = o.offered.filter((id) => MR.MOVES[id] && MR.MOVES[id].sig); if (off.length) m.offered = [...new Set(off)]; }
    m.stats = MR.calcStats(m); m.hp = m.stats.hp;
    return m;
  }
  // the teams a link battle uses: copies, fully healed, every mushroom at the rule's level
  function battleTeam(list, level) {
    if (!Array.isArray(list) || !list.length || list.length > 6) return null;
    const out = list.map(unpack); if (out.some((m) => !m)) return null;
    for (const m of out) { if (level) { m.lvl = Math.min(level, MR.maxLevel(m)); m.xp = MR.xpForLevel(m.lvl); } MR.healMon(m); }
    return out;
  }

  // ---------- the connection ----------
  // A transport is anything with send(text), close(), and the hooks onMessage(text) / onClose() that it calls.
  // fakePair() links two in memory (tests); the native one comes from Nearby below.
  function fakePair(o = {}) {
    const lat = o.latency || 0, mk = () => ({ open: true, onMessage: null, onClose: null }), a = mk(), b = mk();
    const wire = (me, them) => {
      me.send = (s) => { if (!me.open) return; if (o.tap) o.tap(me === a ? "a" : "b", s); setTimeout(() => { if (them.open && them.onMessage) them.onMessage(s); }, lat); };
      me.close = () => { if (!me.open) return; me.open = them.open = false; setTimeout(() => { if (me.onClose) me.onClose(); if (them.onClose) them.onClose(); }, lat); };
    };
    wire(a, b); wire(b, a);
    return [a, b];
  }

  class Session {
    constructor(tr, me) {
      this.tr = tr; this.me = me; this.q = []; this.waiters = []; this.closed = false; this.peer = null; this.host = false; this.n = { req: 0 };
      tr.onMessage = (s) => this._in(s); tr.onClose = () => this._close();
      // messages that came in before this Session existed (the other device can say hello first)
      for (const s of (tr.inbox || []).splice(0)) this._in(s);
      if (tr.open === false) this._close();
    }
    send(o) { if (!this.closed) try { this.tr.send(JSON.stringify(o)); } catch (e) { this._close(); } }
    _in(s) { let o; try { o = JSON.parse(s); } catch (e) { return; } if (!o || typeof o.t !== "string") return; if (o.t === "bye") { this.bye = true; this._close(); return; } this.q.push(o); this._pump(); }
    _pump() {
      for (const w of this.waiters.slice()) {
        const i = this.q.findIndex(w.pred); if (i < 0) continue;
        const [m] = this.q.splice(i, 1); this.waiters.splice(this.waiters.indexOf(w), 1); if (w.timer) clearTimeout(w.timer); w.ok(m);
      }
    }
    _pred(p) { return typeof p === "function" ? p : (x) => x.t === p; }
    // the first message (already here or still to come) that matches; null if the link closes or ms runs out
    next(p, ms) {
      const pred = this._pred(p);
      return new Promise((ok) => {
        const i = this.q.findIndex(pred); if (i >= 0) { ok(this.q.splice(i, 1)[0]); return; }
        if (this.closed) { ok(null); return; }
        const w = { pred, ok }; if (ms) w.timer = setTimeout(() => { const k = this.waiters.indexOf(w); if (k >= 0) this.waiters.splice(k, 1); ok(null); }, ms);
        this.waiters.push(w);
      });
    }
    peek(p) { return this.q.some(this._pred(p)); }
    take(p) { const i = this.q.findIndex(this._pred(p)); return i >= 0 ? this.q.splice(i, 1)[0] : null; }
    _close() { if (this.closed) return; this.closed = true; const w = this.waiters; this.waiters = []; for (const x of w) { if (x.timer) clearTimeout(x.timer); x.ok(null); } if (this.onClose) this.onClose(); }
    leave() { this.send({ t: "bye" }); const tr = this.tr; setTimeout(() => { try { tr.close(); } catch (e) {} }, 300); this._close(); }

    // Says hello, picks the host, and settles any trade that was cut off last time. "ok", "version", "timeout" or "lost".
    async hello() {
      const G = MR.G; G.linkId = G.linkId || nonce();
      this.nonce = nonce();
      this.send({ t: "hello", v: PROTO, game: MR.VERSION, name: clean(G.name, 12) || "Forager", id: G.linkId, nonce: this.nonce });
      const h = await this.next("hello", 15000);
      if (!h) return this.closed ? "lost" : "timeout";
      this.peer = { name: clean(h.name, 12) || "Forager", id: clean(h.id, 40), game: clean(h.game, 12), v: h.v, nonce: String(h.nonce) };
      if (h.v !== PROTO) return "version";
      this.host = this.nonce > String(h.nonce);
      const mine = (G.linkPending || []).filter((p) => p.peer === this.peer.id).map((p) => p.id);
      const done = (G.linkDone || []).filter((p) => p.peer === this.peer.id).map((p) => p.id);
      this.send({ t: "pend", open: mine, done });
      const r = await this.next("pend", 15000); if (!r) return this.closed ? "lost" : "timeout";
      const theirs = new Set([].concat(r.open || [], r.done || []));
      this.settled = [];
      for (const id of mine) { if (theirs.has(id)) { if (finishTrade(id)) this.settled.push(id); } else dropTrade(id); }
      if (mine.length) MR.save();
      return "ok";
    }

    // ---------- asking the other player for a trade or a battle ----------
    // "yes", "no", "lost", or {incoming} when both asked at once and the other player's ask comes first (the host's wins)
    // The trade or battle that follows uses the ask's key (the same on both devices).
    async request(what, ms = 60000) {
      const k = ++this.n.req, key = this.nonce + "-" + k, end = Date.now() + ms; this.send({ t: "req", what, k });
      while (true) {
        const m = await this.next((x) => (x.t === "rep" && x.k === k) || x.t === "req", Math.max(1, end - Date.now()));
        if (!m) { if (this.closed) return "lost"; this.send({ t: "unreq", k }); return "timeout"; }
        if (m.t === "rep") { if (m.busy) continue; return m.ok ? { yes: true, key } : "no"; }
        if (this.host) this.send({ t: "rep", k: m.k, ok: false, busy: true });
        else return { incoming: m };
      }
    }
    // an ask from the other player that is still standing (not taken back), or null
    incoming() {
      while (true) {
        const r = this.take("req"); if (!r) return null;
        if (!this.take((x) => x.t === "unreq" && x.k === r.k)) return r;
      }
    }
    answer(req, ok) { this.send({ t: "rep", k: req.k, ok: !!ok }); return this.peer.nonce + "-" + req.k; }
    // lets this player stop waiting (B button): the waiting code gets this message as if it had arrived
    inject(o) { this.q.push(o); this._pump(); }
  }

  // ---------- trades ----------
  // G.linkPending: [{id, peer, give (uid), get (packed mushroom), at}]   G.linkDone: the last 20 finished trades {id, peer}
  function tradeId(hostOffer, guestOffer, k) { return "T" + hash(JSON.stringify([hostOffer, guestOffer, k])); }
  function findMon(uid) {
    const G = MR.G, i = G.party.findIndex((m) => m.uid === uid); if (i >= 0) return { where: "party", i };
    for (let b = 0; b < (G.boxes || []).length; b++) { const j = (G.boxes[b] || []).findIndex((m) => m && m.uid === uid); if (j >= 0) return { where: "box", b, i: j }; }
    return null;
  }
  function finishTrade(id) {
    const G = MR.G, p = (G.linkPending || []).find((x) => x.id === id); if (!p) return null;
    G.linkPending = G.linkPending.filter((x) => x !== p);
    const got = unpack(p.get), at = findMon(p.give);
    if (!got) return null;
    if (at && at.where === "party") G.party[at.i] = got; else if (at) G.boxes[at.b][at.i] = got; else MR.addMon(got);
    MR.seen(got.sp); MR.caught(got.sp);
    G.linkDone = (G.linkDone || []).concat([{ id, peer: p.peer }]).slice(-20);
    return got;
  }
  function dropTrade(id) { const G = MR.G; G.linkPending = (G.linkPending || []).filter((x) => x.id !== id); }
  const pendingUids = () => new Set((MR.G.linkPending || []).map((p) => p.give));
  // Why this mushroom can't be offered, or null if it can.
  function cantTrade(m) {
    if (!m) return "Choose a mushroom.";
    if (!RULES.tradeLegendaries && isLegend(m.sp)) return `${MR.monName(m)} is too rare to trade.`;
    if (pendingUids().has(m.uid)) return `${MR.monName(m)} is still part of a trade that got cut off. Link up with that friend again to finish it.`;
    return null;
  }

  // One trade, start to finish. ui: { pick() -> party index or -1, confirm(mine, theirs) -> bool, waiting(text) }
  // Returns {result: "done"|"cancel"|"theycancel"|"lost"|"bad", got, gave}
  async function trade(S, ui, k) {
    const G = MR.G, mt = (x, ...ts) => ts.includes(x.t) && x.k === k;
    const wait = (p, cancel) => (ui.wait ? ui.wait(p, cancel ? () => S.inject({ t: "tcancel", k, mine: true }) : null) : p);
    const i = await ui.pick();
    if (i < 0 || !G.party[i]) { S.send({ t: "tcancel", k }); return { result: "cancel" }; }
    const mine = G.party[i], myOffer = pack(mine);
    S.send({ t: "offer", k, mon: myOffer });
    if (ui.waiting) ui.waiting(`Waiting for ${S.peer.name} to choose...`);
    const o = await wait(S.next((x) => mt(x, "offer", "tcancel")), true);
    if (!o) return { result: "lost" };
    if (o.t === "tcancel") { if (o.mine) { S.send({ t: "tcancel", k }); return { result: "cancel" }; } return { result: "theycancel" }; }
    const theirs = unpack(o.mon);
    if (!theirs || (!RULES.tradeLegendaries && isLegend(theirs.sp))) { S.send({ t: "tcancel", k }); return { result: "bad" }; }
    MR.seen(theirs.sp);
    const ok = await ui.confirm(mine, theirs);
    if (!ok) { S.send({ t: "tcancel", k }); return { result: "cancel" }; }
    const id = tradeId(S.host ? myOffer : o.mon, S.host ? o.mon : myOffer, [S.host ? S.nonce : S.peer.nonce, S.host ? S.peer.nonce : S.nonce, k].join(":"));
    G.linkPending = (G.linkPending || []).concat([{ id, peer: S.peer.id, give: mine.uid, get: o.mon, at: Date.now() }]);
    MR.save();
    S.send({ t: "accept", k, id });
    if (ui.waiting) ui.waiting(`Waiting for ${S.peer.name}...`);
    const a = await wait(S.next((x) => mt(x, "accept", "tcancel")), false);   // no backing out once both offers are accepted
    if (!a) return { result: "lost" };   // the trade stays written down and is settled next time these two link up
    if (a.t === "tcancel" || a.id !== id) { dropTrade(id); MR.save(); return { result: "theycancel" }; }
    const fresh = G.dex[theirs.sp] !== 2, got = finishTrade(id); MR.save();
    return { result: "done", got, gave: mine, fresh };
  }

  // ---------- battles ----------
  function engine(o) {
    const B = MR.Battle.create({ kind: "link", foeTeam: o.theirs, party: o.mine });
    B.foeName = o.foeName || "Your friend"; B.link = { host: !!o.host };
    B.slots = o.host ? ["p", "f"] : ["f", "p"];   // end-of-turn effects run host first on both devices
    const E = { B, host: !!o.host, rng: rng(o.seed), round: 0, phase: "turn", over: null, resyncs: 0 };
    const team = (s) => (s === "p" ? B.party : B.foeTeam), cur = (s) => (s === "p" ? B.meIdx : B.foeIdx), mon = (s) => team(s)[cur(s)];
    const H = o.host ? "p" : "f", Gs = o.host ? "f" : "p", toHG = (s) => (s === H ? "h" : s === Gs ? "g" : s), fromHG = (s) => (s === "h" ? H : s === "g" ? Gs : s);
    E.team = team; E.mon = mon; E.cur = cur;
    E.needs = (s) => { if (E.over) return false; if (E.phase === "turn") return true; return mon(s).hp <= 0 && team(s).some((m) => m.hp > 0); };
    E.legal = (s, a) => {
      if (!a || typeof a !== "object") return false;
      if (!E.needs(s)) return a.type === "none";
      const t = team(s), c = cur(s), okSwitch = Number.isInteger(a.i) && t[a.i] && t[a.i].hp > 0 && a.i !== c;
      if (E.phase === "rep") return a.type === "switch" && !!okSwitch;
      if (a.type === "forfeit") return true;
      if (a.type === "switch") return !!okSwitch;
      if (a.type === "move") { const m = mon(s); if (a.idx === "struggle") return !m.moves.some((x) => x.pp > 0); return Number.isInteger(a.idx) && !!m.moves[a.idx] && m.moves[a.idx].pp > 0; }
      return false;
    };
    E.fallback = (s) => {
      if (!E.needs(s)) return { type: "none" };
      if (E.phase === "rep") return { type: "switch", i: team(s).findIndex((m) => m.hp > 0) };
      const m = mon(s), i = m.moves.findIndex((x) => x.pp > 0); return i >= 0 ? { type: "move", idx: i } : { type: "move", idx: "struggle" };
    };
    // plays one round on this device; mine/theirs are this player's and the other player's choices
    E.resolve = (mine, theirs) => {
      if (E.over) return [];
      mine = E.legal("p", mine) ? mine : E.fallback("p"); theirs = E.legal("f", theirs) ? theirs : E.fallback("f");
      const ev = [], order = E.host ? [["p", mine], ["f", theirs]] : [["f", theirs], ["p", mine]];
      E.round++;
      withRng(E.rng, () => {
        if (E.phase === "turn") {
          const ff = order.filter(([, a]) => a.type === "forfeit").map(([s]) => s);
          if (ff.length) { E.over = ff.length === 2 ? "draw" : ff[0] === "p" ? "lose" : "win"; ff.forEach((s) => ev.push({ t: "forfeit", side: s })); return; }
        }
        for (const [s, a] of order) if (a.type === "switch") { MR.Battle.switchIn(B, s, a.i); ev.push({ t: "switch", side: s, i: a.i, hp: mon(s).hp }); }
        if (E.phase === "turn") {
          const mv = (a) => (a.type === "move" ? { type: "move", idx: a.idx } : { type: "none" });
          for (const e of MR.Battle.runTurn(B, mv(mine), mv(theirs))) ev.push(e);
        }
      });
      if (!E.over) {
        const out = (s) => !team(s).some((m) => m.hp > 0);
        if (out("p") && out("f")) E.over = "draw"; else if (out("p")) E.over = "lose"; else if (out("f")) E.over = "win";
        else E.phase = mon("p").hp <= 0 || mon("f").hp <= 0 ? "rep" : "turn";
      }
      return ev;
    };
    // the battle state, written from the host's side so both devices write the same thing
    const monState = (m) => ({ lvl: m.lvl, stage: m.stage, stats: m.stats, hp: m.hp, status: m.status || null, sleep: m.sleep || 0, moves: m.moves.map((x) => [x.id, x.pp]) });
    const volState = (v) => Object.assign({}, v, { leechBy: v.leechBy ? toHG(v.leechBy) : null });
    E.snapshot = () => ({ turn: B.turn, round: E.round, phase: E.phase, weather: B.weather ? Object.assign({}, B.weather) : null, rng: E.rng.state(), first: B._first ? toHG(B._first) : null,
      h: { team: team(H).map(monState), cur: cur(H), vol: volState(B.vol[H]) }, g: { team: team(Gs).map(monState), cur: cur(Gs), vol: volState(B.vol[Gs]) } });
    E.hash = () => hash(JSON.stringify(E.snapshot()));
    E.apply = (S) => {
      for (const [k, s] of [["h", H], ["g", Gs]]) {
        const src = S[k], t = team(s);
        src.team.forEach((ms, i) => { const m = t[i]; if (!m) return; Object.assign(m, { lvl: ms.lvl, stage: ms.stage, stats: Object.assign({}, ms.stats), hp: ms.hp, status: ms.status, sleep: ms.sleep }); m.moves = ms.moves.map(([id, pp]) => ({ id, pp })); });
        if (s === "p") B.meIdx = src.cur; else B.foeIdx = src.cur;
        B.vol[s] = Object.assign(MR.Battle.newVol(), src.vol, { st: Object.assign({}, src.vol.st), leechBy: src.vol.leechBy ? fromHG(src.vol.leechBy) : undefined });
      }
      B.turn = S.turn; E.round = S.round; E.phase = S.phase; B.weather = S.weather ? Object.assign({}, S.weather) : null; E.rng.set(S.rng); B._first = S.first ? fromHG(S.first) : undefined;
      E.resyncs++;
    };
    return E;
  }

  // Sets up a link battle: both send their teams, the host sends the seed. Returns the engine, or null.
  async function battleSetup(S, k) {
    const G = MR.G;
    const mineP = G.party.map(pack), seed = S.host ? Math.floor(Math.random() * 2 ** 32) : 0;
    S.send(Object.assign({ t: "team", k, team: mineP }, S.host ? { seed, level: RULES.level } : {}));
    const o = await S.next((x) => x.t === "team" && x.k === k, 20000);
    if (!o) return null;
    const level = S.host ? RULES.level : o.level, sd = S.host ? seed : o.seed >>> 0;
    const mine = battleTeam(mineP, level), theirs = battleTeam(o.team, level);
    if (!mine || !theirs) return null;
    for (const m of theirs) MR.seen(m.sp);
    return engine({ mine, theirs, host: S.host, seed: sd, foeName: S.peer.name });
  }
  // One round over the link: send this player's choice, get both back from the host, play it. Events, or null if the link dropped.
  async function round(S, E, act) {
    const n = E.round + 1;
    if (!E.host) {
      S.send({ t: "gact", n, act, h: E.hash() });
      const m = await S.next((x) => x.t === "bturn" && x.n === n);
      if (!m) return null;
      if (m.snap) E.apply(m.snap);
      return E.resolve(m.acts.g, m.acts.h);
    }
    const m = await S.next((x) => x.t === "gact" && x.n === n);
    if (!m) return null;
    const snap = m.h !== E.hash() ? E.snapshot() : undefined;
    S.send({ t: "bturn", n, acts: { h: act, g: m.act }, snap });
    return E.resolve(act, m.act);
  }

  // ---------- the native connection (iPhone/iPad app) ----------
  // Wraps NearbyPlugin: who's nearby, invitations, and the one open link (as a transport for Session).
  const Nearby = {
    on: false, peers: new Map(), invites: [], link: null, error: null, changed: 0,
    available() { const C = MR.native && MR.native(); return !!(C && C.nativeCallback && MR.BUILD && MR.BUILD.touch); },
    _listen() {
      if (this._listening) return; this._listening = true;
      try { globalThis.Capacitor.nativeCallback("Nearby", "listen", {}, (d) => { if (d) this._ev(d); }); } catch (e) { this._listening = false; }
    },
    _ev(d) {
      if (d.type === "found") this.peers.set(d.key, { key: d.key, name: clean(d.name, 12) || "Forager", v: d.version });
      else if (d.type === "lost") this.peers.delete(d.key);
      else if (d.type === "invite") this.invites.push({ key: d.key, name: clean(d.name, 12) || "Forager" });
      else if (d.type === "connected") {
        const tr = { open: true, key: d.key, name: clean(d.name, 12) || "Forager", onMessage: null, onClose: null, inbox: [],
          send: (s) => MR.nativeCall("Nearby", "send", { data: s }), close: () => { tr.open = false; MR.nativeCall("Nearby", "disconnect", {}); } };
        this.link = tr;
      } else if (d.type === "disconnected") { const tr = this.link; if (tr && (!d.key || d.key === tr.key)) { this.link = null; tr.open = false; if (tr.onClose) tr.onClose(); } else this.dropped = d.key; }
      else if (d.type === "data") { const tr = this.link; if (tr) { if (tr.onMessage) tr.onMessage(d.data); else tr.inbox.push(d.data); } }
      else if (d.type === "error") this.error = String(d.message || "Nearby play couldn't start.");
      this.changed++;
    },
    async start(name) {
      this._listen(); this.peers.clear(); this.invites = []; this.link = null; this.error = null; this.changed++;
      const r = await MR.nativeCall("Nearby", "start", { name: clean(name, 12) || "Forager", version: String(PROTO) });
      this.on = !!r; return this.on;
    },
    invite(key) { return MR.nativeCall("Nearby", "invite", { key }); },
    answer(key, accept) { return MR.nativeCall("Nearby", "answer", { key, accept: !!accept }); },
    async stop() { this.on = false; this.link = null; this.peers.clear(); this.invites = []; await MR.nativeCall("Nearby", "stop", {}); },
  };

  // ---------- two browser tabs on one computer (dev builds and test previews only) ----------
  // Same shape as Nearby, over a BroadcastChannel, so the NEARBY screens and link battles can be tried without two iPhones.
  const Local = {
    on: false, peers: new Map(), invites: [], link: null, error: null, changed: 0,
    available() { return typeof BroadcastChannel !== "undefined" && !!((MR.BUILD && MR.BUILD.debug) || MR.LINK_LOCAL); },
    _post(o) { if (this.ch) this.ch.postMessage(Object.assign({ from: this.key }, o)); },
    async start(name) {
      await this.stop();
      this.key = nonce(); this.name = clean(name, 12) || "Forager"; this.peers.clear(); this.invites = []; this.link = null; this.changed++;
      this.ch = new BroadcastChannel("mushrush-nearby"); this.seen = new Map();
      this.ch.onmessage = (e) => this._msg(e.data || {});
      const beat = () => { if (!this.link) this._post({ type: "here", name: this.name });
        const now = Date.now(); for (const [k, t] of this.seen) if (now - t > 6000) { this.seen.delete(k); if (this.peers.delete(k)) this.changed++; } };
      beat(); this.timer = setInterval(beat, 1500); this.on = true; return true;
    },
    _msg(d) {
      if (!d.from || d.from === this.key || (d.to && d.to !== this.key)) return;
      if (d.type === "here") { this.seen.set(d.from, Date.now()); if (!this.peers.has(d.from)) { this.peers.set(d.from, { key: d.from, name: clean(d.name, 12) || "Forager" }); this.changed++; } }
      else if (d.type === "invite" && !this.link) { this.invites.push({ key: d.from, name: clean(d.name, 12) || "Forager" }); this.changed++; }
      else if (d.type === "answer") { if (d.accept && !this.link) this._open(d.from, d.name); else { this.dropped = d.from; this.changed++; } }
      else if (d.type === "data" && this.link && this.link.key === d.from) { if (this.link.onMessage) this.link.onMessage(d.data); else this.link.inbox.push(d.data); }
      else if (d.type === "bye" && this.link && this.link.key === d.from) { const tr = this.link; this.link = null; tr.open = false; if (tr.onClose) tr.onClose(); this.changed++; }
    },
    _open(key, name) {
      const tr = { open: true, key, name: clean(name, 12) || "Forager", onMessage: null, onClose: null, inbox: [],
        send: (s) => this._post({ type: "data", to: key, data: s }),
        close: () => { if (!tr.open) return; tr.open = false; this._post({ type: "bye", to: key }); if (this.link === tr) this.link = null; setTimeout(() => tr.onClose && tr.onClose(), 0); } };
      this.link = tr; this.changed++;
    },
    invite(key) { this._post({ type: "invite", to: key, name: this.name }); return Promise.resolve(true); },
    answer(key, accept) { this._post({ type: "answer", to: key, accept: !!accept, name: this.name }); if (accept) { const p = this.peers.get(key); this._open(key, p ? p.name : ""); } return Promise.resolve(true); },
    async stop() { if (this.link) this.link.close(); if (this.timer) clearInterval(this.timer); if (this.ch) this.ch.close(); this.ch = null; this.timer = null; this.on = false; this.link = null; this.peers.clear(); this.invites = []; },
  };
  // the connection this device can use: the app's, or two browser tabs in dev builds; null on the student website
  const nearby = () => (Nearby.available() ? Nearby : Local.available() ? Local : null);

  return { nearby, Local, PROTO, RULES, rng, withRng, hash, pack, unpack, battleTeam, fakePair, Session, trade, cantTrade, finishTrade, dropTrade, isLegend, engine, battleSetup, round, Nearby, clean };
})();
