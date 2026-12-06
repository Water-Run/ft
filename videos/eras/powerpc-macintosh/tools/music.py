# -*- coding: utf-8 -*-
"""《PowerPC 时代的麦金塔》配乐：程序合成（numpy），不使用任何外部素材。

由 kit/tools/mix.py 调用（project.json 的 audio.music 写成 "tools/music.py"）：compose(ctx) 返回 (2, N) 的数组，
电平、旁白压低与限幅仍由 mix.py 统一处理。直接运行本脚本则写出三段约 60 秒的小样到 out/audition/music/，
和文案、配音候选、关键帧一起放进审片页，由策划者选定调调；选定后把 audio.score.mood 写成 A / B / C。

三个调调（各自的速度、调式、动机、配器都不同，不是同一套和弦换音色）：

  A「Aqua」  F 大调，100 拍/分。钟音加拨弦的动机（C–D–F–A 上行，再落到 G–F–D），铺底上是八分音符的拨弦分解和弦，
             很轻的底鼓、边击与踩镲。明亮、干净，对应 1998 年「hello」的那段乐观。
  B「铝」    A 小调，88 拍/分。下行的三音动机（E–C–A），根音与五度的八分音符像机器在运转，拍点上的滴答像时钟，
             几乎没有鼓。克制、偏冷，对应「十二个月之内到 3 GHz」的赛跑。
  C「回声」  降 E 大调，84 拍/分。电钢琴切分和弦 + 五声音阶的简单旋律 + 刷子似的沙沙声。温暖、略带年代感。

和声：每个调调四小节一个循环；每一章从循环的开头重新起，章内逐层加配器。
段落：open 引子 / ally、swap 推进 / blue 律动 / aqua 最高处 / wall 抽空（只留铺底与动机） / intel 再推进 /
      coda 收束 / credits 片尾（主和弦长音 + 上行动机）。
节奏服务于讲解：没有为卡拍移动词语；最高处也只是把分解和弦、低音与很轻的节拍叠起来，不堆鼓、铜管与合唱。

制作者听不到声音：数值（各层与各段的电平）只说明编排是否按设计进出，听感由策划者在审片页上确认。
"""
import numpy as np

FADE = (1.5, 3.0)
KIND = {'open': 'intro', 'ally': 'build', 'swap': 'build', 'blue': 'groove', 'aqua': 'peak',
        'wall': 'break', 'intel': 'build', 'coda': 'resolve', 'credits': 'outro'}
ENERGY = {'intro': 0, 'build': 1, 'groove': 2, 'peak': 3, 'break': 0, 'resolve': 1, 'outro': 0}
LEAD_GAIN = {'intro': 0.75, 'build': 0.85, 'groove': 0.9, 'peak': 1.0, 'break': 0.6, 'resolve': 0.75}
PAD_GAIN = {'intro': 0.8, 'build': 0.85, 'groove': 0.9, 'peak': 1.0, 'break': 0.75, 'resolve': 0.9}


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


class Engine:
    """逐个音符合成并混进一条 (2, N) 的输出；同样的音只算一次（含混响），放进缓存。"""

    def __init__(self, sr, n, seed):
        self.sr, self.n = float(sr), int(n)
        self.rng = np.random.default_rng(seed)
        self.out = np.zeros((2, self.n))
        self.cache, self.energy, self.gains = {}, {}, {}
        irn = int(1.6 * self.sr); t = np.arange(irn) / self.sr
        ir = np.random.default_rng(11).standard_normal((2, irn)) * np.exp(-t / 0.42)
        k = np.exp(-np.arange(int(0.006 * self.sr)) / (0.0016 * self.sr)); k /= k.sum()
        for c in range(2):
            ir[c] = np.convolve(ir[c], k, mode='same')                    # 混响尾巴压暗一点
        ir[:, :int(0.015 * self.sr)] = 0.0
        self.ir = ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
        self.irn, self.irf = irn, {}

    def tt(self, d):
        return np.arange(int(d * self.sr)) / self.sr

    def wet(self, sig2):
        n = sig2.shape[1] + self.irn
        nf = 1 << int(np.ceil(np.log2(n)))
        if nf not in self.irf:
            self.irf[nf] = [np.fft.rfft(self.ir[c], nf) for c in range(2)]
        return np.stack([np.fft.irfft(np.fft.rfft(sig2[c], nf) * self.irf[nf][c], nf)[:n] for c in range(2)])

    def put(self, name, sig, t, g=1.0, pan=0.0):
        i = int(round(t * self.sr))
        if i >= self.n or i < 0:
            return
        j = min(self.n, i + sig.shape[-1]); k = j - i
        a = sig[:k] * (self.gains.get(name, 1.0) * g) if sig.ndim == 1 else sig[:, :k] * (self.gains.get(name, 1.0) * g)
        if sig.ndim == 1:
            self.out[0, i:j] += a * np.sqrt(0.5 * (1 - pan)); self.out[1, i:j] += a * np.sqrt(0.5 * (1 + pan))
        else:
            self.out[:, i:j] += a
        self.energy[name] = self.energy.get(name, 0.0) + float(np.sum(a * a))

    def note(self, name, key, make, t, g=1.0, pan=0.0, wet=0.3):
        if key not in self.cache:
            m = make()
            self.cache[key] = (m, self.wet(m if m.ndim == 2 else np.stack([m, m])) if wet else None)
        m, w = self.cache[key]
        self.put(name, m, t, g, pan)
        if w is not None:
            self.put(name, w, t, g * wet)

    # ── 音色 ──
    def pad(self, tones, dur, atk=0.5, rel=1.1, bright=0.18):
        t = self.tt(dur + rel); y = np.zeros((2, len(t)))
        env = np.minimum(1, t / atk) * np.clip((dur + rel - t) / rel, 0, 1)
        rng = np.random.default_rng(1000 + int(sum(tones)))
        for i, m in enumerate(tones):
            f = hz(m); ph = rng.uniform(0, 2 * np.pi, 3); det = f * 0.0028
            tone = (np.sin(2 * np.pi * (f - det) * t + ph[0]) + np.sin(2 * np.pi * (f + det) * t + ph[1])
                    + bright * np.sin(2 * np.pi * 2 * f * t + ph[2]) + 0.5 * bright * np.sin(2 * np.pi * 3 * f * t + ph[0]))
            pan = [-0.45, 0.35, -0.2, 0.5, -0.35, 0.2][i % 6]
            y[0] += tone * np.sqrt(0.5 * (1 - pan)); y[1] += tone * np.sqrt(0.5 * (1 + pan))
        return y * env / (len(tones) * 1.6)

    def bell(self, m, dur=1.2, ratio=3.5, idx=1.4, tau=0.5):
        t = self.tt(dur); f = hz(m)
        mod = np.sin(2 * np.pi * f * ratio * t) * idx * np.exp(-t / 0.09)
        y = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / tau) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (tau * 0.4))
        return y * np.minimum(1, t / 0.003) * np.clip((dur - t) / 0.05, 0, 1)

    def keys(self, m, dur=2.0):
        t = self.tt(dur); f = hz(m); y = np.zeros(len(t))
        for k in range(1, 7):
            if f * k > 5000:
                break
            y += np.sin(2 * np.pi * f * k * t) / k ** 1.7 * np.exp(-t * (0.7 + 0.55 * (k - 1)))
        return y * np.minimum(1, t / 0.005) * np.clip((dur - t) / 0.1, 0, 1)

    def pluck(self, m, dur=0.6):                                                # 加法合成的锯齿：高次谐波衰减得快，相当于滤波器随时间关上
        t = self.tt(dur); f = hz(m); y = np.zeros(len(t))
        for k in range(1, 9):
            if f * k > 4000:
                break
            y += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3.0 + 4.5 * (k - 1)))
        return y * np.minimum(1, t / 0.003) * np.clip((dur - t) / 0.03, 0, 1)

    def rim(self):
        t = self.tt(0.09); x = np.diff(self.rng.standard_normal(len(t) + 1), prepend=0)[:len(t)]
        return (0.6 * x / (np.abs(x).max() + 1e-9) * np.exp(-t / 0.012) + np.sin(2 * np.pi * 1720 * t) * np.exp(-t / 0.02)) * np.minimum(1, t / 0.001)

    def epiano(self, m, dur=1.6, det=0.0):
        t = self.tt(dur); f = hz(m) * 2 ** (det / 1200.0)
        body = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t / 0.25) * np.sin(2 * np.pi * f * t))
        tine = 0.12 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / 0.035)
        trem = 1 + 0.06 * np.sin(2 * np.pi * 4.3 * t)
        return (body + tine) * trem * np.exp(-t / 1.0) * np.minimum(1, t / 0.004) * np.clip((dur - t) / 0.08, 0, 1)

    def lead(self, m, dur):
        t = self.tt(dur); f = hz(m)
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.18) / 0.2, 0, 1)
        ph = 2 * np.pi * np.cumsum(f * vib) / self.sr
        y = np.sin(ph) + 0.1 * np.sin(2 * ph) + 0.04 * np.sin(3 * ph)
        return y * np.minimum(1, t / 0.05) * np.clip((dur + 0.1 - t) / 0.12, 0, 1)

    def bass(self, m, dur):
        t = self.tt(dur); f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)
        return np.tanh(1.2 * y) * np.minimum(1, t / 0.008) * np.exp(-t / 0.9) * np.clip((dur - t) / 0.04, 0, 1)

    def kick(self):
        t = self.tt(0.3); f = 46 + 60 * np.exp(-t / 0.03)
        return np.sin(2 * np.pi * np.cumsum(f) / self.sr) * np.exp(-t / 0.12) * np.minimum(1, t / 0.002)

    def hat(self, tau=0.012):
        t = self.tt(max(0.05, tau * 4)); x = np.diff(np.diff(self.rng.standard_normal(len(t) + 2), prepend=0), prepend=0)[:len(t)]
        return x / (np.abs(x).max() + 1e-9) * np.exp(-t / tau)

    def tick(self, f=1900.0):                                             # 钟表似的滴答：很短的木质敲击
        t = self.tt(0.06)
        return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.007) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.003)) * np.minimum(1, t / 0.0006)

    def shaker(self):
        t = self.tt(0.09); x = np.diff(self.rng.standard_normal(len(t) + 1), prepend=0)[:len(t)]
        return x / (np.abs(x).max() + 1e-9) * np.minimum(1, t / 0.012) * np.exp(-t / 0.03)

    def swell(self, d):
        t = self.tt(d); x = self.rng.standard_normal(len(t))
        X = np.fft.rfft(x); fq = np.fft.rfftfreq(len(x), 1 / self.sr)
        y = np.fft.irfft(X * (fq > 900) * (fq < 6000), len(x)); k = t / d
        return y / (np.abs(y).max() + 1e-9) * k ** 2.5 * np.clip((d - t) / 0.03, 0, 1)

    def boom(self):
        t = self.tt(1.6); f = 40 + 22 * np.exp(-t / 0.12)
        return np.sin(2 * np.pi * np.cumsum(f) / self.sr) * np.exp(-t / 0.45) * np.minimum(1, t / 0.004)


def lead_a(E, m, d):                                                           # A 的动机：钟音的亮头 + 拨弦的实体
    L = max(0.9, d + 0.7)
    return 0.7 * E.bell(m, L, ratio=2.0, idx=1.0, tau=0.45) + 0.6 * E.pluck(m, L)


def arp_notes(M, kind, ch, b):
    e = ENERGY[kind]; tones = ch['arp']; out = []
    if e < 1:
        return out
    if M['arp'] == 'bell8':                       # A：分解和弦，推进时四分音符，律动起八分音符
        if e >= 2:
            pat = [0, 2, 4, 2, 1, 3, 4, 3] if b % 2 == 0 else [0, 3, 4, 3, 1, 2, 4, 2]
            for i, k in enumerate(pat):
                out.append((i * 0.5, tones[k % len(tones)], 1.0 if i % 4 == 0 else 0.7))
        else:
            for i, k in enumerate([0, 2, 4, 2]):
                out.append((i * 1.0, tones[k % len(tones)], 0.8))
    elif M['arp'] == 'pulse8':                    # B：根音与五度的八分音符，像机器在运转
        if e >= 2:
            for i in range(8):
                out.append((i * 0.5, tones[[0, 0, 2, 0, 1, 0, 2, 0][i] % len(tones)] - 12, 1.0 if i % 2 == 0 else 0.55))
        else:
            for i in range(4):
                out.append((i * 1.0, tones[0] - 12, 0.8))
    elif M['arp'] == 'broken':                    # C：高处的稀疏分解和弦
        if e >= 3:
            for i, k in enumerate([0, 2, 3, 1, 2, 3, 1, 2]):
                out.append((i * 0.5 + (0.25 if i % 2 else 0), tones[k % len(tones)] + 12, 0.9 if i == 0 else 0.6))
        elif e == 2:
            for i, k in enumerate([0, 2, 3]):
                out.append((i * 1.0, tones[k % len(tones)] + 12, 0.7))
    return out


def bass_notes(kind, ch, b):
    e = ENERGY[kind]; r = ch['root']
    if e == 0:
        return [(0, r, 3.4, 0.75)]
    if e == 1:
        return [(0, r, 1.5, 0.9), (2.5, r, 1.2, 0.65)]
    if e == 2:
        return [(0, r, 0.9, 1.0), (1.5, r, 0.45, 0.6), (2, r + (12 if b % 2 else 0), 0.9, 0.8), (3.5, r, 0.45, 0.6)]
    return [(0, r, 0.45, 1.0), (0.5, r + 12, 0.4, 0.5), (1, r, 0.45, 0.85), (1.5, r + 12, 0.4, 0.5),
            (2, r, 0.45, 0.95), (2.5, r + 12, 0.4, 0.5), (3, r + 7, 0.45, 0.8), (3.5, r + 12, 0.4, 0.5)]


def render(ctx, M):
    sr, n, total = float(ctx['sr']), int(ctx['n']), float(ctx['total'])
    E = Engine(sr, n, M['seed']); E.gains = dict(M['gains'])
    bar = 240.0 / M['bpm']; beat = bar / 4
    CYC = M['chords']; nb = int(np.ceil(total / bar - 1e-9))
    sc = sorted(ctx.get('scenes') or [], key=lambda s: s['start'])
    if sc and all(s['id'] in KIND for s in sc):
        kinds = [KIND[s['id']] for s in sc]
    else:
        kinds = ['intro'] + ['groove'] * max(0, len(sc) - 2) + (['outro'] if len(sc) > 1 else [])
    P = []
    for b in range(nb):
        t0 = b * bar
        k = 0 if not sc or t0 < sc[0]['start'] - 1e-6 else len(sc) - 1
        for i, s in enumerate(sc):
            if s['start'] - 1e-6 <= t0 < s['end'] - 1e-6:
                k = i
                break
        kind = kinds[k] if sc else 'intro'
        local = int(round((t0 - sc[k]['start']) / bar)) if sc else b
        P.append({'b': b, 't': t0, 'k': k, 'kind': kind, 'local': local, 'first': bool(sc) and local == 0,
                  'cyc': local % len(CYC)})
    P[-1]['last'] = True

    def kick(t, g):
        E.note('kick', 'kick', E.kick, t, g, wet=0.05)

    def hat(t, g, pan=0.25, tau=0.02):
        E.note('hat', ('hat', tau), lambda: E.hat(tau), t, g, pan, wet=0.1)

    def tick(t, g, f=1900.0, pan=0.2):
        E.note('hat', ('tick', f), lambda: E.tick(f), t, g, pan, wet=0.12)

    def rim(t, g):
        E.note('kick', 'rim', E.rim, t, g, 0.1, wet=0.15)

    def shaker(t, g, pan=-0.3):
        E.note('hat', 'shaker', E.shaker, t, g, pan, wet=0.1)

    for i, p in enumerate(P):
        t0, kind, b, cyc = p['t'], p['kind'], p['b'], p['cyc']
        e = ENERGY[kind]; ch = CYC[0] if kind == 'outro' else CYC[cyc]
        if kind == 'outro':
            continue
        # 铺底：每小节一个和弦，首尾交叠
        atk = 0.9 if b == 0 else 0.45
        E.note('pad', ('pad', CYC.index(ch), atk), lambda ch=ch, atk=atk: E.pad(ch['pad'], bar, atk, 1.1), t0, PAD_GAIN[kind], wet=0.4)
        # 动机
        for bt, m, d, g in M['motif'][cyc]:
            if kind == 'intro' and (cyc % 2 == 1 or bt >= 2):
                continue
            if kind == 'break' and bt > 0:
                continue
            gg = g * LEAD_GAIN[kind]; dd = round(d * beat * (1.5 if kind == 'resolve' else 1.0), 3)
            E.note('lead', ('L', m, dd), lambda m=m, dd=dd: M['lead'](E, m, dd), t0 + bt * beat, gg, 0.12, wet=0.35)
            if e >= 2:
                E.note('lead', ('L', m + 12, dd), lambda m=m, dd=dd: M['lead'](E, m + 12, dd), t0 + bt * beat,
                       gg * (0.2 if e == 2 else 0.36), -0.25, wet=0.45)
        # 分解和弦 / 脉冲
        for j, (bt, m, g) in enumerate(arp_notes(M, kind, ch, p['local'])):
            hv = 0.85 + 0.3 * float(np.sin(b * 12.9898 + j * 78.233) * 43758.5453 % 1.0)      # 力度略有起伏，免得每个音一样重
            E.note('arp', ('A', m, M['arp']), lambda m=m: M['arp_fn'](E, m), t0 + bt * beat, g * hv * (0.9 if e >= 3 else 0.7),
                   0.35 * (-1) ** int(bt * 4), wet=0.3)
        # 低音
        for bt, m, d, g in bass_notes(kind, ch, p['local']):
            E.note('bass', ('B', m, round(d * beat, 3)), lambda m=m, d=d: E.bass(m, d * beat), t0 + bt * beat, g * (1.0 if e >= 1 else 0.7), wet=0)
        # 切分和弦（只有 C 用电钢琴）
        if M['comp'] == 'epiano' and e >= 1:
            hits = [(0, 1.4, 0.8), (2.5, 0.9, 0.6)] if e < 3 else [(0, 0.9, 0.8), (1.5, 0.9, 0.6), (2.5, 0.9, 0.7)]
            for bt, d, g in hits:
                for j, m in enumerate(ch['pad'][1:]):
                    m = m + 12; det = ((b * 7 + j * 13 + int(bt * 4)) % 9 - 4) * 1.2
                    E.note('comp', ('C', m, d, det), lambda m=m, d=d, det=det: E.epiano(m, d * beat * 1.8, det),
                           t0 + bt * beat + j * 0.012, g * 0.5, [-0.3, 0.3, -0.1, 0.2][j % 4], wet=0.25)
        # 节拍
        if M['perc'] == 'soft':
            if e == 1:
                kick(t0, 0.5)
            elif e == 2:
                kick(t0, 0.7); kick(t0 + 2.5 * beat, 0.45)
                rim(t0 + beat, 0.3); rim(t0 + 3 * beat, 0.34)
                for j in range(4):
                    hat(t0 + (j + 0.5) * beat, 0.5)
            elif e == 3:
                kick(t0, 0.8); kick(t0 + 2 * beat, 0.55); kick(t0 + 2.5 * beat, 0.4)
                rim(t0 + beat, 0.42); rim(t0 + 3 * beat, 0.48)
                for j in range(8):
                    hat(t0 + j * 0.5 * beat, 0.55 if j % 2 else 0.28)
                for j in range(16):
                    shaker(t0 + j * 0.25 * beat, 0.28 if j % 4 == 2 else 0.14)
        elif M['perc'] == 'clock':              # 拍点上的滴答（嘀、嗒交替），最高处再加一层很轻的十六分音符
            if e >= 1:
                for j in range(4):
                    tick(t0 + j * beat, 0.5 if e == 1 else 0.6, 1900.0 if j % 2 == 0 else 2500.0, 0.2 if j % 2 == 0 else -0.2)
            if e == 2:
                kick(t0, 0.6)
                for j in range(4):
                    hat(t0 + (j + 0.5) * beat, 0.25, tau=0.012)
            elif e == 3:
                kick(t0, 0.75); kick(t0 + 2.5 * beat, 0.45)
                for j in range(4):
                    hat(t0 + (j + 0.5) * beat, 0.35, tau=0.012); hat(t0 + (j + 0.75) * beat, 0.15, -0.25, tau=0.012)
        elif M['perc'] == 'brush':
            if e >= 1:
                for j in range(8):
                    shaker(t0 + j * 0.5 * beat, 0.5 if j % 2 else 0.3)
            if e >= 2:
                kick(t0, 0.62); kick(t0 + 2.5 * beat, 0.42)
            if e >= 3:
                kick(t0 + 1.5 * beat, 0.3)
                for j in range(16):
                    shaker(t0 + j * 0.25 * beat, 0.16, 0.3)
        # 段落交界：最高处之前一小节的铺垫；律动、最高处、抽空的第一拍一声低音
        nxt = P[i + 1]['kind'] if i + 1 < len(P) else None
        if p['first'] and kind in ('groove', 'peak', 'break'):
            E.note('fx', 'boom', E.boom, t0, 0.9 if kind != 'break' else 0.6, wet=0.2)
        if nxt == 'peak' and kind != 'peak':
            E.note('fx', ('swell', round(bar, 3)), lambda: E.swell(bar), t0, 0.5, wet=0.3)
    # 片尾：主和弦长音 + 上行动机
    io = next((i for i, p in enumerate(P) if p['kind'] == 'outro'), None)
    if io is not None:
        t0 = P[io]['t']; d = round(max(1.0, total - t0 - 1.2), 2)
        E.note('pad', ('padout', d), lambda: E.pad(CYC[0]['pad'], d, 0.5, 2.0), t0, 1.0, wet=0.45)
        E.note('bass', ('B', CYC[0]['root'], 3.0), lambda: E.bass(CYC[0]['root'], 3.0), t0, 0.8, wet=0)
        for j, m in enumerate(CYC[0]['arp'][:4]):
            E.note('lead', ('L', m, 2.2), lambda m=m: M['lead'](E, m, 2.2), t0 + j * beat * 1.5, 0.55 - 0.05 * j, 0.3 - 0.2 * j, wet=0.5)
    ctx['_energy'] = {k: v for k, v in E.energy.items()}
    ctx['_plan'] = P
    return E.out


MOODS = {
    'A': dict(
        id='A', name='Aqua', key='F 大调', bpm=100, seed=101,
        chords=[
            dict(name='Fmaj9', root=41, pad=[53, 57, 60, 64, 67], arp=[65, 69, 72, 76, 79]),
            dict(name='Dm7', root=38, pad=[50, 53, 57, 60, 64], arp=[62, 65, 69, 72, 76]),
            dict(name='Bbmaj7', root=34, pad=[50, 53, 57, 62, 65], arp=[58, 62, 65, 69, 74]),
            dict(name='Cadd9', root=36, pad=[48, 55, 60, 62, 64], arp=[60, 64, 67, 72, 74]),
        ],
        motif={0: [(0, 72, 0.5, 1.0), (0.5, 74, 0.5, 0.9), (1, 77, 1.0, 1.0), (2, 81, 2.0, 1.0)],
               1: [(0, 79, 1.5, 0.9), (1.5, 77, 0.5, 0.8), (2, 74, 2.0, 0.9)],
               2: [(0, 77, 0.5, 1.0), (0.5, 79, 0.5, 0.9), (1, 81, 1.0, 1.0), (2, 84, 2.0, 1.0)],
               3: [(0, 86, 1.0, 0.9), (1, 84, 1.0, 0.9), (2, 79, 2.0, 1.0)]},
        lead=lead_a,
        arp='bell8', arp_fn=lambda E, m: E.pluck(m, 0.45),
        comp=None, perc='soft',
        gains=dict(pad=0.24, lead=0.30, arp=0.22, bass=0.28, kick=0.55, hat=0.30, comp=0.2, fx=0.3),
        demo=[('open', 4), ('ally', 8), ('aqua', 8), ('coda', 4)], tail=1,
        desc='明亮、干净，有推进感。钟音加拨弦的动机一路上行，铺底上是八分音符的分解和弦，底鼓、边击与踩镲都压得很轻。像 1998 年那台机器说「hello」时的乐观。'),
    'B': dict(
        id='B', name='铝', key='A 小调', bpm=88, seed=202,
        chords=[
            dict(name='Am(add9)', root=33, pad=[45, 52, 55, 59, 60], arp=[57, 60, 64, 71]),
            dict(name='Fmaj7', root=41, pad=[41, 48, 52, 57, 60], arp=[53, 57, 60, 64]),
            dict(name='Dm9', root=38, pad=[38, 45, 53, 57, 60], arp=[57, 60, 62, 65]),
            dict(name='E7sus4', root=40, pad=[40, 47, 52, 57, 59], arp=[56, 59, 62, 64]),
        ],
        motif={0: [(0, 76, 1.5, 1.0), (1.5, 72, 1.5, 0.9), (3, 69, 4.5, 1.0)],
               1: [],
               2: [(0, 77, 1.5, 1.0), (1.5, 74, 1.5, 0.9), (3, 69, 3.0, 1.0), (6.5, 71, 0.5, 0.8), (7, 76, 1.0, 0.9)],
               3: []},
        lead=lambda E, m, d: E.keys(m, max(1.6, d + 1.0)),
        arp='pulse8', arp_fn=lambda E, m: E.keys(m, 0.5),
        comp=None, perc='clock',
        gains=dict(pad=0.24, lead=0.30, arp=0.07, bass=0.28, kick=0.40, hat=0.20, comp=0.2, fx=0.3),
        demo=[('open', 4), ('ally', 4), ('aqua', 8), ('coda', 4)], tail=1,
        desc='克制、偏冷。下行的三音动机，根音与五度的八分音符像机器在运转，拍点上的滴答像时钟。几乎没有鼓，对应「十二个月之内到 3 GHz」的赛跑。'),
    'C': dict(
        id='C', name='回声', key='降 E 大调', bpm=84, seed=303,
        chords=[
            dict(name='Ebmaj7', root=39, pad=[51, 55, 58, 62], arp=[58, 62, 63, 67, 70]),
            dict(name='Cm7', root=36, pad=[48, 55, 58, 63], arp=[58, 60, 63, 67]),
            dict(name='Fm7', root=41, pad=[53, 56, 60, 63], arp=[56, 60, 63, 68]),
            dict(name='Bb9sus', root=34, pad=[46, 53, 56, 60], arp=[56, 60, 62, 65]),
        ],
        motif={0: [(0, 70, 1.0, 1.0), (1, 72, 1.0, 0.9), (2, 75, 2.0, 1.0)],
               1: [(0, 74, 1.0, 0.9), (1, 72, 1.0, 0.9), (2, 70, 2.0, 1.0)],
               2: [(0, 67, 1.0, 1.0), (1, 70, 1.0, 0.9), (2, 75, 2.0, 1.0)],
               3: [(0, 77, 1.5, 1.0), (1.5, 75, 0.5, 0.9), (2, 74, 2.0, 1.0)]},
        lead=lambda E, m, d: E.lead(m, d * 0.92),
        arp='broken', arp_fn=lambda E, m: E.epiano(m, 0.9),
        comp='epiano', perc='brush',
        gains=dict(pad=0.22, lead=0.18, arp=0.14, bass=0.28, kick=0.40, hat=0.20, comp=0.32, fx=0.3),
        demo=[('open', 4), ('ally', 4), ('aqua', 8), ('coda', 4)], tail=1,
        desc='温暖、略带年代感。电钢琴的切分和弦托着一条五声音阶的简单旋律，刷子似的沙沙声。像翻出一盘九十年代的磁带。'),
}


def compose(ctx):
    a = ctx.get('audio') or {}
    name = (a.get('score') or {}).get('mood') or a.get('mood') or 'A'
    return render(ctx, MOODS[name if name in MOODS else 'A'])


def demo_ctx(M, sr=48000):
    """小样用的假时间线：四段（引子、推进、最高处、收束）都落在小节线上，尾小节是片尾。"""
    bar = 240.0 / M['bpm']; scenes = []; t = 0.0
    for sid, nbar in M['demo']:
        scenes.append({'id': sid, 'start': t, 'end': t + nbar * bar}); t += nbar * bar
    total = t + M['tail'] * bar
    return {'sr': sr, 'n': int(round(total * sr)), 'total': total, 'scenes': scenes, 'cues': [], 'audio': {}, 'lang': 'zh'}


if __name__ == '__main__':
    import json, os, shutil, subprocess, sys
    HERE = os.path.dirname(os.path.abspath(__file__)); VIDEO = os.path.dirname(HERE)
    REPO = os.path.abspath(os.path.join(VIDEO, '..', '..', '..'))
    OUT = os.path.join(VIDEO, 'out', 'audition', 'music'); os.makedirs(OUT, exist_ok=True)
    FF = os.environ.get('LVS_FFMPEG') or shutil.which('ffmpeg') or os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe')
    db = lambda x: 20 * np.log10(max(1e-9, x))
    meta = []
    for name in (sys.argv[1:] or ['A', 'B', 'C']):
        M = MOODS[name]; ctx = demo_ctx(M); sr = ctx['sr']; y = render(ctx, M)
        t = np.arange(y.shape[1]) / sr
        y = y * np.clip(t / 0.4, 0, 1) * np.clip((ctx['total'] - t) / 3.0, 0, 1)
        act = np.abs(y).max(axis=0) > 1e-4
        y *= 10 ** (-20.0 / 20) / float(np.sqrt(np.mean(y[:, act] ** 2)))        # 小样之间按响度对齐，只比较调调
        thr = 0.8
        a = np.abs(y)
        y = np.where(a > thr, np.sign(y) * (thr + (0.92 - thr) * np.tanh((a - thr) / (0.92 - thr))), y)
        fn = 'm%s.mp3' % name.lower()
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '192k',
                        os.path.join(OUT, fn)], input=y.astype(np.float32).tobytes(), check=True)
        seg = []
        for p in ctx['_plan']:
            if p['first'] or p.get('last'):
                seg.append({'kind': p['kind'], 't': round(p['t'], 2)})
        sec = {}
        for p in ctx['_plan']:
            i0, i1 = int(p['t'] * sr), min(y.shape[1], int((p['t'] + 240.0 / M['bpm']) * sr))
            sec.setdefault(p['kind'], []).append(float(np.sqrt(np.mean(y[:, i0:i1] ** 2))))
        print('%s %s %d bpm %.1fs  峰值 %.2f  各段 %s' % (name, M['name'], M['bpm'], ctx['total'], float(np.abs(y).max()),
              ' / '.join('%s %.1f' % (k, db(float(np.mean(v)))) for k, v in sec.items())))
        print('   各层 %s' % '  '.join('%s %.1f' % (k, db(float(np.sqrt(v / (2 * y.shape[1]))))) for k, v in sorted(ctx['_energy'].items())))
        meta.append({'id': name, 'name': M['name'], 'key': M['key'], 'bpm': M['bpm'], 'file': fn, 'd': round(ctx['total'], 1),
                     'chords': ' → '.join(c['name'] for c in M['chords']), 'sections': seg, 'desc': M['desc']})
    if not sys.argv[1:]:
        json.dump(meta, open(os.path.join(OUT, 'music.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
