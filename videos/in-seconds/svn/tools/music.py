"""三个 60 秒试听。每格 0.25 秒，四拍曲每小节 8 格，复拍曲每小节 6 格。"""
from functools import lru_cache
import json
from pathlib import Path
import subprocess
import numpy as np

FADE = (0.3, 1.6)
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out" / "audition"
SCORES = {
    "m1": ("两边落笔", "木琴和电钢琴左右应答，两个声部最后落在同一个音上。"),
    "m2": ("提交节拍", "短促的合成器跟着低音向前走，遇到冲突时抽掉鼓点。"),
    "m3": ("回到原行", "六八拍的拨弦托住长音，旋律从高处回到开头。"),
}

# 每组为低音与上方和弦的 MIDI 音高。三个调式各有独立的和声与句法。
HARMONY = {
    "m1": [(41, 57, 60, 64, 67), (40, 55, 60, 62, 67), (38, 53, 57, 60, 64),
           (36, 52, 55, 60, 62), (34, 53, 57, 60, 65), (33, 52, 55, 60, 64),
           (31, 53, 58, 62, 65), (36, 52, 55, 58, 62)],
    "m2": [(38, 53, 57, 64, 69), (38, 55, 57, 60, 65), (34, 53, 57, 62, 65),
           (36, 55, 58, 62, 64), (31, 53, 57, 58, 62), (33, 52, 55, 57, 61)],
    "m3": [(35, 54, 59, 62, 69), (30, 54, 57, 61, 66), (31, 55, 59, 62, 66),
           (38, 54, 57, 62, 66), (40, 55, 59, 62, 67), (33, 52, 57, 61, 64),
           (38, 54, 57, 61, 66), (33, 52, 57, 62, 64)],
}


def perform(which, sr, samples, changes):
    """changes 包含引子结束、冲突、解开、收束的时间。"""
    rng = np.random.default_rng(260312)
    bus = np.zeros((2, samples), np.float32)
    step = 0.25
    meter = 6 if which == "m3" else 8
    bars = int(np.ceil(samples / (step * meter * sr)))
    intro, gap, crest, tail = changes
    sin, exp = np.sin, np.exp

    @lru_cache(maxsize=256)
    def voice(style, pitch, length):
        t = np.arange(round(sr * length), dtype=np.float64) / sr
        p = (2 * np.pi * 440 * 2**((pitch - 69) / 12)) * t
        if style == "bass":
            x = (sin(p) + .32 * sin(2*p) + .12 * sin(3*p)) * exp(-1.8*t)
        elif style == "felt":
            x = (sin(p + .7*sin(2.002*p)*exp(-6*t)) + .22*sin(2.001*p) +
                 .14*sin(3.003*p)*exp(-3*t)) * exp(-2.8*t)
        elif style == "wood":
            x = (.9*sin(p) * exp(-6*t) + .33*sin(3.95*p)*exp(-25*t) +
                 .18*sin(5.42*p)*exp(-51*t))
        elif style == "pulse":
            x = np.tanh(1.4*sin(p + 1.1*sin(2*p)*exp(-10*t))) * exp(-5*t)
        elif style == "pluck":
            x = (sin(p) + .37*sin(2*p)*exp(-4*t) + .22*sin(3*p)*exp(-9*t) +
                 .12*sin(4*p)*exp(-8*t)) * exp(-4.5*t)
        elif style == "bow":
            v = p + .042*sin(2*np.pi*4.5*t)
            x = sum(sin(v * k * detune) * k**-1.55 for k in range(1, 7)
                    for detune in (.998, 1.002)) * .5
            x *= (1-exp(-5*t))*np.minimum(1, (length-t)/.51)
        elif style == "pad":
            x = (sin(p*.998) + sin(p*1.002) + .33*sin(2*p)) * .46
            x *= (1-exp(-6*t))*np.minimum(1, (length-t)/.6)
        elif style == "kick":
            x = sin(2*np.pi*(49*t + 2.6*(1-exp(-29*t)))) * exp(-11*t)
        elif style in ("brush", "snare"):
            noise = rng.standard_normal(len(t))
            if style == "brush":
                x = np.diff(noise, prepend=0)*exp(-51*t)*.28
            else:
                x = (noise*.35 + .32*sin(2*np.pi*190*t))*exp(-23*t)
        else:
            raise ValueError(style)
        return (x * np.minimum(1, t/.004) * np.minimum(1, (length-t)/.052)).astype(np.float32)

    def note(at, style, pitch, amp, pan=0, length=1.0):
        wave = voice(style, pitch, length)
        onset = round(at * sr)
        n = min(samples-onset, len(wave))
        if n > 0:
            for side in range(2):
                gain = amp * np.sqrt((1 + (2*side-1)*pan) / 2)
                bus[side, onset:onset+n] += gain*wave[:n]

    for b in range(bars):
        t = b * step * meter
        order = {
            "m1": [0, 1, 2, 3, 4, 5, 6, 7],
            "m2": [0, 0, 1, 1, 2, 3, 0, 0, 4, 4, 5, 5],
            "m3": [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]
        }[which]
        root, *ch = HARMONY[which][order[b % len(order)]]
        if b >= bars-2:
            root, *ch = HARMONY[which][6 if which == "m3" else 0]
        active = intro <= t < tail and not (gap <= t < crest)
        high = crest <= t < tail
        # 低音和长音贯穿。进入冲突前放空打击乐，让同一动机减速。
        for j, midi in enumerate(ch):
            note(t, "bow" if which == "m3" else "pad", midi, .092 if active else .07,
                 (-.6, .24, -.18, .58)[j], meter*step+.66)
        note(t, "bass", root, .39 if active else .29, 0, 1.75)
        if b == bars-1:
            continue
        if which == "m1":
            # 左右各答半小节。落在 1、3、4 与 5、7 的短句停顿不同。
            for pos, index in [(0, 1), (2, 2), (3, 0), (4, 3), (6, 2)]:
                if not active and pos not in (0, 4):
                    continue
                p = ch[index] + (12 if high and pos in (4, 6) else 0)
                if b == bars-2:
                    p = ch[1]
                note(t+pos*step, "wood" if pos < 4 else "felt", p, .235 if pos in (0, 4) else .15,
                     -.42 if pos < 4 else .42)
            if active:
                note(t+1.25, "bass", root+12, .23, length=.7)
                for pos in (0, 5):
                    note(t+pos*step, "kick", 0, .29, length=.36)
                for pos in (2, 6):
                    note(t+pos*step, "brush", 0, .16, .26, .22)
                if b % 4 == 3:
                    note(t+1.75, "wood", ch[2]+12, .11, -.3)
        elif which == "m2":
            # 3+3+2 重音的低声部和短切分。解开后在高八度补入反向轮廓。
            for pos, j in [(0, 0), (3, 1), (6, 2)]:
                if active or pos == 0:
                    note(t+pos*step, "pulse", ch[j if b % 2 == 0 else 3-j], .19, (-.3, 0, .3)[j])
            if active:
                for pos in (0, 3, 6):
                    note(t+pos*step, "kick", 0, .43, 0, .38)
                for pos in (2, 6):
                    note(t+pos*step, "snare", 0, .144, -.14, .23)
                for pos in (1, 3, 5, 7):
                    note(t+pos*step, "brush", 0, .136 if pos == 1 else .093, .4, .2)
                note(t+.75, "bass", root+7, .27, length=.65)
                note(t+1.5, "bass", root, .28, length=.49)
            if high or b % 4 == 1:
                for pos, p in [(1, ch[2]), (5, ch[1]), (7, ch[0])]:
                    note(t+pos*step, "felt", p+12, .116, -.26)
        else:
            # 六八拍。两小节一个呼吸，从拨弦轮廓展开中声部，再回到长音。
            for pos, j in enumerate([0, 1, 3, 2, 1, 0] if b % 2 else [0, 2, 1, 3, 2, 1]):
                if not active and pos not in (0, 3):
                    continue
                note(t+pos*step, "pluck", ch[j], .20 if pos == 0 else .127, .36 if pos % 2 else -.36)
            if active:
                note(t+.75, "bass", root+12, .225, length=.8)
                note(t, "kick", 0, .20, length=.38)
                note(t+.75, "brush", 0, .09, .24, .2)
            if b % 2 == 0:
                note(t, "bow", ch[2]+(12 if high else 0), .126, -.12, 2.76)
                if high:
                    note(t+1.5, "felt", ch[1]+12, .17, .26)
    # 有限次早期反射，交叉返回，避开连续重复的回声。
    for delay, gain in ((.057, .097), (.113, .073), (.375, .1), (.75, .057)):
        offset = int(delay*sr)
        bus[:, offset:] += gain*bus[::-1, :-offset]
    return bus


def compose(ctx):
    # 选定后由 project.json 的 audio.arrangement 指向相应乐谱。
    which = ctx["audio"]["arrangement"]
    cues = {c["id"]: c["start"] for c in ctx["cues"]}
    return perform(which, ctx["sr"], ctx["n"], [cues[k] for k in ("a1", "b4", "c4", "d3")])


def audition():
    OUT.mkdir(parents=True, exist_ok=True)
    ff = json.loads(subprocess.check_output(["node", "-e",
                    "console.log(JSON.stringify(require('../../../kit/tools/lib').FFMPEG()))"], cwd=ROOT))
    sr = 44100
    meta = []
    for which, (title, caption) in SCORES.items():
        track = perform(which, sr, 60*sr, (8, 28, 34, 51))
        assert np.isfinite(track).all() and np.max(np.abs(track)) > 0
        track *= .8 / np.max(np.abs(track))
        track[:, :sr//4] *= np.linspace(0, 1, sr//4)
        track[:, -2*sr:] *= np.linspace(1, 0, 2*sr)
        target = OUT / (which + ".mp3")
        subprocess.run([ff, "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "2",
                        "-i", "pipe:0", "-af", "loudnorm=I=-20:TP=-2:LRA=9", "-ar", str(sr),
                        "-b:a", "192k", str(target)], input=track.T.astype("<f4").tobytes(), check=True)
        meta.append(dict(file=target.name, name=title, note=caption))
        print(target.name, flush=True)
    (OUT / "music.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False)+"\n", encoding="utf8")


if __name__ == "__main__":
    audition()
