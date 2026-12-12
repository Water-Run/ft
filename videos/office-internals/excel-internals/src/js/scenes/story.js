(function excel(){
  'use strict';
  const {shoot,when,fx,term,paper,curve}=Film, d=OFFICE;
  const [hall,total]=d.strings, [first,second]=d.original.map(row=>row[1]);
  const after=d.rows[1][1];
  const num=(p,i)=>p.all('.matrix .num')[i];
  const xml=(x)=>`&lt;${x}&gt;`;
  const col=(name,value)=>`<div><span>${name}</span><code>${value}</code></div>`;
  const original=p=>{
    num(p,1).textContent=second;
    p.find('.hint').textContent='补报前';
  };
  scene('open',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const a=page(0,'A1');
    a.reveal('.art',.14,.89,0,90,0);
    a.reveal('.badge',.61,1.21);
    a.wipeIn('.splash em',T('o1','怎么'),Tend('o1'));
    a.select(num(a,2),T('o1','合计'),Tend('o1')+.07);
    const p=page('o2','IN');
    const seats=p.all('.seats i'),firstTotal=`${first} + ${second}`;
    p.find('.head').textContent='读书会　/　两批报名';
    p.replace('.seating code',[[T('o2')-.36,firstTotal],[T('o3','第二批'),`${first} + ${after}`]]);
    p.replace('.seating strong',[[T('o2')-.4,`${d.saved}<small> 人</small>`],[T('o3','补报'),`${d.saved}<small> 人？</small>`]]);
    seats.forEach((chair,i)=>{
      const at=i===d.saved?T('o3','补报'):T('o2')+.06+i*.092;
      p.reveal(chair,at,at+.37,0,0,30);
    });
    p.select('.seating code',T('o3','第二批'),Tend('o3')+.16);
    p.replace('.head',[[T('o4'),'蓝厅要摆多少把椅子？']]);
    p.focus(seats.at(-1),T('o4'),Tend('o4')+.38,'#086747','ring');
    fx('pop',T('o2','十二人'));fx('blip',T('o3','补报'));
    const q=page('o5','A2');
    q.find('.head').textContent='程序改了人数，合计仍是 '+d.saved;
    q.reveal('.arrow',when('o5',.32),when('o5',.49),0,-44,0);
    q.reveal('.right',when('o5',.47),when('o5',.67),0,48,0);
    q.select(num(q,1),T('o5','程序')-.2,when('o5',.57));
    q.select(num(q,2),when('o5',.65),Tend('o5')+.18);
    q.select('.block:last-child code',when('o6',.24),when('o6',.72));
    q.replace('.right .hint',[[when('o6',.53),'合计  ·  B3']]);
    fx('tick',T('o5','改了'));fx('tick',T('o6','格子'));
  });
  scene('values',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,'A2');
    p.find('.head').textContent='从格子的位置读起';
    p.find('.fx').innerHTML=`<b>A1</b><i>fx</i><code>${hall}</code>`;
    p.find('.chosen').classList.remove('chosen');
    p.find('.right').innerHTML=`<p class="eyebrow">工作表里的记录</p><div class="pick-list">
      ${col('地址　r','A1')}${col('类型　t',d.cells.A1.type)}${col('值　v',d.cells.A1.v)}</div>`;
    const letters=p.all('.matrix i'),cells=p.all('.matrix span');
    p.reveal('.left',T('a1')-.2,T('a1')+.39,0,-42,0);
    p.select('.bar',when('a1',.37),Tend('a1')+.3,'#034333');
    p.reveal('.right',T('a2')-.04,when('a2',.26));
    p.reveal('.pick-list>div',when('a2',.32),when('a2',.6),.21,32,0);
    p.reveal('.arrow',T('a3')-.15,T('a3')+.4,0,-38,0);
    p.select(cells[0],T('a3'),T('a4')+.12);
    p.select(letters[1],T('a3','A 列')-.12,Tend('a3'));
    p.select(letters[3],when('a3',.62),Tend('a3'));
    const mark=(n,a,b)=>p.select(p.all('.pick-list>div')[n],a,b);
    mark(0,T('a4'),when('a4',.61));mark(2,when('a4',.61),Tend('a4')+.06);
    p.select(cells[0],T('a5'),when('a5',.62));
    mark(2,when('a5',.62),Tend('a5')+.14);
    p.replace('.fx b',[[T('a6'),'A2']]);
    p.replace('.pick-list>div:first-child code',[[T('a6'),'A2']]);
    p.select(cells[2],T('a6'),when('a6',.57));
    mark(2,when('a6',.53),Tend('a6'));
    p.replace('.head',[[T('a7'),'零一定代表“蓝厅”吗？']]);
    mark(1,when('a7',.46),Tend('a7')+.23);
    for(const id of ['a1','a3','a4','a5','a6','a7'])fx('tick',when(id,.29),.63);
    const x=page('a8',null,paper('两个零，放在相邻的格子里',`<div class="stage-pair">${['A1','B1'].map((cell,i)=>
      `<section class="artifact"><p>${cell}　/　${i?'人数':'地点'}</p><code>${i?'数值':'t = “s”'}</code>
      <strong>v = ${i?first:d.cells.A1.v}</strong><div class="stamp">${i?d.zero.v+' 人':hall}</div></section>`).join('')}</div>`));
    x.replace('.artifact:last-child strong',[[T('a8','改成'),'v = '+d.zero.v]]);
    x.select('.artifact:last-child strong',when('a8',.24),Tend('a8')+.1);
    x.reveal('.stamp',when('a9',.22),when('a9',.41),1.38);
    x.pickRange('.artifact strong',[[0,T('a9'),when('a9',.45)],[1,T('a9'),when('a9',.45)]]);
    x.select('.artifact>code',T('a10')+.28,Tend('a10'));
    x.select('.artifact:first-child code',when('a11',.23),when('a11',.79));
    x.replace('.head',[[when('a11',.54),'从 s 找到文字的编号']]);
    x.select('.artifact:first-child strong',T('a12')-.09,when('a12',.56));
    x.select('.artifact:first-child .stamp',when('a12',.56),Tend('a12'));
    fx('pop',T('a8','改成'));fx('tick',T('a9','左边'));fx('tick',T('a9','右边'));fx('blip',T('a11','小写'));
    const y=page('a13',null,paper('相同的地点，只存一份',`
      <div class="stage-pair"><div class="pick-list">${['A1','A2','A3'].map(k=>col(k,'v = '+d.cells[k].v)).join('')}</div>
      <div class="pick-list">${d.strings.map((v,i)=>col('编号 '+i,v)).join('')}</div></div>
      <div style="margin-top:42px">${term('共享字符串表','多个格子可按编号引用同一份文字')}</div>`));
    y.reveal('.pick-list:first-child>div',T('a13'),T('a13')+.5,.42);
    y.wipeIn('.gloss',T('a13')+.43,T('a13')+1.56);
    y.reveal('.pick-list:last-child>div',T('a13')+1.68,T('a13')+2.25,.72,30,0);
    y.select('.gloss strong',T('a13','共享字符串表')+.92,when('a13',.78));
    y.pickRange('.pick-list>div',[[0,T('a14'),Tend('a14')],[1,T('a14')+.35,Tend('a14')],[3,T('a14')+1,Tend('a14')],[2,T('a15'),Tend('a15')],[4,T('a15')+.42,Tend('a15')]]);
    fx('chime',T('a14','蓝厅'),.53);fx('tick',T('a15'));
    const z=page('a16',null,paper('读值之前，先看类型',`<div class="stage-pair">
      <div class="artifact"><p>A1　/　地点</p><code>t = “s”</code><strong>编号 ${d.cells.A1.v}</strong><b>${hall}</b></div>
      <div class="artifact"><p>B1　/　人数</p><code>数值</code><strong>${d.zero.v}</strong><b>${d.zero.v} 人</b></div></div>`));
    z.select('.artifact:last-child code',T('a16')+.44,when('a16',.56));
    z.select('.artifact:last-child strong',when('a16',.58),Tend('a16'));
    z.replace('.head',[[T('a17'),'文字也能直接存进格子']]);
    z.select('.artifact:first-child code',when('a17',.45),Tend('a17')+.17);
    fx('pop',when('a16',.63));fx('blip',when('a17',.58));
  });
  scene('formula',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,'A2');original(p);
    p.find('.head').textContent='一个合计格，两份信息';
    p.pickRange('.matrix .num',[[0,when('b1',.28),when('b1',.62)],[1,when('b1',.62),Tend('b1')],[2,when('b2',.25),Tend('b2')]]);
    p.select('.fx',T('b3'),when('b3',.56));
    p.pickRange('.matrix .num',[[0,when('b3',.54),Tend('b3')],[1,when('b3',.62),Tend('b3')]]);
    const summary=h('div','artifact',p.el,`<p>补报前</p><strong>${first} + ${second} = ${d.saved}</strong><code>${d.formula}</code>`);
    Object.assign(summary.style,{position:'absolute',left:'1070px',top:'438px',width:'713px'});
    p.reveal(summary,T('b1')+.12,T('b1')+.85);
    p.reveal(summary.querySelector('strong'),T('b1','十二人')-.1,Tend('b1'));
    p.reveal(summary.querySelector('code'),T('b3'),T('b3')+.62);
    p.leave(summary,T('b4')-.26,T('b4')+.22);
    p.reveal('.arrow',T('b4')-.1,T('b4')+.49,0,-37,0);
    p.reveal('.right',when('b4',.17),when('b4',.39),0,40,0);
    p.reveal('.block',when('b4',.37),when('b4',.65),.72);
    p.select('.block:first-child code',T('b5')+.22,Tend('b5'));
    p.pickRange('.matrix .num',[[0,T('b6'),when('b6',.52)],[1,when('b6',.18),when('b6',.52)]]);
    p.select('.fx',when('b6',.53),Tend('b6'));
    p.select('.block:last-child code',T('b7')+.16,Tend('b7')+.18);
    p.select(num(p,2),when('b8',.13),when('b8',.61));
    p.select('.block:last-child',when('b8',.61),Tend('b8'));
    for(const id of ['b1','b2','b3','b5','b6','b7','b8'])fx('tick',when(id,.28),.62);
    const q=page('b9',null,paper('公式格里可以留下上一次的结果',`<div class="stage-pair">
      <div class="artifact"><p>公式　f</p><code>${d.cells.B3.f}</code></div>
      <div class="artifact"><p>留存的值　v</p><strong>${d.saved}</strong></div></div>
      <div style="margin-top:52px">${term('缓存','上次计算时保存的结果，可省略')}</div>`));
    q.wipeIn('.gloss',when('b9',.13),when('b9',.83));
    q.select('.artifact:last-child p',when('b9',.39),when('b9',.9));
    q.select('.artifact:first-child code',T('b10')+.4,when('b10',.49));
    q.replace('.artifact:last-child strong',[[when('b10',.12),'空'],[when('b10',.48),String(d.saved)]]);
    const cache=q.find('.artifact:last-child');
    q.add(t=>{cache.style.opacity=1-.67*curve(t,T('b10'),T('b10')+.62)+.67*curve(t,when('b10',.39),when('b10',.54))});
    q.replace('.head',[[when('b10',.58),'这份结果是何时算出的？']]);
    q.select('.artifact:last-child strong',when('b10',.68),Tend('b10')+.2);
    fx('chime',T('b9','缓存'));fx('pop',when('b10',.5));
  });
  scene('report',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'A2');original(p);
    const change=T('c1','十九')-.24;
    p.replace(num(p,1),[[change,String(after)]]);
    p.replace('.hint',[[change,'补报后　·　重算前']]);
    p.select(num(p,1),when('c1',.29),Tend('c1')+.16);
    p.select('.block:first-child code',T('c2'),when('c2',.53));
    p.select('.block:last-child code',when('c2',.55),Tend('c2')+.22);
    fx('key',change);fx('blip',T('c2','结果'));
    const q=page('c3','B2');
    q.reveal('.main>section:first-child .big',when('c3',.34),when('c3',.64));
    q.reveal('.main>section:last-child',T('c4')-.05,when('c4',.3),0,52,0);
    q.reveal('.main>section:last-child .big',T('c5','合计')-.19,Tend('c5')-.07);
    q.reveal('.main>section:last-child .slab p:last-child',when('c4',.52),Tend('c4'));
    q.select('.main>section:last-child .sum',T('c5'),when('c5',.51));
    q.select('.main>section:first-child .sum',T('c3')+.45,when('c3',.57));
    fx('tick',when('c3',.51));fx('pop',T('c4','重算'));fx('chime',T('c5','三十一'));
  });
  scene('outro',ctx=>{
    const p=shoot(ctx,world=>makeCamera(world))(0,'OUT');
    p.replace('.seating strong',[[T('d1')-.4,d.saved+'<small> 人</small>'],[when('d2',.49),d.result+'<small> 人</small>']]);
    p.replace('.seating code',[[T('d1')-.43,`${first} + ${second} = ${d.saved}`],[when('d2',.49),`${first} + ${after} = ${d.result}`]]);
    p.replace('.head',[[T('d1')-.34,'补报前的合计'],[T('d2'),'按新名单重算'],[when('d3',.28),`${hall}共 ${d.result} 人。`]]);
    p.select('.seating code',when('d1',.26),Tend('d1')+.1);
    p.reveal('.added',when('d2',.37),when('d2',.79),0,31,0);
    p.select('.seating code',when('d2',.49),Tend('d2')+.18);
    p.select('.seating strong',when('d3',.53),Tend('d3')+.26);
    fx('pop',T('d2','一把'));fx('chime',T('d3','31'));
  });
})();
