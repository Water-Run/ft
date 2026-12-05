#!/usr/bin/env bash
# 03 · 官方发布包的登记，并与本机从源码编译的那一份对照。
# 用法（在本片目录下运行）：bash research/lab/03_release.sh > research/lab/out_03_release.txt
# 实验所用的解释器是官方 GitHub Release v2.0.0 的 Windows 包（miniscript-win.zip），不是本机编译的那一份。
set -u
PKG="research/_src/release-2.0.0-win"
BIN="$PKG/miniscript-win/miniscript.exe"
LOCAL="research/_src/build/miniscript.exe"
deid() { sed -E 's#[A-Za-z]:[\\/]+Users[\\/]+[^\\/ ]+#C:/Users/user#g; s#/c/Users/[^/ ]+#/c/Users/user#g'; }

echo "== 登记时间 =="
date -u +"%Y-%m-%dT%H:%M:%SZ"

echo; echo "== 发布包 =="
echo "来源: https://github.com/JoeStrout/miniscript2/releases/download/v2.0.0/miniscript-win.zip"
echo "字节数: $(wc -c < "$PKG/miniscript-win.zip")"
echo "SHA-256: $(sha256sum "$PKG/miniscript-win.zip" | cut -d' ' -f1)"
echo "包内文件:"; unzip -l "$PKG/miniscript-win.zip" | awk 'NR>3 && $4!="" && $1 ~ /^[0-9]+$/ {printf "  %9s  %s\n", $1, $4}' | grep -v -E '/$'

echo; echo "== 可执行文件 =="
echo "SHA-256: $(sha256sum "$BIN" | cut -d' ' -f1)"
echo "字节数: $(wc -c < "$BIN")"
echo "自报版本:"; "$BIN" -v

echo; echo "== 与源码标签的对应 =="
echo "v2.0.0 标签: $(git -C research/_src/miniscript2 rev-parse 'v2.0.0^{commit}')"
git -C research/_src/miniscript2 log -1 --format="标签提交时间: %cI" 'v2.0.0^{commit}'
echo "main 最新提交: $(git -C research/_src/miniscript2 rev-parse HEAD)（在 v2.0.0 之后 $(git -C research/_src/miniscript2 rev-list --count 'v2.0.0..HEAD') 次提交）"

echo; echo "== 对照：本机从 main 编译的那一份读脚本文件 =="
T="research/_src/build/t"
mkdir -p "$T"
printf 'print "Hello from file"\n' > "$T/a.ms"
echo "脚本 a.ms 的内容:"; sed 's/^/  | /' "$T/a.ms"
run() {  # $1 = 标签，$2 = 可执行文件：先拿下可执行文件自己的退出码，再打印它的输出
  "$2" "$T/a.ms" > "$T/out.txt" 2>&1; local rc=$?
  echo "$1（退出码 $rc）:"; deid < "$T/out.txt" | sed 's/^/  | /'
}
run "官方发布包" "$BIN"
echo "本机编译（main @ $(git -C research/_src/miniscript2 rev-parse --short HEAD)，MinGW g++ -O3）:"
"$LOCAL" "$T/a.ms" > "$T/out.txt" 2>&1; rc=$?
echo "  退出码 $rc；输出为空: $([ -s "$T/out.txt" ] && echo 否 || echo 是)"
echo "说明: 退出码 139 在 bash 里表示进程死于段错误（128+11）。本机这一份用 -c 直接给代码时能正常运行（见 out_05_call.txt 之前的试跑没有留档，故本片的实验一律用官方发布包）。"
