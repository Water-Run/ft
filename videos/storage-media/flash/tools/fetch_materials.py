# 取证材料下载脚本：从 Wikimedia Commons 取本片要用的真实照片。
#
# 用法（在仓库根）：
#     python videos/storage-media/flash/tools/fetch_materials.py
#
# 只用 Python 标准库；可重复运行。清单内置在 FILES 里，每项是 (本地文件名, Commons 文件标题)。
# 每张图：查元数据 -> 校验许可 -> 下载 1600 像素宽的缩略图 -> 算 SHA-256 -> 记进 research/materials.json。
# 许可只接受公有领域、CC0、CC BY、CC BY-SA；其余（NC / ND / 权利不明）一律跳过并记录，不改写、不编造。
# 下载失败或没有权限的图片记录在 materials.json 的 "skipped" 里，不进 "materials"。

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
VIDEO_DIR = os.path.dirname(HERE)
PHOTO_DIR = os.path.join(VIDEO_DIR, "src", "assets", "photos")
OUT_JSON = os.path.join(VIDEO_DIR, "research", "materials.json")

API = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "ft-video-research/1.0 (materials collector for videos/storage-media/flash; contact: WaterRun)"

THUMB_WIDTH = 1280   # Wikimedia 已缓存的标准缩略图档位，避免请求未缓存的宽度
RETRIES = 5

# (本地文件名, Commons 文件标题)
FILES = [
    ("eprom-chip.jpg", "File:EPROM Chip.jpg"),
    ("flash-rom-chip-25p20.jpg", "File:25P20 Flash ROM, ST Micro (5068788301).jpg"),
    ("compactflash-sandisk-8mb.jpg", "File:SanDisk CompactFlash card 8MB for Nikon.jpg"),
    ("sd-card-toshiba-16mb.jpg", "File:16 MB SD Card, Toshiba-2724.jpg"),
    ("sd-card-sandisk-128mb.jpg", "File:SanDisk 128MB SD card.jpg"),
    ("sd-card-samsung-pro-plus-512gb.jpg", "File:SAMSUNG SD CARD PRO PLUS 512 GB (2021 EDITION) FRONT.jpg"),
    ("sd-card-size-comparison.jpg", "File:Size comparison of SD card, microSD card, and dime.jpg"),
    ("microsd-2gb.jpg", "File:MicroSD card 2GB focus-stacked.jpg"),
    ("usb-flash-drive-sandisk-cruzer.jpg", "File:SanDisk-Cruzer-USB-4GB-ThumbDrive.jpg"),
    ("usb-flash-drive-disgo-16mb.jpg", "File:16Mb Disgo flash drive.jpg"),
    ("usb-flash-drive-1tb.jpg", "File:USB flash drive, 1TB.jpg"),
    ("usb-flash-drive-interior.jpg", "File:Dynet USB flash drive - device interior - 03.jpg"),
    ("nand-chip-samsung-k9f1g08u0d.jpg", "File:Epson H428B - board 1 - Samsung K9F1G08U0D-2728.jpg"),
    ("hdd-samsung-120gb.jpg", "File:Samsung 120GB HM121HC.jpg"),
    ("ssd-m2-patriot-viper.jpg", "File:M.2 2230 M-key SSD in comparison with Micro-SD card.jpg"),
]

# 许可白名单：公有领域、CC0、CC BY、CC BY-SA。带 NC / ND 的一律不收。
ALLOW_PATTERNS = [
    r"public domain",
    r"\bcc0\b",
    r"\bcc[\s-]*by[\s-]*sa\b",
    r"\bcc[\s-]*by\b",
    r"\battribution\b",
]
DENY_PATTERNS = [
    r"\bnc\b",
    r"noncommercial",
    r"non[\s-]*commercial",
    r"\bnd\b",
    r"noderiv",
    r"no[\s-]*deriv",
    r"fair use",
    r"copyrighted free use",
    r"all rights reserved",
]


def strip_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = s.replace("&amp;", "&").replace("&nbsp;", " ").replace("&quot;", '"').replace("&#39;", "'")
    return re.sub(r"\s+", " ", s).strip()


def license_ok(license_name):
    low = (license_name or "").lower()
    if not low:
        return False
    for pat in DENY_PATTERNS:
        if re.search(pat, low):
            return False
    return any(re.search(pat, low) for pat in ALLOW_PATTERNS)


def open_url(url):
    """带重试的 GET。429 / 5xx 退避重试。"""
    last = None
    for attempt in range(RETRIES):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=90) as resp:
                return resp.read()
        except urllib.error.HTTPError as exc:
            last = exc
            if exc.code in (429, 500, 502, 503, 504):
                time.sleep(5 + attempt * 8)
                continue
            raise
        except Exception as exc:
            last = exc
            time.sleep(5 + attempt * 8)
    raise last


def api_get(params):
    url = API + "?" + urllib.parse.urlencode(params)
    return json.loads(open_url(url).decode("utf-8"))


def fetch_meta(title):
    data = api_get({
        "action": "query",
        "format": "json",
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|sha1|mime",
        "iiurlwidth": THUMB_WIDTH,
        "titles": title,
    })
    pages = data.get("query", {}).get("pages", {})
    if not pages:
        return None
    page = list(pages.values())[0]
    if "missing" in page:
        return None
    infos = page.get("imageinfo")
    if not infos:
        return None
    ii = infos[0]
    em = ii.get("extmetadata", {})

    def meta(key):
        v = em.get(key, {}).get("value")
        return strip_html(v) if v is not None else ""

    return {
        "title": title,
        "description_url": ii.get("descriptionurl", ""),
        "original_url": ii.get("url", ""),
        "thumb_url": ii.get("thumburl", "").split("?")[0],
        "original_sha1": ii.get("sha1", ""),
        "mime": ii.get("mime", ""),
        "width": ii.get("width", 0),
        "height": ii.get("height", 0),
        "author": meta("Artist"),
        "license": meta("LicenseShortName") or meta("UsageTerms"),
        "license_url": meta("LicenseUrl"),
        "restrictions": meta("Restrictions"),
        "date": meta("DateTimeOriginal"),
    }


def download(url, dest):
    data = open_url(url)
    with open(dest, "wb") as fh:
        fh.write(data)
    return hashlib.sha256(data).hexdigest()


def load_existing():
    """读上一次的 materials.json，让脚本可重复运行：已下好的图不再重复下载。"""
    if not os.path.exists(OUT_JSON):
        return {}, []
    try:
        with open(OUT_JSON, encoding="utf-8") as fh:
            data = json.load(fh)
    except Exception:
        return {}, []
    done = {m["file"]: m for m in data.get("materials", []) if m.get("file")}
    return done, data.get("skipped", [])


def main():
    os.makedirs(PHOTO_DIR, exist_ok=True)
    existing, _prev_skipped = load_existing()
    materials = []
    skipped = []   # 只记本轮失败，不累积上一轮的
    seen = set()
    for name, title in FILES:
        if title in seen:
            continue
        seen.add(title)
        try:
            meta = fetch_meta(title)
        except Exception as exc:
            skipped.append({"file": name, "title": title, "reason": "metadata error: %s" % exc})
            print("SKIP (meta) %s: %s" % (name, exc))
            continue
        if meta is None:
            skipped.append({"file": name, "title": title, "reason": "file not found on Commons"})
            print("SKIP (missing) %s" % name)
            continue
        if meta["restrictions"]:
            skipped.append({"file": name, "title": title, "reason": "restrictions: %s" % meta["restrictions"]})
            print("SKIP (restricted) %s" % name)
            continue
        if not license_ok(meta["license"]):
            skipped.append({"file": name, "title": title, "license": meta["license"],
                            "reason": "license not in whitelist"})
            print("SKIP (license) %s: %s" % (name, meta["license"]))
            continue
        dest = os.path.join(PHOTO_DIR, name)
        cached = existing.get(name)
        if cached and os.path.exists(dest):
            materials.append(cached)
            print("HAVE %s  %s" % (name, cached["license"]))
            continue
        try:
            sha256 = download(meta["thumb_url"], dest)
        except Exception as exc:
            skipped.append({"file": name, "title": title, "reason": "download error: %s" % exc})
            print("SKIP (download) %s: %s" % (name, exc))
            continue
        materials.append({
            "file": name,
            "title": title,
            "author": meta["author"],
            "license": meta["license"],
            "license_url": meta["license_url"],
            "source_url": meta["description_url"],
            "original_url": meta["original_url"],
            "original_sha1": meta["original_sha1"],
            "sha256": sha256,
            "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        })
        print("OK  %s  %s  %s" % (name, meta["license"], meta["author"][:48]))
        time.sleep(2.5)

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    payload = {"materials": materials, "skipped": skipped}
    with open(OUT_JSON, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)
        fh.write(chr(10))
    print(chr(10) + "%d materials, %d skipped -> %s" % (len(materials), len(skipped), OUT_JSON))
    return 0


if __name__ == "__main__":
    sys.exit(main())
