# 通过矩阵 TTS（mcode-tools 连接器，扣 MCode 积分）合成 MiniMax Warm_Bestie 旁白，并写成仓库标准配音缓存。
# 用于 MiniMax 平台 API Token Plan 报 2056 上限时；不修改 kit/。词边界由引擎在无 words 时按比例回退，不伪造时间戳。
# 用法：在仓库根目录运行 .venv/Scripts/python.exe videos/open-source-projects/dshu-android/tools/tts_matrix.py
import hashlib, json, os, re, subprocess, sys
from pathlib import Path

import requests

REPO = Path(__file__).resolve().parents[4]
VIDEO = Path(__file__).resolve().parent.parent
LANG = "zh"
VOICE = os.environ.get("MATRIX_VOICE", "Chinese (Mandarin)_Warm_Bestie")
SPEED = os.environ.get("MATRIX_SPEED", "1.1")
BATCH = int(os.environ.get("MATRIX_BATCH", "8"))
BAT = os.environ.get("MCODE_TOOLS_CMD") or str(Path.home() / ".minimax" / "bin" / "mcode-tools-cn.cmd")

os.environ.setdefault("LVS_VIDEO", str(VIDEO))
os.environ["LVS_LANG"] = LANG
os.environ["VLANG"] = LANG
sys.path.insert(0, str(REPO / "kit" / "tools"))

os.chdir(REPO)
spec = subprocess.run(
    ["node", "-e", "process.env.VLANG='zh'; const s=require('./videos/open-source-projects/dshu-android/src/js/script.js'); process.stdout.write(JSON.stringify(s.SCRIPT.flatMap(sc=>sc.cues).filter(c=>c[1]).map(c=>({id:c[0], text:s.ttsText(c)}))));"],
    cwd=REPO, capture_output=True, text=True, encoding="utf-8", check=True,
)
cues = json.loads(spec.stdout)

aud = VIDEO / "audio" / LANG
out_dir = aud / "cues"
out_dir.mkdir(parents=True, exist_ok=True)
(VIDEO / "build").mkdir(exist_ok=True)
(VIDEO / "build" / f"cues.{LANG}.json").write_text(
    json.dumps([{"id": c["id"], "tts": c["text"]} for c in cues], ensure_ascii=False, indent=1), encoding="utf-8"
)

cache_path = aud / "cache.json"
cache = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.exists() else {}
FFMPEG = REPO / "assets" / "ffmpeg" / "bin" / "ffmpeg.exe"
FFPROBE = REPO / "assets" / "ffmpeg" / "bin" / "ffprobe.exe"

def cache_key(text):
    return hashlib.sha1(f"minimax-matrix|{VOICE}|{SPEED}|{text}".encode("utf-8")).hexdigest()

def real_duration(p):
    r = subprocess.run([str(FFPROBE), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True, encoding="utf-8", check=True)
    return float(r.stdout.strip())

def speech_duration(p):
    real = real_duration(p)
    r = subprocess.run([str(FFMPEG), "-hide_banner", "-nostats", "-i", str(p), "-af", "silencedetect=n=-45dB:d=0.12", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r.stderr or "")]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r.stderr or "")]
    end_speech = real
    for s in reversed(starts):
        matching_end = next((e for e in reversed(ends) if e >= s), None)
        if matching_end is None or matching_end >= real - 0.04:
            if s > real * 0.25:
                end_speech = s
        break
    return round(min(real, end_speech + 0.12), 3)

def run_matrix(tool, payload):
    tmp_args = out_dir / f"_matrix_args_{os.getpid()}.json"
    tmp_args.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    try:
        r = subprocess.run(["cmd.exe", "/d", "/c", BAT, "connector", "call", tool, "--args-file", str(tmp_args)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
    finally:
        tmp_args.unlink(missing_ok=True)
    text = r.stdout or ""
    i, j = text.find("{"), text.rfind("}")
    if r.returncode != 0 or i < 0 or j <= i:
        raise RuntimeError(f"mcode-tools {tool} failed rc={r.returncode}: {(r.stderr or r.stdout)[-300:]}")
    return json.loads(text[i:j + 1])

def download(node_id, dst):
    r = subprocess.run(["cmd.exe", "/d", "/c", BAT, "get_asset_url", str(node_id)], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
    text = r.stdout or ""
    i, j = text.find("{"), text.rfind("}")
    if r.returncode != 0 or i < 0 or j <= i:
        raise RuntimeError(f"get_asset_url failed for {node_id}")
    url = json.loads(text[i:j + 1])["download_url"]
    s = requests.Session()
    s.trust_env = False
    resp = s.get(url, timeout=120)
    if resp.status_code != 200:
        raise RuntimeError(f"download status {resp.status_code} for {node_id}")
    dst.write_bytes(resp.content)

todo = [c for c in cues if cache.get(c["id"], {}).get("key") != cache_key(c["text"]) or not (out_dir / f"{c['id']}.mp3").exists()]
print(f"matrix TTS: total {len(cues)}, cached {len(cues) - len(todo)}, to synth {len(todo)}, voice={VOICE} speed={SPEED}", flush=True)

for start in range(0, len(todo), BATCH):
    chunk = todo[start:start + BATCH]
    payload = {"requests": [{"text": c["text"], "voice_id": VOICE, "speed": float(SPEED), "output_file": f"{c['id']}.mp3"} for c in chunk]}
    j = None
    for attempt in range(3):
        try:
            j = run_matrix("connector__matrix__batch_text_to_audio", payload)
            if j.get("code") == 0 and j.get("total_success") == len(chunk):
                break
        except Exception as e:
            print(f"batch retry {start} attempt {attempt}: {e}", flush=True)
            j = None
        else:
            raise RuntimeError(f"batch partial failure: {j.get('failed_items')}")
    if not j:
        raise RuntimeError(f"batch starting at {start} failed after retries")
    by_name = {}
    for it in j["success_items"]:
        norm = it["file_name"][:-4].split(" (")[0] + ".mp3"
        if norm in by_name:
            raise RuntimeError(f"duplicate normalized filename {norm}")
        by_name[norm] = it
    for c in chunk:
        it = by_name.get(f"{c['id']}.mp3")
        if not it:
            raise RuntimeError(f"missing success item for {c['id']}: {j.get('success_items')}")
        mp3 = out_dir / f"{c['id']}.mp3"
        download(it["node_id"], mp3)
        d = speech_duration(mp3)
        cache[c["id"]] = {"key": cache_key(c["text"]), "d": d, "words": None, "text": c["text"]}
    cache_path.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
    print(f"batch {start // BATCH + 1}: synthesized {len(chunk)} cues", flush=True)

valid_ids = {c["id"] for c in cues}
for k in list(cache):
    if k not in valid_ids:
        cache.pop(k, None)
        (out_dir / f"{k}.mp3").unlink(missing_ok=True)
cache_path.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
dur = {c["id"]: {"d": cache[c["id"]]["d"], "words": cache[c["id"]]["words"]} for c in cues}
(aud / "dur.json").write_text(json.dumps(dur, ensure_ascii=False), encoding="utf-8")
lang_json = json.dumps(LANG)
dur_json = json.dumps(dur, ensure_ascii=False)
(VIDEO / "src" / "js" / f"timing.{LANG}.js").write_text(
    f"// 由 tools/tts_matrix.py（矩阵 TTS 通道）生成：每句旁白的实测时长；矩阵接口不返回逐字时间戳，words 为 null 由引擎按比例回退。\n"
    f"window.DUR_ALL = window.DUR_ALL || {{}};\nwindow.DUR_ALL[{lang_json}] = {dur_json};\n"
    f"window.DUR = window.DUR || window.DUR_ALL[{lang_json}];\n",
    encoding="utf-8",
)
speech_sum = sum(v["d"] for v in dur.values())
print(f"done: cues={len(dur)} speech={speech_sum:.1f}s", flush=True)
