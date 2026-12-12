"""五集联审用的小样，每集三种编制。单位为拍和 MIDI 音高，采样点直接按时间计算。"""
from pathlib import Path
import json
import shutil
import subprocess
import numpy as np

HERE = Path(__file__).resolve()
SERIES = HERE.parents[2]
FFMPEG = shutil.which("ffmpeg") or str(HERE.parents[4] / "assets/ffmpeg/bin/ffmpeg.exe")
SR = 32000
# 三组和声各自排列，末两小节让位。集与集之间改变调性、拍速和乐句轮廓。
EPISODES = [
    ("office-binary-formats", 0, 0, [0, 2, 1, 0, 3, 2]),
    ("openxml", 2, 3, [0, 1, 2, 4, 3, 1]),
    ("excel-internals", -2, 5, [1, 3, 2, 3, 1, 0]),
    ("word-internals", -5, -3, [4, 2, 3, 1, 2, 0]),
    ("powerpoint-internals", 3, -1, [0, 2, 4, 3, 2, 4]),
]
ARRANGEMENTS = [
    ("纸上琴音", 80, 20, [[48,55,62,64,67],[45,52,59,60,64],[41,48,55,57,64],[43,50,57,60,62]]),
    ("轻拨节拍", 100, 25, [[45,52,55,59,64],[50,57,60,64,65],[43,50,57,59,62],[48,55,59,62,64]]),
    ("木管与弦", 68, 17, [[41,48,57,60,64],[48,55,59,64,67],[43,50,57,60,62],[45,52,55,60,64]]),
]

def compose(ep, direction):
    slug, key, delta, motif = EPISODES[ep]
    name, bpm, bars, chords = ARRANGEMENTS[direction]
    bpm += delta
    beat = 60 / bpm
    buf = np.zeros((round(SR * (bars * beat * 4 + 2)), 2), dtype=float)
    rng = np.random.default_rng(947 + 17*ep + direction)

    def play(at, midi, dur, gain, pan, voice):
        start = round(SR * at * beat)
        t = np.arange(round(SR * dur * beat)) / SR
        phase = 2 * np.pi * 440 * 2**((midi+key-69)/12) * t
        attack, release = .008, .18
        if voice == "felt":
            x = (np.sin(phase) + .42*np.sin(phase*2.002)*np.exp(-2*t)
                 + .12*np.sin(phase*3.006)*np.exp(-5*t)) * np.exp(-1.55*t)
        elif voice == "pluck":
            x = np.sin(phase + 1.55*np.exp(-12*t)*np.sin(phase*2)) * np.exp(-5*t)
        elif voice == "air":
            attack, release = .38, .55
            x = .48*np.sin(phase*.998) + .52*np.sin(phase*1.002) + .15*np.sin(phase*2)
        elif voice == "wind":
            attack, release = .11, .24
            x = np.sin(phase+.14*np.sin(2*np.pi*4.8*t)) + .15*np.sin(3*phase)
        elif voice == "tap":
            x = np.diff(rng.normal(0, 1, len(t)+1))*np.exp(-48*t)
            attack, release = .001, .02
        else:
            attack = .035
            x = (np.sin(phase)+.16*np.sin(2*phase))*np.exp(-.72*t)
        edge = np.minimum(np.clip(t/attack,0,1),np.clip((t[-1]-t)/release,0,1))
        x *= gain * (.5 - .5*np.cos(np.pi*edge))
        buf[start:start+len(t)] += x[:,None] * np.sqrt([(1-pan)/2,(1+pan)/2])

    for bar in range(bars):
        at = bar*4
        f = bar/bars
        chord = chords[bar%4 if bar < bars-2 else 0]
        strength = np.interp(f,[0,.21,.45,.72,.86,1],[.43,.67,.76,1,.72,.18])
        for j, note in enumerate(chord[1:4]):
            play(at+.07*j, note, 5, strength*.085, .38*(j-1), "air")
        if .12 < f < .91:
            play(at, chord[0]-12, 3.8, strength*.32, 0, "bass")
        if direction == 0:
            for j, step in enumerate([0,1,1.75,3] if f < .82 else [0,2]):
                k = motif[(bar+j)%6]
                play(at+step, chord[k]+12, 2.6, (.26 if j==0 else .16)*strength, .3*(-1)**j, "felt")
        elif direction == 1:
            for j, step in enumerate([0,.75,1.5,2,2.75,3.5] if .17<f<.84 else [0,1.5,2.75]):
                play(at+step,chord[motif[j]]+12,1.28,.23*strength,.42*(-1)**j,"pluck")
            if .22<f<.82 and bar%6!=5:
                for step in [.5,1.5,2.5,3.5]:
                    play(at+step,60,.3,.025*strength,.25,"tap")
                play(at+2,chord[1]-12,1.7,.14*strength,0,"bass")
        else:
            play(at, chord[0], 4.6, .19*strength, -.35, "air")
            if bar%4 != 3:
                play(at+.3,chord[motif[bar%6]]+12,2.2,.18*strength,.08,"wind")
                play(at+2.5,chord[motif[(bar+1)%6]]+12,1.38,.13*strength,.12,"wind")
        if .48<f<.81 and bar%2==0:
            for j, step in enumerate([.5,2.5,3]):
                play(at+step,chord[2+j]+12,1.85,.125*strength,-.32,"felt" if direction!=0 else "pluck")
    for delay,g in [(.057,.1),(.109,.07),(.263,.06),(.401,.04)]:
        n = int(delay*SR)
        buf[n:] += g*buf[:-n,::-1]
    n = 3*SR
    buf[-n:] *= np.linspace(1,0,n)[:,None]**2
    buf *= min(.68/np.max(abs(buf)), .099/np.sqrt(np.mean(buf**2)))
    folder = SERIES / slug / "out" / "audition"
    folder.mkdir(parents=True,exist_ok=True)
    file = folder / f"music-{direction+1}.mp3"
    subprocess.run([FFMPEG,"-loglevel","error","-y","-f","f32le","-ar",str(SR),"-ac","2",
                    "-i","pipe:0","-c:a","libmp3lame","-b:a","160k",str(file)],
                   input=buf.astype("<f4").tobytes(),check=True)
    return dict(name=name,bpm=bpm,file=file.name,seconds=round(len(buf)/SR,1))

if __name__ == "__main__":
    for index, (slug, *_) in enumerate(EPISODES):
        mixes = [compose(index,i) for i in range(3)]
        (SERIES/slug/"out/audition/music.json").write_text(json.dumps(mixes,ensure_ascii=False), encoding="utf8")
        print(slug, [m["seconds"] for m in mixes], flush=True)
