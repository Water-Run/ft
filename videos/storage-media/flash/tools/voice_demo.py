# 配音候选试听（由 tools/voice_demo.js 调用，不直接运行）：按 job.json 逐句合成，再把一个音色的各句拼成一段。
# 合成走 kit/tools/minimax_tts.py（与全片配音同一个接口）；密钥只放在请求头里，不打印、不写盘。
import hashlib, json, os, subprocess, sys, time, wave
import numpy as np

KIT_TOOLS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "kit", "tools"))
sys.path.insert(0, KIT_TOOLS)
import minimax_tts  # noqa: E402

SR = 32000


def ffmpeg():
    return os.environ.get("LVS_FFMPEG") or "ffmpeg"


def pcm(path):
    r = subprocess.run([ffmpeg(), "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg: " + r.stderr.decode("utf-8", "ignore")[:200])
    return np.frombuffer(r.stdout, dtype="<i2")


def main():
    job = json.load(open(sys.argv[1], encoding="utf-8"))
    manifest = []
    for n, it in enumerate(job["items"], 1):
        sentences = it["text"].split("\n")
        parts = []
        for i, text in enumerate(sentences):
            key = hashlib.sha1("|".join([job["model"], it["id"], str(job["speed"]), text]).encode("utf-8")).hexdigest()[:16]
            mp3 = os.path.join(job["cache"], key + ".mp3")
            if not os.path.exists(mp3):
                for attempt in range(5):
                    try:
                        minimax_tts.synth(text, job["lang"], job["model"], it["id"], job["speed"], mp3)
                        break
                    except SystemExit:
                        raise
                    except Exception as e:                      # 只打印错误摘要；密钥不在异常文本里
                        print("retry", it["id"], str(e)[:160], flush=True)
                        if attempt == 4:
                            raise
                        time.sleep(2 * (attempt + 1))
                time.sleep(0.6)
            parts.append(pcm(mp3))
            if i < len(sentences) - 1:
                parts.append(np.zeros(int(SR * job["gap"]), dtype="<i2"))
        x = np.concatenate(parts)
        wav = os.path.join(job["cache"], "voice_%d.wav" % n)
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(x.tobytes())
        dst = os.path.join(job["out"], "voice_%d.mp3" % n)
        subprocess.run([ffmpeg(), "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "128k", dst], check=True)
        secs = round(len(x) / SR, 2)
        manifest.append({"n": n, "id": it["id"], "label": it["label"], "note": it.get("note", ""), "file": "voice_%d.mp3" % n, "seconds": secs})
        print("■ %d %s（%s）  %.1f 秒" % (n, it["label"], it["id"], secs), flush=True)
    json.dump({"model": job["model"], "speed": job["speed"], "cues": job["cues"], "caps": job["caps"], "voices": manifest},
              open(os.path.join(job["out"], "voices.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
