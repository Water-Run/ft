# 本片配乐「逐格」（审片页小样 m1，2026-12-01 策划者选定）：120 拍/分，一秒两拍，拍点与画面的 0.25 秒网格对齐。
# 由 kit/tools/mix.py 调用（project.json 的 audio.music = "tools/music.py"）：compose(ctx) 返回 (2, N) 的数组；电平与旁白压低由 mix.py 处理。
#   ctx: { sr, n, total, scenes: [{id, start, end}], cues: [{id, start, end}], audio }
# 设计：十六分音符的短拨弦像光标一格一格往前走；每四小节一组玻璃质的钟落在「对上了」的那一下。配的是讲解，不是舞曲：没有主旋律，底鼓很轻。
# 编排按场景：
#   open    引子：八分音符的拨弦；片名卡那一拍落一组钟
#   what    加低音与轻滴答
#   scan    拨弦走满十六分（逐格去试）；钟照常
#   hist    讲故事：拨弦退回八分，铺底进来，低音只落第一拍
#   status  低音回来，铺底继续
#   fun     最高处：十六分拨弦 + 低音 + 铺底 + 很轻的底鼓（两小节一下）；
#           回溯到事故换成紧张织体（r2，2026-12-05）：从 f5 所在小节的下一条小节线起，到 f12「本来」最近的整小节线止——
#           低音持续在 D 上，拨弦压低一个八度并闷掉，底鼓像心跳（每拍一下重的，隔一个八分音符再一下轻的），去掉钟、滴答与铺底；
#           到线后解决回主和弦 Dm9 两小节：落一组钟与铺底，只留八分拨弦，不用底鼓
#   end     收束：只留八分拨弦与铺底，结论句落一组钟
#   outro   铺底与最后一声钟，衰减到结尾
# D 多利亚，和弦走向 Dm9 → Bbmaj7 → F/C → C6，每个两小节。随机数固定种子，结果确定。制作者听不到声音：听感由人确认。
import numpy as np

BPM = 120.0
B = 60.0 / BPM
BAR = 4 * B
PROG = [[50, 53, 57, 60, 64], [46, 50, 53, 57, 62], [48, 53, 57, 60, 65], [48, 52, 55, 57, 64]]
ROOT = [38, 34, 36, 36]
CELL = [0, 2, 3, 2, 4, 3, 2, 1]                     # 拨弦在和弦音里走的固定格子
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def compose(ctx):
    SR, N, total = ctx["sr"], ctx["n"], ctx["total"]
    rng = np.random.default_rng(20261201)
    buf = np.zeros((2, N))

    def env(n, a=0.005, d=0.3, s=0.0, r=0.05, dur=None):
        t = np.arange(n) / SR
        e = np.minimum(t / max(a, 1e-4), 1.0) * (s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4)))
        if dur is not None:
            e *= np.where(t < dur, 1.0, np.exp(-(t - dur) / max(r, 1e-4)))
        return e

    def add(t0, sig, pan=0.0, g=1.0):
        i = int(round(t0 * SR)); j = min(N, i + len(sig))
        if i >= N or j <= i or i < 0: return
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        buf[0, i:j] += sig[:j - i] * g * l; buf[1, i:j] += sig[:j - i] * g * r

    def fm(freq, dur, ratio, index, idecay, a=0.004, d=0.4, s=0.0, r=0.08):
        n = int((dur + r * 6) * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * freq * t + index * np.exp(-t / idecay) * np.sin(2 * np.pi * freq * ratio * t)) * env(n, a, d, s, r, dur)
    pluck = lambda f, dur=0.25: fm(f, dur, 1.0, 2.2, 0.05, 0.002, 0.18, 0.0, 0.05)
    mute = lambda f, d=0.06: fm(f, 0.11, 1.0, 0.8, 0.03, 0.002, d, 0.0, 0.03)      # 闷拨弦：低 FM 指数、短衰减
    bell = lambda f, dur=1.5: fm(f, dur, 3.5, 3.0, 0.4, 0.002, 1.1, 0.0, 0.6) * 0.6

    def subbass(f, dur):
        n = int((dur + 0.3) * SR); t = np.arange(n) / SR
        return np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * env(n, 0.01, 0.6, 0.55, 0.12, dur) * 0.7

    def pad(fs, dur, a=1.2, r=1.6):
        n = int((dur + r * 4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for f in fs:
            for dv in (-0.004, 0.004):
                x += np.sin(2 * np.pi * f * (1 + dv) * t + rng.random() * 6.28) + 0.25 * np.sin(4 * np.pi * f * (1 + dv) * t)
        return x / (2 * len(fs)) * env(n, a, 4.0, 0.85, r, dur)

    def tick():
        n = int(0.03 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.004) * 0.5

    def kick():
        n = int(0.4 * SR); t = np.arange(n) / SR; f = 45 + 70 * np.exp(-t / 0.03)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * 0.9

    def thump():                                           # 心跳的第一下：音高比底鼓高，小喇叭也听得到
        n = int(0.4 * SR); t = np.arange(n) / SR; f = 60 + 90 * np.exp(-t / 0.03)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * 0.9

    def dub():                                             # 心跳的第二下：更高一点、短一点
        n = int(0.3 * SR); t = np.arange(n) / SR; f = 80 + 90 * np.exp(-t / 0.022)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.10) * 0.9

    def drone(f, dur, rise=0.5):                           # 持续音：两个略微失谐的正弦，缓慢起伏，越往后越响
        n = int((dur + 0.6) * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * f * 1.003 * t) + np.sin(2 * np.pi * f * 0.997 * t + 1.3) + 0.3 * np.sin(2 * np.pi * 2 * f * 1.002 * t + 0.7)
        return np.tanh(1.1 * x / 2.3) * env(n, 0.6, 0.6, 0.9, 0.1, dur) * (1 + rise * np.clip(t / dur, 0, 1)) * 0.7

    def scene_at(t):
        cur = ctx["scenes"][0]["id"]
        for s in ctx["scenes"]:
            if s["start"] <= t + 1e-6: cur = s["id"]
        return cur
    cue = {c["id"]: c for c in ctx["cues"]}
    snap = lambda t: round(t / B) * B

    # 紧张段与解决段（没有这两句旁白时不启用）
    NONE = 1e9
    if "f5" in cue and "f14" in cue:
        tense_a = float(np.ceil(cue["f5"]["start"] / BAR - 1e-9) * BAR)                       # f5 所在小节的下一条小节线
        tense_b = float(round((cue["f14"]["start"] + 0.55 * (cue["f14"]["end"] - cue["f14"]["start"])) / BAR) * BAR)   # 「本来」在 f14 的 55% 处（第 3 稿的 f12，同一句，实测 1.81/3.30）
    else:
        tense_a = tense_b = NONE

    def phase(t):
        if tense_a <= t < tense_b: return "tense"
        if tense_b <= t < tense_b + 2 * BAR: return "resolve"
        return "calm"

    if tense_b > tense_a:
        add(tense_a, drone(hz(ROOT[0]), tense_b - tense_a), g=0.46)

    bars = int(np.ceil(total / BAR))
    for bar in range(bars):
        t0 = bar * BAR
        if t0 >= total - 0.5: break
        sc = scene_at(t0 + 0.01)
        ph = phase(t0 + 0.01)
        if sc == "outro":
            continue
        if ph == "resolve":
            ch, root = PROG[0], ROOT[0]
        else:
            ch, root = PROG[(bar // 2) % 4], ROOT[(bar // 2) % 4]
        u = float(np.clip((t0 - tense_a) / max(1e-6, tense_b - tense_a), 0, 1))              # 紧张段里的进度：越往后越紧
        for k in range(16):                                            # 拨弦：八分或十六分
            t = t0 + k * B / 4
            if t >= total - 0.5: break
            p = phase(t)
            if (sc not in ("scan", "fun") or p == "resolve") and k % 2: continue
            pan = -0.3 + 0.6 * ((k * 5) % 16) / 15
            if p == "tense":                                           # 闷拨弦：低一个八度为主，上面叠一层很轻的
                g = (0.5 if k % 4 else 0.8) * (0.6 + 0.25 * u)
                add(t, mute(hz(ch[CELL[k % 8]])), pan=pan, g=g)
                add(t, mute(hz(ch[CELL[k % 8]] + 12), 0.045), pan=-pan, g=g * 0.3)
            else:
                g = (0.5 if k % 4 else 0.8) * (0.75 if sc in ("hist", "end") else 1.0)
                add(t, pluck(hz(ch[CELL[k % 8]] + 12), B / 4), pan=pan, g=g * 0.5)
        if ph == "tense":                                              # 心跳：每拍一下重的，隔一个八分音符再一下轻的
            for k in range(4):
                add(t0 + k * B, thump(), g=0.42 + 0.22 * u)
                add(t0 + k * B + B / 2, dub(), g=0.26 + 0.14 * u)
            continue
        if sc in ("what", "scan", "status", "fun"):                     # 低音落在一、三拍；轻滴答
            for k in (0, 2): add(t0 + k * B, subbass(hz(root), B * 1.5), g=0.55)
            if ph != "resolve":
                for k in range(8): add(t0 + k * B / 2, tick(), pan=0.4, g=0.22 if k % 2 else 0.36)
        if sc == "hist":
            add(t0, subbass(hz(root), B * 2.5), g=0.45)
        if sc in ("hist", "status", "fun", "end"):                     # 铺底
            add(t0, pad([hz(m) for m in ch[:4]], BAR), g=0.3 if sc != "fun" else 0.34)
        if sc == "fun" and bar % 2 == 0 and ph != "resolve":
            add(t0, kick(), g=0.45)
        if sc in ("what", "scan", "status", "fun") and bar % 4 == 3 and ph != "resolve":   # 对上了：钟
            for i, m in enumerate(ch[1:4]): add(t0 + 3 * B + i * 0.06, bell(hz(m + 24), 2.0), pan=-0.2 + 0.2 * i, g=0.45)

    # 片名卡那一拍、紧张段解决的那一拍、结论那一拍、片尾第一拍：各落一组钟
    hits = []
    if "oT" in cue: hits.append(snap(cue["oT"]["start"]))
    if "c1" in cue: hits.append(snap(cue["c1"]["start"]))
    if tense_b < NONE: hits.append(tense_b)
    outro = [s for s in ctx["scenes"] if s["id"] == "outro"]
    for t in sorted(hits):
        for i, m in enumerate([62, 69, 74]): add(t + i * 0.05, bell(hz(m + 12), 2.4), pan=-0.25 + 0.25 * i, g=0.55)
    if outro:
        t = snap(outro[0]["start"])
        add(t, pad([hz(m) for m in [50, 57, 62, 64]], max(1.0, total - t - 1.5), a=0.4, r=1.2), g=0.35)
        add(t, bell(hz(62 + 12), 4.0), g=0.6)

    # 整轨：去掉 40 Hz 以下，短混响，首尾很短的收口
    L = 1 << (N - 1).bit_length()
    f = np.fft.rfftfreq(L, 1 / SR); hp = (f / 40) ** 2 / np.sqrt(1 + (f / 40) ** 4)
    buf = np.stack([np.fft.irfft(np.fft.rfft(c, L) * hp, L)[:N] for c in buf])
    m = int(2.0 * SR); t = np.arange(m) / SR; out = np.zeros_like(buf)
    for c in range(2):
        ir = rng.standard_normal(m) * np.exp(-t * 6.9 / 2.0); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
        out[c] = np.fft.irfft(np.fft.rfft(buf[c], L) * np.fft.rfft(ir, L), L)[:N]
    buf = buf * 0.78 + out * 0.66
    e = np.ones(N); ia, ib = int(0.02 * SR), int(1.2 * SR)
    e[:ia] = np.linspace(0, 1, ia); e[N - ib:] *= np.linspace(1, 0, ib) ** 2
    buf *= e
    return buf / (np.abs(buf).max() + 1e-9) * 0.89
