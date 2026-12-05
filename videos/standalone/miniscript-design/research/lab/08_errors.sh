#!/usr/bin/env bash
# 08 · 报错：编译错误、运行时错误，以及 2.0 新增的「错误是值」。
# 用法（在本片目录下运行）：bash research/lab/08_errors.sh > research/lab/out_08_errors.txt
# 解释器: 官方发布包 v2.0.0（见 out_03_release.txt）。每段代码写进临时文件再运行，先印代码再印输出与退出码。
set -u
BIN="research/_src/release-2.0.0-win/miniscript-win/miniscript.exe"
T="research/_src/build/t"
mkdir -p "$T"

run() {  # $1 = 片段名，$2 = 说明；代码从标准输入读
  local name="$1" note="$2" rc
  cat > "$T/$name.ms"
  echo
  echo "──────── $name：$note"
  echo "代码:"; sed 's/\t/    /g; s/^/    /' "$T/$name.ms"
  "$BIN" "$T/$name.ms" > "$T/$name.out" 2>&1; rc=$?
  echo "输出（退出码 $rc）:"; sed 's/^/    /' "$T/$name.out"
}

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v | head -1

echo
echo "================ X. 编译错误 ================"
run x1 "if 块没有写完就到了文件末尾" <<'EOF'
x = 1
if x then
	print "a"
EOF
run x2 "漏写 then" <<'EOF'
x = 1
if x > 0
	print "a"
end if
EOF
run x3 "用 end while 关闭 if 块" <<'EOF'
x = 1
if x then
	print "a"
end while
EOF
run x4 "行尾多出东西" <<'EOF'
print 1 2
EOF

echo
echo "================ Y. 运行时错误 ================"
run y1 "用到没定义的名字" <<'EOF'
print nosuch
EOF
run y2 "参数给多了" <<'EOF'
print range(1, 2, 3, 4)
EOF
run y3 "调用一个不是函数的值" <<'EOF'
x = 5
x(1)
EOF

echo
echo "================ Z. 错误是值（2.0 新增） ================"
run z1 "类型不对的运算得到一个错误值；print 把它印出来" <<'EOF'
print 1 + null
print [1, 2] + 3
print 1 < "42"
EOF
run z2 "错误值存进变量以后可以查看" <<'EOF'
e = 1 + null
print e isa error
print e.message
EOF
run z3 "e or 备用值" <<'EOF'
e = 1 + null
print e or 99
EOF
run z4 "错误值会一路传递" <<'EOF'
e = 1 + null
f = e + 5
print f isa error
print f.message
EOF
run z5 "自己造一个错误，外面再包一层，带上原因" <<'EOF'
cause = err("disk full")
e = err("could not save game", cause)
print e.message
print e.inner.message
EOF
run z6 "错误值单独成一句时程序停下" <<'EOF'
e = err("boom")
print "before"
1 + null
print "after"
EOF
