"""只做短试读。默认用选定的 V1 读三稿开头；--first 重建首稿的五个留档样本。"""
import os, sys, json, subprocess, hashlib, re
from pathlib import Path

D = Path(__file__).resolve().parents[1]
repo = D.parents[2]
def js(code):
    return subprocess.check_output(['node','-e',code],cwd=D).decode('utf-8').strip()

voice = [
    ('叙谈','Chinese (Mandarin)_Sincere_Adult',1.04),
    ('清叙','female-chengshu-jingpin',1.02),
    ('青年','Chinese (Mandarin)_Gentle_Youth',1.0),
    ('淡雅','danya_xuejie',1.04),
    ('明快','male-qn-jingying-jingpin',1.0),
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
    demo = js("""let s=require('./src/js/script'),t=s.layoutScript({});console.log(JSON.stringify(['o1','o2','o3','o4','o5','o6','o7','o8','o9','o10'].map(k=>[k,t.cues[k].cap,t.cues[k].tts])))""")
    parts = json.loads(demo)
    first='--first' in sys.argv
    if first:
        old=next((D/'review').glob('script.zh.4fff3fa6*.md')).read_text('utf-8')
        parts=[]
        for k,t in re.findall(r'^\| (o[1-8]) \| ([^|]+) \|$',old,flags=re.M)[:8]:
            spoken=t.replace('第一行','第一航').replace('Athlon','athlon').replace('AMD','A M D').replace('2500+','两千五百加')
            parts.append([k,t,spoken])
        assert [c[0] for c in parts]==[f'o{i}' for i in range(1,9)]
    sample = ''.join(row[2] for row in parts)
    model = 'speech-2.8-hd'
    rows = []
    chosen = json.loads((D/'project.json').read_text('utf-8'))
    assert chosen['review']['selected']['voice']=='V1'
    assert voice[0][1:] == (chosen['tts']['voice']['zh'], chosen['tts']['speed']['zh'])
    for i,(name,vid,speed) in enumerate(voice if first else voice[:1],1):
        key=hashlib.sha256(f'{vid}|{model}|{speed}|{sample}'.encode()).hexdigest()[:16]
        raw = D/'out'/f'{key}.mp3'
        if not raw.exists():
            try:
                mm.synth(sample, 'zh',model,vid,speed,str(raw))
            except Exception as e:
                print('试听未生成',i,type(e).__name__,getattr(e,'code',''),flush=True)
                sys.exit(1)
        path = out/(('' if first else 'opening-')+f'v{i}.mp3')
        subprocess.run([ffmpeg,'-loglevel','error','-y','-i',str(raw),'-map_metadata','-1',
                        '-af','loudnorm=I=-17:TP=-2:LRA=8,apad=pad_dur=0.4','-ar','44100','-b:a','128k',str(path)],check=True)
        rows.append(dict(name=name,id=vid,speed=speed,file=path.name,engine='MiniMax '+model))
        print(path.name,flush=True)
    (D/('out/voices.json' if first else 'out/opening.json')).write_text(json.dumps(dict(samples=rows,cues=parts),ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':
    main()
