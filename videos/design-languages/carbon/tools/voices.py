# 审片页配音候选的合成：由 tools/voices.js 调用。环境变量：LVS_VIDEO、LVS_CUES（[{id,cap,tts}]）、LVS_OUT、LVS_VOICES（逗号分隔）、LVS_SPEED、LVS_MODEL、LVS_FFPROBE。
# 每个音色逐句合成到 <LVS_OUT>/<音色>/<句号>.mp3，并写 dur.json（每句时长与词边界）。以（模型、音色、语速、文本）为缓存键，已合成的句子不重复请求。
import json, os, sys, time, hashlib
sys.path.insert(0, os.path.join(os.environ['LVS_VIDEO'], '..', '..', '..', 'kit', 'tools'))
import minimax_tts

VIDEO = os.environ['LVS_VIDEO']; OUT = os.environ['LVS_OUT']
CUES = json.load(open(os.environ['LVS_CUES'], encoding='utf-8'))
VOICES = [v.strip() for v in os.environ['LVS_VOICES'].split(',') if v.strip()]
SPEED = os.environ.get('LVS_SPEED') or '1'; MODEL = os.environ.get('LVS_MODEL') or 'speech-2.8-hd'
SPEEDS = [s.strip() for s in (os.environ.get('LVS_SPEEDS') or '').split(',') if s.strip()]      # 与 VOICES 一一对应；缺省用 LVS_SPEED

for vi, voice in enumerate(VOICES):
    SPEED = SPEEDS[vi] if vi < len(SPEEDS) else (os.environ.get('LVS_SPEED') or '1')
    slug = ''.join(ch if (ch.isalnum() or ch in '_-') else '_' for ch in voice)
    d = os.path.join(OUT, slug); os.makedirs(d, exist_ok=True)
    cache_path = os.path.join(d, 'cache.json')
    cache = json.load(open(cache_path, encoding='utf-8')) if os.path.exists(cache_path) else {}
    made = 0
    for c in CUES:
        key = hashlib.sha1(('%s|%s|%s|%s' % (MODEL, voice, SPEED, c['tts'])).encode('utf-8')).hexdigest()
        path = os.path.join(d, c['id'] + '.mp3')
        if cache.get(c['id'], {}).get('key') == key and os.path.exists(path):
            continue
        for attempt in range(8):
            try:
                dur, words = minimax_tts.synth(c['tts'], 'zh', MODEL, voice, SPEED, path)
                cache[c['id']] = {'key': key, 'd': dur, 'words': words, 'text': c['tts']}
                made += 1
                print('synth', voice, c['id'], dur, flush=True)
                break
            except minimax_tts.ApiError as e:
                if e.code == 1002:                      # 每分钟请求数超限：等一等再试
                    time.sleep(5 + 3 * attempt); continue
                print('retry', voice, c['id'], str(e)[:160], flush=True); time.sleep(2 + 2 * attempt)
            except Exception as e:
                print('retry', voice, c['id'], str(e)[:160], flush=True); time.sleep(2 + 2 * attempt)
        else:
            raise SystemExit('failed: %s %s' % (voice, c['id']))
        time.sleep(0.4)
    json.dump(cache, open(cache_path, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump({k: {'d': v['d'], 'words': v['words']} for k, v in cache.items()}, open(os.path.join(d, 'dur.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('%s: %d cues (%d synthesized)' % (voice, len(CUES), made), flush=True)
