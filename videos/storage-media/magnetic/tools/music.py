# 磁带集配乐：方向 b「机械年代」（模拟合成器、脉冲与轻鼓）。96 拍/分，四音动机 D–A–B–F♯，和声 D–Bm–G–A；音色与渲染用 tools/music_lib.py。
# 编排思路：
#   · 每章一条小节网格，网格原点挂在该章高潮第一句之前的空档里（落点的低音落在两句之间，不压句尾也不压句首）。
#   · 段落（引子 / 推进 / 最高处）按句号吸附到最近的小节线：引子没有底鼓，推进有底鼓与脉冲，最高处加沙锤与高八度动机。
#     讲机制的地方（原子、磁畴、两道墙、冷数据、磁带的账、结尾回扣）用引子收薄；数字与对比用推进；讲到结果时进最高处。
#   · 章末用一小节属和弦（前面已是属和弦时改用下属）接主和弦落点；落点挂在章末句之后或章节卡上，时值收短，
#     让它在下一章第一句开口前散干净。片尾名单处落点拉长，再把动机的回答在高八度慢慢放一遍。
#   · 所有位置从句号与场景时间取，不写死秒数；随机数固定种子，结果确定。
# 用法：project.json 的 audio.music 指向本文件（kit/tools/audio.js 混音时调用 compose）。
#       直接运行 `python tools/music.py --plan [--lang zh]` 只打印编排（读 build/mix.<语言>.json），不合成。
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import music_lib as L

FADE = (2.5, 3.0)
LEAD = 0.35          # 段落起点落在句首之前多少秒（两句之间的空档里）

# 每章一项：
#   scene     场景号
#   anchor    (高潮第一句, 提前量秒)：小节网格原点 = 该句开始 − 提前量
#   sections  [(段, 起点句, 额外偏移秒)]：第一段从场景开始后的第一条小节线起；之后的段吸附到「句首 − LEAD + 偏移」最近的小节线
#   final     落点参照 ("scene"|"cue", 名字, "start"|"end", 偏移秒)：落点吸附到最近的小节线
#   pre       落点前是否放一小节属和弦
#   hold      落点铺底的时值（秒）
#   mute      不放落点低音的「最高处」起点句（那一句前的空档太短，低音会压到句首）
#   echo      片尾在落点之后两小节再放一遍动机的回答（高八度）
CHAPTERS = [
    dict(scene="open", anchor=("o1", 0.7),
         sections=[("intro", None, 0), ("build", "o0k", 0), ("climax", "o1", 0), ("intro", "o6b", 0)],
         final=("scene", "open", "end", -1.7), pre=True, hold=2.0, mute=()),
    dict(scene="domain", anchor=("b7", 0.45),
         sections=[("intro", None, 0), ("build", "a2", 0), ("climax", "a14", 0), ("intro", "a20", 0), ("build", "b1", 1.0), ("climax", "b7", 0)],
         final=("scene", "domain", "end", -0.7), pre=True, hold=2.0, mute=()),
    dict(scene="writebit", anchor=("b15", 0.3),
         sections=[("intro", None, 0), ("build", "b13", 1.0), ("climax", "b15", 0), ("build", "c10", 0)],
         final=("cue", "c11", "end", 0.5), pre=True, hold=2.0, mute=()),
    dict(scene="address", anchor=("d19", 0.5),
         sections=[("intro", None, 0), ("build", "d14", 0), ("climax", "d19", 0), ("build", "d23", 0)],
         final=("cue", "d26", "end", 1.0), pre=True, hold=2.0, mute=()),
    dict(scene="cost", anchor=("f4", 0.5),
         sections=[("intro", None, 0), ("build", "e23", 0), ("intro", "f1", 0), ("climax", "f4", 0), ("intro", "f3b", 0), ("build", "a18", 0),
                   ("climax", "f8", 0), ("intro", "f11b", 0), ("build", "f12", 0), ("climax", "f16", 0), ("intro", "f20", 0)],
         final=("cue", "f25", "end", 1.0), pre=True, hold=2.0, mute=("f16",)),
    dict(scene="today", anchor=("g10", 0.45),
         sections=[("intro", None, 0), ("build", "g2", 0), ("intro", "g7", 0), ("build", "g12", 0), ("climax", "g10", 0), ("intro", "g11", 1.0)],
         final=("scene", "credits", "start", 0.4), pre=False, hold=6.0, mute=(), echo=True),
]
REST_T = -1000.0     # 只占小节序号、不发声的占位小节（放在片长之外）
CREDITS_LIFT = 1.4   # 片尾落点与回声的增益（约 +3 dB）


def _bar_at(t, origin):
    return int(np.floor((t - origin) / L.BAR + 0.5))


def _ref(ref, scenes, cues):
    kind, name, edge, off = ref
    return (scenes[name][edge] if kind == "scene" else cues[name][edge]) + off


def build(ctx):
    """由时间线排出每小节一项的 plan（给 music_lib.render）与本片自己的事件（落点低音、属和弦小节、章末落点、片尾回声）。"""
    scenes = {s["id"]: s for s in ctx["scenes"]}
    cues = {c["id"]: c for c in ctx["cues"]}
    plan, events, marks = [], [], []
    for ch in CHAPTERS:
        name = ch["scene"]
        s0 = scenes[name]["start"]
        cue, lead = ch["anchor"]
        origin = cues[cue]["start"] - lead
        starts = []
        for sec, ref, off in ch["sections"]:
            k = int(np.ceil((s0 - origin) / L.BAR - 1e-9)) if ref is None else _bar_at(cues[ref]["start"] + off - LEAD, origin)
            starts.append((sec, ref, k))
        kf = _bar_at(_ref(ch["final"], scenes, cues), origin)
        first = len(plan)
        for idx, (sec, ref, k) in enumerate(starts):
            end = starts[idx + 1][2] if idx + 1 < len(starts) else kf - (1 if ch["pre"] else 0)
            n = end - k
            if n < 1:
                raise SystemExit("%s：%s 段只有 %d 小节（起点句 %s）" % (name, sec, n, ref))
            if sec in ("build", "climax") and n < 2:
                raise SystemExit("%s：%s 段至少两小节（起点句 %s）" % (name, sec, ref))
            for i in range(n):
                plan.append({"t": origin + (k + i) * L.BAR, "sec": sec, "i": i, "n": n})
            marks.append((name, sec, ref, origin + k * L.BAR, n))
            if sec == "climax" and ref in ch["mute"]:
                events.append(("boom_off", origin + k * L.BAR))
        if plan[-1]["t"] >= scenes[name]["end"] + L.BAR:
            raise SystemExit("%s：最后一段越过了场景终点" % name)
        if ch["pre"]:
            prev = L.CHORDS[((len(plan) - 1 - first) // 2) % 4]["name"]          # 本章从主和弦起，小节序号即和弦位置
            events.append(("pre", origin + (kf - 1) * L.BAR, "G" if prev == "A" else "A"))
        events.append(("final", origin + kf * L.BAR, ch["hold"]))
        marks.append((name, "final", None, origin + kf * L.BAR, 0))
        if ch.get("echo"):
            events.append(("echo", origin + (kf + 2) * L.BAR))
        for _ in range((-len(plan)) % 8):                                         # 让下一章从主和弦开始
            plan.append({"t": REST_T, "sec": "resolve", "i": 0, "n": 1})
    return plan, events, marks


def _voice(mx, rev, cache, stem, make, key, t, g, pan=0.0, wet=0.35):
    """同一个音只算一次：干声与混响湿声都放进缓存（与 music_lib 的做法一致）。"""
    if key not in cache:
        dry = make()
        cache[key] = (dry, rev.wet(dry if dry.ndim == 2 else np.stack([dry, dry])))
    dry, wt = cache[key]
    mx.put(stem, dry, t, g, pan)
    mx.put(stem, wt, t, g * wet)


def _pre_cadence(mx, rev, cache, t, name):
    """落点前一拍小节：属和弦（或下属）铺底、低音、琶音、轻鼓与动机的回答。"""
    sr = mx.sr
    ch = L.CHORDS[2] if name == "G" else L.CHORDS[3]
    tones = ch["tones"]
    low = tuple(m - 12 for m in tones[:4])
    _voice(mx, rev, cache, "pad", lambda: L.pad(low, L.BAR, sr, 0.5, 1.2, 3), ("pre_pad", name), t, 0.44, 0.0, 0.5)
    mx.put("bass", L.bass(ch["root"], L.BAR * 0.95, sr), t, 0.55)
    for k, idx in enumerate((0, 2, 4, 2, 1, 3, 4, 3)):
        m = tones[idx] + 12
        _voice(mx, rev, cache, "arp", lambda m=m: L.synth(m, 0.3, sr, 0.0, 3500), ("pre_arp", m), t + k * L.BEAT / 2,
               0.5 if k % 4 == 0 else 0.36, 0.5 * float(np.sin(k * 1.3)), 0.25)
    for beat in range(4):
        tb = t + beat * L.BEAT
        if beat in (0, 2):
            mx.put("kick", L.kick(sr), tb, 0.9 if beat == 0 else 0.7)
        if beat in (1, 3):
            mx.put("perc", L.tick(sr, beat == 3), tb, 0.7, 0.25)
    for m, off, d in L.motif_notes(L.MOTIF_REST):
        _voice(mx, rev, cache, "lead", lambda m=m, d=d: L.synth(m, d + 0.2, sr, 0.0016, 5000), ("pre_lead", m, round(d, 3)), t + off, 0.7, 0.1, 0.3)


def _final_chord(mx, rev, cache, t, hold):
    """章末落点：主和弦铺底 + 上行分解（与 music_lib 收束的音相同，时值按 hold 收短）。"""
    sr = mx.sr
    low = tuple(m - 12 for m in L.CHORDS[0]["tones"][:4])
    rel = 2.5 if hold > 4 else 1.6
    _voice(mx, rev, cache, "pad", lambda: L.pad(low, hold, sr, 0.5, rel, 3), ("final_pad", hold), t, 0.5, 0.0, 0.5)
    for k, m in enumerate((50, 57, 62, 66, 69, 74)):
        _voice(mx, rev, cache, "lead", lambda m=m: L.synth(m, hold + 0.3, sr, 0.0, 5000), ("final_lead", m, hold), t + k * L.BEAT / 4, 0.42, -0.4 + 0.16 * k, 0.3)


def _echo(mx, rev, cache, t):
    """片尾：动机的回答（D–A–B–D）高八度放慢一遍。"""
    sr = mx.sr
    for m, off, d in L.motif_notes(L.MOTIF_REST):
        _voice(mx, rev, cache, "lead", lambda m=m, d=d: L.synth(m + 12, d + 1.2, sr, 0.0016, 5000), ("echo", m, round(d, 3)), t + off, 0.34, 0.1, 0.5)


def compose(ctx):
    sr, n = ctx["sr"], ctx["n"]
    plan, events, _ = build(ctx)
    mx = L.Mixer(sr, n, tuple(L.GAINS["b"].keys()))
    rev = L.Reverb(sr)
    cache = {}
    L.render(mx, rev, plan, "b")
    for ev in events:
        if ev[0] == "boom_off":                      # 去掉 music_lib 在这一小节线放的落点低音
            sig = L.boom(sr) * 0.8 * np.sqrt(0.5)
            i = int(round(ev[1] * sr))
            j = min(n, i + len(sig))
            if j > i:
                mx.stems["fx"][:, i:j] -= sig[: j - i]
        elif ev[0] == "pre":
            _pre_cadence(mx, rev, cache, ev[1], ev[2])
        elif ev[0] == "final":
            _final_chord(mx, rev, cache, ev[1], ev[2])
        elif ev[0] == "echo":
            _echo(mx, rev, cache, ev[1])
    out = mx.mixdown(L.GAINS["b"])
    last = [ev for ev in events if ev[0] == "final"]
    if last:                                   # 片尾名单没有旁白：落点与回声略抬一点，让收束有分量
        i = int(round(last[-1][1] * sr))
        ramp = min(int(0.05 * sr), n - i)
        g = np.full(n - i, CREDITS_LIFT)
        g[:ramp] = np.linspace(1.0, CREDITS_LIFT, ramp)
        out[:, i:] *= g
    return out


if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "zh"
    mix = json.load(open(os.path.join(root, "build", "mix.%s.json" % lang), encoding="utf-8"))
    plan, events, marks = build({"scenes": mix["scenes"], "cues": mix["cues"]})
    cue_at = {}
    for c in mix["cues"]:
        cue_at.setdefault(int(c["start"] // 3), []).append(c["id"])
    for name, sec, ref, t, n in marks:
        near = " ".join(cue_at.get(int(t // 3), []))
        print("%-8s %-7s %7.2f  %2d 小节  %-5s  %s" % (name, sec, t, n, ref or "", near))
    print("小节 %d（另有占位 %d），事件 %s" % (len([p for p in plan if p["t"] > 0]), len([p for p in plan if p["t"] <= 0]), [(e[0], round(e[1], 2)) + tuple(e[2:]) for e in events]))
