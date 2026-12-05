#!/usr/bin/env bash
# 09 · 跑解释器自带的单元测试与集成测试。
# 用法（在本片目录下运行）：bash research/lab/09_tests.sh > research/lab/out_09_tests.txt
# 解释器: 官方发布包 v2.0.0（见 out_03_release.txt）。--test 从当前目录找 tests/testSuite.txt，
# 所以把 v2.0.0 标签源码里的 tests/ 整个拷到一个不入库的临时目录，在那里运行；回显里不打印本机路径。
set -u
BIN="$(pwd)/research/_src/release-2.0.0-win/miniscript-win/miniscript.exe"
SRC="research/_src/miniscript2-v2.0.0"
TT="research/_src/build/tt"
ESC=$'\e'

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v | head -1

echo; echo "== 取材 =="
echo "测试目录来自 JoeStrout/miniscript2 标签 v2.0.0 的 tests/"
echo "testSuite.txt 的 SHA-256: $(sha256sum "$SRC/tests/testSuite.txt" | cut -d' ' -f1)"
echo "testSuite.txt 的行数: $(wc -l < "$SRC/tests/testSuite.txt")"

rm -rf "$TT"; mkdir -p "$TT"
cp -r "$SRC/tests" "$TT/tests"

echo; echo "== 在本片目录直接运行 --test（当前目录没有 tests/） =="
"$BIN" --test 2>&1 | sed "s/${ESC}\[[0-9;]*m//g" | tr -d '\r'
echo "（退出码 ${PIPESTATUS[0]}）"

echo; echo "== 在拷贝的 tests/ 旁运行 --test =="
( cd "$TT" && "$BIN" --test 2>&1 | sed "s/${ESC}\[[0-9;]*m//g" | tr -d '\r' > out.txt; echo "(exit ${PIPESTATUS[0]})" >> out.txt )
OUT="$TT/out.txt"
echo "输出总行数: $(wc -l < "$OUT")"
echo "--- 开头 12 行 ---"; head -12 "$OUT"
echo "--- 结尾 15 行 ---"; tail -15 "$OUT"
echo "说明: 上面的 passed / failed 是解释器自己打印的汇总行，原样照录。"
