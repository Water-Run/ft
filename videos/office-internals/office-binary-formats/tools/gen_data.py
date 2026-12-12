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
text = json.dumps(data, ensure_ascii=False, indent=2)
(root / "src/js/data.js").write_text(
    "// 由 tools/gen_data.py 生成，不要手改。\n" + "globalThis.OFFICE = " + text + ";\n",
    encoding="utf8", newline="\n")
