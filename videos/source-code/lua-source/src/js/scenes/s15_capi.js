// F17、F40–F42、Q27、06_c_api.c。虚拟栈按被调方视角画，-1 始终从当前栈顶数。
scene('capi', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, cells, route, box, text, alpha, teach } = Read;
  const add = source('06_c_api.c','lua_Integer a = luaL_checkinteger(L, 1);','lua_Integer b = luaL_checkinteger(L, 2);','lua_pushinteger(L, a + b);','return 1;');
  const crossing=route(['C 宿主','虚拟栈','Lua']);
  const stack=(host)=>{
    const labels = ['1','2','3'], vals = [19,23,42];
    const boxes = labels.map((n,i)=>{
      const g = box(host,0,-26 + (2-i)*69,827,62);
      const number = text(g,12,3,n,'figure-label',31);
      slab3d(g,{x:110,y:0,w:560,h:55,d:9,theme:i===2?'lav':'sheet',text:String(vals[i]),size:33});
      const idx=text(g,732,2,'','figure-label',31);
      return {g,idx,number};
    });
    return t => {
      const pushing = t >= T('a14')+1.3 && t<T('a16');
      boxes.forEach(({g,idx,number},i)=>{
        const returning=t>=T('a16') && t<T('a17');
        const visible=returning?i===2:i!==2||pushing;
        alpha(g,visible?1:0);
        number.textContent=returning?'1':labels[i];
        idx.textContent=t>=T('a20')?String(i-2):'';
        if(i===2)g.style.transform='translateY('+ (returning ? 138 : 0)+'px)';
      });
    };
  };
  teach(world, s, 'a', [
    ['lua.c','C 和 Lua 怎样互相调用？','宿主把 Lua 库链接进来，既能执行脚本，也能把自己的 C 函数提供给脚本。',sample('Lua 调用宿主提供的函数','return c_add(19, 23)'),'两个方向',[
      [1,'语言实现','一个 C 库'],[2,'从 C 到 Lua','调用脚本里的函数'],[3,'从 Lua 到 C','调用 c_add',1],[4,'无论哪个方向','都要传入和取回值'],
    ],route(['宿主','Lua 库','c_add'])],
    ['lapi.c','双方都能看懂的交接处','虚拟栈是供宿主存取值的一段栈。把值压进去，再用下标读出来。',source('06_c_api.c','lua_pushinteger(L, a + b);','lua_tointeger(L, -1)'),'通过接口传值',[
      [5,'C 侧变量','类型固定'],[6,'内部的 TValue','不直接交给宿主'],[7,'C API 暴露','虚拟栈'],[8,'push / tointeger','压入和取出',[1,2]],
    ],crossing,'虚拟栈'],
    ['06_c_api.c','让 Lua 找到 C 函数 c_add','先把 C 函数压栈，再用全局名字 c_add 注册它。加载脚本后，栈上得到主函数。',source('06_c_api.c','lua_pushcfunction(L, c_add);','lua_setglobal(L, "c_add");','luaL_loadstring(L,','    "return c_add(19, 23)")'),'宿主侧',[
      [9,'最小宿主','建立 Lua 状态'],[10,'注册全局名字','c_add',[1,2]],[11,'加载一行脚本','栈上多了主函数',[3,4]],
    ],crossing],
    ['06_c_api.c','return 1，为什么拿到的是 42？','c_add 先把和压栈。return 后的 1 告诉 Lua 应从栈顶取几个返回值。',add,'进入 c_add',[
      [12,'调用脚本','进入 c_add'],[13,'参数 1 和 2','读到 19 和 23',[1,2]],[14,'把和压入栈','42',3],[15,'return 1','交回一个值',4],[16,'回到宿主','只剩 42'],
    ],stack],
    ['lapi.c','下标 1 和 −1 分别从哪里数？','C 函数只看到自己的栈段。正数从第一个参数开始，负数从当前栈顶倒数。',source('lapi.c','L->top.p - (L->ci->func.p + 1)'),'只有两个参数时',[
      [17,'可见范围','当前函数的栈段'],[18,'正下标 1','第一个参数 19'],[19,'与虚拟机寄存器不同','这里从 1 开始'],[20,'负下标 −1','栈顶的 23'],
    ],stack],
    ['lbaselib.c','标准库怎样读 Lua 的值？','库函数同样通过 C API 读参数、写结果。它不需要认识内部值格的布局。',add,'与 c_add 走同一条路',[
      [21,'Lua 调 C','参数已经在栈上'],[22,'标准库','也按这套规则实现'],[23,'print、pcall、resume','都是 C 函数'],[24,'读取和写回','使用公开 API',[1,3]],
    ],crossing],
    ['loadlib.c','第二次 require 去哪里找模块？','宿主决定加载哪些库。require 先查已经加载过的模块，命中时直接取出。',source('loadlib.c','lua_getfield(L, 2, name);','if (lua_toboolean(L, -1))','  return 1;'),'模块缓存',[
      [25,'选择要开放的库','由宿主决定'],[26,'require','按名字加载模块'],[27,'缓存位置','package.loaded',1],[28,'再次命中','直接返回',[2,3]],
    ],route(['模块名','缓存表','模块'],[1])],
    ['lua.c','回到命令行程序的 main','main 建立状态，用保护调用进入 pmain。脚本运行完，宿主再负责关闭状态。',source('lua.c','lua_State *L = luaL_newstate();','status = lua_pcall(L, 2, 1, 0);','lua_close(L);'),'一次运行',[
      [29,'main','也是 API 的使用者'],[30,'建立状态','保护调用 pmain',[1,2]],[31,'打开标准库','切换到分代回收'],[32,'加载主函数','执行脚本'],[33,'lua_close','释放对象',3],
    ],route(['main','pmain','关闭'])],
  ]);
});
