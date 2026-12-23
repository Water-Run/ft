# 本片配乐，方向甲「机箱」：92 拍/分，D 多利亚；限带方波琶音（机箱喇叭、早期声卡）+ 两算子调频电钢 + 圆低音。
# 全部由程序合成，确定性，噪声固定种子。kit/tools/mix.py 调用 compose(ctx)，电平与旁白压低由它统一处理。
# 编排：每章从章节卡起拍，先奏一次四音动机（对应标志上的小卫星绕一圈），再按内容进出各层：
#   开场   图标越冒越多，琶音跟着变密；到了 2008 的命令行只剩铺底；拍屏那段只留一条方波
#   01     轻推进；说到时间倒回 2000 年时抽空，校准后回来
#   02     加轻鼓，等放行那几秒停鼓
#   03     断奏方波，带一点冷幽默；明晚照样能用时电钢接上
#   04     全片最高处：各层都在，量启动时间那段最满
#   05     六件工具轮着来，电钢领奏；收进 exe 时收束；子代理与放行只留铺底
#   06     暖一些，电钢主导；最后一句悬着
#   结尾   动机放慢再现，落回 D
import numpy as np
BEAT = 60 / 92; BAR = 4 * BEAT; FADE = (0.4, 3.5)
D, G, C, A, F, B = (50, (62, 65, 69, 72)), (55, (62, 65, 67, 71)), (48, (60, 64, 67, 71)), (57, (60, 64, 67, 69)), (53, (60, 65, 69, 72)), (59, (62, 66, 69, 71))
MOTIF = ((0, 74), (.5, 81), (1, 79), (1.5, 76), (2.5, 77))          # 上去、绕过来、落一半
PROG = {'open': (D, D, G, G, C, C, A, A), 'what': (D, G, C, A), 'task': (D, D, F, G), 'lua': (D, G, D, C), 'stack': (D, F, C, G), 'full': (F, C, G, D), 'usb': (F, G, D, C), 'outro': (G, A, D, D), 'credits': (D, D, D, D)}

def compose(ctx):
    sr, n, total = ctx['sr'], ctx['n'], ctx['total']
    sc = {s['id']: s for s in ctx['scenes']}; q = {c['id']: c['start'] for c in ctx['cues']}
    out = np.zeros((2, n + 6 * sr)); rng = np.random.default_rng(1222); cache = {}
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    def env(k, a, r):
        e = np.ones(k); p = max(1, int(a * sr)); z = max(1, int(r * sr)); e[:p] = np.linspace(0, 1, p); e[-z:] *= np.linspace(1, 0, z) ** 1.6; return e
    def pulse(m, d, duty=.25):
        t = np.arange(int(d * sr)) / sr; f = hz(m); x = np.zeros_like(t)
        for k in range(1, 15):
            if f * k > 6500: break
            x += np.sin(np.pi * k * duty) / k * np.cos(2 * np.pi * f * k * t) / (1 + (f * k / 2600) ** 2)      # 往上收暗，给人声让路
        return x * env(len(t), .004, d * .7)
    def fm(m, d, idx=1.9):
        t = np.arange(int(d * sr)) / sr; f = hz(m)
        return np.sin(2 * np.pi * f * t + idx * np.exp(-t * 3) * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.2 / d) * env(len(t), .003, d * .3)
    def pad(m, d):
        t = np.arange(int(d * sr)) / sr; f = hz(m); x = 0
        for det in (-.12, 0, .11):
            ff = f * 2 ** (det / 12)
            for k, a in ((1, 1), (2, .35), (3, .16), (4, .06)): x = x + a * np.sin(2 * np.pi * ff * k * t + det * 9 + k)
        return x * env(len(t), d * .3, d * .4) * .3
    def bass(m, d):
        t = np.arange(int(d * sr)) / sr; f = hz(m)
        return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * env(len(t), .006, d * .5)
    def hat():
        x = rng.standard_normal(int(.04 * sr)); x = x - np.convolve(x, np.ones(6) / 6, 'same'); return x * env(len(x), .001, .036) * .3
    def kick():
        t = np.arange(int(.22 * sr)) / sr; return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 15)
    def put(key, make, t, g, pan=0.0):
        if t < 0 or t >= total or g <= 0: return
        if key not in cache: cache[key] = make()
        x = cache[key]; i = int(t * sr); x = x[: out.shape[1] - i]
        out[0, i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2); out[1, i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2)

    # 各层在哪里进出：（层, 起, 止, 量）。后写的盖住先写的
    end = lambda k: sc[k]['end']; st = lambda k: sc[k]['start']
    plan = [
        ('arp', st('open') + .6, q['o4'], .9), ('dense', q['o2b'], q['o3b'], .7), ('bass', q['o3'], q['o4'], .7), ('arp', q['o4'], q['o6'], .45), ('bass', q['o5b'], q['o6'], .7), ('solo', q['o6'], end('open'), .8),
        ('arp', st('what'), q['w6b'], .75), ('bass', q['w2'], q['w6b'], .85), ('hat', q['w3'], q['w6'], .7), ('ep', q['w3'], q['w5'], .6), ('arp', q['w6d'], end('what'), .7), ('bass', q['w6d'], end('what'), .8),
        ('arp', st('task'), end('task'), .7), ('bass', st('task') + BAR, end('task'), .9), ('kick', q['t2'], q['t6'], .7), ('hat', q['t2'], q['t6'], .8), ('arp', q['t6'], q['t7'], .4), ('kick', q['t7'], end('task'), .8), ('hat', q['t7'], end('task'), .8), ('ep', q['t7'], end('task'), .6),
        ('stab', st('lua'), q['l5'], 1.0), ('bass', st('lua') + BAR, end('lua'), .9), ('hat', q['l3'], end('lua'), .8), ('arp', q['l5'], end('lua'), .7), ('kick', q['l5'], end('lua'), .7), ('ep', q['l8'], end('lua'), .8),
        ('arp', st('stack'), end('stack'), .85), ('bass', st('stack'), end('stack'), 1.0), ('kick', q['c4'], end('stack'), .9), ('hat', q['c2'], end('stack'), .9), ('ep', q['c5'], q['c7'], .7), ('ep', q['c7'], end('stack'), 1.0), ('dense', q['c7'], end('stack'), .9),
        ('ep', st('full') + BAR, q['s13'], .9), ('bass', q['s3'], q['s13'], .9), ('hat', q['s4'], q['s12'], .7), ('kick', q['s4'], q['s12'], .6), ('arp', q['s8'], q['s12'], .5),
        ('ep', st('usb'), q['u9b'], .85), ('bass', q['u2'], q['u9'], .9), ('arp', q['u3'], q['u4'], .5), ('kick', q['u6'], q['u8'], .8), ('hat', q['u3'], q['u8'], .7), ('arp', q['u6'], q['u8'], .8),
        ('ep', st('outro'), q['f4'], .6), ('bass', q['f1'], q['f3'], .7), ('solo', q['f2'], q['f3'], .6), ('ep', q['f4'], end('outro'), .5), ('bass', q['f4'], end('outro'), .8),
    ]
    def lv(layer, t):
        v = 0
        for l, a, b, g in plan:
            if l == layer and a - .05 <= t < b - .05: v = g
        return v
    for sid, s in sc.items():
        prog = PROG[sid]; t0 = s['start']; bars = int(np.ceil((s['end'] - t0) / BAR - .15))
        if sid != 'credits':                               # 四音动机：每章开头一次
            slow = 1.5 if sid == 'outro' else 1
            for b, m in MOTIF: put(('m', m), lambda m=m: fm(m, 1.8, 1.4), t0 + .35 + b * BEAT * slow, .19, -.15 + b * .15)
        for bar in range(bars):
            tb = t0 + bar * BAR; root, notes = prog[(bar // 2) % len(prog)] if sid != 'outro' else prog[min(bar // 2, len(prog) - 1)]
            left = min(1.0, (s['end'] - tb) / BAR)
            for m in notes[:3]: put(('p', m), lambda m=m: pad(m, BAR * 1.15), tb, .125 * (left if left > .5 else 0), (m % 3 - 1) * .4)
            for e in range(8):
                t = tb + e * BEAT / 2
                if t > s['end'] - .15: break
                g = lv('arp', t); hi = lv('dense', t)
                if g and not (e == 3 and not hi): m = notes[(e * 3 + bar) % 4] + (12 if e % 4 == 2 and hi else 0); put(('q', m), lambda m=m: pulse(m, .3), t, .115 * g, .5 * np.sin(e))
                if hi: m = notes[(e + bar) % 4] + 12; put(('q2', m), lambda m=m: pulse(m, .16, .5), t + BEAT / 4, .05 * hi, -.45)
                g = lv('solo', t)
                if g and e in (0, 3, 4, 6): m = notes[(e + bar) % 3]; put(('so', m), lambda m=m: pulse(m, .42, .5), t, .11 * g)
                g = lv('stab', t)
                if g and e in (0, 3, 6): 
                    for m in notes[1:3]: put(('st', m), lambda m=m: pulse(m, .12), t, .09 * g, .3 if e == 3 else -.3)
                g = lv('hat', t); put(('h', e % 2), hat, t + BEAT / 4, .07 * g, .3)
            for b, m in ((0, root - 12), (1.5, root - 12), (2.5, root - 5)):
                t = tb + b * BEAT; put(('b', m), lambda m=m: bass(m, BEAT * 1.2), t, .205 * lv('bass', t) * (t < s['end'] - .3))
            for b in range(4):
                t = tb + b * BEAT
                if t > s['end'] - .3: break
                put('k', kick, t, (.28 if b % 2 == 0 else .11) * lv('kick', t))
                g = lv('ep', t); m = notes[(3, 2, 1, 2)[b]] + 12; put(('e', m), lambda m=m: fm(m, 1.4), t, .17 * g, -.3)
    for m in (50, 57, 62, 65, 69, 76): put(('z', m), lambda m=m: fm(m, 5.5, 1.1), q['f4'], .13, (m % 5 - 2) * .15)      # 落在全名上的主和弦
    x = out[:, :n]
    for d, g in ((.23, .20), (.37, .13), (.53, .08)):
        k = int(d * sr); y = np.zeros_like(x); y[:, k:] = x[::-1, :-k]; x = x + g * y
    return np.tanh(x / np.percentile(np.abs(x), 99.7) * .8)
