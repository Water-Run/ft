// T01–T08、P09–P14、P18–P23、P26–P27、P32、P35–P37。把同一份源文件按语义分段，回显从打印点开始累积。
scene('recap', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { box, text, color, alpha, fade, result, teach } = Read;
  const rows = [
    ['w1',[2,3,4]],['w7',[2,3,4,5]],['w13',[2,4,12,18]],['w17',[10,11]],
    ['w23',[10,2,3]],['w27',[4,5,6,7]],['w32',[11,12,13,14]],['w34',[13,16]],
    ['w38',[4,5,6]],['w42',[16]],['w45',[18,19,20,21]],['w49',[22,23]],
    ['w52',[24,20,25]],['w56',[26,27]],['w60',[28]],
  ];
  const sheet = box(world,120,406,850,316);
  text(sheet,0,0,'02_counter.lua  ·  源文件行号','figure-label',29);
  // 只换代码，不动读者正在看的区域。长行在语法边界折行，保持字符串完整。
  const excerpt = box(sheet,0,51,850,0,'code lua');
  css(excerpt,{height:'auto',lineHeight:'47px',fontSize:'30px',padding:'14px 0'});
  const groups=rows.map(([cue,ids],i)=>{
    const group=h('div','fragment',excerpt);
    ids.forEach(n=>{
      const src=DATA.counter.src[n-1].trim();
      const line=h('div','row',group);
      css(line,{display:'flex',gap:'20px',alignItems:'baseline',padding:'0 18px'});
      const number=h('span','ln',line,String(n));
      css(number,{minWidth:'46px',padding:'0',margin:'0'});
      const body=h('span','tx',line,codeText(src,'lua'));
      css(body,{whiteSpace:'pre-wrap',width:'732px',flex:'none'});
    });
    return {group,a:T(cue),b:i+1<rows.length?T(rows[i+1][0]):s.end+1};
  });
  const out=box(world,120,738,850,182,'term');
  const prints=['w44','w51','w55','w59'].map((name,i)=>{
    const line=result(out,i);
    css(line,{lineHeight:'47px',fontSize:'32px',padding:'0 18px',borderLeft:'5px solid #A8ADDD'});
    sfx('blip',T(name)+0.55,{g:0.3,p:-0.3});
    return {line,a:T(name)};
  });
  F(t=>{
    if(t<s.start || t>s.end+1)return;
    alpha(sheet,fade(t,T('w1')-0.5,0.7));
    for(const {group,a,b} of groups){
      group.style.display=t<a-0.05||t>=b-0.05?'none':'';
      alpha(group,fade(t,a-0.05,0.56)*(1-fade(t,b-0.62,0.56)));
    }
    for(const {line,a} of prints){
      alpha(line,fade(t,a-0.22,0.75));
      line.style.backgroundColor=color([214,221,255],[246,247,252],fade(t,a+2.6,1.5));
    }
  });
  teach(world, s, 'w', [
    ['02_counter.lua','再走一遍，这次知道该看哪里了','左边只保留当前用到的几行。看一个计数器怎样把 40 变成四行输出。',null,'整段程序',[
      [1,'开场的例子','28 行 Lua 程序'],[2,'先追计数器','再看协程和错误'],[3,'敲下命令','lua 02_counter.lua'],
    ]],
    ['lua.c','宿主先准备运行环境','命令行程序建立解释器，再调用 pmain。此时计数器的代码还没有运行。',null,'准备工作',[
      [4,'lua.c','建立状态，保护调用 pmain'],[5,'pmain','开标准库，切换到分代回收'],[6,'下一步','加载脚本'],
    ]],
    ['llex.c','从字节流里读出第一个词','local 是保留字。扫描器通过字符串对象上的 extra 编号辨认它。',null,'读入',[
      [7,'第一个字节不是 0x1B','按文本处理'],[8,'lzio → llex','字节切成记号'],[9,'local、function、return','都是保留字'],[10,'extra 字节','保存启动时写入的编号'],
    ]],
    ['lstring.c','相同的短字符串只留一份','value 是字符串键。再读到它时，复用同一个对象。',null,'驻留',[
      [11,'value、label、counter','三个短字符串'],[12,'在字符串表里','每种内容各一份'],
    ]],
    ['lparser.c','不同的函数，分别编译','函数原型保留指令和上值的来源。内层计数函数稍后要找到外层的 state。',null,'编译',[
      [13,'lparser 与 lcode','边读边生成指令'],[14,'工厂、元方法、协程体、错误体','四个内部函数'],[15,'主函数的子原型','各自存放指令'],[16,'工厂内的计数函数','还记下了上值 state'],
    ]],
    ['lapi.c','加载结束，程序还没有执行','整个脚本就是主函数。lua_load 把全局表放进主函数的 _ENV 上值。',null,'交回主函数',[
      [17,'整份文件','一个主函数'],[18,'加载返回','可调用的闭包'],[19,'_ENV','指向全局表'],[20,'执行进度','脚本尚未开始'],
    ]],
    ['lvm.c','从主函数走进 make_counter','执行到第 10 行，实参 40 就成为 start。在新帧里，它位于 0 号寄存器。',null,'进入第一个函数',[
      [21,'lua.c','传参并调用'],[22,'luaV_execute','逐条取指令'],[23,'make_counter(40)','调用工厂函数'],[24,'CALL','新帧的 0 号装入 40'],
    ]],
    ['ltable.c','数字 40 放在哪里？','这一张表只有一个字符串键 value，所以 40 存在哈希部分。',null,'创建计数表',[
      [25,'NEWTABLE 和 SETFIELD','建表，写入 value = 40'],[26,'value 是字符串键','进入哈希区'],[27,'CLOSURE','创建计数函数'],[28,'开放上值','仍指向栈上的 state'],
    ]],
    ['lfunc.c','离开工厂，留住的是同一张表','关闭上值把引用搬进 UpVal。表没有被复制，内外两处仍能访问它。',null,'工厂返回',[
      [29,'离开 make_counter','关闭上值'],[30,'UpVal 保存','指向表的引用'],[31,'主函数得到','next_value 和 state'],
    ]],
    ['ltm.c','表里没有 label，为什么能读到？','元表里的 __index 函数专门回答这个键。缺失时再调用它。',null,'查第一个字段',[
      [32,'setmetatable','给 state 配元表'],[33,'元表的 __index','是一个函数'],[34,'print 先要','state.label'],[35,'state 没有这个字段','直接读取失败'],
    ]],
    ['lvm.c','先拿到标签，再调用计数器','缺键查找得到字符串 counter。随后读取的才是表中真实存在的 value。',null,'准备传给 print 的值',[
      [36,'luaV_finishget','找到 __index 函数'],[37,'调用 __index','得到 counter'],[38,'next_value(2)','传入增量 2'],[39,'GETTABUP','读到原值 40'],
    ]],
    ['lvm.c','同一张表，连续更新两次','ADD 算出新值，SETTABUP 写回表。第二次调用读到的已经是 42。',null,'还差两个数',[
      [40,'40 + 2','整数快路得到 42'],[41,'写回后再读取','RETURN1 交出 42'],[42,'42 + 3','下一次得到 45'],[43,'print 是 C 函数','通过虚拟栈取三个值'],[44,'第一行','counter   42   45'],
    ]],
    ['lcorolib.c','暂停时，计数器仍是 45','协程有自己的栈。它先执行 yield，把当前值交出去，后面的加一还没运行。',null,'第一次 resume',[
      [45,'coroutine.create','创建独立的执行栈'],[46,'与主线程共享','全局表、回收器'],[47,'resume','留下跳转点'],[48,'yield(state.value)','交出 45'],
    ]],
    ['ldo.c','C 的控制流跳回，Lua 的现场留下','yield 没有结束协程。suspended 表示可以从这里继续。',null,'第一次返回',[
      [49,'longjmp','回到 resume'],[50,'保留协程的栈','下一次还能接着走'],[51,'第二行','true，45，suspended'],
    ]],
    ['lstate.c','第二次唤醒，这次会走到 return','从 yield 后面继续。next_value(1) 把同一个 state.value 从 45 写成 46。',null,'第二次 resume',[
      [52,'从原位置继续','执行下一行'],[53,'45 + 1','写回 46'],[54,'协程体已返回','状态是 dead'],[55,'第三行','true，46，dead'],
    ]],
    ['ldo.c','被保护的这次调用失败了','error 交出错误字符串，pcall 接住它。false 表示被调用的函数失败。',null,'最后一次调用',[
      [56,'pcall','设下跳转点'],[57,'error','抛出 counter-error'],[58,'longjmp','回到 pcall 所在的帧'],[59,'第四行','false，counter-error'],
    ]],
    ['lstate.c','四行输出都在这里了','最后一行断言核对了计数结果和调用状态。脚本结束后，由宿主关闭整个解释器状态。',null,'运行结束',[
      [60,'创建过的对象','表、闭包、字符串、协程'],[61,'回收器','沿链管理对象'],[62,'lua_close','释放解释器状态'],[63,'28 行脚本','得到最初的四行输出'],
    ]],
  ]);
});
