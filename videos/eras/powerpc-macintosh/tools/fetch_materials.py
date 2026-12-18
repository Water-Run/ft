# -*- coding: utf-8 -*-
"""下载并登记本片用到的真实素材（照片、截图、发布会影像帧）。

用法：python tools/fetch_materials.py [--only 编号,编号] [--force] [--no-doc]

登记表是 tools/materials.json：每一项写明编号、来源与取法。
  kind = commons  维基共享资源：按文件标题查接口，取原图地址、作者与许可
  kind = url      直接给地址（苹果新闻稿等）
  kind = frame    互联网档案馆里的发布会影像：用 ffmpeg 在指定时刻取一帧（影像在 out/ia_video/ 里就用本机文件，否则直接读远程地址）
  kind = clip     同上，取一小段连续画面（存成图片序列，供舞台大屏按时间播放；fps、dur、width 可按项指定）
取到的原图先放 out/materials_raw/（不入库），缩到长边 max 像素后存进 src/assets/real/，
再把文件、来源、作者、许可与 SHA-256 写进 research/MATERIALS.md 的 materials 标记之间，
并生成片尾署名用的 src/js/real_credits.js（作者与许可按许可分组）。
"""
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(VIDEO, '..', '..', '..'))
DST = os.path.join(VIDEO, 'src', 'assets', 'real')
RAW = os.path.join(VIDEO, 'out', 'materials_raw')
DOC = os.path.join(VIDEO, 'research', 'MATERIALS.md')
UA = {'User-Agent': 'ft-video-materials/1.0 (research; local build)'}
BEGIN, END = '<!-- materials:begin -->', '<!-- materials:end -->'
BT = chr(96)
FFMPEG = shutil.which('ffmpeg') or os.path.join(REPO, 'assets', 'ffmpeg', 'bin', 'ffmpeg.exe')
VIDEO_DIR = os.path.join(VIDEO, 'out', 'ia_video')
META_PATH = os.path.join(VIDEO, 'out', 'materials_meta.json')
CREDITS_JS = os.path.join(VIDEO, 'src', 'js', 'real_credits.js')
META = json.load(open(META_PATH, encoding='utf-8')) if os.path.exists(META_PATH) else {}
VIDEO_URLS = {
    '2003.mp4': 'https://archive.org/download/2003-06-23-wwdc-keynote/2003-06-23%20%20WWDC%20Keynote.mp4',
    '2004.mp4': 'https://archive.org/download/wwdc-2004/WWDC%202004.mp4',
    '2005.mp4': 'https://archive.org/download/wwdc-2005/WWDC%202005.mp4',
    '1991.mp4': 'https://archive.org/download/ibm-apple-highlights/IBM_Apple_Highlights.mp4',
}


def get(url, timeout=120, tries=5):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:  # 网络抖动或限流：退避后重试
            err = e
            time.sleep(4 + 6 * k)
    raise RuntimeError('下载失败 %s：%s' % (url, err))


def strip_html(s):
    import html
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s or ''))).strip()


def commons_info(title, width):
    """按标题查维基共享资源；标题只写前缀时取搜索结果里第一个以它开头的文件。"""
    def query(params):
        url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
        return json.loads(get(url, timeout=60).decode('utf-8'))

    base = {'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': str(width)}
    d = query(dict(base, titles='File:' + title))
    pages = [p for p in (d.get('query') or {}).get('pages', {}).values() if 'imageinfo' in p]
    if not pages:
        d = query(dict(base, generator='search', gsrsearch=title, gsrnamespace='6', gsrlimit='10'))
        cands = [p for p in (d.get('query') or {}).get('pages', {}).values() if 'imageinfo' in p]
        pages = [p for p in cands if p['title'][5:].startswith(title)] or cands[:1]
    if not pages:
        raise RuntimeError('维基共享资源里找不到 ' + title)
    p = pages[0]
    ii = p['imageinfo'][0]
    em = ii.get('extmetadata') or {}
    g = lambda k: strip_html((em.get(k) or {}).get('value', ''))
    return {
        'title': p['title'][5:], 'url': ii.get('thumburl') or ii['url'], 'page': ii.get('descriptionurl'),
        'author': g('Artist') or '（未署名）', 'license': g('LicenseShortName'), 'license_url': g('LicenseUrl'),
        'date': g('DateTimeOriginal')[:10], 'w': ii.get('width'), 'h': ii.get('height'), 'mime': ii.get('mime'),
    }


# 只取一段的长影像：互联网档案馆逐帧远程定位太慢（每次要一分多钟），先用 ffmpeg 把这一段整段拷下来存进 out/ia_video/，
# 登记表里的 at 是相对于这一段开头的秒数（段名里的数字是它在原片里的起点）
SEGMENTS = {
    '1997_1780.mp4': ('https://archive.org/download/macworld-boston-1997/Macworld_Boston_1997.mp4', 1780, 40),
    '1997_1690.mp4': ('https://archive.org/download/macworld-boston-1997/Macworld_Boston_1997.mp4', 1690, 70),
    '2000_4660.mp4': ('https://archive.org/download/2000-01-05-macworld-san-francisco-keynote/2000-01-05%20%20Macworld%20San%20Francisco%20Keynote.mp4', 4660, 30),
    '2000_4965.mp4': ('https://archive.org/download/2000-01-05-macworld-san-francisco-keynote/2000-01-05%20%20Macworld%20San%20Francisco%20Keynote.mp4', 4965, 80),
    '2000_6640.mp4': ('https://archive.org/download/2000-01-05-macworld-san-francisco-keynote/2000-01-05%20%20Macworld%20San%20Francisco%20Keynote.mp4', 6640, 330),
}


def ensure_video(name):
    """影像已在本机 out/ia_video/ 里就用本机文件；否则直接读互联网档案馆的地址
    （ffmpeg 按字节范围只取需要的一小段，不必先下载整段影像）。分段的长影像先整段拷到本机。"""
    fn = os.path.join(VIDEO_DIR, name)
    if os.path.exists(fn):
        return fn
    if name in SEGMENTS:
        url, a, d = SEGMENTS[name]
        os.makedirs(VIDEO_DIR, exist_ok=True)
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-user_agent', UA['User-Agent'], '-ss', str(a), '-i', url, '-t', str(d), '-c', 'copy', fn], check=True)
        return fn
    return VIDEO_URLS[name]


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def save_image(raw_bytes, out_path, max_side, keep_alpha):
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw_bytes)))
    if keep_alpha and im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    if max(im.size) > max_side:
        im.thumbnail((max_side, max_side), Image.LANCZOS)
    if out_path.lower().endswith('.png'):
        im.save(out_path, optimize=True)
    else:
        im.save(out_path, quality=88, optimize=True)
    return im.size


def fetch_one(it, force):
    os.makedirs(DST, exist_ok=True)
    os.makedirs(RAW, exist_ok=True)
    out_path = os.path.join(DST, it['file'])
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    kind = it.get('kind', 'commons')
    mx = it.get('max', 1600)
    rec = {'id': it['id'], 'file': it['file'], 'note': it.get('note', ''), 'kind': kind}
    if kind in ('commons', 'url'):
        if kind == 'commons':
            info = META.get(it['id']) if (not force and os.path.exists(out_path)) else None
            if not info:
                info = commons_info(it['title'], mx)
                META[it['id']] = info
                time.sleep(1.2)          # 共享资源接口有每分钟限流：放慢节奏
            rec.update({'source': '维基共享资源', 'page': info['page'], 'author': it.get('author') or info['author'], 'api_author': info['author'], 'license': info['license'],
                        'license_url': info['license_url'], 'orig': '%sx%s' % (info['w'], info['h']), 'title': info['title']})
            if info['license'] != it.get('license'):
                print('  ! 许可与登记不符：%s 登记 %s，接口 %s' % (it['id'], it.get('license'), info['license']))
            url = info['url']
        else:
            rec.update({'source': it.get('source', ''), 'page': it.get('page') or it['url'], 'author': it.get('author', ''),
                        'license': it.get('license', ''), 'license_url': it.get('license_url', '')})
            url = it['url']
        if not force and os.path.exists(out_path):
            rec['size'] = '%dx%d' % Image.open(out_path).size
        else:
            raw = get(url)
            with open(os.path.join(RAW, it['file']), 'wb') as f:
                f.write(raw)
            rec['size'] = '%dx%d' % save_image(raw, out_path, mx, out_path.lower().endswith('.png'))
        rec['how'] = '下载后缩到长边 %d' % mx
    elif kind == 'frame':
        src = ensure_video(it['video'])
        if force or not os.path.exists(out_path):
            raw_path = os.path.join(RAW, it['file'])
            os.makedirs(os.path.dirname(raw_path), exist_ok=True)
            subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', '%.3f' % it['at'], '-i', src, '-frames:v', '1', '-q:v', '2',
                            raw_path], check=True)
            with open(os.path.join(RAW, it['file']), 'rb') as f:
                save_image(f.read(), out_path, mx, False)
        rec.update({'source': it.get('source', ''), 'page': it.get('page', ''), 'author': it.get('author', ''),
                    'license': it.get('license', ''), 'license_url': '', 'size': '%dx%d' % Image.open(out_path).size,
                    'how': 'ffmpeg 在第 %d 秒取一帧' % it['at']})
    elif kind == 'clip':
        src = ensure_video(it['video'])
        fps = it.get('fps', 15)
        n = int(round(it['dur'] * fps))
        for k in range(n):
            fp = os.path.join(DST, it['file'], '%03d.jpg' % k)
            if not force and os.path.exists(fp):
                continue
            os.makedirs(os.path.dirname(fp), exist_ok=True)
            cmd = [FFMPEG, '-v', 'error', '-y', '-ss', '%.3f' % (it['at'] + k / float(fps)), '-i', src]
            if it.get('width'):
                cmd += ['-vf', 'scale=%d:-2' % it['width']]
            subprocess.run(cmd + ['-frames:v', '1', '-q:v', '3', fp], check=True)
        rec.update({'source': it.get('source', ''), 'page': it.get('page', ''), 'author': it.get('author', ''),
                    'license': it.get('license', ''), 'license_url': '',
                    'size': '%d 帧 × %dx%d' % (n, *Image.open(os.path.join(DST, it['file'], '000.jpg')).size),
                    'how': 'ffmpeg 从第 %d 秒起每秒取 %d 帧，共 %d 秒' % (it['at'], fps, it['dur'])})
    else:
        raise RuntimeError('未知 kind ' + kind)
    if kind == 'clip':
        h = hashlib.sha256()
        d = os.path.join(DST, it['file'])
        for fn in sorted(os.listdir(d)):
            h.update(sha256(os.path.join(d, fn)).encode())
        rec['sha'] = h.hexdigest()
    else:
        rec['sha'] = sha256(out_path)
    return rec


def write_doc(recs, today):
    text = open(DOC, encoding='utf-8').read()
    rows = [BEGIN, '',
            '| 编号 | 文件（src/assets/real/） | 内容 | 来源 | 作者 | 许可 | 取得方式 | SHA-256 |',
            '|---|---|---|---|---|---|---|---|']
    for r in recs:
        lic = r['license'] + ('（[许可全文](%s)）' % r['license_url'] if r.get('license_url') else '')
        how = r['how']
        if r.get('api_author') and r['api_author'] != r['author']:
            how += '；作者按页面原文登记（接口的作者字段是「%s」）' % r['api_author']
        rows.append('| %s | %s%s%s（%s） | %s | %s：[页面](%s) | %s | %s | %s，%s | %s%s%s |' % (
            r['id'], BT, r['file'], BT, r['size'], r['note'], r['source'], r['page'], r['author'], lic, today, how,
            BT, r['sha'][:16], BT))
    rows += ['', END]
    new = re.sub(re.escape(BEGIN) + '.*?' + re.escape(END), lambda m: '\n'.join(rows), text, flags=re.S)
    with open(DOC, 'w', encoding='utf-8', newline='\n') as f:
        f.write(new)


def write_credits(recs, today):
    """片尾署名用的作者与许可（src/js/real_credits.js）：照片按许可分组，组内按作者名排序；其余素材单列。"""
    groups, other = {}, {}
    for r in recs:
        (groups if r['kind'] == 'commons' else other).setdefault(r['license'], set()).add(r['author'])
    order = ['CC BY 4.0', 'CC BY 3.0', 'CC BY 2.0', 'CC0', 'Public domain']
    key = lambda k: (order.index(k) if k in order else len(order), k)
    data = {'date': today,
            'groups': [{'license': k, 'authors': sorted(groups[k], key=str.lower)} for k in sorted(groups, key=key)],
            'other': [{'license': k, 'authors': sorted(other[k], key=str.lower)} for k in sorted(other, key=key)]}
    with open(CREDITS_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// 由 tools/fetch_materials.py 生成：真实素材的作者与许可（片尾署名用）。不要手改。\n')
        f.write('window.REAL_CREDITS = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')


def main():
    args = sys.argv[1:]
    only = None
    force = '--force' in args
    if '--only' in args:
        only = set(args[args.index('--only') + 1].split(','))
    reg = json.load(open(os.path.join(HERE, 'materials.json'), encoding='utf-8'))
    items = [it for it in reg['items'] if only is None or it['id'] in only]
    recs = []
    for it in items:
        try:
            rec = fetch_one(it, force)
        except Exception as e:
            print('  × %s：%s' % (it['id'], e))
            continue
        recs.append(rec)
        print('  OK %-22s %-28s %-10s %s' % (rec['id'], rec['file'], rec['size'], rec['license']), flush=True)
    json.dump(recs, open(os.path.join(VIDEO, 'out', 'materials_fetch.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(META, open(META_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if '--no-doc' not in args and only is None:
        write_doc(recs, reg.get('date', '2026-12-06'))
        write_credits(recs, reg.get('date', '2026-12-06'))
        print('已更新 research/MATERIALS.md（%d 项）与 src/js/real_credits.js' % len(recs))


if __name__ == '__main__':
    main()
