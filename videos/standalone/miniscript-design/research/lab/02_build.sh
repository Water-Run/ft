#!/usr/bin/env bash
# 02 · 从源码编译 MiniScript 2.0 的 C++ 实现（C# 写成、由仓库自带的转译器生成的 generated/*.g.cpp，加上手写的 cpp/core）。
# 用法（在本片目录下运行）：bash research/lab/02_build.sh research/_src/miniscript2 research/_src/build > research/lab/out_02_build.txt
# 编译参数照抄仓库的 cpp/Makefile：-std=gnu++11 -O3 -DNDEBUG，头文件目录 core 与 ../generated；Windows 上不编 editline（与 Makefile 的 OS=Windows_NT 分支一致）。
# 目标文件与可执行文件写进不入库的输出目录；源码目录只读。
# 回显里不出现个人目录：编译器、链接器写出的路径一律经 deid() 换成通用写法。
set -u
SRC="$1"; OUT="$2"
JOBS="${JOBS:-8}"
CXXFLAGS="-std=gnu++11 -O3 -DNDEBUG -Wall -Wextra -I$SRC/cpp/core -I$SRC/generated -I$SRC/cpp"

deid() { sed -E 's#[A-Za-z]:[\\/]+Users[\\/]+[^\\/ ]+#C:/Users/user#g; s#/c/Users/[^/ ]+#/c/Users/user#g'; }

echo "== 编译时间 =="
date -u +"%Y-%m-%dT%H:%M:%SZ"
echo; echo "== 编译器 =="
g++ --version | head -1
echo; echo "== 源码提交 =="
git -C "$SRC" log -1 --format="%H %s"
echo; echo "== 参数 =="
echo "CXXFLAGS=$CXXFLAGS"
echo "并行数=$JOBS"

OBJ="$OUT/obj"
rm -rf "$OBJ"; mkdir -p "$OBJ"

# 与 Makefile 相同：cpp/core 下除 test_*.cpp、debug_*.cpp 外的全部 .cpp，加 generated/*.g.cpp
# pairs.txt 每行：源文件 路径与目标文件路径，用制表符分开
PAIRS="$OUT/pairs.txt"
{
  ls "$SRC"/cpp/core/*.cpp | grep -v -E '/(test|debug)_' | while read -r f; do printf '%s\t%s\n' "$f" "$OBJ/core_$(basename "$f" .cpp).o"; done
  ls "$SRC"/generated/*.g.cpp | while read -r f; do printf '%s\t%s\n' "$f" "$OBJ/gen_$(basename "$f" .g.cpp).o"; done
} > "$PAIRS"
echo "源文件数: $(wc -l < "$PAIRS")（cpp/core: $(grep -c '/core/' "$PAIRS")，generated: $(grep -c '/generated/' "$PAIRS")）"

echo; echo "== 编译（各文件的诊断合并计数） =="
# 主脚本里直接后台起编译，凑满 JOBS 路就 wait；CXXFLAGS 不加引号，按空格拆成多个参数
START=$(date +%s)
LOG="$OUT/compile.log"
: > "$LOG"
n=0
while IFS=$'\t' read -r src obj; do
  g++ $CXXFLAGS -c "$src" -o "$obj" >> "$LOG" 2>&1 &
  n=$((n + 1))
  if [ $((n % JOBS)) -eq 0 ]; then wait; fi
done < "$PAIRS"
wait
END=$(date +%s)
echo "用时: $((END-START)) 秒"
MADE=$(ls "$OBJ"/*.o 2>/dev/null | wc -l)
echo "目标文件数: $MADE / $(wc -l < "$PAIRS")"
echo "诊断行数（带文件名与行号的告警）: $(grep -c -E '^[^ :]+:[0-9]+:[0-9]+: (warning|error|note)' "$LOG")"
echo "其中 error: $(grep -c -E ': error:' "$LOG")   warning: $(grep -c -E ': warning:' "$LOG")"
echo "告警种类:"; grep -oE '\[-W[a-z=-]+\]' "$LOG" | sort | uniq -c | sort -rn | head -12

echo; echo "== 链接 =="
START=$(date +%s)
g++ "$OBJ"/*.o -o "$OUT/miniscript.exe" 2>&1 | tail -5 | deid
END=$(date +%s)
echo "链接用时: $((END-START)) 秒"
ls -l "$OUT/miniscript.exe" | awk '{print "可执行文件字节数: " $5}'
sha256sum "$OUT/miniscript.exe" | cut -d' ' -f1 | sed 's/^/可执行文件 SHA-256: /'

echo; echo "== 自报版本 =="
"$OUT/miniscript.exe" -v 2>&1 | head -5
