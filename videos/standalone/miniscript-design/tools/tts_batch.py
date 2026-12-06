# 逐句补齐配音缓存：在线语音服务限流（RPM）时，kit/tools/tts.py 会在某一句重试用尽后整体退出，
# 已合成的句子因为缓存只在最后才写而全部作废。这个脚本用同一个合成模块（kit/tools/minimax_tts.py）、
# 同一种缓存格式与缓存键，逐句合成，每成功一句就把 audio/<语言>/cache.json 写一次；遇到限流等一会儿再试。
#
# 用法（先跑一次 node kit/tools/tts.js <视频>，让它写出 build/cues.<语言>.json）：
#   .venv/Scripts/python.exe videos/standalone/miniscript-design/tools/tts_batch.py videos/standalone/miniscript-design
# 全部进缓存之后再跑 node kit/tools/tts.js <视频>：它发现每一句都有缓存，只写 dur.json 与 src/js/timing.<语言>.js。
# 平时不限流时不需要这个脚本，直接用 tts.js。
import hashlib, json, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.abspath(os.path.join(HERE, '..'))
REPO = os.path.abspath(os.path.join(VIDEO, '..', '..', '..'))
LANG = os.environ.get('VLANG', 'zh')
PAUSE = float(os.environ.get('TTS_PAUSE', '2.5'))      # 两句之间留的间隔（秒）

P = json.load(open(os.path.join(VIDEO, 'project.json'), encoding='utf-8'))
T = P.get('tts') or {}
at = lambda v: v[LANG] if isinstance(v, dict) else v
MODEL = at(T.get('model')) or 'speech-2.8-hd'
VOICE = at(T.get('voice'))
def js_num(v):
    """与 JS 的 String(数字) 一致：1.0 → "1"，1.5 → "1.5"。kit 的 tts.js 用 String(speed) 传 LVS_SPEED，缓存键里的语速必须同形。"""
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


SPEED = js_num(at(T.get('speed')) if at(T.get('speed')) is not None else 1)
if at(T.get('engine')) != 'minimax' or not VOICE:
    raise SystemExit('project.json 的 tts 不是 MiniMax，或没有音色')

# 接口地址与 ffprobe：与 tts.js 传给 tts.py 的相同（kit/config.local.json 不入库）
local = os.path.join(REPO, 'kit', 'config.local.json')
if os.path.exists(local):
    L = json.load(open(local, encoding='utf-8'))
    if L.get('minimax_base'):
        os.environ.setdefault('LVS_MINIMAX_BASE', L['minimax_base'])
    ff = L.get('ffprobe') or os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffprobe.exe')
    if os.path.exists(ff):
        os.environ.setdefault('LVS_FFPROBE', ff)
os.environ['LVS_REPO'] = REPO
sys.path.insert(0, os.path.join(REPO, 'kit', 'tools'))
import minimax_tts                                   # noqa: E402

AUD = os.path.join(VIDEO, 'audio', LANG)
OUT = os.path.join(AUD, 'cues')
os.makedirs(OUT, exist_ok=True)
cues = json.load(open(os.path.join(VIDEO, 'build', 'cues.%s.json' % LANG), encoding='utf-8'))
cache_path = os.path.join(AUD, 'cache.json')
cache = json.load(open(cache_path, encoding='utf-8')) if os.path.exists(cache_path) else {}


def save():
    tmp = cache_path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(cache, f, ensure_ascii=False)
    os.replace(tmp, cache_path)



def key_of(text):
    return hashlib.sha1(('minimax|%s|%s|%s|%s' % (MODEL, VOICE, SPEED, text)).encode('utf-8')).hexdigest()


# 修复旧版写下的缓存键（旧版把语速 1.0 写成了 "1.0"，kit 认的是 "1"）。
# 只改 key 字段，不重新合成：模型、音色、语速数值、文本都与 project.json 和 build/cues 一致，且音频文件在。
rekeyed = 0
for c in cues:
    e = cache.get(c['id'])
    k = key_of(c['tts'])
    if e and e.get('key') != k and e.get('text') == c['tts'] and os.path.exists(os.path.join(OUT, c['id'] + '.mp3')):
        e['key'] = k
        rekeyed += 1
if rekeyed:
    save()
    print('rekey', rekeyed, flush=True)

todo = []
for c in cues:
    key = key_of(c['tts'])
    path = os.path.join(OUT, c['id'] + '.mp3')
    if cache.get(c['id'], {}).get('key') == key and os.path.exists(path):
        continue
    todo.append((c, key, path))
print('todo %d of %d' % (len(todo), len(cues)), flush=True)

for c, key, path in todo:
    for attempt in range(60):
        try:
            d, words = minimax_tts.synth(c['tts'], LANG, MODEL, VOICE, SPEED, path)
            cache[c['id']] = {'key': key, 'd': d, 'words': words, 'text': c['tts']}
            save()
            print('synth', c['id'], d, flush=True)
            break
        except SystemExit:
            raise
        except Exception as e:                       # 只打印错误摘要；密钥不在异常文本里
            msg = str(e)[:160]
            wait = 20 if 'rate limit' in msg else min(30, 2 * 2 ** min(attempt, 4))
            print('retry', c['id'], msg, 'wait', wait, flush=True)
            time.sleep(wait)
    else:
        raise SystemExit('failed: ' + c['id'])
    time.sleep(PAUSE)

ids = {c['id'] for c in cues}
for k in list(cache):
    if k not in ids:
        del cache[k]
        try:
            os.remove(os.path.join(OUT, k + '.mp3'))
        except OSError:
            pass
save()
print('done', len(cache), flush=True)
