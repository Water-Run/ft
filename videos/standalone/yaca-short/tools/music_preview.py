# 把本片配乐渲染成一段可试听的 WAV（不混旁白）。
# 由 tools/audition.js 调用：python tools/music_preview.py <timeline.json>
# timeline.json 由审片页工具写出：{ total, scenes: [{id,start,end}], cues: {句号: {scene,start,d}} }
# 产物：out/audition/music/score.wav
import importlib.util, json, os, sys, wave
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
VIDEO = os.path.join(REPO, "videos", "standalone", "yaca-short")
OUT = os.path.join(VIDEO, "out", "audition", "music")
os.makedirs(OUT, exist_ok=True)
SR = 48000

spec = importlib.util.spec_from_file_location("yaca_short_music", os.path.join(VIDEO, "tools", "music.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

tl = json.load(open(sys.argv[1], encoding="utf-8"))
data = mod.compose({"sr": SR, "n": int(SR * tl["total"]), "total": tl["total"], "scenes": tl["scenes"], "cues": tl["cues"], "audio": {}, "lang": "zh"})
data = np.asarray(data)
if data.shape[0] == 2 and data.ndim == 2:
    data = data.T                                            # (2, N) → (N, 2)，写 WAV 用
peak = float(np.max(np.abs(data))) or 1.0
data = data / peak * 0.5
pcm = (np.clip(data, -1, 1) * 32767).astype("<i2")
path = os.path.join(OUT, "score.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("配乐全曲：%.1f 秒 → %s" % (tl["total"], path))
