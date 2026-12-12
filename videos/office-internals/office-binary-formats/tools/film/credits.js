scene('credits',ctx=>{
  const c=PROJECT.credits, start=ctx.s.start;
  const item=(k,v,cls='')=>`<div class="credit-line"><strong>${esc(k)}</strong><span class="${cls}">${esc(v)}</span></div>`;
  const panel=Film.shoot(ctx,world=>makeCamera(world));
  const art=panel(start,null,`<div class="identity">${Film.header.match(/<img[^>]+>/)[0]}Office 底层原理　0${FILM.episode}</div>
    <div class="credit-title">${esc(PROJECT.titles.zh)}</div>
    ${item('策划',c.planner)}
    ${c.models.map(m=>item(m.name,m.roles.join(' · '),'job-list')).join('')}
    ${c.services.map(m=>item(m.name,m.roles.join(' · '))).join('')}
    ${item('开源视频',PROJECT.license,'license')}
    ${item('源码',c.repository.replace(/^https:\/\//,''))}`,'endroll');
  art.reveal('.credit-title',start+.21,start+1,0,-30,0);
  art.reveal('.credit-line',start+.88,start+1.52,1.14,0,24);
  art.wipeIn(art.all('.credit-line span').at(-1),start+6,start+7.47);
  if(FILM.episode===4)art.focus('.credit-line:nth-last-child(2) span',start+6.7,start+8.67,'#c7deff');
  Film.fx('chime',start+.34,.66);
});
