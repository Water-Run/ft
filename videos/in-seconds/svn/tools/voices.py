"""仅做审片页开场三句的音色对比。全片配音另走 kit/tools/tts.js。"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[2]
OUT = ROOT / "out" / "audition"
CACHE = ROOT / "audio" / "audition"
sys.path.insert(0, str(REPO / "kit" / "tools"))
local = REPO / "kit" / "config.local.json"
if local.exists():
    os.environ.setdefault("LVS_MINIMAX_BASE", os.getenv("MINIMAX_BASE") or
                          json.loads(local.read_text(encoding="utf8")).get("minimax_base", ""))
import minimax_tts

MODEL = "speech-2.8-hd"
SPEED = 1.06
VOICES = [
    ("清朗男声", "Chinese (Mandarin)_Gentle_Youth"),
    ("沉稳女声", "female-chengshu-jingpin"),
    ("平实男声", "Chinese (Mandarin)_Sincere_Adult"),
    ("轻快女声", "Chinese (Mandarin)_Crisp_Girl"),
    ("明快男声", "male-qn-jingying-jingpin"),
]


def node(js):
    return json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify({js}))"],
                                              cwd=ROOT, encoding="utf8", env={**os.environ, "VLANG": "zh"}))


def main():
    CACHE.mkdir(exist_ok=True, parents=True)
    OUT.mkdir(exist_ok=True, parents=True)
    cues = node("require('./src/js/script.js').layoutScript({}).cues")
    ids = ["o1", "o2", "o3"]
    assert all(cues[k]["scene"] == "open" for k in ids)
    text = "".join(cues[k]["tts"] for k in ids)
    if len(text) > 90:
        raise ValueError("试听只取开场短段")
    ff, probe = node("(()=>{const k=require('../../../kit/tools/lib');return [k.FFMPEG(),k.FFPROBE()]})()")
    os.environ["LVS_FFPROBE"] = probe
    entries = []
    for i, (name, voice) in enumerate(VOICES, 1):
        key = hashlib.sha256(f"{MODEL}:{voice}:{SPEED}:{text}".encode()).hexdigest()[:16]
        path = CACHE / f"{key}.mp3"
        if not path.exists():
            for attempt in range(7):
                try:
                    minimax_tts.synth(text, "zh", MODEL, voice, SPEED, str(path))
                    break
                except Exception as e:
                    print(name, type(e).__name__, getattr(e, "code", ""), flush=True)
                    if attempt == 6:
                        raise SystemExit("试听生成失败")
                    time.sleep(25 if getattr(e, "code", None) == 1002 else 4 + attempt * 3)
        fn = f"v{i}.mp3"
        subprocess.run([ff, "-v", "error", "-y", "-i", str(path), "-af", "loudnorm=I=-18:TP=-2:LRA=8",
                        "-ar", "32000", "-b:a", "128k", str(OUT / fn)], check=True)
        duration = minimax_tts.probe_seconds(str(OUT / fn))
        print(fn, voice, duration, flush=True)
        entries.append(dict(name=name, voice=voice, file=fn, seconds=duration))
    (OUT / "voices.json").write_text(json.dumps(dict(model=MODEL, speed=SPEED, cues=ids, tts=text,
                                                     entries=entries), ensure_ascii=False, indent=2) + "\n",
                                     encoding="utf8")


if __name__ == "__main__":
    main()
