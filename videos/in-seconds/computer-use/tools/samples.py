"""联审只合成 b1–b3 同一段，不写全片音轨或 timing。"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
repo = root.parents[2]
sys.path.insert(0, str(repo / "kit/tools"))
config = repo / "kit/config.local.json"
if config.exists():
    local = json.loads(config.read_text(encoding="utf-8"))
    os.environ.setdefault("LVS_MINIMAX_BASE", local.get("minimax_base", ""))
import minimax_tts

out = root / "out/audition"
out.mkdir(parents=True, exist_ok=True)
sample = subprocess.check_output([
    "node", "-e",
    "const s=require('./src/js/script'), t=s.layoutScript({});"
    "process.stdout.write(['b1','b2','b3'].map(id=>t.cues[id].tts).join(''))"
], cwd=root, encoding="utf-8")
model, speed = "speech-2.8-hd", 1.06
rows = []
for i, (label, suffix) in enumerate([
    ("温和青年", "Gentle_Youth"),
    ("清亮女声", "Crisp_Girl"),
    ("沉稳男声", "Southern_Young_Man"),
    ("明快女声", "Sweet_Lady"),
    ("平实男声", "Sincere_Adult"),
], 1):
    voice = "Chinese (Mandarin)_" + suffix
    key = hashlib.sha256(f"{sample}|{model}|{speed}|{voice}".encode()).hexdigest()[:10]
    filename = f"v{i}-{key}.mp3"
    path = out / filename
    if not path.is_file():
        try:
            minimax_tts.synth(sample, "zh", model, voice, speed, path)
        except Exception as exc:
            print(f"V{i} {type(exc).__name__} {getattr(exc,'code','')}", flush=True)
            continue
    print(f"V{i} {suffix} {path.stat().st_size}", flush=True)
    rows.append(dict(id=f"V{i}", name=label, voice=voice, src=filename))

if len(rows) != 5:
    sys.exit("未备齐五份试听，未更新清单")
(out / "voices.json").write_text(json.dumps(dict(sample=sample, model=model, speed=speed, rows=rows),
    ensure_ascii=False, indent=2), encoding="utf-8")
