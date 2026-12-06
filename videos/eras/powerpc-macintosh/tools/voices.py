# 本片的配音候选：同一组代表句，用 CANDIDATES 里的 MiniMax 音色各合成一遍，写进 out/audition/voice/，
# 并写 out/audition/voice/voices.json（审片页据此列出候选、时长与读的内容）。
# 这只是试听；全片配音要等文案确认后，由 kit/tools/tts.js 按 project.json 的 tts 段合成。
# 用法（仓库根目录）：
#   .venv\Scripts\python.exe videos/eras/powerpc-macintosh/tools/voices.py --list     # 列出 MiniMax 的中文音色（id、名称、描述）
#   .venv\Scripts\python.exe videos/eras/powerpc-macintosh/tools/voices.py            # 合成候选；同一音色、同一文本已有缓存则复用
# 代表句取自 src/js/script.js 的 o2–o6 与 o8（开场：G5 登场、3 GHz 的承诺、一年后的「发生了什么？」），
# 读法经同一份 SAY 表换算。tools/audition.js 会用 script.js 的 ttsText() 重算后经环境变量 LVS_TEXT（JSON）传入；
# 直接运行本脚本时用 FALLBACK，改了文案要跟着改。句间停顿按源稿的 gap 拼接，与成片逐句合成的方式一致。
import hashlib, json, os, shutil, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(VIDEO, '..', '..', '..'))
try:
    cfg = json.load(open(os.path.join(REPO, 'kit', 'config.local.json'), encoding='utf-8'))
    if cfg.get('minimax_base'):
        os.environ.setdefault('LVS_MINIMAX_BASE', cfg['minimax_base'])
except (OSError, ValueError):
    pass
sys.path.insert(0, os.path.join(REPO, 'kit', 'tools'))
import minimax_tts  # noqa: E402

MODEL, SPEED, SR = 'speech-2.8-hd', '1', 32000
OUT = os.path.join(VIDEO, 'out', 'audition', 'voice')
FF = os.environ.get('LVS_FFMPEG') or shutil.which('ffmpeg') or os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe')

# 候选：id、给策划者看的称呼、MiniMax 音色 id。避开前几部用过的与被评价为不适用的音色（docs/guides/script.md 第 9 节）。
# 一共试了 8 个音色，交给策划者 5 个。heard 是音频理解模型（mcode-tools connector__matrix__audios_understand）听过后的描述，
# 不是人耳确认，审片页上照此标注。试过但没进候选的三个：热心大婶（与成熟女性、温暖少女接近）、甜美女性（气声重、拼接痕迹明显，
# 被判不适合科技史讲解）、甜美女声（偏轻偏年轻，与温暖少女接近）。记录见 review/NOTES.md。
CANDIDATES = [
    {'id': 's1', 'label': '成熟女性', 'voice_id': 'female-chengshu',
     'heard': '女声，约 20–30 岁，清亮柔和、干净；语速偏慢到适中；语气平实，没有播音腔。'},
    {'id': 's2', 'label': '青年大学生', 'voice_id': 'male-qn-daxuesheng',
     'heard': '男声，约 25–35 岁，清澈沉稳、略带磁性；语速中等偏慢；中英文切换自然。'},
    {'id': 's3', 'label': '青涩青年', 'voice_id': 'male-qn-qingse',
     'heard': '男声，约 25–35 岁，沉稳、干净；语速适中偏慢；末句问话略带悬念。'},
    {'id': 's4', 'label': '花甲奶奶', 'voice_id': 'Chinese (Mandarin)_Kind-hearted_Elder',
     'heard': '官方名称与描述是「花甲奶奶」，但模型听到的是约 40–50 岁的成熟女声：略沙哑、偏低、偏干，不像六十岁以上。五个里语速最慢。请以实际试听为准。'},
    {'id': 's8', 'label': '温暖少女', 'voice_id': 'Chinese (Mandarin)_Warm_Girl',
     'heard': '女声，约 25–35 岁，清澈温和、略带厚度；语速中速偏缓；平实沉稳。'},
]

DEMO = [('o2', 0.5), ('o3', 0.15), ('o4', 0.5), ('o5', 0.6), ('o6', 0.9), ('o8', 0.0)]
FALLBACK = {
    'o2': '苹果的开发者大会上，一台铝机箱的新机器被推上台。',
    'o3': '它叫 Power Mac G 五，',
    'o4': '处理器是 I B M 与苹果共同设计的 Power P C G 五。',
    'o5': '苹果说，它是世界上最快的个人电脑。',
    'o6': '乔布斯又给了一个数字：十二个月之内，主频到 3 吉赫兹。',
    'o8': '乔布斯站上台，问了一句：发生了什么？',
}


def list_voices():
    key = minimax_tts.load_key()
    if not key:
        raise SystemExit('MiniMax：没有密钥（MINIMAX_API_KEY 或 kit/local/minimax-tts.md）')
    base = os.environ.get('LVS_MINIMAX_BASE') or 'https://api.minimaxi.com'
    import requests
    j = requests.post(base + '/v1/get_voice', headers={'Authorization': 'Bearer ' + key}, json={'voice_type': 'system'}, timeout=60).json()
    for v in j.get('system_voice') or []:
        vid, name = v.get('voice_id', ''), v.get('voice_name', '') or ''
        d = v.get('description')
        d = ' '.join(d) if isinstance(d, list) else (d or '')
        if vid.startswith('Chinese (Mandarin)_') or vid.startswith(('male-', 'female-', 'presenter_', 'audiobook_')):
            print('%s | %s | %s' % (vid, name, d))


def decode(path):
    raw = subprocess.run([FF, '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def synth(text, voice, path):
    import time
    for k in range(8):
        try:
            minimax_tts.synth(text, 'zh', MODEL, voice, SPEED, path)
            return
        except minimax_tts.ApiError as e:
            if e.code == 1002:                      # 每分钟请求数超限：等一等再试
                time.sleep(4 + 2 * k)
                continue
            raise


def main():
    if '--list' in sys.argv:
        list_voices()
        return
    os.makedirs(OUT, exist_ok=True)
    texts = json.loads(os.environ['LVS_TEXT']) if os.environ.get('LVS_TEXT') else FALLBACK
    shown = ''.join(texts[i] for i, _ in DEMO)
    out = []
    for c in CANDIDATES:
        parts = []
        for cid, gap in DEMO:
            key = hashlib.sha1(json.dumps([MODEL, c['voice_id'], SPEED, texts[cid]], ensure_ascii=False).encode('utf-8')).hexdigest()[:10]
            p = os.path.join(OUT, 'cue-%s-%s.mp3' % (c['id'], key))
            if not os.path.exists(p):
                synth(texts[cid], c['voice_id'], p)
            parts.append(decode(p))
            if gap:
                parts.append(np.zeros(int(gap * SR), dtype=np.float32))
        a = np.concatenate(parts)
        act = a[np.abs(a) > 1e-4]                      # 按响度对齐（与成片混音的 rms 口径一致），只比较音色本身
        a *= 10 ** (-21.0 / 20) / max(1e-6, float(np.sqrt(np.mean(act ** 2))))
        a = np.clip(a, -0.95, 0.95)
        name = '%s.mp3' % c['id']
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '128k', os.path.join(OUT, name)],
                       input=a.astype(np.float32).tobytes(), check=True)
        d = len(a) / SR
        n = len(''.join(ch for ch in shown if '\u4e00' <= ch <= '\u9fff'))
        out.append({'id': c['id'], 'label': c['label'], 'voice_id': c['voice_id'], 'model': MODEL, 'speed': float(SPEED),
                    'file': name, 'd': round(d, 2), 'chars_per_s': round(n / d, 2), 'text': shown, 'heard': c.get('heard', '')})
        print('%s %s %.1fs' % (c['id'], c['voice_id'], d), flush=True)
    json.dump(out, open(os.path.join(OUT, 'voices.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
