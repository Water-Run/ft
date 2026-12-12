"""本地文案交接包和联审包。仅收录当前稿本与复现联审所需的源文件。"""
import json
import sys
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
D=Path(__file__).resolve().parents[1]
REPO=D.parents[2]
ROOT=D/'out'
slugs=['amd-early','amd-bulldozer-era','amd-ryzen']
def package(full):
    dest=ROOT/('AMD-三期联审与源码.zip' if full else 'AMD-文案交接.zip')
    with ZipFile(dest,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        z.write(D/'review/HANDOFF.md','00-接稿说明.md')
        for name in ('AMD-三期连读稿.md','AMD-两处接续.md'):
            z.write(ROOT/'audition'/name,name)
        z.write(REPO/'LICENSE','LICENSE')
        if full:
            z.write(ROOT/'audition/index.html','index.html')
            z.write(ROOT/'plates3.jpg','三期关键帧.jpg')
        for i,slug in enumerate(slugs):
            folder=D.parent/slug
            digest=json.loads((folder/'review/approval.json').read_text('utf8'))['languages']['zh']['content_sha256']
            files=['project.json','src/js/script.js','research/FACTS.md','review/script.zh.'+digest+'.md']
            if full:
                files+=['README.md','research/MATERIALS.md','research/photos.json','src/js/data.js','review/approval.json','review/NOTES.md','review/lessons.json','tools/gen_data.py','tools/photos.py','tools/music.py']
                files+=['research/lab/'+name for name in (['01_records.py','computerbase.txt','out_01_records.json'] if not i else ['measurements.json'])]
                if not i:
                    files+=['tools/'+s for s in ['album.py','ensemble.py','auditions.py','fonts.py','reading.cjs','trilogy.cjs','test-collection.cjs','pack_review.py']]
                    files+=['src/design/'+s for s in ['frames.css','frames.js','fossil.js','series.js','trilogy.css','trilogy.html','trilogy.js']]
                    files+=['review/HANDOFF.md']
            for name in files:
                f=folder/name
                z.write(f,f.relative_to(REPO).as_posix() if full else f'{i+1:02}-{slug}/'+name)
    with ZipFile(dest) as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(set(z.namelist()))
        print(dest.name,dest.stat().st_size,len(z.namelist()))
if __name__=='__main__':
    package(False)
    if '--text' not in sys.argv:
        package(True)
