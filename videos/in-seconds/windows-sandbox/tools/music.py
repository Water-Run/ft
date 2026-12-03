"""本片原创配乐。三首分别用二音应答、错拍拨弦和慢拍键盘展开。"""
import os
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

FADE = (0.15, 1.4)
# MIDI 音高，每小节的和弦音在根音上叠加。
SCORES = {
    "window": (120, [50, 55, 47, 52], [0, 4, 7, 14], [(0, 7), (1.5, 14), (3, 11)]),
    "layers": (96, [45, 53, 48, 55], [0, 3, 7, 10], [(0.5, 12), (1.25, 7), (2.5, 15), (3.25, 10)]),
    "after": (72, [53, 50, 46, 48], [0, 5, 9, 12], [(0, 9), (2.5, 5)]),
}

def compose(ctx):
    sr, samples, length = ctx["sr"], ctx["n"], ctx["total"]
    name = ctx.get("audio", {}).get("direction", "window")
    bpm, roots, intervals, motif = SCORES[name]
    beat = 60 / bpm
    stereo = np.zeros((2, samples), dtype=np.float32)

    def note(start, duration, midi, gain, pan, timbre):
        first = round(start * sr)
        count = min(samples - first, round(duration * sr))
        if count <= 0:
            return
        time = np.arange(count, dtype=np.float32) / sr
        phase = 2 * np.pi * 440 * 2 ** ((midi - 69) / 12) * time
        if timbre == "pad":
            wave = np.sin(phase) + .18 * np.sin(phase * 1.003)
            env = np.minimum(1, time / .36) * np.exp(-time / (duration * 1.5))
        elif timbre == "reed":
            wave = np.sin(phase) + .22 * np.sin(phase * 3) + .08 * np.sin(phase * 5)
            env = np.minimum(1, time / .09) * np.exp(-time / .75)
        else:
            ratio = 3.01 if name == "window" else 2
            wave = np.sin(phase + (.68 * np.exp(-time / .13)) * np.sin(phase * ratio))
            env = np.minimum(1, time / .012) * np.exp(-time / (.33 if name == "layers" else .66))
        env *= np.minimum(1, np.maximum(0, duration - time) / .14)
        signal = gain * env * wave
        stereo[0, first:first+count] += signal * np.sqrt((1-pan)/2)
        stereo[1, first:first+count] += signal * np.sqrt((1+pan)/2)

    for bar in range(int(np.ceil(length / (4 * beat)))):
        start = bar * 4 * beat
        section = start / length
        root = roots[bar % len(roots)]
        for i, step in enumerate(intervals):
            if i < 3 or .32 <= section < .82:
                note(start+.035*i, beat*4.3, root+step, .10, -.55+i*.32, "pad")
        if .18 <= section < .82:
            accents = (0, 2.5) if name == "layers" else (0,)
            for offset in accents:
                note(start+offset*beat, beat*1.7, root-12, .20, 0, "reed")
        for i, (offset, step) in enumerate(motif):
            if (section < .14 or section > .84) and i > 1:
                continue
            note(start+offset*beat, beat*2.6, root+12+step, .22, (-.32,.42,0,.18)[i], "key")
            if .48 <= section < .76:
                note(start+(offset+.5)*beat, beat*1.8, root+step+12, .071, .55, "reed")
    return stereo

def demo(name, seconds, target, actions=()):
    sr = 32000
    samples = int(sr * seconds)
    track = compose({"sr":sr, "n":samples, "total":seconds, "audio":{"direction":name}})
    # 原创界面音：切换窗口是柔和的滑音，确认、复制与解压落在不同的音程。
    notes = {"chime": (659, 988, .42), "tick": (1320, 990, .06), "pop": (600, 380, .15),
             "blip": (440, 660, .13), "thud": (184, 106, .20), "whoosh": (220, 440, .34)}
    for event in actions:
        low, high, dur = notes[event["name"]]
        t = np.arange(int(sr*dur)) / sr
        tone = np.sin(2*np.pi*(low*t+(high-low)*t*t/(2*dur)))
        if event["name"] == "chime":
            tone = .65*np.sin(2*np.pi*low*t) + .35*np.sin(2*np.pi*high*t)
        signal = tone * event["gain"] * .52 * np.minimum(1, t/.008) * np.exp(-5*t/dur)
        at = round(event["time"]*sr)
        pan = event["pan"]
        track[:,at:at+len(t)] += np.outer([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)],signal)
    ramp = np.minimum(1, np.arange(samples) / (.15*sr)) * np.minimum(1, np.arange(samples)[::-1] / (1.4*sr))
    track *= .65 * ramp / np.max(np.abs(track))
    subprocess.run([os.environ.get("LVS_FFMPEG") or "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                    "-f", "f32le", "-ar", str(sr), "-ac", "2", "-i", "pipe:0", "-c:a", "libmp3lame",
                    "-b:a", "112k", str(target)], input=track.T.astype("<f4").tobytes(), check=True)

if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name in SCORES:
        demo(name, 60, out / (name + ".mp3"))
    demo("window", 100, out / "timeline.mp3", json.load(sys.stdin))
