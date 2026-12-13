"""从浏览器收到的实际事件提取落点和状态。"""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
lab = root / "research" / "lab"
raw = json.loads((lab / "out_01_click.json").read_text(encoding="utf-8"))
assert raw["actions"] == json.loads((lab / "positions.json").read_text(encoding="utf-8"))
assert raw["env"]["deviceScaleFactor"] == 1
data = {"width": raw["env"]["width"], "height": raw["env"]["height"]}
for scene, action, target, saved in [
    ("hit", "first", "button", True), ("miss", "first", "p", False),
    ("retry", "updated", "button", True), ("undo", "updated", "button", False)
]:
    state = raw[scene]
    x, y = raw["actions"][action]
    assert state["events"] == [[e, x, y, target] for e in ("mousedown", "mouseup", "click")]
    assert state["pressed"] is saved
    data[scene] = dict(x=x, y=y, label=state["label"], saved=saved, target=target)
assert data["hit"]["x"] == data["retry"]["x"]
data["dy"] = data["retry"]["y"] - data["hit"]["y"]
paint = json.loads((lab / "out_00_paint.json").read_text(encoding="utf-8"))
assert paint["drag"] == json.loads((lab / "wing.json").read_text(encoding="utf-8"))
viewport = [paint["env"]["width"], paint["env"]["height"]]
factor = [v / s for v, s in zip(viewport, paint["screen"])]
assert factor == [2, 2] and paint["env"]["deviceScaleFactor"] == 1
assert paint["points"] == [[x * factor[0], y * factor[1]] for x, y in paint["drag"]]
assert paint["coverage"]["spill"] == paint["coverage"]["missed"] == 0
assert paint["coverage"]["wing"] == paint["coverage"]["selected"] > 5000
assert len(paint["drag"]) == 13 and paint["drag"][0] == paint["drag"][-1]
for key, route in [("events", paint["points"]), ("unscaled", paint["drag"])]:
    events = paint[key]
    assert [e["event"] for e in events] == ["mousemove", "mousedown"] + ["mousemove"]*12 + ["mouseup"]
    assert [e["buttons"] for e in events] == [0] + [1]*13 + [0]
    assert [[e["x"], e["y"]] for e in events[1:-1]] == route
    for e in events:
        assert e["local"] == [e["x"]-paint["offset"][0], e["y"]-paint["offset"][1]]
undo = paint["undo"]
assert undo["point"] == [v * f for v, f in zip(undo["undoAt"], factor)]
assert undo["changed"] and undo["restored"]
assert undo["clicked"] == [dict(event=e, x=undo["point"][0], y=undo["point"][1], button=0, target="undo")
                           for e in ("mousedown", "mouseup", "click")]
board = {k: paint[k] for k in ["screen", "offset", "drag", "points", "events", "unscaled", "undo", "coverage"]}
board.update(viewport=viewport, factor=factor, moveCount=len(paint["events"])-3)
target = root / "src/js/data.js"
target.write_text("// 由 tools/gen_data.py 从实验回显生成，不要手改。\n"
                  "const GALLERY = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
                  "const BOARD = " + json.dumps(board, ensure_ascii=False, separators=(",", ":")) + ";\n"
                  "if (typeof module !== 'undefined') module.exports = {GALLERY, BOARD};\n",
                  encoding="utf-8", newline="\n")
