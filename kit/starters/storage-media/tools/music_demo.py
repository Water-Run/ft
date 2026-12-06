# 三个配乐方向的小样：各 60 秒（96 拍/分，24 小节：引子 4、推进 8、最高处 8、收束 4），供策划者在审片页上选调调。
# 用法（在本片目录里，或给出视频目录）：python tools/music_demo.py [a b c]
# 输出 out/audition/music_<方向>.wav（48 kHz 立体声）与同名 mp3、music.json（审片页据此列出），并打印每个小样的峰值、响度与低/中/高三个频段的能量占比。
import json, os, subprocess, sys, wave
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import music_lib as L

SR = 48000
SECTIONS = (("intro", 4), ("build", 8), ("climax", 8), ("resolve", 4))
NAMES = {"a": "标本台（毛毡钢琴与弦乐）", "b": "机械年代（模拟合成器与脉冲）", "c": "光与玻璃（钟音与空灵铺底）"}


def plan():
    out = []; b = 0
    for sec, n in SECTIONS:
        for i in range(n):
            out.append({"t": b * L.BAR, "sec": sec, "i": i, "n": n}); b += 1
    return out


def stats(x):
    n = x.shape[1]; peak = float(np.abs(x).max())
    spec = np.abs(np.fft.rfft(x.mean(axis=0))) ** 2; fq = np.fft.rfftfreq(n, 1 / SR); tot = float(spec.sum()) + 1e-12
    band = lambda lo, hi: 10 * np.log10(float(spec[(fq >= lo) & (fq < hi)].sum()) / tot + 1e-12)
    rms = 20 * np.log10(float(np.sqrt(np.mean(x ** 2))) + 1e-12)
    return peak, rms, band(0, 150), band(150, 1500), band(1500, SR / 2)


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "out", "audition"); os.makedirs(out_dir, exist_ok=True)
    pl = plan(); total = len(pl) * L.BAR; n = int(total * SR); manifest = []
    for d in (sys.argv[1:] or ["a", "b", "c"]):
        stems = tuple(L.GAINS[d].keys())
        x = L.render(L.Mixer(SR, n, stems), L.Reverb(SR), pl, d)
        x = x / max(1e-9, np.abs(x).max()) * 0.89
        t = np.arange(n) / SR; x = x * np.clip(t / 0.02, 0, 1) * np.clip((total - t) / 2.5, 0, 1)
        path = os.path.join(out_dir, "music_%s.wav" % d)
        with wave.open(path, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes())
        peak, rms, lo, mid, hi = stats(x)
        print("%s  %s  %.1f 秒  峰值 %.3f  RMS %.1f dB  低/中/高 %.1f / %.1f / %.1f dB" % (d, NAMES[d], total, peak, rms, lo, mid, hi))
        # 审片页用 mp3（体积小）；本机没有 ffmpeg 时退回 wav
        name, ff = "music_%s.wav" % d, os.environ.get("LVS_FFMPEG") or "ffmpeg"
        try:
            subprocess.run([ff, "-v", "error", "-y", "-i", path, "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(out_dir, "music_%s.mp3" % d)], check=True)
            name = "music_%s.mp3" % d
        except (OSError, subprocess.CalledProcessError):
            pass
        manifest.append({"key": d, "label": NAMES[d].split("（")[0], "note": NAMES[d].split("（")[1].rstrip("）"), "file": name, "seconds": round(total, 1)})
    json.dump({"music": manifest}, open(os.path.join(out_dir, "music.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
