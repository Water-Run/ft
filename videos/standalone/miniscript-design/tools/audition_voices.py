# 审片页的配音候选：同一段代表句，用每个候选音色各合成一遍，拼成一段试听。
# 只是试听，不是全片配音；全片配音要等文案确认（docs/process.md 第 4 节）。
# 由 tools/audition.js 调用，也可以直接运行：
#   python tools/audition_voices.py <spec.json> <输出目录>
# spec.json：{ "model": "speech-2.8-hd", "speed": 1.0, "passage": ["句 1", "句 2", …], "voices": [{ "id": "音色 id", "slug": "文件名", … }] }
# 环境变量：LVS_REPO（仓库根，用来找 kit/tools/minimax_tts.py 与密钥）、LVS_FFMPEG、LVS_FFPROBE、LVS_MINIMAX_BASE（都可省）。
# 每句的合成结果按（引擎、模型、音色、语速、文本）的哈希缓存在 输出目录/_cache/，重跑时已有的句子不再请求。
# 拼好的每一段统一响度（整段均方根 -22 dBFS，峰值不超过 -1 dBFS），5 段之间只差音色。
import hashlib, json, os, subprocess, sys, time

SR = 32000


def repo_root():
    r = os.environ.get('LVS_REPO')
    if r:
        return r
    return os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))


def write_wav(path, x):
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def main():
    global np
    spec_path, out = sys.argv[1], sys.argv[2]
    repo = repo_root()
    sys.path.insert(0, os.path.join(repo, 'kit', 'tools'))
    import numpy as np
    import minimax_tts
    spec = json.load(open(spec_path, encoding='utf-8'))
    model, speed = spec.get('model', 'speech-2.8-hd'), spec.get('speed', 1.0)
    os.makedirs(out, exist_ok=True); cache = os.path.join(out, '_cache'); os.makedirs(cache, exist_ok=True)
    ffmpeg = os.environ.get('LVS_FFMPEG') or 'ffmpeg'

    def decode(path):
        raw = subprocess.run([ffmpeg, '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        return np.frombuffer(raw, dtype='<f4').copy()

    def silence(sec):
        return np.zeros(int(sec * SR), dtype=np.float32)

    meta, failed = [], []
    for v in spec['voices']:
        parts = [silence(0.3)]
        for line in spec['passage']:
            key = hashlib.sha1('|'.join(['minimax', model, v['id'], str(speed), line]).encode('utf-8')).hexdigest()[:12]
            mp3 = os.path.join(cache, key + '.mp3')
            if not os.path.exists(mp3):
                last = None
                for attempt in range(6):
                    try:
                        minimax_tts.synth(line, 'zh', model, v['id'], speed, mp3); break
                    except SystemExit:
                        raise
                    except Exception as e:            # 限流或网络抖动：退避后重试
                        last = e; time.sleep(1.5 * (attempt + 1))
                else:
                    failed.append((v['id'], line, str(last))); break
            parts += [decode(mp3), silence(0.45)]
        if failed and failed[-1][0] == v['id']:
            print('合成失败:', v['id'], failed[-1][2]); continue
        audio = np.concatenate(parts[:-1] + [silence(0.6)])
        # 统一响度：整段的均方根调到 -22 dBFS，峰值不超过 -1 dBFS。比较的是音色，不是音量
        gain = min(10 ** (-22 / 20) / (np.sqrt(np.mean(audio ** 2)) + 1e-9), 10 ** (-1 / 20) / (np.abs(audio).max() + 1e-9))
        audio = audio * gain
        wav = os.path.join(out, v['slug'] + '.wav'); write_wav(wav, audio)
        subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '128k', os.path.join(out, v['slug'] + '.mp3')], check=True)
        os.remove(wav)
        sec = len(audio) / SR
        meta.append({**v, 'file': v['slug'] + '.mp3', 'seconds': round(sec, 1),
                     'peak': round(float(np.abs(audio).max()), 3),
                     'rms_db': round(float(20 * np.log10(np.sqrt(np.mean(audio ** 2)) + 1e-9)), 1)})
        print('已合成', v['id'], '%.1f 秒' % sec, '峰值 %.2f' % meta[-1]['peak'], '均值 %.1f dB' % meta[-1]['rms_db'], flush=True)
    json.dump(meta, open(os.path.join(out, 'voices.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if failed:
        print('有 %d 个音色没有合成出来' % len({f[0] for f in failed})); sys.exit(3)


if __name__ == '__main__':
    main()
