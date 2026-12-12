"""《用电周报》原创电子乐。七个柱高决定旋律的音级，只变配器和落点时仍可辨认。
relay 四拍切分，loom 三拍交错，paper 慢速电钢琴。导出小样见 music_demo.py。
"""
from functools import lru_cache
import json
import math
from pathlib import Path

import numpy as np

FADE = (.35, 2.2)
USAGE = json.loads((Path(__file__).resolve().parents[1] /
                    'research/lab/out_04_report.json').read_text())['usage']
RANK = [sorted(USAGE).index(x) for x in USAGE]
SCORES = {
    # bpm，拍号，七个音级，四小节根音与叠置
    'relay': (102, 4, [0, 2, 4, 7, 9, 11, 14],
              [(41, (7, 14, 16, 21)), (45, (7, 10, 14, 15)), (38, (7, 15, 19, 22)), (43, (7, 14, 17, 21))]),
    'loom': (114, 3, [0, 2, 5, 7, 9, 12, 14],
             [(38, (7, 15, 19, 22)), (41, (7, 14, 16, 21)), (36, (7, 16, 19, 23)), (43, (7, 14, 17, 21))]),
    'paper': (78, 4, [0, 2, 4, 7, 9, 12, 16],
              [(36, (7, 14, 16, 23)), (40, (7, 15, 19, 22)), (41, (7, 16, 19, 23)), (38, (7, 15, 19, 22))])
}


def compose(ctx):
    sr, n = ctx['sr'], ctx['n']
    mood = ctx['audio'].get('mood', 'relay')
    bpm, meter, mode, chords = SCORES[mood]
    step = 60 / bpm
    bar = meter * step
    mix = np.zeros((2, n), np.float32)
    regions = ctx['scenes']

    @lru_cache(maxsize=180)
    def timbre(name, midi, beats):
        t = np.arange(round(sr * beats * step), dtype=np.float64) / sr
        f = 440 * 2 ** ((midi-69)/12)
        a = 2*np.pi*f*t
        end = t[-1] - t
        if name == 'pad':
            tone = .54*np.sin(a) + .23*np.sin(1.003*a+.4) + .16*np.sin(a*2+.9) + .08*np.sin(a*3.001)
            env = np.minimum(1, t/.36) * np.minimum(1, end/.54)
        elif name == 'bass':
            tone = .69*np.sin(a) + .33*np.sin(2*a+.12) + .08*np.sin(3*a)
            env = (1-np.exp(-t*45)) * np.exp(-t*.68) * np.minimum(1, end/.15)
        elif name in ('key', 'glass'):
            i = 2.001 if name == 'key' else 3.003
            tone = .72*np.sin(a + 1.1*np.sin(i*a)*np.exp(-8*t)) + .18*np.sin(2.003*a) + .10*np.sin(3*a)
            env = (1-np.exp(-t*150)) * np.exp(-t*(3.5 if name=='key' else 5.1)) * np.minimum(1,end/.1)
        elif name == 'heel':
            tone = np.sin(2*np.pi*(59*t+2.65*(1-np.exp(-t*31))))
            env = np.exp(-13*t)*np.minimum(1,t/.003)
        else:
            rng = np.random.default_rng(1937 + midi)
            noise = rng.standard_normal(t.size)
            tone = .23*np.diff(noise,prepend=0)+.13*np.sin(a)
            env = np.exp(-t*(48 if name=='brush' else 24))*np.minimum(1,t/.002)
        return (tone*env*np.minimum(1,end/.012)).astype('f')

    def put(at, name, midi, length, level, pan=0):
        start = round(sr*at)
        if start >= n or level == 0:
            return
        chunk = timbre(name, midi, length)
        left, right = max(0,start), min(n,start+len(chunk))
        if right <= left:
            return
        for channel, pos in enumerate((-pan,pan)):
            mix[channel,left:right] += chunk[left-start:right-start] * (level*math.sqrt(.5+.5*pos))

    # 颜色切换段减配器，网格段逐步细分，片尾保留主题的应答。
    gains = {'open': .63, 'theme': .42, 'origin': .70, 'layout': .94, 'type': .38, 'report': 1., 'credits': .45}
    for m in range(math.ceil(n/sr/bar)):
        t=m*bar
        scene=next((r['id'] for r in regions if r['start']<=t<r['end']), 'credits')
        push=gains[scene]
        root, notes=chords[m%4]
        for j, interval in enumerate(notes):
            put(t-.32, 'pad', root+interval, meter+1.26, .11 if j==0 else .145, (j-1.5)*.34)
        put(t, 'bass', root, meter-.12, .25)
        if scene not in ('type','credits') and mood!='paper':
            put(t+step*(meter-1.25),'bass',root+7,.95,.14*push,.04)
        if mood=='relay':
            taps=(0, .75, 1.5, 2.75) if m%2==0 else (.5, 1.75, 2.5)
        elif mood=='loom':
            taps=(0, .5, 1.5, 2.5) if m%2==0 else (0, 1, 1.5)
        else:
            taps=(0, 1.5, 2.5, 3.5) if m%2==0 else (0, 1.5, 3)
        for i, beat in enumerate(taps):
            deg = RANK[i+4*(m%2)]
            tone = 60 + mode[deg]
            if scene=='theme' and i==1:
                continue
            put(t+beat*step,'glass' if mood=='loom' else 'key',tone,2.5,.115+.073*push,(i-1.5)*.26)
            put(t+(beat+.75)*step,'key',tone-12,1.6,.045,-.33)
        if m%4==3 or scene in ('layout','report'):
            for i, val in enumerate(notes):
                put(t+step*(meter-1+i*.25),'glass',root+val+12,.8,.055*push,.55-i*.3)
        if mood!='paper' and scene!='credits':
            for i in range(meter*2):
                if i%2 or (scene=='layout' and m%2):
                    put(t+step*i/2, 'brush', 96+i, .5, (.14 if i%2 else .07)*push, .36*(-1)**(i//2))
            for beat in ([0,2.5] if meter==4 else [0]):
                put(t+step*beat,'heel',0, .75, .24*push)
            put(t+step*(meter-1),'rim',65, .52, .14*push,-.32)
        if mood=='paper' or scene=='type':
            for i,note in enumerate(notes):
                put(t+.046*i,'key',root+note,4,.12,.35-i*.2)
    return mix
