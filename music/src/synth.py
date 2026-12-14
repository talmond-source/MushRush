"""MushRush music engine: offline synthesis of instruments, effects and mixing in numpy.

Everything here is original code. Instruments are built from additive and
band-limited oscillators; nothing is sampled.
"""
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

SR = 44100


def mtof(m):
    return 440.0 * 2.0 ** ((np.asarray(m, float) - 69.0) / 12.0)


def secs(x):
    return int(round(x * SR))


def pan_gains(p):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


# ---------------------------------------------------------------- buses
class Bus:
    def __init__(self, n):
        self.L = np.zeros(n)
        self.R = np.zeros(n)

    def add(self, x, start, pan=0.0, gain=1.0):
        self.add_stereo(x, x, start, pan, gain)

    def add_stereo(self, xl, xr, start, pan=0.0, gain=1.0):
        s = int(start)
        n = len(self.L)
        if s < 0:
            xl, xr, s = xl[-s:], xr[-s:], 0
        if s >= n:
            return
        e = min(n, s + len(xl))
        gl, gr = pan_gains(pan)
        self.L[s:e] += xl[: e - s] * gain * gl * np.sqrt(2)
        self.R[s:e] += xr[: e - s] * gain * gr * np.sqrt(2)

    def st(self):
        return np.stack([self.L, self.R])


# ---------------------------------------------------------------- helpers
def env_adsr(gate, a, d, s, r, curve=5.0):
    g = max(secs(gate), 1)
    A = max(secs(a), 1)
    R = max(secs(r), 1)
    t = np.arange(g, dtype=float)
    att = 0.5 - 0.5 * np.cos(np.pi * np.minimum(t / A, 1.0))
    dec = s + (1 - s) * np.exp(-np.maximum(t - A, 0) / max(d * SR, 1))
    env = att * dec
    rel = env[-1] * np.exp(-np.arange(R) / (R / curve)) * np.linspace(1, 0, R) ** 0.5
    return np.concatenate([env, rel])


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc, SR * 0.45) / (SR / 2), "low")
    return signal.lfilter(b, a, x, axis=-1)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x, axis=-1)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi, SR * 0.45) / (SR / 2)], "band")
    return signal.lfilter(b, a, x, axis=-1)


def saw_blep(f, n, ph0=0.0):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    dt = f / SR
    ph = (ph0 + np.cumsum(dt) - dt) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    x = ph[m] / dt[m]
    y[m] -= x + x - x * x - 1
    m = ph > 1 - dt
    x = (ph[m] - 1) / dt[m]
    y[m] -= x * x + x + x + 1
    return y


def additive(f, n, amps, fc=None, order=2, rng=None, maxf=15000.0):
    """Sum of harmonics k*f with amplitude amps[k-1], optional time-varying lowpass fc."""
    f = np.broadcast_to(np.asarray(f, float), (n,))
    cyc = np.cumsum(f) / SR
    f0 = float(np.max(f))
    lim = maxf
    if fc is not None:
        lim = min(maxf, 5.0 * float(np.max(fc)))
    rng = rng or np.random.default_rng(0)
    out = np.zeros(n)
    for k, a in enumerate(amps, start=1):
        if k * f0 > lim:
            break
        if a == 0:
            continue
        tone = np.sin(2 * np.pi * k * cyc + rng.uniform(0, 2 * np.pi))
        if fc is not None:
            g = 1.0 / np.sqrt(1.0 + (k * f / fc) ** (2 * order))
            out += a * g * tone
        else:
            out += a * tone
    return out


def vibrato(n, base_f, rate=5.2, cents=12.0, delay=0.3, ramp=0.4):
    t = np.arange(n) / SR
    depth = np.clip((t - delay) / ramp, 0, 1) * cents
    return base_f * 2 ** (depth * np.sin(2 * np.pi * rate * t) / 1200.0)


# ---------------------------------------------------------------- instruments
class Piano:
    """Soft felt-ish piano: inharmonic additive partials, two-stage decay, hammer noise."""

    def __init__(self, seed=1):
        self.cache = {}
        self.rng = np.random.default_rng(seed)

    def _render(self, m, vel):
        f0 = float(mtof(m))
        T1 = float(np.clip(4.0 * 2 ** (-(m - 60) / 20.0), 0.7, 9.0))
        L = secs(min(7.0, 2.6 * T1 + 0.3))
        t = np.arange(L) / SR
        B = 0.00012 * 2 ** ((m - 48) / 16.0)
        p = 2.7 - 1.1 * vel
        out = np.zeros(L)
        for k in range(1, 30):
            fk = k * f0 * np.sqrt(1 + B * k * k)
            if fk > 9000:
                break
            a = k ** -p * (0.25 + 0.75 * abs(np.sin(np.pi * k * 0.122)))
            Tk = T1 / (1.0 + 0.45 * (k - 1))
            dec = 0.62 * np.exp(-t / (Tk * 0.3)) + 0.38 * np.exp(-t / Tk)
            ph = self.rng.uniform(0, 2 * np.pi)
            tone = np.sin(2 * np.pi * fk * t + ph)
            if k <= 8:  # second string, a touch detuned -> gentle beating
                tone = 0.6 * tone + 0.4 * np.sin(2 * np.pi * fk * 1.00065 * t + ph * 1.7)
            out += a * dec * tone
        att = np.minimum(t / 0.003, 1.0)
        out *= att
        nz = self.rng.standard_normal(secs(0.03))
        nz = lp(nz, 2500 + 2000 * vel) * np.exp(-np.arange(len(nz)) / (0.005 * SR))
        out[: len(nz)] += nz * 0.04 * vel
        return out / 1.2

    def note(self, m, vel, dur):
        key = (int(m), round(vel * 10) / 10)
        if key not in self.cache:
            self.cache[key] = self._render(int(m), key[1])
        x = self.cache[key]
        off = secs(dur)
        damp = secs(0.35)
        if off + damp < len(x):
            y = x[: off + damp].copy()
            y[off:] *= np.exp(-np.arange(damp) / (0.07 * SR))
        else:
            y = x.copy()
        return y * (0.25 + 0.75 * vel) ** 1.4


class Glock:
    """Bar-mode additive bell (glockenspiel/celesta colour)."""

    def __init__(self):
        self.cache = {}

    def note(self, m, vel):
        if m not in self.cache:
            f0 = float(mtof(m))
            L = secs(2.2)
            t = np.arange(L) / SR
            out = np.zeros(L)
            for r, a, d in [(1, 1.0, 1.6), (2.756, 0.32, 0.5), (5.404, 0.12, 0.18), (8.933, 0.05, 0.07)]:
                if f0 * r < 16000:
                    out += a * np.exp(-t / d) * np.sin(2 * np.pi * f0 * r * t)
            out *= np.minimum(t / 0.0015, 1)
            self.cache[m] = out
        return self.cache[m] * vel


class Pluck:
    """Pulse-wave pluck with a snappy filter envelope (for arpeggios)."""

    def __init__(self, width=0.3):
        self.cache = {}
        self.w = width
        self.amps = [np.sin(np.pi * k * width) / k for k in range(1, 60)]

    def note(self, m, vel):
        key = (int(m), round(vel * 10) / 10)
        if key not in self.cache:
            L = secs(0.7)
            t = np.arange(L) / SR
            fc = 350 + 3800 * key[1] * np.exp(-t / 0.09)
            x = additive(float(mtof(m)), L, self.amps, fc=fc, rng=np.random.default_rng(m))
            env = np.minimum(t / 0.003, 1) * np.exp(-t / 0.22)
            self.cache[key] = x * env * 2.2
        return self.cache[key]


class Bass:
    """Warm synth bass: filtered saw + sine sub."""

    def __init__(self):
        self.cache = {}
        self.amps = [1.0 / k for k in range(1, 80)]

    def note(self, m, vel, dur):
        key = (int(m), round(dur, 3), round(vel * 10) / 10)
        if key not in self.cache:
            f0 = float(mtof(m))
            env = env_adsr(dur * 0.92, 0.004, 0.35, 0.75, 0.06)
            L = len(env)
            t = np.arange(L) / SR
            fc = 420 + 1100 * key[2] * np.exp(-t / 0.10)
            x = additive(f0, L, self.amps, fc=fc, rng=np.random.default_rng(int(m)))
            sub = np.sin(2 * np.pi * f0 * t)
            y = np.tanh(1.4 * (0.55 * x + 0.75 * sub)) * env
            self.cache[key] = y
        return self.cache[key]


class Lead:
    """Hopeful synth lead: two detuned band-limited saws, filter swell, delayed vibrato."""

    def __init__(self, bright=1.0):
        self.cache = {}
        self.amps = [1.0 / k for k in range(1, 70)]
        self.bright = bright

    def note(self, m, vel, dur):
        key = (int(m), round(dur, 3), round(vel * 10) / 10)
        if key not in self.cache:
            env = env_adsr(dur, 0.025, 0.5, 0.78, 0.28)
            L = len(env)
            t = np.arange(L) / SR
            base = float(mtof(m))
            fc = (1300 + 3400 * key[2] * self.bright * (np.minimum(t / 0.05, 1) * (0.6 + 0.4 * np.exp(-t / 0.35))))
            outs = []
            for i, det in enumerate((-6.0, 6.0)):
                f = vibrato(L, base * 2 ** (det / 1200.0), rate=5.3 + 0.2 * i)
                outs.append(additive(f, L, self.amps, fc=fc, order=2, rng=np.random.default_rng(int(m) * 3 + i)))
            # a soft sine an octave down adds body on small speakers
            body = 0.25 * np.sin(2 * np.pi * np.cumsum(vibrato(L, base / 2)) / SR)
            l = (outs[0] * 0.75 + outs[1] * 0.45 + body) * env
            r = (outs[1] * 0.75 + outs[0] * 0.45 + body) * env
            self.cache[key] = (l, r)
        return self.cache[key]


def supersaw_note(m, dur, voices=3, spread=9.0, a=0.6, r=1.2, vib=0.0, seed=0):
    """Detuned band-limited saws, returns (left, right)."""
    env = env_adsr(dur, a, 1.0, 1.0, r, curve=4.0)
    L = len(env)
    rng = np.random.default_rng(seed)
    base = float(mtof(m))
    left = np.zeros(L)
    right = np.zeros(L)
    dets = np.linspace(-spread, spread, voices)
    for i, d in enumerate(dets):
        f = base * 2 ** (d / 1200.0)
        if vib:
            f = vibrato(L, f, rate=4.8 + 0.3 * i, cents=vib, delay=0.2, ramp=0.6)
        x = saw_blep(f, L, rng.uniform())
        p = d / spread if spread else 0
        gl, gr = pan_gains(0.7 * p)
        left += x * gl
        right += x * gr
    return left * env / voices, right * env / voices


# ---------------------------------------------------------------- drums
class Drums:
    def __init__(self, seed=3):
        self.rng = np.random.default_rng(seed)
        r = self.rng
        self.kick = self._kick()
        self.snare = [self._snare(r) for _ in range(4)]
        self.clap = [self._clap(r) for _ in range(3)]
        self.hat = [self._hat(r, 0.035) for _ in range(6)]
        self.ohat = [self._hat(r, 0.28) for _ in range(2)]
        self.shaker = [self._shaker(r) for _ in range(4)]
        self.crash = self._crash(r)
        self.toms = {k: self._tom(f) for k, f in (("hi", 190), ("mid", 145), ("lo", 105))}

    def _kick(self):
        L = secs(0.6)
        t = np.arange(L) / SR
        f = 48 + 120 * np.exp(-t / 0.03)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
        click = hp(self.rng.standard_normal(L), 3000) * np.exp(-t / 0.003) * 0.3
        knock = np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.004) * 0.25
        return np.tanh(1.6 * (body + click + knock)) * 0.95

    def _snare(self, r):
        L = secs(0.45)
        t = np.arange(L) / SR
        f = 185 + 60 * np.exp(-t / 0.01)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07) * 0.6
        nz = bp(r.standard_normal(L), 1400, 9000) * np.exp(-t / 0.13) * 0.8
        return np.tanh(1.2 * (body + nz)) * 0.8

    def _clap(self, r):
        L = secs(0.4)
        t = np.arange(L) / SR
        nz = bp(r.standard_normal(L), 900, 4000)
        env = np.zeros(L)
        for off in (0.0, 0.011, 0.022):
            s = secs(off)
            env[s:] += np.exp(-np.arange(L - s) / (0.006 * SR)) * 0.6
        s = secs(0.03)
        env[s:] += np.exp(-np.arange(L - s) / (0.11 * SR))
        return nz * env * 0.7

    def _hat(self, r, dec):
        L = secs(dec * 5 + 0.02)
        t = np.arange(L) / SR
        # metallic: square cluster + noise
        met = np.zeros(L)
        for fr in (317, 465, 578, 821, 1006, 1253):
            met += np.sign(np.sin(2 * np.pi * fr * 1.7 * t + r.uniform(0, 6.28)))
        x = hp(0.5 * met / 6 + r.standard_normal(L), 7000, 4)
        return x * np.exp(-t / dec) * 0.35

    def _shaker(self, r):
        L = secs(0.12)
        t = np.arange(L) / SR
        x = bp(r.standard_normal(L), 4500, 12000)
        env = np.minimum(t / 0.012, 1) * np.exp(-np.maximum(t - 0.012, 0) / 0.035)
        return x * env * 0.3

    def _crash(self, r):
        L = secs(3.2)
        t = np.arange(L) / SR
        met = np.zeros(L)
        for fr in (420, 595, 727, 1043, 1316, 1690, 2217):
            met += np.sin(2 * np.pi * fr * 2.1 * t + r.uniform(0, 6.28) + 3 * np.sin(2 * np.pi * fr * 0.73 * t))
        x = hp(r.standard_normal(L) + 0.3 * met / 7, 3500, 2)
        x = lp(x, 13000)
        env = np.minimum(t / 0.002, 1) * (0.5 * np.exp(-t / 0.15) + 0.5 * np.exp(-t / 1.3))
        return x * env * 0.32

    def _tom(self, f0):
        L = secs(0.5)
        t = np.arange(L) / SR
        f = f0 * (1 + 0.5 * np.exp(-t / 0.02))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
        x += lp(self.rng.standard_normal(L), 3000) * np.exp(-t / 0.02) * 0.2
        return np.tanh(1.3 * x) * 0.75


def riser(dur, seed=5):
    L = secs(dur)
    t = np.arange(L) / SR
    r = np.random.default_rng(seed)
    nz = r.standard_normal(L)
    dark = lp(nz, 900)
    bright = hp(nz, 2500)
    w = (t / dur) ** 2
    return (dark * (1 - w) + bright * w) * (t / dur) ** 2.2 * 0.25


def reverse_cymbal(crash, dur):
    L = secs(dur)
    x = crash[:L][::-1].copy() if L <= len(crash) else np.pad(crash, (0, L - len(crash)))[::-1].copy()
    x *= np.linspace(0, 1, L) ** 1.5
    return x * 0.6


# ---------------------------------------------------------------- effects
def make_ir(t60=2.4, predelay=0.025, seed=11):
    r = np.random.default_rng(seed)
    n = secs(t60 * 1.1)
    t = np.arange(n) / SR
    env = 10 ** (-3 * t / t60)
    irs = []
    for ch in range(2):
        nz = r.standard_normal(n)
        dark = lp(nz, 3000)
        darker = lp(nz, 1200)
        w = np.clip(t / t60, 0, 1)
        x = (nz * np.exp(-t / 0.08) + dark * (1 - w) + darker * w) * env
        # a few early reflections
        for k in range(10):
            d = r.uniform(0.005, 0.07)
            x[secs(d)] += r.uniform(-0.6, 0.6) * (1 - d * 8)
        x = np.concatenate([np.zeros(secs(predelay)), x])
        x = hp(x, 180)
        irs.append(x)
    irs = np.stack(irs)
    return irs / np.sqrt(np.sum(irs ** 2) / 2)


def reverb(mono, ir):
    return np.stack([signal.oaconvolve(mono, ir[0])[: len(mono)], signal.oaconvolve(mono, ir[1])[: len(mono)]])


def pingpong(mono, delay_s, fb=0.42, repeats=7, tone=3500):
    n = len(mono)
    d = secs(delay_s)
    out = np.zeros((2, n))
    y = mono.copy()
    for i in range(1, repeats + 1):
        y = lp(y, tone, 1) * fb
        s = d * i
        if s >= n:
            break
        out[(i + 1) % 2, s:] += y[: n - s]
    return out


def sidechain_curve(n, kick_samples, depth=0.35, release=0.18):
    imp = np.zeros(n)
    for s in kick_samples:
        if 0 <= s < n:
            imp[s] = 1.0
    L = secs(release * 4)
    t = np.arange(L) / SR
    ker = np.minimum(t / 0.006, 1) * np.exp(-t / release)
    c = signal.oaconvolve(imp, ker)[:n]
    return 1 - depth * np.minimum(c, 1)


def active_rms_db(x, block=0.1):
    m = x.mean(axis=0) if x.ndim == 2 else x
    b = secs(block)
    nb = len(m) // b
    r = np.sqrt(np.mean(m[: nb * b].reshape(nb, b) ** 2, axis=1) + 1e-20)
    top = r.max()
    act = r[r > top * 10 ** (-30 / 20)]
    return 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-20)


def glue_comp(x, thresh_db=-16, ratio=2.0, win=0.05, smooth=0.15):
    m = np.sqrt(np.mean(x ** 2, axis=0))
    w = secs(win)
    rms = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, mode="same") + 1e-12)
    lvl = 20 * np.log10(rms)
    over = np.maximum(lvl - thresh_db, 0)
    gr = -over * (1 - 1 / ratio)
    s = secs(smooth)
    k = np.hanning(s)
    k /= k.sum()
    gr = np.convolve(gr, k, mode="same")
    return x * 10 ** (gr / 20)


def limiter(x, ceiling=0.89, look=0.006):
    peak = np.max(np.abs(x), axis=0)
    g = np.minimum(1.0, ceiling / np.maximum(peak, 1e-9))
    w = secs(look) | 1
    gm = minimum_filter1d(g, size=w, mode="nearest")
    k = np.hanning(w + 2)[1:-1]
    k /= k.sum()
    gs = np.convolve(gm, k, mode="same")
    y = x * gs
    return np.clip(y, -ceiling, ceiling)


def write_wav(path, x):
    import wave
    y = np.clip(x, -1, 1)
    pcm = (y.T * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ================================================================ instruments added for the area/battle themes
def ks_string(f, dur, t60=2.0, bright=0.5, pick=0.18, seed=0, excite_lp=6000.0):
    """Vectorised Karplus-Strong plucked string. bright in [0,1): loop filter weighting."""
    a = 0.5 + 0.45 * bright
    N = max(2, int(round(SR / f - (1 - a))))
    L = secs(dur)
    r = np.random.default_rng(seed)
    exc = r.uniform(-1, 1, N + 1)
    exc = lp(exc, excite_lp, 1)
    p = max(1, int(pick * N))
    exc = exc - np.roll(exc, p)  # pick position comb
    exc -= exc.mean()
    exc /= np.max(np.abs(exc)) + 1e-9
    g = 10 ** (-3.0 / (t60 * f))
    y = np.zeros(L + 2 * N + 2)
    y[: N + 1] = exc
    s = N + 1
    while s < len(y):
        e = min(s + N, len(y))
        k = e - s
        y[s:e] = g * (a * y[s - N: s - N + k] + (1 - a) * y[s - N - 1: s - N - 1 + k])
        s = e
    out = y[N + 1: N + 1 + L]
    return out


class Plucked:
    """Cached plucked-string instrument built on ks_string (banjo, guitars, zither)."""

    def __init__(self, t60=2.0, bright=0.5, pick=0.18, excite_lp=6000.0, body=None, maxdur=4.0, damp=0.08, seed=0):
        self.cache = {}
        self.kw = dict(t60=t60, bright=bright, pick=pick, excite_lp=excite_lp)
        self.body = body
        self.maxdur = maxdur
        self.damp = damp
        self.seed = seed

    def note(self, m, vel, dur):
        key = (round(float(m), 2),)
        if key not in self.cache:
            x = ks_string(float(mtof(m)), self.maxdur, seed=self.seed + int(m * 10), **self.kw)
            if self.body:
                x = self.body(x)
            x /= np.max(np.abs(x)) + 1e-9
            self.cache[key] = x
        x = self.cache[key]
        off = secs(dur)
        dmp = secs(self.damp * 5)
        if off + dmp < len(x):
            y = x[: off + dmp].copy()
            y[off:] *= np.exp(-np.arange(dmp) / (self.damp * SR))
        else:
            y = x.copy()
        return y * vel


def banjo_body(x):
    return hp(x, 180) + 0.6 * bp(x, 1500, 3500) + 0.25 * bp(x, 400, 700)


def guitar_body(x):
    return lp(x, 5500) + 0.5 * bp(x, 90, 220) + 0.2 * bp(x, 350, 600)


class Flute:
    """Breathy flute (alpine / dizi colours). membrane>0 adds the dizi buzz."""

    def __init__(self, membrane=0.0, breath=0.12):
        self.membrane = membrane
        self.breath = breath
        self.cache = {}

    def note(self, m, vel, dur, scoop=0.0):
        key = (int(m), round(dur, 3), round(vel * 10) / 10, scoop)
        if key not in self.cache:
            env = env_adsr(dur, 0.06, 0.4, 0.85, 0.12)
            L = len(env)
            t = np.arange(L) / SR
            base = float(mtof(m))
            f = vibrato(L, base, rate=5.0, cents=14, delay=0.25, ramp=0.5)
            if scoop:
                f = f * 2 ** (-scoop * np.exp(-t / 0.05) / 12)
            ph = 2 * np.pi * np.cumsum(f) / SR
            x = np.sin(ph) + 0.22 * np.sin(2 * ph + .3) + 0.08 * np.sin(3 * ph + 1) + 0.03 * np.sin(4 * ph)
            if self.membrane:
                buzz = np.tanh(3 * np.sin(ph)) - np.sin(ph)
                x += self.membrane * hp(buzz, 1500)
            r = np.random.default_rng(int(m))
            nz = bp(r.standard_normal(L), base * 0.8, min(base * 4, 15000)) * self.breath
            chiff = hp(r.standard_normal(L), 2000) * np.exp(-t / 0.03) * 0.15
            self.cache[key] = (x + nz * (0.6 + 0.4 * np.exp(-t / 0.2)) + chiff) * env * 0.6
        return self.cache[key] * vel


class Brass:
    """Horn-ish lead: brightness follows loudness."""

    def __init__(self, bright=1.0):
        self.cache = {}
        self.amps = [1.0 / k for k in range(1, 60)]
        self.bright = bright

    def note(self, m, vel, dur):
        key = (int(m), round(dur, 3), round(vel * 10) / 10)
        if key not in self.cache:
            env = env_adsr(dur, 0.07, 0.6, 0.8, 0.2)
            L = len(env)
            base = float(mtof(m))
            f = vibrato(L, base, rate=4.8, cents=9, delay=0.35, ramp=0.5)
            fc = 300 + 2600 * self.bright * key[2] * env ** 1.5
            x = additive(f, L, self.amps, fc=fc, order=2, rng=np.random.default_rng(int(m) + 77))
            self.cache[key] = x * env
        return self.cache[key] * 1.0


class Bell:
    """Church/tubular bell partials (hum, prime, minor third, fifth, nominal...)."""

    def __init__(self, length=6.0, bright=1.0):
        self.cache = {}
        self.length = length
        self.bright = bright

    def note(self, m, vel):
        if m not in self.cache:
            f0 = float(mtof(m))
            L = secs(self.length)
            t = np.arange(L) / SR
            out = np.zeros(L)
            parts = [(0.5, .5, 1.0), (1.0, .7, .55), (1.19, .45, .4), (1.5, .3, .3), (2.0, .55 * self.bright, .25),
                     (2.51, .2 * self.bright, .15), (3.0, .15 * self.bright, .1), (4.07, .08 * self.bright, .06)]
            for r, a, d in parts:
                if f0 * r < 15000:
                    out += a * np.exp(-t / (d * self.length * 0.5)) * np.sin(2 * np.pi * f0 * r * t + r)
            out *= np.minimum(t / 0.002, 1)
            out += hp(np.random.default_rng(m).standard_normal(L), 3000) * np.exp(-t / 0.004) * 0.1
            self.cache[m] = out / 1.5
        return self.cache[m] * vel


class Zither:
    """Guzheng-like: additive pluck with per-harmonic decay and an optional pitch bend/vibrato."""

    def __init__(self):
        self.cache = {}

    def note(self, m, vel, dur, bend=0.0, bend_at=0.25, vib=0.0):
        key = (int(m), round(dur, 2), round(vel * 10) / 10, bend, bend_at, vib)
        if key not in self.cache:
            L = secs(min(dur + 1.5, 5.0))
            t = np.arange(L) / SR
            base = float(mtof(m))
            semis = bend * np.clip((t - bend_at) / 0.12, 0, 1)
            f = base * 2 ** (semis / 12)
            if vib:
                f = f * 2 ** (vib * np.clip((t - 0.3) / 0.4, 0, 1) * np.sin(2 * np.pi * 5.5 * t) / 1200)
            ph = 2 * np.pi * np.cumsum(f) / SR
            T1 = float(np.clip(2.6 * 2 ** (-(m - 60) / 24), .8, 4))
            out = np.zeros(L)
            for k in range(1, 18):
                if k * base > 12000:
                    break
                a = k ** -1.1 * (0.3 + 0.7 * abs(np.sin(np.pi * k * 0.2)))
                out += a * np.exp(-t / (T1 / (1 + 0.6 * (k - 1)))) * np.sin(k * ph + k)
            out *= np.minimum(t / 0.002, 1)
            out += hp(np.random.default_rng(int(m)).standard_normal(L), 2500) * np.exp(-t / 0.004) * 0.15
            off = secs(dur)
            if off < L:
                out[off:] *= np.exp(-np.arange(L - off) / (0.25 * SR))
            self.cache[key] = out / 1.6
        return self.cache[key] * vel


class Perc:
    """Extra percussion: woodblock, tambourine, taiko, small drum, rim, brush, tick."""

    def __init__(self, seed=9):
        r = np.random.default_rng(seed)
        self.r = r

        def tl(d):
            return np.arange(secs(d)) / SR

        t = tl(0.15)
        self.woodblock = [np.sin(2 * np.pi * f * t) * np.exp(-t / 0.025) * 0.6 + bp(r.standard_normal(len(t)), 1000, 4000) * np.exp(-t / 0.004) * .3
                          for f in (820, 1060)]
        t = tl(0.35)
        self.tamb = [hp(r.standard_normal(len(t)), 6000) * (np.exp(-t / 0.06) + 0.3 * np.exp(-t / 0.18)) * 0.35 for _ in range(4)]
        t = tl(1.6)
        f = 58 * (1 + 0.6 * np.exp(-t / 0.03))
        self.taiko = np.tanh(1.5 * (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) + lp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.03) * .4))
        t = tl(0.4)
        f = 260 * (1 + 0.3 * np.exp(-t / 0.015))
        self.smalldrum = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) * .7 + bp(r.standard_normal(len(t)), 800, 5000) * np.exp(-t / 0.02) * .25
        t = tl(0.1)
        self.rim = (np.sin(2 * np.pi * 1700 * t) * 0.4 + bp(r.standard_normal(len(t)), 2000, 8000)) * np.exp(-t / 0.012) * 0.5
        t = tl(0.3)
        self.brush = [bp(r.standard_normal(len(t)), 2500, 9000) * np.minimum(t / 0.03, 1) * np.exp(-t / 0.08) * 0.25 for _ in range(4)]
        t = tl(0.05)
        self.tick = np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.006) * 0.4
        t = tl(0.6)
        self.cowbell = (np.sign(np.sin(2 * np.pi * 562 * t)) * .5 + np.sign(np.sin(2 * np.pi * 845 * t)) * .5)
        self.cowbell = bp(self.cowbell, 500, 3000) * np.exp(-t / 0.09) * 0.3


def drone(m, dur, seed=0, cutoff=500.0, voices=4, spread=7.0, a=2.0, r=2.0):
    """Slow, breathing drone: detuned saws through a slowly wobbling lowpass."""
    l, rr = supersaw_note(m, dur, voices=voices, spread=spread, a=a, r=r, seed=seed)
    L = len(l)
    t = np.arange(L) / SR
    mod = 1 + 0.4 * np.sin(2 * np.pi * 0.07 * t + seed)
    dark = lp(np.stack([l, rr]), cutoff * 0.6)
    bright = lp(np.stack([l, rr]), cutoff * 1.6)
    w = (mod - 0.6) / 0.8
    x = dark * (1 - w) + bright * w
    return x[0], x[1]
