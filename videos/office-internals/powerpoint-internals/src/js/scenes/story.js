(function powerpoint(){
  'use strict';
  const {shoot,fx,paper,term,when,curve,glide}=Film, d=OFFICE;
  const [before,master,layout]=d.versions.map(v=>v.pages),a=before[0].cm,b=master[0].cm,c=layout[0].cm;
  const cm=x=>`${x} 厘米`,top=x=>`标题框距页顶　${cm(x)}`;
  const titleMove=(p,el,start,end,from,to)=>p.add(t=>{el.style.top=glide(t,start,end,from,to)*100/d.size[1]+'%'});
  const titleAt=(p,i=0)=>p.all('.slideTitle')[i];
  const hot='#9c371c';
  const height=(p,positions)=>p.all('.hint').forEach((el,i)=>p.replace(el,positions.map(([at,values])=>[at,top(values[i])])));
  scene('open',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'A1');
    p.reveal('.art',.04,.77,0,50,0);
    p.wipeIn('.splash em',when('o1',.26),when('o1',.74));
    p.reveal('.badge',when('o1',.51),Tend('o1'));
    p.select('.slideTitle',when('o1',.54),Tend('o1')+.12);
    p.reveal('.splash .file',T('o2'),when('o2',.44));
    p.select('.slideTitle',when('o2',.31),when('o2',.77),'#752811');
    fx('pop',T('o1','标题'));
    const q=page('o3','IN');
    q.reveal('section',T('o3')-.2,T('o3')+.46,1.71,0,31);
    q.reveal('.slideTitle',T('o3')+.33,T('o3')+.98,1.84);
    q.replace('.head',[[T('o3')-.4,'读书会的两页汇报'],[T('o4'),'同一份版式'],[T('o5'),'两个标题框起初对齐'],[T('o6'),'同样的位置，来自同一处吗？']]);
    q.reveal('.hint',T('o5')+.18,T('o5')+.79,.76);
    q.select('.slideTitle',T('o4')+.41,Tend('o4')+.04);
    q.pickRange('.hint',[[0,when('o5',.51),Tend('o5')],[1,when('o5',.64),Tend('o5')]]);
    q.pickRange('.slideTitle',[[0,when('o6',.1),when('o6',.54)],[1,when('o6',.54),Tend('o6')+.3]]);
    fx('tick',T('o3','第一页'));fx('tick',T('o3','第二页'));fx('chime',T('o5','一厘米'),.52);
  });
  scene('layers',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'A2');
    p.find('.head').textContent='第一页的标题存在哪里？';
    titleAt(p).style.top=a*100/d.size[1]+'%';
    p.find('.right .eyebrow').textContent='第一页　/　'+cm(a);
    p.find('.left').innerHTML=`<p class="eyebrow">第一页　/　slide1.xml</p>
      <div class="pick-list"><div>文字 <b>${before[0].title}</b></div>
      <div>用途 <code>title</code></div></div>
      <div style="margin-top:45px">${term('占位符','预留用途的框')}</div>`;
    p.reveal('.right',T('a1')-.22,T('a1')+.46,0,66,0);
    p.reveal('.left .eyebrow',when('a1',.4),when('a1',.67));
    p.select('.right .eyebrow',when('a1',.33),when('a1',.78));
    p.reveal('.arrow',when('a2',.24),when('a2',.45),0,-64,0);
    p.select(titleAt(p),when('a2',.18),when('a2',.51));
    p.select('.pick-list>div:last-child',T('a3')+.16,when('a3',.66));
    p.select(titleAt(p),when('a3',.52),Tend('a3')+.23);
    p.reveal('.gloss',T('a4')+.27,when('a4',.46));
    p.select('.gloss strong',when('a4',.6),Tend('a4')+.16);
    p.replace('.head',[[T('a5'),'第一页写了字，没写位置'],[T('a6'),'往哪里找？']]);
    p.replace('.pick-list>div:last-child',[[when('a5',.4),'坐标 <b>本页未指定</b>']]);
    p.reveal('.pick-list>div',T('a2')-.13,T('a2')+.51,1.64,-35,0);
    p.select('.pick-list>div:last-child',when('a5',.56),Tend('a5')+.22);
    p.select('.right .eyebrow',T('a6')+.25,Tend('a6')+.22);
    fx('tick',T('a1','第一页'));fx('pop',T('a2','标记'));fx('blip',T('a4','占位符'));fx('tick',T('a5','坐标'));
    const q=page('a7',null,paper('逐层找标题的位置',`<div class="stage-pair">
      <div class="pick-list">
        <div>第一页 <strong>没有坐标</strong></div><div>版式 <strong>查看标题框</strong></div><div>母版 <strong>${cm(a)}</strong></div>
      </div><div style="display:grid;gap:48px">
        ${term('版式','安排同一类页面的框')}${term('母版','为版式提供默认设置')}
      </div></div>`));
    const rows=q.all('.pick-list>div');
    q.reveal(rows[1],when('a7',.14),when('a7',.44),0,-40,0);
    q.reveal(rows[2],T('a11')+.29,when('a11',.47),0,-40,0);
    q.reveal('.gloss:first-child',when('a7',.43),when('a7',.77));
    q.reveal('.gloss:last-child',when('a11',.46),when('a11',.85));
    q.select('.gloss:first-child strong',T('a8')+.28,when('a8',.78));
    q.select(rows[1],when('a7',.63),when('a8',.3));
    q.select(rows[2],when('a11',.44),Tend('a11')-.07);
    q.pickRange('.pick-list>div',[[0,T('a9')+.1,when('a9',.5)],[1,when('a9',.5),Tend('a9')+.12],
      [1,when('a10',.38),Tend('a10')],[2,T('a12'),when('a12',.48)],[1,when('a12',.48),Tend('a12')],
      [2,when('a13',.26),Tend('a13')],[2,when('a14',.22),Tend('a14')] ]);
    q.replace(rows[1].querySelector('strong'),[[when('a10',.28),'没有坐标'],[T('a15')+.45,'沿用 '+cm(a)]]);
    q.reveal(rows[2].querySelector('strong'),T('a14')-.04,when('a14',.49));
    q.replace(rows[0].querySelector('strong'),[[when('a15',.43),'沿用 '+cm(a)]]);
    q.select(rows[0],when('a15',.48),Tend('a15')+.23);
    for(const id of ['a7','a9','a11','a12','a14','a15'])fx(id==='a14'?'chime':'tick',when(id,.45),.61);
  });
  scene('master',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'IN');
    const [left,right]=p.all('.slideTitle');
    p.select(right,T('b1')+.35,Tend('b1'));
    p.replace('.head',[[T('b1')-.27,'两页共用同一份版式'],[T('b3'),'两个数刚好相等'],[T('b4'),'只改母版的标题框']]);
    p.replace(p.all('.hint')[1],[[when('b2',.41),'本页指定　'+cm(a)]]);
    p.replace(p.all('.hint')[0],[[T('b2')+.25,'沿用母版　'+cm(a)]]);
    p.pickRange('.hint',[[1,when('b2',.5),Tend('b2')+.22],[0,T('b3')+.24,when('b3',.59)],[1,when('b3',.44),Tend('b3')]]);
    const q=page('b5','B2');
    q.replace('.head',[[T('b5')-.31,'母版　'+cm(a)],[when('b5',.48),'母版　'+cm(a)+'　→　'+cm(b)]]);
    const at=when('b5',.41);
    titleMove(q,titleAt(q),at,Tend('b5')+.11,a,b);
    q.reveal('.outline',at,at+.57);
    height(q,[[T('b5')-.32,[a,a]],[when('b5',.73),[b,a]]]);
    q.select(titleAt(q),T('b6')+.14,Tend('b6'));
    q.select(titleAt(q,1),T('b7')+.09,when('b7',.55));
    q.select(q.all('.hint')[1],when('b7',.53),Tend('b7')+.04);
    fx('blip',T('b2','一厘米'));fx('tick',T('b3','相等'));fx('whoosh',at,.57);fx('pop',T('b7','留在'));
    const r=page('b8',null,paper('两个版本，哪些文件变了？',`<div class="pick-list">
      <div><code>slide1.xml</code><span>第一页</span><strong>不变</strong></div>
      <div><code>slide2.xml</code><span>第二页</span><strong>不变</strong></div>
      <div><code>slideMaster1.xml</code><span>母版</span><strong>${cm(a)}　→　${cm(b)}</strong></div>
      </div>`));
    r.reveal('.pick-list>div',T('b8')-.18,T('b8')+.33,.88);
    r.reveal('.pick-list strong',when('b8',.59),when('b8',.84),1.13);
    r.select('.pick-list>div:last-child',when('b9',.52),Tend('b9')+.19);
    fx('tick',when('b9',.38));
  });
  scene('layout',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'A2');
    const rows=p.all('.rows>div');
    p.replace('.head',[[T('c1')-.38,'只移动版式里的标题框'],[T('c3'),'第一页会取哪个位置？'],[T('c4'),'从本页开始，逐层向上找']]);
    p.replace(rows[1].querySelector('b'),[[T('c1')-.41,'未指定'],[when('c2',.71),cm(c)]]);
    p.replace('.right .eyebrow',[[T('c1')-.3,'第一页　·　'+cm(b)],[T('c3'),'第一页　·　？'],[T('c5'),'第一页　·　'+cm(c)]]);
    titleMove(p,titleAt(p),T('c5')-.24,T('c5')+.79,b,c);
    p.select(rows[1],when('c1',.22),when('c1',.77));
    p.select(rows[2],T('c2')+.17,when('c2',.43));
    p.select(rows[1],when('c2',.62),Tend('c2')+.22);
    p.select('.right .eyebrow',T('c3')+.19,Tend('c3'));
    p.select(rows[0],T('c4')+.35,when('c4',.54));
    p.select(rows[1],when('c4',.52),Tend('c4')+.24);
    p.select(titleAt(p),when('c5',.4),Tend('c5'));
    fx('tick',T('c2','版式'));fx('blip',T('c4','两厘米'));fx('pop',T('c5')+.33);
    const q=page('c6','IN');
    titleAt(q).style.top=c*100/d.size[1]+'%';
    height(q,[[T('c6')-.35,[c,a]]]);
    q.find('.head').textContent='同一版式，本页仍能单独指定';
    q.pickRange('.slideTitle',[[1,when('c6',.29),when('c6',.78)],[0,T('c7')+.07,when('c7',.44)],[1,when('c7',.52),Tend('c7')]]);
    q.all('.eyebrow').forEach((el,i)=>q.replace(el,[[T('c7')+.4+i*1.62,i?'第二页　·　本页指定':'第一页　·　沿用版式']]));
    fx('tick',T('c7','哪一层'));
  });
  scene('close',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'A2');
    p.find('.head').textContent='标题在动，短线留在原处';
    p.find('.left').innerHTML=`<div class="pick-list"><div>标题框 <strong>${cm(a)}</strong></div>
      <div>橙色短线 <strong>${cm(d.rule)}</strong></div>
      <div>形状 <strong>矩形</strong></div></div>`;
    p.find('.right .eyebrow').textContent='第一页　/　距页顶';
    const line=p.find('.rule'), box=titleAt(p);
    p.focus(line,T('d1')+.21,Tend('d1')+.16,hot,'ring');
    p.select('.pick-list>div:nth-child(2)',when('d1',.38),Tend('d1')+.15);
    p.add(t=>{box.style.top=(glide(t,T('d2')-.17,T('d2')+.91,a,b)+glide(t,T('d2')+1.07,T('d2')+1.97,0,c-b))*100/d.size[1]+'%'});
    p.replace('.pick-list>div:first-child strong',[[T('d2')+.88,cm(b)],[T('d2')+1.96,cm(c)]]);
    p.select('.pick-list>div:nth-child(2)',T('d2')+2.19,Tend('d2')+.14);
    p.reveal('.pick-list>div:last-child',when('d3',.12),when('d3',.43));
    p.select('.pick-list>div:last-child',when('d3',.53),Tend('d3')+.16);
    p.replace('.head',[[T('d4'),'位置和大小直接写在本页']]);
    p.select('.right .eyebrow',when('d4',.4),Tend('d4'));
    fx('blip',T('d1','短线'));fx('tick',T('d2','九厘米'));fx('pop',T('d3','矩形'));
    const q=page('d5','IN');
    q.find('.head').textContent='标题的位置由谁决定？';
    titleAt(q).style.top=c*100/d.size[1]+'%';
    height(q,[[T('d5')-.38,[c,a]]]);
    q.select(titleAt(q,1),T('d5')+.33,when('d5',.74));
    q.replace(q.all('.eyebrow')[1],[[T('d6'),'第二页　·　本页指定']]);
    q.replace(q.all('.eyebrow')[0],[[when('d6',.5),'第一页　·　沿用版式']]);
    q.select(q.all('.hint')[1],T('d6'),when('d6',.46));
    q.select(q.all('.hint')[0],when('d6',.51),Tend('d6')+.14);
    fx('chime',T('d6','版式'),.55);
  });
  scene('end',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world)),p=page(0,'OUT');
    const [table,words,headline]=p.all('.reprise>div');
    p.replace('.head',[[T('e1')-.33,'读书会的汇报标题'],[T('e2'),'按下保存之后'],[T('e3'),'工作簿　→　工作表'],[T('e5'),'通知里的文字片段'],[T('e6'),'标题的文字和位置'],[T('e8'),'再打开文件时']]);
    p.reveal(table,T('e3')-.14,T('e3')+.51);
    p.reveal(words,T('e5')-.16,T('e5')+.6);
    p.reveal('.location span',when('e3',.29),when('e3',.51),.72);
    p.select('.location span',when('e3',.61),Tend('e3')+.08,'#086747');
    p.reveal('.words span',when('e5',.13),when('e5',.33),.79);
    const value=p.find('.reprise strong');
    p.add(t=>{
      const y=glide(t,T('e1'),T('e1')+.67,-130,-188)+glide(t,T('e3')-.29,T('e3')+.59,0,188);
      headline.style.translate=`0 ${y}px`;
      const k=curve(t,T('e8'),T('e8')+.69)*(1-curve(t,T('e9')+.17,T('e9')+1.42));
      value.style.opacity=1-k;
    });
    p.select(value,when('e1',.45),Tend('e1')+.05);
    p.select(value,when('e2',.49),Tend('e2')-.12);
    p.pickRange('.location span',[[0,T('e4')+.17,when('e4',.65),'#086747'],[1,when('e4',.39),Tend('e4'),'#086747']]);
    p.select('.words span:nth-child(2)',when('e5',.55),Tend('e5'),'#164fae');
    p.replace('.reprise>div:last-child p',[[T('e6')+.32,'当前页'],[T('e7')+.17,'版式　'+cm(c)],[T('e8'),'汇报标题']]);
    p.select(value,when('e6',.31),Tend('e6'));
    p.select('.reprise>div:last-child p',when('e7',.3),Tend('e7'));
    p.add(t=>{
      // 保持标题文字本身不变，用汇报页的实际位置差回放版式覆盖。
      value.style.translate='0 '+glide(t,T('e7')+.38,when('e7',.76),0,(c-b)*16)+'px';
    });
    p.select('.location span',when('e8',.14),when('e8',.55),'#086747');
    p.select('.words span',when('e8',.47),Tend('e8'),'#164fae');
    p.focus(value,T('e9')+.71,Tend('e9')+.42);
    p.add(t=>{
      const last=curve(t,T('e9')+.03,Tend('e9')-.15);
      value.style.clipPath=t<T('e9')||last===1?'none':'inset(0 '+((1-last)*100)+'% 0 0)';
    });
    for(const id of ['e1','e2','e3','e4','e5','e6','e7','e8','e9'])fx(id==='e9'?'chime':'tick',when(id,.42),.58);
  });
})();
