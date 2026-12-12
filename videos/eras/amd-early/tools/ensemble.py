"""三期的共用音色与配器。每次以实际章节起点重建乐句，固定随机种子。"""
from functools import lru_cache
import numpy as np
pi=np.pi
sin,exp=np.sin,np.exp

@lru_cache(128)
def voice(sr,step,midi,length,kind):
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

    return (y*env).astype('float32')

@lru_cache(64)
def drum(sr,kind,seed):
    rng=np.random.default_rng(seed)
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

    return (x*(1-exp(-t/.0006))).astype('float32')

harmonies={
 'F':(41,[57,60,64,67]),'Em':(40,[55,59,62,67]),'Dm':(38,[53,57,60,64]),
 'Gs':(43,[53,57,60,62]),'C':(36,[52,55,59,62]),'Am':(45,[55,60,64,71]),
 'G':(43,[55,59,62,69]),'D':(38,[54,57,62,64]),'Bm':(35,[54,59,62,66]),
 'DF':(42,[54,57,62,69]),'Bb':(34,[53,57,62,65]),'A':(33,[52,55,61,64]),
 'Eb':(39,[55,58,62,65]),'Ds':(38,[53,57,64,69]),'F6':(41,[53,60,62,69]),
 'C9':(36,[55,60,62,67]),'E':(40,[56,59,62,64]),'D9':(38,[54,61,64,69])
}
def play(ctx, part, bpm, meter, form):
    sr,N=ctx['sr'],ctx['n']
    mix=np.zeros((2,N),dtype=np.float32)
    send=np.zeros_like(mix)
    rng=np.random.default_rng(2003+part)
    step=60/bpm
    def put(seconds,x,gain,pan,wet):
        start=round(seconds*sr)
        if start<0 or start>=N:return
        m=min(len(x),N-start)
        for channel,amp in enumerate(np.sqrt([1-pan,1+pan])):
            y=x[:m]*np.float32(gain*amp)
            mix[channel,start:start+m]+=y
            if wet:send[channel,start:start+m]+=y*wet
    scenes=ctx['scenes']
    for sec,scene in enumerate(scenes):
        start=scene['start']
        length=scene['end']-start
        bar=meter*step
        nb=max(1,int(np.ceil(length/bar)))
        roots,pattern,drive,melody=form[scene['id']]
        changes=roots.split()
        for j in range(nb):
            pos=start+j*bar
            remain=scene['end']-pos
            if remain<.28:continue
            # 四小节问答，每八小节让出一拍给讲述，下一轮改变低音或高声部。
            period=j//8;turn=j%8; cadence=sec==len(scenes)-1
            pos_h=j if period%2==0 or len(changes)<8 else [4,5,0,3,1,5,6,7][turn]
            chordname=changes[pos_h%len(changes)] if not cadence else changes[min(j,len(changes)-1)]
            root,h=harmonies[chordname]
            quiet=(turn==7 or remain<bar*1.1)
            v=drive*(.65 if quiet else 1)
            def n(at,key,d,a,kind='felt',p=0,w=.27):
                if at*step>=remain-.08:return
                put(pos+at*step,voice(sr,step,key,d,kind),a,p,w)
            def hit(at,typ,amp,p=0):
                if at*step>=remain-.03:return
                put(pos+at*step,drum(sr,typ,int(rng.integers(8))),amp*v,p,0 if typ=='kick' else .14)
            # 低音与延音随每场和声改变。
            n(0,root,meter*.69,(.165+.062*v)*(.66 if part==1 else 1),'bass',0,.08)
            for i,key in enumerate(h):
                n(i*.02,key-12 if i<2 else key,meter*.92,.043+.012*(i%2),'warm',(-1)**i*.46,.48)
            if pattern in ('rhodes','lift','night','echo'):
                for i,key in enumerate(h):n(i*.018,key,2.48,.095-i*.006,'felt',(-1)**i*.31,.4)
                if not quiet and turn%2==0:
                    for key in h[1:]:n(2.6,key,.58,.044,'felt',.14)
                if not quiet and (period%2 or pattern=='lift'):
                    for r,at in enumerate([.55,1.58,2.32]):n(at,h[[1,3,2][r]]+12,.32,.038,'wire',.4)
            if pattern in ('gears','power','dry','clock'):
                order=[0,1,2,1,0,2,3,1] if period%2==0 else [0,2,1,3,2,1,0,1]
                for i,k in enumerate(order):
                    if (quiet or pattern=='dry') and i not in (0,3,6):continue
                    n(i*.5,h[k],.23,.077 if i in (0,3,6) else .04,'pulse',(-1)**(i+j)*.43,.45)
                if pattern=='power' and turn in (1,3,5):
                    for i,key in enumerate(h[:3]):n(.5+i*.026,key,1.4,.067,'wire',-.2)
            if pattern in ('waltz','rain','return','bright','bridge'):
                order=[0,1,2,3,2,1,2,1] if j%2==0 else [0,2,1,3,1,2,0,1]
                for i in range(2*meter):
                    if (quiet or pattern=='rain' and period==0) and i%2:continue
                    n(.5*i+.02,h[order[i]],1.1,.091 if i<3 else .058,'wire',-.25,.56)
                if pattern in ('bright','return'):
                    for key in h[1:]:n(1.5,key,1.1,.055,'felt',.42)
            # 各期共用的 G D C B，钟摆中倒影，尾声复归。
            if j%4==0 or cadence:
                cell=melody if turn==0 or cadence else [melody[2],melody[1],melody[3],melody[0]]
                offsets={1:[.08,.66,1.64,2.66],2:[0,1.5,2,3.5],3:[0,.54,1.52,2.02]}[part]
                lead='felt' if part==1 or cadence else 'glass' if part==2 or pattern=='rain' else ('reed' if period%2 else 'felt')
                for r,key in enumerate(cell):
                    n(offsets[r],key,1.25 if part!=3 else 1.08,.089 if not cadence else .061,lead,.1,.55)
            elif j%4==1:
                n(.1,h[2]+(12 if part==2 else 0),1.6,.073,'felt',.16,.43)
                n(1.6,h[1],1.2,.062,'felt',-.18)
            if v>.1 and not cadence and not (sec==0 and j<3):
                hit(0,'kick',.32)
                if part==1:
                    hit(1.03,'rim',.142,-.21);hit(3.03,'snare' if drive>.72 else 'rim',.13,.16)
                    if not quiet:hit(2.57,'kick',.21)
                elif part==2:
                    hit(1,'snare',.126);hit(3,'snare',.11)
                    if not quiet:hit(2.5,'kick',.22)
                    if v>.69 and j%2:hit(1.75,'kick',.21)
                else:hit(2.02,'rim',.085,.18)
                for i in range(2*meter):
                    if not (i%2) and (v<.58 or part==3):continue
                    hit(i*.5+(.055 if i%2 and part==1 else 0),'open' if i==7 and turn==5 else 'hat',(.063 if i%2 else .032)*rng.uniform(.72,1.12),-.39)
                if not quiet and v>.53:
                    n(meter-.56,root+12,.32,.079,'bass')
                    n(meter-1.46,root+7,.55,.126,'bass')
                if turn in (3,7):
                    for i in range(3):hit(meter-1+i*.24,'key',.072-i*.016,i*.27-.3)
    for j,t in enumerate([.029,.04,.068,.089,.125,.183,.26,.465,.738,1.14,step*.75,step*1.5]):
        k=int(sr*t)
        if k<N:mix[:,k:]+=send[::(-1 if j%2 else 1),:-k]*np.float32(.26*exp(-t*2.1))
    del send
    # 长镜头前做稀疏处理。所有回避点均绑定文案句号。
    anchors=[['o7','b22','e18','z6'],['o8','b7','c12','z17'],['o8','a9','e19','z7']][part-1]
    assert set(anchors)<={c['id'] for c in ctx['cues']}
    for cue in ctx['cues']:
        if cue['id'] not in anchors:continue
        t=int(cue['start']*sr);a=max(0,t-sr);b=min(t+sr*2,N)
        mix[:,a:b]*=(1-.58*np.sin(np.linspace(0,pi,b-a))**2).astype('float32')
    nfade=min(N//3,int(sr*1.8))
    mix[:,:nfade]*=np.linspace(0,1,nfade)**.8
    mix[:,-nfade:]*=np.linspace(1,0,nfade)**1.4
    np.tanh(mix,out=mix)
    return mix
