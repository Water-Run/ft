'use strict';
module.exports = function frames({episode, source, log, render}) {
  const { content, estimate, source: script } = source;
  const palette = [
    ['#a43710', '#7f2c11', '#fce7d9', '#f8b68e'],
    ['#095ba7', '#133970', '#dfedfd', '#9dc9ff'],
    ['#086747', '#074d39', '#d8f3e8', '#7bceb6'],
    ['#164fae', '#123577', '#e1ecff', '#8cb6fc'],
    ['#a73719', '#822a17', '#fce2d8', '#f5a98a'],
  ][episode-1];
  const icon = (name, cls='') => `<img class="${cls}" src="../../research/_src/${name}.svg" alt="${name}">`;
  const label = (name, body, hint='') => `<section><p class="eyebrow">${name}</p><div class="slab">${body}</div>${hint?`<p class="hint">${hint}</p>`:''}</section>`;
  const stacked = rows => `<div class="rows">${rows.map(([name,value])=>`<div><small>${name}</small>${value}</div>`).join('')}</div>`;
  const grid = (rows,selected,formula='') => `<div class="paper"><div class="bar">报名<span>Excel</span></div>
    ${formula?`<div class="fx"><b>${selected}</b><i>fx</i><code>${formula}</code></div>`:''}
    <div class="matrix"><i></i><i>A</i><i>B</i>${rows.map(([a,b],i)=>`<i>${i+1}</i>
    <span class="${selected==='A'+(i+1)?'chosen':''}">${a}</span><span class="num ${selected==='B'+(i+1)?'chosen':''}">${b}</span>`).join('')}</div>
    <div class="tab">报名</div></div>`;
  const arrow = '<span class="arrow"></span>';
  const { subject, brand, badge, filename, title, art, contrast, pair, trace, compare, css='' } =
    render({d:log,grid,arrow,stacked,label,icon});
  const header = `<header>${icon(brand)}<strong>Office 底层原理</strong><small>0${episode}</small>
    <aside>${subject}<span>${[1,2,3,4,5].map(n=>`<i class="${episode===n?'now':''}"></i>`).join('')}</span></aside></header>`;
  const shot = (key, cls, html, cue) => {
    const caption = cue ? script.strip(estimate.cues[cue].cap) : '';
    return { key, cue, html:`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${content.title}</title>
      <link rel="stylesheet" href="frames.css"><style>:root{--brand:${palette[0]};--deep:${palette[1]};--tint:${palette[2]};--mid:${palette[3]}}${css}</style>
      <body class="${cls}">${header}${html}<div class="note">文件结构示意</div>${caption?`<footer class="caption">${caption}</footer>`:''}</body></html>` };
  };
  return [
    shot('A1','titleA',`<div class="band"></div><div class="splash"><p>${subject}</p>
      <h1>${title[0]}<br><em>${title[1]}</em></h1><div class="file">${filename}</div></div>
      <div class="art">${art}</div>${icon(badge,'badge')}`),
    shot('A2','trace',`<h2 class="head">${trace[0]}</h2><main class="main">${trace[1]}</main>`,trace[2]),
    shot('B1','titleB',`<h2>${contrast}</h2><div class="split">${pair.map(([a,b,c])=>
      `<div><p>${a}</p><b>${b}</b><small>${c}</small></div>`).join('')}</div>`),
    shot('B2','compare',`<h2 class="head">${compare[0]}</h2><main class="main">${compare[1]}</main>`,compare[2]),
  ];
};
