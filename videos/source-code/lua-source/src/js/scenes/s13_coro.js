// T06–T07、F38、P36–P37、P53、Q10、Q22。两侧固定，中间的值跟随让出和恢复往返。
scene('coro', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, bank, route, box, text, alpha, fade, teach } = Read;
  const words = lua('coro',3,4,5);
  const exchange = (host) => {
    const link=svg('svg',{class:'abs',width:850,height:160},host);
    svg('path',{d:'M205 84 H641 M221 73 L205 84 221 95',stroke:'#7782BD',fill:'none','stroke-width':3},link);
    slab3d(host,{x:0,y:39,w:196,h:90,theme:'sheet',text:'消费者',size:35});
    slab3d(host,{x:654,y:39,w:180,h:90,theme:'sheet',text:'生产者',size:35});
    const values=['lua','is','small'].map((w,i)=>{
      const item=text(host,0,52,w,'figure-text',33);
      css(item,{lineHeight:'62px',width:'126px',color:PAGE,background:NAVY});
      return item;
    });
    return t=>values.forEach((el,i)=>{
      const a=[T('y1')+0.25,T('y2')+0.6,T('y4')][i];
      const k=fade(t,a,2.25);
      el.style.transform='translateX('+lerp(506,222,k).toFixed(1)+'px)';
      alpha(el,fade(t,a,0.41)*(1-fade(t,a+2.6,0.4)));
    });
  };
  const control=route(['调用方','resume','协程'],[2]);
  const yieldCode=source('ldo.c','L->status = LUA_YIELD;','luaD_throw(L, LUA_YIELD);');
  const co=lua('coro',20,21);
  const shared=(host)=>{
    const g=box(host,0,-291,839,439);
    const sv=svg('svg',{class:'abs',width:838,height:438},g);
    for(let i=0;i<2;i++){
      const x=i*436;
      text(g,x,0,i?'协程的 lua_State':'主线程的 lua_State','figure-label',32);
      for(let k=0;k<3;k++)obox(sv,x+4,78+k*53,169,46,10,'sheet');
      text(g,x+195,77,'Lua 栈','figure-label',30);
      text(g,x+195,141,'CallInfo 链','figure-label',30);
      const x0=x+91;svg('path',{d:'M'+x0+',238 v69 l-10,-12 m10,12 l10,-12',stroke:NAVY,'stroke-width':3,fill:'none'},sv);
    }
    const base=slab3d(g,{x:2,y:314,w:820,h:96,theme:'lav',text:'global_State   ·   共享状态',size:38});
    return t=>alpha(base.el,fade(t,T('y36'),0.9));
  };
  teach(world, s, 'y', [
    ['c14_coro.lua','一个交出单词，一个改成大写','yield 把当前单词交给消费者，生产者就在这里等。下次继续取下一个词。',words,'一次只交一个词',[
      [1,'生产者','lua、is、small',1],[2,'消费者','收到一个就转大写',2],[3,'最后拼接','LUA IS SMALL'],[4,'每次交出单词','停在 yield',2],[5,'下一次取词','从这里继续'],
    ],exchange],
    ['lcorolib.c','普通函数和协程，差在哪里？','协程是一段能在中途暂停、随后继续的执行过程。',words,'控制何时回到调用方',[
      [6,'暂停之后','还记得上一次的位置'],[7,'这种执行过程','协程'],[8,'普通调用','等函数返回'],[9,'函数返回','调用方继续'],
    ],control,'协程'],
    ['lcorolib.c','创建协程，还不等于运行','create 只包装函数，resume 才开始或恢复执行。yield 把控制交还给调用方。',sample('调用顺序 · 示意','local co = coroutine.create(f)','coroutine.resume(co)'),'一次恢复能走多远',[
      [10,'协程中途暂停','先交还控制'],[11,'恢复之后','从暂停点继续'],[12,'create','创建后尚未运行',1],[14,'resume','进入协程',2],[15,'直到 yield 或返回','控制回到调用方'],
    ],control],
    ['lcorolib.c','值可以在两边来回传','resume 的第一项说明是否成功。下一次传入的参数，会成为上次 yield 的返回值。',co,'两个方向',[
      [16,'resume 的第一项','成功时是 true',1],[17,'后面的项','yield 交出的值',1],[18,'再次 resume','把参数交给 yield',2],
    ],bank(['调用方','传递的值','协程'],['等待','—','运行'],[['y17',0,'接收'],['y17',1,'交出'],['y17',2,'暂停'],['y18',1,'传入'],['y18',2,'恢复']])],
    ['lcorolib.c','把协程包装成普通函数','wrap 返回一个可以反复调用的函数。每调用一次，就恢复一次协程。',sample('生产者 · 关键调用','coroutine.wrap(function()','  …','  coroutine.yield(w)','end)'),'这里出现的三种状态',[
      [19,'wrap','得到普通函数',1],[20,'调用这个函数','恢复一次'],[21,'刚创建或暂停','suspended'],[22,'执行中 / 已结束','running / dead'],
    ],route(['暂停','运行','结束'])],
    ['lcorolib.c','控制权如何交接？','同一解释器里的协程协作运行。它要主动让出，另一个协程才能接着走。',words,'同一时刻只有一方运行',[
      [23,'与操作系统线程不同','协程协作运行'],[24,'当前协程','持有控制权'],[25,'显式调用 yield','交还控制权',2],
    ],route(['生产者','yield','消费者'])],
    ['ltablib.c','为什么排序时不能让出？','把 yield 放进 table.sort 的比较函数。比较函数的外面还有未完成的 C 调用。',sample('c14_coro.lua · 比较函数','function(a, b)','  coroutine.yield()','  return a < b','end'),'两次试验',[
      [26,'能否让出','还要看调用边界'],[27,'在排序比较中 yield','遇到 C 调用边界',2],[28,'resume 的结果','false'],[29,'换成 pcall','允许让出'],
    ],route(['sort','比较函数','yield'])],
    ['lstate.h','暂停的那一刻，哪些东西不能丢？','栈保存局部变量。调用帧链记住每一层调用和它的执行进度。',source('lstate.h','const Instruction *savedpc;'),'恢复所需的现场',[
      [30,'要留住','执行现场'],[31,'局部变量和调用层级','栈与调用帧链'],[32,'每层执行到哪','savedpc',1],
    ],control],
    ['lstate.h','哪些状态属于协程自己？','lua_State 是单个线程的运行状态。每个协程都有自己的栈和调用帧链。',null,'各有一份',[
      [33,'Lua 类型里的线程','指协程'],[34,'每个协程','一份 lua_State'],[35,'CallInfo 链','保存自己的调用记录'],
    ],shared],
    ['lstate.h','两份执行现场，共用一个解释器','global_State 是所有线程共享的状态。全局表放在其中的注册表里。',null,'共同使用',[
      [36,'全局表、字符串表、回收器','不必每个协程建一份'],[37,'global_State','所有协程共用'],
    ],shared],
    ['ldo.c','resume 先留下一个返回位置','跳转点是 C 栈上用来恢复执行的位置。resume 先准备保护调用。',source('ldo.c','luaD_rawrunprotected(L, resume,','                     &nargs)'),'运行协程',[
      [38,'送入参数','放到协程的栈上'],[39,'进入保护模式','设置跳转点',[1,2]],[40,'走到 yield','准备让出'],[41,'yield 本身','是一个 C 函数'],
    ],control],
    ['ldo.c','暂停与报错共用一条返回路径','LUA_YIELD 表示主动暂停。和抛错一样，它经 luaD_throw 跳出当前 C 调用。',yieldCode,'从 yield 回到 resume',[
      [42,'留住交出的值个数','状态改成 LUA_YIELD',1],[43,'luaD_throw','发起跳转',2],[44,'longjmp','回到保护点'],
    ],route(['yield','跳转点','resume'])],
    ['ldo.c','C 栈退出，Lua 栈留下','协程的值和调用记录在 lua_State 里。跳回 resume 并不会抹掉这份现场。',yieldCode,'暂停之后',[
      [45,'更深的 C 调用','已经退出'],[46,'Lua 栈和 CallInfo 链','仍然保留'],[47,'下次运行','从保留的现场接续'],
    ],cells(['C 调用','Lua 栈','调用帧链'],['退出','保留','保留'],[0,[1,2],[1,2]])],
    ['ldo.c','谁替上次的 yield 收尾？','下一次 resume 传来的值，交给暂停处的 yield。再沿原先的帧继续执行。',co,'第二次唤醒',[
      [48,'恢复前','协程暂停中'],[49,'先完成','上次的 yield'],[50,'恢复时传入的参数','成为 yield 的结果',2],[51,'沿调用帧链','继续执行'],
    ],control],
    ['ltablib.c','排序进行到一半，谁能接着排？','table.sort 的中间进度在 C 调用里。退出那一层，原来的排序就接不回来。',math('调用关系','table.sort','  →  比较函数','     →  yield'),'不能丢下的工作',[
      [52,'中间的一层','C 函数 table.sort'],[53,'比较结束以后','排序还没完成'],[54,'如果直接跳回','会丢掉排序的进度'],
    ],route(['sort','比较','返回排序'])],
    ['ldo.c','让出之前先检查调用边界','lua_State 会统计不可让出的 C 调用层数。只要还有一层，就拒绝让出。',math('不可让出的 C 调用层数','0   通过这项检查','>0  拒绝让出'),'回到排序的例子',[
      [55,'检查计数','还有几层不可让出'],[56,'sort 调用比较函数','至少有一层'],[57,'计数不为 0','yield 报错'],
    ],control],
    ['lbaselib.c','pcall 留下了一个接手的函数','续接函数负责在协程恢复时接着完成工作。pcall 登记的是 finishpcall。',source('lbaselib.c','status = lua_pcallk(L,','  lua_gettop(L) - 2, LUA_MULTRET,','  0, 0, finishpcall);'),'有续接函数的路径',[
      [58,'同样经过 C 函数','pcall 可以接续'],[59,'从 5.2 起','能登记续接函数'],[60,'恢复执行','Lua 调用续接函数'],[61,'pcall 登记','finishpcall',3],[62,'受保护函数内部','可以 yield'],
    ],route(['pcall','暂停','接续'])],
    ['lcorolib.c','两个 true 分别来自哪里？','外面一层是 resume，里面一层是 pcall。它们各自报告一次调用成功。',co,'第二次 resume 的输出',[
      [63,'内层 pcall','true 和 resumed',2],[64,'外层 resume','再加一个 true'],[65,'完整结果','true   true   resumed'],[66,'表、闭包和协程','都是新对象'],[67,'函数没有手动释放','内存由谁收回？'],
    ],cells(['resume','pcall','交回的值'],['true','true','resumed'],[[1,2],0,[0,1,2]])],
  ]);
});
