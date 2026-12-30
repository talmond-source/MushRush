"""Extra instruments for the MushRush expansion music (Valley of the Kings, Alba, Paris, Tokyo, Transylvania).

All original synthesis code built on synth.py; nothing is sampled.
Oud, mandolin, harpsichord and cimbalom are Karplus-Strong strings with their own bodies and courses;
accordion is a pair (or trio) of detuned reeds; EP is a two-operator FM tine; darbuka, frame drum,
finger cymbals, water drips and a soft city drum kit round it out.
"""
import numpy as np

from synth import (SR, secs, mtof, lp, hp, bp, ks_string, additive, env_adsr, vibrato, supersaw_note)


class Strung:
    """Plucked/struck string with several slightly detuned courses and a body filter."""

    def __init__(self, t60=1.5, bright=0.5, pick=0.15, excite_lp=7000.0, body=None, courses=(0.0,), maxdur=3.5,
                 damp=0.06, octave=0.0, seed=0):
        self.cache = {}
        self.kw = dict(t60=t60, bright=bright, pick=pick, excite_lp=excite_lp)
        self.body = body
        self.courses = courses
        self.maxdur = maxdur
        self.damp = damp
        self.octave = octave
        self.seed = seed

    def _ks(self, f, seed):
        """ks_string rounds its delay line to whole samples; resample so the pitch lands exactly on f."""
        a = 0.5 + 0.45 * self.kw["bright"]
        N = max(2, int(round(SR / f - (1 - a))))
        f_act = SR / (N + 1 - a)
        r = f / f_act
        n = secs(self.maxdur)
        y = ks_string(f, self.maxdur * r + 0.05, seed=seed, **self.kw)
        return np.interp(np.arange(n) * r, np.arange(len(y)), y)

    def _render(self, m):
        x = np.zeros(secs(self.maxdur))
        for i, c in enumerate(self.courses):
            f = float(mtof(m)) * 2 ** (c / 1200)
            x += self._ks(f, self.seed + int(m * 10) + i * 7)
        if self.octave:
            x += self.octave * self._ks(float(mtof(m + 12)), self.seed + int(m * 10) + 99)
        if self.body:
            x = self.body(x)
        return x / (np.max(np.abs(x)) + 1e-9)

    def note(self, m, vel, dur):
        key = round(float(m), 2)
        if key not in self.cache:
            self.cache[key] = self._render(m)
        x = self.cache[key]
        off = secs(dur)
        dmp = secs(self.damp * 5)
        if off + dmp < len(x):
            y = x[: off + dmp].copy()
            y[off:] *= np.exp(-np.arange(dmp) / (self.damp * SR))
        else:
            y = x.copy()
        return y * vel


def oud_body(x):
    return lp(x, 3800) + 0.9 * bp(x, 90, 260) + 0.35 * bp(x, 500, 900)


def mandolin_body(x):
    return hp(x, 160) + 0.5 * bp(x, 700, 2600) + 0.2 * bp(x, 300, 500)


def harpsi_body(x):
    return hp(x, 120) + 0.35 * bp(x, 1800, 5000)


def cimbalom_body(x):
    return hp(x, 90) + 0.4 * bp(x, 250, 600) + 0.3 * bp(x, 2000, 6000)


def guitar_body2(x):
    return lp(x, 5000) + 0.5 * bp(x, 90, 220) + 0.25 * bp(x, 350, 600)


def make_oud(seed=1):
    return Strung(t60=1.1, bright=0.42, pick=0.14, excite_lp=5000, body=oud_body, courses=(-3.0, 3.0), maxdur=2.5,
                  damp=0.05, seed=seed)


def make_mandolin(seed=2):
    return Strung(t60=0.9, bright=0.78, pick=0.11, excite_lp=9000, body=mandolin_body, courses=(-4.0, 4.0), maxdur=2.0,
                  damp=0.04, seed=seed)


def make_harpsichord(seed=3):
    return Strung(t60=2.2, bright=0.93, pick=0.07, excite_lp=13000, body=harpsi_body, courses=(0.0,), octave=0.35,
                  maxdur=3.0, damp=0.03, seed=seed)


def make_cimbalom(seed=4):
    return Strung(t60=3.2, bright=0.7, pick=0.45, excite_lp=7000, body=cimbalom_body, courses=(-3.5, 0.0, 3.5),
                  maxdur=4.0, damp=0.5, seed=seed)


def make_guitar(seed=5):
    return Strung(t60=1.4, bright=0.6, pick=0.18, excite_lp=6000, body=guitar_body2, courses=(0.0,), maxdur=2.5,
                  damp=0.05, seed=seed)


def make_upright(seed=6):
    """Pizzicato upright bass."""
    return Strung(t60=1.2, bright=0.3, pick=0.25, excite_lp=1800, body=lambda x: lp(x, 1400) + 0.6 * bp(x, 50, 140),
                  courses=(0.0,), maxdur=2.0, damp=0.06, seed=seed)


def tremolo(inst, m, vel, beats, spb, rate=0.125, accent=1.0):
    """Mandolin/cimbalom tremolo: returns [(offset_beats, wave)] of repeated strikes filling `beats`."""
    out = []
    n = max(1, int(round(beats / rate)))
    for i in range(n):
        v = vel * (0.75 + 0.25 * (i % 2 == 0)) * (accent if i == 0 else 1.0) * (0.92 + 0.08 * np.sin(i))
        out.append((i * rate, inst.note(m, v, rate * spb * 1.3)))
    return out


class Accordion:
    """Free-reed voice: 2-3 detuned reeds (musette when wet=True), bellows swell, reed buzz."""

    def __init__(self, wet=False, bright=1.0, low_reed=0.35):
        self.cache = {}
        self.wet = wet
        self.bright = bright
        self.low = low_reed
        w = 0.18
        self.amps = [abs(np.sin(np.pi * k * w)) / k ** 0.75 for k in range(1, 50)]

    def note(self, m, vel, dur):
        key = (int(m), round(dur, 3), round(vel * 10) / 10)
        if key not in self.cache:
            env = env_adsr(dur, 0.035, 0.5, 0.88, 0.09)
            L = len(env)
            t = np.arange(L) / SR
            base = float(mtof(m))
            swell = 0.9 + 0.1 * np.sin(2 * np.pi * 0.7 * t)  # bellows
            fc = (900 + 2600 * self.bright * key[2]) * (0.85 + 0.15 * env)
            dets = (-11.0, 0.0, 12.0) if self.wet else (-3.0, 3.0)
            l = np.zeros(L)
            r = np.zeros(L)
            rng = np.random.default_rng(int(m) + 13)
            for i, d in enumerate(dets):
                x = additive(base * 2 ** (d / 1200), L, self.amps, fc=fc, order=2, rng=rng)
                gl, gr = (0.75, 0.45) if i % 2 == 0 else (0.45, 0.75)
                l += x * gl
                r += x * gr
            if self.low:
                x = additive(base / 2, L, self.amps[:20], fc=fc * 0.6, order=2, rng=rng)
                l += self.low * x
                r += self.low * x
            nz = bp(rng.standard_normal(L), base, min(base * 6, 12000)) * 0.03
            l = (l / len(dets) + nz) * env * swell
            r = (r / len(dets) + nz) * env * swell
            self.cache[key] = (np.tanh(1.2 * l), np.tanh(1.2 * r))
        return self.cache[key]


class EP:
    """Electric piano: FM tine with a warm body and gentle stereo tremolo."""

    def __init__(self, bright=1.0):
        self.cache = {}
        self.bright = bright

    def note(self, m, vel, dur):
        key = (int(m), round(dur, 2), round(vel * 10) / 10)
        if key not in self.cache:
            L = secs(min(dur + 1.0, 6.0))
            t = np.arange(L) / SR
            f = float(mtof(m))
            T = float(np.clip(3.0 * 2 ** (-(m - 60) / 24), 0.8, 5))
            idx = (1.6 * self.bright * key[2]) * np.exp(-t / 0.25) + 0.2
            mod = np.sin(2 * np.pi * f * t)
            car = np.sin(2 * np.pi * f * t + idx * mod)
            tine = 0.18 * key[2] * np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / 0.03)
            x = (car * (0.7 * np.exp(-t / T) + 0.3 * np.exp(-t / (T * 0.25))) + tine) * np.minimum(t / 0.002, 1)
            off = secs(dur)
            if off < L:
                x[off:] *= np.exp(-np.arange(L - off) / (0.12 * SR))
            trem = 0.5 + 0.5 * np.sin(2 * np.pi * 3.2 * t)
            self.cache[key] = (x * (0.75 + 0.25 * trem), x * (1.0 - 0.25 * trem))
        return self.cache[key]


class Hand:
    """Hand percussion: darbuka dum/tek/ka, frame drum, finger cymbals, shaker, clave, water drips."""

    def __init__(self, seed=21):
        r = np.random.default_rng(seed)

        def tl(d):
            return np.arange(secs(d)) / SR

        t = tl(0.5)
        f = 92 * (1 + 0.5 * np.exp(-t / 0.02))
        self.dum = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) + lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.01) * .3
        t = tl(0.12)
        self.tek = [(np.sin(2 * np.pi * 720 * t) * 0.35 + bp(r.standard_normal(len(t)), 1800, 7000)) * np.exp(-t / 0.018) * .55
                    for _ in range(3)]
        self.ka = [x * 0.55 for x in (lp(y, 4000) for y in self.tek)]
        t = tl(0.8)
        f = 70 * (1 + 0.3 * np.exp(-t / 0.03))
        self.frame = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.3) * .8 + bp(r.standard_normal(len(t)), 300, 2000) * np.exp(-t / 0.03) * .2
        t = tl(2.5)
        self.zill = sum(a * np.sin(2 * np.pi * fr * t + fr) * np.exp(-t / d)
                        for fr, a, d in ((2310, .5, 1.2), (3170, .35, .9), (4420, .25, .6), (6050, .12, .4))) * 0.45
        self.zill *= np.minimum(t / 0.001, 1)
        t = tl(0.18)
        self.shaker = [bp(r.standard_normal(len(t)), 4000, 11000) * np.minimum(t / 0.02, 1) * np.exp(-t / 0.05) * .3 for _ in range(4)]
        t = tl(0.08)
        self.clave = np.sin(2 * np.pi * 2500 * t) * np.exp(-t / 0.015) * .5
        self.drips = []
        for i in range(5):
            t = tl(0.35)
            f0 = 900 + 500 * i + r.uniform(-80, 80)
            f = f0 * (1 + 1.2 * (1 - np.exp(-t / 0.03)))  # rising "plink"
            self.drips.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) * .35)
        t = tl(0.6)
        self.snap = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.012) * .5


class SoftKit:
    """Soft, dusty city kit: round kick, rimshot/snare, closed hats."""

    def __init__(self, seed=31):
        r = np.random.default_rng(seed)

        def tl(d):
            return np.arange(secs(d)) / SR

        t = tl(0.45)
        f = 52 * (1 + 1.8 * np.exp(-t / 0.025))
        self.kick = np.tanh(1.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)) * .9
        t = tl(0.3)
        self.snare = [lp((np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04) * .5 + bp(r.standard_normal(len(t)), 1200, 6000)
                          * np.exp(-t / 0.09) * .6), 6000) for _ in range(3)]
        t = tl(0.1)
        self.rim = [(np.sin(2 * np.pi * 1500 * t) * 0.5 + bp(r.standard_normal(len(t)), 2000, 6000) * .5) * np.exp(-t / 0.01) * .5
                    for _ in range(2)]
        t = tl(0.08)
        self.hat = [lp(hp(r.standard_normal(len(t)), 7000), 11000) * np.exp(-t / 0.02) * .35 for _ in range(5)]
        t = tl(0.4)
        self.ohat = hp(r.standard_normal(len(t)), 6500) * np.exp(-t / 0.12) * .25


def choir(m, dur, a=1.0, r=1.5, seed=0, vowel=(700, 1200)):
    """'Aah' choir pad: detuned saws through two formant bands."""
    lft, rgt = supersaw_note(m, dur, voices=5, spread=9, a=a, r=r, vib=8, seed=seed)
    out = []
    for x in (lft, rgt):
        y = bp(x, vowel[0] * 0.75, vowel[0] * 1.3) + 0.7 * bp(x, vowel[1] * 0.85, vowel[1] * 1.2) + 0.25 * lp(x, 500)
        out.append(y)
    return out[0], out[1]


def organ(m, dur, a=0.05, r=0.4, bright=1.0):
    """Drawbar-ish pipe organ (8', 4', 2 2/3', 2') with a slow chorus."""
    env = env_adsr(dur, a, 1.0, 1.0, r, curve=4.0)
    L = len(env)
    t = np.arange(L) / SR
    f = float(mtof(m))
    x = np.zeros(L)
    for mult, amp in ((0.5, .5), (1, 1.0), (2, .6), (3, .35 * bright), (4, .3 * bright), (6, .12 * bright)):
        if f * mult < 14000:
            x += amp * np.sin(2 * np.pi * f * mult * t * (1 + 0.0008 * np.sin(2 * np.pi * 0.4 * t)))
    return x * env / 2.4
