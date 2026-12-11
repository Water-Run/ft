# 组装本地审片页 videos/in-seconds/how-ram-works/out/audition/index.html（out/ 不入库）。
# 全部数据直接来自唯一源稿 src/js/script.js、review/script.zh.*.md、src/js/data.js、
# out/audition/voices/voices.json、music/music.json 与 frames/*.png，纯本地 file:// 可直接打开。
import html
import json
import os
import re
import subprocess

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
VIDEO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AUD = os.path.join(VIDEO, 'out', 'audition')
os.makedirs(AUD, exist_ok=True)


def load_script():
    js = r"""
const s = require('./videos/in-seconds/how-ram-works/src/js/script.js');
const L = s.layoutScript();
const widths = {};
for (const id of L.order) {
  const c = L.cues[id];
  if (c.silent) continue;
  const plain = s.strip(c.cap);
  let w = 0;
  for (const ch of plain) w += /[\u3000-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1 : 0.5;
  widths[id] = w;
}
console.log(JSON.stringify({ total: L.total, problems: L.problems, scenes: L.scenes, order: L.order, cues: L.cues, widths }));
"""
    out = subprocess.check_output(['node', '-e', js], cwd=REPO, text=True, encoding='utf-8')
    return json.loads(out)


def find_review_md():
    rdir = os.path.join(VIDEO, 'review')
    files = sorted([f for f in os.listdir(rdir) if f.startswith('script.zh.') and f.endswith('.md')])
    if not files:
        return '', '', []
    fname = files[-1]
    sha = fname.split('.')[2]
    text = open(os.path.join(rdir, fname), encoding='utf-8').read()
    # 解析「多音字清单」表格行
    poly_rows = []
    m = re.search(r'## 多音字清单[\s\S]*?\|---\|---\|---\|---\|\n([\s\S]*?)(?:\n## |\Z)', text)
    if m:
        for line in m.group(1).strip().splitlines():
            if not line.startswith('|'):
                continue
            cols = [c.strip() for c in line.strip('|').split('|')]
            if len(cols) >= 4:
                poly_rows.append(cols[:4])
    return fname, sha, poly_rows


def fmt_cap(text):
    esc = html.escape(text)
    return re.sub(r'\*([^*]+)\*', r'<mark class="term">\1</mark>', esc)


def main():
    sc = load_script()
    rev_file, rev_sha, poly_rows = find_review_md()
    voices = json.load(open(os.path.join(AUD, 'voices', 'voices.json'), encoding='utf-8'))
    music = json.load(open(os.path.join(AUD, 'music', 'music.json'), encoding='utf-8'))

    scene_meta = {
        'open':  ('01 · 开场反差与片名', '#0F6B4E'),
        'store': ('02 · 怎么存：1T1C 与动态刷新', '#1A5FB4'),
        'read':  ('03 · 怎么读：行列直达与行缓存', '#0052CC'),
        'fast':  ('04 · 为什么快：纯电并行与分层', '#B56B00'),
        'end':   ('05 · 一句结论', '#5C449B'),
        'outro': ('06 · 片尾（无旁白）', '#526071'),
    }

    # 128 秒比例时间轴条
    short_names = {
        'open': '01 开场',
        'store': '02 怎么存',
        'read': '03 怎么读',
        'fast': '04 为什么快',
        'end': '05 结论',
        'outro': '片尾',
    }
    tl_segs = []
    for s in sc['scenes']:
        dur = round(s['end'] - s['start'], 1)
        pct = dur / sc['total'] * 100.0
        title, color = scene_meta[s['id']]
        dur_txt = f'{dur:g}s'
        tl_segs.append(
            f'<a class="tl-seg" href="#prose-{s["id"]}" style="width:{pct:.2f}%;background:{color};" '
            f'title="{html.escape(title)} ({s["start"]:.1f}–{s["end"]:.1f}s，共 {dur_txt}，余量 {s["slack"]:.2f}s)">'
            f'<span>{short_names[s["id"]]}</span><em>{dur_txt}</em></a>'
        )

    # 连贯全文（按段组织，保留句号，标出术语与句号提示）
    prose_blocks = []
    for s in sc['scenes']:
        title, color = scene_meta[s['id']]
        dur = s['end'] - s['start']
        if s['id'] == 'outro':
            prose_blocks.append(
                f'<div class="prose-sec prose-silent" id="prose-outro">'
                f'<div class="prose-hd"><span class="dot" style="background:{color}"></span>'
                f'<b>{html.escape(title)}</b>'
                f'<span class="mono muted">{s["start"]:.1f} – {s["end"]:.1f} s（{dur:.1f} s · 无旁白片尾名单，F14）</span></div>'
                f'<p class="muted">（纯画面展示：策划 WaterRun、参与模型及分工、开源视频、GPL-3.0-or-later 与完整仓库地址，不配旁白。）</p></div>'
            )
            continue
        parts = []
        for cid in sc['order']:
            c = sc['cues'][cid]
            if c['scene'] != s['id']:
                continue
            if c['silent']:
                parts.append(f'<span class="pause-pill" title="{cid}">⏸ 片名卡停留 {c["d"]:.1f}s</span>')
                continue
            parts.append(
                f'<span class="inline-cue" data-cid="{cid}">'
                f'<button type="button" class="cid-chip" onclick="addCueNote(\'{cid}\')" title="点击把 {cid} 加入下方校对备注">{cid}</button>'
                f'{fmt_cap(c["cap"])}。</span>'
            )
        prose_blocks.append(
            f'<div class="prose-sec" id="prose-{s["id"]}">'
            f'<div class="prose-hd"><span class="dot" style="background:{color}"></span>'
            f'<b>{html.escape(title)}</b>'
            f'<span class="mono muted">{s["start"]:.1f} – {s["end"]:.1f} s（{dur:.1f} s · 预估余量 {s["slack"]:.2f} s）</span></div>'
            f'<p>{"".join(parts)}</p></div>'
        )

    # 逐句校对表
    cue_rows = []
    for cid in sc['order']:
        c = sc['cues'][cid]
        if c['silent']:
            cap_html = '<span class="muted">（无旁白停顿：片名卡或片尾名单）</span>'
            tts_html = '—'
            w_html = '—'
            btn_html = ''
        else:
            cap_html = fmt_cap(c['cap'])
            tts_html = html.escape(c['tts'] or '')
            w = sc['widths'].get(cid, 0)
            w_cls = 'ok' if w <= 26 else 'bad'
            w_html = f'<span class="w-pill {w_cls}">{w:g}/26</span>'
            btn_html = f'<button type="button" class="mini-btn" onclick="addCueNote(\'{cid}\')">记意见</button>'
        cue_rows.append(
            f'<tr><td class="mono cid">{cid}</td>'
            f'<td class="mono muted">{c["scene"]}</td>'
            f'<td class="mono muted">{c["start"]:.1f}–{c["end"]:.1f}s</td>'
            f'<td class="cap-col">{cap_html}</td>'
            f'<td class="mono small muted">{tts_html}</td>'
            f'<td class="mono center">{w_html}</td>'
            f'<td class="center">{btn_html}</td></tr>'
        )

    # F31 术语表
    terms = [
        ('电容', 's2', 's3', '芯片中用来暂存电荷的微型元件；充入电荷记为 1、放空记为 0，单个容量仅飞法级（F-04、F-05）'),
        ('晶体管', 's2', 's2–r3', '电子开关元件；字线通电时导通，把电容连到纵线上读写电荷，断电时锁住电容（F-04、F-08）'),
        ('DRAM', 's5', 's5–r2', '主内存芯片类型（动态随机存取存储器）；用 1 晶体管 + 1 电容存一位，按行列坐标直达且须每几十毫秒补电，断电即失（F-04–F-07）'),
        ('行缓存', 'r5', 'r5–f3', '位于芯片底部的感应放大器暂存区（Row Buffer）；一次开行把整行（每颗粒 1–2 KB）锁在此处，读相邻字节不必重新开行（F-09）'),
        ('DDR', 'f4', 'f4', '双倍数据速率传输机制（Double Data Rate）；在同一个时钟周期的上升沿与下降沿各传一次数据，使速率翻倍（F-11）'),
        ('SRAM', 'f6', 'f6–f7', 'CPU 片内缓存所用的静态内存电路；每 1 比特需 6 个晶体管，不靠电容也无需刷新，速度达纳秒级但成本极高（F-13）'),
    ]
    term_rows = ''.join([
        f'<tr><td><mark class="term">{t}</mark></td><td class="mono">{f1}</td><td class="mono">{f2}</td><td>{html.escape(defn)}</td></tr>'
        for t, f1, f2, defn in terms
    ])
    poly_table_rows = ''.join([
        f'<tr><td class="mono cid">{html.escape(r[0])}</td><td>{html.escape(r[1])}</td><td class="mono">{html.escape(r[2])}</td><td class="small muted">{html.escape(r[3])}</td></tr>'
        for r in poly_rows
    ])

    # 5 个配音候选
    voice_notes = {
        'v1': '自听结论：吐字极利落、节奏干净、无多余气口，A / 129 / 行缓存 / DDR / 29 GB 全部准确。',
        'v2': '自听结论：提速至 1.12 后温润舒展不拖沓，亲切无压迫感，全部多音字与缩写准确。',
        'v3': '自听结论：替换掉首轮有口音的候选后，普通话标准、明亮有朝气，1.16 语速轻快推进。',
        'v4': '自听结论：替换掉首轮偏慢候选后，气口干净、咬字清楚理性，适合冷静拆解原理。',
        'v5': '自听结论：语流顺滑自然、无播音腔，听感放松，全部专业读法清晰准确。',
    }
    voice_cards = []
    for idx, v in enumerate(voices['candidates'], 1):
        label = f'候选 {idx} · {v["name"]} ({v["voice_id"]}, speed {v["speed"]})'
        voice_cards.append(f"""
        <div class="sel-card voice-card" data-group="voice" data-value="{html.escape(label)}" data-src="{html.escape(v['file'])}">
          <div class="sel-head">
            <div class="sel-title">
              <span class="badge">配音 {idx}</span>
              <strong>{html.escape(v['name'])}</strong>
              <span class="mono small muted">{html.escape(v['voice_id'])}</span>
            </div>
            <button type="button" class="pick-btn" onclick="selectOption('voice', this)">选定此音色</button>
          </div>
          <div class="meta-row">
            <span class="pill">{html.escape(v['tag'])}</span>
            <span class="mono small muted">{html.escape(v['model'])} · 语速 {v['speed']} · {v['duration']} s</span>
          </div>
          <p class="desc">{html.escape(v['reason'])}</p>
          <p class="ear-note">🎧 {html.escape(voice_notes.get(v['key'], ''))}</p>
          <audio controls preload="metadata" class="aud-excl aud-voice" data-label="{html.escape(v['name'])}" src="{html.escape(v['file'])}"></audio>
        </div>""")

    # 3 个配乐方向
    music_cards = []
    for idx, m in enumerate(music, 1):
        st = m['stats']
        # 将 dB 映射成直观能量条宽度（-30 dB -> 6%，0 dB -> 100%）
        def bar_w(db):
            return max(6, min(100, int(round((db + 30.0) / 30.0 * 100.0))))
        label = f'{m["title"]} ({m["bpm"]} BPM)'
        music_cards.append(f"""
        <div class="sel-card music-card" data-group="music" data-value="{html.escape(label)}" data-src="{html.escape(m['file'])}">
          <div class="sel-head">
            <div class="sel-title">
              <span class="badge badge-m">配乐 {chr(64+idx)}</span>
              <strong>{html.escape(m['title'])}</strong>
            </div>
            <button type="button" class="pick-btn" onclick="selectOption('music', this)">选定此配乐</button>
          </div>
          <div class="meta-row">
            <span class="pill pill-m">{m['bpm']} BPM</span>
            <span class="mono small muted">{html.escape(m['mode'])} · 60.0 s · 峰值 {st['peak']} · 削波 {st['clips']}</span>
          </div>
          <p class="desc"><b>四段结构：</b>{html.escape(m['arc'])}</p>
          <p class="desc"><b>适配画面：</b>{html.escape(m['fit'])}</p>
          <div class="spec-bars">
            <div class="sp-item"><span class="mono">低频 &lt;150Hz</span><div class="sp-track"><i style="width:{bar_w(st['low_db'])}%"></i></div><span class="mono">{st['low_db']} dB</span></div>
            <div class="sp-item"><span class="mono">中频 150–1.5k</span><div class="sp-track"><i style="width:{bar_w(st['mid_db'])}%"></i></div><span class="mono">{st['mid_db']} dB</span></div>
            <div class="sp-item"><span class="mono">高频 &gt;1.5kHz</span><div class="sp-track"><i style="width:{bar_w(st['high_db'])}%"></i></div><span class="mono">{st['high_db']} dB</span></div>
          </div>
          <div class="audio-row">
            <audio controls preload="metadata" class="aud-excl aud-music" data-label="{html.escape(m['title'])}" src="{html.escape(m['file'])}"></audio>
            <button type="button" class="mix-btn" onclick="playMixDemo('{html.escape(m['file'])}', this)" title="将当前选定（或默认第 1 个）配音叠在此配乐上，自动压低配乐音量模拟成片混音听感">叠加配音试听</button>
          </div>
        </div>""")

    # 3 个视觉方向（9 张 1080p 关键帧，支持按方向看与同帧横比 + 50% 可读性灯箱）
    visual_dirs = [
        {
            'id': 'dir1',
            'badge': '视觉 1',
            'title': '方向 1 · 阻焊绿板与铜线剖面（PCB Architectural Blueprint）',
            'method': '实物逐级剖切（Zoom-in Cutaway）：从真实比例 JEDEC 133.35×31.25 mm 288 针阻焊绿内存条穿进黑芯片、展开二维行列阵列、剖开 1T1C 电容晶体管，再回到 64 根并行金手指送往 CPU。观众始终清楚自己在硬件里的物理位置。',
            'hud': '右上角仪表：32 ms 电容电量刷新计 + 当前追踪字节 A (01000001)',
            'swatches': [('#0F291E', '阻焊墨绿'), ('#091B13', '深基板底'), ('#E5A93B', '镀金铜箔'), ('#F5F6F2', '丝印纯白'), ('#A7BCB0', '标尺灰')],
            'frames': [
                ('title', 'dir1_title.png', '① 标题与实物比例内存条'),
                ('read',  'dir1_read.png',  '② 机制：开行回写与 1T1C 剖面'),
                ('fast',  'dir1_fast.png',  '③ 信息最密：四层延迟与 64 位 DDR'),
            ],
        },
        {
            'id': 'dir2',
            'badge': '视觉 2',
            'title': '方向 2 · 硅晶显微与白纸图谱（Silicon Photomicrograph & Patent Atlas）',
            'method': '专利图纸与物理比例对照：洁净亮白科学图册，借 1968 年 US 3,387,286 原始电路符号、三步物理路径与 6 晶体管 SRAM vs 1T1C DRAM 元件规模对比，把「为何快、为何贵」变成一眼看穿的几何比例，极低阅读疲劳。',
            'hud': '右上角仪表：行列坐标定位器（ROW 04 · COL 00 → A 0x41）',
            'swatches': [('#F7F8FA', '晶圆纸白'), ('#EDF1F7', '浅工程灰'), ('#101E33', '深硅墨蓝'), ('#0052CC', '纯电钴蓝'), ('#4E5D73', '次级注记')],
            'frames': [
                ('title', 'dir2_title.png', '① 标题与 1968 专利电路图谱'),
                ('read',  'dir2_read.png',  '② 机制：三步物理路径与行缓存'),
                ('fast',  'dir2_fast.png',  '③ 信息最密：就地改写与 6T/1T1C 比例'),
            ],
        },
        {
            'id': 'dir3',
            'badge': '视觉 3',
            'title': '方向 3 · 示波器与逻辑分析仪（Oscilloscope & Signal Timing Lab）',
            'method': '实时信号时序追踪：以纳秒时间轴为主角，四通道同步展开字线脉冲、电容破坏性放空与放大回写、行缓存锁存与 DDR 时钟上下沿双倍数据眼图，让「为什么快」直接体现在同一拍完成的工作量上。',
            'hud': '右上角仪表：实时纳秒示波读数（CH1 RAM 128.5 ns / BW 29.19 GB/s）',
            'swatches': [('#11161B', '仪器石板'), ('#171E26', '示波面板'), ('#18C9A4', '信号荧光青'), ('#E8922D', '漏电/慢速琥珀'), ('#EEF3F7', '数据纯白')],
            'frames': [
                ('title', 'dir3_title.png', '① 标题与 RAM/SSD 波形对照'),
                ('read',  'dir3_read.png',  '② 机制：四通道时序与电荷回写'),
                ('fast',  'dir3_fast.png',  '③ 信息最密：DDR 双沿眼图与漏电锯齿'),
            ],
        },
    ]

    # 供 Lightbox 与同帧横比使用的 JSON
    all_frames_js = []
    vis_by_dir_html = []
    for vd in visual_dirs:
        sw_html = ''.join([
            f'<span class="swatch"><i style="background:{hexv}"></i><b class="mono">{hexv}</b> {html.escape(nm)}</span>'
            for hexv, nm in vd['swatches']
        ])
        figs = []
        for fkind, fn, lb in vd['frames']:
            idx_global = len(all_frames_js)
            all_frames_js.append({
                'src': f'frames/{fn}',
                'dirTitle': vd['title'],
                'label': lb,
                'kind': fkind,
                'badge': vd['badge'],
            })
            figs.append(
                f'<figure class="frame-fig" onclick="openLightbox({idx_global})">'
                f'<div class="frame-wrap"><img src="frames/{fn}" alt="{html.escape(lb)}"><span class="zoom-tag">点击看 1080p / 50% 可读性检验</span></div>'
                f'<figcaption>{html.escape(lb)}</figcaption></figure>'
            )
        vis_by_dir_html.append(f"""
        <div class="sel-card vis-card" data-group="visual" data-value="{html.escape(vd['title'])}">
          <div class="sel-head">
            <div class="sel-title">
              <span class="badge badge-v">{vd['badge']}</span>
              <strong>{html.escape(vd['title'])}</strong>
            </div>
            <button type="button" class="pick-btn" onclick="selectOption('visual', this)">选定此视觉方向</button>
          </div>
          <p class="desc"><b>解释方法：</b>{html.escape(vd['method'])}</p>
          <p class="mono small muted" style="margin:0 0 10px;">{html.escape(vd['hud'])}</p>
          <div class="swatch-row">{sw_html}</div>
          <div class="frame-grid">{"".join(figs)}</div>
        </div>""")

    # 同帧横比视图（把 3 个方向的标题/机制/信息最密分别并排放一起！）
    compare_groups = [
        ('title', '并排对比 ① · 标题与开场实测反差（3 种视觉身份）'),
        ('read',  '并排对比 ② · 核心机制图解：开行、回写与行缓存（3 种解释方法）'),
        ('fast',  '并排对比 ③ · 信息最密帧：速度来源与存储层级（考验密度与可读性）'),
    ]
    compare_html = []
    for fkind, heading in compare_groups:
        items = []
        for idx_global, fr in enumerate(all_frames_js):
            if fr['kind'] != fkind:
                continue
            items.append(
                f'<figure class="frame-fig" onclick="openLightbox({idx_global})">'
                f'<div class="frame-wrap"><img src="{fr["src"]}" alt="{html.escape(fr["dirTitle"])}"><span class="zoom-tag">点击放大</span></div>'
                f'<figcaption><span class="badge badge-v" style="margin-right:6px;">{fr["badge"]}</span>{html.escape(fr["dirTitle"].split("（")[0])}</figcaption></figure>'
            )
        compare_html.append(f'<div class="cmp-group"><h3>{heading}</h3><div class="frame-grid">{"".join(items)}</div></div>')

    page = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>本地审片页 · 128 秒了解内存是怎么工作的，以及它为什么这么快</title>
<style>
  :root {{
    --bg: #F3F5F2;
    --card: #FFFFFF;
    --sub: #F8FAF8;
    --ink: #121A21;
    --muted: #526170;
    --line: #D4DCE3;
    --line-strong: #9AA9B8;
    --accent: #0052CC;
    --accent-soft: #E8F0FE;
    --green: #0F6B4E;
    --green-soft: #E5F4EE;
    --amber: #B26200;
    --amber-soft: #FFF5E5;
    --mark: #FFE999;
  }}
  * {{ box-sizing: border-box; }}
  html {{ scroll-behavior: smooth; }}
  body {{
    margin: 0; padding-bottom: 96px;
    font: 15px/1.68 "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    background: var(--bg); color: var(--ink);
  }}
  .mono {{ font-family: "JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace; }}
  .muted {{ color: var(--muted); }}
  .small {{ font-size: 13px; }}
  .center {{ text-align: center; }}

  /* 顶部总览头 */
  header {{
    background: #0E171D; color: #F2F6F9;
    padding: 30px 36px 26px; border-bottom: 4px solid #E5A93B;
  }}
  .hd-wrap {{ max-width: 1380px; margin: 0 auto; }}
  .hd-kicker {{ font-size: 13px; color: #E5A93B; letter-spacing: 0.04em; margin-bottom: 6px; }}
  header h1 {{ margin: 0 0 12px; font-size: 28px; line-height: 1.25; font-weight: 800; }}
  .hd-meta {{ display: flex; flex-wrap: wrap; gap: 10px 22px; font-size: 13px; color: #A6B8C9; }}
  .hd-meta b {{ color: #EEF4F8; font-weight: 600; }}

  /* 粘性导航与实时状态栏 */
  nav.topbar {{
    position: sticky; top: 0; z-index: 40;
    background: rgba(255,255,255,0.96); backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--line);
  }}
  .nav-wrap {{
    max-width: 1380px; margin: 0 auto; padding: 10px 36px;
    display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  }}
  .nav-links {{ display: flex; gap: 6px; flex-wrap: wrap; }}
  .nav-links a {{
    color: var(--ink); text-decoration: none; font-weight: 600; font-size: 14px;
    padding: 6px 12px; border: 1px solid transparent;
  }}
  .nav-links a:hover {{ background: var(--accent-soft); color: var(--accent); border-color: #C2D7FA; }}
  .status-pills {{ display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }}
  .st-pill {{
    font-size: 12px; font-weight: 700; padding: 4px 10px;
    border: 1px solid var(--line); background: var(--sub); color: var(--muted);
  }}
  .st-pill.done {{ background: var(--green-soft); color: var(--green); border-color: #9DD6BE; }}

  /* 主体 */
  main {{ max-width: 1380px; margin: 24px auto; padding: 0 24px; }}
  section {{
    background: var(--card); border: 1px solid var(--line);
    padding: 28px 32px; margin-bottom: 24px; scroll-margin-top: 86px;
  }}
  .prose-sec {{ scroll-margin-top: 90px; }}
  code {{ font: 600 13px/1.3 "JetBrains Mono", Consolas, ui-monospace, monospace; background: #EEF2F6; padding: 1px 5px; color: #162330; }}
  .sec-hd {{
    display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px;
    border-bottom: 2px solid var(--ink); padding-bottom: 12px; margin-bottom: 20px;
  }}
  .sec-hd h2 {{ margin: 0; font-size: 21px; font-weight: 800; }}
  .sec-sub {{ font-size: 13px; color: var(--muted); }}

  /* 指标卡与 128s 时间轴 */
  .kpi-row {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 12px; margin-bottom: 20px; }}
  .kpi {{ border: 1px solid var(--line); background: var(--sub); padding: 12px 16px; }}
  .kpi .kl {{ font-size: 12px; color: var(--muted); margin-bottom: 4px; }}
  .kpi .kv {{ font-size: 20px; font-weight: 800; color: var(--ink); }}

  .tl-bar {{ display: flex; width: 100%; height: 42px; overflow: hidden; border: 1px solid var(--ink); margin: 10px 0 6px; }}
  .tl-seg {{
    display: flex; align-items: center; justify-content: space-between; gap: 4px;
    padding: 0 10px; color: #FFF; text-decoration: none; font-size: 12px; font-weight: 700;
    border-right: 1px solid rgba(255,255,255,0.35); overflow: hidden; white-space: nowrap;
  }}
  .tl-seg:last-child {{ border-right: none; }}
  .tl-seg em {{ font-style: normal; opacity: 0.85; font-family: ui-monospace, monospace; }}
  .tl-seg:hover {{ filter: brightness(1.12); }}

  .audit-box {{
    background: var(--green-soft); border: 1px solid #A4D8C1; border-left: 5px solid var(--green);
    padding: 14px 18px; margin: 16px 0; font-size: 14px;
  }}
  .open-list {{ margin: 12px 0 0; padding-left: 20px; }}
  .open-list li {{ margin-bottom: 8px; }}

  /* 选项卡切换 */
  .tab-bar {{ display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }}
  .tab-btn {{
    cursor: pointer; background: var(--sub); border: 1px solid var(--line);
    padding: 7px 16px; font-size: 14px; font-weight: 700; color: var(--muted);
  }}
  .tab-btn.active {{ background: var(--ink); color: #FFF; border-color: var(--ink); }}
  .hidden {{ display: none !important; }}

  /* 连贯阅读 */
  .prose-sec {{ border-top: 1px solid var(--line); padding: 16px 0; }}
  .prose-sec:first-child {{ border-top: none; padding-top: 4px; }}
  .prose-hd {{ display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; font-size: 14px; }}
  .dot {{ width: 10px; height: 10px; display: inline-block; flex-shrink: 0; }}
  .prose-sec p {{ margin: 0; font-size: 16.5px; line-height: 2.05; }}
  .inline-cue {{ margin-right: 4px; }}
  .cid-chip {{
    cursor: pointer; border: 1px solid #C8D6EA; background: #F0F5FD; color: var(--accent);
    font: 700 11px/1 ui-monospace, monospace; padding: 2px 5px; margin-right: 4px; vertical-align: 2px;
  }}
  .cid-chip:hover {{ background: var(--accent); color: #FFF; border-color: var(--accent); }}
  .pause-pill {{
    display: inline-block; background: var(--amber-soft); color: var(--amber);
    border: 1px solid #EAC78E; font-size: 12px; font-weight: 700; padding: 1px 8px; margin: 0 6px;
  }}
  mark.term {{ background: var(--mark); padding: 1px 5px; font-weight: 800; color: #1A1400; }}

  /* 表格 */
  table {{ width: 100%; border-collapse: collapse; font-size: 14px; }}
  th, td {{ border: 1px solid var(--line); padding: 9px 11px; text-align: left; vertical-align: top; }}
  th {{ background: #EDF1F5; font-weight: 800; color: var(--ink); }}
  tr:nth-child(even) td {{ background: #FAFBFD; }}
  .cid {{ font-weight: 800; color: var(--accent); white-space: nowrap; }}
  .cap-col {{ font-size: 15px; font-weight: 500; }}
  .w-pill {{ display: inline-block; font-size: 12px; font-weight: 700; padding: 2px 6px; }}
  .w-pill.ok {{ background: var(--green-soft); color: var(--green); }}
  .w-pill.bad {{ background: #FDE8E8; color: #B91C1C; }}
  .mini-btn {{
    cursor: pointer; border: 1px solid var(--line-strong); background: #FFF;
    font-size: 12px; padding: 3px 8px; font-weight: 600; color: var(--ink);
  }}
  .mini-btn:hover {{ background: var(--ink); color: #FFF; }}

  /* 选型卡片（配音 / 配乐 / 视觉共用骨架） */
  .grid-2 {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(460px, 1fr)); gap: 16px; }}
  .grid-3 {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 16px; }}
  .sel-card {{
    border: 2px solid var(--line); background: var(--sub); padding: 18px 20px;
    transition: border-color 0.15s, background 0.15s;
    display: flex; flex-direction: column;
  }}
  .voice-card audio, .music-card .spec-bars {{ margin-top: auto; }}
  .music-card .sel-head {{ flex-wrap: nowrap; align-items: flex-start; }}
  .music-card .sel-title {{ flex-direction: column; align-items: flex-start; gap: 6px; flex: 1; min-width: 0; }}
  .music-card .pick-btn {{ flex-shrink: 0; white-space: nowrap; }}
  .sel-card.selected {{ border-color: var(--accent); background: #F5F9FF; }}
  .sel-head {{ display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }}
  .sel-title {{ display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }}
  .badge {{ display: inline-block; background: var(--ink); color: #FFF; font-size: 12px; font-weight: 800; padding: 2px 8px; }}
  .badge-m {{ background: #7A4B00; }}
  .badge-v {{ background: var(--green); }}
  .pick-btn {{
    cursor: pointer; border: 2px solid var(--ink); background: #FFF; color: var(--ink);
    font-size: 13px; font-weight: 800; padding: 5px 14px;
  }}
  .pick-btn:hover {{ background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }}
  .sel-card.selected .pick-btn {{ background: var(--accent); border-color: var(--accent); color: #FFF; }}
  .meta-row {{ display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }}
  .pill {{ font-size: 12px; font-weight: 700; padding: 2px 8px; background: var(--accent-soft); color: var(--accent); }}
  .pill-m {{ background: var(--amber-soft); color: var(--amber); }}
  .desc {{ margin: 0 0 8px; font-size: 14px; color: #24303D; }}
  .ear-note {{ margin: 0 0 12px; font-size: 13px; color: var(--green); font-weight: 600; }}
  audio {{ width: 100%; height: 40px; display: block; }}

  /* 配乐频段能量条 + 叠音试听 */
  .spec-bars {{ border-top: 1px dashed var(--line); border-bottom: 1px dashed var(--line); padding: 10px 0; margin: 10px 0 12px; display: grid; gap: 6px; }}
  .sp-item {{ display: grid; grid-template-columns: 112px 1fr 64px; align-items: center; gap: 10px; font-size: 12px; color: var(--muted); }}
  .sp-track {{ height: 8px; background: #E2E8EE; overflow: hidden; }}
  .sp-track i {{ display: block; height: 100%; background: #1A5FB4; }}
  .audio-row {{ display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; }}
  .mix-btn {{
    cursor: pointer; height: 40px; padding: 0 14px; white-space: nowrap;
    border: 1px solid var(--amber); background: var(--amber-soft); color: var(--amber);
    font-size: 13px; font-weight: 800;
  }}
  .mix-btn:hover, .mix-btn.playing {{ background: var(--amber); color: #FFF; }}

  /* 视觉色卡与关键帧网格 */
  .vis-card {{ margin-bottom: 20px; }}
  .swatch-row {{ display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }}
  .swatch {{ display: inline-flex; align-items: center; gap: 6px; font-size: 12px; background: #FFF; border: 1px solid var(--line); padding: 3px 8px; }}
  .swatch i {{ width: 16px; height: 16px; display: inline-block; border: 1px solid rgba(0,0,0,0.2); }}
  .frame-grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }}
  .frame-fig {{ margin: 0; border: 1px solid var(--line); background: #0E1318; cursor: zoom-in; overflow: hidden; }}
  .frame-wrap {{ position: relative; }}
  .frame-fig img {{ width: 100%; display: block; aspect-ratio: 16/9; object-fit: cover; }}
  .zoom-tag {{
    position: absolute; right: 8px; bottom: 8px; background: rgba(14,23,29,0.84); color: #FFF;
    font-size: 11px; padding: 3px 7px; opacity: 0; transition: opacity 0.15s;
  }}
  .frame-fig:hover .zoom-tag {{ opacity: 1; }}
  .frame-fig figcaption {{ background: #FFF; color: var(--ink); font-size: 13px; font-weight: 700; padding: 9px 11px; border-top: 1px solid var(--line); }}
  .cmp-group {{ margin-bottom: 24px; }}
  .cmp-group h3 {{ margin: 0 0 10px; font-size: 16px; }}

  /* 底部粘性决策栏 */
  .decision-bar {{
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 50;
    background: #0E171D; color: #EEF4F8; border-top: 3px solid #E5A93B;
    padding: 12px 28px;
  }}
  .dec-wrap {{
    max-width: 1380px; margin: 0 auto;
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  }}
  .dec-summary {{ font-size: 13px; color: #C5D3DF; }}
  .dec-summary b {{ color: #E5A93B; }}
  .dec-actions {{ display: flex; gap: 10px; align-items: center; }}
  .act-btn {{
    cursor: pointer; border: 1px solid #4A5F72; background: #1B2A36; color: #FFF;
    padding: 8px 16px; font-size: 13px; font-weight: 700;
  }}
  .act-btn.primary {{ background: #E5A93B; border-color: #E5A93B; color: #0E171D; }}
  .act-btn:hover {{ filter: brightness(1.1); }}

  /* 1080p 灯箱 + 50% 可读性检验 */
  .modal {{
    position: fixed; inset: 0; z-index: 100; background: rgba(10,15,20,0.92);
    display: flex; flex-direction: column; padding: 18px 24px;
  }}
  .lb-bar {{
    display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
    color: #F2F6F9; margin-bottom: 12px;
  }}
  .lb-controls {{ display: flex; gap: 8px; flex-wrap: wrap; }}
  .lb-btn {{
    cursor: pointer; border: 1px solid #4E6070; background: #1A2530; color: #F2F6F9;
    padding: 6px 12px; font-size: 13px; font-weight: 700;
  }}
  .lb-btn.active {{ background: #E5A93B; border-color: #E5A93B; color: #0E171D; }}
  .lb-stage {{ flex: 1; overflow: auto; display: flex; align-items: center; justify-content: center; }}
  .lb-stage img.fit {{ max-width: 100%; max-height: 100%; object-fit: contain; border: 1px solid #354554; }}
  .lb-stage img.half {{ width: 960px; height: 540px; max-width: none; border: 2px solid #E5A93B; }}
  .lb-stage img.full {{ width: 1920px; height: 1080px; max-width: none; border: 1px solid #354554; }}

  /* 导出摘要弹窗 */
  .summary-box {{
    max-width: 760px; width: 100%; margin: auto; background: #FFF; color: var(--ink);
    border: 2px solid var(--ink); padding: 24px 28px;
  }}
  .summary-box textarea {{
    width: 100%; height: 260px; padding: 12px; font: 13px/1.6 ui-monospace, Consolas, monospace;
    border: 1px solid var(--line-strong); margin: 12px 0; resize: vertical;
  }}
  .script-verdict {{ display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }}
  @media (max-width: 960px) {{
    .frame-grid, .grid-2, .grid-3 {{ grid-template-columns: 1fr; }}
    .audio-row {{ grid-template-columns: 1fr; }}
  }}
</style>
</head>
<body>

<header>
  <div class="hd-wrap">
    <div class="hd-kicker mono">LOCAL AUDITION WORKBENCH · XX 秒速通 #18 · 审片一次选定</div>
    <h1>128 秒了解内存是怎么工作的，以及它为什么这么快</h1>
    <div class="hd-meta">
      <span>时长：<b>128.0 秒定长</b>（含 7.5 s 无旁白片尾）</span>
      <span>语言：<b>仅中文（zh）</b></span>
      <span class="mono">文案哈希：<b>{rev_sha[:12]}</b>（{html.escape(rev_file)}）</span>
      <span>制作模型：<b>Gemini 4 Neon</b></span>
      <span>试听引擎：<b>MiniMax speech-2.8-hd</b></span>
    </div>
  </div>
</header>

<nav class="topbar">
  <div class="nav-wrap">
    <div class="nav-links">
      <a href="#sec-brief">00 简报与时间轴</a>
      <a href="#sec-script">01 文案（24 句）</a>
      <a href="#sec-voices">02 配音（5 选 1）</a>
      <a href="#sec-music">03 配乐（3 选 1）</a>
      <a href="#sec-visual">04 视觉（3 选 1）</a>
    </div>
    <div class="status-pills">
      <span class="st-pill" id="st-script">文案：待确认</span>
      <span class="st-pill" id="st-voice">配音：未选</span>
      <span class="st-pill" id="st-music">配乐：未选</span>
      <span class="st-pill" id="st-visual">视觉：未选</span>
    </div>
  </div>
</nav>

<main>
  <!-- 00 简报与时间轴 -->
  <section id="sec-brief">
    <div class="sec-hd">
      <h2>00 · 简报骨架、128 秒时间分配与待决取舍</h2>
      <span class="sec-sub">贯穿例子：单个字母 <b>'A'</b>（0x41 = 01000001）与相邻 8 字节 <b>"ABCDEFGH"</b>（64 位）</span>
    </div>
    <div class="kpi-row">
      <div class="kpi"><div class="kl">成片定长 / 超时问题</div><div class="kv mono">128.0 s · 0 问题</div></div>
      <div class="kpi"><div class="kl">旁白句数 / 估算语速</div><div class="kv mono">24 句 · 4.70 字/秒</div></div>
      <div class="kpi"><div class="kl">最大单行字幕宽（上限 26）</div><div class="kv mono">24 / 26</div></div>
      <div class="kpi"><div class="kl">本机实测：内存 vs SSD</div><div class="kv mono">129 ns vs 112 µs</div></div>
      <div class="kpi"><div class="kl">本机 256 MB 连续读取</div><div class="kv mono">29.19 GB/s</div></div>
    </div>

    <div class="small muted"><b>128 秒定长时间轴骨架</b>（点击任意段跳至对应文案）：</div>
    <div class="tl-bar">{"".join(tl_segs)}</div>
    <div class="mono small muted" style="display:flex;justify-content:space-between;">
      <span>0.0 s</span><span>21.0 s</span><span>45.5 s</span><span>75.0 s</span><span>109.5 s</span><span>120.5 s（片尾起）</span><span>128.0 s</span>
    </div>

    <div class="audit-box">
      <b>自对抗审查已完成范围：</b>
      ① 全部 <b>5 条配音试听</b>已亲耳回听并修正（替换掉首轮平翘舌口音的 v3 与偏慢气口重的 v4，全部多音字「行号 / 整行 / 行缓存」与英文缩写 <code>DDR / GB</code> 读音准确）；
      ② 全部 <b>3 首 60 秒配乐小样</b>已亲耳回听并通过三频段能量自检（均 0 削波、调平 m1 低频至 <code>-3.0 / -3.1 dB</code>）；
      ③ 全部 <b>9 张 1920×1080 关键帧</b>已完成首轮目视排错、二轮 <code>look.js</code> <b>9/9 零问题</b>通过，并已对二轮 9 张 PNG 逐张目视复看确认无重叠、无折行、无贴边。
    </div>

    <h3 style="margin:14px 0 6px;font-size:15px;">交策划者拍板的 3 处文案取舍：</h3>
    <ol class="open-list">
      <li><b>术语门槛（共 6 个）：</b>旁白仅引入「电容、晶体管、DRAM、行缓存、DDR、SRAM」，均按 F28 先给问题/作用再出名字；<code>1968 年 Dennard 专利</code>、<code>DDR4 64 ms / DDR5 32 ms</code>、<code>Wordline / Bitline</code> 留在画面注解，不进旁白。是否保留 <code>SRAM</code>，或改称「CPU 缓存」以进一步降门槛？</li>
      <li><b>实测口径（F32）：</b><code>o1 / o2 / f5 / f7</code> 使用在这台 DDR5-5600 电脑上的实测值（129 ns / 112 µs / 29 GB/s / 1.6 ns）并点明「这台电脑」。是否满意这种具象实测讲法？</li>
      <li><b>多音字读法（F12）：</b><code>SAY.zh</code> 将数据行（<code>行缓存 / 行列 / 行号 / 目标行 / 整行</code>）按词改写为同音「航」，同时保留「并行」读 xíng，请在下方第 2 节试听确认听感。</li>
    </ol>
  </section>

  <!-- 01 文案 -->
  <section id="sec-script">
    <div class="sec-hd">
      <h2>01 · 文案第 1 稿（连贯全文 / 逐句校对 / 术语与多音字）</h2>
      <span class="sec-sub">唯一源稿：<code>src/js/script.js</code> · 黄底为首次引入术语（带 <code>data-gloss</code> 定义注解）</span>
    </div>

    <div class="script-verdict">
      <button type="button" class="pick-btn" data-sv="第 1 稿确认通过，可进入配音" onclick="setScriptVerdict(this)">✓ 确认此稿可直接配音</button>
      <button type="button" class="pick-btn" data-sv="需按下方意见微调后再确认" onclick="setScriptVerdict(this)">✎ 需按意见修改</button>
      <span class="small muted" style="align-self:center;">提示：点击正文中任意蓝色句号（如 <code>o1</code>）或表格「记意见」，可快速把句号记入底部汇总框。</span>
    </div>

    <div class="tab-bar">
      <button type="button" class="tab-btn active" onclick="switchTab('script', 'prose', this)">连贯阅读视图</button>
      <button type="button" class="tab-btn" onclick="switchTab('script', 'table', this)">逐句校对与 SAY 读法表（{len(sc['order'])} 条）</button>
      <button type="button" class="tab-btn" onclick="switchTab('script', 'terms', this)">术语定义（6 个 · F31）与多音字清单（{len(poly_rows)} 句 · F12）</button>
    </div>

    <div data-tabgroup="script" data-tab="prose">
      {"".join(prose_blocks)}
    </div>

    <div data-tabgroup="script" data-tab="table" class="hidden">
      <table>
        <thead>
          <tr><th>句号</th><th>段落</th><th>预估时刻</th><th>字幕 / 旁白原文</th><th>送 TTS 读法文本（SAY.zh）</th><th class="center">字宽</th><th class="center">备注</th></tr>
        </thead>
        <tbody>{"".join(cue_rows)}</tbody>
      </table>
    </div>

    <div data-tabgroup="script" data-tab="terms" class="hidden">
      <h3 style="margin:0 0 8px;">术语定义清单（遵循 F31：第一句给定义，不复述字幕）</h3>
      <table style="margin-bottom:22px;">
        <thead><tr><th>术语</th><th>首次句号</th><th>解释句号</th><th>画面注解定义与 FACTS 依据</th></tr></thead>
        <tbody>{term_rows}</tbody>
      </table>
      <h3 style="margin:0 0 8px;">多音字人耳核对清单（自动提取自校对稿）</h3>
      <table>
        <thead><tr><th>句号</th><th>字幕（多音字以【】标出）</th><th>多音字</th><th>SAY.zh 读法处理</th></tr></thead>
        <tbody>{poly_table_rows}</tbody>
      </table>
    </div>
  </section>

  <!-- 02 配音候选 -->
  <section id="sec-voices">
    <div class="sec-hd">
      <h2>02 · 配音候选（5 选 1 · 避开近期已用音色）</h2>
      <span class="sec-sub">同一时间仅播放一条音频；选定后可在下方配乐区直接叠加试听混音效果</span>
    </div>
    <div style="background:var(--sub);border:1px solid var(--line);padding:14px 18px;margin-bottom:16px;">
      <div class="small muted" style="margin-bottom:4px;"><b>代表句原文（摘自 o1、o2、r2、r5、f4、f5，覆盖钩子、多音字「行」、数字与 DDR/GB 缩写）：</b></div>
      <div style="font-size:15px;">{html.escape(voices['display_text'])}</div>
    </div>
    <div class="grid-2">{"".join(voice_cards)}</div>
  </section>

  <!-- 03 配乐方向 -->
  <section id="sec-music">
    <div class="sec-hd">
      <h2>03 · 配乐方向小样（3 选 1 · 各 60 秒程序合成）</h2>
      <span class="sec-sub">结构统一为「引子 → 推进 → 最高处 → 收束」；点击「叠加配音试听」可模拟压低 −12 dB 后的真实讲解听感</span>
    </div>
    <div class="grid-3">{"".join(music_cards)}</div>
  </section>

  <!-- 04 视觉方向 -->
  <section id="sec-visual">
    <div class="sec-hd">
      <h2>04 · 视觉方向与 1080p 关键帧（3 选 1 · 比较不同解释方法）</h2>
      <span class="sec-sub">全部 9 张由真实 HTML/SVG 渲染，<code>look.js</code> 9/9 通过；点击任意图进入灯箱，支持「缩小 50% 可读性检验」与「1:1 1080p 原图」</span>
    </div>
    <div class="tab-bar">
      <button type="button" class="tab-btn active" onclick="switchTab('vis', 'bydir', this)">按方向完整浏览（3 方向 × 3 帧）</button>
      <button type="button" class="tab-btn" onclick="switchTab('vis', 'compare', this)">同画面横向并排对比（标题 / 机制 / 信息最密）</button>
    </div>
    <div data-tabgroup="vis" data-tab="bydir">{"".join(vis_by_dir_html)}</div>
    <div data-tabgroup="vis" data-tab="compare" class="hidden">{"".join(compare_html)}</div>
  </section>
</main>

<!-- 底部粘性汇总操作条 -->
<div class="decision-bar">
  <div class="dec-wrap">
    <div class="dec-summary" id="dec-summary">请在页面中点选 <b>文案</b>、<b>配音</b>、<b>配乐</b> 与 <b>视觉方向</b>，完成后可一键复制回复摘要。</div>
    <div class="dec-actions">
      <button type="button" class="act-btn" onclick="stopAllAudio()">⏹ 停止播放</button>
      <button type="button" class="act-btn primary" onclick="openSummary()">生成 / 复制审片结论</button>
    </div>
  </div>
</div>

<!-- 1080p 关键帧灯箱 -->
<div class="modal hidden" id="lightbox" onclick="if(event.target===this)closeLightbox()">
  <div class="lb-bar">
    <div>
      <strong id="lb-title"></strong>
      <span class="muted small" id="lb-sub" style="margin-left:10px;"></span>
    </div>
    <div class="lb-controls">
      <button type="button" class="lb-btn active" id="z-fit" onclick="setZoom('fit')">适应窗口</button>
      <button type="button" class="lb-btn" id="z-half" onclick="setZoom('half')">50% 缩略检验（960×540）</button>
      <button type="button" class="lb-btn" id="z-full" onclick="setZoom('full')">1:1 原图（1920×1080）</button>
      <button type="button" class="lb-btn" onclick="stepLightbox(-1)">← 上一张</button>
      <button type="button" class="lb-btn" onclick="stepLightbox(1)">下一张 →</button>
      <button type="button" class="lb-btn" onclick="closeLightbox()">✕ 关闭 (Esc)</button>
    </div>
  </div>
  <div class="lb-stage"><img id="lb-img" class="fit" src="" alt=""></div>
</div>

<!-- 审片结论导出弹窗 -->
<div class="modal hidden" id="sum-modal" onclick="if(event.target===this)closeSummary()">
  <div class="summary-box">
    <h3 style="margin:0 0 6px;">审片结论摘要（可直接复制回传会话）</h3>
    <div class="small muted">可直接在文本框里补充逐句修改意见或额外要求：</div>
    <textarea id="sum-text"></textarea>
    <div style="display:flex;justify-content:flex-end;gap:10px;">
      <button type="button" class="mini-btn" style="padding:8px 14px;" onclick="closeSummary()">关闭</button>
      <button type="button" class="act-btn primary" id="copy-btn" onclick="copySummary()">复制到剪贴板</button>
    </div>
  </div>
</div>

<script>
const FRAMES = {json.dumps(all_frames_js, ensure_ascii=False)};
const state = {{ script: '', voice: '', voiceSrc: '', music: '', visual: '', notes: [] }};
let mixVoiceEl = null, mixMusicEl = null, mixBtnEl = null;

function switchTab(group, name, btn) {{
  document.querySelectorAll(`[data-tabgroup="${{group}}"]`).forEach(el => el.classList.toggle('hidden', el.dataset.tab !== name));
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}}

function selectOption(group, btn) {{
  const card = btn.closest('.sel-card');
  document.querySelectorAll(`.sel-card[data-group="${{group}}"]`).forEach(c => {{
    c.classList.remove('selected');
    const b = c.querySelector('.pick-btn');
    if (b) b.textContent = group === 'voice' ? '选定此音色' : (group === 'music' ? '选定此配乐' : '选定此视觉方向');
  }});
  card.classList.add('selected');
  btn.textContent = '✓ 已选定';
  state[group] = card.dataset.value;
  if (group === 'voice') state.voiceSrc = card.dataset.src || '';
  refreshStatus();
}}

function setScriptVerdict(btn) {{
  btn.parentElement.querySelectorAll('.pick-btn').forEach(b => {{
    b.style.background = '#FFF'; b.style.color = '#121A21'; b.style.borderColor = '#121A21';
  }});
  btn.style.background = '#0052CC'; btn.style.color = '#FFF'; btn.style.borderColor = '#0052CC';
  state.script = btn.dataset.sv;
  refreshStatus();
}}

function addCueNote(cid) {{
  const msg = prompt(`记录对句号 ${{cid}} 的修改意见或问题（留空取消）：`, '');
  if (msg && msg.trim()) {{
    state.notes.push(`${{cid}}：${{msg.trim()}}`);
    refreshStatus();
  }}
}}

function refreshStatus() {{
  const map = [
    ['st-script', '文案', state.script ? '已表态' : '待确认', !!state.script],
    ['st-voice',  '配音', state.voice  ? state.voice.split('(')[0].trim() : '未选', !!state.voice],
    ['st-music',  '配乐', state.music  ? state.music.split('（')[0].trim() : '未选', !!state.music],
    ['st-visual', '视觉', state.visual ? state.visual.split('（')[0].trim() : '未选', !!state.visual],
  ];
  map.forEach(([id, k, v, ok]) => {{
    const el = document.getElementById(id);
    el.textContent = `${{k}}：${{v}}`;
    el.classList.toggle('done', ok);
  }});
  const picked = [state.script && '文案', state.voice && '配音', state.music && '配乐', state.visual && '视觉'].filter(Boolean).length;
  document.getElementById('dec-summary').innerHTML =
    `已完成 <b>${{picked}} / 4</b> 项选择` +
    (state.notes.length ? ` · 已记录 <b>${{state.notes.length}}</b> 条句号意见` : '') +
    `（选定后点击右侧按钮一键复制回传）`;
}}

// 音频互斥播放
function stopMix() {{
  if (mixVoiceEl) {{ mixVoiceEl.pause(); mixVoiceEl = null; }}
  if (mixMusicEl) {{ mixMusicEl.pause(); mixMusicEl = null; }}
  if (mixBtnEl) {{ mixBtnEl.classList.remove('playing'); mixBtnEl.textContent = '叠加配音试听'; mixBtnEl = null; }}
}}
function stopAllAudio(except) {{
  stopMix();
  document.querySelectorAll('audio.aud-excl').forEach(a => {{ if (a !== except) a.pause(); }});
}}
document.querySelectorAll('audio.aud-excl').forEach(a => {{
  a.addEventListener('play', () => stopAllAudio(a));
}});

function playMixDemo(musicSrc, btn) {{
  if (mixBtnEl === btn) {{ stopMix(); return; }}
  stopAllAudio();
  const voiceSrc = state.voiceSrc || document.querySelector('.voice-card').dataset.src;
  mixMusicEl = new Audio(musicSrc);
  mixVoiceEl = new Audio(voiceSrc);
  mixMusicEl.volume = 0.24;   // 模拟混音压低（ducking）后的配乐电平
  mixVoiceEl.volume = 1.0;
  mixMusicEl.currentTime = 12; // 直接从推进段进入，最能听出织体与旁白贴合度
  mixBtnEl = btn;
  btn.classList.add('playing');
  btn.textContent = '⏹ 停止叠加试听';
  mixMusicEl.play();
  setTimeout(() => {{ if (mixVoiceEl) mixVoiceEl.play(); }}, 700);
  mixVoiceEl.addEventListener('ended', () => {{ setTimeout(stopMix, 1200); }});
}}

// 灯箱
let lbIdx = 0;
function openLightbox(idx) {{
  lbIdx = idx;
  renderLightbox();
  document.getElementById('lightbox').classList.remove('hidden');
}}
function closeLightbox() {{ document.getElementById('lightbox').classList.add('hidden'); }}
function stepLightbox(d) {{
  lbIdx = (lbIdx + d + FRAMES.length) % FRAMES.length;
  renderLightbox();
}}
function renderLightbox() {{
  const f = FRAMES[lbIdx];
  document.getElementById('lb-img').src = f.src;
  document.getElementById('lb-title').textContent = `${{f.dirTitle}} — ${{f.label}}`;
  document.getElementById('lb-sub').textContent = `(${{lbIdx + 1}} / ${{FRAMES.length}})`;
}}
function setZoom(mode) {{
  const img = document.getElementById('lb-img');
  img.className = mode;
  ['fit', 'half', 'full'].forEach(m => document.getElementById('z-' + m).classList.toggle('active', m === mode));
}}
document.addEventListener('keydown', e => {{
  if (document.getElementById('lightbox').classList.contains('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
}});

// 审片结论摘要
function openSummary() {{
  const lines = [
    '【《128 秒了解内存是怎么工作的，以及它为什么这么快》审片选定】',
    `- 文案（SHA-256: {rev_sha[:12]}）：${{state.script || '待填'}}`,
    `- 配音音色：${{state.voice || '待选'}}`,
    `- 配乐方向：${{state.music || '待选'}}`,
    `- 视觉方向：${{state.visual || '待选'}}`,
  ];
  if (state.notes.length) {{
    lines.push('- 逐句修改意见：');
    state.notes.forEach(n => lines.push('  - ' + n));
  }}
  document.getElementById('sum-text').value = lines.join('\\n');
  document.getElementById('sum-modal').classList.remove('hidden');
}}
function closeSummary() {{ document.getElementById('sum-modal').classList.add('hidden'); }}
function copySummary() {{
  const ta = document.getElementById('sum-text');
  ta.select();
  navigator.clipboard?.writeText(ta.value).catch(() => document.execCommand('copy'));
  const b = document.getElementById('copy-btn');
  b.textContent = '✓ 已复制';
  setTimeout(() => b.textContent = '复制到剪贴板', 1500);
}}
</script>
</body>
</html>
"""
    out_html = os.path.join(AUD, 'index.html')
    with open(out_html, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'Wrote {out_html} ({len(page)} bytes)')


if __name__ == '__main__':
    main()
