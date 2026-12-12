#!/usr/bin/env python3
"""生成画面数据 src/js/data.js（入库；由脚本生成，不要手改）。

用法：python tools/gen_data.py
依赖：
  research/_src/tokens/                      由 tools/fetch_tokens.py 下载（Carbon v11.122.1）
  research/lab/out_01_measure_video_grid.txt 视频网格示意图的测量回显
  research/lab/out_03_components_count.txt   稳定构件清单
  research/lab/out_04_report.json           本片示例、实测令牌与仓库初次提交
输出：src/js/data.js —— window.CARBON
画面上的色值、令牌、字号、间距、网格尺寸都从这里取，场景代码不手写数字。
规范数值（字号阶梯、类型令牌、间距、动效、图标、发布节点）抄自官方文档，出处写在 research/FACTS.md。
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
TOK = os.path.join(ROOT, 'research', '_src', 'tokens')
LAB = os.path.join(ROOT, 'research', 'lab')
THEMES = ['white', 'g10', 'g90', 'g100']
THEME_NAMES = {'white': 'White', 'g10': 'Gray 10', 'g90': 'Gray 90', 'g100': 'Gray 100'}

CORE = ['background', 'layer-01', 'layer-02', 'field-01', 'text-primary', 'text-secondary', 'link-primary', 'icon-primary',
        'border-subtle-00', 'border-subtle-01', 'border-strong-01', 'interactive', 'border-interactive', 'focus', 'highlight',
        'overlay', 'background-hover', 'support-error', 'support-success', 'support-warning', 'support-info', 'background-brand',
        'skeleton-background']
BUTTONS = ['button-tertiary']  # 周报仅使用三级按钮的默认态
PALETTE = (['white', 'black'] + ['blue.%s' % s for s in ('10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '60Hover')] +
           ['gray.%s' % s for s in ('10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '10Hover', '80Hover', '90Hover', '100Hover')] +
           ['red.40', 'red.50', 'red.60', 'green.40', 'green.50', 'green.60', 'yellow.30', 'orange.40', 'purple.60', 'teal.50', 'cyan.50', 'magenta.60'])

C = json.load(open(os.path.join(TOK, 'colors.tokens.json'), encoding='utf-8'))

def palette_value(name):
    if '.' in name:
        fam, step = name.split('.', 1)
        return C[fam][step]['$value']
    return C[name]['$value']

def css(v):
    """令牌值 → CSS 颜色。引用（{gray.100}）查调色板；透明度单独保留在 opacity，画面用同一调色板。"""
    if isinstance(v, str):
        m = re.fullmatch(r'\{(.+)\}', v.strip())
        if not m:
            raise ValueError('看不懂的令牌值：%r' % v)
        return palette_value(m.group(1))['hex']
    def deref(x):
        if isinstance(x, dict) and '$ref' in x:
            node = C
            for part in x['$ref'].lstrip('#/').split('/'):
                node = node[part]
            return node
        return x
    comp = deref(v.get('components'))
    r, g, b = [int(round(float(c) * 255)) for c in comp]
    return '#%02x%02x%02x' % (r, g, b)

def entry(node):
    v = node['$value']
    ref = v.strip()[1:-1] if isinstance(v, str) else None
    ext = (node.get('$extensions') or {}).get('com.ibm.carbon') or {}
    row = {'value': css(v), 'ref': ref, 'group': ext.get('group')}
    if isinstance(v, dict) and 'alpha' in v:
        row['opacity'] = v['alpha']
    return row

def read_lab(name, keys):
    path = os.path.join(LAB, name)
    if not os.path.exists(path):
        raise SystemExit('缺少 %s；先运行对应的 research/lab 脚本' % path)
    out = {}
    for line in open(path, encoding='utf-8'):
        m = re.fullmatch(r'(\w+)=(\d+)', line.strip())
        if m and m.group(1) in keys:
            out[m.group(1)] = int(m.group(2))
    missing = [k for k in keys if k not in out]
    if missing:
        raise SystemExit('%s 里没有：%s' % (name, ', '.join(missing)))
    return out

def main():
    data = {'meta': {'carbon': 'v11.122.1', 'checked': '2026-12-06'}}
    with open(os.path.join(LAB, 'out_04_report.json'), encoding='utf-8') as f:
        data['report'] = json.load(f)
    data['palette'] = {n: palette_value(n)['hex'] for n in PALETTE}
    themes, buttons = {}, {}
    for t in THEMES:
        T = json.load(open(os.path.join(TOK, t, 'theme.tokens.json'), encoding='utf-8'))
        B = json.load(open(os.path.join(TOK, t, 'button.tokens.json'), encoding='utf-8'))
        themes[t] = {'name': THEME_NAMES[t], 'tokens': {k: entry(T[k]) for k in CORE}}
        buttons[t] = {k: entry(B[k]) for k in BUTTONS}
    data['themes'] = themes
    data['buttons'] = buttons
    for row in data['report']['samples']:
        theme = row['theme']
        if (row['ink'], row['paper'], row['outline']) != (
                themes[theme]['tokens']['text-primary']['value'],
                themes[theme]['tokens']['background']['value'],
                buttons[theme]['button-tertiary']['value']):
            raise ValueError('复跑 lab/04 核对主题 ' + theme)

    # 字号阶梯：Xn = Xn-1 + {INT[(n-2)/4] + 1} * 2，起点 12px（IDL Type scale）
    published = [12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 54, 60, 68, 76, 84, 92]
    scale = [12]
    for n in range(2, 18):
        scale.append(scale[-1] + (int((n - 2) / 4) + 1) * 2)
    if scale != published:
        raise SystemExit('字号阶梯与文档不一致：%s' % scale)
    data['scale'] = {'sizes': scale, 'increments': [scale[i] - scale[i - 1] for i in range(1, len(scale))]}

    # 类型令牌（Carbon「Type sets」，Last updated Sep 29, 2026）：字体、字号 px、行高 px、字重、所属类型集
    data['type'] = [
        {'name': 'heading-01', 'family': 'IBM Plex Sans', 'size': 14, 'line': 20, 'weight': 600, 'set': 'productive'},
        {'name': 'heading-02', 'family': 'IBM Plex Sans', 'size': 16, 'line': 24, 'weight': 600, 'set': 'expressive'},
        {'name': 'heading-03', 'family': 'IBM Plex Sans', 'size': 20, 'line': 28, 'weight': 400, 'set': 'productive'},
        {'name': 'heading-04', 'family': 'IBM Plex Sans', 'size': 28, 'line': 36, 'weight': 400, 'set': 'productive'},
        {'name': 'heading-05', 'family': 'IBM Plex Sans', 'size': 32, 'line': 40, 'weight': 400, 'set': 'productive'},
        {'name': 'heading-06', 'family': 'IBM Plex Sans', 'size': 42, 'line': 50, 'weight': 300, 'set': 'productive'},
        {'name': 'heading-07', 'family': 'IBM Plex Sans', 'size': 54, 'line': 64, 'weight': 300, 'set': 'productive'},
        {'name': 'body-01', 'family': 'IBM Plex Sans', 'size': 14, 'line': 20, 'weight': 400, 'set': 'productive'},
        {'name': 'body-02', 'family': 'IBM Plex Sans', 'size': 16, 'line': 24, 'weight': 400, 'set': 'expressive'},
        {'name': 'code-01', 'family': 'IBM Plex Mono', 'size': 12, 'line': 16, 'weight': 400, 'set': 'productive'},
    ]
    data['typeSets'] = {'productive': {'base': 14, 'headings': 'fixed'}, 'expressive': {'base': 16, 'headings': 'fluid'}}
    data['cjk'] = {'scale': 0.95, 'note': '中文、日文、韩文等取默认字号的 95%，行高不变'}

    # 间距阶梯（Carbon「Spacing」，Last updated Sep 30, 2026）：$spacing-01 … $spacing-13
    data['spacing'] = [2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160]

    # 2x 网格（Carbon「2x Grid」Last updated Sep 25, 2026；视频网格见 IDL「2x Grid」与 lab/01 的测量）
    v = read_lab('out_01_measure_video_grid.txt', ['columns', 'pitch', 'pad', 'content', 'topPad', 'bottomPad', 'contentH', 'cells'])
    data['grid'] = {
        'mini': 8, 'padding': 16, 'gutter': 32, 'columns': [2, 4, 8, 16, 32, 64],
        'multiples': [1, 2, 3, 4, 6, 8, 10, 12],
        'breakpoints': [{'name': 'Small', 'width': 320, 'columns': 4}, {'name': 'Medium', 'width': 672, 'columns': 8},
                        {'name': 'Large', 'width': 1056, 'columns': 16}, {'name': 'X-Large', 'width': 1312, 'columns': 16},
                        {'name': 'Max', 'width': 1584, 'columns': 16}],
        'video': {'width': 1920, 'height': 1080, 'mini': 7.5, 'step': 30, 'columns': v['columns'], 'pitch': v['pitch'],
                  'pad': v['pad'], 'content': v['content'], 'topPad': v['topPad'], 'bottomPad': v['bottomPad'],
                  'contentH': v['contentH'], 'rows': v['cells']},
    }

    # 动效（Carbon「Motion」，Last updated Aug 12, 2026）：cubic-bezier 控制点与时长 ms
    data['motion'] = {
        'durations': [70, 110, 150, 240, 400, 700],
        'easing': {
            'standard': {'productive': [0.2, 0, 0.38, 0.9], 'expressive': [0.4, 0.14, 0.3, 1]},
            'entrance': {'productive': [0, 0, 0.38, 0.9], 'expressive': [0, 0, 0.3, 1]},
            'exit': {'productive': [0.2, 0, 1, 0.9], 'expressive': [0.4, 0.14, 1, 1]},
        },
    }

    # 图标（IDL「UI icons design」；Carbon「Icons」Last updated Aug 12, 2026）
    data['icons'] = {'grid': 32, 'padding': 2, 'stroke': 2, 'common': 16, 'touch': 44}

    # 稳定构件（Carbon「Components」Stable 列表，Last updated Aug 18, 2026）
    names = [l.strip() for l in open(os.path.join(LAB, 'out_03_components_count.txt'), encoding='utf-8') if l.strip() and not l.startswith('stable=')]
    if len(names) != 41:
        raise SystemExit('稳定构件应为 41 个，实际 %d' % len(names))
    data['components'] = names

    # 发布节点（release-schedule.md、v10 站发布历史、GitHub API；见 FACTS）
    data['releases'] = {
        'firstCommit': '2015-06-10', 'plexRepo': '2017-10-03', 'plexSC': '2024-12-03',
        'v9': '2018-06-04', 'v10': '2019-03-29', 'v11Initial': '2021-08-06', 'v11Active': '2022-03-31', 'v12Preview': '2023-05-25',
        'latest': 'v11.122.1', 'latestDate': '2026-12-03',
    }

    out = os.path.join(ROOT, 'src', 'js', 'data.js')
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// 由 tools/gen_data.py 生成，不要手改。\n')
        f.write('// 来源：Carbon v11.122.1 的 @carbon/themes、@carbon/colors 令牌文件；IBM 设计语言与 Carbon 文档；research/lab 的测量回显。\n')
        f.write('// 出处逐项见 research/FACTS.md。\n')
        f.write('window.CARBON = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    print('wrote', os.path.relpath(out, ROOT), os.path.getsize(out), 'bytes')

if __name__ == '__main__':
    main()
