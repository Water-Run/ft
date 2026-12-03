"""只合成审片用的同段样声；正文仍走仓库的人工确认流程。"""
import hashlib
import json
import os
from pathlib import Path
import sys
import subprocess

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT.parents[2] / "kit" / "tools"))
import minimax_tts

def build(text, settings, output):
    for i, (voice, _) in enumerate(settings["voices"], 1):
        params = [settings["model"], voice, settings["speed"], text]
        key = hashlib.sha256(json.dumps(params, ensure_ascii=False).encode()).hexdigest()[:12]
        target = output / f"v{i}-{key}.mp3"
        if not target.exists():
            temp = target.with_suffix(".part")
            minimax_tts.synth(text, "zh", settings["model"], voice, settings["speed"], str(temp))
            os.replace(temp, target)
        # 用同一综合响度比较音色，保留原始服务返回，供复核和重做。
        matched = target.with_name(target.stem + "-18LUFS.mp3")
        if not matched.exists():
            temp = matched.with_suffix(".part")
            subprocess.run([os.environ.get("LVS_FFMPEG") or "ffmpeg", "-hide_banner", "-loglevel", "error",
                            "-y", "-i", str(target), "-af", "loudnorm=I=-18:TP=-1.5:LRA=7",
                            "-ar", "32000", "-codec:a", "libmp3lame", "-b:a", "128k", "-f", "mp3", str(temp)], check=True)
            os.replace(temp, matched)
        print(matched.name, flush=True)

if __name__ == "__main__":
    folder = PROJECT / "out" / "audition" / "media"
    folder.mkdir(parents=True, exist_ok=True)
    options = json.loads((PROJECT / "src/design/options.json").read_text(encoding="utf-8"))
    build(sys.stdin.buffer.read().decode("utf-8").strip(), options, folder)
