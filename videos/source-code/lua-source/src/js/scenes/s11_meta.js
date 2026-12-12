// F31–F33、P33–P34、Q08、Q16、Q24。查缺失字段时，保留 rex、Dog、Animal 的位置和对应关系。
scene('meta', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, bank, route, teach } = Read;
  const chain=route(['rex','Dog','Animal'],[0,1,2],[0,1,2,2]);
  const speak=lua('meta',8,11,12,15,17);
  const add=sample('c12_meta.lua · __add 中的计算','x = p.x + q.x','y = p.y + q.y');
  const key=source('lobject.h','lu_byte flags;');
  teach(world, s, 'e', [
    ['c12_meta.lua','两张表怎样相加？','给两张表指定同一张元表。它的 __add 函数分别把 x、y 两个分量相加。',add,'向量相加',[
      [1,'普通的两张表','没有默认加法'],[2,'指定 __add','分别加两个分量',[1,2]],[3,'(1, 2) + (10, 20)','得到 (11, 22)'],
    ],cells(['x 分量','y 分量'],['1 + 10','2 + 20'])],
    ['c12_meta.lua','rex 自己有哪几个字段？','setmetatable 把 Dog 设为 rex 的元表。rex 自己只存了名字。',lua('meta',15,16,17),'调用两个方法',[
      [4,'对象','rex',1],[5,'name','"Rex"',1],[6,'rex:fetch()','Rex fetches',2],[7,'rex:speak()','Rex makes a sound',3],
    ],chain],
    ['c12_meta.lua','方法其实存在哪里？','rawget 只在指定的表里找。沿着三张表查，才能看清方法的来源。',sample('只查当前表','rawget(rex, "speak")','rawget(Dog, "speak")','rawget(Animal, "speak")'),'查找 speak',[
      [8,'fetch 在 Dog','speak 在 Animal'],[9,'rex 里没有方法','只有 name',1],[10,'为什么仍能调用','缺键时另有规则'],
    ],chain],
    ['ltm.c','元表给操作定规则','元方法是元表中给特定操作规定行为的字段。例如 __add 决定加法怎么算。',math('两个常用字段','__add     加法','__index   缺键读取'),'元表也是一张表',[
      [11,'存放规则的地方','普通的表'],[12,'两个下划线开头','许多字段对应操作'],[13,'这些规则','元方法'],[14,'__add','怎样相加'],[15,'__index','读不到时怎么办'],
    ],route(['操作','元表','规则'],[1]),'元方法'],
    ['c12_meta.lua','把冒号调用展开来看','先找出函数，再把 rex 本身当成第一个参数传进去。',sample('两种等价的写法','rex:speak()','rex.speak(rex)'),'先找函数，再调用',[
      [16,'字符串加数字','使用字符串的 __add'],[17,'rex:speak()','等同 rex.speak(rex)',2],[18,'先读 rex.speak','rex 中没有这个键'],
    ],chain],
    ['lvm.c','沿着 __index 找 speak','__index 如果指向一张表，就在那张表里接着找。三张表只需要走一遍。',speak,'缺键查找链',[
      [19,'rex 没有','查元表 Dog',4],[20,'Dog.__index','指向 Dog 自己',3],[21,'在 Dog 里','也没找到 speak'],[22,'接着看 Animal','取出它的 __index',1],[23,'在 Animal 里','找到 speak'],
    ],route(['rex','Dog','Animal'],[0,1,2],[0,1,1,2,2])],
    ['lvm.c','这条查找链会一直走下去吗？','luaV_finishget 是个循环。__index 可以是一张表，也可以是函数。',source('lvm.c','#define MAXTAGLOOP  2000'),'两种后续处理',[
      [24,'rex → Dog → Animal','逐层接着找'],[25,'luaV_finishget','在循环里处理'],[26,'__index 是函数','传入表和键'],[27,'__index 是表','继续索引那张表'],[28,'循环上限','2 000 次',1],
    ],chain],
    ['ltm.c','读不到和写不进，走不同的路','给已有的 name 赋值可以直接写。新增字段时，才需要查 __newindex。',sample('写入过程 · 示意','rex.name = "Max"','rex.age = 5'),'先查原表',[
      [29,'缺键写入','查 __newindex',2],[30,'键已经存在','直接写入',1],[31,'按名字查元表','要做一次哈希查找'],[32,'规则不存在','重复查找会白费'],
    ],route(['写入','查键','元表'],[2])],
    ['lobject.h','把“没有这个方法”也记下来','flags 的低六位记录缺失的元方法。对应位是 1，表示查过且没有。',key,'以 __newindex 为例',[
      [33,'表头 flags','一个字节',1],[34,'没找到 __newindex','把相应位设成 1'],[35,'下一次看到 1','省掉哈希查找'],[36,'只有六种事件','包括 __index 和 __eq'],
    ],bank(['7','6','5','4','3','2','1','0'],['·','·','0','0','0','0','0','0'],[['e34',6,1]])],
    ['ltm.c','回到刚才的向量加法','表的加法走后备指令。事件号 6 指定要在元表里寻找的字段是 __add。',add,'从 ADD 到 __add',[
      [37,'二元算术的后备','MMBIN'],[38,'两个输入都是表','ADD 不能直接算'],[39,'事件号 6','查 __add'],[40,'先左后右','找到就调用'],[41,'Lua 5.5.1','共 25 种元方法事件'],
    ],route(['ADD','MMBIN','__add'])],
  ]);
});
