# 渲染三个配乐调调的 60 秒小样（引子、推进、最高处、收束）到 out/audition/music-<调调>.mp3（不入库）。
# 用法：python tools/music_demo.py
# 小样用与成片相同的 tools/music.py，只把时间线换成 12 / 30 / 48 / 60 秒四段；电平按峰值归一，不含旁白。
import importlib.util, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(VIDEO)))
FF = os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
spec = importlib.util.spec_from_file_location('carbon_music', os.path.join(HERE, 'music.py'))
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)

SR = 48000
TOTAL = 60.0
SCENES = [{'id': 'intro', 'start': 0.0, 'end': 12.0}, {'id': 'build', 'start': 12.0, 'end': 30.0}, {'id': 'peak', 'start': 30.0, 'end': 48.0}, {'id': 'resolve', 'start': 48.0, 'end': 60.0}]
OUT = os.path.join(VIDEO, 'out', 'audition')
os.makedirs(OUT, exist_ok=True)


def db(x):
    return 20 * np.log10(max(1e-9, x))


for mood in M.MOODS:
    n = int(TOTAL * SR)
    a = np.asarray(M.compose({'sr': SR, 'n': n, 'total': TOTAL, 'scenes': SCENES, 'cues': [], 'audio': {'mood': mood}, 'lang': 'zh'}), dtype=np.float64)
    fi, fo = M.FADE
    t = np.arange(n) / SR
    a *= np.minimum(1.0, t / fi) * np.minimum(1.0, (TOTAL - t) / fo)
    a *= 0.89 / max(1e-9, np.abs(a).max())
    pcm = (np.clip(a.T, -1, 1) * 32767).astype('<i2')
    wav = os.path.join(OUT, 'music-%s.wav' % mood)
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    mp3 = os.path.join(OUT, 'music-%s.mp3' % mood)
    subprocess.run([FF, '-v', 'error', '-y', '-i', wav, '-b:a', '128k', mp3], check=True)
    os.remove(wav)
    mono = a.mean(axis=0)
    sp = np.abs(np.fft.rfft(mono)) ** 2
    fr = np.fft.rfftfreq(n, 1.0 / SR)
    tot = sp.sum()
    seg = [db(np.sqrt(np.mean(mono[int(s['start'] * SR):int(s['end'] * SR)] ** 2))) for s in SCENES]
    print('%-6s %-4s %3d BPM  rms %.1f dB  低/中/高 %.1f / %.1f / %.1f dB  峰值 %.2f  四段电平 %s  → %s' % (
        mood, M.MOODS[mood]['name'], M.MOODS[mood]['bpm'], db(np.sqrt(np.mean(mono ** 2))),
        10 * np.log10(sp[fr < 150].sum() / tot), 10 * np.log10(sp[(fr >= 150) & (fr < 1500)].sum() / tot), 10 * np.log10(sp[fr >= 1500].sum() / tot),
        np.abs(a).max(), ' / '.join('%.1f' % x for x in seg), os.path.relpath(mp3, VIDEO)))
