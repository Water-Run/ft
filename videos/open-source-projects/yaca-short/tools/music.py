# 本片配乐：一首有段落的曲子，按旁白的四段话编排。
# 素材三样，都是策划者 2027-01-02 点名的：轻量、老旧 Windows、Lua、运维。
#   轻量脚本 —— 稀疏的短音，像一段小脚本在跑
#   老旧系统 —— 复古方波提示音与机械寻道的咔哒
#   机房运维 —— 风扇的低频嗡鸣与每两秒一次的巡检节拍
# 全部由程序合成，不带任何音频素材文件。
# 接口：kit/tools/mix.py 以 audio.music="tools/music.py" 调用 compose(ctx)，
# ctx = {sr, n, total, scenes, cues, audio, lang}；返回 (2, N) 的数组。
# 段落按场景走：open 轻量脚本 → full 逐个功能打包 → what 老旧机器与机房 → out 回到轻量并收束。
import numpy as np

MOTIF = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 493.88, 659.25]   # 开场的短音动机
PACK = [392.0, 440.0, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0]     # 功能逐个落位时上行


def _t(n, sr):
    return np.arange(n) / sr


def pluck(freq, dur, sr, gain=1.0, decay=15.0, bright=0.4):
    """轻：起音快、尾巴短，像一个小脚本跑过去。"""
    n = int(sr * dur)
    t = _t(n, sr)
    w = np.sin(2 * np.pi * freq * t) + 0.32 * bright * np.sin(2 * np.pi * freq * 2 * t)
    return gain * w * np.exp(-decay * t)


def square(freq, dur, sr, gain=1.0, duty=0.5, decay=7.0):
    """老系统提示音的质地：方波。"""
    n = int(sr * dur)
    t = _t(n, sr)
    w = np.where((freq * t) % 1.0 < duty, 1.0, -1.0)
    return gain * w * np.exp(-decay * t)


def click(dur, sr, gain=1.0, seed=3):
    """机械寻道的咔哒：噪声被快速包络削出来。"""
    rng = np.random.default_rng(seed)
    n = int(sr * dur)
    return gain * (rng.standard_normal(n) * np.exp(-_t(n, sr) * 300.0))


def hum(freq, count, sr, gain=1.0, detune=0.5):
    """机房的风扇：略失谐的两个正弦。count 是样本数。"""
    n = int(count)
    t = _t(n, sr)
    w = np.sin(2 * np.pi * freq * t) + 0.7 * np.sin(2 * np.pi * (freq + detune) * t) + 0.25 * np.sin(2 * np.pi * freq * 2.01 * t)
    a = min(int(0.5 * sr), n)
    if a > 0:
        w[:a] *= np.linspace(0, 1, a)
    return gain * w / 2.0


def compose(ctx):
    sr = int(ctx["sr"])
    total = float(ctx["total"])
    n = int(ctx["n"]) if ctx.get("n") else int(sr * total)      # 长度以混音器给的样本数为准
    out = np.zeros(n)
    scenes = {s["id"]: s for s in ctx.get("scenes", [])}
    cues = ctx.get("cues") or {}

    def scene_cues(sid):
        # 混音器给的 cue 只有起止时间（没有 scene 字段），按时间段取；审片页的预览带 scene 字段，同样适用
        s = scenes.get(sid)
        if not s:
            return []
        rows = cues.values() if isinstance(cues, dict) else cues
        rows = [c for c in rows if s["start"] - 0.01 <= c["start"] < s["end"] and not c.get("silent")]
        rows.sort(key=lambda c: c["start"])
        return rows

    def put(seg, at):
        i = int(at * sr)
        j = min(n, i + len(seg))
        if i < n:
            out[i:j] += seg[: j - i]

    def span(a, b, gen):
        i, j = int(a * sr), min(n, int(b * sr))
        if j > i:
            out[i:j] += gen(j - i)

    # ── open：轻量脚本。稀疏的短音动机，加一条几乎听不见的低频。
    if "open" in scenes:
        s = scenes["open"]
        k, t = 0, s["start"] + 0.1
        while t < s["end"] - 0.4:
            put(pluck(MOTIF[k % len(MOTIF)], 0.26, sr, 0.22, 17.0, 0.35), t)
            if k % 4 == 3:
                put(pluck(MOTIF[k % len(MOTIF)] * 2, 0.11, sr, 0.08, 32.0, 0.2), t + 0.2)
            k += 1
            t += 0.5
        span(s["start"], s["end"], lambda c: hum(55.0, c, sr, 0.045, 0.4))

    # ── full：简洁不等于简陋。每讲到一个功能落一个音，层一层堆上去。
    if "full" in scenes:
        s = scenes["full"]
        rows = scene_cues("full")
        for i, c in enumerate(rows):
            f = PACK[min(i, len(PACK) - 1)]
            put(pluck(f, 0.34, sr, 0.19, 12.0, 0.45), c["start"])
            put(pluck(f * 2, 0.12, sr, 0.07, 30.0, 0.25), c["start"] + 0.16)
            pad = 0.02 + 0.018 * i               # 前面讲过的功能留在底下，越堆越厚
            span(c["start"], s["end"], lambda c2, i=i, pad=pad: hum(110.0 * (1 + 0.02 * i), c2, sr, pad, 0.35))
        if rows:
            put(pluck(880.0, 0.7, sr, 0.16, 6.0, 0.5), rows[-1]["start"])

    # ── what：老机器上的活。配乐仍是轻量脚本：短音更稀，底下留一层很轻的风扇声。
    if "what" in scenes:
        s = scenes["what"]
        span(s["start"], s["end"], lambda c: hum(58.0, c, sr, 0.055, 0.5))
        for i, c in enumerate(scene_cues("what")):                 # 轻量的短音
            put(pluck(MOTIF[(i + 2) % len(MOTIF)], 0.22, sr, 0.13, 18.0, 0.35), c["start"] + 0.1)

    # ── out：回到轻量，收束，留白给片尾名单。
    if "out" in scenes:
        s = scenes["out"]
        rows = scene_cues("out")
        for i, c in enumerate(rows):
            put(pluck([587.33, 659.25, 783.99][min(i, 2)], 0.4, sr, 0.17, 9.0, 0.45), c["start"])
        if rows:
            put(hum(110.0, int(1.6 * sr), sr, 0.05, 0.3), rows[-1]["start"])
            put(pluck(1046.5, 1.1, sr, 0.12, 4.0, 0.5), rows[-1]["start"] + 0.2)

    # ── credits：名单停留时留一层很轻的尾音，不要静场。
    if "credits" in scenes:
        s = scenes["credits"]
        span(s["start"], s["end"], lambda c: hum(110.0, c, sr, 0.05, 0.3))
        for i, c in enumerate(scene_cues("credits")):
            put(pluck([523.25, 659.25, 783.99, 659.25][i % 4], 0.4, sr, 0.10, 8.0, 0.4), c["start"] + 0.2)

    peak = float(np.max(np.abs(out))) or 1.0
    out = out / peak * 0.5
    return np.stack([out, out], axis=0)                          # (2, N)：混音器要的是这个形状
