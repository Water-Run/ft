# 候选配乐《环绕 D》小样渲染：轻量 > 老 Windows > Lua > 复古未来 > GUI > Coding Agent。
# 全部由程序合成，固定随机种子，确定性；96 BPM（1 小节 = 2.5 秒），D 大调带 Lydian 色彩。
# 预览入口：python videos/open-source-projects/yaca/tools/music_candidate.py
import os
import sys
import numpy as np
import importlib.util as _u
_f = _u.spec_from_file_location('yaca_lfilter', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lfilter.py')); signal = _u.module_from_spec(_f); _f.loader.exec_module(signal)   # 与 scipy.signal.lfilter 数值等价，只依赖 numpy

SR = 44100
BPM = 96.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def adsr(n, sr, a, d, s, r, peak=1.0, sustain=0.7):
    t = np.arange(n) / sr
    e = np.ones(n) * sustain
    na = max(1, int(a * sr))
    nd = max(1, int(d * sr))
    nr = max(1, int(r * sr))
    na = min(n, na); nd = min(n - na, nd); nr = min(n, nr)
    e[:na] = np.linspace(0.0, 1.0, na)
    if nd > 0:
        e[na:na + nd] = np.linspace(1.0, sustain, nd)
    if nr > 0:
        e[-nr:] *= np.linspace(1.0, 0.0, nr) ** 1.5
    return e * peak


def poly_saw(m, dur, sr, harmonics=True):
    f = hz(m)
    n = int(dur * sr)
    t = np.arange(n) / sr
    x = np.zeros(n)
    k = 1
    while f * k < sr * 0.45 and k <= 40:
        x += (1.0 / k) * np.sin(2 * np.pi * f * k * t + 0.13 * k)
        k += 1
    return x * 0.5


def poly_pulse(m, dur, sr, duty=0.25):
    f = hz(m)
    n = int(dur * sr)
    t = np.arange(n) / sr
    x = np.zeros(n)
    k = 1
    while f * k < sr * 0.45 and k <= 48:
        x += (np.sin(np.pi * k * duty) / k) * np.cos(2 * np.pi * f * k * t)
        k += 1
    return x * 0.9


def lowpass(x, cutoff, sr, q=0.707):
    cutoff = float(np.clip(cutoff, 60, sr * 0.44))
    # RBJ 双二阶低通
    w0 = 2 * np.pi * cutoff / sr
    alpha = np.sin(w0) / (2 * q)
    b0 = (1 - np.cos(w0)) / 2
    b1 = 1 - np.cos(w0)
    b2 = (1 - np.cos(w0)) / 2
    a0 = 1 + alpha
    a1 = -2 * np.cos(w0)
    a2 = 1 - alpha
    b = np.array([b0, b1, b2]) / a0
    a = np.array([1.0, a1 / a0, a2 / a0])
    return signal.lfilter(b, a, x, axis=0)


def highpass(x, cutoff, sr):
    w0 = 2 * np.pi * cutoff / sr
    alpha = np.sin(w0) / (2 * 0.707)
    c = np.cos(w0)
    b = np.array([(1 + c) / 2, -(1 + c), (1 + c) / 2]) / (1 + alpha)
    a = np.array([1.0, -2 * c / (1 + alpha), (1 - alpha) / (1 + alpha)])
    return signal.lfilter(b, a, x, axis=0)


def fm_tine(m, dur, sr, idx=1.8, ratio=2.0, decay=2.2):
    t = np.arange(int(dur * sr)) / sr
    f = hz(m)
    mod = np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * 3.8) * idx
    mod2 = np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 9.0) * 0.25
    x = np.sin(2 * np.pi * f * t + mod + mod2) * np.exp(-t * decay / max(0.6, dur * 0.7))
    return x * adsr(len(t), sr, .002, .05, .8, min(0.6, dur * .4))


def crystal_bell(m, dur, sr):
    t = np.arange(int(dur * sr)) / sr
    f = hz(m)
    env = np.exp(-t * 1.65) * np.minimum(1.0, t / 0.004)
    shimmer = 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3.2)
    bell_part = 0.12 * np.sin(2 * np.pi * f * 2.756 * t) * np.exp(-t * 6.0)
    return (np.sin(2 * np.pi * f * t) + shimmer + bell_part) * env


def ks_pluck(m, dur, sr, seed=0):
    # Karplus-Strong 拨弦，带轻微泛音激励
    f = hz(m)
    period = max(2, int(round(sr / f)))
    n = int(dur * sr)
    rng = np.random.default_rng(seed + m * 131)
    burst = rng.uniform(-1, 1, period)
    burst = np.convolve(burst, [0.25, 0.5, 0.25], mode='same')
    buf = np.zeros(n + period + 4)
    buf[:period] = burst
    rho = 0.9965 - (f / 20000.0)
    for i in range(period, n + period):
        buf[i] = rho * 0.5 * (buf[i - period] + buf[i - period + 1])
    out = buf[period:period + n].copy()
    # 起音快速淡入防爆音，末尾自然收
    out *= env_tail(out, sr, .003, min(.4, dur * .3))
    return out * 1.8


def env_tail(x, sr, a, r):
    n = len(x)
    na = min(n, max(1, int(a * sr)))
    nr = min(n, max(1, int(r * sr)))
    e = np.ones(n)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def warm_pad(m, dur, sr):
    # 温暖多声道模拟铺底：3 个轻微失谐锯齿 + 一个正弦核心，慢起慢落
    t = np.arange(int(dur * sr)) / sr
    f = hz(m)
    lfo = 1.0 + 0.0018 * np.sin(2 * np.pi * (0.22 + (m % 5) * 0.03) * t + m)
    phase_base = 2 * np.pi * f * np.cumsum(lfo) / sr
    x = np.zeros_like(t)
    for det, g in ((1.0, 0.55), (2 ** (-0.09 / 12), 0.32), (2 ** (0.09 / 12), 0.32)):
        ph = (phase_base * det) % (2 * np.pi)
        # 平滑多谐波近似锯齿，带宽限制在 5kHz 以下
        for k in range(1, 9):
            if f * det * k > 4800:
                break
            x += g * np.sin(k * ph) / k
    x += 0.4 * np.sin(phase_base)
    e = np.ones_like(t)
    na = int(min(dur * .35, 1.1) * sr)
    nr = int(min(dur * .45, 1.6) * sr)
    e[:na] = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, max(2, na))))[:na]
    e[-nr:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, max(2, nr)))[:nr]
    return lowpass(x * e, 2600, sr) * 0.35


def bass_round(m, dur, sr, punch=0.5):
    t = np.arange(int(dur * sr)) / sr
    f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    env = np.exp(-t * punch * 1.4) * np.minimum(1.0, t / 0.008)
    tail = np.minimum(1.0, np.maximum(0.0, (dur - t) / min(0.18, dur * 0.4)))
    return x * env * tail


def retro_seq(m, dur, sr):
    # 带通感限带脉冲序列音色（复古模拟序列器）
    x = poly_pulse(m, dur, sr, 0.3)
    t = np.arange(len(x)) / sr
    e = np.exp(-t * 7.0) * np.minimum(1.0, t / 0.003) * np.minimum(1.0, (dur - t) / 0.02)
    return lowpass(x * e, 2400, sr)


def kick(sr):
    t = np.arange(int(.28 * sr)) / sr
    f = 44 + 105 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f) / sr
    click = highpass(np.random.default_rng(7).standard_normal(len(t)) * np.exp(-t * 600), 2000, sr) * 0.12
    return (np.sin(ph) * np.exp(-t * 11) + click) * 1.05


def snare(sr):
    rng = np.random.default_rng(11)
    n = int(.22 * sr)
    t = np.arange(n) / sr
    noise = highpass(rng.standard_normal(n), 1400, sr) * np.exp(-t * 24)
    body = (np.sin(2 * np.pi * 185 * t) + 0.5 * np.sin(2 * np.pi * 330 * t)) * np.exp(-t * 40)
    return noise * 0.65 + body * 0.6


def rim(sr):
    n = int(.055 * sr)
    t = np.arange(n) / sr
    x = np.sin(2 * np.pi * 820 * t) * np.exp(-t * 110) + 0.5 * np.sin(2 * np.pi * 1730 * t) * np.exp(-t * 160)
    return x * np.minimum(1, t / 0.0006)


def hat(sr, open_hat=False):
    rng = np.random.default_rng(23)
    dur = .13 if open_hat else .042
    n = int(dur * sr)
    t = np.arange(n) / sr
    x = rng.standard_normal(n)
    x = highpass(x, 7600, sr)
    # 金属方波簇
    for f in (6420, 8890, 10310):
        x += 0.35 * np.sign(np.sin(2 * np.pi * f * t))
    return x * np.exp(-t * (26 if open_hat else 85)) * np.minimum(1, t / 0.001) * .5


def sweep_rise(sr, dur=1.4):
    # 滤波噪声上升（窗口打开前的柔和气流）
    n = int(dur * sr)
    t = np.arange(n) / sr
    rng = np.random.default_rng(31)
    x = highpass(rng.standard_normal(n), 500, sr) * (t / dur) ** 2.2
    return x * env_tail(x, sr, .05, dur * .5) * .25


def schroeder_reverb(x, sr, wet=0.22):
    # 4 并联梳状 + 2 串联全通，立体声去相关
    def comb(v, d_ms, feedback):
        d = int(d_ms * sr / 1000)
        b = np.zeros(d + 1); b[0] = 1
        a = np.zeros(d + 1); a[0] = 1; a[-1] = -feedback
        # 阻尼：在反馈回路里近似用较低反馈率，避免高频堆积
        return signal.lfilter(b, a, v)

    def allpass(v, d_ms, g=0.5):
        d = max(1, int(d_ms * sr / 1000))
        b = np.zeros(d + 1); b[0] = -g; b[-1] = 1.0
        a = np.zeros(d + 1); a[0] = 1.0; a[-1] = -g
        return signal.lfilter(b, a, v)

    def chain(v, offsets):
        y = np.zeros_like(v)
        for d_ms in (31.7 + offsets[0], 37.9 + offsets[1], 43.1 + offsets[2], 49.3 + offsets[3]):
            # 反馈率 0.72 -> RT60 约 1.2s
            y += comb(v, d_ms, 0.72)
        y = allpass(y, 5.1, .5)
        y = allpass(y, 1.7, .5)
        return y * 0.25

    if x.ndim == 1:
        return chain(x, (0, 0, 0, 0)) * wet
    predelay = int(0.022 * sr)
    l = np.zeros_like(x[0]); r = np.zeros_like(x[1])
    l[predelay:] = chain(x[0][:-predelay], (0, 1, 0, 2))
    r[predelay:] = chain(x[1][:-predelay], (2, 0, 3, 1))
    rev = np.stack([l, r]) * wet
    return rev


def build(sr=SR):
    total = 48 * BAR + 5.5
    n = int(total * sr)
    dry = np.zeros((2, n))
    rev_send = np.zeros((2, n))
    dly_send = np.zeros(n)
    rng = np.random.default_rng(20261231)

    # 缓存乐器波形
    cache = {}
    def sample(kind, m, key_dur):
        key = (kind, m, round(key_dur, 3))
        if key not in cache:
            if kind == 'tine':
                cache[key] = fm_tine(m, key_dur, sr, idx=1.7, ratio=2.0, decay=2.4)
            elif kind == 'bell':
                cache[key] = crystal_bell(m, key_dur, sr)
            elif kind == 'pluck':
                cache[key] = ks_pluck(m, key_dur, sr)
            elif kind == 'pad':
                cache[key] = warm_pad(m, key_dur, sr)
            elif kind == 'bass_l':
                cache[key] = bass_round(m, key_dur, sr, punch=0.45)
            elif kind == 'bass_g':
                cache[key] = bass_round(m, key_dur, sr, punch=1.5) * 1.1
            elif kind == 'seq':
                cache[key] = retro_seq(m, key_dur, sr)
            elif kind == 'lead':
                x = poly_saw(m, key_dur, sr) * 0.65 + fm_tine(m, key_dur, sr, idx=0.9, ratio=1.0, decay=3.0) * 0.35
                cache[key] = lowpass(x, 4200, sr) * env_tail(x, sr, .012, min(.4, key_dur * .35))
            elif kind == 'kick':
                cache[key] = kick(sr)
            elif kind == 'snare':
                cache[key] = snare(sr)
            elif kind == 'rim':
                cache[key] = rim(sr)
            elif kind == 'hat':
                cache[key] = hat(sr, False)
            elif kind == 'ohat':
                cache[key] = hat(sr, True)
        return cache[key]

    def put(arr, kind, m, dur_key, t, gain, pan=0.0, rev=0.25, dly=0.0):
        i = int(round(t * sr))
        if i >= n or gain <= 0 or i < 0:
            return
        s = sample(kind, m, dur_key)
        s = s[:n - i]
        gl = gain * np.sqrt((1 - pan) * 0.5) * 1.414 * 0.7071
        gr = gain * np.sqrt((1 + pan) * 0.5) * 1.414 * 0.7071
        arr[0, i:i + len(s)] += s * gl
        arr[1, i:i + len(s)] += s * gr
        if rev > 0:
            rev_send[0, i:i + len(s)] += s * gl * rev
            rev_send[1, i:i + len(s)] += s * gr * rev
        if dly > 0:
            dly_send[i:i + len(s)] += 0.5 * s * (gl + gr) * dly

    # 和声库
    Dmaj9 = [62, 66, 69, 73, 76]
    Bm9 = [59, 62, 66, 69, 73]
    Gmaj9 = [55, 59, 62, 66, 69]
    Aadd9 = [57, 61, 64, 71]
    Em9 = [52, 55, 59, 62, 66]
    G_ld = [55, 59, 62, 73]   # Gmaj7#11 色彩（Lydian #4）
    As4 = [57, 62, 64, 69]
    PROG_MAIN = [(38, Dmaj9), (35, Bm9), (31, Gmaj9), (33, Aadd9)]
    PROG_BRIDGE = [(35, Bm9), (31, G_ld), (28, Em9), (33, As4), (33, Aadd9)]

    # Lua 环绕动机（2 小节，单位拍）
    MOTIF = [(0.0, 74, 0.7), (0.75, 78, 0.5), (1.25, 81, 1.2), (2.5, 80, 0.5), (3.0, 78, 1.0),
             (4.0, 76, 1.4), (5.75, 73, 0.7), (6.5, 74, 1.4)]

    # 背景老机箱风扇底噪（极轻，贯穿）
    fan = highpass(rng.standard_normal(n), 90, sr) * 0.0012
    fan = lowpass(fan, 380, sr)
    dry[0] += fan; dry[1] += np.roll(fan, 700)

    # ---------------- A0 序章 bars 0–4：老 Windows 点亮 ----------------
    # 原创四音开机钟声（D5 A4 E5 B4 -> D 和弦分解，绝不引用微软旋律）
    boot_notes = [(0.35, 74), (0.95, 69), (1.55, 76), (2.15, 78)]
    for t, m in boot_notes:
        put(dry, 'tine', m, 3.8, t, 0.13, pan=(m - 74) * 0.03, rev=0.55)
    for m in Dmaj9:
        put(dry, 'pad', m, 10.0, 0.5, 0.075, rev=0.35)
    for bar in range(2, 4):
        t0 = bar * BAR
        root, ch = PROG_MAIN[bar % 4]
        for m in ch[:4]:
            put(dry, 'pad', m, BAR * 1.15, t0, 0.075, rev=0.35)
        put(dry, 'bass_l', root, BAR * 0.95, t0, 0.11, rev=0.05)

    # ---------------- A1 主题呈示 bars 4–12：轻量与 Lua 简洁 ----------------
    for bar in range(4, 12):
        t0 = bar * BAR
        root, ch = PROG_MAIN[(bar - 4) % 4]
        for m in ch:
            put(dry, 'pad', m, BAR * 1.12, t0, 0.062, rev=0.4)
        # 拨弦分解：每拍或隔拍一颗，轻、留空
        pat = [(0.0, ch[2] + 12), (1.5, ch[1] + 12), (2.5, ch[3] + 12)]
        if bar >= 8:
            pat.append((3.25, ch[0] + 24))
        for b, m in pat:
            put(dry, 'pluck', m, 1.8, t0 + b * BEAT, 0.075, pan=((b % 2) - 0.5) * 0.5, rev=0.3, dly=0.06)
        if bar % 4 == 0:
            # 四音环绕动机首次呈示（FM 电钢）
            for b, m, ln in MOTIF:
                if bar == 4 or b < 6.0:
                    put(dry, 'tine', m, max(1.6, ln * BEAT * 2.4), t0 + b * BEAT, 0.135, pan=(b % 2 - 0.5) * 0.3, rev=0.45, dly=0.1)
        elif bar % 4 == 2:
            # 动机答句（高八度铃音，稀疏）
            for b, m in ((0.0, 81), (0.75, 78), (1.5, 76), (2.5, 74)):
                put(dry, 'bell', m + 12, 2.6, t0 + b * BEAT, 0.062, pan=(b % 2 - 0.5) * 0.6, rev=0.5)
        # 每小节轻根音
        put(dry, 'bass_l', root, BAR * 0.9, t0, 0.13, rev=0.03)
        # 极轻的 GUI 边击点在第 3.5 拍（像状态栏提示）
        if bar >= 8:
            put(dry, 'rim', 60, 0.06, t0 + 3.5 * BEAT, 0.045, pan=0.2, rev=0.2)

    # ---------------- B1 推进 bars 12–24：老 Windows 兼容 + GUI + Agent 起步 ----------------
    for bar in range(12, 24):
        t0 = bar * BAR
        root, ch = PROG_MAIN[(bar - 4) % 4]
        for m in ch:
            put(dry, 'pad', m, BAR * 1.12, t0, 0.068, rev=0.38)
        # 复古序列器（16 分，轻量混音，滤波感由音色包络提供）
        seq_pat = [0, 7, 12, 7, 10, 7, 12, 14]
        # 从第 16 小节开始加入序列器，逐步加密
        if bar >= 16:
            for e in range(16):
                if e % 4 == 3 and bar < 20:
                    continue
                semis = seq_pat[e % len(seq_pat)]
                m = root + 24 + semis
                if m < 55: m += 12
                g = 0.042 if e % 2 == 0 else 0.028
                put(dry, 'seq', m, BEAT * 0.42, t0 + e * BEAT / 4, g, pan=0.28 * np.sin(e * 1.7), rev=0.16, dly=0.05)
        # 鼓组：克制推进，给旁白留中频
        for b in range(4):
            put(dry, 'kick', 36, 0.28, t0 + b * BEAT, 0.22 if b % 2 == 0 else 0.16, rev=0.04)
        if bar >= 14:
            put(dry, 'snare', 40, 0.22, t0 + 1 * BEAT, 0.085, rev=0.16)
            put(dry, 'snare', 40, 0.22, t0 + 3 * BEAT, 0.09, rev=0.16)
        for e in range(8):
            put(dry, 'ohat' if (e % 4 == 2 and bar >= 20) else 'hat', 60, 0.1, t0 + (e + 0.5) * BEAT / 1.0, 0.032 if e % 2 else 0.02, pan=0.18, rev=0.05)
        # GUI 木块点击切分
        for b in (0.75, 2.75):
            put(dry, 'rim', 60, 0.06, t0 + b * BEAT, 0.04, pan=-0.22, rev=0.15)
        # 低音步进
        for b, iv in ((0, 0), (0.75, 0), (1.5, 7), (2.5, 12), (3.5, 7)):
            put(dry, 'bass_g', root + iv, BEAT * 0.55, t0 + b * BEAT, 0.145, rev=0.03)
        # 主题片段在 12、20 小节响起（电钢 + 铃音呼应）
        if bar in (12, 20):
            for b, m, ln in MOTIF[:5]:
                put(dry, 'tine', m, 1.8, t0 + b * BEAT, 0.115, pan=-0.1, rev=0.4, dly=0.08)
        # 段落处窗口展开的极短竖琴滑音（仅 bar 12 与 bar 20 头）
        if bar in (12, 20):
            for k, m in enumerate([62, 66, 69, 73, 76, 78, 81]):
                put(dry, 'pluck', m, 1.4, t0 - 0.24 + k * 0.032, 0.042, pan=-0.4 + k * 0.12, rev=0.4)

    # ---------------- C1 桥段 bars 24–32：精简 / 压缩上下文 -> 蓄力 ----------------
    for bar in range(24, 32):
        t0 = bar * BAR
        if bar < 28:
            root, ch = PROG_BRIDGE[bar - 24]
        elif bar == 28:
            root, ch = PROG_BRIDGE[3]
        elif bar == 29:
            root, ch = PROG_BRIDGE[4]
        elif bar == 30:
            root, ch = PROG_BRIDGE[3]
        else:
            root, ch = PROG_BRIDGE[4]
        for m in ch:
            put(dry, 'pad', m, BAR * 1.18, t0, 0.082 if bar < 30 else 0.07, rev=0.5)
        # 卫星环绕铃音（左右声像绕圈）
        orbit = [74, 81, 78, 76] if bar < 28 else [76, 80, 78, 81]
        for k, m in enumerate(orbit):
            put(dry, 'bell', m, 2.8, t0 + k * BEAT * 0.9, 0.068, pan=np.sin(k * np.pi / 2 + bar) * 0.65, rev=0.55)
        put(dry, 'bass_l', root, BAR * 0.95, t0, 0.13 if bar < 28 else 0.11, rev=0.05)
        # bar 26 起低通脉冲心跳渐强（加速预备）
        if bar >= 26:
            steps = 8 if bar < 30 else 16
            for e in range(steps):
                m = root + 24 + (12 if e % 4 == 2 else 0)
                put(dry, 'seq', m, 0.22, t0 + e * BAR / steps, 0.022 + (bar - 26) * 0.008, pan=0.0, rev=0.15)
        # bar 30 起鼓滚预备（由疏到密）
        if bar == 30:
            for b in (0, 1, 2, 3, 3.5):
                put(dry, 'snare', 40, 0.22, t0 + b * BEAT, 0.05 + b * 0.012, rev=0.2)
        if bar == 31:
            for e in range(12):  # 前三拍渐强滚奏，最后 1 拍全体留白蓄力
                put(dry, 'snare', 40, 0.22, t0 + e * (BEAT * 3 / 12), 0.045 + e * 0.008, rev=0.15)
    s0, s1 = int(31.875 * BAR * sr), int(32 * BAR * sr)
    dry[:, s0:s1] *= np.linspace(1, 0.08, s1 - s0)
    r0, r1 = int(31.9 * BAR * sr), int(32 * BAR * sr)
    rev_send[:, r0:r1] *= 0.3
    # 桥段最后的柔和气流上扬，接高潮
    riser = highpass(rng.standard_normal(int(BAR * sr)), 600, sr) * np.linspace(0, 1, int(BAR * sr)) ** 2.0 * env_tail(np.zeros(int(BAR * sr)), sr, .05, .3)
    dry[0, int(31 * BAR * sr):int(32 * BAR * sr)] += riser[:int(BAR * sr)] * 0.035
    dry[1, int(31 * BAR * sr):int(32 * BAR * sr)] += riser[:int(BAR * sr)] * 0.035

    # ---------------- D1 高潮 bars 32–44：全编制，Coding Agent 全力干活 ----------------
    for bar in range(32, 44):
        t0 = bar * BAR
        root, ch = PROG_MAIN[(bar - 32) % 4]
        for m in ch:
            put(dry, 'pad', m, BAR * 1.12, t0, 0.072, rev=0.4)
        # 主题与 counter-melody 交替
        if bar % 4 in (0, 1, 2):
            for b, m, ln in MOTIF:
                tt = t0 + b * BEAT
                if tt < t0 + 4 * BAR - 0.2:
                    put(dry, 'tine', m, max(1.5, ln * BEAT * 2.2), tt, 0.125, pan=-0.08, rev=0.42, dly=0.09)
                    put(dry, 'bell', m + 12, 2.2, tt, 0.048, pan=0.15, rev=0.45)
                    if bar in (36, 40):
                        # 复古未来模拟 lead 低八度齐奏，薄而暖
                        put(dry, 'lead', m - 12, ln * BEAT * 1.1, tt, 0.065, pan=0.0, rev=0.35, dly=0.1)
        else:
            # 第 4 小节答句，呼应而不重复
            ans = [(0.0, 74), (0.75, 76), (1.5, 78), (2.25, 80), (3.0, 78), (5.0, 76), (6.0, 74)]
            for b, m in ans:
                put(dry, 'tine', m, 1.8, t0 + b * BEAT, 0.11, pan=0.1, rev=0.42, dly=0.1)
        # 16 分复古序列全速推进（中低音量，靠滤波与鼓驱动）
        seq_pat = [0, 12, 7, 10, 12, 7, 14, 12]
        for e in range(16):
            m = root + 24 + seq_pat[e % 8]
            if m < 58: m += 12
            put(dry, 'seq', m, 0.21, t0 + e * BEAT / 4, 0.046 if e % 4 == 0 else 0.033, pan=0.32 * np.sin(e * 0.9), rev=0.14, dly=0.06)
        # 鼓组与低音
        for b in range(4):
            put(dry, 'kick', 36, 0.28, t0 + b * BEAT, 0.24 if b % 2 == 0 else 0.19, rev=0.04)
        put(dry, 'snare', 40, 0.22, t0 + 1 * BEAT, 0.105, rev=0.18)
        put(dry, 'snare', 40, 0.22, t0 + 3 * BEAT, 0.115, rev=0.18)
        for e in range(16):
            kind = 'ohat' if e == 14 else 'hat'
            put(dry, kind, 60, 0.12 if kind == 'ohat' else 0.06, t0 + e * BEAT / 4, 0.028 if e % 2 else 0.038, pan=0.2, rev=0.05)
        # 段落衔接处最后一拍补鼓
        if bar in (35, 39):
            for k in range(4):
                put(dry, 'snare', 40, 0.22, t0 + (3.0 + k * 0.25) * BEAT, 0.07 + k * 0.02, rev=0.16)
        for b, iv in ((0, 0), (0.5, 12), (1.0, 0), (1.75, 0), (2.0, 7), (2.5, 12), (3.0, 0), (3.5, 7)):
            put(dry, 'bass_g', root + iv, BEAT * 0.42, t0 + b * BEAT, 0.15, rev=0.03)

    # ---------------- E1 尾声 bars 44–48：落回简洁 ----------------
    for bar in range(44, 48):
        t0 = bar * BAR
        root, ch = PROG_MAIN[(bar - 4) % 4]
        if bar == 47:
            root, ch = 38, Dmaj9
        for m in ch:
            put(dry, 'pad', m, BAR * 1.3 if bar < 47 else 6.0, t0, 0.07, rev=0.5)
        put(dry, 'bass_l', root, BAR, t0, 0.12, rev=0.08)
        pat = [(0.0, ch[2] + 12), (1.5, ch[3] + 12), (2.5, ch[1] + 12)]
        for b, m in pat:
            put(dry, 'pluck', m, 2.2, t0 + b * BEAT, 0.08, pan=0.2, rev=0.45)
    # 最后四音环绕动机慢速回响，落在 D
    t_end = 45 * BAR + 0.2
    for b, m in ((0, 74), (1, 78), (2, 81), (3, 80), (4, 78), (6, 76), (7.5, 74)):
        put(dry, 'tine', m, 4.0, t_end + b * BEAT * 0.85, 0.115, pan=(b % 3 - 1) * 0.25, rev=0.6, dly=0.12)
    # 终弦 Dadd9 泛音铃音
    for m in (62, 69, 73, 76, 78):
        put(dry, 'bell', m + 12, 6.0, 46 * BAR, 0.042, pan=(m % 5 - 2) * 0.2, rev=0.55)

    # 混响与空间
    rev = schroeder_reverb(rev_send, sr, wet=0.55)
    # 柔化混响高频
    rev[0] = lowpass(rev[0], 5200, sr)
    rev[1] = lowpass(rev[1], 5200, sr)
    # 精确乒乓延迟：按拍点左、右交替衰减叠加
    dl = int(0.390625 * sr); dr = int(0.46875 * sr)
    yl = np.zeros(n); yr = np.zeros(n)
    for k in range(1, 8):
        off = (k - 1) * (dl + dr) if k > 1 else 0
        tl = dl + (k - 1) * (dl + dr)
        tr = dr + (k - 1) * (dl + dr)
        gl_ = (0.42 ** k)
        if tl < n:
            m = min(n - tl, n - tl, len(dly_send) - tl, n - tl)
            m = n - tl if n - tl < len(dly_send) else len(dly_send)
            yl[tl:tl + m] += dly_send[:m] * gl_
        if tr < n:
            m = n - tr if n - tr < len(dly_send) else len(dly_send)
            yr[tr:tr + m] += dly_send[:m] * (gl_ * 0.9)
    yl = lowpass(yl, 3400, sr); yr = lowpass(yr, 3400, sr)
    x = dry + rev
    x[0] += yl; x[1] += yr

    # 母带处理：去超低频浑浊、2.6kHz 人声频段轻挖 -1.8dB、平滑限幅
    x = highpass(x, 26, sr)
    # RBJ peaking -1.8dB @ 2.6kHz, Q=1.1
    A = 10 ** (-1.8 / 40)
    w0 = 2 * np.pi * 2600 / sr
    alpha = np.sin(w0) / (2 * 1.1)
    b0, b1, b2 = 1 + alpha * A, -2 * np.cos(w0), 1 - alpha * A
    a0, a1, a2 = 1 + alpha / A, -2 * np.cos(w0), 1 - alpha / A
    x = signal.lfilter(np.array([b0, b1, b2]) / a0, np.array([1, a1 / a0, a2 / a0]), x, axis=1)

    # 立体声宽化（仅中高频侧信号，低频保持单声道）
    mid = 0.5 * (x[0] + x[1])
    side = 0.5 * (x[0] - x[1])
    side_hp = highpass(side, 220, sr)
    x[0] = mid + side_hp * 1.12
    x[1] = mid - side_hp * 1.12

    # 首尾淡入淡出与平滑软限幅
    fi, fo = int(0.35 * sr), int(4.2 * sr)
    x[:, :fi] *= np.linspace(0, 1, fi)
    x[:, -fo:] *= np.linspace(1, 0, fo)
    peak = np.max(np.abs(x))
    x = np.tanh(x / (peak / 0.88) * 1.15)
    x = x / np.max(np.abs(x)) * 0.88
    return x


def main():
    import wave
    out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'music-deep')
    out_dir = os.path.abspath(out_dir)
    os.makedirs(out_dir, exist_ok=True)
    x = build(SR)
    wavp = os.path.join(out_dir, 'luna.wav')
    mp3p = os.path.join(out_dir, 'luna.mp3')
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').T.tobytes()
    with wave.open(wavp, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm)
    print('wav written', wavp)


if __name__ == '__main__':
    main()
