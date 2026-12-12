// F02–F05、F10–F13、T01–T08。地图只点亮与当前操作有关的文件。一次看一个分组。
scene('map', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { lua, math, route, box, text, color, alpha, fade, teach } = Read;
  const library = (parent) => {
    const groups = [['程序', DATA.files.programs],['核心',DATA.files.core],['库文件',DATA.files.lib]];
    const div = box(parent,0,-332,840,468);
    const graph = svg('svg',{width:840,height:468},div);
    const names = groups.map(([name,files], k) => {
      const y = 16 + k * 150;
      text(div,0,y + 11,name,'figure-label',34);
      const pieces = files.map((file,i) => {
        const item = obox(graph,160 + i % 10 * 56, y + Math.floor(i / 10) * 50,43,37,10,'sheet');
        return {item,file};
      });
      text(div,742,y+11,String(files.length),'t-big',48);
      return pieces;
    });
    return (t) => names.forEach((group,i) => group.forEach(({item,file},j) => {
      const enter = T('m' + (i + 1)) + j*0.05;
      alpha(item.g, fade(t, enter, 0.6));
      item.frontEl.setAttribute('fill', color([234,237,255], [0,0,128], fade(t,enter+0.7,0.85)));
    }));
  };
  const load = route(['脚本','加载','函数']);
  const run = route(['函数','调用','输出']);
  teach(world, s, 'm', [
    ['Makefile','34 个 C 文件，先分清三组','两个程序都用同一套库。构建时，语言核心和库文件分组编译。', null,'src 目录',[
      [1,'两个入口','lua.c 和 luac.c'],[2,'其余 32 个文件','一起编成 C 库'],[3,'构建脚本 Makefile','列出两组文件'],[4,'20 个核心文件','加上 12 个库文件'],
    ],library],
    ['lua.c','加载时，脚本走过哪些文件？','加载把文本编译成可调用的函数。此时还没有执行脚本。',math('命令行','$ lua counter.lua'), '从文件到指令',[
      [5,'lua.c','接收文件名'],[6,'加载脚本','把输入交给库'],[7,'lzio.c','接成字节流'],[8,'llex.c','切分成记号'],[9,'lparser.c + lcode.c','读语法，生成指令'],
    ],load],
    ['lvm.c','拿到了函数，为什么还没输出？','调用才开始执行。虚拟机读的是指令，指令是它能执行的操作。',math('脚本的两个阶段','加载  →  得到主函数','调用  →  开始执行'), '从调用到执行',[
      [10,'编译完成','主函数交还 lua.c'],[11,'此刻','脚本还没有运行'],[12,'lua.c','调用主函数'],[13,'lvm.c','逐条执行指令'],[14,'ldo.c','调用、返回和跳转'],
    ],run],
    ['ltable.c','哪几个文件让计数器继续走？','数值放在表里。闭包把外层变量留下，下一次调用还能找到原来的表。',lua('counter',3,4,5,6), '把开场的现象放回源码',[
      [15,'四行输出','同一个 state'],[16,'ltable.c','保存计数值',1],[17,'lfunc.c','让函数保留引用',2],[18,'ldo.c','处理暂停和错误'],
    ],route(['函数','state','表'],[0,2])],
    ['lapi.c','谁能直接接触解释器内部？','C API 是库对外提供的调用接口。命令行程序和标准库都从这里进入。',math('公开接口','宿主  →  C API  →  核心'), '在库的哪一侧',[
      [19,'值与字符串','lobject.c · lstring.c'],[20,'分配与回收','lmem.c · lgc.c'],[21,'库的使用者','lua.c 与标准库'],[22,'公开入口','lapi.c'],
    ],route(['lua.c','lapi.c','核心'])],
  ]);
});
