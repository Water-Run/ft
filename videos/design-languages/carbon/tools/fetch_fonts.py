#!/usr/bin/env python3
"""下载本片用的 IBM Plex 字体到仓库的 assets/fonts/（本机依赖目录，不入库；工具的静态服务器把 /fonts/ 映射到这里），并校验 SHA-256。

用法：python tools/fetch_fonts.py            # 已存在且校验通过的文件不重复下载
来源：IBM/plex 仓库，标签 @ibm/plex-sans-sc@1.1.0（2024-12-03 发布），许可 SIL OFL 1.1。
只取 Carbon 字号阶梯实际用到的字重：Light 300、Regular 400、SemiBold 600，以及 IBM Plex Mono Regular。
校验和写在本文件里；改动清单后重新下载并更新 EXPECTED。
"""
import hashlib, os, sys, urllib.request

TAG = '%40ibm%2Fplex-sans-sc%401.1.0'
BASE = 'https://raw.githubusercontent.com/IBM/plex/' + TAG + '/packages/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', '..', '..', 'assets', 'fonts')
FILES = [
    ('plex-sans/fonts/complete/ttf/IBMPlexSans-Light.ttf', 'IBMPlexSans-Light.ttf'),
    ('plex-sans/fonts/complete/ttf/IBMPlexSans-Regular.ttf', 'IBMPlexSans-Regular.ttf'),
    ('plex-sans/fonts/complete/ttf/IBMPlexSans-SemiBold.ttf', 'IBMPlexSans-SemiBold.ttf'),
    ('plex-sans-sc/fonts/complete/ttf/unhinted/IBMPlexSansSC-Light.ttf', 'IBMPlexSansSC-Light.ttf'),
    ('plex-sans-sc/fonts/complete/ttf/unhinted/IBMPlexSansSC-Regular.ttf', 'IBMPlexSansSC-Regular.ttf'),
    ('plex-sans-sc/fonts/complete/ttf/unhinted/IBMPlexSansSC-SemiBold.ttf', 'IBMPlexSansSC-SemiBold.ttf'),
    ('plex-mono/fonts/complete/ttf/IBMPlexMono-Regular.ttf', 'IBMPlexMono-Regular.ttf'),
]
EXPECTED = {   # 文件名 → SHA-256（2026-12-06 下载并登记）
    'IBMPlexSans-Light.ttf': '2218b5f3f1fc9d3a793343f45c3be5ee7eae9584a7a52391bb8cf2d37622b3e0',
    'IBMPlexSans-Regular.ttf': '975dcda37d80f038dcd143c22e33ca2d97a0cc5a929aace1c749153b0fe1afa5',
    'IBMPlexSans-SemiBold.ttf': 'a20caf8286023a6a7a85e40b1d2a4ae9fc3e3b1f9eda8f4c542dd4986af67bb1',
    'IBMPlexSansSC-Light.ttf': '19f3890e1ad75f6d2d306506bbf19da552d171dd9c78263b333753390183e5af',
    'IBMPlexSansSC-Regular.ttf': '0b8b5c398c3198ec8932f3d3eb5eea0b3e7ff4f6cb5b84fcde180ad890094d5e',
    'IBMPlexSansSC-SemiBold.ttf': 'a785ab071ae8d75865c8aa9adc74fe6e5af67a9ba7cff76ca533dafba8cb7b2d',
    'IBMPlexMono-Regular.ttf': 'fe11304a5fe956d5744e9b6a246cc83d90425245e75a62230044966ca96a7f50',
}

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

def main():
    os.makedirs(OUT, exist_ok=True)
    bad = 0
    for rel, name in FILES:
        path = os.path.join(OUT, name)
        if not os.path.exists(path):
            url = BASE + rel
            try:
                with urllib.request.urlopen(url, timeout=180) as r, open(path, 'wb') as f:
                    f.write(r.read())
            except Exception as e:
                print('下载失败', name, e); bad += 1; continue
        digest = sha(path)
        want = EXPECTED.get(name)
        if want is None:
            print('%-32s %10d  %s  （未登记）' % (name, os.path.getsize(path), digest))
        elif want != digest:
            print('%-32s 校验不符：%s' % (name, digest)); bad += 1
        else:
            print('%-32s %10d  ok' % (name, os.path.getsize(path)))
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
