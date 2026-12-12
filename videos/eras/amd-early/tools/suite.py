"""从《柜台午后》动机出发，导出三段 60 秒联审小样与带人声的开场。"""
from pathlib import Path
import subprocess as sp
import json
import music_demos as m

d=Path(__file__).resolve().parents[1]
def refrain(idx):
    # G-D-C-B。中篇交替送入左右声部，末篇由拨弦复述，回到电钢琴。
    notes=[67,74,72,71]
    if idx==1:m.counter()
    elif idx==2:
        m.clock()
        for bar in [0,8,16,24]:
            for j,k in enumerate(notes):
                m.n(4*bar+j*.5,k-5,.45,.09,'pulse',(-1)**j*.5,.28)
        m.finish(2)
    else:
        m.home()
        for bar in [0,8,16,20]:
            for j,k in enumerate(notes):
                m.n(3*bar+j*.5,k,.92,.086,'felt' if bar>=16 else 'wire',.16,.44)
        m.finish(3)
if __name__=='__main__':
    for i,folder in enumerate([d,d.parent/'amd-bulldozer-era',d.parents[1]/'silicon-history/amd-ryzen'],1):
        out=folder/'out/audition'
        m.dest=out
        if i==1 and (out/'m1.mp3').exists():pass
        else:refrain(i)
        music=out/f'm{i}.mp3'
        duration=float(sp.check_output([str(Path(m.ff).with_name('ffprobe.exe' if m.ff.endswith('.exe') else 'ffprobe')),'-v','error','-show_entries','format=duration','-of','csv=p=0',str(out/'opening-v1.mp3')]))
        graph=f'[1:a]volume=0.25,afade=t=out:st={duration-1.2}:d=1.2[bed];[0:a][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.96:level=false[mix]'
        sp.run([m.ff,'-v','error','-y','-i',str(out/'opening-v1.mp3'),'-i',str(music),'-filter_complex',graph,'-map','[mix]','-b:a','144k',str(out/'opening-mix.mp3')],check=True)
        print(i,round(duration,2))
