# 对矩阵 TTS 合成的 96 句旁白逐句做 Whisper small 回听（ffmpeg 解码 PCM，避开 PyAV metadata_errors 兼容问题）。
# 在仓库根目录运行：.venv/Scripts/python.exe videos/open-source-projects/dshu-android/research/lab/06_whisper_cues.py
import json, subprocess
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

VIDEO = Path(__file__).resolve().parents[2]
REPO = VIDEO.parents[2]
FFMPEG = REPO / "assets" / "ffmpeg" / "bin" / "ffmpeg.exe"
dur = json.loads((VIDEO / "audio" / "zh" / "dur.json").read_text(encoding="utf-8"))
cache = json.loads((VIDEO / "audio" / "zh" / "cache.json").read_text(encoding="utf-8"))
model = WhisperModel(str(REPO / "assets" / "whisper" / "fw-small"), device="cpu", compute_type="int8", cpu_threads=4)

lines, report = [], {}
for cid, meta in dur.items():
    raw = subprocess.run(
        [str(FFMPEG), "-v", "error", "-i", str(VIDEO / "audio" / "zh" / "cues" / f"{cid}.mp3"), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
        capture_output=True, check=True,
    ).stdout
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    segs, _ = model.transcribe(audio, language="zh", beam_size=3)
    txt = "".join(s.text for s in segs)
    report[cid] = {"tts": cache[cid]["text"], "asr": txt, "d": meta["d"]}
    lines.append(f"{cid} ({meta['d']:.2f}s)\n  TTS: {cache[cid]['text']}\n  ASR: {txt}")

(VIDEO / "research" / "lab" / "06_whisper_cues.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
text = "\n".join(lines) + "\n"
(VIDEO / "research" / "lab" / "out_06_whisper_cues.txt").write_text(text, encoding="utf-8", newline="\n")
print(text)
