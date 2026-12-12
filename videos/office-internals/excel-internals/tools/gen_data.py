"""从本集已存的两次回显提取画面数据，生成过程不依赖 Office 或网络。"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
lab = root / 'research/lab'
obs = json.loads(next(lab.glob("out_01_*.json")).read_text(encoding="utf8"))
app = json.loads((lab / "out_02_desktop.json").read_text(encoding="utf8"))["results"]
original, edited = obs["original"], obs["edited"]
assert edited["total"] == app[1]["total"] and edited["cached"] == original["total"]
assert edited["formula"] == app[1]["formula"]
data = dict(rows=edited["rows"], formula=edited["formula"], saved=edited["cached"],
            result=int(app[1]["total"]), book=edited["file"], cells=edited["cells"],
            original=original["rows"], strings=original["table"], zero=obs["zero"]["cells"]["B1"])
assert data["zero"]["v"] == data["cells"]["A1"]["v"] == "0"
assert data["zero"]["type"] is None and data["cells"]["A1"]["type"] == "s"
text = json.dumps(data, ensure_ascii=False, indent=2)
(root / "src/js/data.js").write_text(
    "// 由 tools/gen_data.py 生成，不要手改。\n" + "globalThis.OFFICE = " + text + ";\n",
    encoding="utf8", newline="\n")
