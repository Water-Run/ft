# 配乐小样：三个方向各一段 24 秒，供策划者一次选定。只做小样，不进成片。
# 由 tools/audition.js 调用：python tools/music_demo.py
# 产物：out/audition/music/<方向>.wav 与 manifest.json
# 全部由程序合成，不带任何音频素材文件。
import json, math, os, struct, wave
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
VIDEO = os.path.join(REPO, "videos", "standalone", "yaca-short")
OUT = os.path.join(VIDEO, "out", "audition", "music")
os.makedirs(OUT, exist_ok=True)
SR = 48000
DUR = 24.0


def env(n, a=0.01, d=0.3, s=0.0, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1.0, t / a) * np.exp(-np.maximum(0.0, t - a) / d) * (1 - s) + s * np.minimum(1.0, np.maximum(0.0, t - a) / d)


def low(f, dur, gain=1.0, kind="sine"):
    n = int(SR * dur)
    t = np.arange(n) / SR
    if kind == "sine":
        w = np.sin(2 * np.pi * f * t)
    elif kind == "tri":
        w = 2 * np.abs(2 * (f * t % 1.0) - 1.0) - 1.0
    else:
        w = np.sign(np.sin(2 * np.pi * f * t))
    return gain * w * env(n, 0.012, 0.25, 0.35, 0.1)[:n]


def pad(freqs, dur, gain=1.0, detune=0.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    w = np.zeros(n)
    for f in freqs:
        w += np.sin(2 * np.pi * f * t + detune * np.sin(2 * np.pi * 0.08 * t))
    w /= len(freqs)
    a = int(0.8 * SR)
    w[:a] *= np.linspace(0, 1, a)
    w[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
    return gain * w


def build(kind):
    n = int(SR * DUR)
    out = np.zeros(n)
    if kind == "a":                      # 甲：机房铺底——低频持续，几乎没有旋律
        out += pad([55.0, 82.5, 110.0], DUR, 0.34)
        out += pad([164.8], DUR, 0.08, 0.6)
        rng = np.random.default_rng(7)
        out += 0.012 * rng.standard_normal(n)
    elif kind == "b":                    # 乙：加一点规律的短音，像机房的指示灯
        out += pad([55.0, 82.5], DUR, 0.26)
        for k in range(12):
            at = int((0.5 + k * 1.75) * SR)
            seg = low(880.0, 0.14, 0.16)
            out[at:at + len(seg)] += seg
        for k in range(6):
            at = int((1.2 + k * 3.5) * SR)
            seg = low(55.0, 0.5, 0.22)
            out[at:at + len(seg)] += seg
    else:                                # 丙：稀疏——几乎没有铺底，只在几处点一下
        out += pad([110.0, 165.0], DUR, 0.10)
        for k, at_s in enumerate([1.2, 5.0, 9.4, 13.1, 17.8, 21.2]):
            at = int(at_s * SR)
            seg = low([220.0, 330.0, 440.0][k % 3], 1.6, 0.2)
            out[at:at + len(seg)] += seg
    peak = float(np.max(np.abs(out))) or 1.0
    out = out / peak * 0.5
    return np.stack([out, out], axis=1)


rows = []
for kind, name, desc in [("a", "甲 机房铺底", "低频持续，几乎没有旋律；像机房里一直开着的设备"),
                          ("b", "乙 指示灯", "在铺底上点规律的短音，节奏感强一点"),
                          ("c", "丙 稀疏", "几乎没有铺底，只在几处点一下，留白留给旁白")]:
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
