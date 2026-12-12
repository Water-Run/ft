(function packages(){
  'use strict';
  const {shoot,paper,term,when,curve,glide,fx}=Film;
  const {original:a,broken:b,fixed:c,entry,types}=OFFICE;
  const leaf=p=>p.split('/').at(-1);
  const file=p=>`<div class="xml-page"><em>&lt;/&gt;</em><code>${p}</code></div>`;
  const row=(name,value)=>`<div><span>${name}</span><code>${value}</code></div>`;
  scene('open',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,'IN');
    p.reveal('.wrap-name',.13,.73,0,-55,0);
    p.wipeIn('.wrap-name strong',T('o1','找不到'),T('o1','报名')+.51);
    p.reveal('.list',T('o1','报名')+.31,Tend('o1')+.19,0,64,0);
    p.reveal('.xml-page',T('o2')-.12,T('o2')+.51,.58,30,0);
    p.select('.wrap-name strong',T('o2','看到')-.22,T('o3'));
    p.pickRange('.xml-page',[0,1,2,3].map(i=>[i,T('o3')+.61*i,T('o3')+.61*(i+1)]));
    fx('pop',T('o1','报名'));fx('tick',T('o2','名单'));fx('blip',T('o3','报名'));
    const q=page('o4','A1');
    q.reveal('.archive',T('o4')-.2,T('o4')+.65,0,54,0);
    q.wipeIn('h1',T('o4')+.73,Tend('o4')-.06);
    q.reveal('.file',when('o4',.46),Tend('o4'));
    const leaves=q.all('.archive>g').slice(0,3);
    leaves.forEach((o,i)=>{
      const start=T('o5')+.35+i*.99;
      q.add(t=>{
        const f=curve(t,start,start+.92);
        o.style.translate=`0px ${(1-f)*(276-i*108)}px`;
        o.style.opacity=f;
      });
      fx('tick',start+.21,.49,i*.28-.3);
    });
    const zipper=q.find('.archive>g:last-of-type');
    q.add(t=>{zipper.style.translate=`${glide(t,T('o6'),Tend('o6'),-278,0)}px ${glide(t,T('o6'),Tend('o6'),19,0)}px`});
    q.wipeIn('.ziplabel',T('o6','ZIP')-.08,Tend('o6'));
    fx('drive',T('o6','ZIP'),.42);
    q.focus('.archive>g:nth-of-type(3) text',when('o7',.02),when('o7',.57));
    q.replace('.splash .file',[[T('o7','内部'),leaf(a.path)],[when('o7',.6),a.tab+'　/　？']]);
    q.select('.splash .file',when('o7',.18),when('o7',.64));
    q.timed(leaves[2],when('o7',.35),when('o7',.75),(el,k,t)=>{
      if(t>=T('o7'))el.style.translate=`${43*k}px 0px`;
    });
    fx('tick',when('o7',.6));
  });
  scene('entry',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,null,paper('表名和格子分开保存',`<div class="stage-pair">
      <div class="artifact">${file(leaf(a.main))}<p style="margin-top:33px">工作簿里的表名</p><strong>${a.tab}</strong></div>
      <div class="artifact">${file(leaf(a.path))}<p style="margin-top:33px">工作表里的单元格</p><strong>A1</strong></div></div>
      <div style="margin-top:13px;width:1200px">${term('部件','包里单独存放的一份内容')}</div>`),'package');
    p.reveal('.artifact',T('a1')-.21,T('a1')+.44,T('a2')-T('a1'),0,36);
    p.reveal('.artifact>strong',when('a1',.44),when('a1',.73),T('a2')-T('a1')-.37);
    p.pickRange('.xml-page',[[0,T('a3'),when('a3',.35)],[1,when('a3',.35),when('a3',.7)]]);
    p.wipeIn('.gloss',when('a3',.48),Tend('a3')-.14);
    p.replace('.head',[[T('a4'),'认出“报名”的两条线索']]);
    p.select('.artifact:first-child strong',when('a4',.39),Tend('a4'));
    fx('tick',T('a1','表名'));fx('tick',T('a2'));fx('chime',T('a3','部件'),.56);
    const q=page('a5',null,paper('这份文件装的是什么？',`<div class="pick-list">
      ${row('内容类型表',types)}${row('登记的路径',a.declared)}${row('类型','工作表')}</div>
      <div style="margin-top:35px">${term('关系','从文件包或某个部件指向目标的链接')}</div>`),'package');
    q.reveal('.pick-list>div',T('a5')-.13,T('a5')+.41,1.52,0,28);
    q.wipeIn('.pick-list>div:nth-child(2) code',T('a6')-.14,when('a6',.46));
    q.select('.pick-list>div:nth-child(3)',when('a6',.52),Tend('a6')+.27);
    q.replace('.head',[[T('a7'),'这就是“报名”吗？'],[T('a9'),'工作簿指向了谁？']]);
    q.replace('.pick-list>div:last-child code',[[T('a7')+.6,'工作表　·　表名未知']]);
    q.select('.pick-list>div:first-child',T('a8'),when('a8',.59));
    q.select('.pick-list>div:last-child',when('a8',.56),T('a9'));
    q.wipeIn('.gloss',T('a9','指向'),Tend('a9')-.08);
    q.select('.gloss strong',when('a9',.67),Tend('a9')+.15);
    fx('tick',T('a5','内容'));fx('pop',T('a7'));fx('blip',T('a9','关系'));
  });
  scene('sheet',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,'A2');
    const [top,bottom]=p.all('.hop');
    p.reveal(top,T('b1')-.24,T('b1')+.34);
    p.wipeIn('.hop:first-child svg',when('b1',.25),when('b1',.55));
    p.reveal('.hop:first-child .target',when('b1',.51),when('b1',.78),0,70,0);
    p.select('.hop:first-child .xml-page',when('b2',.09),Tend('b2')+.2);
    const detail=h('div','artifact',p.el,`<p>工作簿中的工作表</p><div style="display:flex;gap:75px;align-items:center"><b style="font-size:76px">${a.tab}</b><code class="stamp" style="font-size:60px">${a.rid}</code></div>`);
    Object.assign(detail.style,{position:'absolute',left:'112px',right:'112px',top:'603px'});
    p.reveal(detail,T('b3')-.14,T('b3')+.56);
    p.reveal('.artifact b',T('b3','表名')-.42,T('b3','报名')+.18);
    p.select('.hop:first-child .xml-page',when('b3',.57),when('b4',.29));
    p.select('.artifact b',T('b3','报名')-.19,when('b4',.29));
    p.wipeIn('.stamp',when('b4',.12),when('b4',.52));
    p.select('.stamp',when('b4',.61),when('b6',.11));
    p.select('.hop:first-child>div:first-child code',when('b5',.26),Tend('b5')+.18);
    p.select('.hop:first-child .xml-page',when('b6',.27),Tend('b6')+.25);
    p.leave(detail,T('b7')-.29,T('b7')+.03);
    p.reveal(bottom,T('b7'),T('b7')+.5,0,-36,0);
    p.wipeIn('.hop:last-child svg',when('b8',.42),Tend('b8'));
    p.reveal('.hop:last-child .target',T('b9')-.22,when('b9',.34),0,54,0);
    p.pickRange('.hop:last-child>div:first-child code',[[0,T('b7')+.56,Tend('b7')],[0,T('b9'),when('b9',.47)]]);
    p.replace('.head',[[T('b1')-.3,'从包的入口找到工作簿'],[T('b3'),'表名　'+a.tab],[T('b5'),'同一个编号，查哪份关系列表？'],[T('b8'),a.rels],[T('b10'),'从工作簿所在的目录出发']]);
    p.select('.hop:last-child .target .xml-page',when('b9',.47),Tend('b9'));
    p.replace('.hop:last-child .target code',[[T('b10'),a.target],[when('b10',.46),a.path]]);
    p.select('.hop:first-child .xml-page',T('b10')+.12,when('b10',.53));
    p.focus('.hop:last-child .target code',when('b10',.48),Tend('b11'));
    p.select('.hop:last-child .target .xml-page',T('b11'),Tend('b11')+.24);
    for(const [id,n] of [['b1','tick'],['b3','pop'],['b4','tick'],['b5','blip'],['b7','tick'],['b9','chime'],['b11','pop']])fx(n,when(id,.31),.58);
  });
  scene('rename',ctx=>{
    const page=shoot(ctx,world=>makeCamera(world));
    const p=page(0,null,paper('工作表文件改名',`<div class="pick-list">
      ${row('工作表文件',leaf(a.path))}${row('内容类型表',leaf(a.declared))}${row('关系的目标',leaf(a.target))}
      ${row('表名',a.tab)}</div>`),'package');
    const vals=p.all('.pick-list code');
    p.pickRange('.pick-list>div',[[0,when('c1',.13),when('c1',.54)],[1,T('c2'),when('c2',.52)],[3,T('c3'),when('c3',.44)],[2,when('c3',.44),Tend('c3')+.12,'#913911']]);
    p.replace(vals[0],[[when('c1',.52),leaf(c.path)]]);
    p.replace(vals[1],[[when('c2',.5),leaf(b.declared)]]);
    p.focus(vals[0],when('c1',.53),Tend('c1'));
    fx('key',when('c1',.52));fx('blip',when('c2',.5));fx('tick',when('c3',.4));
    const q=page('c4','B2');
    q.reveal('.ok',T('c5')-.12,T('c5')+.55,0,60,0);
    q.reveal('.miss .wire',when('c4',.36),when('c4',.62));
    q.select('.miss>code',when('c4',.59),Tend('c4')+.24,'#913911');
    q.reveal('.ok .wire',when('c5',.37),when('c5',.74));
    q.select('.ok>code',when('c5',.61),Tend('c5')+.17);
    fx('error',when('c4',.55),.42);fx('pop',when('c5',.61));
    const r=page('c6','OUT');
    r.reveal('.route-end>div:first-child strong',T('c6','打开'),T('c6','表名'));
    r.select('.route-end>div:first-child strong',T('c6','表名')+.03,Tend('c6')+.07);
    r.wipeIn('.route-end>b',when('c6',.15),when('c6',.39),1.98);
    r.reveal('.route-end>div:last-child',T('c7')-.22,T('c7')+.45);
    r.select('.route-end>div:last-child strong',T('c7','蓝厅')-.16,Tend('c7')+.19);
    r.select('.xml-page',when('c8',.08),when('c8',.54));
    r.select('.route-end>div:first-child code',when('c8',.54),Tend('c8')+.19);
    fx('chime',T('c7','蓝厅'));fx('tick',T('c8','关系'));
  });
  scene('outro',ctx=>{
    const p=shoot(ctx,world=>makeCamera(world))(0,'OUT');
    p.replace('.head',[[T('d1')-.33,'从“报名”读到“蓝厅”']]);
    p.select('.route-end>div:first-child strong',T('d1','报名')-.26,Tend('d1')+.05);
    p.select('.route-end>div:first-child code',T('d2'),when('d2',.52));
    p.select('.xml-page',when('d2',.53),Tend('d2')+.1);
    p.select('.route-end>div:last-child strong',T('d3')+.16,Tend('d3')+.42);
    fx('tick',T('d2','关系'));fx('chime',T('d3','蓝厅'));
  });
})();
