# 《MiniScript：最简单的编程语言：语法设计和实现》正式配乐：程序合成，八位机方向
#   （策划者 2026-12-06 在审片页上选定，与 tools/audition_music.py 的 dir_chip() 同一套）。
#
# 速度与和声：112 拍/分；D 大调；I–IV–vi–V（D – G – Bm – A）；每个和弦 8 拍（4.29 s）。
#   和弦顺序、音色与动机全部取自 dir_chip()；与工具包内置的 chip 预设（96 拍/分、Dmaj9–Bm9–Gmaj9–A6sus）无关。
#
# 动机：
#   ① 方波主奏短句——每小节八个音，落在八分音符的第 0/3/4/6/8/11/12/14 槽位，音高跟着和弦走（RIFF）。
#   ②「空格动机」——D5、A4、F#4 三个音，第一个与第二个之间空出八分音符。全片的题眼是「一个空格改变程序的意思」，
#      这个动机在开场（o5 两行代码只差一个空格、o8 提问）、第 02 章的兑现处（c5）、第 03 章的分辨处（e15）、
#      结尾（i7、i9）出现；收束的和弦也是 D。
#
# 配器（只用限带方波与三角波，与 dir_chip 同一套）：
#   pad   铺底：三角波的低音长音（带低频分量）＋限带方波的和弦，慢起慢落，贯穿全片
#   bass  三角波低音：每拍一下，强拍重、二四拍弱；每小节最后一下走五度
#   lead  限带方波的主奏短句
#   arp   十六分音符的琶音通道 ＋ 噪声点（最高处）
#   fx    收束：逐个叠上去的 D 和弦
#
# 各场的进出（段落起止从 ctx["scenes"] 取，不写死秒数；句号用 cue 的 id 定位；按第 7 稿的七场）：
#   open     引子，轻：低音减半、主奏只留两个音、铺底很淡；空格动机在 o5「只差一个空格」先紧挨着出现一次，再空开一次，o8 提问时再现
#   paren    主奏短句加满，进入设计章
#   space    维持；十六分通道第一次出现（题眼的兑现，c5 起），章末收掉；空格动机在 c5
#   parse    实现章，61.7 秒：e1–e4 减配器（铺底、低音与稀疏的主奏）；e5–e11 信息最密，只留铺底与低音，
#            主奏只在三个关键句（e7、e11、e12）上出现；e12 起主奏回来、十六分通道再现，空格动机在 e15「那个空格」
#   vm       只留铺底与低音，主奏在 g1 与 g5「42」
#   end      收束：回到主奏与低音，空格动机在 i7「一个空格标记」与结论处 i9 再现
#   credits  片尾：只剩铺底的一点余音，D 和弦在这里逐个叠上去
#
# 制作者听不到声音：出片前只看 kit/tools/audio.js 的数值自检，听感由人确认。
import numpy as np

BPM = 112.0
BEAT = 60.0 / BPM
EIGHTH = BEAT / 2.0
SIXTEENTH = BEAT / 4.0
CHORD_LEN = 8 * BEAT
FADE = (1.2, 3.0)                      # 开头淡入 1.2 秒；结尾 3 秒淡出（片尾本来就很轻）
HP = 32.0                             # 高通：去掉 32 Hz 以下的轰鸣
CUTOFF = 7000.0                       # 低通：限带方波的高次谐波到 7 kHz 为止
WET = 0.10                            # 混响量（与 dir_chip 的 master 同一组）
DECAY = 0.7                           # 混响衰减（秒）
REVLEN = 2.6                          # 混响脉冲长度（秒）
SEED = 22                             # 混响脉冲的随机种子（固定，结果确定）

CHORD = [[62, 66, 69, 74], [55, 59, 62, 67], [59, 62, 66, 71], [57, 61, 64, 69]]   # D G Bm A
RIFF = [[81, 78, 76, 74], [81, 78, 74, 71], [83, 78, 76, 74], [81, 76, 73, 69]]   # 主奏短句的四个音，由高到低
ROOT = [38, 43, 35, 45]               # 低音根音 D2 G2 B1 A2
SLOTS = [0, 3, 4, 6, 8, 11, 12, 14]   # 主奏短句落在哪些八分音符上
ORDER = [0, 1, 2, 0, 3, 2, 1, 0]      # 取 RIFF 的第几个音
ARP = [0, 1, 2, 3, 2, 1]              # 十六分琶音在和弦音上的走法
MOTIF = [74, 69, 66]                  # 空格动机：D5 A4 F#4
LEAD_GAIN = 0.50                      # 主奏与手势的电平（dir_chip 里的同一组数）
PAD_LOW = 0.12                        # 铺底里三角波低音长音的电平（低频分量，但别压过低音与主奏）
PAD_MID = 0.16                        # 铺底里方波和弦每个音的电平
PAD_LEN = CHORD_LEN + 1.2             # 铺底每个和弦的长度：多留一段慢落，与下一个和弦交叠
PAD_PAN = [0.15, 0.38, 0.62, 0.85]    # 铺底和弦四个音的声像

# 每场的编排：低音、主奏、主奏槽位（None＝八个音全用）、铺底、手势、是否把和弦钉在 D 上
PLAN = {
    "open":    dict(bass=0.55, lead=0.90, slots=(0, 4), pad=0.55, gest=0.90),
    "paren":   dict(bass=0.90, lead=1.00, slots=None,    pad=0.45, gest=0.80),
    "space":   dict(bass=0.95, lead=1.00, slots=None,    pad=0.45, gest=1.00),
    "parse":   dict(bass=0.70, lead=0.85, slots=(0, 3), pad=0.80, gest=0.85),
    "vm":      dict(bass=0.70, lead=0.00, slots=None,    pad=0.85, gest=1.00),
    "end":     dict(bass=0.85, lead=1.00, slots=None,    pad=0.60, gest=1.00),
    "credits": dict(bass=0.00, lead=0.00, slots=None,    pad=0.08, gest=0.00, hold=0),
}
DEFAULT = dict(bass=0.60, lead=0.90, slots=None, pad=0.55, gest=0.80)

# 场内换编排：场景 → [(起始句号, 覆盖项)]；从该句之后的第一小节起生效（后写的覆盖先写的）
SPANS = {
    "parse": [("e5", dict(lead=0.00, pad=0.85)), ("e12", dict(lead=0.85, slots=(0, 3), pad=0.70))],
}

# 十六分琶音通道与噪声点：场景 → (起始句号, 电平, 收尾渐弱秒数)
ARP_SPAN = {
    "space":   ("c5", 0.55, 2.0),     # 第 02 章的兑现处（c5「这个空格让括号不再属于 print」），到章末
    "parse":   ("e12", 0.45, 2.0),    # 第 03 章的收束处（e12「解析程序只好加一个开关」），到章末
}

# 手势：场景 → [(句号, 种类, 偏移秒)]；种类 phrase＝主奏短句的前半句，gap＝空格动机，tight＝空格动机但中间不空开
# 偏移对准词：o5 的「只差一个空格」、o8 的「一个空格」、c5 的「这个空格」、e15 的「那个空格」、g5 的「42」、i7 的「一个空格标记」
GESTURES = {
    "open":   [("o5", "tight", 2.0 - 4 * EIGHTH), ("o5", "gap", 2.0), ("o8", "gap", 0.2)],
    "space":  [("c5", "gap", 0.17)],
    "parse":  [("e7", "phrase", 0.0), ("e11", "phrase", 0.0), ("e12", "phrase", 0.0), ("e15", "gap", 1.09)],
    "vm":     [("g1", "phrase", 0.0), ("g5", "phrase", 1.41)],
    "end":    [("i7", "gap", 1.12), ("i9", "gap", 0.16)],
}

hz = lambda m: 440.0 * 2 ** ((m - 69) / 12.0)


class Chip:
    """八位机的音色与效果。混响与滤波都逐个音符做：同样的音只算一次，放进缓存；不对整条分轨做大窗口变换。"""

    def __init__(self, sr):
        self.sr = sr
        self.note = {}      # 音色缓存
        self.irf = {}       # 混响脉冲的频域缓存（按 FFT 长度）

    # ── 滤波：与 dir_chip 的 master 同一组参数（32 Hz 高通、7 kHz 低通），逐个音符做 ──
    def shape(self, x):
        n = len(x)
        nf = 1 << int(np.ceil(np.log2(max(n, 64))))
        f = np.fft.rfftfreq(nf, 1.0 / self.sr)
        g = 1.0 / np.sqrt(1.0 + (f / CUTOFF) ** 4) * (f / HP) ** 2 / np.sqrt(1.0 + (f / HP) ** 4)
        return np.fft.irfft(np.fft.rfft(x, nf) * g, nf)[:n]

    # ── 混响：指数衰减的噪声脉冲（与 dir_chip 同一组参数），逐个音符做 ──
    def wet(self, x):
        n = len(x)
        irl = int(REVLEN * self.sr)
        nf = 1 << int(np.ceil(np.log2(n + irl)))
        if nf not in self.irf:
            t = np.arange(irl) / self.sr
            ir = np.random.default_rng(SEED).standard_normal(irl) * np.exp(-t / DECAY)
            ir[: int(0.015 * self.sr)] = 0
            self.irf[nf] = np.fft.rfft(ir, nf)
        y = np.fft.irfft(np.fft.rfft(x, nf) * self.irf[nf], nf)[:n]
        return y * (np.abs(x).max() / max(1e-9, np.abs(y).max()))

    def render(self, x):
        s = self.shape(x)
        return (1.0 - WET) * s + WET * self.wet(s)

    def _env(self, n, attack, tau, sustain):
        t = np.arange(n) / self.sr
        return np.minimum(1.0, t / attack) * (sustain + (1.0 - sustain) * np.exp(-np.maximum(t - attack, 0.0) / tau))

    def square(self, midi, dur):
        """限带方波：奇次谐波取到 6 kHz 以下，带一点延音（主奏）"""
        key = ("sq", midi, round(dur, 4))
        if key in self.note:
            return self.note[key]
        n = int(dur * self.sr); t = np.arange(n) / self.sr; f = hz(midi)
        s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 12, 2) if f * k < 6000)
        y = self.render(s * self._env(n, 0.004, dur * 0.7, 0.3) * 0.55)
        self.note[key] = y
        return y

    def triangle(self, midi, dur):
        """三角波：奇次谐波按平方衰减（低音）"""
        key = ("tr", midi, round(dur, 4))
        if key in self.note:
            return self.note[key]
        n = int(dur * self.sr); t = np.arange(n) / self.sr; f = hz(midi)
        s = sum((-1) ** i * np.sin(2 * np.pi * f * (2 * i + 1) * t) / (2 * i + 1) ** 2 for i in range(3))
        y = self.render(s * self._env(n, 0.004, dur * 0.55, 0.35) * 1.3)
        self.note[key] = y
        return y

    def pad(self, midi, dur, voice="tri"):
        """铺底：慢起慢落的长音。tri 是低音长音（带低频分量），sq 是限带方波的和弦音。"""
        key = ("pd", voice, midi, round(dur, 4))
        if key in self.note:
            return self.note[key]
        n = int(dur * self.sr); t = np.arange(n) / self.sr; f = hz(midi)
        if voice == "tri":
            s = 0.0
            for d in (-0.0022, 0.0022):
                s = s + 0.5 * sum((-1) ** i * np.sin(2 * np.pi * f * (1 + d) * (2 * i + 1) * t) / (2 * i + 1) ** 2 for i in range(3))
            amp = 1.3
        else:
            s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 12, 2) if f * k < 6000)
            amp = 0.55
        env = np.sin(np.clip(t / 0.55, 0, 1) * np.pi / 2) ** 2 * np.sin(np.clip((dur - t) / 1.2, 0, 1) * np.pi / 2) ** 2
        y = self.render(s * env * amp)
        self.note[key] = y
        return y

    def noise(self, dur, tau, seed):
        """噪声点：一阶差分去掉低频，只剩沙沙的高频"""
        key = ("ns", round(dur, 4), round(tau, 5), seed)
        if key in self.note:
            return self.note[key]
        n = int(dur * self.sr)
        x = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / self.sr / tau)
        y = self.render(np.diff(x, prepend=0.0) * 0.5)
        self.note[key] = y
        return y


def compose(ctx):
    sr = int(ctx["sr"]); N = int(ctx["n"])
    scenes = list(ctx.get("scenes") or [])
    cues = list(ctx.get("cues") or [])
    cue_at = {c["id"]: c for c in cues}
    chip = Chip(sr)
    buf = np.zeros((2, N), dtype=np.float32)

    def put(sig, t, gain=1.0, pan=0.5):
        i = int(round(t * sr))
        if i < 0:                                        # 起点在 0 之前的，掐掉开头那一截
            sig = sig[-i:]; i = 0
        j = min(N, i + len(sig))
        if j <= i:
            return
        seg = sig[: j - i] * gain
        pan = min(max(pan, 0.0), 1.0)
        buf[0, i:j] += seg * np.sqrt(1.0 - pan)
        buf[1, i:j] += seg * np.sqrt(pan)

    def plan_for(sid, t):
        pl = dict(PLAN.get(sid, DEFAULT))
        for cue_id, over in SPANS.get(sid, ()):       # 场内换编排：从该句之后的第一小节起生效
            c = cue_at.get(cue_id)
            if c and t >= float(c["start"]) - 1e-6:
                pl.update(over)
        return pl

    # ── 逐场铺层：铺底、低音、主奏短句 ──
    for s in scenes:
        sid = str(s.get("id", ""))
        t0 = float(s["start"]); t1 = float(s["end"])
        if t1 <= t0:
            continue
        nch = int(np.ceil((t1 - t0) / CHORD_LEN))
        for k in range(nch):
            c0 = t0 + k * CHORD_LEN
            pl = plan_for(sid, c0)
            c = 0 if pl.get("hold") is not None else k % 4
            if pl["pad"] > 0 and (t1 - c0) >= 1.0:        # 铺底：贯穿全片；末章前一点不再起新的和弦
                put(chip.pad(ROOT[c], PAD_LEN, "tri"), c0, pl["pad"] * PAD_LOW, 0.5)
                for i, m in enumerate(CHORD[c]):
                    put(chip.pad(m, PAD_LEN, "sq"), c0, pl["pad"] * PAD_MID, PAD_PAN[i])
            if pl["bass"] > 0:
                for sl in range(16):                     # 三角波低音：每拍一下，二四拍的后半拍走五度
                    tb = c0 + sl * EIGHTH
                    if tb >= t1:
                        break
                    if sl % 2 == 0:
                        lv = (0.42 if sl % 4 == 0 else 0.30) * pl["bass"]
                        put(chip.triangle(ROOT[c], BEAT * 0.9), tb, lv)
                    elif sl in (3, 7, 11, 15):
                        put(chip.triangle(ROOT[c] + 7, EIGHTH * 0.8), tb, 0.26 * pl["bass"])
            if pl["lead"] > 0:
                for i, sl in enumerate(SLOTS):          # 方波主奏短句（slots 为 None 时八个音全用）
                    if pl["slots"] is not None and i not in pl["slots"]:
                        continue
                    ts = c0 + sl * EIGHTH
                    if ts >= t1:
                        break
                    dur = 0.5 if i == len(SLOTS) - 1 else 0.22
                    put(chip.square(RIFF[c][ORDER[i]], dur), ts, pl["lead"] * LEAD_GAIN, 0.5)

    # ── 十六分琶音通道与噪声点：只在指定的两处出现 ──
    for s in scenes:
        spec = ARP_SPAN.get(str(s.get("id", "")))
        if not spec:
            continue
        cue_id, lvl, taper = spec
        c = cue_at.get(cue_id)
        a = float(c["start"]) if c else float(s["start"])
        b = float(s["end"])
        if b <= a:
            continue
        k0 = max(0, int(np.floor((a - s["start"]) / CHORD_LEN)))
        k1 = int(np.ceil((b - s["start"]) / CHORD_LEN))
        for k in range(k0, k1 + 1):
            c = k % 4
            c0 = float(s["start"]) + k * CHORD_LEN
            notes = CHORD[c] + [CHORD[c][0] + 12]
            for sl in range(32):
                ts = c0 + sl * SIXTEENTH
                if ts < a or ts >= b:
                    continue
                g = lvl * (1.0 if ts < b - taper else max(0.0, (b - ts) / taper))
                put(chip.square(notes[ARP[sl % 6]] + 12, SIXTEENTH * 0.9), ts, g * 0.11, 0.34 if sl % 2 else 0.66)
            for sl in range(16):
                ts = c0 + sl * EIGHTH
                if ts < a or ts >= b:
                    continue
                g = lvl * (1.0 if ts < b - taper else max(0.0, (b - ts) / taper))
                if sl % 2:
                    put(chip.noise(0.04, 0.006, 200 + sl), ts, g * (0.10 if sl % 4 == 1 else 0.16), 0.58)

    # ── 手势与动机 ──
    for s in scenes:
        sid = str(s.get("id", ""))
        pl = PLAN.get(sid, DEFAULT)
        for cue_id, kind, off in GESTURES.get(sid, ()):
            c = cue_at.get(cue_id)
            if not c:
                continue
            t = float(c["start"]) + off
            ci = int((t - float(s["start"])) // CHORD_LEN) % 4
            g = pl["gest"] * LEAD_GAIN
            if kind == "phrase":
                for i, slot in enumerate((0, 3, 4, 6)):
                    put(chip.square(RIFF[ci][ORDER[i]], 0.5 if i == 3 else 0.22), t + slot * EIGHTH, g, 0.5)
            else:
                offs = (0, 1, 2) if kind == "tight" else (0, 2, 4)
                for i, slot in enumerate(offs):
                    put(chip.square(MOTIF[i], 0.45 if i == 2 else 0.22), t + slot * EIGHTH, g, 0.5)

    # ── 收束：最后一句说完之后，D 和弦逐个叠上去 ──
    body = [s for s in scenes if str(s.get("id", "")) != "credits"]
    if body:
        last = body[-1]
        tail = [c for c in cues if float(c["start"]) >= float(last["start"]) and float(c["start"]) < float(last["end"])]
        t_close = float(tail[-1]["end"]) + 0.15 if tail else float(last["end"]) - 3.0
        for i, m in enumerate(CHORD[0] + [CHORD[0][0] + 12]):
            put(chip.square(m, 2.6), t_close + i * 0.09, 0.20, 0.3 + 0.13 * i)
        put(chip.triangle(ROOT[0], 2.2), t_close, 0.32)
        put(chip.noise(0.12, 0.02, 300), t_close, 0.16, 0.5)

    # ── 轻微软限幅（与 dir_chip 的 master 同一做法），再交给 mix.py 归一 ──
    peak = float(np.abs(buf).max())
    if peak > 0:
        buf /= (0.8 * peak)
        np.tanh(buf, out=buf)
        buf *= (0.8 * peak)
    return buf
