# 配音候选试听（由 tools/voice_demo.js 调用，不直接运行）：按 job.json 逐句合成，再把一个音色的各句拼成一段。
# 合成走 kit/tools/minimax_tts.py（与全片配音同一个接口）；密钥只放在请求头里，不打印、不写盘。
# 拼好的各段按响度对齐到 −21 LUFS（固定增益 + 限幅），候选之间比较时不会先听到音量差。
import hashlib, json, os, re, subprocess, sys, time, wave
import numpy as np

KIT_TOOLS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "kit", "tools"))
sys.path.insert(0, KIT_TOOLS)
import minimax_tts  # noqa: E402

SR = 32000
TARGET_LUFS = -21.0      # 试听样本统一到的综合响度（与混音里旁白的对齐电平一致）
PEAK_DB = -1.0           # 编码后真峰值的上限


def ffmpeg():
    return os.environ.get("LVS_FFMPEG") or "ffmpeg"


def pcm(path):
    r = subprocess.run([ffmpeg(), "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg: " + r.stderr.decode("utf-8", "ignore")[:200])
    return np.frombuffer(r.stdout, dtype="<i2")


def loudness(path):
    """用 ffmpeg ebur128 量综合响度（LUFS）与真峰值（dBFS）。"""
    r = subprocess.run([ffmpeg(), "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, errors="replace")
    s = r.stderr[r.stderr.rfind("Summary:"):]
    i, p = re.search(r"I:\s+(-?[\d.]+) LUFS", s), re.search(r"Peak:\s+(-?[\d.]+) dBFS", s)
    if not i or not p:
        raise RuntimeError("量不到响度：" + path)
    return float(i.group(1)), float(p.group(1))


def encode_aligned(wav, dst):
    """固定增益 + 限幅后编码（单遍 loudnorm 会抽动，不用）：响度对齐到 TARGET_LUFS，真峰值不超过 PEAK_DB。
    增益按拼接后的 wav 实测；限幅会略降响度、编码也会带来偏差，所以在编码后的 mp3 上再量一次，按差值修正。"""
    i0, _ = loudness(wav)
    gain, limit = TARGET_LUFS - i0, PEAK_DB - 0.5
    for _ in range(4):
        af = "volume=%.2fdB,alimiter=limit=%.3f:level=disabled:attack=5:release=80" % (gain, 10 ** (limit / 20))
        subprocess.run([ffmpeg(), "-v", "error", "-y", "-i", wav, "-af", af, "-c:a", "libmp3lame", "-b:a", "128k", dst], check=True)
        i1, tp = loudness(dst)
        if abs(i1 - TARGET_LUFS) <= 0.3 and tp <= PEAK_DB:
            break
        if abs(i1 - TARGET_LUFS) > 0.3:
            gain += TARGET_LUFS - i1
        if tp > PEAK_DB:
            limit -= tp - PEAK_DB + 0.2
    return i1, tp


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
        lufs, peak = encode_aligned(wav, dst)
        secs = round(len(x) / SR, 2)
        manifest.append({"n": n, "id": it["id"], "label": it["label"], "note": it.get("note", ""), "file": "voice_%d.mp3" % n, "seconds": secs, "lufs": lufs, "peak": peak})
        print("■ %d %s（%s）  %.1f 秒  %.1f LUFS  峰值 %.1f dBFS" % (n, it["label"], it["id"], secs, lufs, peak), flush=True)
    json.dump({"model": job["model"], "speed": job["speed"], "cues": job["cues"], "caps": job["caps"], "voices": manifest},
              open(os.path.join(job["out"], "voices.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
