# Carbon Design 一片的配乐脚本（docs/guides/sound.md 第 3.1 节）。
# 三个调调共用一套和声与动机，由 project.json 的 audio.mood 选：pulse（脉冲）/ weave（交错）/ space（留白）。
#   - 和声：四度叠置（F–B–E–A、C 上的 E–A–D–G、E–A–D–G、A–D–G–C），相邻和弦共用上方的四度结构，换和弦时声音不跳。
#   - 动机：不断除以二——一小节 2 个二分音符 → 4 个四分 → 8 个八分 → 16 个十六分；脉冲调调在最高处把八分音符再分成十六分。
#   - 配器：正弦与调频合成的拨弦、钟音、铺底与低音，外加极轻的节拍；不用鼓组、铜管与合唱。
# 审片页小样：python tools/music_demo.py → out/audition/music-<调调>.mp3（不入库）。
# 约定：compose(ctx) 返回 (2, N)；确定性（随机数固定种子）；逐音符缓存；不对整轨做长卷积。
import numpy as np

FADE = (2.5, 3.0)
SR = 48000
_cache = {}

MOODS = {
    'pulse': {'name': '脉冲', 'bpm': 100, 'bass': 'bar'},
    'weave': {'name': '交错', 'bpm': 96, 'bass': 'bar'},
    'space': {'name': '留白', 'bpm': 84, 'bass': 'long'},
}

# 每个和弦两小节。bass 为低音，pad 为铺底的四个音，arp 为拨弦与钟音取音的五个音（由低到高）。
CHORDS = [
    {'bass': 41, 'pad': [53, 59, 64, 69], 'arp': [69, 71, 76, 77, 81]},   # F–B–E–A（F 大七升十一）
    {'bass': 48, 'pad': [52, 57, 62, 67], 'arp': [67, 69, 74, 76, 79]},   # C 上的 E–A–D–G（C 六九）
    {'bass': 40, 'pad': [52, 57, 62, 67], 'arp': [64, 69, 74, 76, 79]},   # E–A–D–G（E 小十一）
    {'bass': 45, 'pad': [57, 62, 67, 72], 'arp': [67, 69, 72, 74, 76]},   # A–D–G–C（A 十一挂四）
]

# 各场景的能量（0–1）：铺底常在；≥0.40 出拨弦或钟音；≥0.55 出低音；≥0.60 出节拍；≥0.85 进入最高处。
FILM = {'open': 0.30, 'origin': 0.45, 'idea': 0.50, 'grid': 0.65, 'type': 0.70, 'color': 0.90, 'parts': 1.00, 'close': 0.70, 'credits': 0.35}
DEMO = {'intro': 0.25, 'build': 0.60, 'peak': 1.00, 'resolve': 0.35}


def energies(scenes):
    ids = [s.get('id') for s in scenes]
    if ids and all(i in FILM for i in ids):
        return [FILM[i] for i in ids]
    if ids and all(i in DEMO for i in ids):
        return [DEMO[i] for i in ids]
    k = max(1, len(scenes))
    return [0.25 + 0.75 * (1 - abs(2 * (i + 0.5) / k - 1)) for i in range(k)]


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def _edge(n, attack, release):
    """首尾的升余弦包络，避免起音与收尾的爆音。"""
    e = np.ones(n)
    a = min(n, max(1, int(attack * SR)))
    r = min(n, max(1, int(release * SR)))
    e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    e[n - r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(r) / r)
    return e


def pluck(m, dur, bright=0.5):
    """拨弦：基音加三个快速衰减的泛音。"""
    key = ('pluck', m, round(dur, 3), round(bright, 2))
    if key not in _cache:
        f = hz(m)
        n = int((dur + 1.1) * SR)
        t = np.arange(n) / SR
        w = np.sin(2 * np.pi * f * t) * np.exp(-t / (0.30 + 0.35 * dur))
        w += 0.50 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.16)
        w += 0.28 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.09)
        w += 0.14 * bright * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t / 0.05)
        w *= np.minimum(1.0, t / 0.004) * _edge(n, 0.0, 0.25)
        _cache[key] = w
    return _cache[key]


def bell(m, dur=1.4, bright=0.5):
    """钟音：调频合成（调制比 3.5），衰减比拨弦长。"""
    key = ('bell', m, round(dur, 3), round(bright, 2))
    if key not in _cache:
        f = hz(m)
        n = int((dur + 2.4) * SR)
        t = np.arange(n) / SR
        idx = (1.2 + 1.6 * bright) * np.exp(-t / 0.35)
        w = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / (0.55 + 0.5 * dur))
        w *= np.minimum(1.0, t / 0.003) * _edge(n, 0.0, 0.4)
        _cache[key] = w
    return _cache[key]


def pad(m, dur):
    """铺底：三个微失谐的正弦加两个弱泛音，慢起慢收。"""
    key = ('pad', m, round(dur, 3))
    if key not in _cache:
        f = hz(m)
        n = int((dur + 2.2) * SR)
        t = np.arange(n) / SR
        w = np.zeros(n)
        for det, g in ((1.0, 0.55), (1.004, 0.28), (0.996, 0.28)):
            w += g * np.sin(2 * np.pi * f * det * t + 0.7 * m)
        w += 0.16 * np.sin(2 * np.pi * 2 * f * t) + 0.06 * np.sin(2 * np.pi * 3 * f * t)
        w *= 1.0 + 0.08 * np.sin(2 * np.pi * 0.17 * t + m)
        w *= _edge(n, 1.4, 2.2)
        _cache[key] = w
    return _cache[key]


def bass(m, dur):
    key = ('bass', m, round(dur, 3))
    if key not in _cache:
        f = hz(m)
        n = int((dur + 0.2) * SR)
        t = np.arange(n) / SR
        w = np.sin(2 * np.pi * f * t) + 0.30 * np.sin(2 * np.pi * 2 * f * t) + 0.10 * np.sin(2 * np.pi * 3 * f * t)
        w *= (0.55 + 0.45 * np.exp(-t / 0.5)) * _edge(n, 0.015, 0.2)
        _cache[key] = w
    return _cache[key]


def tick():
    """极轻的节拍：一小段高通后的噪声。"""
    if 'tick' not in _cache:
        rng = np.random.default_rng(20261122)
        n = int(0.03 * SR)
        t = np.arange(n) / SR
        x = np.diff(rng.standard_normal(n) * np.exp(-t / 0.006), prepend=0.0)
        _cache['tick'] = x / np.abs(x).max()
    return _cache['tick']


class Mix:
    def __init__(self, n):
        self.n = n
        self.buf = np.zeros((2, n))

    def _put(self, i, w, gain, pan):
        j = min(self.n, i + len(w))
        if j <= i or i < 0:
            return
        seg = w[: j - i] * gain
        a = (pan + 1) * np.pi / 4
        self.buf[0, i:j] += seg * np.cos(a)
        self.buf[1, i:j] += seg * np.sin(a)

    def add(self, t, w, gain=1.0, pan=0.0, echo=0.0):
        i = int(round(t * SR))
        self._put(i, w, gain, pan)
        if echo > 0:                                   # 三次左右交替的回声，代替整轨混响
            for k, (dt, g) in enumerate(((0.125, 0.30), (0.25, 0.17), (0.375, 0.09))):
                self._put(i + int(dt * SR), w, gain * g * echo, -pan if k % 2 == 0 else pan)


def compose(ctx):
    global SR
    sr = int(ctx['sr'])
    if sr != SR:
        SR = sr
        _cache.clear()
    n = int(ctx['n'])
    total = float(ctx['total'])
    mood = str((ctx.get('audio') or {}).get('mood') or 'pulse')
    if mood not in MOODS:
        mood = 'pulse'
    P = MOODS[mood]
    beat = 60.0 / P['bpm']
    bar = 4 * beat
    scenes = ctx.get('scenes') or [{'id': 'all', 'start': 0.0, 'end': total}]
    E = energies(scenes)
    mix = Mix(n)

    def scene_at(t):
        for k, s in enumerate(scenes):
            if s['start'] - 1e-6 <= t < s['end'] - 1e-6:
                return k
        return len(scenes) - 1

    def energy(t):
        k = scene_at(t)
        s = scenes[k]
        e = E[k]
        ramp = 0.5 * bar                                  # 场景交界前后各半小节，从两边的平均值过渡
        if k > 0 and t - s['start'] < ramp:
            e = E[k - 1] + (E[k] - E[k - 1]) * (0.5 + 0.5 * (t - s['start']) / ramp)
        if k + 1 < len(scenes) and s['end'] - t < ramp:
            e = E[k + 1] + (E[k] - E[k + 1]) * (0.5 + 0.5 * (s['end'] - t) / ramp)
        return e

    kmax = int(np.argmax(E))
    motif0 = int(np.ceil(scenes[kmax]['start'] / bar - 1e-6))   # 「除以二」动机从能量最高的场景的第一小节开始

    for b in range(int(np.ceil(total / bar))):
        t0 = b * bar
        if t0 >= total:
            break
        e = energy(t0 + 0.5 * bar)
        ch = CHORDS[(b // 2) % len(CHORDS)]
        if b % 2 == 0:                                    # 铺底：每个和弦两小节
            for i, m in enumerate(ch['pad']):
                mix.add(t0, pad(m, 2 * bar), 0.15 * (0.9 if e >= 0.8 else 1.0), pan=-0.35 + 0.23 * i)
        if e >= 0.55:                                     # 低音
            g = 0.24 + 0.30 * (e - 0.55)
            if P['bass'] == 'long':
                if b % 2 == 0:
                    mix.add(t0, bass(ch['bass'], 2 * bar), g * 0.9)
            else:
                mix.add(t0, bass(ch['bass'], bar * 0.92), g)
        if e >= 0.40:                                     # 拨弦或钟音
            g = 0.30 + 0.45 * (e - 0.40)
            if mood == 'pulse':
                if e >= 0.85 and b % 2 == 1:              # 最高处：把八分音符再除以二
                    for i in range(16):
                        idx = (0, 1, 2, 3, 4, 3, 2, 1)[i % 8]
                        mix.add(t0 + i * beat / 4, pluck(ch['arp'][idx], beat / 4, 0.55), g * (0.75 if i % 4 == 0 else 0.5), pan=-0.25 if i % 2 == 0 else 0.25, echo=0.6)
                else:
                    for i in range(8):
                        idx = (0, 2, 1, 3, 2, 4, 3, 1)[i]
                        mix.add(t0 + i * beat / 2, pluck(ch['arp'][idx], beat / 2, 0.5), g * (1.0 if i % 2 == 0 else 0.68), pan=-0.25 if i % 2 == 0 else 0.25, echo=0.6)
            elif mood == 'weave':
                if motif0 <= b < motif0 + 4:              # 2x 动机：2 → 4 → 8 → 16 个音
                    lv = b - motif0
                    cnt = 2 * 2 ** lv
                    for i in range(cnt):
                        mix.add(t0 + i * bar / cnt, pluck(ch['arp'][2], bar / cnt, 0.5 + 0.07 * lv), g * (1.0 - 0.07 * lv) * (1.0 if i % max(1, cnt // 2) == 0 else 0.8), pan=-0.2 if i % 2 == 0 else 0.2, echo=0.6)
                else:
                    for i in range(4):                    # A 声部：正拍
                        mix.add(t0 + i * beat, pluck(ch['arp'][(0, 2, 1, 3)[i]], beat, 0.5), g, pan=-0.3, echo=0.6)
                    for i in range(4):                    # B 声部：反拍
                        mix.add(t0 + (i + 0.5) * beat, pluck(ch['arp'][(4, 3, 4, 2)[i]], beat / 2, 0.45), g * 0.55, pan=0.3, echo=0.6)
            else:                                         # space：稀疏的钟音
                rng = np.random.default_rng(1000 + b)
                for i, tt in enumerate((0.0, 2.0 * beat)):
                    if i == 1 and e < 0.8 and rng.random() < 0.35:
                        continue
                    idx = int(rng.integers(0, len(ch['arp'])))
                    mix.add(t0 + tt, bell(ch['arp'][idx], 1.4, 0.35), 0.18 + 0.22 * e, pan=float(rng.uniform(-0.4, 0.4)), echo=0.9)
                if e >= 0.85:                             # 最高处：四分音符的简短动机
                    for i, idx in enumerate((2, 4, 3, 4)):
                        mix.add(t0 + (i + 0.5) * beat, bell(ch['arp'][idx] + 12, 0.8, 0.5), 0.15, pan=0.2, echo=0.9)
        if e >= 0.60 and mood != 'space':                 # 节拍：反拍上极轻的一下
            for i in range(8):
                if i % 2 == 1:
                    mix.add(t0 + i * beat / 2, tick(), 0.08 + 0.10 * (e - 0.6), pan=0.15)
        if e >= 0.85 and b % 2 == 1:                      # 最高处：每两小节一次高处的钟音
            mix.add(t0 + 3 * beat, bell(ch['arp'][4] + 12, 1.0, 0.6), 0.13, pan=-0.2, echo=0.9)

    mix.add(max(0.0, total - 3.4), bell(72, 2.2, 0.4), 0.28, pan=0.0, echo=0.9)   # 收束：落在主音上
    return mix.buf
