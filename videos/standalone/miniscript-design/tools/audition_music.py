# 审片页的配乐小样：三个方向各 60 秒（引子、推进、最高处、收束），全部用程序合成，不用任何外部素材。
# 由 tools/audition.js 调用，也可以直接运行：python tools/audition_music.py <输出目录>
# 三个方向只是草案：选定之后，正式配乐在 tools/music.py 里按句号重新编排（docs/guides/sound.md 第 2、3 节）。
# 和声进行、速度与配器各自选定，不与工具包内置预设（Dmaj9 – Bm9 – Gmaj9 – A6sus，96 拍/分）共用同一组循环：
#   pulse 终端脉冲：A 大调，I – iii – vi – IV（Aadd9 – C#m7 – F#m7 – Dadd9），100 拍/分，铺底加拨弦琶音
#   chip  八位机：  D 大调，I – IV – vi – V（D – G – Bm – A），112 拍/分，方波主奏、三角波低音
#   mallet 木琴：  G 大调，I – vi – ii – V（Gmaj9 – Em9 – Am9 – D6/9），88 拍/分，6/8 拍，木琴动机加弦乐铺底
import json, os, subprocess, sys, wave
import numpy as np

SR = 44100
TOTAL = 60.0
FADE = (0.6, 3.2)
HP = 32.0                                                          # 高通：去掉 32 Hz 以下的低频轰鸣


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, attack, tau, sustain=0.0):
    """起音线性上冲，再按 tau 指数衰减到 sustain"""
    t = np.arange(n) / SR
    return np.minimum(1.0, t / max(attack, 1e-4)) * (sustain + (1 - sustain) * np.exp(-np.maximum(t - attack, 0) / tau))


def osc(freq, n, detune=0.0, phase=0.0):
    return np.sin(2 * np.pi * freq * (1 + detune) * np.arange(n) / SR + phase)


def endfade(s, ms=8.0):
    """一次性音色的结尾：最后几毫秒余弦收掉，免得截断处咔哒一声"""
    n = int(ms * SR / 1000)
    s[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))
    return s


def pluck(freq, dur, bright=0.5):
    """拨弦：基音加少量二、三次谐波，高次谐波掉得更快"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = osc(freq, n) + bright * osc(2 * freq, n) * np.exp(-t / 0.09) + 0.25 * bright * osc(3 * freq, n) * np.exp(-t / 0.05)
    return endfade(s * env(n, 0.003, dur * 0.3), 20)


def mallet(freq, dur):
    """木琴：基音、上方两个八度的四倍频、十倍频，泛音各自很快衰减"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = osc(freq, n) * np.exp(-t / (dur * 0.42)) + 0.35 * osc(4 * freq, n) * np.exp(-t / 0.07) + 0.10 * osc(10 * freq, n) * np.exp(-t / 0.03)
    return endfade(s * np.minimum(1, t / 0.002), 20)


def square(freq, dur):
    """限带方波：奇次谐波取到 6 kHz 以下，带一点延音（八位机的主奏）"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, 12, 2) if freq * k < 6000)
    return endfade(s * env(n, 0.004, dur * 0.7, sustain=0.3) * 0.55)


def triangle(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(((-1) ** i) * np.sin(2 * np.pi * freq * (2 * i + 1) * t) / (2 * i + 1) ** 2 for i in range(3))
    return endfade(s * env(n, 0.004, dur * 0.55, sustain=0.35) * 1.3)


def pad(freqs, dur, attack=1.6, release=2.0):
    """铺底：每个音两路轻微失谐的正弦，加一点二次谐波，慢起慢落"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for i, f in enumerate(freqs):
        lfo = 0.82 + 0.18 * np.sin(2 * np.pi * (0.05 + 0.027 * i) * t + i * 1.3)
        s += (osc(f, n, -0.0022, i) + osc(f, n, 0.0022, i * 1.7)) * 0.5 * lfo + 0.14 * osc(2 * f, n, 0, i * 0.9)
    s /= len(freqs)
    return s * np.sin(np.clip(t / attack, 0, 1) * np.pi / 2) ** 2 * np.sin(np.clip((dur - t) / release, 0, 1) * np.pi / 2) ** 2


def bass(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return endfade((osc(freq, n) + 0.3 * osc(2 * freq, n)) * np.exp(-t / (dur * 0.5)) * np.minimum(1, t / 0.008), 20)


def noise(dur, tau, seed):
    """打击类的噪声：一阶差分去掉低频，只剩沙沙的高频"""
    n = int(dur * SR)
    x = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR / tau)
    return np.diff(x, prepend=0.0) * 0.5


class Mix:
    def __init__(self):
        self.n = int(TOTAL * SR); self.x = np.zeros((2, self.n))

    def put(self, sig, t, gain=1.0, pan=0.5):
        i = int(round(t * SR))
        if i < 0:                                                       # 起点在 0 之前的，掐掉开头那一截
            sig = sig[-i:]; i = 0
        j = min(self.n, i + len(sig))
        if j <= i:
            return
        seg = sig[: j - i] * gain; pan = min(max(pan, 0.0), 1.0)
        self.x[0, i:j] += seg * np.sqrt(1 - pan); self.x[1, i:j] += seg * np.sqrt(pan)

    def master(self, wet, decay, cutoff, seed):
        x = self.x
        y = (1 - wet) * x + wet * reverb(x, decay, 2.6, seed) if wet > 0 else x
        f = np.fft.rfftfreq(self.n, 1 / SR)
        shape = 1 / np.sqrt(1 + (f / cutoff) ** 4) * (f / HP) ** 2 / np.sqrt(1 + (f / HP) ** 4)    # 高处压到 cutoff 以下，低处切掉 HP 以下
        y = np.stack([np.fft.irfft(np.fft.rfft(y[c]) * shape, self.n) for c in range(2)])
        t = np.arange(self.n) / SR
        y *= np.clip(t / FADE[0], 0, 1) * np.clip((TOTAL - t) / FADE[1], 0, 1)
        y = np.tanh(y / (np.abs(y).max() + 1e-9) * 1.1) / np.tanh(1.1)       # 轻微软限幅，压掉偶发的尖峰
        return y * (10 ** (-3 / 20) / (np.abs(y).max() + 1e-9))


def reverb(x, decay, length, seed):
    """指数衰减的噪声脉冲，线性卷积（补到 2 的幂再变换）"""
    rng = np.random.default_rng(seed)
    n = int(length * SR); t = np.arange(n) / SR
    N = 1 << int(np.ceil(np.log2(x.shape[1] + n)))
    out = np.zeros_like(x)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t / decay); ir[: int(0.015 * SR)] = 0
        out[ch] = np.fft.irfft(np.fft.rfft(x[ch], N) * np.fft.rfft(ir, N), N)[: x.shape[1]]
    return out * (np.abs(x).max() / max(1e-9, np.abs(out).max()))


def analyze(y, sections):
    """每段的电平与三段频谱占比（低于 150 Hz、150–1500 Hz、高于 1500 Hz），单位 dB"""
    rows = []
    for name, a, b in sections:
        seg = y[:, int(a * SR):int(b * SR)]
        p = np.abs(np.fft.rfft(seg[0] * np.hanning(seg.shape[1]))) ** 2
        f = np.fft.rfftfreq(seg.shape[1], 1 / SR); tot = p.sum() + 1e-20
        rows.append({'section': name, 'start': a, 'end': b, 'rms_db': round(float(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9)), 1),
                     'low_db': round(float(10 * np.log10(p[f < 150].sum() / tot)), 1),
                     'mid_db': round(float(10 * np.log10(p[(f >= 150) & (f < 1500)].sum() / tot)), 1),
                     'high_db': round(float(10 * np.log10(p[f >= 1500].sum() / tot)), 1)})
    return rows


# ── 方向一：终端脉冲 ────────────────────────────────────────────────────────────
def dir_pulse():
    beat = 60 / 100.0; eighth = beat / 2; clen = 8 * beat                 # 每个和弦两小节
    PAD = [[57, 61, 64, 71], [49, 56, 59, 64], [54, 57, 61, 64], [50, 57, 64, 66]]
    TOP = [[64, 68, 71, 73], [61, 64, 68, 73], [61, 64, 68, 73], [62, 66, 69, 73]]
    ROOT = [45, 37, 42, 38]
    PAT = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2]
    m = Mix()
    for k in range(int(np.ceil(TOTAL / clen))):
        t0 = k * clen; c = k % 4
        m.put(pad([hz(v) for v in PAD[c]], clen + 1.2), t0 - 0.3, 0.42)
        for s in range(16):
            ts = t0 + s * eighth
            if ts >= TOTAL - 1.5: break
            sparse = ts < 9.6 or ts >= 48.0
            if sparse and s % 4:
                continue                                                   # 引子与收束：每两拍拨一下
            g = 0.30 if sparse else 0.36 * (1.0 if s % 4 == 0 else 0.72)
            m.put(pluck(hz(TOP[c][PAT[s]]), 0.7, 0.8), ts, g, 0.36 + 0.28 * (s % 2))
        if 9.6 <= t0 < 48.0:                                               # 推进与最高处：每小节第一、三拍一个低音
            for b in (0, 2):
                m.put(bass(hz(ROOT[c]), 1.5), t0 + b * beat, 0.46)
        if 28.8 <= t0 < 48.0:
            for s in range(16):
                if s % 2:
                    m.put(noise(0.05, 0.007, 100 + s), t0 + s * eighth, 0.11, 0.62)   # 反拍上的轻噪声点
    # 最高处的旋律动机（A 大调五声音：A B C# E F#）：四句，每句占一个和弦，后两句是前两句的上行与收尾
    MOT = [[(28.8, 76, 1.0), (29.4, 73, 0.5), (29.7, 71, 0.5), (30.0, 73, 1.4)],
           [(33.6, 69, 0.5), (33.9, 71, 0.5), (34.2, 73, 1.0), (34.8, 76, 2.2)],
           [(38.4, 78, 1.0), (39.0, 76, 0.5), (39.3, 73, 0.5), (39.6, 71, 1.4)],
           [(43.2, 73, 0.5), (43.5, 71, 0.5), (43.8, 69, 1.0), (44.4, 66, 2.4)]]
    for ph in MOT:
        for ts, note, dur in ph:
            m.put(pluck(hz(note), 1.6, 0.35), ts, 0.30 * (1.0 if dur >= 1.0 else 0.8), 0.5)
    y = m.master(0.24, 1.4, 6500, 11)
    return y, [('引子', 0, 9.6), ('推进', 9.6, 28.8), ('最高处', 28.8, 48.0), ('收束', 48.0, 60.0)]


# ── 方向二：八位机 ──────────────────────────────────────────────────────────────
def dir_chip():
    beat = 60 / 112.0; eighth = beat / 2; sixteenth = beat / 4; clen = 8 * beat
    CHORD = [[62, 66, 69, 74], [55, 59, 62, 67], [59, 62, 66, 71], [57, 61, 64, 69]]   # D G Bm A
    RIFF = [[81, 78, 76, 74], [81, 78, 74, 71], [83, 78, 76, 74], [81, 76, 73, 69]]   # 每个和弦四个音，由高到低
    ROOT = [38, 43, 35, 45]
    SLOTS = [0, 3, 4, 6, 8, 11, 12, 14]
    ORDER = [0, 1, 2, 0, 3, 2, 1, 0]
    m = Mix()
    for k in range(int(np.ceil(TOTAL / clen))):
        t0 = k * clen; c = k % 4
        if t0 < 51.4:
            for s in range(16):                                            # 三角波低音：每拍一下，二、四拍的后半拍走五度
                tb = t0 + s * eighth
                if tb >= TOTAL - 1.0: break
                if s % 2 == 0:
                    lv = (0.42 if s % 4 == 0 else 0.30) * (0.62 if t0 < 8.6 else 1.0)
                    m.put(triangle(hz(ROOT[c]), beat * 0.9), tb, lv)
                elif s in (3, 7, 11, 15):
                    m.put(triangle(hz(ROOT[c] + 7), eighth * 0.8), tb, 0.26)
            sparse, full = t0 < 8.6, 8.6 <= t0
            for i, s in enumerate(SLOTS):                                   # 方波主奏：八个音的短句
                ts = t0 + s * eighth
                if ts >= TOTAL - 1.0: break
                if sparse and i not in (0, 4):
                    continue
                if full:
                    dur = 0.5 if i == len(SLOTS) - 1 else 0.22
                    m.put(square(hz(RIFF[c][ORDER[i]]), dur), ts, 0.50, 0.5)
            if 25.7 <= t0 < 42.9:
                arp = CHORD[c] + [CHORD[c][0] + 12]
                for s in range(32):                                         # 十六分音符的琶音通道
                    ts = t0 + s * sixteenth
                    if ts < TOTAL - 1.0:
                        m.put(square(hz(arp[[0, 1, 2, 3, 2, 1][s % 6]] + 12), sixteenth * 0.9), ts, 0.11, 0.34 if s % 2 else 0.66)
                for s in range(16):
                    if s % 2:
                        m.put(noise(0.04, 0.006, 200 + s), t0 + s * eighth, 0.10 if s % 4 == 1 else 0.16, 0.58)
    for i, note in enumerate(CHORD[0] + [CHORD[0][0] + 12]):               # 收束：D 和弦逐个叠上去，一起延长
        m.put(square(hz(note), 3.6), 51.43 + i * 0.09, 0.26, 0.3 + 0.13 * i)
    m.put(triangle(hz(38), 3.0), 51.43, 0.42); m.put(noise(0.12, 0.02, 300), 51.43, 0.2, 0.5)
    y = m.master(0.10, 0.7, 7000, 22)
    return y, [('引子', 0, 8.6), ('推进', 8.6, 25.7), ('最高处', 25.7, 42.9), ('收束', 42.9, 60.0)]


# ── 方向三：木琴 ────────────────────────────────────────────────────────────────
def dir_mallet():
    eighth = 60 / 88.0 / 3; clen = 24 * eighth                               # 6/8 拍，每个和弦四小节
    PAD = [[55, 59, 62, 66, 69], [52, 55, 59, 62, 66], [57, 60, 64, 67, 71], [50, 57, 59, 64, 66]]   # Gmaj9  Em9  Am9  D6/9
    TOP = [[67, 71, 74, 78, 81], [64, 67, 71, 74, 78], [64, 69, 72, 76, 79], [66, 69, 74, 78, 81]]
    ROOT = [43, 40, 45, 38]
    PHRASE = [(0, 2), (2, 3), (3, 4), (6, 2), (8, 1), (9, 2), (12, 1), (14, 2), (15, 3), (18, 1), (20, 0), (21, 1)]
    m = Mix()
    for k in range(int(np.ceil(TOTAL / clen))):
        t0 = k * clen; c = k % 4
        if t0 >= 52.3:
            break
        end = min(clen + 1.5, 52.3 - t0 + 0.9)                              # 最后一个和弦接到收束的长音为止
        m.put(pad([hz(v) for v in PAD[c]], end, 1.2, 1.8), t0 - 0.3, 0.40)
        sparse, full = t0 < 10.9, 10.9 <= t0
        peak, closing = 27.3 <= t0 < 43.6, t0 >= 43.6
        if sparse or full:
            for slot, idx in PHRASE:
                if sparse and slot not in (0, 9):
                    continue
                if closing and slot > 9:                                     # 收束前只留前半句
                    continue
                ts = t0 + slot * eighth
                m.put(mallet(hz(TOP[c][idx]), 0.9), ts, 0.60 if slot % 3 == 0 else 0.44, 0.42 + 0.12 * idx)
                if peak:
                    m.put(mallet(hz(TOP[c][idx] - 12), 0.9), ts, 0.26, 0.5)   # 最高处：低八度叠一层
        if full:
            for slot, off in ((0, 0), (6, 7), (12, 0), (18, 7)):
                m.put(bass(hz(ROOT[c] + off), 1.0), t0 + slot * eighth, 0.40)
        if peak:
            for s in range(24):
                m.put(noise(0.05, 0.012, 400 + s), t0 + s * eighth, 0.07 if s % 3 else 0.11, 0.62)
    # 收束：G 和弦从下往上滚一遍，铺底留住
    m.put(pad([hz(v) for v in PAD[0]], TOTAL - 52.3, 0.8, 3.0), 52.3, 0.46)
    for i, note in enumerate([55, 59, 62, 66, 69, 71, 74]):
        m.put(mallet(hz(note), 2.2), 52.6 + i * 0.27, 0.6 - 0.03 * i, 0.3 + 0.1 * i)
    y = m.master(0.30, 1.8, 6000, 33)
    return y, [('引子', 0, 10.9), ('推进', 10.9, 27.3), ('最高处', 27.3, 43.6), ('收束', 43.6, 60.0)]


def write_wav(path, y):
    x = (np.clip(y.T, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())


def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    ffmpeg = os.environ.get('LVS_FFMPEG') or 'ffmpeg'
    meta = []
    for key, fn in (('pulse', dir_pulse), ('chip', dir_chip), ('mallet', dir_mallet)):
        y, sections = fn()
        wav = os.path.join(out, key + '.wav'); write_wav(wav, y)
        subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '160k', os.path.join(out, key + '.mp3')], check=True)
        os.remove(wav)
        rows = analyze(y, sections)
        print(key, '峰值 %.3f' % np.abs(y).max(), '整体 %.1f dB' % (20 * np.log10(np.sqrt(np.mean(y ** 2)))), '|', '  '.join('%s %s dB (低 %s 中 %s 高 %s)' % (r['section'], r['rms_db'], r['low_db'], r['mid_db'], r['high_db']) for r in rows), flush=True)
        meta.append({'key': key, 'file': key + '.mp3', 'seconds': TOTAL, 'peak': round(float(np.abs(y).max()), 3), 'sections': rows})
    json.dump(meta, open(os.path.join(out, 'music.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
