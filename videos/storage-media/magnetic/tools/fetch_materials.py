#!/usr/bin/env python3
"""下载本片使用的真实照片（Wikimedia Commons），并登记来源与校验和。

只依赖 Python 标准库，可重复运行：
  - 每次运行都重新查询 Commons 的 imageinfo 元数据（许可、作者、原图 URL、原图 SHA-1）；
  - 下载 1600 像素宽的缩略图到 src/assets/photos/；
  - 计算落盘文件的 SHA-256，写出 research/materials.json。

用法：
  python videos/storage-media/magnetic/tools/fetch_materials.py
  python videos/storage-media/magnetic/tools/fetch_materials.py --refresh   # 强制重新下载
  python videos/storage-media/magnetic/tools/fetch_materials.py --verify    # 只核对本地文件与登记是否一致，不下载
  python videos/storage-media/magnetic/tools/fetch_materials.py --verify --online  # 再向 Commons 核对原图 SHA-1

下载失败的文件记入 materials.json 的 "failed" 列表并跳过，不编造许可与作者。
脚本不写入任何密钥。
"""

import argparse
import hashlib
import json
import os
import sys
import time
import urllib.parse
import urllib.request

USER_AGENT = (
    "ft-storage-media-magnetic/1.0 (video production material collection; "
    "contact: repository owner WaterRun)"
)

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO_DIR = os.path.dirname(HERE)
PHOTO_DIR = os.path.join(VIDEO_DIR, "src", "assets", "photos")
OUT_JSON = os.path.join(VIDEO_DIR, "research", "materials.json")

API = "https://commons.wikimedia.org/w/api.php"

# (落盘文件名, Commons 条目标题)
MANIFEST = [
    ("ibm-305-ramac-system.jpg", "File:IBM 305 RAMAC system (1).jpg"),
    ("ibm-350-ramac-disk-mechanism.jpg", "File:IBM 350 RAMAC disk mechanism.agr.jpg"),
    ("ramac-305-disk-stack.jpg", "File:RAMAC 305 disk.JPG"),
    ("ibm-729-tape-drives.jpg", "File:IBM 729 tape drives.agr.jpg"),
    ("ibm-729-tape-drive-detail.jpg", "File:IBM 729 tape drive detail (3339738346).jpg"),
    ("ibm-729-tape-operator-nara.jpg", "File:Camp Smith, Hawaii. PFC Patricia Barbeau operates a tape-drive on the IBM 729 at Camp Smith. - NARA - 532417.jpg"),
    ("univac-120-computer-ridai.jpg", "File:UNIVAC 120 at Ridai Museum.jpg"),
    ("ibm-2311-2401-mainframe.jpg", "File:Mainframe - 16317517254 IBM 2311 - 2401.jpg"),
    ('ibm-winchester-14inch-disk.jpg', 'File:Disco magnetico da 14", per memoria tipo "Winchester" - Museo scienza tecnologia Milano D1223.jpg'),
    ("shugart-sa400-minifloppy.jpg", "File:Shugart SA400.jpg"),
    ("floppy-disk-drives-8-5-3.jpg", "File:Floppy Disk Drives 8 5 3.jpg"),
    ("floppy-disks-8-525-35.jpg", "File:Floppy disks - 8 inch, 5.25 inch, 3.5 inch (17361863025).jpg"),
    ("floppy-disk-3-5-samsung.jpg", "File:Samsung 3.5 inch floppy disk 20110519.jpg"),
    ("hard-disk-platters-and-head.jpg", "File:Hard disk platters and head.jpg"),
    ("ibm-ultrium-lto2-cartridge.jpg", "File:IBM Ultrium LTO 2.jpg"),
]

THUMB_WIDTH = 1600
RETRY_WAIT = 20
MAX_TRIES = 6


def strip_html(text):
    out = []
    depth = 0
    for ch in text:
        if ch == "<":
            depth += 1
        elif ch == ">":
            depth = max(0, depth - 1)
        elif depth == 0:
            out.append(ch)
    return " ".join("".join(out).split())


def fetch(url, binary=False):
    last = None
    for attempt in range(MAX_TRIES):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            return data if binary else data.decode("utf-8", "replace")
        except Exception as exc:  # noqa: BLE001 - 429 等错误按退避重试
            last = exc
            if attempt == MAX_TRIES - 1:
                break
            print("  retry %d in %ds (%s)" % (attempt + 1, RETRY_WAIT, exc))
            time.sleep(RETRY_WAIT)
    raise last


def query_metadata(title):
    url = (
        API + "?action=query&format=json&prop=imageinfo"
        "&iiprop=url|extmetadata|size|sha1|mime"
        "&iiurlwidth=" + str(THUMB_WIDTH)
        + "&titles=" + urllib.parse.quote(title)
    )
    payload = json.loads(fetch(url))
    pages = payload.get("query", {}).get("pages", {})
    for page in pages.values():
        info = page.get("imageinfo")
        if not info:
            continue
        ii = info[0]
        ext = ii.get("extmetadata", {})
        original_width = int(ii.get("width", 0) or 0)
        # 缩略图生成器限流时，原图本身已小于目标宽度就直接取原图
        if original_width and original_width <= THUMB_WIDTH:
            thumb_url = ii.get("url", "")
        else:
            thumb_url = ii.get("thumburl", "")
        return {
            "title": page.get("title", title),
            "author": strip_html(ext.get("Artist", {}).get("value", "")),
            "license": strip_html(ext.get("LicenseShortName", {}).get("value", "")),
            "license_url": ext.get("LicenseUrl", {}).get("value", ""),
            "credit": strip_html(ext.get("Credit", {}).get("value", "")),
            "description_url": ii.get("descriptionurl", ""),
            "original_url": ii.get("url", ""),
            "original_sha1": ii.get("sha1", ""),
            "original_size": str(ii.get("size", "")),
            "thumb_url": thumb_url,
            "original_width": original_width,
            "mime": ii.get("mime", ""),
        }
    return None


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify(online=False):
    """核对本地文件与 materials.json 登记是否一致；不下载任何东西。"""
    if not os.path.exists(OUT_JSON):
        print("缺少登记文件：", OUT_JSON)
        return 1
    with open(OUT_JSON, "r", encoding="utf-8") as f:
        reg = json.load(f)

    problems = []
    for entry in reg.get("materials", []):
        rel = entry.get("file", "")
        dest = os.path.join(VIDEO_DIR, rel.replace("/", os.sep))
        if not os.path.exists(dest):
            problems.append((rel, "文件缺失"))
            continue
        size = os.path.getsize(dest)
        if size != entry.get("bytes"):
            problems.append((rel, "字节数 %d != 登记 %s" % (size, entry.get("bytes"))))
        digest = sha256_of(dest)
        if digest != entry.get("sha256"):
            problems.append((rel, "SHA-256 不一致"))
        if online:
            try:
                meta = query_metadata(entry.get("title", ""))
            except Exception as exc:  # noqa: BLE001
                problems.append((rel, "查询 Commons 失败：%s" % exc))
                continue
            if meta is None:
                problems.append((rel, "Commons 条目已不存在"))
            elif meta.get("original_sha1") != entry.get("original_sha1"):
                problems.append((rel, "原图 SHA-1 已变：%s -> %s"
                                 % (entry.get("original_sha1"), meta.get("original_sha1"))))

    for rel, why in problems:
        print("BAD  ", rel, why)
    print("核对 %d 张，问题 %d 处" % (len(reg.get("materials", [])), len(problems)))
    return 1 if problems else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--refresh", action="store_true", help="强制重新下载已存在的文件")
    ap.add_argument("--verify", action="store_true", help="只核对本地文件与登记，不下载")
    ap.add_argument("--online", action="store_true", help="配合 --verify，向 Commons 核对原图 SHA-1")
    args = ap.parse_args()

    if args.verify:
        return verify(online=args.online)

    os.makedirs(PHOTO_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)

    entries = []
    failed = []

    for filename, title in MANIFEST:
        dest = os.path.join(PHOTO_DIR, filename)
        try:
            meta = query_metadata(title)
        except Exception as exc:  # noqa: BLE001 - 记录失败并继续
            failed.append({"file": filename, "title": title, "error": "metadata: %s" % exc})
            print("META FAIL", filename, exc)
            continue
        if meta is None:
            failed.append({"file": filename, "title": title, "error": "metadata: 条目不存在"})
            print("MISSING  ", filename, title)
            continue

        need_download = args.refresh or not os.path.exists(dest) or os.path.getsize(dest) == 0
        if need_download:
            try:
                blob = fetch(meta["thumb_url"], binary=True)
            except Exception as exc:  # noqa: BLE001
                failed.append({"file": filename, "title": title, "error": "download: %s" % exc})
                print("DL FAIL  ", filename, exc)
                continue
            with open(dest, "wb") as f:
                f.write(blob)
            time.sleep(3.0)
        else:
            print("exists   ", filename)

        entries.append({
            "file": "src/assets/photos/" + filename,
            "title": meta["title"],
            "author": meta["author"],
            "license": meta["license"],
            "license_url": meta["license_url"],
            "source_url": meta["description_url"],
            "original_url": meta["original_url"],
            "original_sha1": meta["original_sha1"],
            "original_size_bytes": meta["original_size"],
            "sha256": sha256_of(dest),
            "bytes": os.path.getsize(dest),
            "mime": meta["mime"],
            "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        })
        print("OK       ", filename, meta["license"])

    out = {
        "schema": 1,
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "source": "Wikimedia Commons",
        "thumb_width": THUMB_WIDTH,
        "count": len(entries),
        "materials": entries,
        "failed": failed,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("wrote", OUT_JSON, "ok=%d failed=%d" % (len(entries), len(failed)))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
