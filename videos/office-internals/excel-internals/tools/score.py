"""为每一章重新编排的立体声合成配乐，音高用 MIDI 半音，节拍从该章开始。"""
import numpy as np

BPM, KEY, THEME, TIMBRE = (105, -2, [1, 3, 2, 3, 1, 0], 'glass')
CHORDS = [[48, 55, 59, 62, 64], [43, 50, 57, 59, 62], [45, 52, 55, 59, 64], [41, 48, 55, 57, 64]]

def compose(ctx):
    sr, n = ctx['sr'], ctx['n']
    out = np.zeros((2, n), np.float32)
    beat = 60 / BPM

    def note(start, length, key, gain, pan, kind):
        pos = round(start * sr)
        size = min(round(length * sr), n-pos)
        if size < 32:
            return
        t = np.arange(size) / sr
        phase = 2 * np.pi * 440 * 2**((key + KEY - 69)/12) * t
        attack, tail = .012, .19
        if kind == 'pad':
            x = (np.sin(phase*.998)+np.sin(phase*1.002))*.44 + .12*np.sin(phase*2)
            attack, tail = .44, .47
        elif kind == 'low':
            x = (np.sin(phase)+.21*np.sin(phase*2))*np.exp(-1.1*t)
            attack = .029
        elif kind == 'reed':
            attack, tail = .14, .26
            x = np.sin(phase+.12*np.sin(30*t))+.11*np.sin(phase*3)
        elif kind == 'key':
            x = (np.sin(phase)+.37*np.sin(phase*2.001)*np.exp(-3*t)+.16*np.sin(phase*3.01)*np.exp(-8*t))*np.exp(-1.56*t)
        elif kind == 'glass':
            x = np.sin(phase+.78*np.sin(phase*2)*np.exp(-8*t))*np.exp(-3.6*t)
        else:
            x = (np.sin(phase)+.22*np.sin(phase*3)+.09*np.sin(phase*5))*np.exp(-4.7*t)
        env=np.clip(np.minimum(t/attack, (t[-1]-t)/tail), 0, 1)
        y=x*((.5-.5*np.cos(np.pi*env))*gain)
        out[0,pos:pos+size]+=y*np.sqrt(.5-.5*pan)
        out[1,pos:pos+size]+=y*np.sqrt(.5+.5*pan)

    for chapter,s in enumerate(ctx['scenes']):
        end=s['end']
        last=s['id']=='credits'
        opening=s['id']=='open'
        for bar,start in enumerate(np.arange(s['start'],end-.5,4*beat)):
            chord=CHORDS[(bar+chapter)%len(CHORDS) if not last else 0]
            gain=(.8 if bar==0 else .61 if opening else .49) if not last else .80
            for j,k in enumerate(chord[1:4]):
                note(start+.03*j,min(4.55*beat,end-start+.28),k,gain*.19, .39*(j-1),'pad')
            note(start,2.95*beat,chord[0]-12,gain*.41,0,'low')
            if end-start<1.6:
                continue
            rhythm=([0,1.5,2.5] if TIMBRE=='reed' else [0,1,1.75,3] if TIMBRE=='key' else [0,.75,1.5,2,2.75,3.5])
            if not last and not opening and bar%3==2:
                rhythm=rhythm[::2]
            for j,step in enumerate(rhythm):
                when=start+step*beat
                if when>end-.34:
                    continue
                k=chord[THEME[(bar+chapter+j)%len(THEME)]]
                note(when,min((1.6 if TIMBRE=='reed' else 2.25)*beat,end+.24-when),
                     k+12, gain*(.31 if j==0 else .19),(-1)**j*.21,TIMBRE)
            if bar%2==0 and start+3.5*beat<end:
                note(start+2*beat,1.6*beat,chord[1]-12,gain*.23,.09,'low')
                note(start+3*beat,1.4*beat,chord[3]+12,gain*.135,-.29,'glass')
    for delay,amt in [(.086,.08),(.157,.065),(.293,.035)]:
        step=int(delay*sr)
        out[:,step:]+=amt*out[::-1,:-step]
    return out
