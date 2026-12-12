"""在仓库根目录执行 .venv/Scripts/python videos/design-languages/carbon/tools/music_demo.py。"""
import os
from pathlib import Path
from subprocess import run

import numpy as np
from music import SCORES, compose

root = Path(__file__).resolve().parents[1]
ff = os.getenv('FFMPEG') or root.parents[2] / 'assets/ffmpeg/bin' / ('ffmpeg.exe' if os.name=='nt' else 'ffmpeg')
out = root / 'out/audition/remake'
out.mkdir(parents=True, exist_ok=True)
sr=44100
n=sr*60
names=('open','theme','layout','report','credits')
scenes=[dict(id=name,start=i*12,end=(i+1)*12) for i,name in enumerate(names)]
for name in SCORES:
    music=compose(dict(sr=sr,n=n,audio={'mood':name},scenes=scenes))
    music[:,:sr]*=np.linspace(0,1,sr)
    music[:,-3*sr:]*=np.linspace(1,0,3*sr)
    music*=.76/np.max(np.abs(music))
    run([ff,'-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','pipe:0','-b:a','160k',out/('music-'+name+'.mp3')],
        input=music.T.astype('<f4').tobytes(),check=True)
    print(name, 'peak', np.max(np.abs(music)), 'RMS', 20*np.log10(np.mean(music**2)**.5))
