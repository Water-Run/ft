from pathlib import Path
import json
d=Path(__file__).resolve().parents[1]
x=json.loads((d/'research/lab/measurements.json').read_text('utf-8'))
assert round(float(x['cbr'][1])-float(x['cbr'][2]),2)==.13
assert x['modules']*2==x['cores']
(d/'src/js/data.js').write_bytes(('// 由 tools/gen_data.py 生成，不要手改。\nwindow.records = '+json.dumps(x,ensure_ascii=False)+';\n').encode())
