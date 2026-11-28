# SPDX-License-Identifier: GPL-3.0-or-later
# 本片的配乐「金属机架」：程序合成，120 拍/分，一小节 2 秒，与画面的 0.25 秒网格同拍。
# 由 kit/tools/mix.py 调用（project.json 的 audio.music = "tools/music.py"）：compose(ctx) 返回 (2, N) 的数组，电平与旁白压低由 mix.py 统一处理。
#   ctx: { sr, n, total, scenes: [{id, start, end}], cues: [{id, start, end}], audio, lang }
# 金属感来自非谐波泛音：钢板的敲击模态（1 : 2.756 : 5.404 : 8.933 : 13.34）、六个方波叠成的金属镲、1 : 1.4 的调频钟声；底下是低频铺底。
# 审片页的 60 秒小样（tools/audition_audio.py 的 metal_rack）是同一套音色；这里按场景重排段落：
#   开场：铺底与稀疏的钢板，片名卡上一组钟声；第一类、第二类：钢板、低鼓与金属镲的律动，每四小节一句钟声动机；
#   进程虚拟机：讲四条指令的那几句撤掉低鼓与镲，只留铺底和每拍一声短促的「步进」，把注意力让给栈的变化；
#   回答开头：律动回来，最后一句「套着用」处拉起一条弓弦长音、钟声上行；片尾：钟声下行收束，钢板余音。
# 每次换场在新场景开始的那一刻敲一下中音钢板。随机数不用；同样的音只合成一次（缓存）。
# 制作者听不到声音：出片前看 audio.js 的数值自检，听感由人确认。
import numpy as np

BPM = 120.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
FADE = (0.3, 2.5)
PLATE = (1, 2.756, 5.404, 8.933, 13.34)
CYMBAL = (205.3, 304.4, 369.6, 522.7, 540.0, 800.0)
ROOTS = [50, 50, 48, 46, 50, 50, 53, 48]          # D、D、C、B♭、D、D、F、C，每小节一个
MOTIF = [(0, 74), (0.75, 77), (1.25, 81), (1.5, 72)]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def compose(ctx):
    SR, N = ctx["sr"], ctx["n"]
    total = ctx["total"]
    scenes = ctx["scenes"]
    cue = {c["id"]: c for c in ctx.get("cues", [])}
    out = np.zeros((2, N))
    cache = {}

    def tt(d):
        return np.arange(int(d * SR)) / SR

    def memo(key, fn):
        if key not in cache:
            cache[key] = fn()
        return cache[key]

    def place(sig, t, g, pan=0.0):
        i = int(round(t * SR))
        if i < 0 or i >= N:
            return
        j = min(N, i + len(sig))
        seg = sig[: j - i] * g
        out[0, i:j] += seg * np.sqrt(0.5 * (1 - pan))
        out[1, i:j] += seg * np.sqrt(0.5 * (1 + pan))

    # ── 音色 ──
    def pad(m, d):
        def make():
            t = tt(d)
            f = hz(m)
            env = np.minimum(t / 1.2, 1) * np.clip((d - t) / 1.6, 0, 1)
            return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.12 * np.sin(2 * np.pi * 2 * f * t)) * env
        return memo(("pad", m, d), make)

    def plate(m, d):
        def make():
            t = tt(d)
            f = hz(m)
            hit = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2.2 + 3.1 * k)) / (1 + 0.55 * k) for k, r in enumerate(PLATE))
            return hit * np.minimum(t / 0.002, 1)
        return memo(("plate", m, d), make)

    def cymbal(d, bright=1.0):
        def make():
            t = tt(d)
            tone = sum(np.sign(np.sin(2 * np.pi * f * 1.6 * bright * t)) for f in CYMBAL) / 6
            edge = np.diff(tone, prepend=0)
            return edge * np.exp(-t / 0.045) * 6
        return memo(("cym", d, bright), make)

    def bell(m, d, index=3.2, ratio=1.4):
        def make():
            t = tt(d)
            f = hz(m)
            depth = index * np.exp(-t * 2.4)
            tone = np.sin(2 * np.pi * f * t + depth * np.sin(2 * np.pi * f * ratio * t))
            return tone * np.exp(-t * 1.5) * np.minimum(t / 0.004, 1)
        return memo(("bell", m, d, index), make)

    def thump(d=0.42):
        def make():
            t = tt(d)
            sweep = 2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 28)) / SR
            return np.sin(sweep) * np.exp(-t * 9)
        return memo(("thump", d), make)

    def step(m=93):
        def make():
            t = tt(0.07)
            f = hz(m)
            return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.24 * t)) * np.exp(-t * 60)
        return memo(("step", m), make)

    def bowed(m, d):
        def make():
            t = tt(d)
            f = hz(m)
            swell = np.sin(np.pi * t / d) ** 2
            return np.sin(2 * np.pi * f * t + (1.1 + 0.6 * np.sin(2 * np.pi * 0.23 * t)) * np.sin(2 * np.pi * f * 2.01 * t)) * swell
        return memo(("bowed", m, d), make)

    # ── 段落：每一拍属于哪一场；讲指令的那几句是「步进」段，最后一句是抬起段 ──
    def scene_at(t):
        cur = scenes[0]["id"]
        for s in scenes:
            if t + 1e-6 >= s["start"]:
                cur = s["id"]
        return cur

    def span(a, b, pad_=0.0):
        if a in cue and b in cue:
            return (cue[a]["start"] - pad_, cue[b]["end"] + pad_)
        return None

    title = cue.get("title")
    steps = span("j6", "j9", 0.3)                 # 跟着四条指令算 2 + 3
    lift = cue.get("c8")
    outro_t = next((s["start"] for s in scenes if s["id"] == "outro"), total - 8)

    def in_(span_, t):
        return span_ is not None and span_[0] <= t < span_[1]

    nbar = int(np.ceil(total / BAR)) + 1
    for b in range(nbar):
        t0 = b * BAR
        if t0 >= total:
            break
        sc = scene_at(t0 + 0.01)
        root = ROOTS[b % len(ROOTS)]
        if sc == "type2":
            root = ROOTS[(b + 2) % len(ROOTS)]
        is_step = in_(steps, t0) or in_(steps, t0 + BAR - 0.01)
        is_title = title is not None and title["start"] - 0.6 <= t0 < title["end"]
        before_title = title is not None and t0 < title["start"] - 0.6
        # 铺底：每两小节一个长音（低一个八度的根音 + 五度）
        if b % 2 == 0 and t0 < outro_t:
            place(pad(root - 12, 2 * BAR + 0.8), t0, 0.035)
            place(pad(root, 2 * BAR + 0.8), t0, 0.08, 0.15)
            place(pad(root + 7, 2 * BAR + 0.6), t0 + 0.25, 0.06, -0.3)
        if sc == "outro":
            continue
        # 钢板：开场前半稀疏，其后每小节一下，正拍重
        if before_title:
            if b % 2 == 0:
                place(plate(root, 1.8), t0, 0.10, -0.1)
            continue
        if is_title:
            continue
        if not is_step:
            place(plate(root, 1.8), t0, 0.13 if b % 2 == 0 else 0.08, -0.12)
            place(plate(root + 19, 0.5), t0 + 1.5, 0.045, 0.28)
        # 律动：低鼓两拍一下、金属镲走八分；开场在片名卡之后才起，前四小节只有低鼓
        groove = sc in ("type1", "type2", "process", "compare") or (sc == "open" and title is not None and t0 >= title["end"] + 2 * BAR)
        if groove and not is_step:
            for beat in (0, 2):
                place(thump(), t0 + beat * BEAT, 0.16)
            if sc != "open":
                for e in range(4):
                    place(cymbal(0.14, 1.0 + 0.05 * (e % 2)), t0 + e * BEAT + BEAT / 2, 0.04, 0.3)
        if is_step:
            # 步进：每拍一声短促的高音，像时钟推着指令一条条走
            for beat in range(4):
                place(step(93 if beat == 0 else 88), t0 + beat * BEAT, 0.07 if beat == 0 else 0.045, 0.2)
        # 钟声动机：每四小节一句；回答开头那一场每两小节一句
        every = 2 if sc == "compare" else 4
        if sc in ("type1", "type2", "compare") and b % every == 0 and not is_step:
            shift = 0 if sc == "type1" else (-2 if sc == "type2" else 3)
            for off, m in MOTIF:
                place(bell(m + shift, 1.6), t0 + off, 0.08, -0.2 + 0.13 * off)

    # ── 片名卡：一组钟声、一下大钢板 ──
    if title is not None:
        tt0 = round((title["start"] - 0.25) / (BEAT / 2)) * (BEAT / 2)
        place(plate(50, 4.0), tt0, 0.18)
        for k, (off, m) in enumerate([(0, 62), (0.5, 69), (1.0, 74), (1.5, 81)]):
            place(bell(m, 2.4, index=2.6), tt0 + off, 0.07, -0.3 + 0.2 * k)
    # ── 换场：新场景开始的那一刻敲一下中音钢板 ──
    for s in scenes[1:]:
        ts = round(s["start"] / (BEAT / 2)) * (BEAT / 2)
        place(plate(62, 1.2), ts, 0.07, 0.2)
    # ── 抬起：最后一句「套着用」，弓弦长音与上行的钟声 ──
    if lift is not None:
        tl0 = round(lift["start"] / BEAT) * BEAT
        place(bowed(57, 7.0), tl0, 0.06, 0.18)
        place(bowed(62, 6.5), tl0 + 0.5, 0.04, -0.18)
        for k, m in enumerate([69, 74, 77, 81]):
            place(bell(m, 2.0), tl0 + 1.0 + k * 1.0, 0.05, -0.2 + 0.15 * k)
    # ── 片尾：钟声下行收束，钢板余音 ──
    to = round(outro_t / BEAT) * BEAT
    for off, m in ((0.0, 74), (1.0, 69), (2.0, 62)):
        place(bell(m, 3.6, index=2.4), to + off, 0.08)
    place(plate(50, 6.0), to, 0.14)
    place(pad(50, total - to + 0.5), to, 0.08)
    place(pad(57, total - to + 0.5), to + 0.25, 0.05, -0.3)
    return out
