"""按估时生成三条独立器乐轨和两处声画接续试样，不生成全片人声。"""
import subprocess as sp,json,sys,hashlib,wave
from pathlib import Path
from runpy import run_path
import numpy as np
root=Path(__file__).resolve().parents[1]
def node(js,cwd=root):
    return sp.check_output(['node','-e',js],cwd=cwd).decode('utf8').strip()
ff=node("console.log(require('../../../kit/tools/lib').FFMPEG())")
sr=44100
dirs=[root.parent/n for n in ('amd-early','amd-bulldozer-era','amd-ryzen')]
def transcode(args,dest):
    sp.run([ff,'-loglevel','error','-y',*map(str,args),'-ar',str(sr),'-map_metadata','-1','-b:a','112k',str(dest)],check=True)
def pcm(p):
    return np.frombuffer(sp.check_output([ff,'-v','error','-i',str(p),'-ar',str(sr),'-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)
def save(sound,p,kbps='96k'):
    assert np.isfinite(sound).all()
    sp.run([ff,'-v','error','-y','-f','f32le','-ac','2','-ar',str(sr),'-i','pipe:0','-b:a',kbps,'-map_metadata','-1',str(p)],input=np.asarray(sound,dtype='<f4').tobytes(),check=True)
for i,d in enumerate(dirs):
    out=d/'out/audition'
    layout=json.loads(node("let l=require('./src/js/script').layoutScript({});console.log(JSON.stringify({scenes:l.scenes,cues:Object.values(l.cues),total:l.total}))",d))
    secs=layout['total']
    proj=json.loads((d/'project.json').read_text('utf8'))
    token=hashlib.sha256(b''.join(p.read_bytes() for p in [d/'src/js/script.js',d/'tools/music.py',root/'tools/ensemble.py'])).hexdigest()
    f=out/'score.mp3'
    if not f.exists() or not (out/'score.key').exists() or (out/'score.key').read_text()!=token:
        x=run_path(str(d/'tools/music.py'))['compose'](dict(layout,n=round(secs*sr),sr=sr,lang='zh',audio=proj['audio']))
        x*=.78/abs(x).max()
        rms=np.array([np.sqrt(np.mean(z**2)) for z in np.array_split(x,int(secs/5),axis=1)])
        assert rms.min()>.001 and x.shape==(2,round(secs*sr))
        save(x.T,f)
        print(d.name,f.stat().st_size,round(secs,2),'RMS 5s',rms.min(),rms.max(),flush=True)
        (out/'score.key').write_text(token)
        del x
    for key in ('opening','outro'):
        v=pcm(out/(key+'-v1.mp3'))
        dur=len(v)/sr
        offset=0 if key=='opening' else max(0,layout['scenes'][-1]['start']-dur)
        transcode(['-i',out/(key+'-v1.mp3'),'-ss',offset,'-i',f,'-filter_complex',f'[1:a]volume=0.29,afade=t=in:d=0.25,afade=t=out:st={dur-1.3}:d=1.25[b];[0:a][b]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.96:level=false[m]','-map','[m]'],out/(key+'-mix.mp3'))
for i,d in enumerate(dirs[:2]):
    left,right=d/'out/audition',dirs[i+1]/'out/audition'
    a=pcm(left/'outro-v1.mp3');b=pcm(right/'opening-v1.mp3')
    off=len(a)+round(1.65*sr)
    z=np.zeros((off+len(b),2),np.float32)
    z[:len(a)]=a;z[off:]=b
    mid=len(a)+round(.83*sr)
    music=pcm(left/'score.mp3')
    end=len(music)-round(9.8*sr)
    L=round(1.7*sr)
    h=music[end-mid-L:end].copy()
    h[-2*L:]*=np.cos(np.linspace(0,np.pi/2,2*L))[:,None]
    h[:sr]*=np.linspace(0,1,sr)[:,None]
    z[:len(h)]+=h*.29
    del h,music
    h=pcm(right/'score.mp3')[:len(z)-mid+L].copy()
    h[-sr:]*=np.linspace(1,0,sr)[:,None]
    z[mid-L:]+=h*.29
    z*=min(1.,.90/abs(z).max())
    save(z,left/'seam.mp3','128k')
    (left/'seam.json').write_text(json.dumps(dict(pivot=mid/sr,lead=off/sr,length=len(z)/sr)),encoding='utf8')
    print(i+1,'cut',mid/sr,len(z)/sr,flush=True)
