"""从本集已存的两次回显提取画面数据，生成过程不依赖 Office 或网络。"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
lab = root / 'research/lab'
obs = json.loads(next(lab.glob("out_01_*.json")).read_text(encoding="utf8"))
app = json.loads((lab / "out_02_desktop.json").read_text(encoding="utf8"))["results"]
assert all("".join(run["text"] for run in item["runs"]) == obs["before"]["paragraph"] for item in app)
assert app[1]["runs"][1]["rgb"] == obs["changed"]["color"]
assert app[2]["runs"][1]["rgb"] == obs["direct"]["runs"][1]["direct"]
data = dict(title=obs["before"]["paragraph"], style=obs["before"]["style"],
            versions=app, count=len(obs["before"]["runs"]))
text = json.dumps(data, ensure_ascii=False, indent=2)
(root / "src/js/data.js").write_text(
    "// 由 tools/gen_data.py 生成，不要手改。\n" + "globalThis.OFFICE = " + text + ";\n",
    encoding="utf8", newline="\n")
