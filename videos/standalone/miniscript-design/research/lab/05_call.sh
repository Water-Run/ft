#!/usr/bin/env bash
# 05 · 免括号的调用语句，以及由此变得有含义的空格。
# 用法（在本片目录下运行）：bash research/lab/05_call.sh > research/lab/out_05_call.txt
# 解释器: 官方发布包 v2.0.0（research/_src/release-2.0.0-win/miniscript-win/miniscript.exe，见 out_03_release.txt）
# 每段代码写进临时文件再运行；代码按原样打印，再把空格标成 · 打印一遍，因为这一组里空格改变意思。
set -u
BIN="research/_src/release-2.0.0-win/miniscript-win/miniscript.exe"
T="research/_src/build/t"
mkdir -p "$T"

run() {  # $1 = 片段名，$2 = 说明；代码从标准输入读
  local name="$1" note="$2" rc
  cat > "$T/$name.ms"
  echo
  echo "──────── $name.ms：$note"
  echo "代码:"; sed 's/^/    /' "$T/$name.ms" | sed 's/ /·/g; s/\t/→   /g'
  "$BIN" "$T/$name.ms" > "$T/$name.out" 2>&1; rc=$?
  echo "输出（退出码 $rc）:"; sed 's/^/    /' "$T/$name.out"
}

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v

echo
echo "================ A. 调用语句的四种写法 ================"
run a1 "调用是整条语句，括号省略" <<'EOF'
print "Hello"
EOF
run a2 "加括号也对" <<'EOF'
print("Hello")
EOF
run a3 "字符串前不留空格也行" <<'EOF'
print"Hello"
EOF
run a4 "不是语句根的调用要括号：ceil 在 print 的参数里" <<'EOF'
print ceil(2.5)
EOF
run a5 "去掉 ceil 的括号" <<'EOF'
print ceil 2.5
EOF
run a6 "贯穿例子：函数是值，赋给变量；调用时传 21" <<'EOF'
double = function(x)
	return x * 2
end function

print double(21)
EOF
run a7 "贯穿例子改成不给 double 括号" <<'EOF'
double = function(x)
	return x * 2
end function

print double 21
EOF

echo
echo "================ B. 减号：减法还是负号（f 在语句的最外层） ================"
run b1 "f 与 -5 之间留空格、- 与 5 之间不留：调用 f，传 -5" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

f -5
EOF
run b2 "两边都留空格：先调用 f，再减 5" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

f - 5
EOF
run b3 "f 与 - 之间不留空格" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

f- 5
EOF
run b4 "都不留空格" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

f-5
EOF
run b5 "写上括号" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

f(-5)
EOF
run b6 "同样的 f -5 放进 print 的参数：不是语句的最外层，按减法" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

print f -5
EOF
run b7 "同样的 f -5 放在等号右边：也不是语句的最外层，按减法" <<'EOF'
f = function(x)
	print "f 收到 " + x
end function

x = f -5
print x
EOF

echo
echo "================ C. 方括号与圆括号 ================"
run c1 "push 与 [ 之间留空格：[ 开始一个列表参数" <<'EOF'
l = [1, 2, 3]
l.push [0]
print l
EOF
run c2 "不留空格：[0] 是下标" <<'EOF'
l = [1, 2, 3]
l.push[0]
print l
EOF
run c3 "print 与 ( 之间留空格：括号里是整个第一条参数" <<'EOF'
print (2 + 1) * 2
EOF
run c4 "不留空格：先调用 print(2 + 1)，剩下的 * 2 接在后面" <<'EOF'
print(2 + 1) * 2
EOF
run c5 "方法调用后留空格再加括号：括号里是整个第一条参数" <<'EOF'
s = {"show": function(x)
	print "show 收到 " + x
end function}
s.show (2 + 1) * 2
EOF
run c6 "不留空格：先调用 show(2 + 1)，剩下的 * 2 接在后面" <<'EOF'
s = {"show": function(x)
	print "show 收到 " + x
end function}
s.show(2 + 1) * 2
EOF

echo
echo "================ D. 断行与分号 ================"
run d1 "逗号结尾，语句跨四行" <<'EOF'
speech = ["Four score and seven years ago",
	"brought forth on this continent",
	"a new nation"]
print speech.len
print speech[-1]
EOF
run d2 "二元运算符结尾，下一行接着" <<'EOF'
total = 1 +
	2 +
	3
print total
EOF
run d3 "分号把三条语句写在一行" <<'EOF'
x = 5; print x * 2; print "done"
EOF
run d4 "缩进随意：不缩进与乱缩进是同一个程序" <<'EOF'
for i in range(3, 1)
print i
		end for
			print "Liftoff!"
EOF
