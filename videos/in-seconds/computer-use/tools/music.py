"""本片三个独立的试听编曲。直接运行生成三个 60 秒样段。"""
from functools import lru_cache
from pathlib import Path
from subprocess import run
import json
import math
import numpy as np

FADE = (0.4, 2.0)
TEMPO = 120
BEAT = 60 / TEMPO
NAMES = ["折线", "潮汐", "脉冲"]


def compose(ctx):
    sr, n = ctx["sr"], ctx["n"]
    song = ctx["audio"]["study"]
    track = np.zeros((2, n))
    # 演示版与正式时间线都按场景改变配器。
    sections = ctx["scenes"]

    @lru_cache(maxsize=256)
    def note(timbre, key, length):
        t = np.arange(int(length*sr))/sr
        p = 2*np.pi*440*2**((key-69)/12)*t
        if timbre == "low":
            a = np.sin(p)+0.23*np.sin(p*2)+0.09*np.sin(p*3)
            env = (1-np.exp(-t*80))*np.exp(-t*1.6)
        elif timbre == "felt":
            a = np.sin(p+0.22*np.sin(p*2.003)*np.exp(-4*t)) + 0.24*np.sin(2*p) + 0.1*np.sin(3.007*p)
            env = (1-np.exp(-t*150))*np.exp(-t*1.55)
        elif timbre == "wood":
            a = np.sin(p) + 0.33*np.sin(3.03*p)*np.exp(-12*t) + 0.12*np.sin(4.1*p)*np.exp(-18*t)
            env = (1-np.exp(-t*680))*np.exp(-t*6.2)
        elif timbre == "glass":
            a = np.sin(p + 1.4*np.sin(p*2)*np.exp(-8*t)) + 0.16*np.sin(p*2.01)
            env = (1-np.exp(-t*320))*np.exp(-t*3.3)
        elif timbre == "bow":
            a = (np.sin(p*0.997)+np.sin(p*1.003)+0.3*np.sin(2*p)+0.14*np.sin(3*p))*0.54
            env = np.sin(np.pi*t/length)**1.5
        elif timbre == "pluck":
            a = np.sin(p+1.25*np.sin(p)*np.exp(-6*t)) + 0.12*np.sin(3*p)
            env = (1-np.exp(-t*250))*np.exp(-t*4.2)
        elif timbre == "kick":
            a = np.sin(2*np.pi*(47*t+1.65*(1-np.exp(-t*56))))
            env = (1-np.exp(-t*900))*np.exp(-t*12)
        else:
            noise = np.random.default_rng(163+key).normal(size=len(t))
            a = np.diff(noise, prepend=0)*0.33
            env = np.exp(-t*(75 if timbre=="hat" else 20))
        return a*env*np.clip((length-t) / min(0.08,length*0.25),0,1)

    def put(at, sound, pitch, gain, duration=1, pan=0.0):
        start = int(round(at*sr))
        if start >= n:
            return
        y = note(sound,pitch,duration)[:n-start]
        for ch, mix in enumerate((1-pan,1+pan)):
            track[ch,start:start+len(y)] += y*(gain*math.sqrt(mix))

    for bar in range(math.ceil(ctx["total"]/2)):
        at = bar*4*BEAT
        stage = next((s["id"] for s in sections if s["start"] <= at < s["end"]), "outro")
        active, lift = stage in ("draw","shift","close"), stage == "shift"
        tail = stage == "outro"
        def hit(step,*args):
            put(at+step*0.25,*args)

        if song == 1:
            # 木音回应。三、三、二个八分音符一组，偶数小节留出问答。
            bass, chord = [(38,(57,60,64,65)),(34,(53,57,60,62)),
                           (41,(57,60,64,67)),(36,(55,58,62,64))][bar%4]
            for j,k in enumerate(chord):
                hit(0,"bow",k,0.093,3,-0.55+j*0.35)
                if not tail:
                    hit(3 if bar%2 else 0,"felt",k,0.073,1.45,0.35)
            hit(0,"low",bass,0.38,1.9)
            if not tail:
                pattern = [(0,1),(3,3),(6,2)] if bar%2==0 else [(1,0),(4,1)]
                for j,(step,degree) in enumerate(pattern):
                    hit(step,"wood",chord[degree]+12,0.20-j*0.025,0.86,-0.32+j*0.23)
                if active:
                    hit(5,"low",bass+7,0.20,0.62)
                    hit(7,"wood",chord[0],0.12,0.6,0.45)
                if lift:
                    hit(2,"glass",chord[2]+12,0.088,1.3,-0.45)
                if stage != "open":
                    for j in [0,4]: hit(j,"kick",30,0.24,0.38)
                    for j in [2,5,7]: hit(j,"hat",64+j,0.066,0.14,0.3)
        elif song == 2:
            # 半速。四秒换一次和弦，前后两小节由毡琴与长音交接。
            bass, chord = [(36,(55,59,62,64)),(35,(54,57,62,67)),
                           (33,(52,55,60,64)),(29,(53,57,60,67)),
                           (38,(53,57,60,65)),(31,(53,57,60,62))][(bar//2)%6]
            if bar%2 == 0:
                for j,k in enumerate(chord):
                    hit(0,"bow",k,0.154,5.5,0.59-j*0.37)
                    hit(j,"felt",k,0.118,2.8,-0.51+j*0.33)
                hit(0,"bow",bass,0.265,5.2)
            hit(0,"low",bass,0.255,2.0)
            if bar%2 and not tail:
                for j,(step,k) in enumerate([(0,3),(2,2),(5,1)]):
                    hit(step,"felt",chord[k]+12,0.165-j*0.02,2.5,0.18)
            if active and not tail:
                hit(4,"felt",chord[2],0.107,2,-0.36)
                hit(1,"bow",chord[0]+12,0.083,2.8,0.5)
            if lift:
                hit(0,"kick",30,0.18,0.45)
                hit(5,"air",62,0.046,0.42,-0.28)
        elif song == 3:
            # 切分低音与短促的高音交替，四小节一次长空拍。
            bass, chord = [(33,(52,55,59,60)),(36,(55,59,62,64)),
                           (38,(57,60,64,67)),(35,(54,57,60,64))][bar%4]
            for j,k in enumerate(chord):
                hit(0,"bow",k,0.095,2.6,0.55-j*0.37)
            hit(0,"low",bass,0.39,1.5)
            if not tail:
                for step,semi in [(0,0),(3,12),(5,7)]:
                    hit(step,"pluck",bass+semi,0.23,0.8,-0.1)
                for j,k in enumerate([2,1,3,0,2,1,0,3]):
                    if j%2 == 0 and not active or bar%4==3 and j>=5:
                        continue
                    hit(j,"glass",chord[k]+(12 if j in (1,4,7) else 0),0.105,1.28,(-1)**j*0.45)
                if stage!="open":
                    for j in [0,3,4]: hit(j,"kick",40,0.25,0.33)
                    for j in [1,3,5,7]: hit(j,"hat",80+j,0.086,0.18,0.33)
                    hit(6,"air",65,0.082,0.33,-0.15)
                if lift:
                    hit(4,"felt",chord[3]+12,0.156,1.85,0.13)
        else:
            raise ValueError("未知的试听编号")
    # 短反射，左右错开。
    for lag, gain in [(0.125,0.095),(0.375,0.067),(0.625,0.032)]:
        d = round(lag*sr)
        if d < n:
            track[:,d:] += track[::-1,:-d]*gain
    return track


if __name__ == "__main__":
    # 仅生成联审小样。跟随正式旁白的版本留待选曲后编排。
    root = Path(__file__).resolve().parents[1]
    out = root/"out/audition"
    out.mkdir(parents=True, exist_ok=True)
    ff = run(["node", "-e", "process.stdout.write(require('../../../kit/tools/lib').FFMPEG())"],
                              cwd=root, check=True, stdout=-1, encoding="utf-8").stdout
    sr = 44100
    marks = [0, 8, 20, 34, 46, 52, 60]
    sections = [dict(id=k,start=a,end=b) for k,a,b in zip(
        ["open","scale","draw","shift","close","outro"],marks,marks[1:])]
    for i,name in enumerate(NAMES,1):
        y = compose(dict(sr=sr,n=sr*60,total=60,scenes=sections,audio={"study":i}))
        y *= 0.86/np.abs(y).max()
        for ch in y:
            ch[:sr] *= np.linspace(0,1,sr)
            ch[-sr*3:] *= np.linspace(1,0,sr*3)
        assert np.isfinite(y).all()
        print(name, round(10*math.log10(np.mean(y**2)),2), "dBFS", flush=True)
        run([ff,"-v","error","-y","-f","f32le","-ar",str(sr),"-ac","2","-i","-",
             "-codec:a","libmp3lame","-b:a","192k",str(out/f"m{i}.mp3")],
             input=y.T.astype("<f4").tobytes(),check=True)
    (out/"music.json").write_text(json.dumps(NAMES,ensure_ascii=False),encoding="utf-8")
