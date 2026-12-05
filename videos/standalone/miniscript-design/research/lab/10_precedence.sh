#!/usr/bin/env bash
# 10 · 优先级表：挑几条写法，结果能分出运算符谁先算。
# 用法（在本片目录下运行）：bash research/lab/10_precedence.sh > research/lab/out_10_precedence.txt
# 解释器: 官方发布包 v2.0.0（见 out_03_release.txt）。
# 源码里的表在 cs/LangConstants.cs（标签 v2.0.0）：
#   or < and < not < == != < > >= < < <= < isa < + - < * / % < 一元- < ^ < () [] < @
# 手册「Complete Operator List」的表把 isa 排在比较运算之下、@ 排在 ^ 之下，与此不同；以运行结果为准。
set -u
BIN="research/_src/release-2.0.0-win/miniscript-win/miniscript.exe"
T="research/_src/build/t"
mkdir -p "$T"

q() {  # 每条写法单独运行一行代码，印出写法与结果
  local code="$1" note="$2" rc
  "$BIN" -c "$code" > "$T/q.out" 2>&1; rc=$?
  printf '  %-28s => %s%s\n' "$code" "$(tr -d '\r' < "$T/q.out" | head -3 | tr '\n' '|')" "${note:+    （$note）}"
}

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v | head -1

echo; echo "== not 低于比较与算术：先算右边，再取反 =="
q 'print not 0.5 == 0.5' 'not (0.5 == 0.5) = 0；若 not 先算，(not 0.5) == 0.5 得 1'
q 'print not 1 + 1' 'not (1 + 1) = 0'
q 'print (not 1) + 1' '加括号：1'

echo; echo "== isa 高于 == =="
q 'print 1 isa number == 1' '(1 isa number) == 1 = 1'
q 'print 1 isa number != 1' '(1 isa number) != 1 = 0'

echo; echo "== and 低于 == =="
q 'print 2 and 1 == 1' '2 and (1 == 1) = 1'

echo; echo "== 一元负号低于乘方 =="
q 'print -2^2' '-(2^2) = -4'
q 'print (-2)^2' '4'

echo; echo "== 乘高于加 =="
q 'print 2 + 3 * 4' '14'
q 'print (2 + 3) * 4' '20'

echo; echo "== 同级的比较可以连写 =="
q 'print 1 < 2 < 3' '1'
q 'print 1 < 2 > 3' '0'
q 'print 3 == 3 != 4' '1'

echo; echo "== 乘方从右往左 =="
q 'print 2^3^2' '512'
q 'print (2^3)^2' '64'

echo; echo "== @ 高于调用 =="
q 'double = function(x); return x * 2; end function; print @double(21)' '取到函数再调用：42'
q 'double = function(x); return x * 2; end function; print info(@double).type' 'funcRef'

echo; echo "== 点号与下标最紧 =="
q 'm = {"a": [10, 20]}; print m.a[1]' '20'
q 's = "abc"; print s.len + 1' '4'
