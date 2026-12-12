"""只提取各集 MATERIALS.md 中登记的微软官方原图，缓存不入库。"""
from pathlib import Path
from hashlib import sha256
from urllib.parse import urlsplit
import re
import requests

series = Path(__file__).resolve().parents[2]
for page in sorted(series.glob("*/research/MATERIALS.md")):
    folder = page.parent / "_src"
    folder.mkdir(exist_ok=True)
    for app, url, digest in re.findall(r"^\| (\w+) \| \[.*?\]\((https://[^)]+)\) \| `([a-f0-9]{64})`", page.read_text(encoding="utf8"), re.M):
        if urlsplit(url).hostname not in {"res.cdn.office.net", "cdn-dynmedia-1.microsoft.com"}:
            raise ValueError("Unrecognized CDN")
        path = folder / (app + ".svg")
        if not path.is_file():
            response = requests.get(url, timeout=25)
            response.raise_for_status()
            data = response.content
        else:
            data = path.read_bytes()
        if sha256(data).hexdigest() != digest or not data.startswith(b"<svg"):
            raise ValueError(f"{app} artwork changed. Inspect the source before updating MATERIALS.md.")
        if not path.is_file():
            path.write_bytes(data)
        print(page.parents[1].name, app, digest[:12])
