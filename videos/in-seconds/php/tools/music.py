# 「<?php ?>」：本片的配乐。程序合成，不用外部素材（经验规则 F06、F21：按本片的对象写，不沿用系列占位）。
# 由 kit/tools/mix.py 调用（project.json 的 audio.music 写成 "tools/music.py"）：compose(ctx) 返回 (2, N) 的数组，
# 混音时按峰值归一；电平（music_db）、旁白压低（duck_db）与限幅仍由 mix.py 统一处理。
#   ctx: { sr, n, total, scenes: [{id, start, end}], cues: [{id, start, end}], audio: project.json 的 audio 段, lang }
#
# 构思：把 PHP 写进音乐。PHP 三个字母的摩尔斯码（·––· ···· ·––·）正好 32 个单位，占满一个 6 秒的「槽」（两小节）。
#   每个槽是一句完整的 <?php ?>：开标签两个上行音、PHP 的电报码、闭标签两个下行音；和声每槽一换。
#   浏览器最后拿到的是 HTML，所以讲「出来的是 HTML」的那几个槽由 HTML 的摩尔斯码（···· – –– ·–··）应答——进去是 PHP，出来是 HTML。
#   80 拍/分、D 大调，和弦 ii–V–I–vi（Em9 → A9 → Dmaj9 → Bm7）循环，最后两个槽停在主和弦上。
#   配的是讲解，不是舞曲：鼓只在每槽的第一小节（底鼓 1、3 拍，边击 2、4 拍），第二小节留给低音、琶音与电钢琴。
#
# 段落（起点取离场景开始最近的一拍，不写死秒数）：
#   打开        只有电钢琴、铺底、电报码与一对对标签音
#   是什么      加低音、底鼓、边击、踩镲与琶音
#   怎么工作    前半同「是什么」；从「读到 PHP 标签」起升到最满（加沙锤与八度低音）；
#               「里面没有一行 PHP」收掉鼓、低音与琶音，只留电钢琴、铺底与电报码；「这份 HTML 发回浏览器」再起
#   边界        鼓组继续，不加沙锤，比上一段松一点
#   结论        先收掉鼓与低音；到「它在服务器上，把 HTML 算出来」那一拍全体进入（抬起）；
#               「那几行代码，一直都在」处和弦回到主和弦
#   片尾        只留电钢琴、铺底与一对闭标签音
#
# project.json 的 audio.score：peak_cue（升到最满的句号，缺省 h6）、hold_from / hold_to（收掉鼓与低音的起止句号，缺省 h9b / h10）、
#   lift_cue（结论抬起的句号，缺省 c2；抬起落在该句开始后 0.2 秒就近的一拍）。各语言的时间线不同，脚本按当前语言的时间线合成。
#
# 自检：python tools/music.py [语言]（先跑 node kit/tools/audio.js 生成 build/mix.<语言>.json），打印每个电报码高出伴奏多少分贝。
import json
import os
import sys

import numpy as np

BPM = 80.0
BEAT = 60.0 / BPM            # 0.75 秒
BAR = 4 * BEAT               # 3 秒
SLOT = 2 * BAR               # 6 秒：一个和弦、一句 <?php ?>
U = BEAT / 4                 # 摩尔斯码的一个单位（十六分音符）
FADE = (0.05, 3.0)           # 第一拍就起；片尾三秒淡出

# 和弦：[根音, 低音, 四个和弦音]
CH = [
    [40, 47, 55, 59, 62, 66],   # Em9   E  B  G  B  D  F#
    [33, 45, 52, 55, 61, 66],   # A9    A  A  E  G  C# F#
    [38, 45, 54, 57, 61, 64],   # Dmaj9 D  A  F# A  C# E
    [35, 47, 54, 57, 62, 66],   # Bm7   B  B  F# A  D  F#
]
SEQ = [0, 1, 2, 3] * 4 + [0, 1, 2, 2]     # 20 个槽；最后两个停在主和弦上

MORSE = {"P": [1, 3, 3, 1], "H": [1, 1, 1, 1], "T": [3], "M": [3, 3], "L": [1, 3, 1, 1]}

# 槽号 → 电报码（缺省 PHP）。槽从第一句旁白起每 6 秒一个；本片这三个槽讲的是「出来的是 HTML」：
#   11「读完，得到十行 HTML」  12「这份 HTML 发回浏览器」  16「三次请求，浏览器收到的都只有 HTML」
CELLS = {11: "HTML", 12: "HTML", 16: "HTML"}

# 各段落的电平：铺底、电钢、电报码、底鼓、边击；shaker 为真时加沙锤
LEVEL = {
    "intro":  dict(pad=0.30, keys=0.70, cell=0.90),
    "build":  dict(pad=0.40, keys=0.75, cell=0.80, kick=0.60, rim=0.30),
    "peak":   dict(pad=0.45, keys=0.80, cell=0.85, kick=0.75, rim=0.30, shaker=True),
    "groove": dict(pad=0.42, keys=0.78, cell=0.80, kick=0.70, rim=0.34),
    "hold":   dict(pad=0.40, keys=0.70, cell=0.80),
    "lift":   dict(pad=0.50, keys=0.85, cell=0.88, kick=0.80, rim=0.32, shaker=True),
    "outro":  dict(pad=0.40, keys=0.70, cell=0.70),
}
# 各分轨进入混合的电平与混响（混响逐条分轨做，变换长度取 2 的幂）
GAIN = {"keys": 1.25, "pad": 0.6, "bass": 0.4, "kick": 0.9, "rim": 1.2, "hat": 0.9, "shaker": 1.0, "arp": 1.1, "tag": 1.3, "php": 1.0, "html": 1.0}
REV = {
    "keys": dict(decay=1.2, length=2.6, level=0.3),
    "pad":  dict(decay=1.4, length=3.0, level=0.35),
    "php":  dict(decay=0.8, length=1.8, level=0.2),
    "html": dict(decay=0.9, length=2.0, level=0.22),
    "arp":  dict(decay=0.9, length=2.0, level=0.25),
    "tag":  dict(decay=1.2, length=2.6, level=0.35),
}

STEMS = {}      # 最近一次合成的分轨与电报码位置，供自检


def compose(ctx):
    SR, N, total = ctx["sr"], ctx["n"], ctx["total"]
    rng = np.random.default_rng(20261208)
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    tt = lambda d: np.arange(int(d * SR)) / SR
    cues = ctx.get("cues") or []
    cue = {c["id"]: c for c in cues}
    scenes = ctx.get("scenes") or []
    spec = (ctx.get("audio") or {}).get("score") or {}

    bus, cells, cache = {}, [], {}
    def cached(key, make):
        if key not in cache:
            cache[key] = make()
        return cache[key]

    def add(name, sig, t, g=1.0, pan=0.0):
        if name not in bus:
            bus[name] = np.zeros((2, N))
        b = bus[name]
        i = int(round(t * SR))
        if i >= N or i + sig.shape[-1] <= 0:
            return
        if i < 0:
            sig = sig[..., -i:]
            i = 0
        j = min(N, i + sig.shape[-1])
        s = sig[..., : j - i] * g
        if s.ndim == 1:
            b[0, i:j] += s * np.sqrt(0.5 * (1 - pan))
            b[1, i:j] += s * np.sqrt(0.5 * (1 + pan))
        else:
            b[:, i:j] += s

    # ── 音色 ──
    def key_tone(m, d, bright=1.0):
        # 电报键音：在点或划的时值内持续发声，末尾 15 毫秒收干净——点短划长、之间有静音，才听得出是电报
        t = tt(d + 0.015)
        f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.22 * bright * np.sin(2 * np.pi * 2 * f * t) + 0.08 * bright * np.sin(2 * np.pi * 3 * f * t)
        return y * np.minimum(1, t / 0.004) * (0.75 + 0.25 * np.exp(-t / 0.06)) * np.clip((d + 0.015 - t) / 0.015, 0, 1) * 0.8

    def soft_tone(m, d):
        # 应答（HTML）用的柔和音色：起音稍慢，带一点木质的泛音，同样在时值内持续
        t = tt(d + 0.015)
        f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t) + 0.30 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.03)
        return y * np.minimum(1, t / 0.008) * (0.7 + 0.3 * np.exp(-t / 0.08)) * np.clip((d + 0.015 - t) / 0.015, 0, 1) * 0.8

    def epiano(m, d):
        t = tt(d)
        f = hz(m)
        idx = 1.6 * np.exp(-t / 0.35) + 0.25
        y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
        y += 0.12 * np.sin(2 * np.pi * 14 * f * t) * np.exp(-t / 0.02)
        return y * np.minimum(1, t / 0.004) * np.exp(-t / (d * 0.45)) * np.clip((d - t) / 0.08, 0, 1)

    def pad(notes, d, atk=0.9, rel=1.2, bright=0.55):
        t = tt(d + rel)
        out = np.zeros((2, len(t)))
        env = np.minimum(1, t / atk) * np.clip((d + rel - t) / rel, 0, 1)
        for m in notes:
            f = hz(m)
            for det, pan in ((-0.0035, -0.6), (0.0, 0.0), (0.004, 0.6)):
                ph = rng.uniform(0, 2 * np.pi, 6)
                tone = np.zeros(len(t))
                for k in range(1, 6):
                    if f * k > 5000:
                        break
                    tone += np.sin(2 * np.pi * f * (1 + det) * k * t + ph[k - 1]) / (k ** (2.2 - bright))
                out[0] += tone * np.sqrt(0.5 * (1 - pan))
                out[1] += tone * np.sqrt(0.5 * (1 + pan))
        return out * env / (1.5 * len(notes))

    def bass(m, d, drive=1.4):
        t = tt(d)
        f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.34 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.2) + 0.16 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.12)
        y = np.tanh(y * drive) / np.tanh(drive)
        return y * np.minimum(1, t / 0.005) * np.clip((d - t) / 0.03, 0, 1) * (0.55 + 0.45 * np.exp(-t / 0.18))

    def kick():
        t = tt(0.3)
        f = 44 + 75 * np.exp(-t / 0.03)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
        return (y + rng.standard_normal(len(t)) * np.exp(-t / 0.002) * 0.15) * np.minimum(1, t / 0.002)

    def hat(d=0.05, tau=0.014):
        t = tt(d)
        x = np.diff(np.diff(rng.standard_normal(len(t)), prepend=0), prepend=0)
        return x / (np.abs(x).max() + 1e-9) * np.exp(-t / tau)

    def shaker(d=0.09):
        t = tt(d)
        x = np.diff(rng.standard_normal(len(t)), prepend=0)
        return x / (np.abs(x).max() + 1e-9) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2

    def rim(f=1700):
        t = tt(0.08)
        return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.4 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t / 0.008)) * np.minimum(1, t / 0.001)

    def pluck(m, d=0.5, bright=0.3):
        t = tt(d)
        f = hz(m)
        y = np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.06) + 0.5 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.03)
        return y * np.exp(-t / (d * 0.24)) * np.minimum(1, t / 0.002) * np.clip((d - t) / 0.03, 0, 1)

    K, H, RIM, SH = kick(), hat(), rim(), shaker()
    PL = lambda m, d, bright: cached(("pl", m, d, bright), lambda: pluck(m, d, bright))
    BS = lambda m, d, drive: cached(("bs", m, round(d, 3), drive), lambda: bass(m, d, drive))

    irs = {}
    def reverb(x, decay, length, level, damp=5000.0):
        n = int(length * SR)
        t = np.arange(n) / SR
        nf = 1 << int(np.ceil(np.log2(x.shape[1] + n)))
        if nf not in irs:
            fq = np.fft.rfftfreq(nf, 1 / SR)
            g = 1 / np.sqrt(1 + (fq / damp) ** 2)
            irs[nf] = []
            for c in range(2):
                ir = np.random.default_rng(11 + c).standard_normal(n) * np.exp(-t / decay)
                ir[: int(0.012 * SR)] = 0
                ir /= np.sqrt(np.sum(ir ** 2))
                irs[nf].append(np.fft.rfft(ir, nf) * g)
        out = np.zeros_like(x)
        for c in range(2):
            out[c] = np.fft.irfft(np.fft.rfft(x[c], nf) * irs[nf][c], nf)[: x.shape[1]]
        return out * level

    def echo(x, delay, fb, reps):
        out = np.zeros_like(x)
        d = int(round(delay * SR))
        for r in range(1, reps + 1):
            if r * d >= x.shape[1]:
                break
            src = x[:, : x.shape[1] - r * d]
            g = fb ** r
            if r % 2:
                out[0, r * d:] += src[0] * g
                out[1, r * d:] += src[1] * g * 0.3
            else:
                out[1, r * d:] += src[1] * g
                out[0, r * d:] += src[0] * g * 0.3
        return out

    def cell(word, t0, ch, g):
        # PHP：偏亮的键控音，偏左；HTML：低八度的柔和音色，偏右——问答两种声音
        if word == "PHP":
            name, fn, pitch, pan, gg = "php", lambda m, d: cached(("kt", m, round(d, 4)), lambda: key_tone(m, d, 1.0)), {"P": ch[-2] + 24, "H": ch[-1] + 24}, -0.3, g
        else:
            name, fn, pitch, pan, gg = "html", lambda m, d: cached(("st", m, round(d, 4)), lambda: soft_tone(m, d)), {"H": ch[-1] + 12, "T": ch[-2] + 12, "M": ch[-2] + 12, "L": ch[-3] + 12}, 0.3, g * 1.4
        cells.append((t0, t0 + 32 * U, word))
        pos = 0.0
        for li, letter in enumerate(word):
            els = MORSE[letter]
            for i, u in enumerate(els):
                add(name, fn(pitch[letter], u * U * 0.82), t0 + pos * U, gg, pan)
                pos += u + (1 if i < len(els) - 1 else 0)
            pos += 1.5                                    # 字母之间空 1.5 个单位

    # ── 段落：起点取离场景开始最近的一拍 ──
    T0 = min((c["start"] for c in cues), default=0.0)       # 拍点的起点：第一句旁白
    snap = lambda t: T0 + round((t - T0) / BEAT) * BEAT
    body, outro = (scenes[:-1], scenes[-1]) if scenes else ([], None)
    names = ["intro", "build", "main", "groove", "end"]
    cuts = [(T0 if i == 0 else snap(s["start"]), names[i] if i < len(names) else "groove") for i, s in enumerate(body)]
    if outro:
        cuts.append((snap(outro["start"]), "outro"))
    wins = []
    for (a, name), nxt in zip(cuts, cuts[1:] + [(total + 1.0, None)]):
        b = nxt[0]
        if name == "main":
            pk = spec.get("peak_cue", "h6")
            h0 = spec.get("hold_from", "h9b")
            h1 = spec.get("hold_to", "h10")
            pk = snap(cue[pk]["start"]) if pk in cue else a
            h0 = snap(cue[h0]["start"]) if h0 in cue else pk
            h1 = snap(cue[h1]["start"]) if h1 in cue else b
            parts = [(a, pk, "build"), (pk, h0, "peak"), (h0, h1, "hold"), (h1, b, "peak")]
        elif name == "end":
            lf = spec.get("lift_cue", "c2")
            lift = snap(cue[lf]["start"] + 0.2) if lf in cue else a
            parts = [(a, lift, "hold"), (lift, b, "lift")]
        else:
            parts = [(a, b, name)]
        for x, y, k in parts:
            x, y = max(a, min(b, x)), max(a, min(b, y))
            if y - x > 1e-6:
                wins.append((x, y, k))

    def win_at(t):
        for a, b, k in wins:
            if a - 1e-6 <= t < b - 1e-6:
                return a, b, k
        return wins[-1] if wins else (0.0, total + 1.0, "intro")

    firsts = {round(a, 4) for a, _, _ in wins}               # 段落起点的第一拍补一个底鼓，让进出听得见

    # ── 逐槽合成 ──
    nslots = max(1, int(np.ceil((total - T0) / SLOT)))
    for k in range(nslots):
        t0 = T0 + k * SLOT
        ch = CH[SEQ[k] if k < len(SEQ) else k % 4]
        last = k == nslots - 1
        root, lo, hi = ch[0], ch[1] + 12, ch[1] + 19

        # 铺底：每槽一个和弦，首尾交叠；第一槽从片头提前半秒起，片头不留空白
        d = SLOT - 1.5 if last else SLOT
        p0 = max(0.0, T0 - 0.5) if k == 0 else t0
        add("pad", cached(("pad", tuple(ch[2:]), round(t0 - p0 + d, 3)), lambda: pad(ch[2:], t0 - p0 + d)), p0, LEVEL[win_at(t0)[2]]["pad"])

        # 电钢琴：每槽两次（两小节的开头），最后一个槽只留一个长和弦
        for off, gg in (((0.0, 1.0),) if last else ((0.0, 1.0), (BAR, 0.7))):
            gk = LEVEL[win_at(t0 + off)[2]]["keys"]
            for i, m in enumerate(ch[2:]):
                dd = 4.2 if last else 2.6
                add("keys", cached(("ep", m, dd), lambda m=m, dd=dd: epiano(m, dd)), t0 + off + i * 0.012, gk * gg * (0.6 if i == 0 else 0.5), -0.3 + 0.2 * i)

        # 鼓、低音、琶音：逐个十六分音符位置决定放什么
        tones, pat = [ch[2], ch[3], ch[4], ch[5]], [0, 1, 2, 3, 2, 1]
        for p in range(32):
            tb = t0 + p * BEAT / 4
            if tb >= total:
                break
            wa, wb, kb = win_at(tb)
            lv = LEVEL[kb]
            b = p / 4.0
            if kb in ("build", "peak", "groove", "lift"):
                if p % 4 == 0:                              # 底鼓在每槽第一小节的 1、3 拍，边击在 2、4 拍
                    if b in (0, 2) or round(tb, 4) in firsts:
                        add("kick", K, tb, lv["kick"])
                    else:
                        add("rim", RIM, tb, lv["rim"], 0.2)
                if p < 16 and p % 2 == 0:                   # 踩镲：第一小节的八分音符
                    add("hat", H, tb, 0.3 if (p // 2) % 2 else 0.18, 0.3)
                if p % 2 == 0:                              # 琶音：两小节的八分音符；沙锤只在最满的两档
                    i = p // 2
                    add("arp", PL(tones[pat[i % 6]], 0.45, 0.5), tb, 0.42 if i % 4 == 0 else 0.28, 0.5 * np.sin(i * 1.1))
                    if lv.get("shaker"):
                        add("shaker", SH, tb, 0.14 if i % 2 else 0.09, -0.35)
                if kb == "build" and b in (0, 2.5, 4):
                    add("bass", BS(root, 1.0, 1.5), tb, 0.7)
                elif kb != "build" and b in (0, 1.5, 2.5, 4, 5.5, 7):
                    add("bass", BS(root + (12 if b in (2.5, 5.5) else 0), 0.8, 1.5), tb, 0.75)
            elif p == 0:                                    # 引子、收掉鼓与低音的段落、片尾：每槽开头垫一个长低音，不越过这一段的终点
                add("bass", BS(root, min(2.6, wb - tb), 1.3), tb, 0.6 if kb == "outro" else 0.5)

        # 开标签 <?：两个上行音；闭标签 ?>：两个下行音（最后一个槽提前到第二小节的第一拍，让尾音在淡出里收干净）
        add("tag", PL(lo, 0.5, 0.5), t0, 0.55, -0.2)
        add("tag", PL(hi, 0.7, 0.5), t0 + U, 0.6, 0.2)
        te = t0 + (4 * BEAT if last else SLOT - BEAT)
        add("tag", PL(hi, 0.5, 0.5), te, 0.5, 0.2)
        add("tag", PL(lo, 0.9, 0.5), te + U, 0.55, -0.2)

        # 电报码：PHP 或 HTML，带逐次变弱的回声
        if not last:
            cell(CELLS.get(k, "PHP"), t0, ch, LEVEL[win_at(t0)[2]]["cell"])

    # ── 混合：电报码加回声，各分轨按 GAIN 进入，混响逐条分轨做 ──
    for name in ("php", "html"):
        if name in bus:
            bus[name] = bus[name] + echo(bus[name], 3 * U, 0.34, 4)
    dry, wet = np.zeros((2, N)), np.zeros((2, N))
    for name, b in bus.items():
        y = b * GAIN.get(name, 1.0)
        dry += y
        if name in REV:
            wet += reverb(y, **REV[name])
    STEMS.clear()
    STEMS.update(bus=bus, cells=cells, windows=wins, t0=T0)
    return dry + wet


if __name__ == "__main__":
    # 自检：python tools/music.py [语言]。先跑 node kit/tools/audio.js 生成 build/mix.<语言>.json。
    # 打印段落表与每个电报码高出其余声部多少分贝（全频，以及电报音所在的 0.9–2.6 kHz），确认动机没有被伴奏盖住。
    here = os.path.dirname(os.path.abspath(__file__))
    video = os.path.dirname(here)
    lang = sys.argv[1] if len(sys.argv) > 1 else "zh"
    mix = json.load(open(os.path.join(video, "build", "mix.%s.json" % lang), encoding="utf-8"))
    audio = json.load(open(os.path.join(video, "project.json"), encoding="utf-8")).get("audio", {})
    sr, total = 48000, mix["total"]
    n = int(total * sr) + sr
    out = compose({"sr": sr, "n": n, "total": total, "scenes": mix.get("scenes", []), "cues": mix["cues"], "audio": audio, "lang": lang})
    peak = float(np.abs(out).max())
    rms = lambda a: float(np.sqrt(np.mean(a ** 2))) if a.size else 0.0
    db = lambda x: 20 * np.log10(max(1e-9, x))
    print("段落（%s）：" % lang)
    for a, b, k in STEMS["windows"]:
        print("  %7.2f – %7.2f  %s" % (a, b, k))
    print("峰值 %.3f；整体 RMS %.1f dB，峰值归一后 %.1f dB" % (peak, db(rms(out)), db(rms(out) / peak)))
    print("分轨 RMS（峰值归一后，dB）：" + "  ".join("%s %.1f" % (k, db(rms(v * GAIN.get(k, 1.0)) / peak)) for k, v in STEMS["bus"].items()))

    def band(a, lo=900.0, hi=2600.0):
        m = a.mean(axis=0)
        X = np.abs(np.fft.rfft(m)) ** 2
        fq = np.fft.rfftfreq(len(m), 1 / sr)
        return float(X[(fq >= lo) & (fq < hi)].sum())

    print("电报码        起点     全频高出   0.9–2.6k 高出")
    for a, b, word in STEMS["cells"]:
        name = "php" if word == "PHP" else "html"
        i, j = int(a * sr), int(b * sr)
        s = STEMS["bus"][name][:, i:j] * GAIN[name]
        rest = out[:, i:j] - s
        print("%-5s  %7.2f   %6.1f dB   %6.1f dB" % (word, a, db(rms(s)) - db(rms(rest)), 10 * np.log10(max(1e-12, band(s)) / max(1e-12, band(rest)))))
