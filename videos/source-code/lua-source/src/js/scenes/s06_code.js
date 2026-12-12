// P16–P17、Q12、H01。32 个位格从高位画到低位，分组按 iABC 的真实宽度。
scene('code', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { paper, source, math, cells, bank, route, box, text, teach } = Read;
  const word = 0x03010022;
  const hex = math('同一条指令的两种写法','ADD  0  1  3', '0x' + word.toString(16).padStart(8,'0'));
  const layout = (parent) => {
    const groups = [['C',8],['B',8],['k',1],['A',8],['操作码',7]];
    let first=0;
    const blocks=groups.map(([label,n],i)=>{
      const x = first * 26, w = n*26-3;
      const field=box(parent,x,42,w,76);
      const hd=text(parent,x-4,-6,label,'figure-label',29);
      css(hd,{width:(w+8)+'px',textAlign:'center'});
      const bits = word.toString(2).padStart(32,'0').slice(first,first+n);
      // 位串按真实字段整体排版，字间距保持每一位等宽，不逐位跳色。
      const b = text(field, 3, 18, bits, 'figure-text', 30);
      b.style.letterSpacing = n > 1 ? '7.5px' : '0';
      first+=n;
      return field;
    });
    return (t) => blocks.forEach((b,i) => {
      const ids = [['c8','c13'],['c8','c13'],['c7','c13'],['c7','c12'],['c4','c10','c11']][i];
      const v=Math.max(...ids.map(id=>Read.fade(t,T(id),0.52)*(1-Read.fade(t,Tend(id),0.5))));
      b.style.backgroundColor=Read.color(i%2?[242,244,255]:[221,225,255],[173,184,246],v);
    });
  };
  const add = paper('luac · 两条相邻的指令',['ADD     0  1  2','MMBIN   1  2  6'],'c');
  const oldAdd = paper('4.0.1 · 指令摘录',['GETLOCAL  1','GETLOCAL  2','ADD','SETLOCAL  0'],'c');
  const oldStack = bank(['栈底方向','栈顶方向'],['空','空'],[
    ['c24',0,'b'],[T('c24')+0.66,1,'c'],['c26',0,'b+c'],['c26',1,'空'],['c27',0,'空'],
  ]);
  teach(world, s, 'c', [
    ['lopcodes.h','ADD 在内存里长什么样？','字节码是编译得到的指令序列。这里把其中一条放大，最右边是最低位。',hex,'从指令到整数',[
      [1,'ADD 0 1 3','一条指令占 32 位'],[2,'十六进制','03010022'],[3,'字节码','一条条编码后的指令'],
    ],layout,'字节码'],
    ['lopcodes.h','从右边读出操作码','低七位决定操作。剩下的位告诉解释器去哪里取数、往哪里写。',source('lopcodes.h','#define SIZE_OP  7','#define SIZE_A   8','#define SIZE_B   8','#define SIZE_C   8'),'iABC 的位宽',[
      [4,'操作码','7 位',1],[5,'其余字段','共 25 位'],[6,'常用格式','iABC'],[7,'A 和标志 k','8 位和 1 位',2],[8,'B 和 C','各 8 位',[3,4]],
    ],layout],
    ['lopcodes.h','把 03010022 译回去','低七位的数值是 34，代表加法。A 是目标，B、C 是两个输入。',hex,'按位取出各字段',[
      [9,'原始整数','0x03010022'],[10,'低 7 位','0x22 = 34'],[11,'操作码 34','ADD'],[12,'目标 A','0 号'],[13,'k = 0，B = 1，C = 3','ADD 0 1 3'],
    ],layout],
    ['lopcodes.h','同样的 32 位，还能怎么分？','操作码始终在最低七位。把相邻字段合起来，就能装下更大的数。',math('字段合并','k + B + C   →  Bx','Bx + A      →  sJ'),'两种更宽的操作数',[
      [14,'iABx','Bx 占 17 位'],[15,'常量编号','可用更多位表示'],[16,'isJ','25 位表示跳转距离'],[17,'Lua 5.5.1','85 种操作码'],
    ],cells(['Bx','A','操作码'],['17 位','8 位','7 位'],[0,0,[0,1],2],[17,8,7])],
    ['lopcodes.h','谁读哪两格，谁写哪一格？','寄存器式虚拟机用格子的编号指定输入和输出。ADD 先写目标编号。',hex,'ADD 0 1 3',[
      [18,'寄存器 1 和 3','读取两个输入'],[19,'寄存器 0','接收相加的结果'],[20,'看编号就能找到值','寄存器式虚拟机'],
    ],cells(['A · 写','B · 读','C · 读'],['0','1','3'],[[1,2],0,[0,1,2]]),'寄存器式虚拟机'],
    ['Lua 4.0.1','把同一句加法交给旧版','先把 b 和 c 送上栈顶。旧版 ADD 从栈顶取值，不写寄存器编号。',oldAdd,'a = b + c',[
      [21,'换到 Lua 4.0.1','栈式指令'],[22,'同一个算式','a = b + c'],[23,'观察操作数','位置由栈顶决定'],[24,'两条 GETLOCAL','依次压入 b、c',[1,2]],
    ],oldStack],
    ['Lua 4.0.1','ADD 不带编号，从哪里取值？','栈式虚拟机默认从栈顶取操作数。加完后把结果压回栈顶。',oldAdd,'栈顶的变化',[
      [25,'执行 ADD 前','栈顶是 b 和 c',3],[26,'弹出两个，压回一个','只剩 b + c',3],[27,'SETLOCAL','把结果写入 a',4],[28,'操作数由栈顶决定','栈式虚拟机'],
    ],oldStack,'栈式虚拟机'],
    ['lopcodes.h','指令变少，每条带的信息更多','5.0 起可以把位置写在 ADD 里。5.4 起还有一条处理例外的后备指令。',add,'同一句 a = b + c',[
      [29,'5.0 起','ADD 0 1 2',1],[30,'一条指令','给出三个位置',1],[31,'5.4 起','后面接 MMBIN',2],
    ],cells(['a','b','c'],['0','1','2'])],
    ['lvm.c','什么时候才执行 MMBIN？','两个数能直接相加时，ADD 会跳过下一条。否则才轮到后备指令。',add,'紧挨着，未必都执行',[
      [32,'两个数字','ADD 算完，跳过后备',1],[33,'碰到非数字','接着执行 MMBIN',2],[34,'MMBIN','查找加法的其他规则',2],
    ],route(['ADD','后备','查规则'])],
  ]);
});
