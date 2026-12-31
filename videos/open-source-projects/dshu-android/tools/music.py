# DSHU for Android 配乐：按策划者要求沿用 DSHU 系列的「流明」电子空灵风格（112 BPM，E 小调 Em9 → Cmaj9 → D6/9 → Bm7）。
# 音色：五声部去谐超锯齿暖铺底、FM 玻璃钟声琶音与主题动机、柔和次低音、轻底鼓与高通噪声镲片。
# 实现：所有音符波形按音高缓存并逐个做短缓冲滤波（音符长度的 2 的幂 FFT），空间感用多抽头立体声交叉延迟（数组平移叠加），
#       不对全长分轨做 FFT 或卷积。段落层次挂在本片 13 个场景 id 与片尾句号上，固定种子，逐样本确定。
# 节奏：小节线在每个大转场重新对齐（片头墨满、四张章节卡盖满画面、片尾收墨），转场那一刻总是第一拍；
#       转场前一小节收鼓、噪声上行、镲片加密，落点给一记低频重音，和弦从 Em9 重新开始。
import numpy as np

BPM = 112.0
FADE = (2.0, 3.0)
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT

CHORDS = [
    [52, 59, 62, 66, 71],  # Em9
    [48, 55, 59, 62, 67],  # Cmaj9
    [50, 57, 62, 64, 69],  # D6/9
    [47, 54, 59, 62, 66],  # Bm7
]
ARP_IDX = [0, 2, 3, 4, 2, 3, 1, 3]
MOTIF = [(0.0, 71), (0.75, 76), (1.5, 74), (2.25, 71), (3.0, 66), (3.75, 67)]  # (拍, MIDI) 流明主题动机

# 各场景层次：(铺底, 琶音, 琶音高音点缀, 低音, 底鼓, 镲片, 主题动机)
LAYERS = {
    'open':      (1.00, 0.45, 0.00, 0.35, 0.00, 0.20, 1.00),
    'fedora':    (1.00, 0.88, 0.35, 0.85, 0.68, 0.60, 0.65),
    'limits':    (0.92, 0.56, 0.10, 0.52, 0.32, 0.28, 0.35),
    'cost':      (1.00, 0.78, 0.45, 0.78, 0.58, 0.50, 0.50),
    'panels':    (1.00, 1.00, 0.90, 0.92, 0.85, 0.78, 0.70),
    'ui':        (0.96, 0.86, 0.70, 0.80, 0.68, 0.70, 0.65),
    'layouts':   (0.96, 0.84, 0.60, 0.82, 0.70, 0.72, 0.55),
    'more_bg':   (0.98, 0.80, 0.35, 0.82, 0.65, 0.55, 0.45),
    'more_ime':  (0.92, 0.76, 0.40, 0.78, 0.60, 0.58, 0.40),
    'more_data': (0.95, 0.72, 0.25, 0.74, 0.52, 0.45, 0.35),
    'more_web':  (0.96, 0.82, 0.50, 0.80, 0.66, 0.58, 0.60),
    'outro':     (1.00, 0.72, 0.40, 0.72, 0.45, 0.35, 1.00),
    'credits':   (0.72, 0.22, 0.00, 0.00, 0.00, 0.00, 0.35),
}


def _midi(n):
    return 440.0 * (2.0 ** ((n - 69.0) / 12.0))


def _npow2(n):
    return 1 << int(np.ceil(np.log2(max(8, n))))


def _fft_filter(x, sr, fc, kind='lp', order=2):
    n = len(x)
    L = _npow2(n)
    X = np.fft.rfft(x, L)
    f = np.fft.rfftfreq(L, 1.0 / sr)
    if kind == 'lp':
        H = 1.0 / np.sqrt(1.0 + (f / max(20.0, fc)) ** (2 * order))
    else:
        H = 1.0 / np.sqrt(1.0 + (max(20.0, fc) / np.maximum(f, 1.0)) ** (2 * order))
    return np.fft.irfft(X * H, L)[:n]


def _env(n, sr, a, hold, r):
    t = np.arange(n) / sr
    e = np.minimum(1.0, t / max(a, 1e-4))
    rel = np.where(t > hold, np.exp(-np.maximum(0.0, t - hold) / max(r, 1e-3)), 1.0)
    return e * rel


def _pan_gains(pan):
    return 1.4142 * np.cos(pan * np.pi / 2.0), 1.4142 * np.sin(pan * np.pi / 2.0)


def _pad_chord(sr, notes, dur):
    n = int((dur + 1.9) * sr)
    t = np.arange(n) / sr
    L = np.zeros(n)
    R = np.zeros(n)
    for j, nn in enumerate(notes):
        f = _midi(nn)
        for k in range(5):
            det = (k - 2) * 0.0014 * f
            ph = (f * (2.0 ** det) * t * (1.0 + 0.0003 * np.sin(2 * np.pi * (0.17 + 0.05 * k) * t)) + (j * 0.13 + k * 0.19)) % 1.0
            saw = 2.0 * ph - 1.0
            pan = 0.5 + (k - 2) * 0.16 + (j - 1.5) * 0.04
            gl, gr = _pan_gains(pan)
            L += saw * gl
            R += saw * gr
    e = _env(n, sr, 0.85, dur, 0.75) / (len(notes) * 5.0)
    L = _fft_filter(L * e, sr, 2400.0, 'lp', 2)
    R = _fft_filter(R * e, sr, 2400.0, 'lp', 2)
    lowL = _fft_filter(L, sr, 200.0, 'lp', 2)
    lowR = _fft_filter(R, sr, 200.0, 'lp', 2)
    return (L - 0.4 * lowL) * 1.15, (R - 0.4 * lowR) * 1.15


def _glass_bell(sr, nn, glass=1.0):
    f = _midi(nn)
    n = int(2.1 * sr)
    t = np.arange(n) / sr
    idx = 2.1 * np.exp(-t * 5.2) + 0.18
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 2.0 * t))
    y += 0.30 * glass * np.sin(2 * np.pi * f * 3.002 * t) * np.exp(-t * 9.0)
    y += 0.20 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 4.5)
    y = y * np.exp(-t / 0.34) * np.minimum(1.0, t / 0.0025)
    y = _fft_filter(y, sr, min(11500.0, f * 12.0), 'lp', 2)
    return y / 1.5


def _sub_note(sr, f, dur):
    n = int((dur + 0.25) * sr)
    t = np.arange(n) / sr
    y = np.sin(2 * np.pi * f * t) + 0.24 * np.sin(4 * np.pi * f * t)
    return np.tanh(1.25 * y) * _env(n, sr, 0.018, dur, 0.08)


def _kick(sr):
    n = int(0.48 * sr)
    t = np.arange(n) / sr
    f = 44.0 + 78.0 * np.exp(-t * 34.0)
    y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 8.0)
    return np.tanh(1.35 * y)


def _hat(sr, seed, length, fc):
    n = int(length * 5.0 * sr)
    t = np.arange(n) / sr
    x = np.random.default_rng(seed).standard_normal(n) * np.exp(-t / length)
    return _fft_filter(x, sr, fc, 'hp', 2)


def _clap(sr):
    n = int(0.22 * sr)
    t = np.arange(n) / sr
    x = np.random.default_rng(1207).standard_normal(n)
    e = sum(np.where(t >= d, np.exp(-(t - d) / 0.012), 0.0) for d in (0.0, 0.011, 0.023)) + np.where(t >= 0.023, 0.8 * np.exp(-(t - 0.023) / 0.055), 0.0)
    return _fft_filter(_fft_filter(x * e, sr, 900.0, 'hp', 2), sr, 5200.0, 'lp', 2)


def _swell(sr, dur, seed):
    # 转场前的上行：噪声由暗到亮，末端收干净
    n = int(dur * sr)
    t = np.arange(n) / sr / dur
    x = np.random.default_rng(seed).standard_normal(n)
    lo, hi = _fft_filter(x, sr, 900.0, 'lp', 2), _fft_filter(x, sr, 3200.0, 'hp', 2)
    return (lo * (1.0 - t) * 0.6 + hi * t) * t ** 2.4 * np.clip((1.0 - t) / 0.02, 0.0, 1.0)


def _impact(sr):
    # 落点：下滑的低频加一层很轻的空气声
    n = int(1.9 * sr)
    t = np.arange(n) / sr
    f = 38.0 + 60.0 * np.exp(-t * 11.0)
    y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 2.6) * np.minimum(1.0, t / 0.004)
    a = _fft_filter(np.random.default_rng(88).standard_normal(n), sr, 4200.0, 'hp', 2) * np.exp(-t * 3.4) * 0.10
    return np.tanh(1.5 * y) + a


def _put(buf, sr, w, t, g=1.0):
    i = int(round(t * sr))
    if i >= len(buf) or i < 0:
        return
    j = min(len(buf), i + len(w))
    if j > i:
        buf[i:j] += g * w[:j - i]


def _diffuse_echo(xL, xR, sr, mix=0.32):
    outL = xL.copy()
    outR = xR.copy()
    stages = [
        ([0.059, 0.113, 0.173, 0.239], [0.42, 0.34, 0.26, 0.19]),
        ([0.097, 0.149, 0.211, 0.293], [0.24, 0.19, 0.14, 0.10]),
        ([0.131, 0.197, 0.271], [0.12, 0.085, 0.06]),
    ]
    for delays, gains in stages:
        nL = outL.copy()
        nR = outR.copy()
        for d, g in zip(delays, gains):
            k = int(round(d * sr))
            nL[k:] += (outL[:-k] * 0.6 + outR[:-k] * 0.4) * g
            nR[k:] += (outR[:-k] * 0.6 + outL[:-k] * 0.4) * g
        outL, outR = nL, nR
    return outL * mix + xL, outR * mix + xR


def _sidechain(n, sr, kicks, depth=0.36, rel=0.25):
    step = 128
    m = n // step + 2
    g = np.ones(m)
    tt = np.arange(int(rel * 4.0 * sr / step) + 2) * (step / sr)
    curve = 1.0 - depth * np.exp(-tt / rel * 2.2)
    for t0 in kicks:
        i = int(t0 * sr / step)
        if i < 0 or i >= m:
            continue
        j = min(m, i + len(curve))
        g[i:j] = np.minimum(g[i:j], curve[:j - i])
    return np.interp(np.arange(n) / sr, np.arange(m) * (step / sr), g)


def compose(ctx):
    sr = float(ctx['sr'])
    beat, bar = BEAT, BAR
    n = int(ctx['n'])
    PL, PR = np.zeros(n), np.zeros(n)
    AR, MOT, BAS = np.zeros(n), np.zeros(n), np.zeros(n)
    HAT_L, HAT_R, KIK, FX = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)

    scenes = sorted(ctx['scenes'], key=lambda s: s['start'])
    cues = {c['id']: c for c in ctx.get('cues', [])}

    def layer_at(t):
        sid = scenes[0]['id']
        for s in scenes:
            if s['start'] - 0.05 <= t:
                sid = s['id']
        return LAYERS.get(sid, LAYERS['more_bg'])

    pad_cache, bell_cache, sub_cache = {}, {}, {}
    kick_w = _kick(sr)
    hats = [_hat(sr, 700 + i, 0.026 + 0.007 * i, 7800.0) for i in range(4)]
    rim_w = _hat(sr, 991, 0.055, 3200.0)
    clap_w, hit_w = _clap(sr), _impact(sr)

    def get_pad(ci):
        if ci not in pad_cache:
            pad_cache[ci] = _pad_chord(sr, CHORDS[ci][1:], 2.0 * bar)
        return pad_cache[ci]

    def get_bell(nn, glass=1.0):
        key = (nn, round(glass, 2))
        if key not in bell_cache:
            bell_cache[key] = _glass_bell(sr, nn, glass)
        return bell_cache[key]

    def get_sub(nn):
        if nn not in sub_cache:
            sub_cache[nn] = _sub_note(sr, _midi(nn - 12), beat * 0.82)
        return sub_cache[nn]

    # 小节线：每个锚点是一个第一拍。两个锚点之间从前一个锚点起数小节，最后不足一小节的并进转场
    total = float(ctx['total'])
    z3 = cues.get('z3', {}).get('start', total - 18.0)
    st = {s['id']: s['start'] for s in scenes}
    anchors = [cues['o3']['start'] - 0.02] + [st[i] + 0.43 for i in ('fedora', 'panels', 'ui', 'more_bg')] + [z3 + 0.10]
    head = anchors[0] - bar * int(anchors[0] / bar)
    grid = [(head + i * bar, i, False) for i in range(int(anchors[0] / bar))]
    for i, a in enumerate(anchors):
        b = anchors[i + 1] if i + 1 < len(anchors) else total
        m = max(1, int((b - a) / bar + 0.35))
        grid += [(a + j * bar, j, False) for j in range(m)] if i + 1 == len(anchors) else [(a + j * bar, j, j == m - 1) for j in range(m)]
        if i:
            d = min(bar, 1.9)
            _put(FX, sr, _swell(sr, d, 300 + i), a - d, 0.30)
        _put(FX, sr, hit_w, a, 0.62 if i in (0, 5) else 0.46)
    kick_times = []
    for t0, k, fill in grid:
        w_pad, w_arp, w_oct, w_bass, w_kick, w_hat, w_mot = layer_at(t0)
        ch = CHORDS[k % 4]
        if w_pad > 0:
            pl, pr = get_pad(k % 4)
            _put(PL, sr, pl, t0, 0.34 * w_pad)
            _put(PR, sr, pr, t0, 0.34 * w_pad)
        intro = t0 < anchors[0] or t0 >= anchors[-1] - 0.01
        if not intro and w_arp > 0:
            for s8 in range(8):
                t = t0 + s8 * beat * 0.5
                la, lo = layer_at(t)[1:3]
                nn = ch[ARP_IDX[(s8 * 2 + (s8 % 2)) % 8] % len(ch)] + 12
                _put(AR, sr, get_bell(nn, 0.85), t, (0.15 if s8 % 2 == 0 else 0.10) * la)
                if lo > 0.45 and s8 % 2 == 1:
                    _put(AR, sr, get_bell(nn + 12, 1.2), t, 0.045 * lo)
        if w_mot > 0 and (k % 4 in (0, 2)):
            for off_b, nn in MOTIF:
                _put(MOT, sr, get_bell(nn + 12, 1.35), t0 + off_b * beat, 0.135 * w_mot)
        if not intro and w_bass > 0:
            for q in range(4):
                _put(BAS, sr, get_sub(ch[0]), t0 + q * beat + beat * 0.5, 0.33 * w_bass)
        if not intro and w_kick > 0:
            for q in ((0,) if fill else (0, 2, 3.5) if (k % 4 == 3 and w_kick > 0.6) else (0, 2)):
                kt = t0 + q * beat
                kick_times.append(kt)
                _put(KIK, sr, kick_w, kt, 0.48 * w_kick)
        if not intro and not fill and w_kick >= 0.65:
            for q in (1, 3):
                _put(HAT_L, sr, clap_w, t0 + q * beat, 0.105 * w_kick)
                _put(HAT_R, sr, clap_w, t0 + q * beat + 0.004, 0.105 * w_kick)
        if not intro and fill:
            nxt = min((a for a in anchors if a > t0 + 0.1), default=t0 + bar)
            for i in range(16):
                t = t0 + (nxt - t0) * (1.0 - (1.0 - i / 16.0) ** 1.35)
                _put(HAT_L, sr, hats[i % 4], t, 0.012 + 0.030 * i / 16.0)
                _put(HAT_R, sr, hats[(i + 1) % 4], t, 0.012 + 0.030 * i / 16.0)
        elif not intro and w_hat > 0:
            for e8 in range(8):
                t = t0 + e8 * beat * 0.5 + (beat * 0.25 if e8 % 2 else 0.0)
                gl, gr = _pan_gains(0.62 if e8 % 2 else 0.38)
                _put(HAT_L, sr, hats[e8 % 4], t, gl * (0.034 if e8 % 2 else 0.021) * w_hat)
                _put(HAT_R, sr, hats[e8 % 4], t, gr * (0.034 if e8 % 2 else 0.021) * w_hat)
            _put(HAT_L, sr, rim_w, t0 + 3.5 * beat, 0.085 * w_hat)
            _put(HAT_R, sr, rim_w, t0 + 3.5 * beat, 0.06 * w_hat)

    # 片尾 z3 起鼓与低音退场，主题动机在高处稀疏回响并渐隐
    t = anchors[-1]
    phrase_n = 0
    while t < total - 1.2:
        for off_b, nn in MOTIF:
            tt = t + off_b * beat * 1.25
            if tt >= total - 1.2:
                break
            if phrase_n % 2 == 0 or off_b in (0.0, 1.5, 3.0):
                _put(MOT, sr, get_bell(nn + 12, 1.5), tt, 0.12)
        phrase_n += 1
        t += bar

    g_sc = _sidechain(n, sr, kick_times)
    ts = np.arange(n) / sr
    tail_env = np.clip((total - ts) / 5.5, 0.0, 1.0)
    tail_env = np.where(ts >= z3 - 0.5, 0.55 + 0.45 * tail_env, 1.0) * np.clip(tail_env, 0.0, 1.0)

    dL, dR = _diffuse_echo(AR, AR, sr, 0.30)
    mL, mR = _diffuse_echo(MOT, MOT, sr, 0.42)

    L = (0.95 * PL * g_sc + 0.55 * dL + 0.70 * mL + 0.40 * BAS * g_sc + 0.50 * KIK + 0.85 * HAT_L + 0.62 * FX) * tail_env
    R = (0.95 * PR * g_sc + 0.55 * dR + 0.70 * mR + 0.40 * BAS * g_sc + 0.50 * KIK + 0.85 * HAT_R + 0.62 * FX) * tail_env

    out = np.stack([L, R])[:, :n]
    if out.shape[1] < n:
        out = np.pad(out, ((0, 0), (0, n - out.shape[1])))
    out = np.nan_to_num(out, nan=0.0, posinf=0.0, neginf=0.0)
    peak = np.max(np.abs(out))
    if peak > 1e-9:
        out = out / peak * 0.88
    return out
