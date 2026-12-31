// Gen 3-lite battle rules. Pure logic: produces an event list the battle scene animates.
// Difficulty knobs (Build 3: Tom wants battles easy and fast-levelling so the focus stays on the science).
MR.BAL = { xpMult: 2.5, foeAcc: 0.5 };
// Events: {t:'msg',s} {t:'use',side,move} {t:'dmg',side,hp,eff,crit} {t:'heal',side,hp} {t:'status',side}
//         {t:'stat',side,up} {t:'faint',side} {t:'weather',w} {t:'miss',side}
MR.Battle = (() => {
  const STAGE = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s));
  const ACCSTAGE = (s) => (s >= 0 ? (3 + s) / 3 : 3 / (3 - s));
  const newVol = () => ({ st: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 }, confuse: 0, leech: false, flinch: false, protect: false, protectChain: 0, toxN: 1, haunt: 0, lastMove: null });

  function create(opts) {
    // opts: {kind:'wild'|'trainer', foeTeam:[mon], trainer, party (array ref)}
    const B = {
      kind: opts.kind, trainer: opts.trainer || null, foeTeam: opts.foeTeam, foeIdx: 0,
      party: opts.party, meIdx: Math.max(0, opts.party.findIndex((m) => m.hp > 0)),
      weather: null, vol: { p: newVol(), f: newVol() }, participants: new Set(), runTries: 0, turn: 0, over: null,
    };
    if (opts.kind !== "link") (opts.foeTeam || []).forEach(MR.noFoeHeals);   // foes never heal themselves (20_state.js); a friend's mushrooms over the link keep their moves
    B.participants.add(B.meIdx);
    return B;
  }
  // Sides are "p" and "f". The finale's double battle (53b_scene_double.js) adds "p2" and "f2": a second player mushroom
  // and the second foe trainer's mushroom. B._tgt[side] picks which slot a move hits; single battles never set it.
  const mon = (B, side) => (side === "p" ? B.party[B.meIdx] : side === "f" ? B.foeTeam[B.foeIdx] : side === "p2" ? B.party[B.meIdx2] : B.foeTeam2[B.foeIdx2]);
  const other = (side) => (side[0] === "p" ? "f" : "p");
  const tgtOf = (B, side) => (B._tgt && B._tgt[side]) || other(side);
  const label = (B, side) => (side[0] === "p" ? MR.monName(mon(B, side)) : (B.kind === "wild" ? "the wild " : B.kind === "link" ? MR.poss(B.foeName || "Your friend") + " " : "the foe's ") + MR.monName(mon(B, side)));
  const Label = (B, side) => MR.cap(label(B, side));  // sentence-start form

  function effSpeed(B, side) {
    const m = mon(B, side); let s = m.stats.spe * STAGE(B.vol[side].st.spe);
    if (m.status === "PAR") s *= 0.5;
    return s;
  }

  // ---- damage ----
  function calcDamage(B, side, move, opts = {}) {
    const ts = opts.target || tgtOf(B, side), A = mon(B, side), D = mon(B, ts), va = B.vol[side], vd = B.vol[ts];
    const phys = move.cat === "P";
    let crit = !opts.noCrit && Math.random() < (opts.critRate || 1 / 16);
    let atkS = phys ? va.st.atk : va.st.spa, defS = phys ? vd.st.def : vd.st.spd;
    if (crit) { atkS = Math.max(0, atkS); defS = Math.min(0, defS); }
    let atk = (phys ? A.stats.atk : A.stats.spa) * STAGE(atkS);
    const def = (phys ? D.stats.def : D.stats.spd) * STAGE(defS);
    if (phys && A.status === "DRY") atk *= 0.5;
    let pow = move.pow;
    if (move.eff.rainBoost && B.weather && B.weather.w === "RAIN") pow *= move.eff.rainBoost;
    let dmg = Math.floor(Math.floor((Math.floor((2 * A.lvl) / 5) + 2) * pow * atk / def) / 50) + 2;
    if (B.weather && move.type) {
      const W = MR.WEATHER[B.weather.w];
      if (W.boost[move.type]) dmg = Math.floor(dmg * W.boost[move.type]);
      if (W.nerf[move.type]) dmg = Math.floor(dmg * W.nerf[move.type]);
    }
    if (crit) dmg = Math.floor(dmg * 1.5);
    if (!opts.noRandom) dmg = Math.floor((dmg * MR.rint(85, 100)) / 100);
    if (move.type && MR.monTypes(A).includes(move.type)) dmg = Math.floor(dmg * 1.5);
    const eff = MR.typeEff(move.type, MR.monTypes(D));
    dmg = Math.floor(dmg * eff);
    if (eff > 0) dmg = Math.max(1, dmg);
    return { dmg, eff, crit };
  }

  // ---- status helpers ----
  function canStatus(B, side, st) {
    const m = mon(B, side), types = MR.monTypes(m);
    if (m.status || m.hp <= 0) return false;
    if ((st === "PSN" || st === "TOX") && types.includes("TOXIN")) return false;
    if (st === "DRY" && types.includes("EMBER")) return false;
    if (st === "DRY" && types.includes("JELLY") && B.weather && B.weather.w === "RAIN") return false;
    return true;
  }
  function inflict(B, side, st, ev, quietFail) {
    const m = mon(B, side);
    if (!canStatus(B, side, st)) { if (!quietFail) ev.push({ t: "msg", s: m.status === st ? `${Label(B, side)} is already ${MR.STATUS[st].long}!` : "But it failed!" }); return false; }
    m.status = st;
    if (st === "SLP") m.sleep = MR.rint(1, 3);
    if (st === "TOX") B.vol[side].toxN = 1;
    ev.push({ t: "status", side }); ev.push({ t: "msg", s: `${Label(B, side)} is ${MR.STATUS[st].long}!` });
    return true;
  }
  function statChange(B, side, changes, ev, quietFail) {
    const v = B.vol[side]; let any = false;
    for (const [k, d] of Object.entries(changes)) {
      if (!(k in v.st) || !d) continue;
      const before = v.st[k]; v.st[k] = MR.clamp(before + d, -6, 6);
      const nm = { atk: "Attack", def: "Defense", spa: "Sp. Atk", spd: "Sp. Def", spe: "Speed", acc: "accuracy", eva: "evasion" }[k];
      if (v.st[k] === before) { if (!quietFail) ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} ${nm} won't go ${d > 0 ? "higher" : "lower"}!` }); continue; }
      any = true; ev.push({ t: "stat", side, up: d > 0 });
      ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} ${nm} ${d > 0 ? (d > 1 ? "rose sharply" : "rose") : (d < -1 ? "harshly fell" : "fell")}!` });
    }
    return any;
  }
  function heal(B, side, amt, ev) {
    const m = mon(B, side); if (m.hp >= m.stats.hp) { ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} HP is full!` }); return; }
    m.hp = Math.min(m.stats.hp, m.hp + Math.max(1, amt)); ev.push({ t: "heal", side, hp: m.hp }); ev.push({ t: "msg", s: `${Label(B, side)} regained health!` });
  }
  function damage(B, side, amt, ev, extra = {}) {
    const m = mon(B, side); m.hp = Math.max(0, m.hp - amt);
    ev.push(Object.assign({ t: "dmg", side, hp: m.hp }, extra));
  }

  // ---- using a move ----
  function useMove(B, side, mi, ev) {
    const A = mon(B, side), tside = tgtOf(B, side), D = mon(B, tside), va = B.vol[side];
    if (A.hp <= 0) return;
    // can it act?
    if (A.status === "SLP") {
      A.sleep = (A.sleep || 1) - 1;
      if (A.sleep > 0) { ev.push({ t: "msg", s: `${Label(B, side)} is fast asleep.` }); return; }
      A.status = null; ev.push({ t: "status", side }); ev.push({ t: "msg", s: `${Label(B, side)} woke up!` });
    }
    if (A.status === "FRZ") {
      if (Math.random() < 0.2) { A.status = null; ev.push({ t: "status", side }); ev.push({ t: "msg", s: `${Label(B, side)} thawed out!` }); }
      else { ev.push({ t: "msg", s: `${Label(B, side)} is frozen solid!` }); return; }
    }
    if (va.flinch) { va.flinch = false; ev.push({ t: "msg", s: `${Label(B, side)} flinched!` }); return; }
    if (A.status === "PAR" && Math.random() < 0.25) { ev.push({ t: "msg", s: `${Label(B, side)} is paralyzed! It can't move!` }); return; }
    if (va.confuse > 0) {
      va.confuse--;
      if (va.confuse === 0) ev.push({ t: "msg", s: `${Label(B, side)} snapped out of confusion!` });
      else {
        ev.push({ t: "msg", s: `${Label(B, side)} is confused!` });
        if (Math.random() < 1 / 3) {
          const self = Math.max(1, Math.floor(Math.floor((Math.floor((2 * A.lvl) / 5) + 2) * 40 * A.stats.atk / A.stats.def) / 50) + 2);
          ev.push({ t: "msg", s: "It hurt itself in its confusion!" }); damage(B, side, self, ev, { self: true });
          if (A.hp <= 0) faint(B, side, ev);
          return;
        }
      }
    }
    // choose move (struggle if no PP)
    let mv, slot = null;
    if (mi === "struggle" || !A.moves.some((s) => s.pp > 0)) mv = MR.MOVES.struggle;
    else { slot = A.moves[mi]; mv = MR.MOVES[slot.id]; slot.pp = Math.max(0, slot.pp - 1); }
    va.lastMove = mv.id;
    ev.push({ t: "msg", s: `${Label(B, side)} used ${mv.name}!` });
    ev.push({ t: "use", side, move: mv.id });

    const e = mv.eff, targetsFoe = mv.cat !== "X" || !!(e.status || e.leech || e.confuse || (e.stat && e.stat.target === "foe"));
    if (!e.protect) va.protectChain = 0;
    if (targetsFoe && D.hp <= 0) { ev.push({ t: "msg", s: "But there was no target..." }); return; }
    if (targetsFoe && B.vol[tside].protect) { ev.push({ t: "msg", s: `${Label(B, tside)} protected itself!` }); return; }
    // accuracy
    // Wild and trainer mushrooms hit only half as often as their move's accuracy (MR.BAL.foeAcc): MushRush is a
    // learning game first, so battles stay forgiving. This also applies to the foe's never-miss moves.
    const accMul = side[0] === "f" && B.kind !== "link" ? MR.BAL.foeAcc : 1;   // link battles (22_link.js): two players, no handicap
    if (targetsFoe && (mv.acc || accMul < 1)) {
      const st = MR.clamp(va.st.acc - B.vol[tside].st.eva, -6, 6);
      if (Math.random() * 100 >= (mv.acc || 100) * accMul * ACCSTAGE(st)) { ev.push({ t: "miss", side }); ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} attack missed!` }); return; }
    }
    if (e.ohko) { // legendary signature moves: a one-hit KO that never misses and ignores types
      if (MR.SP[D.sp] && MR.SP[D.sp].noOhko) { ev.push({ t: "msg", s: `${Label(B, tside)} is too mighty to be knocked out in one hit!` }); return; }   // E.F. Radiotroph
      damage(B, tside, D.hp, ev, { eff: 1 }); ev.push({ t: "msg", s: "It's a one-hit KO!" });
      faint(B, tside, ev); return;
    }
    if (e.toOne) { // Hyphae Hammer: fixed outcome, ignores types
      if (D.hp <= 1) { ev.push({ t: "msg", s: "But it failed!" }); return; }
      damage(B, tside, D.hp - 1, ev, { eff: 1 }); ev.push({ t: "msg", s: `${Label(B, tside)} was hammered down to 1 HP!` }); return;
    }
    if (mv.cat !== "X") {
      const hits = e.multi ? MR.rint(e.multi[0], e.multi[1]) : 1; let total = 0, n = 0, last = null;
      for (let h = 0; h < hits && D.hp > 0; h++) {
        const r = calcDamage(B, side, mv); last = r;
        if (r.eff === 0) { ev.push({ t: "msg", s: `It doesn't affect ${label(B, tside)}...` }); return; }
        damage(B, tside, r.dmg, ev, { eff: r.eff, crit: r.crit }); total += r.dmg; n++;
        if (r.crit) ev.push({ t: "msg", s: "A critical hit!" });
      }
      if (last && last.eff > 1) ev.push({ t: "msg", s: "It's super effective!" });
      if (last && last.eff > 1 && side[0] === "p" && mv.type && MR.G && B.kind !== "link") {
        MR.G.stamps = MR.G.stamps || [];
        if (!MR.G.stamps.includes(mv.type)) { MR.G.stamps.push(mv.type); ev.push({ t: "msg", s: `FIELD NOTES: New ${MR.TYPES[mv.type].name} stamp! (${MR.G.stamps.length}/${Object.keys(MR.TYPES).length})` }); }
      }
      if (last && last.eff < 1) ev.push({ t: "msg", s: "It's not very effective..." });
      if (hits > 1) ev.push({ t: "msg", s: `Hit ${n} time${n > 1 ? "s" : ""}!` });
      if (e.drain && A.hp > 0) { const amt = Math.max(1, Math.floor(total * e.drain)); if (A.hp < A.stats.hp) { A.hp = Math.min(A.stats.hp, A.hp + amt); ev.push({ t: "heal", side, hp: A.hp }); ev.push({ t: "msg", s: `${Label(B, tside)} had its energy drained!` }); } }
      if (e.recoil) { const r = Math.max(1, Math.floor(total * e.recoil)); ev.push({ t: "msg", s: `${Label(B, side)} is hit with recoil!` }); damage(B, side, r, ev); }
      if (D.hp > 0) {
        if (e.status && Math.random() * 100 < (e.chance || 100)) inflict(B, tside, e.status, ev, true);
        if (e.stat && Math.random() * 100 < (e.stat.chance || 100)) {
          const ch = Object.assign({}, e.stat); delete ch.target; delete ch.chance;
          statChange(B, e.stat.target === "self" ? side : tside, ch, ev, true);
        }
        if (e.flinch && Math.random() * 100 < e.flinch && (B._acted ? !B._acted.has(tside) : side === B._first)) B.vol[tside].flinch = true;
        if (e.confuse && Math.random() * 100 < e.confuse && !B.vol[tside].confuse) { B.vol[tside].confuse = MR.rint(2, 5); ev.push({ t: "msg", s: `${Label(B, tside)} became confused!` }); }
      } else if (e.stat && e.stat.target === "self" && Math.random() * 100 < (e.stat.chance || 100)) {
        const ch = Object.assign({}, e.stat); delete ch.target; delete ch.chance; statChange(B, side, ch, ev, true);
      }
      if (D.hp <= 0) faint(B, tside, ev);
      if (A.hp <= 0) faint(B, side, ev);
      return;
    }
    // status moves
    if (e.haunt) { // Haunted Spores: overrides any status, 3 turns of sleep, halves HP each turn
      if (D.hp <= 0) { ev.push({ t: "msg", s: "But it failed!" }); return; }
      D.status = "SLP"; D.sleep = e.haunt + 1; B.vol[tside].haunt = e.haunt;
      ev.push({ t: "status", side: tside }); ev.push({ t: "msg", s: `Ghostly spores swirl around ${label(B, tside)}!` }); ev.push({ t: "msg", s: `${Label(B, tside)} fell into a haunted sleep!` });
    }
    if (e.healMissing) { const miss = A.stats.hp - A.hp; if (miss <= 0) ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} HP is full!` }); else heal(B, side, Math.floor(miss * e.healMissing), ev); }
    if (e.status) inflict(B, tside, e.status, ev);
    if (e.stat) { const ch = Object.assign({}, e.stat); delete ch.target; delete ch.chance; statChange(B, e.stat.target === "self" ? side : tside, ch, ev); }
    if (e.heal) heal(B, side, Math.floor(A.stats.hp * (e.healRain && B.weather && B.weather.w === "RAIN" ? e.healRain : e.heal)), ev);
    if (e.weather) {
      if (B.weather && B.weather.w === e.weather) ev.push({ t: "msg", s: "But it failed!" });
      else { B.weather = { w: e.weather, turns: 5 }; ev.push({ t: "weather", w: e.weather }); ev.push({ t: "msg", s: MR.WEATHER[e.weather].start }); }
    }
    if (e.leech) {
      if (B.vol[tside].leech) ev.push({ t: "msg", s: "But it failed!" });
      else { B.vol[tside].leech = true; B.vol[tside].leechBy = side; ev.push({ t: "msg", s: `Hyphae spread into ${label(B, tside)}!` }); }
    }
    if (e.confuse) {
      if (B.vol[tside].confuse) ev.push({ t: "msg", s: `${Label(B, tside)} is already confused!` });
      else { B.vol[tside].confuse = MR.rint(2, 5); ev.push({ t: "msg", s: `${Label(B, tside)} became confused!` }); }
    }
    if (e.protect) {
      const chance = Math.pow(0.5, va.protectChain);
      if (Math.random() < chance) { va.protect = true; va.protectChain++; ev.push({ t: "msg", s: `${Label(B, side)} braced itself!` }); }
      else { va.protectChain = 0; ev.push({ t: "msg", s: "But it failed!" }); }
    }
  }

  function faint(B, side, ev) {
    if (ev.some((x) => x.t === "faint" && x.side === side && x._uid === mon(B, side).uid)) return;
    ev.push({ t: "faint", side, _uid: mon(B, side).uid });
    ev.push({ t: "msg", s: `${Label(B, side)} wilted!` });
  }

  // ---- order & turn ----
  function order(B, pAct, fAct) {
    const pri = (a) => (a.type === "move" ? (a.idx === "struggle" ? 0 : MR.MOVES[mon(B, a.side).moves[a.idx].id].pri) : 6);
    const pa = Object.assign({ side: "p" }, pAct), fa = Object.assign({ side: "f" }, fAct);
    const pp = pri(pa), fp = pri(fa);
    if (pp !== fp) return pp > fp ? [pa, fa] : [fa, pa];
    if (pa.type !== "move") return B.link && !B.link.host ? [fa, pa] : [pa, fa];
    const ps = effSpeed(B, "p"), fs = effSpeed(B, "f");
    if (ps !== fs) return ps > fs ? [pa, fa] : [fa, pa];
    if (B.link) return (Math.random() < 0.5) === B.link.host ? [pa, fa] : [fa, pa];   // link battles: the same roll means the same side on both devices
    return Math.random() < 0.5 ? [pa, fa] : [fa, pa];
  }

  // Runs one turn of moves (player action already handled for switch/item/catch/run by the scene).
  // pAct/fAct: {type:'move', idx} or {type:'none'}
  function runTurn(B, pAct, fAct) {
    const ev = []; B.turn++;
    for (const k in B.vol) if (B.vol[k]) B.vol[k].protect = false;
    const acts = order(B, pAct, fAct);
    B._first = acts[0].side;
    for (const a of acts) {
      if (B.over) break;
      if (a.type === "move" && mon(B, a.side).hp > 0) useMove(B, a.side, a.idx, ev);
      if (mon(B, "p").hp <= 0 || mon(B, "f").hp <= 0) break;
    }
    B.vol.p.flinch = false; B.vol.f.flinch = false;
    endOfTurn(B, ev);
    return ev;
  }

  function endOfTurn(B, ev) {
    // weather
    if (B.weather) {
      const W = MR.WEATHER[B.weather.w];
      B.weather.turns--;
      if (B.weather.turns <= 0) { ev.push({ t: "msg", s: W.end }); B.weather = null; ev.push({ t: "weather", w: null }); }
      else {
        ev.push({ t: "msg", s: W.tick });
        if (B.weather.w === "FROST") for (const side of B.slots || ["p", "f"]) {
          const m = mon(B, side); if (!m || m.hp <= 0 || MR.monTypes(m).some((t) => W.chipImmune.includes(t))) continue;
          ev.push({ t: "msg", s: `${Label(B, side)} is stung by the frost!` }); damage(B, side, Math.max(1, Math.floor(m.stats.hp / 16)), ev);
          if (m.hp <= 0) faint(B, side, ev);
        }
      }
    }
    for (const side of B.slots || ["p", "f"]) {
      const m = mon(B, side), v = B.vol[side]; if (!m || m.hp <= 0) continue;
      if (m.status === "PSN") { ev.push({ t: "msg", s: `${Label(B, side)} is hurt by poison!` }); damage(B, side, Math.max(1, Math.floor(m.stats.hp / 8)), ev); }
      if (m.status === "TOX") { ev.push({ t: "msg", s: `${Label(B, side)} is hurt by poison!` }); damage(B, side, Math.max(1, Math.floor((m.stats.hp * v.toxN) / 16)), ev); v.toxN = Math.min(15, v.toxN + 1); }
      if (v.haunt > 0) {
        if (m.status !== "SLP") v.haunt = 0;
        else { v.haunt--; const amt = Math.floor(m.hp / 2); if (amt > 0) { ev.push({ t: "msg", s: `The haunting spores drain ${label(B, side)}!` }); damage(B, side, amt, ev); } }
      }
      if (m.status === "DRY") { ev.push({ t: "msg", s: `${Label(B, side)} is hurt by drying out!` }); damage(B, side, Math.max(1, Math.floor(m.stats.hp / 16)), ev); }
      if (m.hp > 0 && v.leech) {
        const ls = v.leechBy && mon(B, v.leechBy) && mon(B, v.leechBy).hp > 0 ? v.leechBy : other(side), o = mon(B, ls); const amt = Math.max(1, Math.floor(m.stats.hp / 8));
        ev.push({ t: "msg", s: `${MR.poss(Label(B, side))} health is sapped by hyphae!` }); damage(B, side, Math.min(amt, m.hp), ev);
        if (o.hp > 0 && o.hp < o.stats.hp) { o.hp = Math.min(o.stats.hp, o.hp + amt); ev.push({ t: "heal", side: ls, hp: o.hp }); }
      }
      if (m.hp <= 0) faint(B, side, ev);
    }
  }

  // ---- AI ----
  function chooseFoeMove(B) {
    const F = mon(B, "f"), P = mon(B, "p");
    const usable = F.moves.map((s, i) => ({ s, i })).filter((o) => o.s.pp > 0);
    if (!usable.length) return { type: "move", idx: "struggle" };
    if (B.kind === "wild") {   // wild mushrooms pick at random, but skip a move that would do nothing (a stat already maxed, a status already set)
      const useless = (o) => { const e = MR.MOVES[o.s.id].eff || {}; if (MR.MOVES[o.s.id].cat !== "X") return false;
        if (e.stat && e.stat.target === "self") return Object.entries(e.stat).filter(([k, d]) => typeof d === "number" && k !== "chance").every(([k, d]) => (d > 0 ? B.vol.f.st[k] >= 6 : B.vol.f.st[k] <= -6));
        if (e.status) return !!(P.status || !canStatus(B, "p", e.status));
        if (e.heal || e.healMissing) return F.hp >= F.stats.hp;
        if (e.weather) return !!(B.weather && B.weather.w === e.weather);
        if (e.leech) return !!B.vol.p.leech;
        if (e.confuse) return !!B.vol.p.confuse;
        return false; };
      const ok = usable.filter((o) => !useless(o));
      return { type: "move", idx: MR.pick(ok.length ? ok : usable).i };
    }
    let best = null, bestScore = -1;
    for (const { s, i } of usable) {
      const mv = MR.MOVES[s.id]; let score;
      if (mv.cat === "X") {
        const e = mv.eff; score = 25;
        if (e.status && (P.status || !canStatus(B, "p", e.status))) score = 0;
        if (e.heal || e.healMissing) score = F.hp < F.stats.hp * 0.45 && ((B.aiHeals && B.aiHeals.get(F)) || 0) < 2 ? 90 : 0;   // at most two heals per mushroom, so a fight can't loop
        if (e.weather && B.weather && B.weather.w === e.weather) score = 0;
        if (e.leech && B.vol.p.leech) score = 0;
        if (e.confuse && B.vol.p.confuse) score = 0;
        if (e.protect) score = 10;
        if (e.stat && e.stat.target === "self" && Object.entries(e.stat).some(([k, d]) => typeof d === "number" && k !== "chance" && B.vol.f.st[k] >= 2)) score = 5;
      } else {
        const r = calcDamage(B, "f", mv, { noCrit: true, noRandom: true });
        score = (r.dmg / Math.max(1, P.hp)) * 100 * ((mv.acc || 100) / 100);
        if (r.dmg >= P.hp) score += 60;
      }
      score *= 0.85 + Math.random() * 0.3;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best !== null && ((MR.MOVES[F.moves[best].id].eff || {}).heal || (MR.MOVES[F.moves[best].id].eff || {}).healMissing)) { B.aiHeals = B.aiHeals || new Map(); B.aiHeals.set(F, (B.aiHeals.get(F) || 0) + 1); }
    return { type: "move", idx: best };
  }

  // ---- catching (Gen 3 formula) ----
  function tryCatch(B, itemId) {
    const m = mon(B, "f"), sp = MR.SP[m.sp], item = MR.ITEMS[itemId];
    if (item.rate >= 255) return { shakes: 3, caught: true };
    let a = ((3 * m.stats.hp - 2 * m.hp) * sp.catchRate * item.rate) / (3 * m.stats.hp);
    if (m.status === "SLP" || m.status === "FRZ") a *= 2; else if (m.status) a *= 1.5;
    a = Math.max(1, Math.floor(a));
    if (a >= 255) return { shakes: 3, caught: true };
    const b = Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / a)));
    let shakes = 0;
    for (let i = 0; i < 4; i++) { if (Math.floor(Math.random() * 65536) < b) shakes++; else break; }
    return { shakes: Math.min(shakes, 3), caught: shakes >= 4 };
  }
  function tryRun(B) {
    B.runTries++;
    const ps = mon(B, "p").stats.spe, fs = mon(B, "f").stats.spe;
    if (ps >= fs) return true;
    const F = ((ps * 128) / fs + 30 * B.runTries) % 256;
    return Math.random() * 256 < F;
  }
  function xpGain(B, foe) {
    const sp = MR.SP[foe.sp], base = sp.xp[foe.stage] || sp.xp[sp.xp.length - 1];
    return Math.max(1, Math.floor(((base * foe.lvl) / 7) * (B.kind === "trainer" ? 1.5 : 1) * MR.BAL.xpMult));
  }
  function switchIn(B, side, idx) {
    if (side === "p") { B.meIdx = idx; B.participants.add(idx); } else if (side === "p2") { B.meIdx2 = idx; B.participants.add(idx); }
    else if (side === "f2") B.foeIdx2 = idx; else { B.foeIdx = idx; if (!B.slots) B.participants = new Set([B.meIdx]); }
    B.vol[side] = newVol();
  }
  return { create, runTurn, chooseFoeMove, tryCatch, tryRun, xpGain, switchIn, calcDamage, mon, label, canStatus, inflict, newVol, useMove, endOfTurn, effSpeed };
})();
