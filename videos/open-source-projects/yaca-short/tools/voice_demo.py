# 配音候选试听：用本片的同一组代表句，给几个候选音色各合成一遍，供策划者一次选定。
# 由 tools/audition.js 调用：python tools/voice_demo.py <payload.json>
# payload: { "voices": [{id, name}], "texts": [{id, text}] }
# 产物：out/audition/voice/<音色>__<句号>.mp3 与 out/audition/voice/manifest.json（时长、字数、语速）
# 密钥取 MINIMAX_API_KEY 或 kit/local/minimax-tts.md；接口地址取 LVS_MINIMAX_BASE。
import json, os, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "kit", "tools"))
os.environ.setdefault("LVS_REPO", REPO)
import minimax_tts

if not os.environ.get("LVS_FFPROBE"):                 # 量已有试听文件的时长用
    for cand in (os.path.join(REPO, "assets", "ffmpeg", "bin", "ffprobe.exe"),
                 os.path.join(REPO, "assets", "ffmpeg", "bin", "ffprobe"),
                 "ffprobe"):
        if os.path.exists(cand) or cand == "ffprobe":
            os.environ["LVS_FFPROBE"] = cand
            break

VIDEO = os.path.join(REPO, "videos", "open-source-projects", "yaca-short")
OUT = os.path.join(VIDEO, "out", "audition", "voice")
os.makedirs(OUT, exist_ok=True)

payload = json.load(open(sys.argv[1], encoding="utf-8"))
MODEL = "speech-2.8-hd"
SPEED = 1.05
rows = []
for voice in payload["voices"]:
    for line in payload["texts"]:
        path = os.path.join(OUT, "%s__%s.mp3" % (voice["id"].replace(" ", "_").replace("/", "_"), line["id"]))
        try:
            if os.path.exists(path):                 # 已有就复用：在线服务的输出会变，试听不必每次重合成
                d = minimax_tts.probe_seconds(path) or 0.0
                words = None
            else:
                d, words = minimax_tts.synth(line["text"], "zh", MODEL, voice["id"], SPEED, path)
        except Exception as e:
            rows.append({"voice": voice["id"], "name": voice.get("name", voice["id"]), "id": line["id"], "ok": False, "error": str(e)[:160]})
            continue
        han = sum(1 for ch in line["text"] if "\u4e00" <= ch <= "\u9fff")
        rows.append({"voice": voice["id"], "name": voice.get("name", voice["id"]), "id": line["id"], "ok": True,
                     "file": os.path.relpath(path, os.path.join(VIDEO, "out", "audition")).replace("\\", "/"),
                     "seconds": d, "chars": han, "cps": round(han / d, 2) if d else 0, "text": line["text"]})
json.dump(rows, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for r in rows:
    if r["ok"]:
        print("%-34s %-4s %5.2fs  %4.1f 字/秒" % (r["voice"], r["id"], r["seconds"], r["cps"]))
    else:
        print("%-34s %-4s 失败：%s" % (r["voice"], r["id"], r["error"]))
