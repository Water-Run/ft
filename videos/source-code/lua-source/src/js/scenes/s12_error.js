// F36–F37、P35、Q09。按本片的 C 构建展示保护点和回跳，和 C++ 分支分开。
scene('error', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, route, box, text, alpha, fade, teach } = Read;
  const marker=sample('c13_error.lua · 抛出与捕获','local marker = {code = 7}','local ok, e = pcall(function()','  error(marker)','end)');
  const jump=(parent)=>{
    const group=box(parent,0,-315,850,452);
    const names=['主程序','pcall','目标函数','更深的调用','error'];
    const bars=names.map((name,i)=>{
      const slot=slab3d(group,{x:8,y:14+i*83,w:416,h:66,d:10,theme:i===1?'lav':'sheet',text:name,size:32});
      return slot;
    });
    const sv=svg('svg',{class:'abs',width:850,height:450,style:'left:0;top:0'},group);
    const line=svg('path',{d:'M436 377 H520 C673 377 673 130 520 130 H435 L456 115 M435 130 L456 145',stroke:'#E52825','stroke-width':5,fill:'none'},sv);
    const d=line.getTotalLength();
    line.style.strokeDasharray=String(d);
    const label=text(group,645,222,'longjmp','mono navy',38);
    return time=>{
      const reveal=fade(time,T('f15'),1.8);
      line.style.strokeDashoffset=(d*(1-reveal)).toFixed(1);
      alpha(label,fade(time,T('f17')+1.2,0.85));
      bars.forEach((b,i)=>alpha(b.el,fade(time,T('f14')+i*0.46,0.65)));
    };
  };
  const guard=source('ldo.c','lj.previous = L->errorJmp;','L->errorJmp = &lj;','LUAI_TRY(L, &lj, f, ud);','L->errorJmp = lj.previous;');
  teach(world, s, 'f', [
    ['c13_error.lua','抛出一张表，接到的是什么？','把表 marker 交给 error。pcall 接到错误对象后，仍能读取同一个 code 字段。',marker,'实际返回值',[
      [1,'error','主动抛出错误',3],[2,'错误对象','不只限于字符串'],[3,'本例交出','表 marker',1],[4,'e 和 marker 是同一张表','e.code 仍是 7',2],
    ],route(['marker','error','pcall'],[0])],
    ['lbaselib.c','保护调用把错误变成返回值','pcall 先返回是否成功。失败时，第二个返回值就是被抛出的对象。',marker,'保护调用',[
      [5,'开始 pcall','建立保护',2],[6,'目标函数出错','回到 pcall',3],[7,'返回两项','false 和错误对象',2],[8,'其他语言常用','try 和 catch'],[9,'Lua 的写法','调用一个函数'],
    ],cells(['ok','e'],['false','marker'])],
    ['c13_error.lua','出错之前打开的资源怎么办？','待关闭变量用 <close> 标出。离开作用域时，会调用它的 __close 元方法。',sample('c13_error.lua · 关键语句','local res <close> = setmetatable(','  {}, {__close = function(_, err)','    print("closing", err)','  end})','error("fail", 0)'),'先关闭，再返回',[
      [10,'局部变量 res','有 <close> 标记',1],[11,'从 Lua 5.4 起','待关闭变量'],[12,'抛出 "fail"','准备退出作用域',5],[13,'先调用 __close','打印 closing 和 fail',3],
    ],route(['error','__close','pcall']),'待关闭变量'],
    ['ldo.c','错误怎样越过中间几层调用？','出错后，控制要回到保护调用处。中间的 C 函数不再沿原路径继续。',null,'从出错点往回看',[
      [14,'调用很深','错误发生在最里面'],[15,'返回保护层','跨过中间的调用'],[16,'本片的 C 构建','没有语言级异常'],
    ],jump],
    ['ldo.c','先记住位置，再从深处跳回来','setjmp 保存跳转点，longjmp 恢复到那里。红线标出控制流返回的路径。',null,'一对配合的 C 函数',[
      [17,'ldo.c 中的方案','用 C 标准库跳转'],[18,'setjmp','保存位置'],[19,'longjmp','一步跳回'],
    ],jump],
    ['ldo.c','保护点怎样连成一条链？','L->errorJmp 指向当前保护点。新点先记住前一个位置，再接到链头。',guard,'luaD_rawrunprotected',[
      [20,'pcall 进入 ldo.c','准备保护调用'],[21,'在 C 栈上','建立跳转点'],[22,'保存旧点，挂上新点','当前点指向前一个',[1,2]],[23,'保护就绪','调用目标函数',3],
    ],route(['当前状态','新保护点','旧保护点'])],
    ['ldo.c','出错后，回到最近的保护点','error 触发抛出。回跳之后，保护调用会把状态交回给外层。',guard,'从 error 回到 pcall',[
      [24,'error','进入错误处理'],[25,'取最近的跳转点','执行 longjmp',2],[26,'回到 setjmp','带回错误状态',3],
    ],route(['error','跳转点','pcall'])],
    ['ldo.c','跳回来以后，还要收拾 Lua 栈','old_ci 是进入保护调用前保存的帧。先把当前帧恢复到那里，再处理离开的变量。',source('ldo.c','CallInfo *old_ci = L->ci;','L->ci = old_ci;'),'恢复顺序',[
      [27,'C 已经跳回','Lua 状态也要恢复'],[28,'L->ci','回到原来的帧',2],[29,'开放上值','关闭并保留值'],[30,'待关闭变量','调用 __close'],
    ],route(['恢复帧','关上值','关变量'])],
    ['ldo.c','把错误交回给调用方','出错时恢复调用现场，把错误对象放回栈上。正常退出也要关闭待关闭变量。',lua('error',2,4),'离开保护区',[
      [31,'原来的栈顶位置','存放错误对象'],[32,'pcall 返回','false 和错误对象',2],[33,'用 C++ 编译时','可走 try 和 throw'],[34,'正常退出作用域','同样调用 __close'],
    ],cells(['第一个结果','第二个结果'],['false','错误对象'])],
    ['ldo.c','还有什么也需要中途跳回？','longjmp 让控制越过中间调用。协程主动让出时，也需要回到恢复它的地方。',math('两种回跳','error  →  pcall','yield  →  resume'),'共用的控制流',[
      [35,'抛出错误','跨过中间的 C 调用'],[36,'协程让出','也要中断当前执行'],
    ],route(['深层调用','跳转点','调用者'])],
  ]);
});
