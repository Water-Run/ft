# 配乐三个方向的小样，供审片页选择；选定后另写 tools/music.py。用法：python tools/music_demos.py a|b|c
# 三个配乐方向的 60 秒小样：引子 0-12 秒，推进 12-36，最高处 36-50，收束 50-60。确定性合成，随机数固定种子。
import sys, wave, numpy as np
SR = 44100; N = SR * 60; which = sys.argv[1]
rng = np.random.default_rng(1222)
out = np.zeros((2, N + SR * 4))
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
cache = {}
def put(key, make, t, g, pan=0.0):
    if key not in cache: cache[key] = make()
    x = cache[key]; i = int(t * SR)
    if i >= N: return
    x = x[: out.shape[1] - i]
    out[0, i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2); out[1, i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2)
def env(n, a, r): 
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R) ** 1.6; return e
def pulse(m, d, duty=.5, harm=18):          # 限带方波：蜂鸣器、声卡的年代
    t = np.arange(int(d * SR)) / SR; f = hz(m); x = np.zeros_like(t)
    for k in range(1, harm + 1):
        if f * k > 9000: break
        x += np.sin(np.pi * k * duty) / k * np.cos(2 * np.pi * f * k * t)
    return x * env(len(t), .004, d * .7) * .6
def fm(m, d, ratio=2.0, idx=2.2, dec=3.0):   # 两算子调频：声卡 OPL 的电钢与钟
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return np.sin(2 * np.pi * f * t + idx * np.exp(-t * dec) * np.sin(2 * np.pi * f * ratio * t)) * np.exp(-t * 1.6 / d * 2) * env(len(t), .003, d * .3)
def pad(m, d):
    t = np.arange(int(d * SR)) / SR; f = hz(m); x = 0
    for det in (-.12, 0, .11):
        ff = f * 2 ** (det / 12)
        for k, a in ((1, 1), (2, .35), (3, .16), (4, .06)): x = x + a * np.sin(2 * np.pi * ff * k * t + det * 9 + k)
    return x * env(len(t), d * .3, d * .4) * .3
def bass(m, d):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * env(len(t), .006, d * .5)
def noise(d, lo):
    x = rng.standard_normal(int(d * SR)); x = x - np.convolve(x, np.ones(lo) / lo, 'same'); return x * env(len(x), .001, d * .9) * .3
def kick():
    t = np.arange(int(.22 * SR)) / SR; return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 15)
def level(t): return .55 if t < 12 else .8 if t < 36 else 1.0 if t < 50 else .55
if which == 'a':      # 甲 机箱：92 拍，方波琶音 + 调频电钢，D 小调多利亚；老机器开机后慢慢转起来
    beat = 60 / 92; ch = [(50, (62, 65, 69, 72)), (55, (62, 65, 67, 71)), (48, (60, 64, 67, 71)), (57, (60, 64, 67, 69))]
    for bar in range(int(60 / (4 * beat)) + 1):
        t0 = bar * 4 * beat; root, notes = ch[(bar // 2) % 4]; L = level(t0)
        for m in notes[:3]: put(('p', m), lambda m=m: pad(m, 4 * beat * 1.15), t0, .11 * L, (m % 3 - 1) * .4)
        if t0 >= 6:
            for s in range(8):
                if s in (3,) and t0 < 36: continue
                m = notes[(s * 3 + bar) % 4] + (12 if s % 4 == 2 and t0 > 24 else 0)
                put(('q', m), lambda m=m: pulse(m, .3, .25), t0 + s * beat / 2, .10 * L, .5 * np.sin(s))
        if t0 >= 12:
            for s, m in ((0, root - 12), (1.5, root - 12), (2.5, root - 5)): put(('b', m), lambda m=m: bass(m, beat * 1.2), t0 + s * beat, .26 * L)
        if 24 <= t0 < 50:
            for s in range(4): put('k', kick, t0 + s * beat, .3 if s % 2 == 0 else .12)
            for s in range(8): put(('h', s % 2), lambda: noise(.04, 6), t0 + s * beat / 2 + beat / 4, .07, .3)
        if 36 <= t0 < 50:
            for s, k in enumerate((3, 2, 1, 2)): put(('e', notes[k] + 12), lambda m=notes[k] + 12: fm(m, 1.4), t0 + s * beat, .2, -.3)
elif which == 'b':    # 乙 说明书：76 拍，调频电钢独奏 + 低音 + 纸页般的轻噪声；干、慢、带一点冷幽默
    beat = 60 / 76; ch = [(53, (60, 64, 67, 69)), (52, (59, 62, 67, 71)), (50, (60, 65, 69, 72)), (55, (59, 65, 69, 74))]
    for bar in range(int(60 / (4 * beat)) + 1):
        t0 = bar * 4 * beat; root, notes = ch[bar % 4]; L = level(t0)
        for s, k in ((0, 0), (.02, 1), (.05, 2), (.09, 3)): put(('e', notes[k]), lambda m=notes[k]: fm(m, 2.6, 1.0, 1.3, 2.4), t0 + s, .15 * L, (k - 1.5) * .3)
        if t0 >= 5:
            for s, k in ((1.5, 3), (2.5, 2), (3.0, 1)): put(('e2', notes[k] + 12), lambda m=notes[k] + 12: fm(m, 1.2, 3.0, .8, 5), t0 + s * beat, .10 * L, .4)
        if t0 >= 12:
            for s, m in ((0, root - 12), (1.66, root - 12), (3, root - 10)): put(('b', m), lambda m=m: bass(m, beat * .9), t0 + s * beat, .3 * L)
            for s in (1, 3): put('br', lambda: noise(.16, 10), t0 + s * beat, .07 * L, -.2)
        if 24 <= t0 < 50:
            for s in range(4): put(('h', 0), lambda: noise(.03, 5), t0 + (s + .66) * beat, .06, .35)
        if 36 <= t0 < 50:
            for m in notes[1:3]: put(('p', m + 12), lambda m=m: pad(m + 12, 4 * beat * 1.1), t0, .08, .2)
else:                 # 丙 轨道：104 拍，三音动机绕行，双声部错位（行星与卫星）；最高处两条轨道重合
    beat = 60 / 104; ch = [(45, (57, 64, 69, 71)), (41, (57, 60, 65, 72)), (48, (55, 64, 67, 72)), (43, (55, 62, 67, 71))]
    for bar in range(int(60 / (4 * beat)) + 1):
        t0 = bar * 4 * beat; root, notes = ch[(bar // 2) % 4]; L = level(t0)
        for m in notes[:3]: put(('p', m), lambda m=m: pad(m, 4 * beat * 1.2), t0, .10 * L, (m % 3 - 1) * .5)
        for s in range(16):                         # 行星：每 3 个十六分音一次；卫星：每 4 个一次，慢慢错开
            tt = t0 + s * beat / 4; g = bar * 16 + s
            if tt > 3 and g % 3 == 0: m = notes[(g // 3) % 4] + 12; put(('f', m), lambda m=m: fm(m, .7, 2, 1.6, 6), tt, .13 * L, -.5)
            if tt > 14 and g % 4 == (0 if tt >= 36 else 2): m = notes[(g // 4 + 1) % 4] + 24; put(('s', m), lambda m=m: fm(m, .5, 1, .5, 8), tt, .08 * L, .55)
        if t0 >= 12:
            put(('b', root), lambda: bass(root, 4 * beat * .95), t0, .24 * L)
        if 26 <= t0 < 50:
            for s in (0, 2): put('k', kick, t0 + s * beat, .28)
            for s in range(8): put(('h', 0), lambda: noise(.03, 5), t0 + s * beat / 2, .045, .3 if s % 2 else -.3)
x = out[:, :N]
for d, g in ((.23, .20), (.37, .13), (.53, .08)):          # 短回声充当房间
    k = int(d * SR); y = np.zeros_like(x); y[:, k:] = x[::-1, :-k]; x = x + g * y
f = np.ones(N); f[:SR // 2] = np.linspace(0, 1, SR // 2); f[-4 * SR:] *= np.linspace(1, 0, 4 * SR) ** 1.5
x = np.tanh(x * f / np.percentile(np.abs(x), 99.7) * .8); x = x / np.abs(x).max() * .7
w = wave.open(which + '.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close()
