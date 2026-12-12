"""五集联审专用。只合成每集指定的三句试听，不写正式旁白、时序或确认记录。"""
from pathlib import Path
from hashlib import sha256
import asyncio
import json
import subprocess
import edge_tts

SERIES = Path(__file__).resolve().parents[2]
SAMPLES = {
    "office-binary-formats": ["b1", "b2", "b3"],
    "openxml": ["c1", "c2", "c3"],
    "excel-internals": ["o1", "o2", "o3"],
    "word-internals": ["b1", "b2", "b3"],
    "powerpoint-internals": ["o1", "o2", "o3"],
}
VOICES = ["Xiaoxiao", "Yunxi", "Xiaoyi", "Yunjian", "Yunxia"]

async def audition():
    gate = asyncio.Semaphore(3)
    async def sample(folder, text, voice):
        digest = sha256((voice + text).encode()).hexdigest()[:12]
        file = folder / f"{voice}-{digest}.mp3"
        if not file.exists():
            async with gate:
                for attempt in range(3):
                    try:
                        job = edge_tts.Communicate(text, voice, rate="+0%", connect_timeout=10, receive_timeout=18)
                        await job.save(str(file.with_suffix(".part")))
                        if file.with_suffix(".part").stat().st_size < 4000:
                            raise ValueError("empty sample")
                        file.with_suffix(".part").replace(file)
                        break
                    except Exception as ex:
                        print(voice, type(ex).__name__, flush=True)
                        if attempt == 2:
                            raise RuntimeError(f"{voice} unavailable") from None
                        await asyncio.sleep(1 + attempt)
        return dict(voice=voice, file=file.name)

    async def episode(slug, ids):
        folder = SERIES / slug / "out" / "audition"
        folder.mkdir(parents=True, exist_ok=True)
        code = """const m=require('./src/js/script.js'), l=m.layoutScript();
        console.log(JSON.stringify(JSON.parse(process.argv[1]).map(k=>l.cues[k].tts).join('')))"""
        text = json.loads(subprocess.check_output(["node", "-e", code, json.dumps(ids)], cwd=SERIES / slug))
        samples = await asyncio.gather(*(sample(folder, text, "zh-CN-" + v + "Neural") for v in VOICES))
        (folder / "voices.json").write_text(json.dumps(dict(ids=ids, text=text, samples=samples),
                                                     ensure_ascii=False, indent=2), encoding="utf8")
        print(slug, text, len(samples), flush=True)
    await asyncio.gather(*(episode(*pair) for pair in SAMPLES.items()))

if __name__ == "__main__":
    asyncio.run(audition())
