// F26–F30、P29–P31、Q15、Q21。下标写在格外，键写在格内。搬迁直接按起止位置求值。
scene('table', ({root, s}) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { source, sample, lua, math, cells, bank, route, box, text, alpha, fade, p, smooth, teach } = Read;
  const t = lua('table',2,3,4,5), u = lua('table',6,7,8);
  const hole = (parent) => {
    const row = cells(['1','2','3','4','5'],['1','2','nil','4','nil'],[[1,3],[1,3],[1,2],[3,4]])(parent);
    return (time,times) => row(time,times);
  };
  const node = source('lobject.h','unsigned int asize;','Value *array;','Node *node;');
  const example = cells(['下标 1','下标 2','下标 3','name'],['10','20','30','"lua"'],[[0,1,2,3],[0,1,2],1,3]);
  const hashes = (host) => {
    const graph = box(host,0,-332,846,465);
    const pos = k => 4 + k*105;
    const label = text(graph,0,167,'哈希节点  ·  下标在上，键在格内','figure-label',31);
    const land = T('t57');
    const order = [1,2,3,4,5,6,7,10];
    const target = box(graph,0,0,848,155);
    text(target,0,-8,'数组下标  1 — 16','figure-label',31);
    const dest = Array.from({length:16},(_,i)=>{
      const slot = text(target, 3+i*52,54,'','figure-text',29);
      css(slot,{width:'48px',height:'66px',lineHeight:'62px',background:'#F0F2FF',border:'2px solid #B2B8D8'});
      return slot;
    });
    const nodes=Array.from({length:8},(_,i)=>{
      const group=box(graph,pos(i),226,92,129);
      const n=text(group,0,0,i,'figure-label',28);
      css(n,{width:'90px',textAlign:'center'});
      const body=slab3d(group,{x:0,y:49,w:89,h:74,d:9,theme:'sheet',text:'',size:36});
      return {group,body,n};
    });
    const pathSvg=svg('svg',{class:'abs',width:850,height:117,style:'left:0;top:350px'},graph);
    const links=[[3,7],[0,6],[0,5]].map(([from,to])=>{
      const a=pos(from)+45,b=pos(to)+45,h=from===0?83:42;
      const el=svg('path',{d:'M'+a+',5 V'+h+' H'+b+' V9 l-10,12 m10,-12 l10,12',fill:'none',stroke:'#394383','stroke-width':3},pathSvg);
      return el;
    });
    const writes = [[T('t33')+0.6,3,3],[T('t36')+1,7,10],[T('t39')+0.5,0,0],[T('t41')+0.5,6,7],
      [T('t45')+0.8,6,''],[T('t45')+1,5,7],[T('t47')+0.42,6,6],
      [T('t50')+0.1,1,1],[T('t50')+1.05,2,2],[T('t50')+2,4,4]];
    const chips=order.map((key,i)=>{
      const original=[1,2,3,4,-1,6,5,7][i];
      const sx=original<0 ? 437 : pos(original)+16;
      const start=land+0.25+i*0.38;
      const chip=text(graph,0,0,key,'figure-text',30);
      css(chip,{width:'52px',lineHeight:'58px',background:NAVY,color:PAGE});
      return {key,chip,original,sx,start};
    });
    const wait=text(graph,35,34,'等待插入的键　5','mono navy',40);
    return (time)=>{
      const keys=Array(8).fill('');
      for(const [at,i,k] of writes) if(time>=at) keys[i]=k;
      const active=fade(time,T('t54'),0.78);
      alpha(target, active);
      alpha(wait,fade(time,T('t51'),0.5)*(1-fade(time,T('t54')-0.6,0.6)));
      alpha(links[0],fade(time,T('t37'),0.8)*(1-fade(time,T('t52'),0.8)));
      alpha(links[1],fade(time,T('t42'),0.8)*(1-fade(time,T('t45')+0.4,0.6)));
      alpha(links[2],fade(time,T('t46'),0.8)*(1-fade(time,T('t52'),0.8)));
      for(const {key,chip,original,sx,start} of chips){
        const k=smooth(p(time,start,start+0.76));
        if(time>=start && original>=0) keys[original]='';
        const dx=3+(key-1)*52;
        chip.style.transform='translate('+lerp(sx,dx,k).toFixed(2)+'px,'+lerp(original<0?365:280,58,k).toFixed(2)+'px)';
        alpha(chip,fade(time,start,0.16)*(1-fade(time,start+0.67,0.2)));
        const el=dest[key-1],done=time>=start+0.87;
        el.textContent=done ? key : '';
        el.style.backgroundColor=done?'#C5CCFF':'#F0F2FF';
      }
      alpha(label,1-fade(time,land-0.5,0.5)+fade(time,land+3.82,0.5));
      nodes.forEach(({group,body,n},i)=>{
        alpha(n,1-fade(time,land-0.5,0.5)+fade(time,land+3.82,0.5));
        const val=String(keys[i]);
        if(body.v.textContent!==val)body.v.textContent=val;
        body.box.frontEl.setAttribute('fill',val?'#D6DCFF':'#F7F8FC');
        alpha(group,i?1-fade(time,T('t59')+i*0.06,0.65):1);
      });
    };
  };
  const storage = (host) => {
    const panel=box(host,0,-325,850,456);
    const sv=svg('svg',{width:850,height:450},panel);
    const old=text(panel,0,0,'5.4.9   ·   每格 16 字节','figure-label',35);
    const next=box(panel,0,217,850,210);
    text(next,0,0,'5.5.1   ·   值与标签分开存放','figure-label',35);
    const items=[[0,8,'值 8 B'],[8,1,'1'],[9,7,'对齐 7 B']];
    for(const [x,w,name] of items) {
      obox(sv,3+x*51,79,w*51-6,78,9,x===9?'soft':'lav');
      const e=text(panel,3+x*51,99,name,'figure-text',32);e.style.width=(w*51-6)+'px';
    }
    const ns=svg('svg',{class:'abs',width:850,height:146,style:'left:0;top:52px'},next);
    for(const [x,w,name] of [[0,8,'值 8 B'],[8,1,'1']]){
      obox(ns,3+x*51,27,w*51-6,78,9,'lav');
      text(next,3+x*51,99,name,'figure-text',32).style.width=(w*51-6)+'px';
    }
    const hint=text(next,506,95,'另加一次 4 B 提示','figure-label',32);
    return time=>{alpha(next,fade(time,T('t67'),0.84));alpha(hint,fade(time,T('t69'),0.84));};
  };
  teach(world, s, 't', [
    ['c11_table.lua','一个容器，两种写法','t.name 是 t["name"] 的简写。整数下标和字符串字段能放在同一张表里。',t,'读写表 t',[
      [1,'连续下标','10、20、30',1],[2,'name 字段','"lua"',1],[3,'两种字段写法','读到同一个值',2],[4,'改写 t[1.0]','t[1] 也变成 11',[3,4]],
    ],bank(['1','2','3','name'],['10','20','30','"lua"'],[['t4',0,11]])],
    ['c11_table.lua','中间缺了第 3 格，长度是多少？','井号用来求长度。只写入 1、2、4 这三个位置，留下一个空洞。',u,'同一个 #u',[
      [5,'先写三个整数键','第 3 格仍为空',2],[6,'5.4.9 与 5.5.1','分别得到 4 和 2',3],[7,'手册保证的结果','一个边界'],
    ],hole],
    ['c11_table.lua','找出两个都合规的边界','在这个例子里，一个位置有值、下一格是 nil，这个位置就是边界。',u,'从有值的格子往后看',[
      [8,'第 2 格有值','第 3 格是 nil'],[9,'第 4 格也有值','第 5 格是 nil'],[10,'所以 2 和 4 都符合','两个版本选了不同边界'],[11,'怎样选出其中一个','看数组如何存放'],
    ],hole],
    ['ltable.c','只用一种存法够吗？','连续下标适合按位置读。字符串键却不能直接当作数组下标。',t,'同一张表的两类需求',[
      [12,'Lua 的表','承载不同的数据结构'],[13,'例如','数组、记录、树和图'],[14,'只用哈希','整数下标也要算哈希'],[15,'只用数组','找不到 name 的位置'],
    ],example],
    ['lobject.h','把一张表分成两部分','数组部分直接按下标取值。哈希部分用键的哈希值定位其余节点。',node,'Table 里的两个指针',[
      [16,'同一个 Table','两种存储区域',[2,3]],[17,'从 1 开始的密集整数键','放入数组部分',2],[18,'以 t[2] 为例','按位置直接读 20'],[19,'name 等其余的键','放入哈希部分',3],
    ],example,'数组部分||哈希部分'],
    ['ltable.c','键在哈希区里住哪一格？','主位置是按键的哈希值算出的起始节点。next 记录到下一个节点的距离。',math('节点数由指数决定','2³  =  8 个节点'),'一个节点的构造',[
      [20,'节点数','2 的幂'],[21,'节点内容','键、值和 next 偏移'],[22,'第一次查找','从主位置开始'],
    ],cells(['键','值','偏移'],['key','value','next']),'主位置'],
    ['ltable.c','先认出键的类型','短字符串已经算过哈希。恰好等于整数的浮点键，可以先转成整数。',lua('table',4,5),'键怎样定位',[
      [23,'短字符串','复用已有哈希值'],[24,'整数','取除法余数'],[25,'1.0 是整数值','转成整数 1',1],[26,'t[1.0] 和 t[1]','同一个位置',2],
    ],route(['1.0','整数 1','同一格'])],
    ['ltable.c','搭一张只有八个节点的表','这里画的是节点编号。键是要插进去的数，二者并不总相同。',null,'整数键的主位置',[
      [27,'两个键落到同一节点','发生冲突'],[28,'8 个节点','从 0 编到 7'],[29,'整数键的除数','8 − 1 = 7'],
    ],hashes],
    ['ltable.c','为什么用 7 作除数？','用 2 的幂做除数，带许多因子 2 的键容易挤到一起。这里选奇数 7。',null,'用余数定位',[
      [30,'许多整数','含有因子 2'],[31,'改用奇数','减少余数扎堆'],[32,'这张表的主位置','键除以 7 的余数'],
    ],hashes],
    ['ltable.c','3 和 10 都想进 3 号','原来的 3 正好在自己的主位置。新来的 10 要另找空位。',null,'第一次冲突',[
      [33,'3 除以 7 余 3','放进 3 号'],[34,'10 除以 7 也余 3','3 号已有键'],[35,'原键在自己的主位置','3 留在原地'],[36,'从末尾找空位','10 进入 7 号'],
    ],hashes],
    ['ltable.c','next 存的是距离','在 3 号上加 4，就到了 7 号。查找从主位置出发，沿偏移继续。',null,'顺着链找键 10',[
      [37,'3 号的 next','7 − 3 = 4'],[38,'从 3 号向后走 4 格','在 7 号找到 10'],[39,'再插入键 0','主位置是 0 号'],
    ],hashes],
    ['ltable.c','这次，主位置被别人借走了','键 7 和键 0 的主位置相同。7 借住 6 号，0 号上的偏移把它们连起来。',null,'第二条冲突链',[
      [40,'7 除以 7 余 0','0 号已有键'],[41,'从后往前找','7 暂住 6 号'],[42,'0 号的 next','指向 6 号'],[43,'现在插入键 6','它正好要用 6 号'],
    ],hashes],
    ['ltable.c','让出位置，还要把链修好','7 被移走以后，找它仍从 0 号出发，所以 0 号的 next 也必须改。',null,'把 6 号交还给键 6',[
      [44,'键 7 的主位置','是 0 号'],[45,'搬走键 7','放到 5 号'],[46,'0 号的 next','由 6 改成 5'],[47,'腾出的 6 号','放入键 6'],
    ],hashes],
    ['ltable.c','八个节点都住满以后','在自己的主位置就留下，借住的键让位。每个键都能沿自己的链找到。',null,'填满哈希部分',[
      [48,'借住别人的主位置','遇到原主就搬走'],[49,'查找的起点','始终是主位置'],[50,'再插入 1、2、4','八个节点全满'],[51,'下一个键是 5','没有空节点'],
    ],hashes],
    ['ltable.c','重新数键，决定怎样分配空间','重新散列会把新键也算上，再决定数组和哈希部分各留多少位置。',null,'重选数组容量',[
      [52,'重新散列','重新分配两部分'],[53,'包括准备插入的 5','共有九个整数键'],[54,'候选容量','1、2、4、8、16、32'],[55,'一个哈希节点','大约占三个数组格'],
    ],hashes,'重新散列'],
    ['ltable.c','哪些键能搬进数组？','本例中，容量不能超过范围内整数键数的三倍。16 格里有 8 个键，符合条件。',null,'按下标重新放置',[
      [56,'至少填到三分之一','16 ≤ 3 × 8'],[57,'搬进数组','键 1 到 7 和 10'],[58,'数组部分','8 个键占 16 格'],[59,'哈希部分','只剩键 0'],[60,'因为数组从 1 开始','0 不在范围内'],
    ],hashes],
    ['lstring.c','换成字符串键会怎样？','哈希计算还用到了本次启动时的种子。同一个字符串也可能换位置。',source('lstring.c','luaS_hash(str, l, g->seed)'),'字符串的落点',[
      [61,'字符串的内容','参与哈希计算'],[62,'g->seed','取决于本次启动',1],[63,'运行两次','落点未必相同'],
    ],route(['字符串','哈希值','节点'])],
    ['lobject.h','每格为什么有七个空字节？','5.4 的数组直接存 TValue。以本片构建为例，8 字节的值后面是 1 字节的标签。',null,'先看 5.4.9',[
      [64,'比较对象','表的数组部分'],[65,'一个 TValue','16 字节'],[66,'8 + 1 之外','7 字节用于对齐'],
    ],storage],
    ['ltable.h','把值和标签分开存','5.5 把同类数据放在一起，摊到每格只要 9 字节。中间另存一个长度提示。',null,'再看 5.5.1',[
      [67,'不再逐格存 TValue','把两类数据拆开'],[68,'每格的份额','8 字节值和 1 字节标签'],[69,'整个数组只存一次','4 字节长度提示'],
    ],storage],
    ['ltable.c','同样是 1024 格，差在哪里？','左图下排是每格的份额。4 字节提示由整个数组共用，只加一次。',null,'本次构建 · 为数组申请的字节',[
      [70,'5.4.9 · 1024 × 16','16,384 字节'],[71,'5.5.1 · 1024 × 9 + 4','9,220 字节'],[72,'比 9,216 多出的部分','4 字节的长度提示'],
    ],storage],
    ['ltable.c','回到有空洞的表 u','两个版本都分配了四格。第 3 格没写入，查找起点才是产生分歧的原因。',u,'相同的表，不同的起点',[
      [73,'比较 #u','先看从哪里找'],[74,'数组容量','两版都是 4 格'],[75,'第 3 格','nil'],[76,'5.4.9 从末尾出发','先看第 4 格'],[77,'4 有值，5 为空','答案为 4'],
    ],hole],
    ['ltable.c','从长度提示出发，先碰到哪个边界？','5.5.1 把提示初始化为新容量的一半。遇见合法边界就可以停下。',u,'5.5.1 的路径',[
      [78,'搜索起点','长度提示'],[79,'扩到四格时','4 ÷ 2 = 2'],[80,'2 有值，3 为空','答案为 2'],
    ],hole],
    ['ltable.c','容量和长度不是同一个数','table.create 可以先预留空间。没有写入值，预留的格子不计入长度。',sample('预留空间的实验','table.create(8)'),'空表预留八格',[
      [81,'容量','能放多少格'],[82,'预留了八格','长度仍为 0'],[83,'读写和取长度','都有默认规则'],[84,'需要其他规则','可以使用元表'],
    ],cells(['1','2','3','4','5','6','7','8'],Array(8).fill(''))],
  ]);
});
