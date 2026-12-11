# 本集专属配乐：「硅晶脉动」（Silicon Pulse · 128 BPM · D Dorian）
# 为《128 秒了解内存是怎么工作的，以及它为什么这么快》定制，由 kit/tools/mix.py 调用。
# 128 BPM 恰合 128 秒片长与 2 的幂次；无外部音频素材，纯 NumPy 确定性合成（docs/guides/sound.md）。
# 段落随 6 场真实时间线起伏：
#   - open (0–20.25s): 晶体铺底引子，片名卡 oT 入场时引入硅晶拨弦与轻底鼓
#   - store (20.25–44s): 八分低音脉冲与双沿切分；s5「一旦断电」瞬间抽空鼓组与低音，听感同步失电
#   - read (44–76.25s): 重启通电，随开行→放大回写→行缓存逐层加密高频微刷拍
#   - fast (76.25–110.25s): f3（整行预开与并行/DDR）起推至全曲最高处，叠高八度双沿拨弦与八分刷拍
#   - end (110.25–120.75s): 撤去鼓组，留温暖长低音、厚和弦与稀疏拨弦收束
#   - outro (120.75–128s): 纯净 Dm9 硅晶余韵与四音上行钟音，让位最后 5 秒倒计时滴答
import math
import numpy as np

BPM = 128.0
BEAT = 60.0 / BPM            # 0.46875 s
BAR = 4.0 * BEAT             # 1.875 s
FADE = (0.25, 2.80)          # 快速清晰起音，片尾 2.8s 顺滑淡出


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def next_pow2(x):
    return 1 << (x - 1).bit_length()


def fft_convolve_stereo(sig, ir_l, ir_r):
    n_sig = sig.shape[1]
    n_ir = len(ir_l)
    fft_n = next_pow2(n_sig + n_ir - 1)
    out = np.zeros_like(sig)
    for ch, ir in enumerate((ir_l, ir_r)):
        S = np.fft.rfft(sig[ch], fft_n)
        H = np.fft.rfft(ir, fft_n)
        out[ch] = np.fft.irfft(S * H, fft_n)[:n_sig]
    return out


def make_reverb_ir(sr, decay_s=1.35, damp_hz=3000.0, seed=128):
    rng = np.random.default_rng(seed)
    n = int(sr * decay_s * 1.6)
    t = np.arange(n) / sr
    env = np.exp(-t / (decay_s * 0.36))
    pre = int(0.018 * sr)
    irs = []
    fn = next_pow2(n)
    freqs = np.fft.rfftfreq(fn, 1.0 / sr)
    lpf = 1.0 / (1.0 + (freqs / damp_hz) ** 2)
    hpf = (freqs / 95.0) ** 2 / (1.0 + (freqs / 95.0) ** 2)
    filt = lpf * hpf
    for _ in range(2):
        noise = rng.standard_normal(n) * env
        noise[:pre] = 0.0
        ir = np.fft.irfft(np.fft.rfft(noise, fn) * filt, fn)[:n]
        ir /= (np.sqrt(np.sum(ir * ir)) + 1e-12)
        irs.append(ir)
    return irs[0], irs[1]


def compose(ctx):
    SR, N, total = int(ctx["sr"]), int(ctx["n"]), float(ctx["total"])
    scenes = {s["id"]: s for s in ctx.get("scenes", [])}
    cues = {c["id"]: c for c in ctx.get("cues", [])}

    t_oT = cues["oT"]["start"] if "oT" in cues else 7.6
    t_store = scenes["store"]["start"] if "store" in scenes else 20.25
    t_s5 = cues["s5"]["start"] if "s5" in cues else 38.0
    t_read = scenes["read"]["start"] if "read" in scenes else 44.0
    t_r4 = cues["r4"]["start"] if "r4" in cues else 59.5
    t_fast = scenes["fast"]["start"] if "fast" in scenes else 76.25
    t_f3 = cues["f3"]["start"] if "f3" in cues else 85.5
    t_f6 = cues["f6"]["start"] if "f6" in cues else 100.0
    t_end = scenes["end"]["start"] if "end" in scenes else 110.25
    t_outro = scenes["outro"]["start"] if "outro" in scenes else 120.75

    stems = {k: np.zeros((2, N)) for k in ("pad", "bass", "pluck", "kick", "hat", "fx")}
    send = np.zeros((2, N))

    def add_st(buf, start_s, wave_l, wave_r=None, gain=1.0, pan=0.0):
        i0 = int(round(start_s * SR))
        if i0 >= N:
            return
        i1 = min(N, i0 + len(wave_l))
        if i1 <= max(0, i0):
            return
        s0 = max(0, -i0)
        d0 = max(0, i0)
        ln = i1 - d0
        if wave_r is None:
            ang = (pan + 1.0) * 0.25 * math.pi
            buf[0, d0:i1] += wave_l[s0:s0 + ln] * (gain * math.cos(ang))
            buf[1, d0:i1] += wave_l[s0:s0 + ln] * (gain * math.sin(ang))
        else:
            buf[0, d0:i1] += wave_l[s0:s0 + ln] * gain
            buf[1, d0:i1] += wave_r[s0:s0 + ln] * gain

    # ── 音色合成器（带缓存，避免重复计算）──
    pad_cache = {}
    def get_pad(midis, dur_s, atk=0.45, rel=0.75, brightness=1.0):
        key = (tuple(midis), round(dur_s, 3), round(atk, 2), round(rel, 2), round(brightness, 2))
        if key in pad_cache:
            return pad_cache[key]
        n = int((dur_s + rel) * SR)
        t = np.arange(n) / SR
        env = np.ones(n)
        na = max(1, int(atk * SR))
        nr = max(1, int(rel * SR))
        env[:na] = 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na)
        if nr < n:
            env[-nr:] = 0.5 + 0.5 * np.cos(np.pi * np.arange(nr) / nr)
        lfo = 0.92 + 0.08 * np.sin(2.0 * np.pi * 0.22 * t)
        L = np.zeros(n)
        R = np.zeros(n)
        harmonics = (1.0, 0.44, 0.23, 0.13, 0.07, 0.04)
        for idx, m in enumerate(midis):
            f0 = midi_hz(m)
            for side, cents in ((-1, -5.8), (1, 5.8)):
                f = f0 * (2.0 ** (cents / 1200.0))
                ph = 0.37 * idx + (0.9 if side > 0 else 0.0)
                sig = np.zeros(n)
                for h_i, amp in enumerate(harmonics, 1):
                    fh = f * h_i
                    if fh > 4200.0 * brightness:
                        break
                    roll = 1.0 / (1.0 + (fh / (1650.0 * brightness)) ** 2)
                    sig += (amp * roll) * np.sin(2.0 * np.pi * fh * t + ph * h_i)
                pan = 0.5 + 0.32 * side * (1 if idx % 2 == 0 else -1)
                L += sig * (1.0 - pan * 0.5)
                R += sig * (0.5 + pan * 0.5)
        norm = max(1.0, len(midis) * 1.4)
        out = ((L * env * lfo) / norm, (R * env * lfo) / norm)
        pad_cache[key] = out
        return out

    bass_cache = {}
    def get_sub(midi, dur_s, atk=0.04, rel=0.16, punch=0.0):
        key = (midi, round(dur_s, 3), round(atk, 3), round(rel, 3), round(punch, 2))
        if key in bass_cache:
            return bass_cache[key]
        n = int((dur_s + rel) * SR)
        t = np.arange(n) / SR
        f = midi_hz(midi)
        env = np.ones(n)
        na = max(1, int(atk * SR))
        nr = max(1, int(rel * SR))
        env[:na] = np.linspace(0.0, 1.0, na)
        if nr < n:
            env[-nr:] *= np.linspace(1.0, 0.0, nr)
        if punch > 0.0:
            env *= (1.0 + punch * np.exp(-t / 0.14))
        w = (
            0.78 * np.sin(2.0 * np.pi * f * t)
            + 0.32 * np.sin(2.0 * np.pi * 2.0 * f * t + 0.2) * np.exp(-t / max(0.35, dur_s))
            + 0.14 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t / 0.22)
        )
        out = np.tanh(w * 1.15) * env
        bass_cache[key] = out
        return out

    pluck_cache = {}
    def get_pluck(midi, dur_s=0.38, mod_index=1.4, bright=1.0):
        key = (midi, round(dur_s, 2), round(mod_index, 2), round(bright, 2))
        if key in pluck_cache:
            return pluck_cache[key]
        n = int(dur_s * SR)
        t = np.arange(n) / SR
        fc = midi_hz(midi)
        fm = fc * 2.0
        env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / (dur_s * 0.32))
        mod_env = np.exp(-t / 0.065) * mod_index * bright
        sig = np.sin(2.0 * np.pi * fc * t + mod_env * np.sin(2.0 * np.pi * fm * t))
        sig += 0.24 * np.sin(2.0 * np.pi * fc * 3.0 * t) * np.exp(-t / 0.04) * bright
        out = sig * env
        pluck_cache[key] = out
        return out

    def make_kick(soft=False):
        n = int(0.24 * SR)
        t = np.arange(n) / SR
        f0 = 112.0 if not soft else 94.0
        f1 = 44.0
        freq = f1 + (f0 - f1) * np.exp(-t / 0.022)
        phase = 2.0 * np.pi * np.cumsum(freq) / SR
        env = (1.0 - np.exp(-t / 0.0025)) * np.exp(-t / (0.075 if not soft else 0.095))
        return np.tanh(np.sin(phase) * 1.25) * env

    def make_hat(seed=11, dur_s=0.045, bright=0.95):
        rng = np.random.default_rng(seed)
        n = int(dur_s * SR)
        t = np.arange(n) / SR
        noise = rng.standard_normal(n)
        fn = next_pow2(n)
        freqs = np.fft.rfftfreq(fn, 1.0 / SR)
        bp = ((freqs / 5200.0) ** 3 / (1.0 + (freqs / 5200.0) ** 3)) * (1.0 / (1.0 + (freqs / (10500.0 * bright)) ** 2))
        y = np.fft.irfft(np.fft.rfft(noise, fn) * bp, fn)[:n]
        y /= (np.max(np.abs(y)) + 1e-9)
        return y * np.exp(-t / (dur_s * 0.28))

    def make_boom():
        n = int(1.1 * SR)
        t = np.arange(n) / SR
        freq = 36.0 + 38.0 * np.exp(-t / 0.08)
        y = np.sin(2.0 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.30)
        return y * np.minimum(1.0, t / 0.004)

    kick_std = make_kick(False)
    kick_soft = make_kick(True)
    hat_a = make_hat(11, 0.045, 0.95)
    hat_b = make_hat(12, 0.032, 0.80)
    boom = make_boom()

    # D Dorian 和声进行（与审片页方向 A 硅晶脉动一致）
    chords = [
        (38, [50, 53, 57, 60, 64], [62, 69, 64, 65, 69, 72, 69, 64]),   # Dm9
        (34, [46, 50, 53, 57, 62], [58, 65, 62, 65, 69, 70, 69, 65]),   # Bbmaj7
        (31, [43, 46, 50, 53, 57], [55, 62, 58, 62, 65, 69, 65, 62]),   # Gm9
        (33, [45, 50, 52, 55, 60], [57, 64, 62, 64, 67, 69, 64, 61]),   # Asus4 -> A7
    ]

    def stage_at(t):
        if t < t_oT - 0.2:
            return "intro_race"
        if t < t_store:
            return "intro_title"
        if t < t_s5 - 0.15:
            return "store_grid"
        if t < t_read:
            return "power_off"
        if t < t_r4:
            return "read_open"
        if t < t_fast:
            return "read_amp"
        if t < t_f3 - 0.15:
            return "fast_elec"
        if t < t_f6 - 0.15:
            return "fast_ddr"
        if t < t_end:
            return "fast_sram"
        if t < t_outro:
            return "end_sum"
        return "outro"

    nbars = int(math.ceil(total / BAR))
    step8 = BEAT / 2.0
    step16 = BEAT / 4.0

    for b in range(nbars):
        t_bar = b * BAR
        if t_bar >= total:
            break
        st = stage_at(t_bar + 0.15)
        root, pad_notes, arp = chords[(b // 2) % 4]

        if st == "outro":
            continue  # 片尾单独收束编排

        # 1. 和弦铺底（每 2 小节换一次，确保连贯呼吸）
        if b % 2 == 0 or st == "power_off":
            dur_p = BAR * (1.0 if st == "power_off" else 2.0)
            if t_bar + dur_p > t_outro + 0.4:
                dur_p = max(0.8, t_outro - t_bar)
            br_map = {
                "intro_race": 0.72, "intro_title": 0.85,
                "store_grid": 0.94, "power_off": 0.56,
                "read_open": 0.96, "read_amp": 1.06,
                "fast_elec": 1.02, "fast_ddr": 1.18, "fast_sram": 0.96,
                "end_sum": 0.78,
            }
            gp_map = {
                "intro_race": 0.42, "intro_title": 0.45,
                "store_grid": 0.46, "power_off": 0.34,
                "read_open": 0.46, "read_amp": 0.50,
                "fast_elec": 0.48, "fast_ddr": 0.54, "fast_sram": 0.46,
                "end_sum": 0.48,
            }
            if st != "power_off" or b % 2 == 0:
                pl, pr = get_pad(pad_notes, dur_p, atk=0.45, rel=0.75, brightness=br_map[st])
                gp = gp_map[st]
                add_st(stems["pad"], t_bar, pl, pr, gain=gp * 0.65)
                add_st(send, t_bar, pl, pr, gain=gp * 0.55)

        # 2. 低音 Sub-Bass（失电段 power_off 彻底抽空，引子与收束用长音托底，中段与高潮 8 分脉冲）
        if st in ("intro_race", "intro_title", "end_sum"):
            if b % 2 == 0:
                sub = get_sub(root, min(BAR * 1.92, max(0.5, t_outro - t_bar)), atk=0.10, rel=0.28)
                add_st(stems["bass"], t_bar, sub, gain=0.31 if st != "end_sum" else 0.28)
        elif st != "power_off":
            for s in range(8):
                ts = t_bar + s * step8
                if ts >= t_outro - 0.1 or (t_s5 - 0.15 <= ts < t_read):
                    continue
                acc = 1.0 if s in (0, 3, 6) else 0.52
                oct_up = 12 if (st == "fast_ddr" and s == 7) else 0
                sub = get_sub(root + oct_up, step8 * 0.82, atk=0.008, rel=0.06, punch=0.32)
                g_sub = 0.29 if st != "fast_ddr" else 0.31
                add_st(stems["bass"], ts, sub, gain=g_sub * acc)

        # 3. 硅晶 FM 拨弦（双沿 16 分切分 + 附点八分 Ping-Pong 回声）
        if st == "power_off":
            # 失电时只剩两声逐渐暗淡的下行余音
            for idx, m in enumerate((arp[2], arp[0])):
                tn = t_bar + idx * 2.0 * BEAT
                if tn < t_read - 0.2:
                    plk = get_pluck(m, dur_s=0.65, mod_index=0.65, bright=0.62)
                    add_st(stems["pluck"], tn, plk, gain=0.16 * (1.0 - 0.35 * idx), pan=-0.25 if idx == 0 else 0.25)
                    add_st(send, tn, plk, gain=0.20, pan=0.25 if idx == 0 else -0.25)
        else:
            if st in ("intro_race",):
                pattern = (0, 8)
                g_plk = 0.16
                mod_i, br_p = 1.0, 0.80
            elif st in ("intro_title", "end_sum"):
                pattern = (0, 6, 12)
                g_plk = 0.21
                mod_i, br_p = 1.2, 0.88
            elif st in ("store_grid", "read_open", "fast_elec", "fast_sram"):
                pattern = (0, 3, 6, 8, 11, 14)
                g_plk = 0.27
                mod_i, br_p = 1.45, 1.02
            else:  # read_amp, fast_ddr（高光段：叠高八度双沿闪光）
                pattern = (0, 3, 6, 8, 11, 14)
                g_plk = 0.32 if st == "fast_ddr" else 0.29
                mod_i, br_p = (1.85, 1.12) if st == "fast_ddr" else (1.55, 1.06)

            for idx, p16 in enumerate(pattern):
                tn = t_bar + p16 * step16
                if tn >= t_outro - 0.15 or (t_s5 - 0.15 <= tn < t_read):
                    continue
                note = arp[(idx + b) % len(arp)]
                if st == "fast_ddr" and idx % 2 == 1:
                    note += 12
                elif st == "read_amp" and idx == 4:
                    note += 12
                plk = get_pluck(note, dur_s=0.38, mod_index=mod_i, bright=br_p)
                pan = -0.36 if idx % 2 == 0 else 0.36
                add_st(stems["pluck"], tn, plk, gain=g_plk * 0.72, pan=pan)
                add_st(send, tn, plk, gain=g_plk * 0.54, pan=pan)
                # 附点八分对称回声
                t_ec = tn + 3.0 * step16
                if t_ec < t_outro - 0.2:
                    add_st(send, t_ec, plk, gain=g_plk * 0.24, pan=-pan)

        # 4. 克制时钟节拍（底鼓 + 细高频刷拍，失电与收束完全收起）
        if st in ("intro_title",):
            for k in (0, 2):
                add_st(stems["kick"], t_bar + k * BEAT, kick_soft, gain=0.20)
        elif st in ("store_grid", "read_open", "read_amp", "fast_elec", "fast_ddr", "fast_sram"):
            k_gain = 0.32 if st == "fast_ddr" else (0.28 if st in ("read_amp", "fast_elec") else 0.24)
            for k in (0, 2):
                tk = t_bar + k * BEAT
                if not (t_s5 - 0.15 <= tk < t_read) and tk < t_outro - 0.1:
                    add_st(stems["kick"], tk, kick_std, gain=k_gain)
            for s in range(8):
                th = t_bar + s * step8
                if (t_s5 - 0.15 <= th < t_read) or th >= t_outro - 0.1:
                    continue
                if st in ("store_grid", "read_open", "fast_sram") and s % 2 == 0:
                    continue
                h_sig = hat_a if s % 2 == 1 else hat_b
                gh = 0.072 if s % 2 == 1 else 0.042
                if st == "fast_ddr":
                    gh *= 1.15
                add_st(stems["hat"], th, h_sig, gain=gh, pan=0.22 if s % 2 else -0.22)

    # ── 段落呼吸落点（轻低音冲击，不喧宾夺主）──
    for t_hit, g_hit in ((t_oT, 0.22), (t_store, 0.26), (t_read, 0.32), (t_fast, 0.28), (t_f3, 0.30), (t_outro, 0.24)):
        add_st(stems["fx"], t_hit, boom, gain=g_hit)

    # ── 片尾（120.75–128.00s）：纯净 Dm9 铺底 + 温润四音上行钟音，空出最后 5 秒倒计时 ──
    dur_out = max(2.0, total - t_outro - 1.2)
    pl_o, pr_o = get_pad([50, 57, 60, 62, 69], dur_out, atk=0.55, rel=1.4, brightness=0.72)
    add_st(stems["pad"], t_outro, pl_o, pr_o, gain=0.46 * 0.65)
    add_st(send, t_outro, pl_o, pr_o, gain=0.46 * 0.58)
    sub_o = get_sub(38, dur_out * 0.85, atk=0.25, rel=1.1)
    add_st(stems["bass"], t_outro, sub_o, gain=0.24)
    for idx, m in enumerate((62, 64, 69, 74)):
        tc = t_outro + 0.45 + idx * BEAT * 1.5
        if tc < total - 2.2:
            plk = get_pluck(m, dur_s=0.95, mod_index=0.75, bright=0.85)
            pan = -0.3 + 0.2 * idx
            add_st(stems["pluck"], tc, plk, gain=0.20, pan=pan)
            add_st(send, tc, plk, gain=0.24, pan=-pan)

    # ── 卷积混响与干净低切母带 ──
    dry = sum(stems.values())
    ir_l, ir_r = make_reverb_ir(SR, decay_s=1.35, damp_hz=3000.0, seed=128)
    wet = fft_convolve_stereo(send, ir_l, ir_r)
    mix = dry + wet * 0.56

    fn = next_pow2(N)
    freqs = np.fft.rfftfreq(fn, 1.0 / SR)
    hp = (freqs / 34.0) ** 2 / (1.0 + (freqs / 34.0) ** 2)
    for ch in range(2):
        mix[ch] = np.fft.irfft(np.fft.rfft(mix[ch], fn) * hp, fn)[:N]

    # 软限幅防削波
    peak = float(np.max(np.abs(mix))) + 1e-12
    if peak > 0.86:
        mix = np.tanh(mix / (peak * 1.05)) * 0.86

    ctx["stems"] = {k: float(np.sqrt(np.mean(v * v))) for k, v in stems.items()}
    return mix
