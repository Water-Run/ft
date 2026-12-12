"""仅为本期审片页试读开头一小段，未合成其他段落。"""
import os, sys, json, subprocess, hashlib, re
from pathlib import Path

D = Path(__file__).resolve().parents[1]
repo = D.parents[2]
def js(code):
    return subprocess.check_output(['node','-e',code],cwd=D).decode('utf-8').strip()

voice = [
    ('叙谈','Chinese (Mandarin)_Sincere_Adult',1.04),
]
def main():
    env = "require('../../../kit/tools/lib')"
    os.environ["LVS_REPO"] = str(repo)
    os.environ["LVS_FFPROBE"] = js(f'console.log({env}.FFPROBE())')
    ffmpeg = js(f'console.log({env}.FFMPEG())')
    sys.path.insert(0,str(repo/'kit/tools'))
    import minimax_tts as mm
    out = D/'out/audition'
    out.mkdir(exist_ok=True,parents=True)
    demo = js("""let s=require('./src/js/script'),t=s.layoutScript({});console.log(JSON.stringify(['o1','o2','o3','o4','o5','o6','o7','o8','o9','o10','o11','o12'].map(k=>[k,t.cues[k].cap,t.cues[k].tts])))""")
    parts = json.loads(demo)
    sample = ''.join(row[2] for row in parts)
    model = 'speech-2.8-hd'
    rows = []
    chosen = json.loads((D/'project.json').read_text('utf-8'))
    assert chosen['review']['selected']['voice']=='V1'
    assert voice[0][1:] == (chosen['tts']['voice']['zh'], chosen['tts']['speed']['zh'])
    for i,(name,vid,speed) in enumerate(voice,1):
        key=hashlib.sha256(f'{vid}|{model}|{speed}|{sample}'.encode()).hexdigest()[:16]
        raw = D/'out'/f'{key}.mp3'
        if not raw.exists():
            try:
                mm.synth(sample, 'zh',model,vid,speed,str(raw))
            except Exception as e:
                print('试听未生成',i,type(e).__name__,getattr(e,'code',''),flush=True)
                sys.exit(1)
        path = out/f'opening-v{i}.mp3'
        subprocess.run([ffmpeg,'-loglevel','error','-y','-i',str(raw),'-map_metadata','-1',
                        '-af','loudnorm=I=-17:TP=-2:LRA=8,apad=pad_dur=0.4','-ar','44100','-b:a','128k',str(path)],check=True)
        rows.append(dict(name=name,id=vid,speed=speed,file=path.name,engine='MiniMax '+model))
        print(path.name,flush=True)
    (D/'out/opening.json').write_text(json.dumps(dict(samples=rows,cues=parts),ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':
    main()
