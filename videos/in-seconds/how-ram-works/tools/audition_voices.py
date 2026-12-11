# 生成本地审片页的 5 个中文配音候选（读本片同一段代表句，避开近期已用音色）。
# 输出到 videos/in-seconds/how-ram-works/out/audition/voices/（out/ 不入库）。
# 用法（仓库根目录）：
#   .venv/Scripts/python videos/in-seconds/how-ram-works/tools/audition_voices.py
import json
import os
import subprocess
import sys
import time

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
VIDEO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(VIDEO, 'out', 'audition', 'voices')
os.makedirs(OUT_DIR, exist_ok=True)

sys.path.insert(0, os.path.join(REPO, 'kit', 'tools'))
os.environ['LVS_REPO'] = REPO
os.environ['LVS_FFPROBE'] = os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffprobe.exe')

import minimax_tts  # noqa: E402

# 读 kit/config.local.json 的 minimax_base（若有）
cfg_local = os.path.join(REPO, 'kit', 'config.local.json')
if os.path.exists(cfg_local):
    try:
        j = json.load(open(cfg_local, encoding='utf-8'))
        if j.get('minimax_base'):
            os.environ['LVS_MINIMAX_BASE'] = j['minimax_base']
            minimax_tts._base[0] = j['minimax_base']
    except Exception:
        pass

# 展示给策划者的代表句原文（直接摘自本片 script.js：o1、o2、r2、r5、f4、f5）
DISPLAY_TEXT = (
    '这台电脑读字母 A，内存只用 129 纳秒。换成固态硬盘，慢了将近九百倍。'
    '地址拆成行号与列号，电信号直达坐标，这叫随机存取。'
    '一边把电写回电容，一边把整行暂存在行缓存里。'
    '64 位总线一次送八字节，DDR 在上下沿各传一次。'
    '这台电脑实测，连续读取可达每秒 29 GB。'
)

# 送入 TTS 的读法文本（与 script.js 的 SAY.zh 保持一致）
TTS_TEXT = (
    '这台电脑读字母 A，内存只用一百二十九纳秒。换成固态硬盘，慢了将近九百倍。'
    '地址拆成航号与列号，电信号直达坐标，这叫随机存取。'
    '一边把电写回电容，一边把整航暂存在航缓存里。'
    '六十四位总线一次送八字节，D D R 在上下沿各传一次。'
    '这台电脑实测，连续读取可达每秒二十九 G B。'
)

CANDIDATES = [
    {
        'key': 'v1',
        'voice_id': 'male-qn-jingying-jingpin',
        'name': '精英青年-beta',
        'model': 'MiniMax speech-2.8-hd',
        'speed': 1.08,
        'tag': '干脆克制 · 工程男声',
        'reason': '吐字利落、节奏明快，数字与英文缩写咬字清晰，贴合硬件原理速通的精准感；避开近期已用音色。',
    },
    {
        'key': 'v2',
        'voice_id': 'Chinese (Mandarin)_Gentle_Youth',
        'name': '温润青年',
        'model': 'MiniMax speech-2.8-hd',
        'speed': 1.12,
        'tag': '温和松弛 · 普及男声',
        'reason': '声线自然温和、不端架子，提速至 1.12 后节奏舒展不拖沓，适合大众入门科普讲解。',
    },
    {
        'key': 'v3',
        'voice_id': 'male-qn-daxuesheng-jingpin',
        'name': '青年大学生-beta',
        'model': 'MiniMax speech-2.8-hd',
        'speed': 1.16,
        'tag': '清亮有精神 · 青年男声',
        'reason': '普通话标准、明快有朝气，提速至 1.16 收紧句间停顿，逻辑重音自然往前推（F17）。',
    },
    {
        'key': 'v4',
        'voice_id': 'danya_xuejie',
        'name': '淡雅学姐',
        'model': 'MiniMax speech-2.8-hd',
        'speed': 1.10,
        'tag': '理性清爽 · 现代女声',
        'reason': '咬字利落、气口干净，语调克制而有条理，解说硬件原理冷静清楚；此前已发布片未使用。',
    },
    {
        'key': 'v5',
        'voice_id': 'Chinese (Mandarin)_Gentle_Senior',
        'name': '温柔学姐',
        'model': 'MiniMax speech-2.8-hd',
        'speed': 1.08,
        'tag': '亲和流畅 · 青年女声',
        'reason': '语流顺滑、亲近感强，适合把抽象硬件电路讲得轻松易懂；区别于近期 Warm_Bestie 与 Crisp_Girl。',
    },
]


def main():
    meta = {'display_text': DISPLAY_TEXT, 'tts_text': TTS_TEXT, 'candidates': []}
    for i, c in enumerate(CANDIDATES, 1):
        fname = f"{c['key']}_{c['voice_id'].replace(' ', '_').replace('(', '').replace(')', '')}.mp3"
        out_path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(out_path) or os.path.getsize(out_path) < 1000:
            print(f"[{i}/5] 合成 {c['voice_id']} ({c['name']}, speed={c['speed']}) ...")
            for attempt in range(6):
                try:
                    dur, _ = minimax_tts.synth(TTS_TEXT, 'zh', 'speech-2.8-hd', c['voice_id'], str(c['speed']), out_path)
                    break
                except minimax_tts.ApiError as e:
                    if e.code == 1002:
                        wait = 4 + 2 * attempt
                        print(f"  限流 1002，等待 {wait}s 重试...")
                        time.sleep(wait)
                        continue
                    raise
            time.sleep(1.2)
        else:
            print(f"[{i}/5] 复用缓存 {fname}")
        dur = minimax_tts.probe_seconds(out_path)
        rec = dict(c)
        rec['file'] = f'voices/{fname}'
        rec['duration'] = round(dur, 2) if dur else None
        meta['candidates'].append(rec)
        print(f"  -> {fname}  ({rec['duration']} s)")

    meta_path = os.path.join(OUT_DIR, 'voices.json')
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f'完成：{meta_path}')


if __name__ == '__main__':
    main()
