"""从本集已存的两次回显提取画面数据，生成过程不依赖 Office 或网络。"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
lab = root / 'research/lab'
obs = json.loads(next(lab.glob("out_01_*.json")).read_text(encoding="utf8"))
app = json.loads((lab / "out_02_desktop.json").read_text(encoding="utf8"))["results"]
assert [x['index'] for x in obs['labels']] == [0, 0]
assert all(row[0] == obs['sst']['text'] == app[0]['a1'] for row in obs['rows'])
data = {k: obs[k] for k in ['book', 'rows', 'format', 'labels', 'sst']}
data['stream'] = obs['streams'][0][0]
data['count'] = len(obs['labels'])
data['signature'] = obs['files'][0]['signature']
data['newBook'] = obs['files'][1]['name']
data['parts'] = [name for name in obs['parts'] if name.endswith(('/workbook.xml','/sheet1.xml'))]
for item in data['labels']:
    raw = bytes.fromhex(item['hex'])
    assert int.from_bytes(raw[2:4], 'little') == len(raw) - 4 == item['length']
    assert int.from_bytes(raw[4:6], 'little') == item['row']
    assert int.from_bytes(raw[6:8], 'little') == item['col']
    assert int.from_bytes(raw[8:10], 'little') == item['style']
    assert int.from_bytes(raw[-4:], 'little') == item['index']
raw_text = bytes.fromhex(data['sst']['hex'])[11:]
assert raw_text.decode('utf-16-le') == data['sst']['text']
data['encoded'] = raw_text.hex(' ').upper()
text = json.dumps(data, ensure_ascii=False, indent=2)
(root / "src/js/data.js").write_text(
    "// 由 tools/gen_data.py 生成，不要手改。\n" + "globalThis.OFFICE = " + text + ";\n",
    encoding="utf8", newline="\n")
