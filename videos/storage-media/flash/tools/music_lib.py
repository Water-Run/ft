# 系列「存储介质」的配乐库：四音动机、和声与合成用的音色。三集各自的 tools/music.py 导入它，按本集的时间线编排。
# 全部程序合成（numpy），固定种子；混响逐个音符做并缓存，不对整条分轨做长变换。
#
# 四音动机：D – A – B – F♯（上行五度、上行二度、再上行五度），停在三音上不解决——像「一位数据是怎样被记下的」这个问题；
# 收束时把最后一个音换成 D（D – A – B – D），回到主音。节奏是长、中、短、长，最后一个音跨进下一小节。
import numpy as np

BPM = 96.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT

MOTIF = (62, 69, 71, 78)            # D4 A4 B4 F#5
MOTIF_REST = (62, 69, 71, 74)       # D4 A4 B4 D5
MOTIF_RHYTHM = ((0.0, 1.5), (1.5, 1.0), (2.5, 0.5), (3.0, 2.0))    # (起拍, 时值)，单位是拍

# 和声：D 大调，I – vi – IV – V，每个和弦两小节；tones 是铺底与分解和弦用的音
CHORDS = (
    {"name": "D", "root": 38, "tones": (62, 66, 69, 73, 76)},      # D F# A C# E
    {"name": "Bm", "root": 35, "tones": (59, 62, 66, 69, 73)},     # B D F# A C#
    {"name": "G", "root": 43, "tones": (59, 62, 66, 69, 74)},      # B D F# A D
    {"name": "A", "root": 45, "tones": (57, 62, 64, 69, 73)},      # A D E A C#
)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def _tt(d, sr):
    return np.arange(int(d * sr)) / sr


# ── 音色 ──
def piano(m, d, sr, vel=1.0):
    """毛毡钢琴：谐波按 1/k^1.3 衰减，高次谐波消失得更快，起音带一点软噪声。"""
    t = _tt(d + 0.6, sr); f = hz(m); y = np.zeros(len(t))
    for k in range(1, 9):
        fk = f * k * (1 + 0.0004 * k * k)                        # 轻微的不谐和，琴弦的泛音比整数倍略高
        if fk > 7000: break
        y += np.sin(2 * np.pi * fk * t + 0.3 * k) * (vel ** (0.6 + 0.25 * k)) / k ** 1.3 * np.exp(-t * (1.1 + 0.75 * k))
    thump = np.random.default_rng(m).standard_normal(len(t)) * np.exp(-t / 0.006) * 0.05
    return (y + thump) * np.minimum(1, t / 0.004) * np.clip((d + 0.6 - t) / 0.6, 0, 1)


def pluck(m, d, sr, bright=0.4):
    """木质拨弦：基频加一个很快消失的四倍频。"""
    t = _tt(d + 0.3, sr); f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / (0.18 + d * 0.25)) + bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.05) + 0.3 * bright * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t / 0.012)
    return y * np.minimum(1, t / 0.002) * np.clip((d + 0.3 - t) / 0.3, 0, 1)


def bell(m, d, sr, ratio=3.5, index=1.1):
    """玻璃钟音：FM 合成，调制指数随时间衰减。index 越大越「金属」；太大时 3–6 kHz 的敲击瞬态会扎耳。"""
    t = _tt(d + 1.2, sr); f = hz(m)
    mod = np.sin(2 * np.pi * f * ratio * t) * index * np.exp(-t / (0.25 + d * 0.2))
    y = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / (0.5 + d * 0.35)) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3)
    return y * np.minimum(1, t / 0.003) * np.clip((d + 1.2 - t) / 1.2, 0, 1)


def synth(m, d, sr, wow=0.0, top=6000):
    """模拟合成器的锯齿：谐波按 1/k 排列，高次谐波衰减得更快（滤波器随时间关上）；wow 给一点磁带的抖晃；top 是最高谐波的频率。"""
    t = _tt(d + 0.25, sr); f = hz(m); y = np.zeros(len(t))
    tw = t + (wow * np.sin(2 * np.pi * 0.55 * t) / (2 * np.pi * 0.55) if wow else 0)
    for k in range(1, 11):
        if f * k > top: break
        y += np.sin(2 * np.pi * f * k * tw) / k * np.exp(-t * (1.4 + 2.4 * (k - 1)))
    return y * np.minimum(1, t / 0.006) * np.clip((d + 0.25 - t) / 0.25, 0, 1)


def pad(notes, d, sr, atk=0.6, rel=1.2, bright=4, det=0.004, seed=1):
    """铺底：每个音三个微失谐的加法合成锯齿（只取前 bright 个谐波，越少越暗），左右分开。返回 (2, n)。"""
    t = _tt(d + rel, sr); y = np.zeros((2, len(t))); rng = np.random.default_rng(seed)
    env = np.minimum(1, t / atk) ** 1.5 * np.clip((d + rel - t) / rel, 0, 1) ** 1.5
    for i, m in enumerate(notes):
        f = hz(m); pan = (-0.5, 0.4, -0.2, 0.55, 0.0)[i % 5]
        for j, dt in enumerate((-det, 0.0, det)):
            ph = rng.uniform(0, 2 * np.pi); tone = np.zeros(len(t))
            for k in range(1, bright + 1):
                if f * k > 5000: break
                tone += np.sin(2 * np.pi * f * (1 + dt) * k * t + ph * k) / k
            p = float(np.clip(pan + (j - 1) * 0.25, -1, 1))
            y[0] += tone * np.sqrt(0.5 * (1 - p)); y[1] += tone * np.sqrt(0.5 * (1 + p))
    return y * env / (3 * len(notes))


def bass(m, d, sr):
    """低音：正弦加一点二次、三次谐波，起音柔和。"""
    t = _tt(d + 0.15, sr); f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)
    return y * np.minimum(1, t / 0.02) * np.clip((d + 0.15 - t) / 0.15, 0, 1) * (0.6 + 0.4 * np.exp(-t / 0.6))


def kick(sr):
    t = _tt(0.4, sr); f = 44 + 60 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.16) * np.minimum(1, t / 0.002)


def tick(sr, hi=False):
    """很轻的机械滴答。"""
    t = _tt(0.05, sr); f = 2100 if hi else 1500
    return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) * np.minimum(1, t / 0.0008)


def shaker(sr, seed=3):
    t = _tt(0.08, sr); x = np.diff(np.random.default_rng(seed).standard_normal(len(t)), prepend=0)
    return x / (np.abs(x).max() + 1e-9) * np.exp(-t / 0.02) * np.minimum(1, t / 0.004)


def boom(sr):
    """段落落点：很低的一声，加一片向下收的空气声。"""
    t = _tt(2.2, sr); f = 36 + 30 * np.exp(-t / 0.1)
    y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.6)
    x = np.random.default_rng(7).standard_normal(len(t)); X = np.fft.rfft(x); fq = np.fft.rfftfreq(len(x), 1 / sr)
    air = np.fft.irfft(X * (fq > 1800) * (fq < 7000), len(x)) * np.exp(-t / 0.5)
    return (y + 0.18 * air / (np.abs(air).max() + 1e-9)) * np.minimum(1, t / 0.003)


def riser(d, sr, seed=11):
    """段落前的铺垫：越来越亮的噪声。"""
    t = _tt(d, sr); k = t / d; x = np.random.default_rng(seed).standard_normal(len(t))
    X = np.fft.rfft(x); fq = np.fft.rfftfreq(len(x), 1 / sr)
    lo = np.fft.irfft(X * (fq > 600) * (fq < 3000), len(x)); hi = np.fft.irfft(X * (fq >= 3000) * (fq < 9000), len(x))
    return (lo * (1 - k) + hi * k) * k ** 2.4 * np.clip((d - t) / 0.03, 0, 1)


# ── 混音用的两个小工具 ──
class Mixer:
    """分轨累加器：put 把单声道（带声像）或立体声片段放到时间线上。"""

    def __init__(self, sr, n, names):
        self.sr, self.n = sr, n
        self.stems = {k: np.zeros((2, n)) for k in names}

    def put(self, name, sig, t, g=1.0, pan=0.0):
        i = int(round(t * self.sr))
        if sig.ndim == 1:
            sig = np.stack([sig * np.sqrt(0.5 * (1 - pan)), sig * np.sqrt(0.5 * (1 + pan))])
        if i < 0: sig = sig[:, -i:]; i = 0
        j = min(self.n, i + sig.shape[1])
        if j > i: self.stems[name][:, i:j] += sig[:, : j - i] * g

    def mixdown(self, gains):
        return sum(self.stems[k] * gains[k] for k in self.stems)


class Reverb:
    """逐音符的混响：指数衰减的噪声做脉冲响应，按变换长度缓存其频谱；湿声的峰值归一到干声的峰值。"""

    def __init__(self, sr, decay=1.1, seed=5):
        self.sr = sr; self.n = int(decay * 2.2 * sr); t = np.arange(self.n) / sr
        rng = np.random.default_rng(seed)
        self.ir = [rng.standard_normal(self.n) * np.exp(-t / (decay / 3.0)) for _ in range(2)]
        for c in range(2): self.ir[c][: int(0.012 * sr)] = 0
        self.f = {}

    def wet(self, sig2):
        n = sig2.shape[1] + self.n; nf = 1 << int(np.ceil(np.log2(n)))
        if nf not in self.f: self.f[nf] = [np.fft.rfft(self.ir[c], nf) for c in range(2)]
        out = np.stack([np.fft.irfft(np.fft.rfft(sig2[c], nf) * self.f[nf][c], nf)[:n] for c in range(2)])
        return out * (np.abs(sig2).max() / max(1e-9, np.abs(out).max()))


# ── 编排 ──
# plan：每小节一项 {"t": 起点秒, "sec": "intro" | "build" | "climax" | "resolve", "i": 段内第几小节, "n": 这一段共几小节}
def chord_at(plan, b):
    p = plan[b]
    if p["sec"] == "resolve":                         # 收束：G、A，然后停在主和弦上
        return CHORDS[0] if p["i"] >= p["n"] - 2 else CHORDS[2 + p["i"] % 2]
    return CHORDS[(b // 2) % 4]


def motif_notes(motif):
    return [(m, t0 * BEAT, d * BEAT) for m, (t0, d) in zip(motif, MOTIF_RHYTHM)]


def _voice(mx, rev, cache, stem, make, key, t, g, pan=0.0, wet=0.35):
    """同一个音只算一次：干声与混响湿声都放进缓存。"""
    if key not in cache:
        dry = make(); cache[key] = (dry, rev.wet(dry if dry.ndim == 2 else np.stack([dry, dry])))
    dry, wt = cache[key]
    mx.put(stem, dry, t, g, pan); mx.put(stem, wt, t, g * wet)


def _pad(mx, rev, cache, notes, d, t, g, atk=0.6, rel=1.2, bright=4, wet=0.5):
    key = ("pad", tuple(notes), round(d, 3), atk, bright)
    if key not in cache:
        dry = pad(notes, d, mx.sr, atk, rel, bright); cache[key] = (dry, rev.wet(dry))
    dry, wt = cache[key]
    mx.put("pad", dry, t, g); mx.put("pad", wt, t, g * wet)


GAINS = {
    "a": {"keys": 0.50, "pad": 0.42, "bass": 0.30, "fx": 0.40},
    "b": {"lead": 0.40, "arp": 0.30, "pad": 0.36, "bass": 0.30, "kick": 0.34, "perc": 0.22, "fx": 0.40},
    "c": {"lead": 0.40, "spark": 0.20, "arp": 0.28, "pad": 0.40, "bass": 0.40, "fx": 0.40},
}
PADK = {"a": 1.0, "b": 1.0, "c": 1.9}          # 钟音本身很亮，铺底要加厚才有托底


def render(mx, rev, plan, direction):
    """按 plan 编排一个方向。三个方向用同一个动机与和声，只换配器：
    a「标本台」毛毡钢琴与弦乐，没有鼓；b「机械年代」模拟合成器、脉冲与轻鼓；c「光与玻璃」钟音、铺底与零星的高音。"""
    sr, cache = mx.sr, {}
    for b, p in enumerate(plan):
        t0, sec, i, n = p["t"], p["sec"], p["i"], p["n"]
        ch = chord_at(plan, b); tones = ch["tones"]; low = (tones[0] - 12, tones[1] - 12, tones[2] - 12, tones[3] - 12)
        hold = sec == "resolve" and i >= n - 2                 # 最后两小节：停在主和弦上
        if hold:
            if i == n - 2: _pad(mx, rev, cache, low, 2 * BAR, t0, 0.5 * PADK[direction], atk=0.5, rel=2.4, bright=3)
        else:
            _pad(mx, rev, cache, low, BAR, t0, {"intro": 0.36, "build": 0.48, "climax": 0.62, "resolve": 0.44}[sec] * PADK[direction], atk=0.9 if sec == "intro" else 0.5, bright=6 if sec == "climax" else 3)
        if not (sec == "intro" and i < 2):
            mx.put("bass", bass(ch["root"], BAR * (0.95 if sec in ("intro", "resolve") else 0.5), sr), t0, {"intro": 0.5, "build": 0.6, "climax": 0.75, "resolve": 0.55}[sec])
            if sec in ("build", "climax"): mx.put("bass", bass(ch["root"] + 7, BAR * 0.45, sr), t0 + 2 * BEAT, 0.42)
        if sec == "climax" and i == 0: mx.put("fx", boom(sr), t0, 0.8)
        if sec == "build" and i == n - 2: mx.put("fx", riser(2 * BAR, sr), t0, 0.26)       # 进入最高处之前的铺垫
        if sec == "climax" and i == n - 2: mx.put("fx", riser(2 * BAR, sr, 12), t0, 0.3)  # 收束之前的铺垫
        # 动机：每四小节问一次（停在三音上），隔两小节答一次（回到主音）
        if hold: q = None
        elif sec == "resolve": q = (MOTIF_REST, 0.7) if i == 0 else None
        elif i % 4 == 0: q = (MOTIF, {"intro": 0.62, "build": 0.7, "climax": 0.86}[sec])
        elif i % 4 == 2: q = (MOTIF_REST, 0.6 if sec != "climax" else 0.76)
        else: q = None

        if direction == "a":
            def key(m, d, t, g, pan=0.0):
                _voice(mx, rev, cache, "keys", lambda: piano(m, d, sr), ("p", m, round(d, 3)), t, g, pan, 0.4)
            if sec == "intro" and not hold:
                key(tones[2], 2.0, t0, 0.3, -0.25); key(tones[4], 2.0, t0 + 2 * BEAT, 0.24, 0.25)
            elif not hold:
                pat = (0, 2, 4, 3, 1, 3, 4, 2) if b % 2 == 0 else (0, 3, 2, 4, 1, 2, 3, 4)
                for k, idx in enumerate(pat):
                    tn = t0 + k * BEAT / 2
                    key(tones[idx], 0.9, tn, (0.32 if k % 4 == 0 else 0.22) * (1.15 if sec == "climax" else 1.0), -0.35 + 0.1 * (k % 8))
                    if sec == "climax" and k % 2 == 0: key(tones[idx] + 12, 0.7, tn, 0.13, 0.4)
            if q:
                for m, off, d in motif_notes(q[0]):
                    key(m, d + 0.4, t0 + off, q[1], 0.1)
                    if sec == "climax": key(m + 12, d + 0.4, t0 + off, q[1] * 0.5, -0.2)
            if hold and i == n - 2:
                for m, g in ((50, 0.5), (57, 0.4), (62, 0.5), (66, 0.34), (69, 0.4), (74, 0.46)): key(m, 4.0, t0, g, (m - 62) / 40)

        elif direction == "b":
            def lead(m, d, t, g, pan=0.0, wow=0.0):
                _voice(mx, rev, cache, "lead", lambda: synth(m, d, sr, wow, 5000), ("s", m, round(d, 3), wow, 5000), t, g, pan, 0.3)
            def arp(m, d, t, g, pan=0.0):
                _voice(mx, rev, cache, "arp", lambda: synth(m, d, sr, 0.0, 3500), ("s", m, round(d, 3), 0.0, 3500), t, g, pan, 0.25)
            if sec in ("build", "climax"):                      # 高八度的低音：轮廓清楚，小音箱上也听得到
                mx.put("bass", bass(ch["root"] + 12, BAR * 0.25, sr), t0, 0.3); mx.put("bass", bass(ch["root"] + 12, BAR * 0.25, sr), t0 + 2 * BEAT, 0.24)
            if not hold:
                pat = (0, 2, 4, 2, 1, 3, 4, 3) if b % 2 == 0 else (0, 3, 2, 4, 1, 2, 4, 2)
                for k, idx in enumerate(pat):
                    if sec == "intro" and i < 2 and k % 4: continue          # 引子前两小节只留每小节第一拍
                    arp(tones[idx] + 12, 0.3, t0 + k * BEAT / 2, (0.5 if k % 4 == 0 else 0.36) * (1.2 if sec == "climax" else 1.0), 0.5 * np.sin(k * 1.3 + b))
                    if sec == "climax": arp(tones[idx] + 24, 0.2, t0 + k * BEAT / 2, 0.16, -0.5 * np.sin(k * 1.3 + b))
                for beat in range(4):
                    tb = t0 + beat * BEAT
                    if sec == "intro" and i < 2: continue
                    if beat in (0, 2) and sec != "intro":
                        mx.put("kick", kick(sr), tb, (1.0 if beat == 0 else 0.85) if sec == "climax" else (0.9 if beat == 0 else 0.7))
                    if beat in (1, 3): mx.put("perc", tick(sr, beat == 3), tb, 0.7, 0.25)
                    if sec == "climax":                                   # 最高处：八分音符的沙锤，加十六分音符的弱拍
                        mx.put("perc", shaker(sr, beat), tb + BEAT / 2, 0.85, -0.3)
                        for q4 in (1, 3): mx.put("perc", shaker(sr, beat * 4 + q4), tb + q4 * BEAT / 4, 0.32, 0.3)
            if q:
                for m, off, d in motif_notes(q[0]):
                    lead(m, d + 0.2, t0 + off, q[1], 0.1, 0.0016)            # 动机带一点磁带式的抖晃
                    if sec == "climax": lead(m + 12, d + 0.2, t0 + off, q[1] * 0.45, -0.2, 0.0016)
            if hold and i == n - 2:
                for k, m in enumerate((50, 57, 62, 66, 69, 74)): lead(m, 3.5, t0 + k * BEAT / 4, 0.42, -0.4 + 0.16 * k)

        else:
            def bl(m, d, t, g, pan=0.0, ratio=3.5):
                _voice(mx, rev, cache, "lead", lambda: bell(m, d, sr, ratio), ("b", m, round(d, 3), ratio), t, g, pan, 0.5)
            rng = np.random.default_rng(1000 + b)
            if sec in ("build", "climax"):
                mx.put("bass", bass(ch["root"] + 12, BAR * 0.5, sr), t0, 0.34)
            if not hold:
                mx.put("spark", pluck(tones[2] + 12, 1.6, sr, 0.2), t0, 0.5, -0.3); mx.put("spark", pluck(tones[4] + 12, 1.6, sr, 0.2), t0 + 2 * BEAT, 0.42, 0.3)
                for k in range({"intro": 0, "build": 2, "climax": 4, "resolve": 1}[sec]):
                    bl(tones[int(rng.integers(0, 5))] + 12, 0.5, t0 + float(rng.integers(0, 8)) * BEAT / 2, 0.16 + 0.08 * float(rng.random()), float(rng.uniform(-0.7, 0.7)), 2.0)
                if sec in ("build", "climax"):                             # 中音区的分解和弦，给钟音一个托底
                    pat = (0, 2, 4, 3, 1, 3, 4, 2) if b % 2 == 0 else (0, 3, 2, 4, 1, 2, 3, 4)
                    for k, idx in enumerate(pat):
                        if sec == "build" and i < 4 and k % 2: continue
                        mx.put("arp", pluck(tones[idx], 0.9, sr, 0.25), t0 + k * BEAT / 2, (0.42 if k % 4 == 0 else 0.3) * (1.2 if sec == "climax" else 1.0), -0.35 + 0.1 * (k % 8))
            if q:
                for m, off, d in motif_notes(q[0]):
                    bl(m, d + 0.3, t0 + off, q[1], 0.1)
                    if sec == "climax": bl(m + 12, d + 0.3, t0 + off, q[1] * 0.4, -0.25, 2.0)
            if hold and i == n - 2:
                for k, m in enumerate((62, 66, 69, 74, 78, 81, 86)): bl(m, 3.0, t0 + k * BEAT / 2, 0.5 - 0.04 * k, -0.5 + 0.16 * k)
    return mx.mixdown(GAINS[direction])
