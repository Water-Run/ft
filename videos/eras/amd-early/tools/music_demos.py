"""原创试听曲。用 NumPy 合成整分钟立体声，再以相同目标响度编码。"""
from pathlib import Path
import subprocess as sp
import numpy as np

D = Path(__file__).resolve().parents[1]
dest = D/'out/audition'
dest.mkdir(parents=True,exist_ok=True)
ff = sp.check_output(['node','-p',"require('../../../kit/tools/lib').FFMPEG()"],cwd=D).decode().strip()
sr = 44100
pi = np.pi
sin,exp = np.sin,np.exp
def start(bpm, beats, seed):
    global step, meter, direct, room, rng
    step = 60/bpm
    meter = beats
    direct = np.zeros((60*sr,2))
    room = np.zeros_like(direct)
    rng = np.random.default_rng(seed)

def put(at, signal, pan=0, wet=.2):
    s = round(at * step * sr)
    count = min(len(signal),len(direct)-s)
    if count < 1: return
    out = signal[:count,None] * np.sqrt([1-pan,1+pan])
    direct[s:s+count] += out
    if wet: room[s:s+count] += wet*out

def n(at,midi,length,gain,kind='felt',pan=0,wet=.27):
    d=step*length
    t=np.arange(int((d+1.2)*sr))/sr
    f=440*2**((midi-69)/12)
    p=t*2*pi*f
    attack,release=.006,.105
    if kind=='felt':
        # 电钢琴，敲击后泛音比基频先衰减
        y=sin(p+1.6*exp(-6*t)*sin(2.003*p))+.18*sin(2*p+.4)+.075*sin(3.012*p)
        y*=exp(-1.9*t)
        y+=.08*exp(-12*t)*sin(5.02*p)
        release=.19
    elif kind=='warm':
        attack,release=.32,.31
        q=p+.125*sin(2*pi*4.36*t)
        y=(sin(.997*q)+sin(1.003*q)+.37*sin(2*q)+.135*sin(3.005*q))/2
        y*=.79+.16*sin(2*pi*.36*t+midi)
    elif kind=='bass':
        y=sin(p+.07*exp(-50*t))+.29*sin(2*p)+.15*sin(3*p)*exp(-9*t)
        y*=exp(-.64*t)
        release=.048
    elif kind=='glass':
        y=(sin(p+.46*sin(2.01*p)*exp(-7*t))+.29*sin(3.007*p)*exp(-2.9*t)+.25*sin(5.39*p)*exp(-6.5*t))*exp(-1.44*t)
        release=.27
    elif kind=='wire':
        q=p+.025*sin(31*t)
        y=sum(sin(k*q*(1+.000026*k*k)+k*.53)*exp(-(1.36+k*.94)*t)/k**.91 for k in range(1,12))
        release=.096
    elif kind=='reed':
        attack,release=.116,.2
        q=p+.26*sin(30.4*t)*np.minimum(1,1.65*t)
        y=sin(q)+.22*sin(3*q)+.085*sin(5*q)+.045*sin(6*q)
        y*=.8+.13*sin(16*t)
    else:
        y=sum(sin(k*p)*exp(-(k+2)*t*.96)/k for k in [1,3,5,7,9,11])
        release=.054
    env=(1-exp(-t/attack))*exp(-np.maximum(t-d,0)/release)
    put(at,gain*y*env,pan,wet)

def drum(at,kind,gain,pan=0):
    t=np.arange(int(sr*.48))/sr
    hiss=rng.normal(size=len(t))
    high=np.diff(hiss,prepend=0.)
    if kind=='kick':
        x=sin(2*pi*(50*t+1.85*(1-exp(-34*t))))*exp(-10*t)+.13*high*exp(-540*t)
    elif kind=='rim':
        x=(sin(2*pi*472*t)+.5*sin(2*pi*783*t))*exp(-86*t)+.34*hiss*exp(-58*t)
    elif kind=='snare':
        x=(sin(2*pi*189*t)*.65+.21*sin(2*pi*337*t))*exp(-26*t)+hiss*exp(-24*t)*.39+.1*high*exp(-13*t)
    elif kind=='key':
        x=.33*hiss*exp(-143*t)+.52*sin(2*pi*964*t)*exp(-130*t)+.26*sin(2*pi*1298*t)*exp(-190*t)
    else:
        x=.28*high*exp(-(15 if kind=='open' else 68)*t)+.13*sin(t*2*pi*6780)*exp(-83*t)
    put(at,x*gain*(1-exp(-t/.0006)),pan,0 if kind=='kick' else .14)

def chord(bar, notes, amp, kind, length, offset=0, roll=.016):
    for j,key in enumerate(notes):
        n(bar*meter+offset+j*roll,key,length,amp*(1-.065*j),kind,(-1)**j*(.24+.07*j),.44)

def finish(idx):
    # 四组不同的早反射和两路交错的尾声
    for k,delay in enumerate([.029,.041,.061,.083,.119,.149,.206,.283,.386,.509,.682,.873,1.05,1.34]):
        b=int(delay*sr)
        direct[b:] += room[:-b,::(1 if k%2 else -1)]*(.31*np.exp(-delay*2.35))
    for j in (1,2,3):
        b=int(sr*step*.75*j)
        direct[b:]+=room[:-b,::-1]*.42**j
    ramp=int(sr*2)
    direct[:2205]*=np.linspace(0,1,2205)[:,None]
    direct[-ramp:]*=np.cos(np.linspace(0,pi/2,ramp))[:,None]**2
    x=np.tanh(direct*.86)
    sp.run([ff,'-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','pipe:0',
            '-af','loudnorm=I=-19:TP=-2:LRA=9','-ar',str(sr),'-b:a','192k',
            str(dest/f'm{idx}.mp3')],input=x.astype('<f4').tobytes(),check=True)
    print(idx,flush=True)

def counter():
    # 96 拍，24 小节。五度跳进后向下走两级，后半拍的回声像柜台按键。
    start(96,4,760)
    seq=[(41,[57,60,64,67]),(40,[55,59,62,67]),(38,[53,57,60,64]),(43,[53,57,60,62]),
         (36,[52,55,59,62]),(45,[55,60,64,71]),(38,[53,57,60,64]),(43,[53,57,59,62])]
    for bar in range(24):
        beat=bar*4
        r,h=seq[bar%8] if bar!=23 else seq[4]
        chord(bar,h,.105,'felt',2.55)
        chord(bar,[h[0]-12,h[2]-12,h[3]],.049,'warm',3.7)
        n(beat,r,2.35,.23,'bass')
        if bar==23:continue
        if 3<=bar<21:
            chord(bar,h[1:],.056,'felt',.58,2.61,.025)
            n(beat+2.62,r+7,.6,.15,'bass')
            n(beat+3.54,r+12,.32,.082,'bass')
            drum(beat,'kick',.35)
            drum(beat+2.57,'kick',.22)
            drum(beat+1.034,'rim',.14,-.21)
            drum(beat+3.03,'snare' if bar>=8 else 'rim',.128,.16)
            for i in range(8):
                drum(beat+i*.5+(i%2)*.06,'hat',(.074 if i%2 else .036)*rng.uniform(.75,1.2),-.4)
        if 9<=bar<20:
            for j,k in enumerate([h[1],h[-1],h[2]]):
                n(beat+[.55,1.58,3.32][j],k+12,.32,.046,'wire',.45)
        if bar in [0,4,8,12,16,20]:
            for u,m in [(0,67),(.58,74),(1.56,72),(2.58,71),(4,67),(5.56,64)]:
                n(beat+u+.08,m if bar!=16 else m+5,1.45,.105,'felt',-.08,.58)
        if bar in (2,7,11,15,19):
            for i in (0,1,2):drum(beat+3+i*.235,'key',.09-i*.017,-.35+i*.25)
    finish(1)

def clock():
    # 112 拍，28 小节。每两小节交换左右的 3+3+2，主旋律每八小节才出现一次。
    start(112,4,1833)
    seq=[(38,[53,57,64,69]),(34,[53,57,62,65]),(41,[53,60,64,69]),(36,[55,60,62,67])]
    for bar in range(28):
        r,h=seq[bar//2%4] if bar<26 else seq[0]
        beat=bar*4
        chord(bar,h,.061,'warm',3.65)
        n(beat,r,2.8,.2,'bass')
        if bar==27:continue
        for i,j in enumerate([0,1,2,1,0,2,3,1]):
            if bar<4 and i not in (0,3,6): continue
            if bar>=24 and i%2:continue
            n(beat+i*.5,h[j],.23,.086 if i in (0,3,6) else .047,'pulse',(-1)**(bar+i)*.33,.51)
        if 4<=bar<24:
            for of in [0,1.75,2.5] if bar%2 else [0,2.5]:drum(beat+of,'kick',.34)
            for of in [1,3]:drum(beat+of,'snare',.138,.09)
            for i in range(8):
                drum(beat+.5*i,'open' if i==7 and bar%4==3 else 'hat',.069 if i%2 else .033,.4)
            n(beat+1.75,r+12,.31,.16,'bass')
            n(beat+2.5,r+7,.93,.145,'bass')
        if 12<=bar<23:
            for u in [0.75,2.25,3.25]: drum(beat+u,'key',.086,-.48)
            if bar%2==0:chord(bar,h[1:],.072,'wire',1.4,.5)
        if bar in [2,10,18,24]:
            for u,m in [(0,69),(1.5,72),(2,74),(3.5,76),(5,69),(6.5,67)]:
                n(beat+u,m,1.35,.089,'glass',-.13,.72)
    finish(2)

def home():
    # 72 拍，24 小节三拍。低音逐级下行，拨弦保留共同音，簧管接过起句。
    start(72,3,6975)
    seq=[(43,[55,59,62,69]),(42,[54,57,62,69]),(40,[55,59,64,66]),(38,[54,59,62,66]),
         (36,[52,55,62,67]),(35,[50,55,59,67]),(33,[52,55,60,64]),(38,[54,57,62,64])]
    for bar in range(24):
        b=3*bar
        r,h=seq[bar%8] if bar<22 else seq[7 if bar==22 else 0]
        chord(bar,h,.065,'warm',2.83,.01,.035)
        n(b,r,2.59,.18,'bass',0,.16)
        if bar<23:
            for j,i in enumerate([0,1,2,3,2,1]):
                if bar<4 and j%2:continue
                n(b+j*.5+.02,h[i],1.2,.109 if j<3 else .072,'wire',-.25,.64)
        if 7<=bar<20:
            drum(b,'kick',.15)
            drum(b+2.02,'rim',.048,.17)
            for j in (1,3,5):drum(b+j/2,'hat',.036,.49)
            n(b+1.51,r+12,.94,.086,'felt',.14,.38)
        if bar in (0,8,16,20):
            for of,m,d in [(0,71,1.22),(1.55,69,1.32),(3,66,2.7),(5.52,62,.4),(6,64,2.72),(9,59,1.36),(10.5,62,1.05)]:
                n(b+of,m,d,.092,'reed' if bar in [8,16] else 'glass',.13,.64)
        if 14<=bar<20:
            chord(bar,[h[2],h[3]+12],.056,'felt',1.31,1.04,.07)
    finish(3)

if __name__=='__main__':
    counter()
    clock()
    home()
