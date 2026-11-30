#!/bin/sh
# 04：同一个日期模式交给不同的工具（GNU grep 的 -E/-P、Node.js 的 JavaScript 正则）
cd "$(dirname "$0")"
python -c "from texts import T1, T2; print(T1); print(T2)" > _t.txt
echo "## grep --version"; grep --version | head -1
echo "## node --version"; node --version
echo "## grep -oP '\d{4}-\d{2}-\d{2}'"; grep -oP '\d{4}-\d{2}-\d{2}' _t.txt
echo "## grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}'"; grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' _t.txt
echo "## grep -oE '\d{4}-\d{2}-\d{2}'  (exit status follows)"; grep -oE '\d{4}-\d{2}-\d{2}' _t.txt; echo "exit=$?"
echo "## grep -oE '\d'  (what \d means to grep -E here)"; printf 'd 5\n' | grep -oE '\d'; echo "exit=$?"
echo "## node: text.match(/\d{4}-\d{2}-\d{2}/g)"
node -e "const fs=require('fs');for(const l of fs.readFileSync('_t.txt','utf8').split(/\r?\n/).filter(Boolean))console.log(JSON.stringify(l.match(/\d{4}-\d{2}-\d{2}/g)))"
rm -f _t.txt
