# 本片配乐：策划者选定的《环绕 D》（tools/music_candidate.py，原曲 48 小节、96 拍/分），按本片时间轴编排成全片长度。
# 只做剪辑，不改音符：全片共用一条小节网格（一小节 2.5 秒），在下表各句附近的小节线上换段，段内原样播放、到头循环。
# kit/tools/mix.py 调用 compose(ctx)，电平与旁白压低由它统一处理。
import importlib.util
import os
import numpy as np
_s = importlib.util.spec_from_file_location('yaca_music_candidate', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music_candidate.py')); C = importlib.util.module_from_spec(_s); _s.loader.exec_module(C)
BAR = C.BAR; FADE = (0.05, 0.6)
PART = {'boot': (0, 4), 'theme': (4, 12), 'push': (12, 24), 'bridge': (24, 32), 'peak': (32, 44)}   # 原曲的分段，单位小节；尾声（44 起）单独接在片尾
PLAN = [   # 从哪一句（或哪一场）起，依次放哪几段；放完从头循环，直到下一行
    ('open', ['boot', 'theme']), ('c008', ['bridge']), ('what', ['push', 'peak']), ('c026', ['theme']), ('c036', ['bridge']),
    ('lua', ['theme', 'push']), ('task', ['push', 'theme']), ('c060', ['peak']), ('c071', ['bridge']), ('c080', ['push']), ('c093', ['peak', 'theme']),
    ('full', ['theme', 'push']), ('c130', ['peak', 'push']), ('c142', ['theme']), ('c150', ['bridge']), ('c156', ['peak']),
    ('stack', ['bridge', 'theme']), ('c173', ['peak']), ('c181', ['push']), ('usb', ['theme']), ('c201', ['peak'])]


def compose(ctx):
    sr, n, total = ctx['sr'], ctx['n'], ctx['total']
    src = C.build(sr); out = np.zeros((2, n))
    at = {**{c['id']: c['start'] for c in ctx['cues']}, **{s['id']: s['start'] for s in ctx['scenes']}}
    tail = src.shape[1] - int(44 * BAR * sr); last = int((total * sr - tail) // int(BAR * sr))   # 尾声从哪条小节线起，正好在片尾收住
    bars = [(round((at[k] - at['open']) / BAR), parts) for k, parts in PLAN] + [(last, None)]
    pieces = []   # (落在第几小节, 原曲第几小节, 几小节)
    for (b0, parts), (b1, _) in zip(bars, bars[1:]):
        b, i = b0, 0
        while b < b1:
            p, q = PART[parts[i % len(parts)]]; k = min(q - p, b1 - b); pieces.append((b, p, k)); b += k; i += 1
    pieces.append((last, 44, None))
    pre, post = int(.03 * sr), int(.3 * sr)
    for b, p, k in pieces:
        a = int(round(b * BAR * sr)); s = int(round(p * BAR * sr)); m = tail if k is None else int(round(k * BAR * sr)) + post
        lead = min(pre, s, a); x = src[:, s - lead:s + m].copy()
        if lead: x[:, :lead] *= np.linspace(0, 1, lead)
        if k is not None: x[:, -post:] *= np.linspace(1, 0, post)
        a -= lead; x = x[:, :max(0, n - a)]; out[:, a:a + x.shape[1]] += x
    return out
