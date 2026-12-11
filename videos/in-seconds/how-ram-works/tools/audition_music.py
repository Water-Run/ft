# 生成本地审片页的 3 个配乐方向小样（各 60 秒：引子 → 推进 → 最高处 → 收束）。
# 全部由 NumPy 程序合成，固定随机种子，不使用任何外部音频素材（docs/guides/sound.md）。
# 同时运行三频段能量占比与削波自检，并转成 MP3 供审片页播放。
# 用法（仓库根目录）：
#   .venv/Scripts/python videos/in-seconds/how-ram-works/tools/audition_music.py
import json
import math
import os
import subprocess
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
VIDEO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(VIDEO, 'out', 'audition', 'music')
FFMPEG = os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe')
os.makedirs(OUT_DIR, exist_ok=True)

SR = 44100
DUR = 60.0
N = int(SR * DUR)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def next_pow2(x):
    return 1 << (x - 1).bit_length()


def fft_convolve_stereo(sig, ir_l, ir_r):
    """用 2 的幂次 FFT 做立体声卷积混响（快速且确定）。"""
    n_sig = sig.shape[1]
    n_ir = len(ir_l)
    fft_n = next_pow2(n_sig + n_ir - 1)
    out = np.zeros_like(sig)
    for ch, ir in enumerate((ir_l, ir_r)):
        S = np.fft.rfft(sig[ch], fft_n)
        H = np.fft.rfft(ir, fft_n)
        y = np.fft.irfft(S * H, fft_n)[:n_sig]
        out[ch] = y
    return out


def make_reverb_ir(decay_s=1.4, damp_hz=3200.0, seed=42):
    rng = np.random.default_rng(seed)
    n = int(SR * decay_s * 1.6)
    t = np.arange(n) / SR
    env = np.exp(-t / (decay_s * 0.36))
    # 轻微预延迟 18ms，让主音干声清晰
    pre = int(0.018 * SR)
    irs = []
    for _ in range(2):
        noise = rng.standard_normal(n) * env
        noise[:pre] = 0.0
        # 频域高频衰减（模拟温暖厅堂，不刺耳）
        fn = next_pow2(n)
        F = np.fft.rfft(noise, fn)
        freqs = np.fft.rfftfreq(fn, 1.0 / SR)
        lpf = 1.0 / (1.0 + (freqs / damp_hz) ** 2)
        hpf = (freqs / 90.0) ** 2 / (1.0 + (freqs / 90.0) ** 2)
        ir = np.fft.irfft(F * lpf * hpf, fn)[:n]
        ir /= (np.sqrt(np.sum(ir * ir)) + 1e-12)
        irs.append(ir)
    return irs[0], irs[1]


def add_stereo(buf, start_s, wave_l, wave_r=None, gain=1.0, pan=0.0):
    i0 = int(round(start_s * SR))
    if i0 >= buf.shape[1]:
        return
    if wave_r is None:
        ang = (pan + 1.0) * 0.25 * math.pi
        gl, gr = gain * math.cos(ang), gain * math.sin(ang)
        i1 = min(buf.shape[1], i0 + len(wave_l))
        if i1 <= max(0, i0):
            return
        s0 = max(0, -i0)
        d0 = max(0, i0)
        ln = i1 - d0
        buf[0, d0:i1] += wave_l[s0:s0 + ln] * gl
        buf[1, d0:i1] += wave_l[s0:s0 + ln] * gr
    else:
        i1 = min(buf.shape[1], i0 + len(wave_l))
        if i1 <= max(0, i0):
            return
        s0 = max(0, -i0)
        d0 = max(0, i0)
        ln = i1 - d0
        buf[0, d0:i1] += wave_l[s0:s0 + ln] * gain
        buf[1, d0:i1] += wave_r[s0:s0 + ln] * gain


def synth_pad_chord(midis, dur_s, atk=0.55, rel=0.9, brightness=1.0, detune_cents=6.0, warm_brass=False):
    n = int((dur_s + rel) * SR)
    t = np.arange(n) / SR
    env = np.ones(n)
    na = max(1, int(atk * SR))
    nr = max(1, int(rel * SR))
    env[:na] = 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na)
    if nr < n:
        env[-nr:] = 0.5 + 0.5 * np.cos(np.pi * np.arange(nr) / nr)
    # 缓慢呼吸 LFO
    lfo = 0.92 + 0.08 * np.sin(2 * np.pi * 0.22 * t)
    L = np.zeros(n)
    R = np.zeros(n)
    harmonics = [1.0, 0.45, 0.24, 0.14, 0.08, 0.05] if not warm_brass else [1.0, 0.72, 0.44, 0.26, 0.12, 0.05]
    for idx, m in enumerate(midis):
        f0 = midi_hz(m)
        for side, cents in ((-1, -detune_cents), (1, detune_cents)):
            f = f0 * (2.0 ** (cents / 1200.0))
            ph = 0.37 * idx + (0.9 if side > 0 else 0.0)
            sig = np.zeros(n)
            for h_i, amp in enumerate(harmonics, 1):
                fh = f * h_i
                if fh > 4200.0 * brightness:
                    break
                roll = 1.0 / (1.0 + (fh / (1600.0 * brightness)) ** 2)
                sig += (amp * roll) * np.sin(2 * np.pi * fh * t + ph * h_i)
            pan = 0.5 + 0.32 * side * (1 if idx % 2 == 0 else -1)
            L += sig * (1.0 - pan * 0.5)
            R += sig * (0.5 + pan * 0.5)
    norm = max(1.0, len(midis) * 1.4)
    return (L * env * lfo) / norm, (R * env * lfo) / norm


def synth_sub_bass(midi, dur_s, atk=0.04, rel=0.18, punch=0.0):
    n = int((dur_s + rel) * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    env = np.ones(n)
    na = max(1, int(atk * SR))
    nr = max(1, int(rel * SR))
    env[:na] = np.linspace(0, 1, na)
    env[-nr:] *= np.linspace(1, 0, nr)
    if punch > 0:
        env *= (1.0 + punch * np.exp(-t / 0.14))
    w = (
        0.78 * np.sin(2 * np.pi * f * t)
        + 0.32 * np.sin(2 * np.pi * 2 * f * t + 0.2) * np.exp(-t / max(0.35, dur_s))
        + 0.14 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.22)
    )
    return np.tanh(w * 1.15) * env


def synth_fm_pluck(midi, dur_s=0.45, mod_index=1.6, bright=1.0):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    fc = midi_hz(midi)
    fm = fc * 2.0
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / (dur_s * 0.32))
    mod_env = np.exp(-t / 0.065) * mod_index * bright
    sig = np.sin(2 * np.pi * fc * t + mod_env * np.sin(2 * np.pi * fm * t))
    sig += 0.25 * np.sin(2 * np.pi * fc * 3.0 * t) * np.exp(-t / 0.04) * bright
    return sig * env


def synth_felt_piano(midi, dur_s=2.2):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    atk = 1.0 - np.exp(-t / 0.012)
    # 毡槌柔和泛音：中高频衰减快，基频与二倍频温润绵长
    sig = (
        1.00 * np.sin(2 * np.pi * f * t) * np.exp(-t / 1.35)
        + 0.42 * np.sin(2 * np.pi * 2.001 * f * t + 0.3) * np.exp(-t / 0.72)
        + 0.18 * np.sin(2 * np.pi * 3.003 * f * t + 0.7) * np.exp(-t / 0.35)
        + 0.07 * np.sin(2 * np.pi * 4.008 * f * t + 1.1) * np.exp(-t / 0.16)
    )
    # 极轻微毡槌机械触键
    thump = 0.04 * np.sin(2 * np.pi * 140.0 * t) * np.exp(-t / 0.018)
    return (sig + thump) * atk


def synth_marimba(midi, dur_s=0.55):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    f = midi_hz(midi)
    atk = 1.0 - np.exp(-t / 0.003)
    # 真实马林巴木片谐波比例：1 : 3.98 : 9.2
    sig = (
        1.00 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.22)
        + 0.28 * np.sin(2 * np.pi * 3.98 * f * t) * np.exp(-t / 0.055)
        + 0.08 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t / 0.018)
    )
    return sig * atk


def synth_kick(soft=False):
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    f0 = 115.0 if not soft else 95.0
    f1 = 44.0
    freq = f1 + (f0 - f1) * np.exp(-t / 0.022)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.0025)) * np.exp(-t / (0.075 if not soft else 0.095))
    return np.tanh(np.sin(phase) * 1.25) * env


def synth_hat(seed=1, dur_s=0.055, bright=1.0):
    rng = np.random.default_rng(seed)
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    fn = next_pow2(n)
    F = np.fft.rfft(noise, fn)
    freqs = np.fft.rfftfreq(fn, 1.0 / SR)
    # 5kHz–11kHz 细腻高频刷拍，不刺耳
    bp = ((freqs / 5200.0) ** 3 / (1.0 + (freqs / 5200.0) ** 3)) * (1.0 / (1.0 + (freqs / (10500.0 * bright)) ** 2))
    y = np.fft.irfft(F * bp, fn)[:n]
    y /= (np.max(np.abs(y)) + 1e-9)
    return y * np.exp(-t / (dur_s * 0.28))


def synth_rim():
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return (0.65 * np.sin(2 * np.pi * 880 * t) + 0.45 * np.sin(2 * np.pi * 1560 * t)) * np.exp(-t / 0.009)


def master_and_measure(dry, wet, wet_mix, fade_in=1.6, fade_out=3.2):
    mix = dry + wet * wet_mix
    # 轻微全局高通 32Hz 去除直流与超次声
    fn = next_pow2(N)
    freqs = np.fft.rfftfreq(fn, 1.0 / SR)
    hp = (freqs / 32.0) ** 2 / (1.0 + (freqs / 32.0) ** 2)
    for ch in range(2):
        F = np.fft.rfft(mix[ch], fn)
        mix[ch] = np.fft.irfft(F * hp, fn)[:N]
    # 开头淡入、结尾淡出
    ni = int(fade_in * SR)
    no = int(fade_out * SR)
    mix[:, :ni] *= np.linspace(0.0, 1.0, ni)
    mix[:, -no:] *= np.linspace(1.0, 0.0, no) ** 1.4
    # 归一到 RMS -15.5 dBFS 并软限幅保护峰值 <= 0.89（0 削波）
    rms = np.sqrt(np.mean(mix * mix))
    target_rms = 10 ** (-15.5 / 20.0)
    mix *= target_rms / (rms + 1e-12)
    mix = np.tanh(mix / 0.92) * 0.88

    # 数值自检：三频段能量占比（<150Hz / 150-1500Hz / >1500Hz）
    mono = 0.5 * (mix[0] + mix[1])
    M = np.abs(np.fft.rfft(mono, fn)) ** 2
    tot = np.sum(M) + 1e-18
    e_low = np.sum(M[freqs < 150.0]) / tot
    e_mid = np.sum(M[(freqs >= 150.0) & (freqs < 1500.0)]) / tot
    e_hi = np.sum(M[freqs >= 1500.0]) / tot
    peak = float(np.max(np.abs(mix)))
    clips = int(np.sum(np.abs(mix) >= 0.999))
    stats = {
        'low_db': round(10 * math.log10(e_low + 1e-12), 1),
        'mid_db': round(10 * math.log10(e_mid + 1e-12), 1),
        'high_db': round(10 * math.log10(e_hi + 1e-12), 1),
        'peak': round(peak, 3),
        'clips': clips,
    }
    return mix, stats


# ────────────────────────────────────────────────────────────────────
# 方向 A · 「硅晶脉动」Silicon Pulse (128 BPM · D Dorian)
# ────────────────────────────────────────────────────────────────────
def compose_silicon_pulse():
    bpm = 128.0
    beat = 60.0 / bpm          # 0.46875 s
    bar = beat * 4.0           # 1.875 s -> 32 bars = 60.00 s 整！
    dry = np.zeros((2, N))
    send = np.zeros((2, N))

    chords = [
        (38, [50, 53, 57, 60, 64], [62, 69, 64, 65, 69, 72, 69, 64]),   # Dm9
        (34, [46, 50, 53, 57, 62], [58, 65, 62, 65, 69, 70, 69, 65]),   # Bbmaj7
        (31, [43, 46, 50, 53, 57], [55, 62, 58, 62, 65, 69, 65, 62]),   # Gm9
        (33, [45, 50, 52, 55, 60], [57, 64, 62, 64, 67, 69, 64, 61]),   # Asus4 -> A7
    ]
    kick = synth_kick(soft=False)
    hat_a = synth_hat(11, 0.045, 0.95)
    hat_b = synth_hat(12, 0.032, 0.80)

    # 32 小节 = 60s：引子(0-6) 推进(6-16) 最高处(16-26) 收束(26-32)
    for b in range(32):
        t_bar = b * bar
        root, pad_notes, arp = chords[(b // 2) % 4]
        act = 0 if b < 6 else (1 if b < 16 else (2 if b < 26 else 3))

        # 1. 每 2 小节铺底和弦（贯穿全曲）
        if b % 2 == 0:
            br = [0.75, 0.95, 1.15, 0.70][act]
            g_pad = [0.40, 0.44, 0.50, 0.38][act]
            pl, pr = synth_pad_chord(pad_notes, bar * 2.0, atk=0.45, rel=0.75, brightness=br)
            add_stereo(dry, t_bar, pl, pr, gain=g_pad * 0.65)
            add_stereo(send, t_bar, pl, pr, gain=g_pad * 0.55)

        # 2. 低频 Sub-Bass（引子长音托底，推进/高处 8 分双沿脉冲）
        if act in (0, 3):
            if b % 2 == 0:
                sub = synth_sub_bass(root, bar * 1.95, atk=0.12, rel=0.3)
                add_stereo(dry, t_bar, sub, gain=0.33 if act == 0 else 0.27)
        else:
            step = beat / 2.0
            for s in range(8):
                acc = 1.0 if s in (0, 3, 6) else 0.52
                sub = synth_sub_bass(root + (12 if (act == 2 and s == 7) else 0), step * 0.82, atk=0.008, rel=0.06, punch=0.35)
                add_stereo(dry, t_bar + s * step, sub, gain=0.29 * acc)

        # 3. 硅晶 FM 拨弦（双沿 16 分切分 + Ping-Pong 回声）
        if act in (0, 1, 2):
            step16 = beat / 4.0
            pattern = [0, 3, 6, 8, 11, 14] if act >= 1 else [0, 6, 12]
            for idx, p16 in enumerate(pattern):
                note = arp[(idx + b) % len(arp)]
                if act == 2 and idx % 2 == 1:
                    note += 12
                plk = synth_fm_pluck(note, dur_s=0.38, mod_index=1.3 if act < 2 else 1.9, bright=0.85 if act == 0 else 1.1)
                pan = -0.35 if idx % 2 == 0 else 0.35
                g = [0.20, 0.28, 0.33][act]
                add_stereo(dry, t_bar + p16 * step16, plk, gain=g * 0.72, pan=pan)
                add_stereo(send, t_bar + p16 * step16, plk, gain=g * 0.55, pan=pan)
                # 附点八分立体声回声
                add_stereo(send, t_bar + (p16 + 3) * step16, plk, gain=g * 0.24, pan=-pan)

        # 4. 克制时钟节拍（推进加轻拍，高处双沿刷拍）
        if act in (1, 2):
            for k in (0, 2):
                add_stereo(dry, t_bar + k * beat, kick, gain=0.26 if act == 1 else 0.34)
            for s in range(8):
                h = hat_a if s % 2 == 1 else hat_b
                if act == 1 and s % 2 == 0:
                    continue
                add_stereo(dry, t_bar + s * (beat / 2.0), h, gain=0.075 if s % 2 == 1 else 0.045, pan=0.2 if s % 2 else -0.2)

    ir_l, ir_r = make_reverb_ir(decay_s=1.35, damp_hz=3000.0, seed=101)
    wet = fft_convolve_stereo(send, ir_l, ir_r)
    return master_and_measure(dry, wet, wet_mix=0.58)


# ────────────────────────────────────────────────────────────────────
# 方向 B · 「微秒圣殿」Nanosecond Horizon (96 BPM · F Lydian)
# ────────────────────────────────────────────────────────────────────
def compose_nanosecond_horizon():
    bpm = 96.0
    beat = 60.0 / bpm          # 0.625 s
    bar = beat * 4.0           # 2.50 s -> 24 bars = 60.00 s 整！
    dry = np.zeros((2, N))
    send = np.zeros((2, N))

    chords = [
        (29, [41, 48, 53, 57, 60, 64], [60, 62, 64, 69]),   # Fmaj9
        (28, [40, 48, 52, 55, 60, 62], [60, 62, 67, 64]),   # Csus2/E
        (26, [38, 45, 50, 53, 57, 60], [60, 62, 65, 69]),   # Dm11
        (34, [46, 53, 57, 62, 64],     [62, 64, 69, 67]),   # Bbmaj7#11
    ]
    kick = synth_kick(soft=True)

    # 24 小节 = 60s：引子(0-4) 推进(4-12) 最高处(12-20) 收束(20-24)
    for b in range(24):
        t_bar = b * bar
        root, pad_notes, motif = chords[(b // 2) % 4]
        act = 0 if b < 4 else (1 if b < 12 else (2 if b < 20 else 3))

        # 1. 温暖低频大提琴/圆号质感铺底
        if b % 2 == 0:
            br = [0.68, 0.88, 1.12, 0.62][act]
            g_pad = [0.46, 0.52, 0.58, 0.42][act]
            pl, pr = synth_pad_chord(pad_notes, bar * 2.0, atk=0.85, rel=1.15, brightness=br, detune_cents=8.0, warm_brass=(act >= 1))
            add_stereo(dry, t_bar, pl, pr, gain=g_pad * 0.62)
            add_stereo(send, t_bar, pl, pr, gain=g_pad * 0.65)
            sub = synth_sub_bass(root + 12, bar * 1.96, atk=0.35, rel=0.55)
            add_stereo(dry, t_bar, sub, gain=[0.42, 0.48, 0.52, 0.36][act])

        # 2. 毡槌钢琴极简四音上升动机（Lydian 清澈科学发现感）
        for i, m in enumerate(motif):
            if act == 0 and i in (1, 3):
                continue
            if act == 3 and b >= 22 and i > 1:
                continue
            t_note = t_bar + i * beat
            pn = synth_felt_piano(m + (12 if act == 2 and b % 2 == 1 and i >= 2 else 0), dur_s=2.0)
            g = [0.26, 0.30, 0.34, 0.24][act]
            pan = -0.22 + 0.15 * i
            add_stereo(dry, t_note, pn, gain=g * 0.68, pan=pan)
            add_stereo(send, t_note, pn, gain=g * 0.62, pan=pan)

        # 3. 推进与最高处：细腻 16 分高频微脉冲 + 低沉收敛脉冲底鼓
        if act in (1, 2):
            step8 = beat / 2.0
            arp_notes = pad_notes[2:]
            for s in range(8):
                n_m = arp_notes[(s + b) % len(arp_notes)] + 12
                plk = synth_fm_pluck(n_m, dur_s=0.34, mod_index=0.65, bright=0.78 if act == 1 else 0.98)
                g_a = 0.11 if act == 1 else 0.17
                add_stereo(send, t_bar + s * step8, plk, gain=g_a, pan=-0.4 if s % 2 == 0 else 0.4)
            add_stereo(dry, t_bar, kick, gain=0.30 if act == 1 else 0.40)
            if act == 2:
                add_stereo(dry, t_bar + 2.5 * beat, kick, gain=0.28)

    ir_l, ir_r = make_reverb_ir(decay_s=2.1, damp_hz=2600.0, seed=202)
    wet = fft_convolve_stereo(send, ir_l, ir_r)
    return master_and_measure(dry, wet, wet_mix=0.68)


# ────────────────────────────────────────────────────────────────────
# 方向 C · 「双沿总线」Dual-Edge Clockwork (112 BPM · A Aeolian / C Maj)
# ────────────────────────────────────────────────────────────────────
def compose_dual_edge_clockwork():
    bpm = 112.0
    beat = 60.0 / bpm          # 0.535714 s
    bar = beat * 4.0           # 2.142857 s -> 28 bars = 60.00 s 整！
    dry = np.zeros((2, N))
    send = np.zeros((2, N))

    chords = [
        (33, [45, 52, 55, 59, 64], [64, 69, 71, 72], [60, 64, 67, 69]),  # Am9
        (29, [41, 48, 52, 57, 60], [60, 65, 69, 72], [57, 60, 64, 65]),  # Fmaj7
        (36, [48, 52, 55, 59, 62], [64, 67, 71, 74], [60, 62, 64, 67]),  # Cmaj9
        (31, [43, 50, 52, 55, 60], [62, 67, 69, 71], [59, 62, 64, 67]),  # G6sus4
    ]
    kick = synth_kick(soft=True)
    rim = synth_rim()
    shaker = synth_hat(33, 0.038, 0.72)

    # 28 小节 = 60s：引子(0-6) 推进(6-14) 最高处(14-22) 收束(22-28)
    for b in range(28):
        t_bar = b * bar
        root, pad_notes, mal_l, mal_r = chords[b % 4]
        act = 0 if b < 6 else (1 if b < 14 else (2 if b < 22 else 3))

        # 1. 透明温暖电风琴铺底
        br = [0.78, 0.90, 1.04, 0.72][act]
        g_pad = [0.36, 0.40, 0.44, 0.34][act]
        pl, pr = synth_pad_chord(pad_notes, bar, atk=0.35, rel=0.55, brightness=br, detune_cents=5.0)
        add_stereo(dry, t_bar, pl, pr, gain=g_pad * 0.65)
        add_stereo(send, t_bar, pl, pr, gain=g_pad * 0.45)

        # 2. 弹性贝斯（引子与收束长音，推进与高处切分弹跳）
        if act in (0, 3):
            sub = synth_sub_bass(root + 12, bar * 0.96, atk=0.08, rel=0.22)
            add_stereo(dry, t_bar, sub, gain=0.42 if act == 0 else 0.34)
        else:
            for pos, offs, g_b in ((0.0, 12, 1.0), (1.5, 12, 0.75), (2.5, 19, 0.70), (3.5, 12, 0.65)):
                sub = synth_sub_bass(root + offs, beat * 0.65, atk=0.008, rel=0.07, punch=0.45)
                add_stereo(dry, t_bar + pos * beat, sub, gain=0.42 * g_b)

        # 3. 左右交错马林巴对位（呼应行/列坐标交织与 64 位并行通道）
        step8 = beat / 2.0
        for s in range(8):
            if act == 0 and s not in (0, 3, 6):
                continue
            if act == 3 and b >= 25 and s not in (0, 4):
                continue
            if s % 2 == 0:
                m = mal_l[(s // 2 + b) % len(mal_l)]
                w = synth_marimba(m, 0.50)
                pan = -0.42
            else:
                m = mal_r[(s // 2 + b) % len(mal_r)]
                w = synth_marimba(m, 0.46)
                pan = 0.42
            g_m = [0.28, 0.35, 0.40, 0.25][act]
            add_stereo(dry, t_bar + s * step8, w, gain=g_m * 0.78, pan=pan)
            add_stereo(send, t_bar + s * step8, w, gain=g_m * 0.42, pan=pan)

        # 高处叠加晶莹高八度轻拨弦
        if act == 2:
            for s in (0, 2, 5, 7):
                p = synth_fm_pluck(mal_l[s % len(mal_l)] + 12, 0.32, mod_index=0.9, bright=0.95)
                add_stereo(send, t_bar + s * step8, p, gain=0.16, pan=0.3 if s % 2 else -0.3)

        # 4. 轻盈精密打击（推进加底鼓与沙锤，高处加清脆木质边击）
        if act in (1, 2):
            for k in (0, 2):
                add_stereo(dry, t_bar + k * beat, kick, gain=0.34 if act == 1 else 0.40)
            if act == 2:
                add_stereo(dry, t_bar + 1.0 * beat, rim, gain=0.16, pan=-0.18)
                add_stereo(dry, t_bar + 3.0 * beat, rim, gain=0.16, pan=0.18)
            for s in range(8):
                add_stereo(dry, t_bar + s * step8, shaker, gain=0.055 if s % 2 else 0.032, pan=0.25 if s % 2 else -0.25)

    ir_l, ir_r = make_reverb_ir(decay_s=1.25, damp_hz=3400.0, seed=303)
    wet = fft_convolve_stereo(send, ir_l, ir_r)
    return master_and_measure(dry, wet, wet_mix=0.52)


def write_wav_and_mp3(key, stereo):
    wav_path = os.path.join(OUT_DIR, f'{key}.wav')
    mp3_path = os.path.join(OUT_DIR, f'{key}.mp3')
    pcm = np.clip(stereo.T * 32767.0, -32768, 32767).astype('<i2')
    import wave
    with wave.open(wav_path, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    subprocess.run(
        [FFMPEG, '-y', '-loglevel', 'error', '-i', wav_path, '-b:a', '192k', mp3_path],
        check=True,
    )
    os.remove(wav_path)
    return f'music/{key}.mp3'


def main():
    specs = [
        {
            'key': 'm1_silicon_pulse',
            'title': '方向 A · 硅晶脉动（Silicon Pulse）',
            'bpm': 128,
            'mode': 'D Dorian · 克制工业极简电子',
            'arc': '0–11s 晶体铺底引子 → 11–30s 8分低音与双沿拨弦推进 → 30–49s 高八度双沿切分与微时钟脉冲 → 49–60s 退回纯净硅晶余韵',
            'fit': '128 BPM 恰合 128 秒片长与 2 的幂次；冷静、高速、零多余情绪，适合「PCB 工程蓝图」或「示波器暗色芯片」视觉。',
            'fn': compose_silicon_pulse,
        },
        {
            'key': 'm2_nanosecond_horizon',
            'title': '方向 B · 微秒圣殿（Nanosecond Horizon）',
            'bpm': 96,
            'mode': 'F Lydian · 克制史诗感管弦电子',
            'arc': '0–10s 大提琴与毡槌钢琴引子 → 10–30s 柔和圆号铺底与高频微脉冲 → 30–50s 宽广弦乐线条推至微距高潮 → 50–60s 落回 Fmaj9 留白',
            'fit': '把几十亿微型电容齐步工作的秩序做成克制的纪录片质感（史诗感收着用、不炸鼓），旁白压在上面最显厚度与高级感。',
            'fn': compose_nanosecond_horizon,
        },
        {
            'key': 'm3_dual_edge_clockwork',
            'title': '方向 C · 双沿总线（Dual-Edge Clockwork）',
            'bpm': 112,
            'mode': 'A Aeolian / C Maj · 轻快精密器乐电子',
            'arc': '0–13s 温暖风琴与稀疏马林巴 → 13–30s 切分贝斯与左右交错木琴对位 → 30–47s 叠加高八度晶莹琶音与轻边击 → 47–60s 干净收束',
            'fit': '左右交替对位呼应「行列寻址与 64 位并行」，明朗轻快、零压迫感，最契合「面向更广大群体、低认知负担」的大众科普调性。',
            'fn': compose_dual_edge_clockwork,
        },
    ]

    results = []
    for sp in specs:
        print(f"合成 {sp['title']} ({sp['bpm']} BPM) ...")
        stereo, stats = sp['fn']()
        rel_mp3 = write_wav_and_mp3(sp['key'], stereo)
        rec = {k: v for k, v in sp.items() if k != 'fn'}
        rec['file'] = rel_mp3
        rec['duration'] = DUR
        rec['stats'] = stats
        results.append(rec)
        print(f"  -> {rel_mp3} | 低/中/高: {stats['low_db']} / {stats['mid_db']} / {stats['high_db']} dB | peak={stats['peak']} clips={stats['clips']}")

    meta_path = os.path.join(OUT_DIR, 'music.json')
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f'完成：{meta_path}')


if __name__ == '__main__':
    main()
