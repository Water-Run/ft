# 配乐小样：三个方向，各 24 秒，供策划者一次选定。
# 由 tools/audition.js 调用：python tools/music_demo.py
# 产物：out/audition/music/<方向>.wav 与 manifest.json
# 策划者 2027-01-02 要求配乐体现四件事：轻量、老旧 Windows、Lua、运维。
# 三个方向各挑其中两三个来做，避开现成音乐：全部由程序合成，不带任何音频素材文件。
import json, os, wave
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
VIDEO = os.path.join(REPO, "videos", "open-source-projects", "yaca-short")
OUT = os.path.join(VIDEO, "out", "audition", "music")
os.makedirs(OUT, exist_ok=True)
SR = 48000
DUR = 24.0


def t_axis(n):
    return np.arange(n) / SR


def pluck(freq, dur, gain=1.0, decay=14.0, bright=0.5):
    """像小脚本跑过的一下：起音快、尾巴短。"""
    n = int(SR * dur)
    t = t_axis(n)
    body = np.sin(2 * np.pi * freq * t) + 0.35 * bright * np.sin(2 * np.pi * freq * 2 * t)
    return gain * body * np.exp(-decay * t)


def square(freq, dur, gain=1.0, duty=0.5, decay=6.0):
    """复古方波：老系统提示音的质地。"""
    n = int(SR * dur)
    t = t_axis(n)
    ph = (freq * t) % 1.0
    w = np.where(ph < duty, 1.0, -1.0)
    return gain * w * np.exp(-decay * t)


def click(dur, gain=1.0, seed=3):
    """机械寻道的咔哒：噪声被快速包络削出来。"""
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    env = np.exp(-t_axis(n) * 320.0)
    return gain * (rng.standard_normal(n) * env)


def hum(freq, dur, gain=1.0, detune=0.6):
    """机房的低频嗡鸣：略失谐的两个正弦叠一点。"""
    n = int(SR * dur)
    t = t_axis(n)
    w = np.sin(2 * np.pi * freq * t) + 0.7 * np.sin(2 * np.pi * (freq + detune) * t) + 0.3 * np.sin(2 * np.pi * freq * 2.01 * t)
    a = int(0.6 * SR)
    w[:a] *= np.linspace(0, 1, a)
    return gain * w / 2.0


def place(buf, seg, at):
    i = int(at * SR)
    j = min(len(buf), i + len(seg))
    if i < len(buf):
        buf[i:j] += seg[: j - i]


def build(kind):
    n = int(SR * DUR)
    out = np.zeros(n)
    if kind == "a":                       # 甲 轻量脚本：轻、疏、几乎没有低频，像一段小脚本在跑
        motif = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 493.88, 659.25]
        step = 0.5
        for i in range(int(DUR / step)):
            f = motif[i % len(motif)]
            place(out, pluck(f, 0.28, 0.26, 16.0, 0.35), i * step)
            if i % 4 == 3:
                place(out, pluck(f * 2, 0.12, 0.10, 30.0, 0.2), i * step + 0.22)
    elif kind == "b":                     # 乙 老旧系统：方波提示音与机械咔哒，像从 2000 年的机器里出来的
        beep = [880.0, 1174.66]
        for i in range(0, 12):
            place(out, square(beep[i % 2], 0.13, 0.16, 0.5, 9.0), 1.2 + i * 1.6)
        for i in range(0, 9):
            place(out, click(0.05, 0.13, seed=5 + i), 0.4 + i * 2.6)
        place(out, square(220.0, 0.5, 0.09, 0.35, 3.0), 0.2)
        place(out, square(220.0, 0.5, 0.09, 0.35, 3.0), 0.85)
    else:                                 # 丙 机房运维：风扇的低鸣、巡检的节拍、偶尔一声确认
        out += hum(58.0, DUR, 0.22, 0.5)
        out += hum(116.0, DUR, 0.07, 0.9)
        for i in range(int(DUR / 2.0)):
            place(out, click(0.04, 0.10, seed=11 + i), 1.0 + i * 2.0)
        for i in range(3):
            place(out, pluck([659.25, 523.25, 587.33][i], 0.5, 0.14, 7.0, 0.25), 4.5 + i * 7.0)
    peak = float(np.max(np.abs(out))) or 1.0
    return out / peak * 0.5


rows = []
for kind, name, desc in [
    ("a", "甲 轻量脚本", "轻、疏、几乎没有低频：像一段小脚本在跑，只有稀疏的短音与一点点高处的亮点"),
    ("b", "乙 老旧系统", "复古方波提示音加机械寻道的咔哒，像从 2000 年那台机器的扬声器里出来的"),
    ("c", "丙 机房运维", "风扇的低频嗡鸣、每两秒一次的巡检节拍，偶尔一声确认"),
]:
    data = build(kind)
    path = os.path.join(OUT, "%s.wav" % kind)
    pcm = (np.clip(data, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    rows.append({"key": kind, "name": name, "desc": desc, "file": "music/%s.wav" % kind, "seconds": DUR})
json.dump(rows, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("配乐小样：" + "、".join(r["name"] for r in rows))
