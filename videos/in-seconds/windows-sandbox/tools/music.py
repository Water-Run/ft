"""本片原创配乐《开窗》：120 拍/分，一小节 2 秒，与画面的 0.25 秒网格同拍。
电钢琴的两音应答贯穿全片；按场景加减层次：开场只有铺底与应答，启用一段加入八分音符的拨弦，
原理一段（kernel）加入低音、拨弦最满，试装与边界两段保持中等密度、边界加一层极轻的节拍，片尾收回到铺底与应答，停在主和弦上。
和声四小节一轮：Dmaj9 → Gmaj7 → Bm7 → Asus2。所有音由程序合成，随机数不参与。"""
import os
import wave
import numpy as np

FADE = (0.4, 2.5)
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = [[50, 57, 61, 64], [43, 55, 59, 62], [47, 54, 57, 62], [45, 52, 57, 59]]
ROOTS = [38, 43, 47, 45]
# 应答动机：（拍位，和弦里第几个音，八度）
MOTIF = [(0, 3, 12), (1.5, 2, 12), (3, 1, 24)]
LEVEL = {
    "open":     dict(pad=0.7, key=1.0, pulse=0.3, bass=0.2, hat=0.0),     # 功能
    "setup":    dict(pad=0.8, key=0.85, pulse=0.55, bass=0.45, hat=0.3),  # 上手
    "kernel":   dict(pad=1.0, key=0.6, pulse=0.6, bass=0.7, hat=0.0),     # 原理：放慢、留白，铺底为主
    "history":  dict(pad=0.9, key=0.9, pulse=0.5, bass=0.5, hat=0.4),     # 历史
    "outro":    dict(pad=1.0, key=0.8, pulse=0.0, bass=0.3, hat=0.0),
}
# 本机 Windows 的系统提示音（tools/grab-win.ps1 复制到 src/win/media/，不入库）：（文件名，句号，句内秒数，相对电平）
SYSTEM_SOUNDS = [("Windows-Background.wav", "f2", 0.25, 0.55), ("Windows-Recycle.wav", "f2", 2.0, 0.6), ("Windows-Logon.wav", "s3", 5.4, 0.45)]


def compose(ctx):
    sr, n, total = ctx["sr"], ctx["n"], ctx["total"]
    scenes = ctx["scenes"]
    out = np.zeros((2, n), dtype=np.float32)
    cache = {}

    def level(t, layer):
        cur = scenes[0]
        for s in scenes:
            if s["start"] <= t:
                cur = s
        a = LEVEL.get(cur["id"], LEVEL["open"])[layer]
        # 进入新场景的第一秒，从上一场的电平过渡过来
        i = scenes.index(cur)
        if i > 0 and t - cur["start"] < 1.0:
            b = LEVEL.get(scenes[i - 1]["id"], LEVEL["open"])[layer]
            k = (t - cur["start"]) / 1.0
            a = b + (a - b) * k
        return a

    def tone(midi, dur, timbre):
        key = (midi, round(dur, 3), timbre)
        if key in cache:
            return cache[key]
        m = int(dur * sr)
        t = np.arange(m, dtype=np.float32) / sr
        f = 440.0 * 2 ** ((midi - 69) / 12)
        ph = 2 * np.pi * f * t
        if timbre == "pad":
            w = np.sin(ph) + 0.35 * np.sin(ph * 1.004) + 0.12 * np.sin(ph * 2.0)
            env = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8)
        elif timbre == "key":     # 电钢琴：轻微的调频，起音清楚
            w = np.sin(ph + 0.9 * np.exp(-t / 0.18) * np.sin(ph * 3.0))
            env = np.minimum(1, t / 0.006) * np.exp(-t / 0.9)
        elif timbre == "pulse":   # 拨弦：短促
            w = np.sin(ph + 0.5 * np.exp(-t / 0.05) * np.sin(ph * 2.0))
            env = np.minimum(1, t / 0.004) * np.exp(-t / 0.16)
        elif timbre == "bass":
            w = np.sin(ph) + 0.25 * np.sin(ph * 2)
            env = np.minimum(1, t / 0.02) * np.exp(-t / 0.7)
        else:                     # hat：高频的短音，用几个不成谐的正弦叠出来
            w = sum(np.sin(2 * np.pi * fr * t) for fr in (7040, 8371, 9956, 11840)) / 4
            env = np.minimum(1, t / 0.001) * np.exp(-t / 0.025)
        env *= np.minimum(1, np.maximum(0, dur - t) / 0.03)
        cache[key] = (w * env).astype(np.float32)
        return cache[key]

    def put(t0, midi, dur, gain, pan, timbre):
        if gain <= 0.001:
            return
        a = int(t0 * sr)
        if a >= n:
            return
        sig = tone(midi, dur, timbre)[: n - a] * gain
        out[0, a:a + len(sig)] += sig * np.sqrt((1 - pan) / 2)
        out[1, a:a + len(sig)] += sig * np.sqrt((1 + pan) / 2)

    bars = int(np.ceil(total / BAR)) + 1
    outro = next((s for s in scenes if s["id"] == "outro"), None)
    for b in range(bars):
        t0 = b * BAR
        if t0 >= total:
            break
        last = outro is not None and t0 >= outro["start"] + 2 * BAR
        ci = 0 if last else b % 4
        ch, root = CHORDS[ci], ROOTS[ci]
        # 铺底：一小节一个和弦
        for i, m in enumerate(ch):
            put(t0 + 0.02 * i, m, BAR + 0.4, 0.07 * level(t0, "pad"), -0.5 + i * 0.33, "pad")
        # 应答：左右声道一来一回
        for j, (beat, idx, octv) in enumerate(MOTIF):
            if last and j > 0:
                continue
            tt = t0 + beat * BEAT
            put(tt, ch[idx] + octv - 12, 1.6, 0.16 * level(tt, "key"), (-0.35, 0.4, 0.0)[j], "key")
        # 拨弦：八分音符，沿和弦音上下
        pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for k in range(8):
            tt = t0 + k * BEAT / 2
            put(tt, ch[pat[k]] + 12, 0.3, (0.07 if k % 2 == 0 else 0.05) * level(tt, "pulse"), 0.25 if k % 2 else -0.25, "pulse")
        # 低音：一、三拍
        for beat in (0, 2.5):
            tt = t0 + beat * BEAT
            put(tt, root, 0.9, 0.22 * level(tt, "bass"), 0.0, "bass")
        # 极轻的节拍：反拍
        for k in range(4):
            tt = t0 + (k + 0.5) * BEAT
            put(tt, 0, 0.06, 0.05 * level(tt, "hat"), 0.3, "hat")
    # 系统提示音：找不到文件就跳过（换一台没有这些文件的机器也能出片，只少这几声）
    media = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "win", "media")
    cues = {c["id"]: c for c in ctx["cues"]}
    peak = float(np.max(np.abs(out))) or 1.0
    for name, cid, off, gain in SYSTEM_SOUNDS:
        path = os.path.join(media, name)
        if cid not in cues or not os.path.exists(path):
            continue
        with wave.open(path, "rb") as w:
            ch, sw, fr, nf = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
            raw = w.readframes(nf)
        data = np.frombuffer(raw, dtype={1: np.uint8, 2: np.int16, 4: np.int32}[sw]).astype(np.float32)
        if sw == 1:
            data = data - 128
        data = data.reshape(-1, ch).T / float(2 ** (8 * sw - 1))
        if ch == 1:
            data = np.vstack([data, data])
        if fr != sr:
            m = int(data.shape[1] * sr / fr)
            xs = np.linspace(0, data.shape[1] - 1, m)
            data = np.vstack([np.interp(xs, np.arange(data.shape[1]), data[i]) for i in range(2)]).astype(np.float32)
        a = int((cues[cid]["start"] + off) * sr)
        if a >= n:
            continue
        seg = data[:, : n - a]
        out[:, a:a + seg.shape[1]] += seg * (gain * peak / (float(np.max(np.abs(seg))) or 1.0))
    return out
