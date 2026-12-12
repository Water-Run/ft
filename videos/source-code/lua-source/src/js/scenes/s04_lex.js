// P05、P09–P11、Q02、N05。让字符保留到组成记号以后，保留字和语境判定分两步。
scene('lex', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, route, text, color, alpha, fade, teach } = Read;
  const trial = lua('lex',2,3,5);
  const stream = (host) => {
    const str='local while = 1';
    const cells = [...str].map((c,i) => {
      const el = text(host, i * 56, 0, c === ' ' ? '·' : c, 'figure-text', 34);
      css(el, { width:'54px',lineHeight:'64px', background:'#F4F5FC',border:'2px solid #C4C9E8' });
      return el;
    });
    const tokens = [[0,5,'local'],[6,5,'while'],[12,1,'='],[14,1,'1']].map(([first,count,name])=>{
      const el = text(host, first*56, 87,name,'figure-text',30);
      css(el,{width:(56*count-2)+'px',background:'#D8DDFF',lineHeight:'58px'});
      return el;
    });
    return (t) => {
      cells.forEach((c,i)=>{c.style.backgroundColor=color([244,245,252],[186,195,253],fade(t,T('x12')+i*0.22,0.5));});
      tokens.forEach((e,i)=>alpha(e,fade(t,T('x14')+0.65*i,0.6)));
    };
  };
  const globalLine = lua('lex',3,4);
  const nameType = source('llex.c', 'ts->extra = cast_byte(i+1);');
  const skip = lua('lex',5,6);
  teach(world, s, 'x', [
    ['c05_lex.lua','while 和 global，谁能当名字？','load 会尝试编译引号里的代码。把变量名换掉，看哪一行会被拒绝。',trial,'三个独立的试验',[
      [1,'load','把字符串当源码',1],[2,'local while = 1','编译失败',1],[3,'错误位置','while 应当是名字',1],[4,'local global = 5','打印 5',2],[5,'1 与 2 之间有注释','仍然得到 3',3],
    ],route(['字符','记号','语法'])],
    ['ldo.c','先认出输入是哪一种文件','看第一个字节。0x1B 是二进制块的开头标志，接下来还要验证格式。',source('ldo.c','c = zgetc(p->z);','if (c == LUA_SIGNATURE[0])'),'加载分支',[
      [6,'加载入口','一串字节'],[7,'zgetc','取第一个字节',1],[8,'等于 0x1B','进入二进制分支',2],[9,'luaU_undump','读取预编译块'],[10,'其他开头','按源码文本解析'],
    ],cells(['第一个字节','二进制分支','文本分支'],['c','lundump','lparser'],[0,0,1,1,2])],
    ['lzio.h','编译器最先看到的是字符','下方每个小格是一个字符，圆点表示空格。单个字母还不能表达语法。',sample('输入片段','local while = 1'),'从小单位到大单位',[
      [11,'文本进入缓冲','一个个字符'],[12,'l  o  c  a  l','拼出 local'],[13,'字母拼完','还要辨认用途'],[14,'分析语法需要','完整的词和符号'],
    ],stream],
    ['llex.h','把字符切成记号','词法分析把字符组合成有意义的单位。每个单位叫一个记号。',sample('输入片段','local while = 1'),'语法期待什么',[
      [15,'local 后面','期待一个名字'],[16,'词法分析','先把各个单位切开'],[17,'切出的每一项','记号'],
    ],stream,'词法分析||记号'],
    ['llex.h','记号带着哪两样东西？','token 是种类编号，seminfo 保存这个记号附带的内容。',source('llex.h','int token;','SemInfo seminfo;'),'同一个记号的两个字段',[
      [18,'Token','种类和附带内容',[1,2]],[19,'token','整数编号',1],[20,'名字和字符串','指向字符串对象',2],[21,'数字','数值本身',2],
    ],cells(['种类','内容'],['token','seminfo'],[[0,1],0,1,1])],
    ['llex.c','夹在算式里的注释去了哪里？','switch 看当前字符选分支。两个减号后跟 [[，就跳过整段长注释。',skip,'扫描这一行',[
      [22,'当前字符','决定读法'],[23,'空格与换行','跳过'],[24,'连续两个减号','进入注释',1],[25,'--[[ 注释 ]]','一直跳到结尾',1],
    ],cells(['保留','忽略','保留','保留'],['1','--[[ 注释 ]]','+','2'],[0,1,1,1],[1,3,1,1])],
    ['llex.c','写法不同，记号也不同','整除用两个斜杠。0x 开头的是十六进制数，e 表示指数。',lua('lex',5,7),'留下的有效内容',[
      [26,'跳过长注释','剩三个记号',1],[27,'1   +   2','得到 3',1],[28,'先读开头','辨认字符串、数值、名字'],[29,'0x10 与 1e2','整数 16 与浮点数 100.0',2],[30,'7 // 2','整数 3',2],
    ],cells(['整数','加号','整数'],['1','+','2'])],
    ['llex.c','同样由字母组成，怎样认出保留字？','读完一个词，解释器已经拿到了字符串对象。它可以在对象身上留个记号。',math('拼写都是字母','local   function   while','label   state'),'遇到一个名字',[
      [31,'眼前的字母','先拼出整个词'],[32,'local、while','保留字'],[33,'label、state','普通名字'],[34,'一种办法','另查保留字表'],[35,'Lua 的做法','复用驻留对象'],
    ],route(['名字','字符串对象','extra'],[1])],
    ['llex.c','把保留字编号写进 extra','extra 是字符串里的一个字节。启动时写一次，以后读名字就能复用。',nameType,'启动时',[
      [36,'字符串对象','有 extra 字节'],[37,'23 个保留字','提前创建'],[38,'下标 i 加 1','编号 1 到 23',1],[39,'普通名字','编号 0'],
    ],cells(['普通名字','保留字'],['0','1 … 23'],[[0,1],1,1,0])],
    ['llex.c','把 while 读成名字，为什么失败？','同样的短串会取回同一个对象。while 的 extra 仍有编号。',lua('lex',2),'读到 while',[
      [40,'构造字符串','查驻留表'],[41,'保留字','启动时已经创建'],[42,'再次读到它','取回原对象'],[43,'extra 非零','认成保留字'],
    ],route(['while','原对象','保留字'],[1])],
    ['luaconf.h','global 有一条例外','5.5 手册列出 global。发布包默认的兼容选项允许旧代码继续使用这个名字。',source('luaconf.h','#define LUA_COMPAT_GLOBAL 1'),'两种关键字',[
      [44,'local while','这里需要名字'],[45,'while 是保留字','因此报错'],[46,'global','可以声明全局变量'],[47,'手册','列为保留字'],[48,'默认构建','打开兼容选项',1],
    ],route(['global','兼容开关','名字'])],
    ['lparser.c','多看一个记号，就能分清两种用法','例子里 global 跟在 local 后面。语法分析器把它当作变量名。',globalLine,'默认构建如何判断',[
      [49,'开始读源码','extra 恢复成 0'],[50,'词法分析','先交回普通名字'],[51,'global 在句首','再看后一个记号'],[52,'后接名字或 * 等','认成声明'],
    ],cells(['关键字','变量名','赋值','数值'],['local','global','=','5'])],
    ['lparser.c','旧程序为什么还能运行？','luaX_lookahead 只预看下一个记号。当前记号仍留在原处。',source('lparser.c','int lk = luaX_lookahead(ls);'),'再读一遍局部变量声明',[
      [53,'lookahead','预看一个记号',1],[54,'结合当前位置','判断是不是声明'],[55,'local global = 5','仍能打印 5'],
    ],cells(['关键字','变量名','赋值','数值'],['local','global','=','5'])],
  ]);
});
