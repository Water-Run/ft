'use strict';
module.exports = function review(records) {
  const fs = require('node:fs'), path = require('node:path');
  const read = f => fs.readFileSync(f,'utf8');
  const template = read(path.join(__dirname,'review.html'));
  const data = records.map(({dir,slug,source,script,voices,music,frames,status})=>{
    const {estimate:l,content,hash}=source, {subject,brand,accent}=frames[0];
    const section=(md,name)=>md.split('\n## '+name+'\n')[1].split('\n## ')[0].trim().split(/\n\n+/);
    const readme=read(path.join(dir,'README.md')), brief=section(readme,'简报'), design=section(readme,'设计');
    const notes=section(read(path.join(dir,'review/NOTES.md')),'交审说明');
    const previous=notes.join('\n').match(/\[首稿\]\((script\.zh\.[a-f0-9]{64}\.md)\)/)?.[1];
    if(!previous) throw Error('缺少首稿链接 '+slug);
    const oldText=read(path.join(dir,'review',previous)).split('## 逐句校对')[1].split('## 多音字')[0];
    const was=new Set([...oldText.matchAll(/^\| [a-z]+\d+ \| (.+?) \|$/gm)].map(m=>m[1]));
    const marks=frames.map(({key,cue})=>({key,cue}));
    const chapters=content.scenes.filter(sc=>sc.id!=='credits').map(sc=>{
      const t=l.scenes.find(g=>g.id===sc.id);
      return {name: sc.chapter?.[1] || ({open:slug==='office-binary-formats'?'系列引子与本集问题':'本集开场',
        outro:'本集收束',end:'系列收场 · 回到读书会'})[sc.id] || sc.id,
        start:t.start,edge:['open','outro','close','end'].includes(sc.id),
        lines:sc.cues.filter(c=>!c.silent).map(c=>({...c,changed:!was.has(c.text)}))};
    });
    return {slug, hash, script, voices, music, frames:marks, duration:l.total, chapters,
      title:content.title, intro:brief[0], transition:brief[4], design:design[0], focus:notes[2], previous,
      name:subject, app:brand, accent, approved:status==='approved'};
  });
  records.forEach(({out},i)=>{
    fs.writeFileSync(path.join(out,'index.html'),template.replace('/*RECORDS*/',()=>JSON.stringify(data).replace(/</g,'\\u003c')).replace('/*INITIAL*/',String(i)));
  });
};
