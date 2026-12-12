"""联审专用。每集只取开场样句和转场尾句。没有全片合成功能。"""
import os, sys, json, hashlib, subprocess as sp
from pathlib import Path
D=Path(__file__).resolve().parents[1]
R=D.parents[2]
def node(expr,where=D):
    return sp.check_output(['node','-e',expr],cwd=where).decode('utf8').strip()
def kit(exe):
    return node("console.log(require('../../../kit/tools/lib')."+exe+"())")
os.environ['LVS_REPO']=str(R)
os.environ['LVS_FFPROBE']=kit('FFPROBE')
ff=kit('FFMPEG')
sys.path.insert(0,str(R/'kit/tools'))
import minimax_tts as mm
def read(block,folder,ids,voice,rate,model):
    out=folder/'out/audition'
    line=node("const l=require('./src/js/script').layoutScript({});console.log(JSON.stringify("+json.dumps(ids)+".map(k=>[k,l.cues[k].cap,l.cues[k].tts])))",folder)
    lines=json.loads(line)
    passage=''.join(row[2] for row in lines)
    assert 0<len(passage)<265 and len(lines)<=12
    key=hashlib.sha256(f'{voice}|{model}|{rate}|{passage}'.encode()).hexdigest()[:16]
    raw=folder/'out'/f'{key}.mp3'
    if not raw.exists():
        mm.synth(passage,'zh',model,voice,rate,str(raw))
    filename=out/(block+'-v1.mp3')
    sp.run([ff,'-loglevel','error','-y','-i',str(raw),'-map_metadata','-1','-af','loudnorm=I=-17:TP=-2:LRA=8,apad=pad_dur=0.4','-ar','44100','-b:a','128k',str(filename)],check=True)
    secs=float(sp.check_output([os.environ['LVS_FFPROBE'],'-v','error','-show_entries','format=duration','-of','csv=p=0',str(filename)]))
    meta={'cues':lines,'seconds':secs,'samples':[dict(name='沉稳男声',id=voice,speed=rate,file=filename.name,engine='MiniMax '+model)]}
    (folder/'out'/(block+'.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf8')
    print(folder.name,block,round(secs,2),flush=True)
if __name__=='__main__':
    for i,slug in enumerate(('amd-early','amd-bulldozer-era','amd-ryzen')):
        folder=D.parent/slug
        out=folder/'out/audition'
        out.mkdir(parents=True,exist_ok=True)
        if (out/'index.html').exists() and not (out/'first-joint.html').exists():
            (out/'first-joint.html').write_bytes((out/'index.html').read_bytes())
        tts=json.loads((folder/'project.json').read_text('utf8'))['tts']
        args=(tts['voice']['zh'],tts['speed']['zh'],tts['model'])
        read('opening',folder,['o'+str(j+1) for j in range([10,12,11][i])],*args)
        start,end=[(4,8),(16,19),(2,7)][i]
        read('outro',folder,['z'+str(j) for j in range(start,end+1)],*args)
