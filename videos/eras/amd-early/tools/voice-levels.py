"""在混音之前找出极静或峰值异常的原始语句。只筛候选，不能代替回听。"""
from pathlib import Path
import subprocess as sp
import json
import numpy as np
folder=Path(__file__).resolve().parents[1]
ff=sp.check_output(['node','-e',"console.log(require('../../../kit/tools/lib').FFMPEG())"],cwd=folder).decode().strip()
cues=json.loads((folder/'build/cues.zh.json').read_text('utf8'))
def db(x):
    return 20*np.log10(max(1e-8,x))
def levels(cid):
    p=folder/'audio/zh/cues'/(cid+'.mp3')
    data=sp.check_output([ff,'-v','error','-i',str(p),'-f','f32le','-ac','1','-ar','16000','-'])
    y=np.frombuffer(data,dtype='<f4')
    if not len(y): raise ValueError(cid)
    return float(db(np.mean(y*y)**.5)),float(db(abs(y).max()))
if __name__=='__main__':
    items=sorted((levels(c['id']),c['id']) for c in cues)
    median=np.median([s[0] for s,k in items])
    print(len(items),'cues. median dB',round(median,1))
    unusual=[(s,k) for s,k in items if s[0]<median-10 or s[1]>=-.2]
    for s,k in (unusual or items[:4]):
        print(k,'RMS / peak dB',round(s[0],2),round(s[1],2))
    if unusual: print('检查以上语句的原始音轨。')
