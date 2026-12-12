// F43–F47、P38–P41、Q11、Q25–Q26。以根能否走到对象为准，颜色表示一次标记的进度。
scene('gc', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, bank, route, box, text, alpha, fade, teach } = Read;
  const pair = lua('gc',6,7,8,9);
  const collect = sample('c15_gc.lua · 调用顺序','make_cycle()','collectgarbage("collect")');
  const cycle=(host)=>{
    const graph=svg('svg',{width:850,height:164},host);
    const left=text(host,0,50,'函数局部变量','figure-label',28);
    const link=svg('path',{d:'M190 69 H287 m-12 -9 l12 9 -12 9',stroke:NAVY,fill:'none','stroke-width':3},graph);
    const nodes=svg('g',{},graph);
    svg('path',{d:'M444 53 H662 m-14 -10 l14 10 -14 10 M662 101 H444 m13 -10 l-13 10 13 10',stroke:NAVY,fill:'none','stroke-width':4},nodes);
    const labels=['表 A','表 B'].map((name,i)=>{
      const x=366+378*i;
      svg('ellipse',{cx:x,cy:76,rx:72,ry:69,fill:'#DAE0FF',stroke:NAVY,'stroke-width':2.5},nodes);
      return text(host,x-49,55,name,'figure-text',34);
    });
    return (t,times)=>{
      const again=t>=T('g5');
      const returns=again?T('g16'):T('g2'), dead=again?T('g17')+1.3:T('g3')+1.2;
      const a=1-fade(t,returns,0.8), b=1-0.82*fade(t,dead,1.3);
      alpha(left,a);alpha(link,a);alpha(nodes,b);labels.forEach(e=>alpha(e,b));
    };
  };
  const marks=host=>{
    const g=box(host,0,-306,846,460);
    text(g,0,0,'沿引用从根出发','figure-label',36);
    const sv=svg('svg',{width:850,height:406,class:'abs',style:'left:0;top:52px'},g);
    const edges=svg('path',{d:'M192 126 H334 m-14 -10 l14 10 -14 10 M512 126 H656 m-14 -10 l14 10 -14 10',stroke:NAVY,fill:'none','stroke-width':4},sv);
    const nodes=[['根',102],['A',423],['B',746]].map(([n,x])=>{
      const disk=svg('circle',{cx:x,cy:126,r:85,stroke:'#222750','stroke-width':3,fill:PAGE},sv);
      const name=text(g,x-60,151,n,'figure-text',42);name.style.width='120px';
      const label=text(g,x-96,312,'','figure-label',32);css(label,{width:'192px',textAlign:'center'});
      return {disk,name,label};
    });
    return t=>{
      let status=[0,0,0];
      const a=T('g25'), b=T('g26'), c=T('g27');
      if(t<a)status=[2,1,0];
      else if(t>=c+2.65)status=[2,2,2];
      else if(t>=c+1.6)status=[2,2,1];
      else if(t>=c+0.4)status=[2,1,1];
      else if(t>=b)status=[2,1,0];
      else if(t>=a+0.7)status=[1,0,0];
      nodes.forEach(({disk,name,label},i)=>{
        const state=status[i];
        disk.setAttribute('fill',[PAGE,'#B4BBC9','#182037'][state]);
        name.style.color=state===2?PAGE:NAVY;
        label.textContent=['白 · 未访问','灰 · 待检查','黑 · 已检查'][state];
      });
    };
  };
  const write=sample('程序在两步回收之间写入','A.x = B');
  const edge=(host)=>{
    const a=slab3d(host,{x:0,y:20,w:255,h:111,theme:'ink',text:'表 A',size:40});
    const b=slab3d(host,{x:578,y:20,w:255,h:111,theme:'white',text:'对象 B',size:38});
    const sv=svg('svg',{width:850,height:156,class:'abs',style:'left:0;top:0'},host);
    const arrow=svg('path',{d:'M287 75 H552 m-18 -12 l18 12 -18 12',fill:'none',stroke:NAVY,'stroke-width':4},sv);
    return time=>{
      alpha(arrow,fade(time,T('g42')+0.3,0.8));
      a.setTheme(time<T('g47')?'ink':'lav');
      b.setTheme(time<T('g48')?'white':'lav');
    };
  };
  const generations = cells(['新生','活过一轮','老对象'],['新','存活','老']);
  const white = cells(['旧白色','当前白色'],['清扫目标','新对象'],[0,1,1,[0,1]]);
  teach(world, s, 'g', [
    ['c15_gc.lua','互相引用，为什么还会消失？','a.other 和 b.other 指向对方。函数结束后，程序没有保留通往它们的强引用。',pair,'本次实验 · 相对基线',[
      [1,'A 装十万个整数','两张表相互引用',[2,3]],[2,'函数返回','增加约 1,152 KB'],[3,'完整回收一次','增加的内存归零'],[4,'两张表彼此可达','仍被一起回收'],
    ],cycle],
    ['lgc.c','回收器究竟在找什么？','对象死去，指回收器可以确认程序不会再访问它。回收器负责释放这类对象。',collect,'自动管理内存',[
      [5,'创建对象','程序申请内存'],[6,'管理内存','由 Lua 负责'],[7,'回收器','收走死去的对象'],[8,'先判断','是否还可能被访问'],[9,'确认不再能访问','才可以收走'],
    ],route(['创建','使用','回收'])],
    ['lstate.h','从哪里开始找活着的对象？','根是追踪引用的起点。主线程的栈和注册表把我们带到程序正在用的对象。',math('两条常见路径','主线程  →  栈上的值','注册表  →  全局表'),'先看两个根',[
      [10,'从根出发','沿引用继续找'],[11,'主线程','最初创建的 lua_State'],[12,'主线程的栈','放着正在用的值'],[13,'内部的注册表','其中存放全局表'],
    ],route(['根','引用','对象'],[2]),'根'],
    ['lgc.c','能从根走到这两张表吗？','判断依据是从根出发的可达性。两张表之间的环，不能凭自己接回到根上。',pair,'再看函数返回时',[
      [14,'有从根出发的路径','仍然活着'],[15,'沿引用不可达','可能被回收'],[16,'函数返回','通往这对表的路断了'],[17,'只剩互相引用','不能保住这两个对象'],
    ],cycle],
    ['c15_gc.lua','观察对象，又不把它留住','弱表可以持有弱引用。__mode 中的 v 让值不因这张表而存活。',sample('c15_gc.lua · 弱值表','local watch = setmetatable({},','  {__mode = "v"})','watch.cycle = a'),'watch.cycle 的变化',[
      [18,'记录观察对象','把 a 放进 watch',3],[19,'弱值引用','不妨碍回收',2],[20,'回收之后','观察项也消失'],
    ],bank(['回收前','回收后'],['表 A','待检查'],[['g20',1,'nil']]),'弱表'],
    ['lgc.c','三种颜色分别记什么？','灰色表示已经找到对象，但还没查完它的引用。检查完成后才涂成黑色。',null,'标记的三种状态',[
      [21,'颜色记录','这次检查的进度'],[22,'白色','还未访问'],[23,'灰色','已经找到，待检查'],[24,'黑色','直接引用已经检查'],
    ],marks],
    ['lgc.c','沿着一条引用传播标记','每次从灰色对象出发，先把它指向的白对象涂灰，再把自己涂黑。',null,'一轮标记与清扫',[
      [25,'从根开始','先把根涂灰'],[26,'取出灰色对象','检查它的引用'],[27,'邻居变灰','自己变黑'],[28,'没有灰色对象以后','剩余白对象不可达'],[29,'沿对象链表清扫','释放需要回收的对象'],
    ],marks],
    ['lgc.c','还有一次收尾工作要做','设置了 __gc 的对象要先执行终结器。它需要临时保留，通常等下一轮才释放。',math('有终结器的对象','__gc  →  最后一次使用'),'暂时保留',[
      [30,'发现 __gc','不能马上释放'],[31,'准备调用','对象还要可用'],[32,'临时“复活”','让终结器能访问'],[33,'通常到下一轮','才释放内存'],
    ],route(['待终结','执行 __gc','下轮回收'])],
    ['lgc.c','一次要检查多少对象？','增量回收把工作拆成小步，让程序和回收器交替运行。建好状态时先用这个模式。',math('分步执行','程序分配内存','回收器前进一步'),'增量模式',[
      [34,'完整遍历','可能经过大量对象'],[35,'一次做完','程序需要等待'],[36,'lua_newstate','创建解释器状态'],[37,'初始模式','增量'],
    ],route(['程序','回收一步','程序']),'增量'],
    ['lgc.c','程序又写入了一条引用','黑色的 A 已经检查过。现在让它指向仍为白色的 B，原来的检查就不够了。',write,'标记过程中',[
      [38,'程序和回收','交替进行'],[39,'分配一定内存','回收前进一步'],[40,'在两步之间','程序可能修改引用'],[41,'表 A 已经标黑','原先检查完毕'],[42,'写入 A.x = B','B 还是白色',1],
    ],edge],
    ['lgc.c','为什么需要写屏障？','写屏障是在写入引用时补做的检查。它防止仍被引用的白对象漏掉标记。',write,'假设没有补救',[
      [43,'B 只由 A 指向','A 又不再被检查'],[44,'B 如果仍然是白色','可能被误收'],[45,'写入时检查','写屏障'],[46,'发现黑指向白','需要补救'],
    ],edge,'写屏障'],
    ['lgc.c','重新检查 A，还是直接标记 B？','两种补救针对不同对象。表可以重新排队，闭包等对象则让被指向的一方变灰。',math('两种写屏障','luaC_barrierback_','luaC_barrier_'),'把漏掉的引用补回来',[
      [47,'写入表','把表重新涂灰'],[48,'写入闭包等对象','把目标涂灰'],[49,'标记最后','进入原子阶段'],
    ],cells(['表的做法','闭包等的做法'],['重查来源','标记目标'],[0,1,[0,1]])],
    ['lgc.c','哪些工作必须一起收尾？','原子阶段不能拆开。重新检查引用之后，才知道要清理哪些弱表项、保留哪些终结对象。',math('标记收尾','grayagain','弱引用与终结对象'),'原子阶段',[
      [50,'重新变灰的对象','再检查一次'],[51,'弱表与 __gc','清理弱项，挑出待终结对象'],[52,'这些工作','集中完成'],
    ],route(['重查','清理','换白'])],
    ['lgc.h','清扫时，新对象也是白的','用两种白色区分不同轮次。切换当前白色后，新对象就能和上一轮的垃圾分开。',math('标记位','WHITE0BIT','WHITE1BIT'),'白色也有轮次',[
      [53,'清扫按步进行','程序还在创建对象'],[54,'新对象是白色','却不能当垃圾'],[55,'保留两种白色','区分轮次'],[56,'原子阶段结束','切换当前白色'],[57,'新对象用新的白色','清扫旧的白色'],
    ],white],
    ['lgc.c','每轮都要检查老对象吗？','分代回收按对象年龄安排检查。它利用了一个经验假设，很多对象的寿命很短。',math('两种回收范围','新对象','全部对象'),'缩小平时的检查范围',[
      [58,'增量模式的完整一轮','遍历活着的对象'],[59,'长寿命对象','被反复检查'],[60,'多数对象很快死去','这是一个假设'],[61,'平时重点检查','新近创建的对象'],[62,'按年龄安排回收','分代'],
    ],generations,'分代'],
    ['lgc.h','什么时候需要一次大回收？','对象的年龄有更细的区分。这里先把它们概括成新生、存活和老对象。',math('分代模式的版本变化','5.2  实验特性','5.3  移除','5.4  重新引入'),'从版本到年龄',[
      [63,'5.2 到 5.3','实验后移除'],[64,'5.4','重新引入'],[65,'每个对象','带有年龄'],[66,'按年龄粗分','新生、存活、老对象'],
    ],generations],
    ['lua.c','命令行程序选的是哪一种？','新建状态用增量模式。官方命令行程序接着调用 lua_gc，把它切换为分代模式。',source('lua.c','lua_gc(L, LUA_GCGEN);'),'两种规模的回收',[
      [67,'小回收','主要遍历新对象'],[68,'老对象占用增长','达到一定程度'],[69,'大回收','遍历全部对象'],[70,'命令行程序启动','切到分代模式',1],[71,'Lua 5.5','大回收也能分步完成'],
    ],generations],
  ]);
});
