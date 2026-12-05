#!/usr/bin/env bash
# 06 · 语法设计的各个方面，各用一段最短的程序展示。
# 用法（在本片目录下运行）：bash research/lab/06_syntax.sh > research/lab/out_06_syntax.txt
# 解释器: 官方发布包 v2.0.0（见 out_03_release.txt）。每段代码写进临时文件再运行，先印代码再印输出。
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
  echo "输出:"; sed 's/^/    /' "$T/$name.out"
}

echo "== 运行时间 =="; date -u +"%Y-%m-%dT%H:%M:%SZ"
echo "== 解释器 =="; "$BIN" -v | head -1

echo
echo "================ E. 代码块：关键字开始，end 加关键字结束 ================"
run e1 "块形式的 if，else if 链只要一个 end if" <<'EOF'
x = 7
if x > 10 then
	print "big"
else if x > 5 then
	print "medium"
else
	print "small"
end if
EOF
run e2 "单行形式：then 后面直接跟一条语句，可以带 else" <<'EOF'
x = 7
if x > 5 then print "one-line if" else print "no"
EOF
run e3 "三种控制结构：for、while，加上 break 与 continue" <<'EOF'
for i in range(1, 5)
	if i == 3 then continue
	print i
end for

n = 0
while true
	n = n + 1
	if n >= 3 then break
end while
print "n = " + n
EOF

echo
echo "================ F. 函数是值 ================"
run f1 "函数字面量赋给变量；默认参数；不带参数的调用不加括号" <<'EOF'
triple = function(n=1)
	return n * 3
end function

print triple
print triple(5)
EOF
run f2 "函数放进列表：写 @ 取函数本身，不写 @ 是调用它" <<'EOF'
double = function(x)
	return x * 2
end function
inc = function(x)
	return x + 1
end function

funcs = [@double, @inc, @double]
print funcs[0](10)
print funcs[1](10)
print double
EOF

echo
echo "================ G. map 与点语法：存储的还是算出来的，读的人不用知道 ================"
run g1 "x 存的是数，magnitude 存的是函数；读的时候写法一样" <<'EOF'
point = {"x": 3, "y": 4}
point.magnitude = function
	return sqrt(self.x ^ 2 + self.y ^ 2)
end function

print point.x
print point.magnitude
print point["magnitude"]
EOF
run g2 "给 magnitude 加上括号（带了参数的调用形式）" <<'EOF'
point = {"x": 3, "y": 4}
point.magnitude = function
	return sqrt(self.x ^ 2 + self.y ^ 2)
end function

print point.magnitude()
EOF

echo
echo "================ H. 没有类：map 加 new、self、super ================"
run h1 "论文里的 Listing 2：基类是一个 map" <<'EOF'
Shape = {"sides": 0, "color": "blue"}
Shape.degrees = function()
	return 180 * (self.sides - 2)
end function
Shape.name = function()
	return self.sides + "-sided shape"
end function
Shape.describe = function(caps=false)
	s = "a "+self.color+" "+self.name
	if caps then s = s.upper
	print s
end function
Shape.sides = 3
print Shape.degrees
Shape.describe true
EOF
run h2 "论文里的 Listing 3：派生与实例化" <<'EOF'
Shape = {"sides": 0, "color": "blue"}
Shape.degrees = function()
	return 180 * (self.sides - 2)
end function
Shape.name = function()
	return self.sides + "-sided shape"
end function
Shape.describe = function(caps=false)
	s = "a "+self.color+" "+self.name
	if caps then s = s.upper
	print s
end function
Shape.sides = 3

Square = new Shape
Square.sides = 4
Square.name = "square"
Square.describe = function(capitalize=false)
	super.describe capitalize
	print " (my favorite shape)"
end function
mySquare = new Square
mySquare.color = "yellow"
print mySquare.degrees
mySquare.describe
EOF
run h3 "isa 沿 __isa 链查找" <<'EOF'
Animal = {"legs": 4}
Dog = new Animal
Dog.barks = true
rex = new Dog
print rex isa Dog
print rex isa Animal
print rex isa list
print rex.legs
print rex.barks
EOF

echo
echo "================ I. 类型：true 与 false 就是 1 和 0 ================"
run i1 "info(x).type 报出各个值的类型" <<'EOF'
triple = function
	return 3
end function

print info(42).type
print info("hi").type
print info([1, 2]).type
print info({"a": 1}).type
print info(@triple).type
print info(null).type
print info(err("oops")).type
print info(1 + null).type
print info(true).type
EOF
run i2 "逻辑运算不是非真即假：0.5 and 1" <<'EOF'
print 0.5 and 1
print 0.5 or 1
print not 0.25
print 2 and 1
print true + true
EOF
run i3 "v2.0.0 里 true 不是关键字：true = 5 能通过编译，但之后读到的 true 仍是 1" <<'EOF'
print true
true = 5
print true
print info(true).type
print false
EOF

echo
echo "================ J. 同一个运算符用在四种数据上 ================"
run j1 "加号：数字相加，字符串、列表、map 拼接" <<'EOF'
print 1 + 2
print "ab" + "cd"
print [1, 2] + [3]
print {"a": 1} + {"b": 2}
EOF
run j2 "乘号：数字相乘，字符串与列表重复" <<'EOF'
print 3 * 4
print "ab" * 3
print [0, 1] * 2
print "ab" * 2.5
EOF
run j3 "减号用在字符串上：从结尾截掉" <<'EOF'
print "hello" - "llo"
print "hello" - "x"
print [1, 2, 3] - 2
EOF
run j4 "下标与切片：负数从末尾数，两端可以省略" <<'EOF'
s = "MiniScript"
print s[0]
print s[4]
print s[-1]
print s[0:4]
print s[4:]
print s[:-4]
print s[-6:-4]
EOF
run j5 "链式比较" <<'EOF'
print 1 < 2 < 3
print 1 < 2 > 3
print 3 == 3 != 4
EOF
run j6 "乘方从右往右算" <<'EOF'
print 2^3^2
print (2^3)^2
EOF

echo
echo "================ K. 字符串与数字的写法 ================"
run k1 "只有双引号；字符串里的引号写成两个；换行用 char(10)" <<'EOF'
print "He said ""hi""."
print "line one" + char(10) + "line two"
print "ab" * 0.5
EOF
run k2 "数字：小数点前要有数字，科学记数法" <<'EOF'
print .5
print 2.5e3
print 1E-12
print 10 / 4
print 10 % 3
EOF
run k3 "从排版软件里粘贴进来的乘号、减号与引号" <<'EOF'
print 3 × 4
EOF
run k4 "全角的减号（U+2212）" <<'EOF'
print 3 − 4
EOF

echo
echo "================ L. 变量默认是局部的 ================"
run l1 "函数里读得到外面的变量；赋值只改自己的局部变量" <<'EOF'
count = 0

bump = function
	localCount = count + 1
	return localCount
end function

print bump
print count
EOF
run l2 "要改外面的，写 globals" <<'EOF'
count = 0

bump = function
	globals.count = count + 1
	return count
end function

bump
bump
print count
EOF

echo
echo "================ M. 论文与手册里的原例 ================"
run m1 "论文里的例子：print、ceil、rnd 都是函数，只有 ceil 要括号" <<'EOF'
print ceil(rnd * 10)
EOF
run m2 "手册里的倒计时例子（把 wait 换成不等待）" <<'EOF'
for i in range(10, 8)
	print i + "..."
end for
print "Boom!"
EOF
