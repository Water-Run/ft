#!/usr/bin/env bash
# 07 · 贯穿例子走一遍流水线：用 -d 让解释器打印它编译出的字节码和寄存器的变化。
# 用法（在本片目录下运行）：bash research/lab/07_pipeline.sh > research/lab/out_07_pipeline.txt
# 解释器: 官方发布包 v2.0.0（见 out_03_release.txt）。-d 的输出照录，不改排版；
# 只去掉结果值两端的终端颜色转义序列，其余字节原样保留。
set -u
BIN="research/_src/release-2.0.0-win/miniscript-win/miniscript.exe"
T="research/_src/build/t"
ESC=$'\e'          # 终端颜色转义序列以 ESC 开头
mkdir -p "$T"

run() {  # $1 = 片段名，$2 = 说明；代码从标准输入读
  local name="$1" note="$2" rc
  cat > "$T/$name.ms"
  echo
  echo "──────── $name：$note"
  echo "代码（$name.ms）:"; sed 's/\t/    /g; s/^/    /' "$T/$name.ms"
  echo "不带 -d 运行:"
  "$BIN" "$T/$name.ms" > "$T/$name.out" 2>&1; rc=$?
  sed 's/^/    /' "$T/$name.out"; echo "    （退出码 $rc）"
  echo "带 -d 运行（照录）:"
  "$BIN" -d "$T/$name.ms" 2>&1 | sed "s/${ESC}\[[0-9;]*m//g" > "$T/$name.dbg"
  sed 's/^/    /' "$T/$name.dbg"
}

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v | head -1

run p1 "最小的一条调用语句" <<'EOF'
print "Hi"
EOF

run p2 "贯穿例子：函数是值，赋给变量，再带参数调用" <<'EOF'
double = function(x)
	return x * 2
end function

print double(21)
EOF

run p3 "一行全是常量的算式：编译时就算好了，指令里直接是 14" <<'EOF'
print 2 + 3 * 4
EOF

run p4 "if：比较的结果放进寄存器，再按它跳转" <<'EOF'
x = 7
if x > 5 then
	print "big"
else
	print "small"
end if
EOF

run p5 "for：由 NEXT 与 ITERGET 两条指令推进循环" <<'EOF'
for i in range(3, 1)
	print i
end for
EOF
