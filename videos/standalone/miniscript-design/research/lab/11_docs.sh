#!/usr/bin/env bash
# 11 · 文档登记：手册封面与副标题、一页速查表的页数与版本行、官网上的说法。都取 2026-12-05 下载的原始文件。
# 用法（在本片目录下运行）：bash research/lab/11_docs.sh > research/lab/out_11_docs.txt
# 网页与 PDF 存在 research/_src/web/（不入库）；这里打印校验和、页数和要引用的原文段落。
set -u
W="research/_src/web"
PDF="research/_src/miniscript2-v2.0.0/docs/MiniScript-Manual.pdf"
pages() { pdftotext -layout -enc UTF-8 "$1" - 2>/dev/null | tr -cd '\f' | wc -c; }
text() { pdftotext -layout -enc UTF-8 "$1" - 2>/dev/null | tr -d '\r'; }

echo "== 登记时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"

echo; echo "== 下载的文件与校验和 =="
for f in miniscript-org-home.html miniscript-org-cmdline.html miniscript-org-news.html miniscript-org-books.html luminaryapps-why-miniscript.html devto-roadmap-2026.html Strout_iSTEM-Ed2021.pdf MiniScript-QuickRef.pdf MiniScript-Release-Notes.txt; do
  printf '  %s  %8s 字节  %s\n' "$(sha256sum "$W/$f" | cut -c1-16)" "$(wc -c < "$W/$f")" "$f"
done
printf '  %s  %8s 字节  %s\n' "$(sha256sum "$PDF" | cut -c1-16)" "$(wc -c < "$PDF")" "miniscript2 标签 v2.0.0 的 docs/MiniScript-Manual.pdf"

echo; echo "== 手册（docs/MiniScript-Manual.pdf，v2.0.0 标签） =="
echo "页数: $(pages "$PDF")"
echo "--- 封面（第 1 页）原文 ---"
pdftotext -f 1 -l 1 -layout -enc UTF-8 "$PDF" - | tr -d '\r' | sed '/^\s*$/d; s/^/  | /'
echo "--- 第 4 页开头 ---"
pdftotext -f 4 -l 4 -layout -enc UTF-8 "$PDF" - | tr -d '\r' | sed '/^\s*$/d' | head -12 | sed 's/^/  | /'

echo; echo "== 一页速查表（miniscript.org/files/MiniScript-QuickRef.pdf） =="
echo "页数: $(pages "$W/MiniScript-QuickRef.pdf")"
text "$W/MiniScript-QuickRef.pdf" | grep -n "QuickRef version\|Welcome to MiniScript\|easy to read" | sed 's/^/  | /'

echo; echo "== 官网首页（miniscript.org） =="
PYTHONIOENCODING=utf-8 python -I -X utf8 - "$W/miniscript-org-home.html" <<'PY'
import re, sys, html
s = open(sys.argv[1], encoding="utf-8", errors="replace").read()
s = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", "", s)
s = re.sub(r"(?i)<(br|/p|/div|/h\d|/li)[^>]*>", "\n", s)
s = html.unescape(re.sub(r"<[^>]+>", "", s))
lines = [re.sub(r"\s+", " ", l).strip() for l in s.splitlines()]
want = ("Welcome to MiniScript", "This is the home page", "MiniScript is modern", "open-source and has been", "Announcing MiniScript 2.0", "officially released", "written and maintained")
for l in lines:
    if any(w in l for w in want):
        print("  | " + l)
PY

echo; echo "== 官网新闻页与命令行页 =="
PYTHONIOENCODING=utf-8 python -I -X utf8 - "$W/miniscript-org-news.html" "$W/miniscript-org-cmdline.html" <<'PY'
import re, sys, html
for f, want in ((sys.argv[1], ("Announcing MiniScript 2.0", "In the biggest development")), (sys.argv[2], ("Complete rewrite of both", "First public release", "MiniScript 2 for use on the command line"))):
    s = open(f, encoding="utf-8", errors="replace").read()
    s = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", "", s)
    s = re.sub(r"(?i)<a\s[^>]*href=\"([^\"]*)\"[^>]*>", r" \1 ", s)
    s = re.sub(r"(?i)<(br|/p|/div|/h\d|/li|/tr|/td|/th)[^>]*>", "\n", s)
    s = html.unescape(re.sub(r"<[^>]+>", "", s))
    for l in s.splitlines():
        l = re.sub(r"\s+", " ", l).strip()
        if any(w in l for w in want):
            print("  | " + l[:260])
PY

echo; echo "== 发布说明（miniscript.org/files/MiniScript-Release-Notes.txt）开头 =="
sed -n 1,3p "$W/MiniScript-Release-Notes.txt" | sed 's/^/  | /'

echo; echo "== 仓库文档里的性能说法（标签 v2.0.0） =="
D="research/_src/miniscript2-v2.0.0"
grep -n "faster\|45X" "$D/README.md" "$D/docs/NewInMS2.md" | sed 's/^/  | /' | cut -c1-330
