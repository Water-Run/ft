#!/usr/bin/env python3
"""把 research/lab/ 的实验回显转成画面用的 src/js/data.js。

用法（在仓库根目录）：python videos/in-seconds/php/tools/gen_data.py

读 research/lab/ 下的 site/index.php、out_30_body.html、out_70_1.html–out_70_3.html、out_00_env.txt、
out_32_static_compare.txt、out_70_times.txt；写 src/js/data.js。场景代码只读 window.DATA，不手写这些字符串。
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
LAB = ROOT / 'research' / 'lab'


def read(name):
    return (LAB / name).read_text(encoding='utf-8')


def lines(text):
    return [line for line in text.split('\n') if line != '']


def page(text):
    """从一份响应体里取出标题与列表项：<h1>…</h1> 与 <li>商品名 价格 元</li>。"""
    return {
        'h1': re.search(r'<h1>(.*?)</h1>', text).group(1),
        'items': [[m.group(1), int(m.group(2))] for m in re.finditer(r'<li>(.+?) (\d+) 元</li>', text)],
    }


source = lines(read('site/index.php'))
output = lines(read('out_30_body.html'))
env = read('out_00_env.txt')
static_cmp = read('out_32_static_compare.txt')
times = read('out_70_times.txt')
requests = [page(read('out_70_%d.html' % i)) for i in (1, 2, 3)]
data = {
    'source': source,
    'phpFrom': source.index('<?php'),
    'phpTo': source.index('?>'),
    'db': re.search(r"sqlite:([^']+)", source[7]).group(1),          # 第 8 行 DSN 里的库文件名
    'table': re.search(r'FROM (\w+)', source[8]).group(1),            # 第 9 行查询里的表名
    'output': output,
    'requests': requests,
    'bytes': {'source': (LAB / 'site' / 'index.php').stat().st_size, 'body': (LAB / 'out_30_body.html').stat().st_size},
    'static': {
        'name': re.search(r'(\S+\.html) bytes', static_cmp).group(1),
        'file': int(re.search(r'\S+\.html bytes: (\d+)', static_cmp).group(1)),
        'body': int(re.search(r'response body bytes: (\d+)', static_cmp).group(1)),
    },
    'pid': int(re.search(r'server pid (\d+)', times).group(1)),
    'php': re.search(r'PHP (\d+\.\d+\.\d+)', env).group(1),
    'revalidateFreq': int(re.search(r'opcache\.revalidate_freq => (\d+)', env).group(1)),
}

# 回显与画面对不上时在这里拦住，不让错数据进画面
assert data['phpFrom'] == 6 and data['phpTo'] == 12 and source[-1] == '</ul>', source
assert output[:6] == source[:6] and output[-1] == '</ul>', output
assert all('<?php' not in line and '?>' not in line for line in output)
assert requests[0] == page(read('out_30_body.html'))
assert requests[1]['h1'] != requests[0]['h1'] and requests[1]['items'] == requests[0]['items']
assert len(requests[2]['items']) == len(requests[0]['items']) + 1
# 旁白里说出的数字：三件商品、十行 HTML
assert len(requests[0]['items']) == 3 and len(output) == 10, (requests[0]['items'], output)
assert data['revalidateFreq'] == 2
assert data['static']['file'] == data['static']['body'] > 0, static_cmp
assert data['pid'] > 0, times

out = ROOT / 'src' / 'js' / 'data.js'
out.write_text('// 由 tools/gen_data.py 从 research/lab/ 生成，不要手改。\nwindow.DATA = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8', newline='\n')
print('src/js/data.js: 源文件 %d 行, 输出 %d 行, 三次请求的列表项 %s, 静态文件 %s %d 字节, 进程号 %d' % (len(source), len(output), [len(r['items']) for r in requests], data['static']['name'], data['static']['file'], data['pid']))
