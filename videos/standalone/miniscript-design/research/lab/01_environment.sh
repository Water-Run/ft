#!/usr/bin/env bash
# 01 · 取证环境：系统、编译器、两份源码的提交号与校验和。
# 用法（在本片目录下运行）：bash research/lab/01_environment.sh research/_src/miniscript2 research/_src/miniscript-v1.6.2
# 只打印版本与校验和，不打印任何本机路径（docs/guides/research.md 第 5 节）。
set -u
MS2="$1"; MS1="$2"

echo "== 取证时间 =="
date -u +"%Y-%m-%dT%H:%M:%SZ"

echo; echo "== 系统 =="
uname -s -r -m
echo "shell: bash ${BASH_VERSION}"

echo; echo "== 工具 =="
g++ --version | head -1
gcc --version | head -1
node --version
python --version 2>&1

echo; echo "== MiniScript 2.0 源码（JoeStrout/miniscript2，main） =="
git -C "$MS2" log -1 --format="commit %H%n提交时间 %cI%n标题 %s"
echo "git archive --format=tar HEAD 的 SHA-256:"
git -C "$MS2" archive --format=tar HEAD | sha256sum | cut -d' ' -f1
echo "受版本管理的文件数: $(git -C "$MS2" ls-files | wc -l)"
echo "许可文件开头:"; head -3 "$MS2/LICENSE"

echo; echo "== MiniScript 1.6.2 源码（JoeStrout/miniscript，标签 v1.6.2） =="
git -C "$MS1" log -1 --format="commit %H%n提交时间 %cI%n标题 %s"
echo "标签: $(git -C "$MS1" describe --tags --exact-match)"
echo "git archive --format=tar HEAD 的 SHA-256:"
git -C "$MS1" archive --format=tar HEAD | sha256sum | cut -d' ' -f1
echo "受版本管理的文件数: $(git -C "$MS1" ls-files | wc -l)"
echo "许可文件开头:"; head -3 "$MS1/LICENSE"
