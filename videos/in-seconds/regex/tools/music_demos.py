# 审片页的配乐小样：三个调调各约 60 秒（引子、推进、最高处、收束），供策划者选一个。
# 选定之后据此重写 tools/music.py（按全片的场景编排）；本脚本只出小样，不参与混音。
# 用法：python videos/in-seconds/regex/tools/music_demos.py   → out/audition/music/m1.mp3 … m3.mp3
# 只用 numpy；滤波与混响在 2 的幂长度上做频域运算。随机数固定种子，结果确定。
import os, subprocess, wave
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'out', 'audition', 'music')
FFMPEG = os.path.join(HERE, '..', '..', '..', '..', 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe')
rng = np.random.default_rng(20261130)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, d=0.3, s=0.0, r=0.05, dur=None):
    """指数型包络：起音 a 秒，衰减时间常数 d 秒到持续电平 s，dur 之后 r 秒释放。"""
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0) * (s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4)))
    if dur is not None:
        e *= np.where(t < dur, 1.0, np.exp(-(t - dur) / max(r, 1e-4)))
    return e

class Track:
    def __init__(self, seconds):
        self.n = int(seconds * SR); self.buf = np.zeros((2, self.n))
    def add(self, t0, sig, pan=0.0, g=1.0):
        i = int(t0 * SR); j = min(self.n, i + len(sig))
        if i >= self.n or j <= i: return
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.buf[0, i:j] += sig[:j - i] * g * l; self.buf[1, i:j] += sig[:j - i] * g * r

# ── 音色 ──
def fm(freq, dur, ratio, index, idecay, a=0.004, d=0.4, s=0.0, r=0.08):
    n = int((dur + r * 6) * SR); t = np.arange(n) / SR
    ind = index * np.exp(-t / idecay)
    return np.sin(2 * np.pi * freq * t + ind * np.sin(2 * np.pi * freq * ratio * t)) * env(n, a, d, s, r, dur)
def pluck(f, dur=0.25): return fm(f, dur, 1.0, 2.2, 0.05, 0.002, 0.18, 0.0, 0.05)           # 短促的拨弦：一格一格往前走
def bell(f, dur=1.5): return fm(f, dur, 3.5, 3.0, 0.4, 0.002, 1.1, 0.0, 0.6) * 0.6           # 玻璃质的钟：匹配上的那一下
def mallet(f, dur=0.6): return fm(f, dur, 4.0, 1.6, 0.03, 0.002, 0.45, 0.0, 0.1) + 0.5 * fm(f, dur, 1.0, 0.0, 1, 0.002, 0.6, 0, 0.1)
def subbass(f, dur):
    n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    return np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * env(n, 0.01, 0.6, 0.55, 0.12, dur) * 0.7
def saw(f, dur, detune=0.006, a=0.6, r=1.2):
    n = int((dur + r * 4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for dv in (-detune, 0, detune):
        ph = (f * (1 + dv) * t + rng.random()) % 1.0; x += 2 * ph - 1
    return x / 3 * env(n, a, 3.0, 0.8, r, dur)
def pad(fs, dur, a=1.2, r=1.6):
    n = int((dur + r * 4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for dv in (-0.004, 0.004):
            x += np.sin(2 * np.pi * f * (1 + dv) * t + rng.random() * 6.28) + 0.25 * np.sin(4 * np.pi * f * (1 + dv) * t)
    return x / (2 * len(fs)) * env(n, a, 4.0, 0.85, r, dur)
def hat(dur=0.05, bright=1.0):
    n = int(0.12 * SR); x = rng.standard_normal(n); x = np.diff(np.concatenate([[0], x]))       # 一阶差分：去掉低频
    return x * np.exp(-np.arange(n) / (SR * dur)) * 0.25 * bright
def tick():                                                                                    # 很轻的机械滴答
    n = int(0.03 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.004) * 0.5
def kick():
    n = int(0.4 * SR); t = np.arange(n) / SR; f = 45 + 70 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * 0.9

# ── 整轨处理（频域，长度取 2 的幂） ──
def _fftlen(n): return 1 << (n - 1).bit_length()
def lowpass(x, fc, order=2):
    L = _fftlen(x.shape[1]); f = np.fft.rfftfreq(L, 1 / SR); g = 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    return np.stack([np.fft.irfft(np.fft.rfft(c, L) * g, L)[:x.shape[1]] for c in x])
def highpass(x, fc):
    L = _fftlen(x.shape[1]); f = np.fft.rfftfreq(L, 1 / SR); g = (f / fc) ** 2 / np.sqrt(1 + (f / fc) ** 4)
    return np.stack([np.fft.irfft(np.fft.rfft(c, L) * g, L)[:x.shape[1]] for c in x])
def reverb(x, seconds=2.4, wet=0.25):
    n = x.shape[1]; L = _fftlen(n + int(seconds * SR)); m = int(seconds * SR); t = np.arange(m) / SR
    out = np.zeros_like(x)
    for c in range(2):
        ir = rng.standard_normal(m) * np.exp(-t * 6.9 / seconds); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
        out[c] = np.fft.irfft(np.fft.rfft(x[c], L) * np.fft.rfft(ir, L), L)[:n]
    return x * (1 - wet) + out * wet * 3
def fade(x, a=1.5, b=3.0):
    n = x.shape[1]; e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    e[:ia] = np.linspace(0, 1, ia) ** 2; e[n - ib:] *= np.linspace(1, 0, ib) ** 2
    return x * e

def finish(name, x):
    x = fade(x); x = x / (np.abs(x).max() + 1e-9) * 0.89
    os.makedirs(OUT, exist_ok=True); wav = os.path.join(OUT, name + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x.T * 32767).astype('<i2').tobytes())
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', wav, '-b:a', '192k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(wav); print('wrote', name, round(x.shape[1] / SR, 1), 's')

# D 多利亚：D E F G A B C。和弦走向 Dm9 → Bbmaj7 → F/C → C6（每个两小节）
PROG = [[50, 53, 57, 60, 64], [46, 50, 53, 57, 62], [48, 53, 57, 60, 65], [48, 52, 55, 57, 64]]
ROOT = [38, 34, 36, 36]

def m1_scan():
    """调调一「逐格」：120 拍/分。十六分音符的拨弦像光标一格一格往前走；每到第四小节，钟声落在『对上了』的那一下。"""
    bpm = 120; b = 60 / bpm; bars = 30; T = Track(bars * 4 * b + 4)
    cell = [0, 2, 3, 2, 4, 3, 2, 1]                                     # 在和弦音里走的固定格子
    for bar in range(bars):
        ch = PROG[(bar // 2) % 4]; t0 = bar * 4 * b
        sec = 0 if bar < 6 else 1 if bar < 14 else 2 if bar < 24 else 3
        for k in range(16):                                             # 拨弦脉冲
            if sec == 0 and k % 2: continue
            f = hz(ch[cell[k % 8]] + 12); g = (0.5 if k % 4 else 0.8) * (0.7 if sec == 3 else 1)
            T.add(t0 + k * b / 4, pluck(f, b / 4), pan=-0.3 + 0.6 * ((k * 5) % 16) / 15, g=g * 0.5)
        if sec >= 1:                                                    # 低音落在一、三拍
            for k in (0, 2): T.add(t0 + k * b, subbass(hz(ROOT[(bar // 2) % 4]), b * 1.5), g=0.55)
            for k in range(8): T.add(t0 + k * b / 2, tick(), pan=0.4, g=0.25 if k % 2 else 0.4)
        if sec >= 1 and bar % 4 == 3:                                   # 对上了：钟
            for i, m in enumerate(ch[1:4]): T.add(t0 + 3 * b + i * 0.06, bell(hz(m + 24), 2.0), pan=-0.2 + 0.2 * i, g=0.5)
        if sec == 2:
            T.add(t0, pad([hz(m) for m in ch[:4]], 4 * b), g=0.35)
            if bar % 2 == 0: T.add(t0, kick(), g=0.5)
        if sec == 3 and bar % 2 == 0: T.add(t0, pad([hz(m) for m in ch[:3]], 8 * b), g=0.25)
    T.add(bars * 4 * b, bell(hz(62 + 12), 3.0), g=0.6)                 # 收束在 D
    x = reverb(highpass(T.buf, 40), 2.0, 0.22); return x

def m2_pattern():
    """调调二「模式」：80 拍/分。木琴质的四音动机反复四遍（{4}），另一声部三音一组错开叠上去，重音不断移位；暖色铺底。"""
    bpm = 80; b = 60 / bpm; bars = 20; T = Track(bars * 4 * b + 4)
    motif4 = [0, 2, 4, 3]; motif3 = [4, 2, 1]
    for bar in range(bars):
        ch = PROG[bar % 4]; t0 = bar * 4 * b
        sec = 0 if bar < 4 else 1 if bar < 9 else 2 if bar < 16 else 3
        for k in range(8):                                              # 八分音符：四音动机
            if sec == 3 and k >= 4: break
            T.add(t0 + k * b / 2, mallet(hz(ch[motif4[k % 4]] + 12), b), pan=-0.35, g=0.55)
        if sec >= 1:                                                    # 三音一组的另一声部，与四音动机错位
            for k in range(8):
                j = (bar * 8 + k) % 3
                T.add(t0 + k * b / 2 + b / 4, mallet(hz(ch[motif3[j]] + 24), b * 0.7), pan=0.35, g=0.32)
        T.add(t0, pad([hz(m) for m in ch[:4]], 4 * b, a=1.5), g=0.45 if sec != 0 else 0.3)
        if sec >= 2:
            T.add(t0, subbass(hz(ROOT[bar % 4] + 12), 3.5 * b), g=0.4)
            for k in range(4): T.add(t0 + k * b + b / 2, hat(0.03, 0.6), pan=0.2, g=0.6)
    T.add(bars * 4 * b, mallet(hz(62 + 12), 2.5), g=0.7); T.add(bars * 4 * b, pad([hz(50), hz(57), hz(62), hz(64)], 2.5), g=0.4)
    return reverb(highpass(T.buf, 40), 2.8, 0.3)

def m3_current():
    """调调三「暗流」：120 拍/分。滤波的锯齿铺底慢慢打开，八分音符的低音推着走；最高处加一条上行琶音，收着用。"""
    bpm = 120; b = 60 / bpm; bars = 30; T = Track(bars * 4 * b + 4); P = Track(bars * 4 * b + 4)
    for bar in range(bars):
        ch = PROG[(bar // 2) % 4]; t0 = bar * 4 * b
        sec = 0 if bar < 6 else 1 if bar < 14 else 2 if bar < 24 else 3
        if bar % 2 == 0:
            for m in ch[:4]: P.add(t0, saw(hz(m), 8 * b, a=1.0, r=1.5), pan=-0.4 + 0.27 * ch.index(m), g=0.3)
        if sec in (1, 2):
            for k in range(8): T.add(t0 + k * b / 2, subbass(hz(ROOT[(bar // 2) % 4]), b * 0.4), g=0.55 if k % 2 == 0 else 0.4)
            for k in range(8): T.add(t0 + k * b / 2 + b / 4, hat(0.025, 0.8), pan=0.3, g=0.5)
        if sec == 2:
            arp = ch[1:] + [m + 12 for m in ch[1:3]]
            for k in range(16): T.add(t0 + k * b / 4, pluck(hz(arp[k % len(arp)] + 12), b / 3), pan=0.25 - 0.5 * (k % 4) / 3, g=0.32)
            if bar % 2 == 0: T.add(t0, kick(), g=0.55)
        if sec == 3 and bar % 2 == 0: T.add(t0, subbass(hz(ROOT[(bar // 2) % 4]), 6 * b), g=0.35)
    # 铺底的滤波随段落打开：引子 500 Hz，推进 1.2 kHz，最高处 3 kHz，收束回到 700 Hz（分段做，再交叉淡化）
    n = P.buf.shape[1]; seg = [(0, 6, 500), (6, 14, 1200), (14, 24, 3000), (24, 31, 700)]; out = np.zeros_like(P.buf)
    for a, z, fc in seg:
        i, j = int(a * 4 * b * SR), min(n, int(z * 4 * b * SR)); w = np.zeros(n); xf = int(0.8 * SR)
        w[i:j] = 1; w[max(0, i - xf):i] = np.linspace(0, 1, i - max(0, i - xf)); w[j:min(n, j + xf)] = np.linspace(1, 0, min(n, j + xf) - j)
        out += lowpass(P.buf, fc) * w
    x = T.buf + out
    return reverb(highpass(x, 35), 2.6, 0.25)

if __name__ == '__main__':
    for name, fn in [('m1', m1_scan), ('m2', m2_pattern), ('m3', m3_current)]:
        finish(name, fn())
