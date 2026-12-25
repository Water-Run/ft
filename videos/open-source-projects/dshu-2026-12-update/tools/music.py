# 本片配乐：沿用 DSHU 首发片选定的「流明」电子空灵风格（策划者 2026-12-25 要求），按本片 9 场景时间线独立编排。
# 112 BPM，E 小调（Em9 → Cmaj9 → D6/9 → Bm7）：侧链呼吸超锯齿铺底、十六分 FM 钟声琶音、反拍次低音、轻底鼓与立体声镲、乒乓延迟与按频衰减混响。
# 由 kit/tools/mix.py 调用：compose(ctx) 返回 (2, N)。所有随机种子固定，输出逐样本确定。
import numpy as np

N_FFT, HOP = 4096, 1024
WIN = np.hanning(N_FFT + 1)[:-1]
BPM = 112
CH = [
    [52, 59, 62, 66, 71],  # Em9
    [48, 55, 59, 62, 67],  # Cmaj9
    [50, 57, 62, 64, 69],  # D6/9
    [47, 54, 59, 62, 66],  # Bm7
]
ORDER = [0, 2, 3, 4, 2, 3, 1, 3]
CHAPS = {'kernels', 'install_update'}
# 各场景层次：(铺底, 琶音, 琶音高八度翻起, 次低音, 底鼓, 镲)
LAYERS = {
    'open':           (1.0, 0.55, 0.0, 0.45, 0.0,  0.25),
    'kernels':        (1.0, 0.95, 0.4, 0.90, 0.80, 0.70),
    'reverse_kb':     (1.0, 1.00, 1.0, 0.95, 0.85, 0.75),
    'prompts_guard':  (1.0, 0.85, 0.3, 0.80, 0.65, 0.60),
    'install_update': (1.0, 1.00, 1.0, 1.00, 0.90, 0.80),
    'balance':        (1.0, 0.95, 0.8, 0.90, 0.80, 0.70),
    'ux_more':        (1.0, 0.90, 0.6, 0.85, 0.75, 0.65),
    'outro':          (1.0, 1.00, 1.0, 0.95, 0.70, 0.60),
    'credits':        (0.7, 0.25, 0.0, 0.00, 0.00, 0.00),
}

def _midi(n):
    return 440.0 * (2.0 ** ((n - 69) / 12.0))

def _stft(x):
    pad = np.concatenate([np.zeros(N_FFT), x, np.zeros(N_FFT)])
    n = 1 + (len(pad) - N_FFT) // HOP
    idx = np.arange(N_FFT)[None, :] + HOP * np.arange(n)[:, None]
    return np.fft.rfft(pad[idx] * WIN, axis=1)

def _istft(X, length):
    fr = np.fft.irfft(X, N_FFT, axis=1) * WIN
    out = np.zeros(HOP * (len(fr) - 1) + N_FFT)
    norm = np.zeros_like(out)
    for i in range(len(fr)):
        s = i * HOP
        out[s:s + N_FFT] += fr[i]
        norm[s:s + N_FFT] += WIN ** 2
    out /= np.maximum(norm, 1e-6)
    return out[N_FFT:N_FFT + length]

def _filt(x, sr, freq, fc, kind='lp', q=0.0, order=2):
    X = _stft(x)
    t = (np.arange(len(X)) * HOP - N_FFT) / sr
    c = np.asarray(fc(t) if callable(fc) else np.full(len(X), fc), float)[:, None]
    r = freq[None, :] / np.maximum(c, 1.0)
    if kind == 'lp':
        H = 1.0 / np.sqrt(1.0 + r ** (2 * order))
    else:
        H = 1.0 / np.sqrt(1.0 + (1.0 / np.maximum(r, 1e-6)) ** (2 * order))
    if q:
        H = H * (1.0 + q * np.exp(-((np.log2(np.maximum(r, 1e-6))) ** 2) / 0.02))
    return _istft(X * H, len(x))

def _bandpass(x, sr, freq, lo, hi):
    return _filt(_filt(x, sr, freq, hi, 'lp', order=3), sr, freq, lo, 'hp', order=3)

def _conv(x, ir):
    L = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]

def _make_ir(sr, freq, seconds, seed, t_low=4.2, t_high=1.2, predelay=0.03, bright=8000):
    rng = np.random.default_rng(seed)
    n = int(seconds * sr)
    frames = n // HOP + 4
    t = np.arange(frames)[:, None] * HOP / sr
    t60 = t_high + (t_low - t_high) / (1.0 + (freq[None, :] / 900.0) ** 1.2)
    mag = np.exp(-6.9 * t / t60) / np.sqrt(1.0 + (freq[None, :] / bright) ** 4)
    mag *= np.clip(t / 0.08, 0.0, 1.0) ** 0.5
    X = mag * np.exp(2j * np.pi * rng.random(mag.shape))
    ir = _istft(X, n)
    ir = np.concatenate([np.zeros(int(predelay * sr)), ir])
    return ir / np.sqrt(np.sum(ir ** 2))

def _pingpong(x, sr, delay, fb=0.45, taps=6, blur=0.0006):
    n = int(delay * sr * taps + sr)
    irL = np.zeros(n)
    irR = np.zeros(n)
    for k in range(1, taps + 1):
        w = blur * k
        m = int(w * sr * 4) + 1
        g = np.exp(-0.5 * (np.arange(-m, m + 1) / (w * sr)) ** 2)
        g /= g.sum()
        i = int(k * delay * sr) - m
        (irL if k % 2 else irR)[i:i + len(g)] += (fb ** (k - 1)) * g
    return _conv(x, irL), _conv(x, irR)

def _adsr(n, sr, a, d, s, r, hold):
    t = np.arange(n) / sr
    e = np.where(t < a, t / max(a, 1e-4), 0.0)
    m = (t >= a) & (t < a + d)
    e[m] = 1.0 - (1.0 - s) * (t[m] - a) / max(d, 1e-4)
    m = (t >= a + d) & (t < hold)
    e[m] = s
    h = max(hold, a + d)
    m = t >= h
    e[m] = s * np.exp(-(t[m] - h) / max(r, 1e-4) * 3.0)
    return e

def _supersaw(sr, f, dur, voices=7, spread=0.1, seed=0, a=0.8, r=2.0, pw=0.55):
    rng = np.random.default_rng(seed)
    n = int((dur + r) * sr)
    t = np.arange(n) / sr
    det = np.linspace(-1.0, 1.0, voices) * spread / 12.0
    L = np.zeros(n)
    R = np.zeros(n)
    for i, d in enumerate(det):
        ph = (f * (2.0 ** d) * t + rng.random()) % 1.0
        v = 2.0 * ph - 1.0
        pan = 0.5 + ((i / (voices - 1)) - 0.5) * pw if voices > 1 else 0.5
        L += v * np.cos(pan * np.pi / 2.0)
        R += v * np.sin(pan * np.pi / 2.0)
    e = _adsr(n, sr, a, 1.0, 0.85, r, dur)
    return L * e / voices, R * e / voices

def _fm_bell(sr, f, dur, ratio=1.0, index=2.5, decay=0.22):
    n = int((dur + decay * 1.5) * sr)
    t = np.arange(n) / sr
    idx = index * np.exp(-t * 4.0) + 0.25
    y = np.sin(2.0 * np.pi * f * t + idx * np.sin(2.0 * np.pi * f * ratio * t))
    y += 0.3 * np.sin(2.0 * np.pi * f * 2.001 * t) * np.exp(-t * 3.0)
    return y * np.exp(-t / decay) * np.clip(t / 0.003, 0.0, 1.0)

def _sub(sr, f, dur):
    n = int((dur + 0.3) * sr)
    t = np.arange(n) / sr
    return np.tanh(1.6 * np.sin(2.0 * np.pi * f * t)) * _adsr(n, sr, 0.02, 0.3, 0.8, 0.3, dur)

def _kick(sr, soft=0.8):
    n = int(0.55 * sr)
    t = np.arange(n) / sr
    f = 46.0 + 70.0 * np.exp(-t * 30.0)
    y = np.sin(2.0 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 6.5)
    return np.tanh(1.4 * y) * soft

def _hat(sr, freq, seed, length=0.04, tone=8000):
    n = int(length * 3.0 * sr)
    x = np.random.default_rng(seed).standard_normal(n) * np.exp(-(np.arange(n) / sr) / length * 4.0)
    return _filt(x, sr, freq, tone, 'hp', order=2)

def _put(buf, sr, w, t, g=1.0):
    i = int(t * sr)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(w))
    buf[i:j] += g * w[:j - i]

def _duck(n, sr, times, depth=0.55, rel=0.28):
    g = np.ones(n)
    k_len = int(rel * 3.0 * sr)
    for t0 in times:
        i = int(t0 * sr)
        if i >= n:
            continue
        m = min(k_len, n - i)
        k = np.arange(m) / sr
        g[i:i + m] = np.minimum(g[i:i + m], 1.0 - depth * np.exp(-k / rel * 2.5))
    return g

def compose(ctx):
    sr, total = ctx['sr'], ctx['total']
    freq = np.fft.rfftfreq(N_FFT, 1.0 / sr)
    b = 60.0 / BPM
    bar = 4.0 * b
    n = int((total + 6.0) * sr)
    PL, PR, AR, S, K, HT, RM = (np.zeros(n) for _ in range(7))
    scenes = ctx['scenes']
    starts = [(round(s['start'] / bar), s) for s in scenes]

    def scene_at(k):
        cur = starts[0]
        for st in starts:
            if st[0] <= k:
                cur = st
        return cur

    # 预缓存打击音色与常用 FM 音符（速度更快且逐样本一致）
    kick_w = _kick(sr, 0.8)
    bell_cache = {}
    def get_bell(nn):
        if nn not in bell_cache:
            bell_cache[nn] = _fm_bell(sr, _midi(nn), 0.1, ratio=1.0, index=2.5, decay=0.22)
        return bell_cache[nn]

    sub_cache = {}
    def get_sub(nn):
        if nn not in sub_cache:
            sub_cache[nn] = _sub(sr, _midi(nn), b * 0.9)
        return sub_cache[nn]

    bars = int(np.ceil(total / bar)) + 1
    kicks = []
    for k in range(bars):
        k0, sc = scene_at(k)
        lay = LAYERS.get(sc['id'], LAYERS['kernels'])
        rel = k - k0
        c = CH[(rel // 2) % 4]
        t0 = k * bar
        breath = sc['id'] in CHAPS and rel < 1
        if rel % 2 == 0 and lay[0] > 0:
            for j, nn in enumerate(c[1:]):
                l, r = _supersaw(sr, _midi(nn), 2.0 * bar, voices=7, spread=0.1, seed=310 + k * 5 + j, a=0.8, r=2.0)
                _put(PL, sr, l, t0, 0.2 * lay[0])
                _put(PR, sr, r, t0, 0.2 * lay[0])
        if breath:
            continue
        if lay[1] > 0:
            for s16 in range(16):
                lift = 12 if ((s16 // 8) % 2 and lay[2] > 0.5) else 0
                nn = c[ORDER[s16 % 8]] + 12 + lift
                g_note = (0.12 if s16 % 4 == 0 else 0.07) * lay[1]
                _put(AR, sr, get_bell(nn), t0 + s16 * b / 4.0, g_note)
        if lay[3] > 0:
            sw = get_sub(c[0] - 12)
            for q in range(4):
                _put(S, sr, sw, t0 + q * b + b / 2.0, 0.44 * lay[3])
        if lay[4] > 0:
            for q in range(4):
                kt = t0 + q * b
                kicks.append(kt)
                _put(K, sr, kick_w, kt, 0.58 * lay[4])
        if lay[5] > 0:
            for e8 in range(8):
                _put(HT, sr, _hat(sr, freq, 600 + k * 8 + e8, 0.04, 8000), t0 + e8 * b / 2.0, (0.048 if e8 % 2 else 0.024) * lay[5])
            _put(RM, sr, _hat(sr, freq, 980 + k, 0.08, 2500), t0 + 3.5 * b, 0.11 * lay[5])

    g = _duck(n, sr, kicks, 0.52)
    gp = _duck(n, sr, [i * b for i in range(int(total / b) + 4)], 0.20)
    fc_p = lambda t: 920.0 + 2400.0 * np.clip((t - 1.5) / 18.0, 0.0, 1.0)
    fc_a = lambda t: 750.0 + 4600.0 * (np.clip((t - 8.0) / 38.0, 0.0, 1.0) ** 1.15) * (1.0 - 0.6 * np.clip((t - (total - 18.0)) / 12.0, 0.0, 1.0))
    PL = _filt(PL, sr, freq, fc_p, q=0.5) * g * gp
    PR = _filt(PR, sr, freq, fc_p, q=0.5) * g * gp
    AR = _filt(AR, sr, freq, fc_a, q=0.8)
    dL, dR = _pingpong(AR, sr, 0.75 * b, fb=0.45, taps=6)
    nz = np.random.default_rng(19).standard_normal(n)
    A = _bandpass(nz, sr, freq, 3000.0, 10000.0) * ((0.6 + 0.4 * np.sin(2.0 * np.pi * (np.arange(n) / sr) / 9.0)) ** 2) * 0.008
    send = PL + PR + AR + 0.6 * (dL + dR) + RM
    irL = _make_ir(sr, freq, 5.0, seed=17, t_low=4.2, t_high=1.2, bright=8000)
    irR = _make_ir(sr, freq, 5.0, seed=29, t_low=4.2, t_high=1.2, bright=8000)
    rL, rR = _conv(send, irL), _conv(send, irR)

    L = 0.8 * PL + 1.0 * AR + 0.5 * dL + 0.30 * S + 0.58 * K + 1.25 * HT + 0.28 * RM + 0.55 * rL + 3.8 * A
    R = 0.8 * PR + 1.0 * AR + 0.5 * dR + 0.30 * S + 0.58 * K + 1.25 * np.roll(HT, 400) + 0.28 * RM + 0.55 * rR + 3.8 * np.roll(A, 1700)

    sc_t = {s['id']: s for s in scenes}
    arc = [
        (0.0, 0.76),
        (sc_t['open']['end'], 0.82),
        (sc_t['kernels']['start'], 0.88),
        (sc_t['install_update']['start'], 0.94),
        (sc_t['outro']['start'], 0.96),
        (max(0.0, sc_t['outro']['end'] - 3.5), 1.0),
        (sc_t['credits']['start'] + 1.5, 0.58),
        (total + 6.0, 0.28),
    ]
    xs, ys = zip(*arc)
    gg = np.interp(np.arange(n) / sr, xs, ys)
    out = np.stack([L * gg, R * gg])[:, :ctx['n']]
    if out.shape[1] < ctx['n']:
        out = np.pad(out, ((0, 0), (0, ctx['n'] - out.shape[1])))
    return out
