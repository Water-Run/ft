"""为可离线携带的审片单文件打包 OFL 字体子集。"""
from pathlib import Path
import sys,json,requests
D=Path(__file__).resolve().parents[1]
root=D.parents[2]
sys.path.insert(0,str(D/'build/package'))
from fontTools.ttLib import TTFont
from fontTools import subset

manifest=json.loads((root/'kit/assets.json').read_text('utf-8'))['fonts']
out=D/'out/subset'
out.mkdir(parents=True,exist_ok=True)
corpus=''.join(chr(i) for i in range(32,127))+'　。、《》？“”‘’，…·（）→↗—～：＋×℃／'
for d in ('amd-early','amd-bulldozer-era','amd-ryzen'):
    for file in ('src/js/script.js','project.json','research/photos.json','research/FACTS.md'):
        corpus+=(D.parent/d/file).read_text('utf8')
for f in [D/'tools/build.cjs',D/'tools/trilogy.cjs',*list((D/'src/design').glob('*'))]:
    if f.is_file(): corpus+=f.read_text('utf8')
for f in manifest[:4]:
    name=Path(f['file']).stem
    face=TTFont(root/'assets/fonts'/f['file'])
    licenseFile=out/(name+'.txt')
    if not licenseFile.exists():
        r=requests.get(f['url'].rsplit('/',1)[0]+'/OFL.txt',timeout=30)
        if r.status_code!=200 or b'SIL OPEN FONT LICENSE' not in r.content:raise ValueError(name)
        licenseFile.write_bytes(r.content)
    opt=subset.Options()
    opt.name_IDs+= [13,14]
    ss=subset.Subsetter(options=opt)
    ss.populate(text=corpus)
    ss.subset(face)
    face.flavor='woff2'
    face.save(out/(name+'.woff2'))
    print(name,flush=True)
