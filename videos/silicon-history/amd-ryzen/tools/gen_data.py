from pathlib import Path
import json
d=Path(__file__).resolve().parents[1]
x=json.loads((d/'research/lab/measurements.json').read_text('utf-8'))
x['total']=x['l3']+x['additional']
assert sum(x['chiplets'])==12 and x['total']==96
(d/'src/js/data.js').write_bytes(('// 由 tools/gen_data.py 生成，不要手改。\nwindow.records = '+json.dumps(x,ensure_ascii=False)+';\n').encode())
