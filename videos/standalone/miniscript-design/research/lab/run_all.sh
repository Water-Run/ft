#!/usr/bin/env bash
# 按顺序重跑全部取证实验，每个脚本的回显写进同名的 out_NN_*.txt。
# 用法（在本片目录下运行）：bash research/lab/run_all.sh
# 前提：research/_src/（不入库）里已有两份源码导出、官方发布包和下载的网页，取得方式见 research/FACTS.md 的「取证环境」。
#   research/_src/miniscript2/         git clone --depth 1 https://github.com/JoeStrout/miniscript2（随后 fetch 标签 v2.0.0 并 unshallow）
#   research/_src/miniscript2-v2.0.0/  git archive v2.0.0 的导出
#   research/_src/miniscript-v1.6.2/   git clone --depth 1 --branch v1.6.2 https://github.com/JoeStrout/miniscript
#   research/_src/release-2.0.0-win/   官方 Release v2.0.0 的 miniscript-win.zip 及解压
#   research/_src/web/                 2026-12-05 下载的官网页面与 PDF
# 02 需要本机的 g++，只用来记录「从源码能编过」；其余实验一律用官方发布包。
set -u
LAB="research/lab"
run() {  # $1 = 编号与名字，其余 = 命令
  local name="$1"; shift
  echo "== $name =="
  "$@" > "$LAB/out_$name.txt" 2>&1; local rc=$?
  echo "   退出码 $rc，$(wc -l < "$LAB/out_$name.txt") 行"
}
run 01_environment bash "$LAB/01_environment.sh" research/_src/miniscript2 research/_src/miniscript-v1.6.2
run 02_build      bash "$LAB/02_build.sh" research/_src/miniscript2 research/_src/build
run 03_release    bash "$LAB/03_release.sh"
PYTHONIOENCODING=utf-8 run 04_source_size python -I -X utf8 "$LAB/04_source_size.py" research/_src/miniscript2-v2.0.0 research/_src/miniscript-v1.6.2
run 05_call       bash "$LAB/05_call.sh"
run 06_syntax     bash "$LAB/06_syntax.sh"
run 07_pipeline   bash "$LAB/07_pipeline.sh"
run 08_errors     bash "$LAB/08_errors.sh"
run 09_tests      bash "$LAB/09_tests.sh"
run 10_precedence bash "$LAB/10_precedence.sh"
run 11_docs       bash "$LAB/11_docs.sh"

echo
echo "== 回显里的个人路径检查（只允许占位写法 …/Users/user） =="
# 不在本脚本里写出真实的用户名：凡是出现 users/ 或 users\ 的行，除占位的 user 以外都算命中。
# 用固定字符串而不是正则：Windows 的 Git Bash 给原生程序传参时会折半反斜杠，正则里的 \\ 会坏掉。
hits=$(grep -n -i -F -e 'users/' -e 'users\' "$LAB"/out_*.txt | grep -v -i -F -e 'users/user' -e 'users\user')
if [ -z "$hits" ]; then echo "   没有个人目录"; else printf '%s\n' "$hits"; fi
