// F01–F05、P01–P04。先辨认语言、命令和库，再读手册里的宿主。
scene('intro', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { math, route, text, alpha, fade, teach } = Read;
  const moon = (parent) => {
    const img = h('img', 'abs', parent); img.src = 'img/lua-logo.svg'; px(img, 0, -321, 422, 422);
    const terms = ['planet   行星', 'moon     月亮', 'orbit    轨道'];
    const labels = terms.map((word,i) => text(parent, 483, -238 + i * 90, word, 'mono navy', 38));
    return (t) => labels.forEach((e,i) => alpha(e, fade(t, T('i5') + i * 2.1, 0.72)));
  };
  const shell = math('命令行', '$ lua counter.lua');
  const library = route(['C 程序','Lua 库','脚本'],[],[0,1,2,1]);
  teach(world, s, 'i', [
    ['', 'Lua 这个名字从哪里来？', '葡萄牙语里的 Lua，意思就是月亮。', null, '名字与标志', [
      [1,'1993 年 · 里约热内卢','Tecgraf 研究组'],[2,'最早的版本','Lua 1.0'],[3,'Lua','月亮'],[4,'名字的读法','连起来读作一个词'],
    ], moon],
    ['', '标志里，月亮绕着谁转？', '画这个标志的程序给每个部件都起了名字。', null, '绘图程序里的原名', [
      [5,'大圆与小圆','行星和月亮'],[6,'一圈虚线','月亮的轨道'],[7,'标志的绘图语言','PostScript'],[8,'planet 与 moon','行星与月亮'],[9,'orbit','轨道'],
    ], moon],
    ['lua.c','敲下 lua，谁在跑脚本？','空格前的 lua 是程序名，后面跟着要执行的脚本。', shell, '从命令行到解释器', [
      [10,'lua','命令行程序'],[11,'counter.lua','交给它的脚本'],[12,'lua.c','794 行 C 代码'],[13,'语言的实现','链接进来的 C 库'],[14,'由库完成','加载，再执行'],
    ],library],
    ['lapi.c','把 Lua 放进自己的程序','宿主是调用 Lua 库、控制脚本运行的程序。',math('宿主做的三件事','加载脚本','调用函数','取回结果'), '程序和库的分工',[
      [15,'程序入口','自己的 C 程序'],[16,'交给库','执行 Lua 函数'],[17,'交还程序','函数的结果'],[18,'发起调用的一方','宿主'],
    ],library,'宿主'],
    ['lua.c','Lua 的主程序在哪里？','库把何时运行脚本的决定权交给宿主。',shell,'谁发起调用',[
      [19,'直接运行脚本','命令行程序 lua'],[20,'作为扩展语言','由外部程序掌握入口'],[21,'两种用法的共同点','都有宿主'],
    ],library],
    ['luac.c','另一个程序叫 luac','加上 -l，就能对照着源码读指令。',math('命令行 · 列出指令','$ luac -l counter.lua'), 'Lua 5.5.1 发布包',[
      [22,'lua 与 luac','执行脚本 / 编译脚本'],[23,'luac -l','逐条列出指令'],[24,'压缩后的大小','398,643 B'],[25,'随包提供','语言实现、标准库、手册'],
    ],route(['脚本','luac','指令列表'])],
  ]);
});
