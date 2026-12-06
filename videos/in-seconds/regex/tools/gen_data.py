# 由实验回显生成画面数据：读 research/lab/out_*.txt，写 src/js/data.js（入库，不要手改）
# 用法：python videos/in-seconds/regex/tools/gen_data.py
import ast, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, '..', 'research', 'lab')
OUT = os.path.join(HERE, '..', 'src', 'js', 'data.js')
read = lambda name: open(os.path.join(LAB, name), encoding='utf-8').read().replace('\r\n', '\n')

# 01：逐步写出的模式与每一步的匹配
b = read('out_01_build.txt')
text = re.search(r'^text: (.*)$', b, re.M).group(1)
steps = []
for blk in re.split(r'\n(?=pattern )', b)[1:]:
    head = blk.split('\n', 1)[0]
    pat = ast.literal_eval(re.match(r"pattern (.*?): \d+ match", head).group(1))
    spans = [[int(x), int(y), ast.literal_eval(g)] for x, y, g in re.findall(r"\[(\d+),(\d+)\) ('.*?')", blk)]
    steps.append({'pattern': pat, 'spans': spans})

# 02：逐个起点的尝试
s = read('out_02_scan.txt')
assert re.search(r'^text: (.*)$', s, re.M).group(1) == text
pieces = re.search(r'^pieces: (.*)$', s, re.M).group(1).split(' ')
scan = []
for m in re.finditer(r"^\s*(\d+) ('.*?')\s+(fail|MATCH '(.*?)')\s+depth=\s*(\d+) want=('.*?'|'') +got=('.*?'|'')$", s, re.M):
    pos, ch, res, mtxt, depth, want, got = m.groups()
    scan.append({'pos': int(pos), 'ch': ast.literal_eval(ch), 'match': mtxt, 'depth': int(depth),
                 'want': ast.literal_eval(want), 'got': ast.literal_eval(got)})

# 03：其他符号与边界
o = read('out_03_more.txt')
more = []
for m in re.finditer(r"^('.*?')\s+on ('.*?'): (\[.*\])$", o, re.M):
    more.append({'pattern': ast.literal_eval(m.group(1)), 'text': ast.literal_eval(m.group(2)), 'spans': ast.literal_eval(m.group(3))})
err = re.search(r'^datetime.date\(2026, 13, 45\) -> (.*)$', o, re.M).group(1)

# 06：回溯爆炸，(a+)+$ 与 a+$ 在「n 个 a + b」上的耗时（Python re）
bt = read('out_06_backtrack.txt')
backtrack = [{'n': int(n), 'ms': float(ms), 'safe_us': float(us)} for n, ms, us in re.findall(r"^n=\s*(\d+) len=\s*\d+\s+\(a\+\)\+\$\s+([\d.]+) ms .*?a\+\$\s+([\d.]+) us", bt, re.M)]

# 11：邮箱正则每个字符的记号种类（PW）
em = read('out_11_email_kinds.txt')
email_len = int(re.search(r'^length: (\d+)$', em, re.M).group(1))
email_kinds = ''.join(em.split('kinds:', 1)[1].split())
assert len(email_kinds) == email_len == 6343

data = {'text': text, 'steps': steps, 'pieces': pieces, 'scan': scan, 'more': more, 'dateError': err, 'backtrack': backtrack,
        'email': {'n': email_len, 'kinds': email_kinds}}
# 自检：与旁白对得上的几个数
assert [st['pattern'] for st in steps][0] == '2026' and len(steps[0]['spans']) == 2
assert len(steps[1]['spans']) == 22 and steps[2]['spans'][0][2] == '7302'
assert len(backtrack) == 11 and backtrack[-1]['n'] == 24 and backtrack[-1]['ms'] > 1000
assert len(pieces) == 10 and scan[3]['depth'] == 4 and scan[3]['got'] == '6'
js = '// 由 tools/gen_data.py 从 research/lab/out_*.txt 生成，不要手改\nwindow.DATA = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n'
open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
print('wrote', os.path.relpath(OUT), len(js), 'bytes;', len(steps), 'steps,', len(scan), 'scan rows,', len(more), 'more')
