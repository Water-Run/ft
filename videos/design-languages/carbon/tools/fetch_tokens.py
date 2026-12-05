#!/usr/bin/env python3
"""下载本片引用的 Carbon 令牌文件到 research/_src/tokens/（不入库），并校验 SHA-256。

用法：python tools/fetch_tokens.py
来源：carbon-design-system/carbon 仓库，标签 v11.122.1（2026-12-03 发布），许可 Apache-2.0。
文件：四套主题的 theme.tokens.json 与 button.tokens.json，以及调色板 colors.tokens.json。
校验和写在本文件里；Carbon 升级后重新下载并更新 EXPECTED。
"""
import hashlib, os, sys, urllib.request

TAG = 'v11.122.1'
BASE = 'https://raw.githubusercontent.com/carbon-design-system/carbon/' + TAG + '/packages/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'research', '_src', 'tokens')
THEMES = ['white', 'g10', 'g90', 'g100']
FILES = []
for t in THEMES:
    FILES.append(('themes/tokens/themes/%s/theme.tokens.json' % t, '%s/theme.tokens.json' % t))
    FILES.append(('themes/tokens/themes/%s/button.tokens.json' % t, '%s/button.tokens.json' % t))
FILES.append(('colors/tokens/colors.tokens.json', 'colors.tokens.json'))
EXPECTED = {
    'white/theme.tokens.json': '833121700037abc7562dc6de8ff5f46b248a8e40e35a2dd83f239e6f6f2fea70',
    'g10/theme.tokens.json': 'ba93eec60a1c98090f4c1bc061927220d37c92c3ae1dfef7b4a83e464c785c52',
    'g90/theme.tokens.json': '22eb96d32c2f2da9445fad08f993511db83feda2bb8c4acf64029f8b6d7a9fce',
    'g100/theme.tokens.json': '17bd6a03f52749f4e371df1236039c09acf2773879101403a9b79953ca500e88',
    'white/button.tokens.json': 'ce90032e40bd55d3d74e54217a4e2543f70beef2c739fb3b2471e9fad5012f53',
    'g10/button.tokens.json': 'ce90032e40bd55d3d74e54217a4e2543f70beef2c739fb3b2471e9fad5012f53',
    'g90/button.tokens.json': 'bdb52ef295873cff39090ea4cfb52c9da5c75c74869b15c8d4891cc449d89d19',
    'g100/button.tokens.json': 'c75f068e4e0473c35df53583ed41c7d91bf8b3618903d7e4f1b9b463c966c9b8',
    'colors.tokens.json': '873d4c993d6a0db07aa8d1b56b1ad01838848d6ec40a942df9a56809f569095f',
}

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

def main():
    bad = 0
    for rel, name in FILES:
        path = os.path.join(OUT, *name.split('/'))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        if not os.path.exists(path):
            try:
                with urllib.request.urlopen(BASE + rel, timeout=120) as r, open(path, 'wb') as f:
                    f.write(r.read())
            except Exception as e:
                print('下载失败', name, e); bad += 1; continue
        digest = sha(path)
        if EXPECTED.get(name) != digest:
            print('%-28s 校验不符：%s' % (name, digest)); bad += 1
        else:
            print('%-28s %8d  ok' % (name, os.path.getsize(path)))
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
