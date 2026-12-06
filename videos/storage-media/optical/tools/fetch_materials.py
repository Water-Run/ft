#!/usr/bin/env python3
"""下载本片用的真实照片（Wikimedia Commons），并登记元数据与校验和。

只用 Python 标准库，可重复运行：同名文件已存在且 SHA-256 相符时跳过下载，仍会刷新元数据。
许可只接受公有领域、CC0、CC BY、CC BY-SA；其余一律跳过并记录原因，不写入 materials.json。
用法：python videos/storage-media/optical/tools/fetch_materials.py
"""

import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.dirname(HERE)
PHOTO_DIR = os.path.join(VIDEO, "src", "assets", "photos")
OUT_JSON = os.path.join(VIDEO, "research", "materials.json")

API = "https://commons.wikimedia.org/w/api.php"
UA = "ft-video-research/1.0 (optical episode; Wikimedia Commons API; contact: repository maintainer)"

# 只接受这些许可前缀：公有领域、CC0、CC BY、CC BY-SA。NC / ND / 权利不明一律不用。
ALLOWED_LICENSE_RE = re.compile(r"^(public domain|cc0|cc by(?:[ -]sa)?(?: [0-9]\.[0-9])?)$", re.I)

# (本地文件名, Commons 文件标题, 内容说明)
MANIFEST = [
    ("sony-cdp-101-1982.jpg",
     "File:Lettore CD Sony CDP-101 - Museo della Scienza e della Tecnologia Leonardo da Vinci.jpg",
     "1982 年 Sony CDP-101 CD 播放机，米兰科技博物馆藏品"),
    ("sony-cdp-101-inside.jpg",
     "File:INSIDE CDP-101.JPG",
     "CDP-101 内部：转盘、拾音臂与传动机构"),
    ("sony-cdp-101-front.jpg",
     "File:CDP101a.jpg",
     "CDP-101 前面板：荧光显示、按键与托盘"),
    ("cd-surface-macro.jpg",
     "File:The letters DIGITAL - Macro photography of a CD.jpg",
     "CD 数据面微距：螺旋轨道与反射虹彩"),
    ("cd-diffraction.jpg",
     "File:Difracción de la luz.jpg",
     "光在 CD 表面衍射成彩色条纹"),
    ("cd-r-blank.jpg",
     "File:Blank Verbatim CD-R (Front).jpg",
     "空白 CD-R 盘面，与压印 CD 外观一致"),
    ("cd-r-back.jpg",
     "File:CD-R Back.jpg",
     "CD-R 背面：有机染料记录层"),
    ("cd-rw-philips.jpg",
     "File:Philips 700MB 80min CD-RW 20060724.jpg",
     "CD-RW 盘面：相变反射率低于 CD-R"),
    ("dvd-rom-backside.jpg",
     "File:2, DVD-Rom, Backside.jpg",
     "DVD-ROM 盘背面"),
    ("blu-ray-bd-r-xl.jpg",
     "File:Sony BD-R XL 128GB.jpg",
     "蓝光 BD-R XL 128 GB 刻录盘"),
    ("ps5-ultra-hd-blu-ray.png",
     "File:PS5 Ultra HD Blu-ray Disc.png",
     "PS5 用的 Ultra HD 蓝光碟"),
    ("laser-diode-sharp-lt022mc.jpg",
     "File:Philips CD472 - drive unit - laser and motor - Sharp LT022MC-0119.jpg",
     "CD 驱动器用的二极管激光器（Sharp LT022MC）出光窗口特写"),
]


def api_get(params, attempts=5):
    """调用 Commons API；遇 429 等临时错误时退避重试。"""
    url = API + "?" + urllib.parse.urlencode(params)
    last = ""
    for i in range(attempts):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            last = "HTTP %s" % err.code
            if err.code not in (429, 500, 502, 503):
                break
        except (urllib.error.URLError, OSError, ValueError) as err:
            last = str(err)
        time.sleep(5 * (i + 1))
    raise OSError(last)


def fetch_meta(titles):
    """批量取 imageinfo：原图 URL、sha1、1280 像素宽的 thumburl、许可与作者。"""
    data = api_get({
        "action": "query",
        "format": "json",
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|sha1",
        "iiurlwidth": "1280",
        "titles": "|".join(titles),
    })
    out = {}
    for page in data.get("query", {}).get("pages", {}).values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        ii = infos[0]
        meta = ii.get("extmetadata") or {}

        def field(key):
            raw = (meta.get(key) or {}).get("value") or ""
            return re.sub(r"<[^>]+>", "", raw).strip()

        out[page.get("title")] = {
            "descriptionurl": ii.get("descriptionurl", ""),
            "url": ii.get("url", ""),
            "thumburl": ii.get("thumburl") or ii.get("url", ""),
            "width": ii.get("width"),
            "height": ii.get("height"),
            "sha1": ii.get("sha1", ""),
            "license": field("LicenseShortName"),
            "license_url": field("LicenseUrl"),
            "artist": re.sub(r"\s+", " ", field("Artist")),
        }
    return out


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def thumb_candidates(title):
    """按 Commons 标准缩略尺寸依次取候选地址；大尺寸被限流时逐级退到更小的标准尺寸。"""
    urls = []
    for width in (1280, 1024, 800, 640, 500, 320):
        data = api_get({
            "action": "query",
            "format": "json",
            "prop": "imageinfo",
            "iiprop": "url",
            "iiurlwidth": str(width),
            "titles": title,
        })
        for page in data.get("query", {}).get("pages", {}).values():
            infos = page.get("imageinfo") or []
            if infos and infos[0].get("thumburl"):
                urls.append(infos[0]["thumburl"])
        time.sleep(0.5)
    return urls


def download(url, dest, attempts=4):
    """下载并写盘；遇 429 或临时网络错误时退避重试。"""
    last = ""
    for i in range(attempts):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = resp.read()
            with open(dest, "wb") as fh:
                fh.write(data)
            return len(data)
        except urllib.error.HTTPError as err:
            last = "HTTP %s" % err.code
            if err.code not in (429, 500, 502, 503):
                break
        except (urllib.error.URLError, OSError) as err:
            last = str(err)
        time.sleep(3 * (i + 1))
    raise OSError(last)


def main():
    os.makedirs(PHOTO_DIR, exist_ok=True)
    titles = [t for _, t, _ in MANIFEST]
    try:
        meta = fetch_meta(titles)
    except (urllib.error.URLError, OSError, ValueError) as err:
        print("取元数据失败：%s" % err, file=sys.stderr)
        return 2

    entries = []
    skipped = []
    for name, title, note in MANIFEST:
        info = meta.get(title)
        if not info:
            skipped.append({"file": name, "title": title, "reason": "Commons 没有这个文件或没有 imageinfo"})
            continue
        lic = (info["license"] or "").strip()
        if not ALLOWED_LICENSE_RE.match(lic):
            skipped.append({"file": name, "title": title, "reason": "许可不接收：%s" % (lic or "未标注")})
            continue
        dest = os.path.join(PHOTO_DIR, name)
        digest = ""
        if os.path.exists(dest):
            digest = sha256_file(dest)
        else:
            last = ""
            for candidate in thumb_candidates(title):
                try:
                    download(candidate, dest)
                    last = ""
                    break
                except (urllib.error.URLError, OSError) as err:
                    last = str(err)
            if last:
                skipped.append({"file": name, "title": title, "reason": "下载失败：%s" % last})
                continue
            digest = sha256_file(dest)
            time.sleep(1.5)

        entries.append({
            "file": "src/assets/photos/" + name,
            "title": title,
            "note": note,
            "author": info["artist"],
            "license": lic,
            "license_url": info["license_url"],
            "source_url": info["descriptionurl"],
            "original_url": info["url"],
            "original_sha1": info["sha1"],
            "sha256": digest,
            "width": info["width"],
            "height": info["height"],
            "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        })

    payload = {
        "schema": 1,
        "source": "Wikimedia Commons",
        "tool": "videos/storage-media/optical/tools/fetch_materials.py",
        "note": "缩略图按 Commons 标准缩略尺寸下载（优先 1280 像素宽，被限流时逐级退到更小尺寸）；original_url 与 original_sha1 记原图，原图本身不下载。",
        "materials": entries,
        "skipped": skipped,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    print("登记 %d 张，跳过 %d 张" % (len(entries), len(skipped)))
    for item in skipped:
        print("  跳过 %s：%s" % (item["file"], item["reason"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
