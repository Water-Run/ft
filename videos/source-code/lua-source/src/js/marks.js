// 讲读标记：旁白说到画面上的哪一块，那一块就随这个词变成「正在讲」的样子，说完退回原色。
// 浅色方块整块反成深蓝；本来就深的方块在内侧亮起一圈淡紫框，太小的整块反成淡紫；单独的文字反白（写在深底上的，反成淡紫底深蓝字）；源码行用原有的代码高亮。
// 只用在板子要停下来讲几句的地方，让眼睛知道此刻讲的是谁。每条写作 [句号, 旁白里的词, 画面上的文字…]；
// 文字有几个时依次亮起、一起退去；'@行号' 指源码行；'文字#2' 指同样文字里的第二个。对象在那一刻必须真的在画面上，找不到会报警。
// 名字前加 ○：只加粗边，不改底色。用在颜色本身有含义的地方（活着与垃圾、白灰黑）
const MARKS = [
  // 1 Lua 是什么、2 源码地图
  ['i10', '命令行', '命令行程序 lua'], ['i16', '调用', '语言的核心'], ['i17', '取回', '结果取回去'], ['i18', '这样', '命令行程序 lua', '别的 C 程序'], ['i19', '命令行', '命令行程序 lua'], ['i20', '扩展', 'C 库'],
  ['i22', '程序', 'luac'], ['i24', '还不到', '398 643'], ['i25', '全部', '398 643'], ['i25', '标准库', '标准库'], ['i25', '参考', '参考手册'],
  ['m2', '其余', 'lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lopcodes.c', 'lvm.c'], ['m3', 'C 文件', 'lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c', 'lapi.c', 'lauxlib.c', 'lbaselib.c'], ['m5', '核心文件', 'lzio', 'llex', 'lparser', 'lcode'], ['m1', '两个', 'lua.c', 'luac.c'], ['m6', 'lua.c', 'lua.c'], ['m7', '数据', 'lzio'], ['m7', '一串', '一串字节'],
  ['m8', '有意义', 'local', 'function', 'make_counter', '('], ['m13', '一条', 'VARARGPREP', 'CLOSURE', 'MOVE', 'LOADI', 'CALL'], ['m14', '返回', 'CALL'], ['m14', '跳转', 'lvm 逐条执行'],
  ['m15', '牵动', 'counter 42 45', 'yield true 45 suspended', 'return true 46 dead', 'protected false counter-error'], ['m22', '只走', 'lapi'], ['m22', '核心', '值', '表', '栈', '字符串', '闭包', '回收'],
  // 3 值
  ['v10', '相邻', '+1', '+2', '+3'], ['v12', '乘方', '2^53 + 1 == 2^53'], ['v12', '精度', '2^53'], ['v13', '两样', '整数', '浮点数'], ['v14', '格子', '一张表'], ['v15', '位置', '变量 x'], ['v21', '类型名', 'TValue'], ['v22', '字节', 'Value，8 字节', '标签，1 字节'],
  ['v36', '8 个', '内容，8 字节'], ['v36', '不用', '另外分配：0 字节'], ['v38', '大小', '"one"', '{}'], ['v39', '另外', '堆'], ['v40', '存', '内容，8 字节'], ['v40', '指针', '指针'], ['v43', '内容', '指针'],
  // 4 读入与记号
  ['x1', '编译', 'local while = 1'], ['x2', '拒绝', 'local while = 1'], ['x3', '名字', '<name> expected near'], ['x4', '顺当', 'local global = 5'], ['x6', '三行', 'local while = 1', 'local global = 5', 'local a = 1--'],
  ['x8', '预先', '0x1B：预先'], ['x11', '一串', '一串字符'], ['x18', '两部分', '@57', '@58'], ['x22', '字符', '空白、换行', '--', '引号', '数字', '字母'], ['x26', '切完', '1--[[ 注释 ]]+2'],
  ['x32', '保留字', 'local', 'function', 'while'], ['x33', '普通', 'counter', 'value', 'state'], ['x37', '保留字', 'and', 'break', 'do', 'else', 'elseif', 'end'], ['x40', '造字符串', '@568'],
  ['x51', '后面', 'x'], ['x51', '星号', '@2123'], ['x55', '变量名', '变量名'], ['x55', '照样', 'global = 5 合法'],
  // 5 边读边生成
  ['p4', '6', '9 LOADI 3 6'], ['p5', '算完', '2 * 3，编译时就算成了 6'], ['p7', '没有', '加的结果直接写进 0 号，0 号就是 a'], ['p14', '更小', '更小的表达式'], ['p15', '语法', '语句', '表达式', '更小的表达式'],
  ['p29', '别的', '嵌套函数的原型'], ['p29', '只有', '主函数'], ['p37', '编号', '0', '1', '2', '3'], ['p37', '无关', 'CPU 里也有寄存器'], ['p45', '记号', 'a', '=', 'b', '+', 'c', '*', '2'], ['p47', '找到', 'a'], ['p47', '0 号', '0 号'],
  ['p49', '指令', '指令：0 条'], ['p50', '局部变量', '哪一种：局部变量'], ['p51', '记着', 'expdesc'], ['p51', '在哪', '在哪里：0 号'], ['p52', '哪一格', '写：结果放进 0 号'], ['p55', '用不着', '已经在寄存器里：0 条指令'], ['p62', '常量', 'K：常量'],
  ['p63', '哪一格', 'MULK', '?'], ['p64', '这条指令', 'MULK'], ['p64', '位置', '?'], ['p69', '参与', '空'], ['p70', '3 号', '3 号'], ['p73', '0 号', 'a'], ['p75', '1 号加', 'b', 'c * 2'], ['p76', '全部', '空'], ['p78', '2', 'local d = 2 * 3'], ['p79', '算出', 'local d = 2 * 3'],
  ['p80', '3 号', 'd 住进空出来的 3 号'], ['p83', '参数', '主函数 (...)'], ['p84', '参数', '$ lua x.lua 1 2 → ...'], ['p86', '十条', '1 VARARGPREP 0', '2 LOADI 0 1', '3 LOADI 1 2', '4 LOADI 2 3', '5 MULK 3 2 0', '6 MMBINK 2 0 8 0', '7 ADD 0 1 3', '8 MMBIN 1 3 6', '9 LOADI 3 6', '10 RETURN 4 1 1'],
  // 6 指令、7 虚拟机
  ['c5', '切成', '25 位，操作数'], ['c16', '距离', 'JMP：跳多远'], ['c17', '一共', 'Op', 'Op#2', 'Op#3'], ['c28', '栈顶', '5'], ['c30', '带的', 'ADD 0 1 2'], ['c34', '别的', '加法， 有没有别的规定？'],
  ['r3', '11.0', '11.0'], ['r4', '"3.0"', '"3.0"'], ['r4', '4.0', 'Lua 5.3', 'Lua 5.5'], ['r5', '不能', 'attempt to perform'], ['r6', '代码', '11', '11.0'], ['r7', '函数', 'luaV_execute'], ['r8', '进了', 'luaV_execute'], ['r23', 'ADD', 'ADD 2 0 1', 'MMBIN 0 1 6'],
  // 8 调用
  ['k3', '好好', 'return 1 + deep(n - 1)'], ['k4', '报错', 'stack overflow'], ['k5', '自己', 'pcall(viapcall)'], ['k6', '替', '标准库里的函数'], ['k9', '写成', '第三种写法'], ['k11', '结局', 'stack overflow', 'C stack overflow', 'done'], ['k19', '几件事', 'Lua 函数的这一次调用'],
  ['k21', '指令', '执行到哪条指令'], ['k22', '这些', '从哪一格开始', '到哪一格为止', '执行到哪条指令'], ['k25', '参数', 'n - 1'], ['k32', '没有', 'C 的栈'], ['k33', '自己', 'Lua 的栈'], ['k40', '实实在在', 'pcall'], ['k41', 'C 调用', 'pcall', 'C 的栈'],
  ['k44', 'return', 'return loop(n - 1)'], ['k45', '调用', 'return loop(n - 1)'], ['k50', '执行', '原型和指令', '寄存器'], ['k51', '换上', '调用帧'], ['k52', '被调用', '被调用'],
  // 9 闭包
  ['u5', '诞生', 'for 循环'], ['u6', '那一圈', 'for i = 1, 3 do'], ['u10', '外面', 'for i = 1, 3 do', 'while j < 3 do'], ['u12', '新的', '实例 1', '实例 2', '实例 3'], ['u17', '返回', '循环一结束，这几格就空出来'], ['u18', '那段栈', '外层函数的栈'], ['u21', '外层', 'i 5 号'], ['u25', '寄存器', 'i 5 号'],
  ['u28', '格子', '5 号 i', '4 号 j', '3 号 gs', '2 号 fs'], ['u29', '照管', 'UpVal'], ['u30', '指向', '4 号 j'], ['u31', '复用', 'UpVal'], ['u37', '不再', 'v.p = &u.value'], ['u38', '新的', '第 1 圈', '第 2 圈', '第 3 圈'], ['u39', '末尾', 'i = 1'], ['u44', '三个', '闭包 1', '闭包 2', '闭包 3'],
  ['u45', '读到', 'j = 3'], ['u46', '复制', 'i = 1', 'i = 2', 'i = 3'], ['u47', '共用', 'j'], ['u48', '藏在', '当前函数'], ['u49', '名字', 'print'], ['u52', '全局表', '全局表'], ['u53', '全局表', 'print'], ['u58', '全局变量', 'global x'], ['u59', '声明', '声明过吗？'], ['u61', '从前', '_ENV.名字'],
  // 10 表
  ['t3', '简写', 't["name"]'], ['t7', '手册', 'Lua 5.4.9', 'Lua 5.5.1'], ['t7', '承诺', '2', '4'], ['t9', '没有错', '是边界', '是边界#2'], ['t10', '停在', '2', '4'], ['t17', '数组', '数组部分'], ['t17', '整数键', '1', '2', '3'], ['t25', '浮点', '1.0'], ['t26', 't[1]', 't[1.0] 就是 t[1]'], ['t26', '位置', '除法的余数'],
  ['t28', '节点', '8 个节点'], ['t29', '节点数', '8 个节点', '7'], ['t30', '因子', '8', '16', '24', '32'], ['t8', '下一个', 'nil'], ['c20', '虚拟机', '8', '2', '3#2', '6'], ['r34', '定好', '字符串库给字符串定的加法'], ['e22', '取出', '__index = Animal'], ['f6', '回到', 'pcall'], ['f15', '直接', 'pcall'], ['g14', '走得到', '○watch', '○全局表'], ['t35', '主位置', '3 mod 7 = 3'], ['t36', '找空', '10', '10 mod 7 = 3'], ['a5', '固定', 'lua_Integer a'], ['c1', 'ADD', 'ADD', '0', '1', '3'], ['c1', '整数', '一个 32 位整数'], ['t37', '往后', '3 + 4 = 7 号'], ['t38', '主位置', '3'], ['t38', 'next', 'next 4'], ['t40', '余数', '7 mod 7 = 0'], ['t41', '借住', '7'],
  ['t42', '6', 'next 6'], ['t43', '6 号', '6 mod 7 = 6'], ['t43', '占着', '7'], ['t44', '主位置', '7 的家：0 号'], ['t45', '空节点', '7'], ['t46', '0 号', '0'], ['t48', '借住', '7'], ['t48', '主人', '6'], ['t49', '主位置', '0', '3', '6', '7', '10'], ['t49', '找到', '沿链，个个找得到'],
  ['t53', '整数键', '0', '1', '2', '3', '4', '5', '6', '7', '10'], ['t53', '两半', '重新散列'], ['t55', '一格', '数组的 3 格'], ['t58', '过了', '16 格', '8 个键'], ['t59', '只剩', '哈希部分'], ['t60', '从 1', '数组的下标'], ['t65', '16', '数组的每一格，16 字节'], ['t66', '7', '空着 7 字节'], ['t68', '标签', '标签'], ['t69', '夹着', '8 字节的值'],
  ['t70', '16384', '1024 × 16'], ['t72', '1024', '1024 × 9 + 4'], ['t72', '长度提示', '+ 4 字节，长度提示'], ['t73', '分歧', '2', '4'], ['t74', '1', '1', '2', '4'], ['t74', '数组', '1', '2', '3', '4'], ['t78', '找起', 'Lua 5.5.1'], ['t79', '4 格', '1', '2', '3', '4'], ['t83', '求长度', '读', '写', '求长度'], ['t83', '默认', 'x = t[k]', 't[k] = x', '#t'],
  // 11 元表、12 错误
  ['e2', '函数', '__add = 一个函数'], ['e3', '向量', '{x = 1, y = 2}'], ['e3', '10', '{x = 10, y = 20}'], ['e4', '一只', 'rex'], ['e8', 'speak', 'speak'], ['e9', '自己', 'name = "Rex"'], ['e11', '普通', '元表：一张普通的表'], ['e12', '字段', '__add', '__index', '__newindex', '__eq', '__len'], ['e16', '加', '"10" + 1'], ['e17', 'speak', 'rex:speak()'],
  ['e24', 'Animal', 'Animal'], ['e25', 'luaV', '@295'], ['e36', '6 种', '__eq', '__len', '__mode', '__gc', '__newindex', '__index'],
  ['f11', '5.4', '待关闭变量'], ['f13', '错误对象', '__close 拿着 "fail"'], ['f15', '中间', '函数', 'C 函数', '函数#2'], ['f16', '有', 'C 函数'], ['f17', '标准库', '@104', '@105'], ['f20', '走进', 'pcall'], ['f21', 'C 栈', '@162'], ['f27', '复原', '更深的帧', '被捉住的变量', 'res'], ['f36', '用的', 'longjmp'],
  // 13 协程
  ['y6', '接着', '停着', '停着#2'], ['y21', '停着', '没开始，或停着'], ['y35', 'CallInfo', 'Lua 栈', 'CallInfo 链'], ['y41', 'C 函数', 'C 函数，停在这里'], ['y44', '跳转点', '跳转点'], ['y46', '栈', 'Lua 栈'], ['y46', '原封', 'CallInfo 链'], ['y47', '只有', '协程自己的 lua_State'],
  ['y52', '丢下', 'C 栈'], ['y53', '一半', 'table.sort 排到一半'], ['y55', 'C 调用', '不能让出的 C 调用'], ['y56', '比较函数', 'table.sort'], ['y61', '登记', '续接函数：finishpcall'], ['y62', 'pcall', 'pcall'], ['y65', 'resumed', 'true true resumed'], ['y67', '释放', '亲手释放过的：0 个'],
  // 14 回收、15 与 C 的边界
  ['g2', '1152', '多出的内存'], ['g11', '建立', '宿主建立的 lua_State'], ['g15', '垃圾', '○表 a', '○表 b'], ['g16', '从根', '○主线程', '○注册表'], ['g16', '走不到', '○表 a', '○表 b'], ['g19', '挡不住', '它的引用，挡不住回收'], ['g25', '白的', '○主线程', '○watch', '○表 a', '○注册表', '○全局表', '○表 b'], ['g28', '走不到', '○表 a', '○表 b'], ['g30', '例外', '○设了 __gc 的对象'], ['g32', '用到', '○设了 __gc 的对象'], ['u14', '局部变量', 'i = 1', 'i = 2', 'i = 3'],
  ['g41', '查完', '查完表 A'], ['g43', '检查', '不会再查第二遍'], ['g44', '白的', '白：还没访问到'], ['g45', '写入', 'A.x = B'], ['g46', '白色', '○表 B'],
  ['a16', '只剩', '42'], ['a33', 'lua_close', 'lua_close 那一行'],
  // 18 收尾
  ['z22', '合在', '标签值', '表', '解释循环', '栈'], ['z23', '简洁', '标签值', '表', '解释循环', '栈'], ['z1', '几种', '?', '?#2', '?#3', '?#4'],
  // 停留较长的地方（像素静止检查：细小的变化观众看不出来，要有一整块随旁白亮起）
  ['i15', '也能', '别的 C 程序'], ['m9', '指令', 'VARARGPREP', 'CLOSURE', 'MOVE', 'LOADI', 'CALL'], ['m11', '一行', '已经执行：0 行'], ['m12', '真正', '一个函数'], ['m21', '内部结构', '值', '表', '栈', '字符串', '闭包', '回收'],
  ['v14', '事先', '?', '?#2', '?#3', '?#4', '?#5', '?#6', '?#7'], ['v37', '标签', '00'], ['v46', '一个个', '"one"', '{}', '函数'], ['v60', '各造', '内存 1：label', '内存 2：label'],
  ['x17', '每一个', '关键字 local', '一个名字', '一个等号', '一个数字'], ['x24', '注释', '--', '注释，跳过'], ['x40', '名字', 'while'], ['x51', '语句开头', 'global'], ['x46', '关键字', 'global'], ['x52', '语法', 'global'], ['x53', '记号', 'x'],
  ['p66', '乘法', 'MULK'], ['p6', '前面', '5 MULK 3 2 0'], ['p22', '全部', '1 VARARGPREP 0', '2 LOADI 0 1', '3 LOADI 1 2', '4 LOADI 2 3', '5 MULK 3 2 0', '6 MMBINK 2 0 8 0', '7 ADD 0 1 3', '8 MMBIN 1 3 6', '9 LOADI 3 6', '10 RETURN 4 1 1'], ['p25', 'Proto', '一个函数原型 Proto'],
  ['p32', '栈上', 'Lua 自己管理的栈'], ['p34', '一段', '主函数的一段'], ['p57', '里有', '+', '*'], ['p82', 'VARARGPREP', '1 VARARGPREP 0'],
  ['c10', '十进制', '0x22'], ['c11', '操作码', 'ADD', 'ADD#2'], ['c14', '并成', 'Bx，17 位'], ['c15', '常量', 'LOADK：第几号常量'], ['c21', '4.0', 'Lua 4.0'], ['c22', 'a = b', 'a = b + c'], ['c27', '存进', 'SETLOCAL 0'],
  ['r11', '往前', 'LOADI 1 1'], ['r20', '寄存器', '当前函数的寄存器'], ['r27', 'MMBIN', 'MMBIN 0 1 6'],
  ['k1', '自己', '第一种写法'], ['k2', '照常', '第一种写法'], ['k5', '写法', '第二种写法'], ['k7', '不到', '第二种写法'], ['k35', '去调用', 'deep'], ['k39', 'C', 'pcall'],
  ['u11', '求值', 'function() return i end'], ['u51', '上值', '_ENV'],
  ['t1', '下标', '10', '20', '30'], ['t11', '存法', '表'], ['t12', '唯一', '表'], ['t28', '整数键', '0', '1', '2', '3', '4', '5', '6', '7'], ['t68', '标签', '1', '1#2', '1#3', '1#4'], ['t70', '预留', '同样预留 1024 格'],
  ['e1', '不能', '{x = 1, y = 2}', '{x = 10, y = 20}'], ['e17', '简写', 'rex:speak()'], ['e24', '一代', 'rex', 'Dog', 'Animal'], ['e38', '走不通', 'ADD'], ['f1', '抛出', 'error'],
  ['y13', '没有开始', '协程', 'suspended'], ['y19', '包成', 'coroutine.wrap(f)'], ['y20', '每调用', '一个普通函数'], ['y21', 'suspended', 'suspended'], ['y33', '线程', '基本类型里的 thread，就是协程'], ['y37', 'global_State', '全局表', '字符串表', '垃圾回收器'],
  ['y39', 'resume', 'lua_resume'], ['y43', '那条路', 'coroutine.yield'], ['y44', 'resume', 'lua_resume'], ['y48', '看见', 'lua_resume'],
  ['g4', '互相', '表 a 100', '表 b'], ['g23', '引用', '○灰'], ['g24', '直接引用', '查完了', '引用的也查过'], ['g41', '查完', '查完表 A'], ['g44', '释放', '已释放'], ['g48', '指向', '○被指向的对象'], ['g70', '启动', 'lua 启动时', '增量模式'],
  ['a6', '内部', 'TValue', '标签'], ['a16', '只剩', '42'], ['a20', '倒着', '42', '23', '19'], ['a21', '这条路', 'c_add'], ['h16', '不能', 'counter.luac'],
  ['z7', '快路', '整数 + 整数'], ['z7', '后备', '"10" + 1'], ['z17', '工业应用', 'lua.org：许多工业应用'], ['z25', 'luaV', 'luaV_execute'],
];
// 术语第一次说出时，画面上由哪一块来交代它（它就写在所指的东西旁边）。扫描工具按 data-gloss 核对
const GLOSSED = { i18: '宿主', v21: '标签值', x16: '词法分析', x17: '记号|记号', c3: '字节码', c20: '寄存器式虚拟机', c28: '栈式虚拟机', k22: '调用帧 CallInfo|调用帧', k46: '尾调用', u13: '闭包 1|闭包', u21: '上值', u30: '开放上值', t17: '数组部分', t19: '哈希部分', t22: '主位置', t52: '重新散列', e13: '元方法', f11: '待关闭变量', g10: '根', g19: '弱表', a7: '虚拟栈' };
const BOARD_ITEMS = [];   // boards.js 登记：每个元素属于哪块板、何时在场、此刻写着什么
const bdPlain = (x) => String(x).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const markCtx = document.createElement('canvas').getContext('2d');
function markWidth(e, text) { markCtx.font = `500 ${e.style.fontSize} ${e.style.fontFamily || '"Inter", "Sans SC"'}`; return markCtx.measureText(text.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')).width; }   // 连着的空格照样占宽，不合并
// 词在这一句里被说到的时刻。读法里没有原样的词（数字、代码名）时，按它在字幕里的位置折算
function markTime(id, word) {
  const c = L.cues[id];
  if (!c) { console.warn('no cue', id); return 0; }
  if ((c.tts || '').includes(ttsNorm(word))) return T(id, word);
  const cap = String(c.cap || c.text || '').replace(/\*/g, ''), i = cap.indexOf(word);
  if (i < 0) console.warn('word not in cue', id, word);
  return lerp(c.start, c.end, Math.max(0, i) / Math.max(1, cap.length));
}
function buildMarks() {
  for (const [id, spec] of Object.entries(GLOSSED)) {
    const [text, term] = spec.split('|'), t = L.cues[id].end - 0.05, it = BOARD_ITEMS.find((x) => x.kind !== 'row' && t >= x.b.T0 && t < x.b.T1 && x.on(t) && bdPlain(x.text(t)) === text);
    if (it) it.e.dataset.gloss = term || text; else console.warn('gloss not on screen', id, text);
  }
  for (const [id, word, ...names] of MARKS) {
    const t0 = markTime(id, word) - 0.1, many = names.length > 1, gap = many ? Math.min(0.3, 1.8 / names.length) : 0, d = many ? 0.55 : 1.2;
    names.forEach((name, i) => {
      const [, ring, key, nth] = name.match(/^(○?)(.*?)(?:#(\d))?$/); let a = t0 + i * gap, it = null;
      // 这一块此刻还在进场，就等它站稳再走线（最多等 1.4 秒）
      for (let w = 0; w <= 14 && !it; w++, a += 0.1) {
        const live = BOARD_ITEMS.filter((x) => a >= x.b.T0 && a < x.b.T1 && x.on(a + 0.3) && x.on(a - 0.1));
        const hit = (f) => live.filter((x) => x.kind !== 'row' && f(bdPlain(x.text(a + 0.2)))).sort((p, q) => (p.kind === 'box' ? 0 : 1) - (q.kind === 'box' ? 0 : 1));
        let r = key[0] === '@' ? live.filter((x) => x.kind === 'row' && x.no === +key.slice(1)) : hit((x) => x === key);
        if (!r.length && key.length > 3) r = hit((x) => x.startsWith(key));
        it = r[(nth || 1) - 1]; if (it) break;
      }
      let z = Math.max(t0 + (names.length - 1) * gap, a) + d + 0.5;
      if (!it) { console.warn('mark not on screen', id, word, name); return; }
      if (it.kind === 'row') {   // 这一行自己的高亮已经亮着就不再标；紧接着就要亮的，提前到这时一起亮，免得底色重新淡入
        const own = (it.e._barw || []).filter(([p, q]) => q > a && p < z + 0.25).sort((p, q) => p[0] - q[0])[0];
        if (!own) hl(it.e, a, z); else if (own[0] > a) own[0] = a; return;
      }
      // 方块自己也会换色：标记刚起就换的，等它换完再标；标到一半才换的，标记从那一刻退场，两边接成一次变化
      if (it.kind === 'box') for (const p of it.paints()) { if (p > a - 0.25 && p < a + 0.6) { z += p + 0.25 - a; a = p + 0.25; } else if (p >= a + 0.6 && p < z + 0.75) { z = p; break; } }
      // 底块的大小只由时间与字宽算出，不读版面：场景刚被跳到、还没排版时画面也一样
      const box = it.kind === 'box', st = it.e.style, bar = h('div', 'abs bd-mark', it.e); if (box) it.e.insertBefore(bar, it.e.firstChild);
      const core = box && h('div', 'abs', bar);   // 深色大块的框：淡紫底上再盖一层原色，露出一圈
      let geo = null; if (box) css(bar, { left: '0', top: '0', right: '0', bottom: '0' });
      else {
        const tw = markWidth(it.e, it.text(a + 0.2)), w = parseFloat(st.width) || tw, x = !st.width || st.textAlign === 'left' ? 0 : st.textAlign === 'right' ? w - tw : (w - tw) / 2;
        st.isolation = 'isolate'; geo = { left: (x - 14).toFixed(1) + 'px', width: (tw + 28).toFixed(1) + 'px' }; css(bar, { top: '-6px', bottom: '-6px', zIndex: -1 });
      }
      const marks = it.e._marks || (it.e._marks = []); const tone = box && bdHex(it.fill(a)), deep = box && tone[0] * 0.3 + tone[1] * 0.6 + tone[2] * 0.1 < 90;   // 深浅按标记开始时定死
      const near = marks.find((m) => a < m[1] + 0.25 && z + 0.25 > m[0] && m[3] === deep && m[4] === !!ring && (!geo || m[2].width === geo.width));   // 上一次还没退干净又点到它：接成一次
      if (near) { near[0] = Math.min(near[0], a); near[1] = Math.max(near[1], z); bar.remove(); return; }
      marks.push([a, z, geo, deep, !!ring]); if (marks.length > 1) { bar.remove(); return; }   // 同一块被点到几次，共用一个标记
      // 只给自己的底块和内层文字上色，不碰元素本来的颜色：那些由 paint 或板子自己的帧函数管
      const own = it.v.style.color, ink = (c) => { if (it.v.style.color !== (c || own)) it.v.style.color = c || own; };
      it.b.tick((t) => {
        let v = 0, g0 = null, dark = false, only = false; for (const [p, q, g, k, o] of marks) { const x = bdSm((t - p) / 0.3) * (1 - bdSm((t - q) / 0.4)); if (x > v) { v = x; g0 = g; dark = k; only = o; } }   // 字换了，宽度跟着那一次的字走
        const vis = v > 0.002 ? 'visible' : 'hidden'; if (bar.style.visibility !== vis) bar.style.visibility = vis;
        if (v <= 0.002) { ink(''); return; }
        if (g0) css(bar, g0);
        const rgb = (c, d) => { const m = (c.match(/[\d.]+/g) || d).map(Number); return m.length > 3 && m[3] < 0.5 ? d : m; };
        let pale, rim = 0;
        if (box) {
          const W = parseFloat(st.width), H = parseFloat(st.height);
          pale = dark; rim = 32000 / (2 * (W + H)); rim = (dark || only) && rim <= Math.min(26, (H - parseFloat(st.fontSize) * 1.25) / 2) ? Math.max(8, rim) : 0;   // 圈上框就碰到字的，整块反成淡紫
        } else { const m = rgb(st.color, [0, 0, 128]); pale = m[0] + m[1] > 340; }
        css(bar, { opacity: (v < 0.5 ? v * 0.7 : 0.3 + v * 0.7).toFixed(3),   // 换字色的那一帧，底色跟着跳过中间调，字始终看得清
           backgroundColor: only && !dark ? '#000080' : pale ? (rim ? '#B4B4FF' : '#D0D0FF') : '#000080' });
        if (core) { const g = rim.toFixed(1) + 'px'; css(core, { left: g, top: g, right: g, bottom: g, visibility: rim ? 'inherit' : 'hidden', backgroundColor: st.backgroundColor }); }
        ink(rim || v <= 0.5 ? '' : pale ? '#000080' : '#FFFFFF');
      });
    });
  }
}
