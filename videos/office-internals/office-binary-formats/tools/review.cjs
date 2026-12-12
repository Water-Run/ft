'use strict';
module.exports = function review(records) {
  const fs = require('node:fs'), path = require('node:path');
  const read = f => fs.readFileSync(f,'utf8');
  const template = read(path.join(__dirname,'review.html'));
  const data = records.map(({dir,slug,source,script,voices,music,frames})=>{
    const {estimate:l,content,hash}=source, css=frames[0].html;
    const brief=read(path.join(dir,'README.md')).split('\n## 简报\n')[1].trim().split('\n\n');
    const design=read(path.join(dir,'README.md')).split('\n## 设计\n')[1].trim().split('\n\n');
    const notes=read(path.join(dir,'review/NOTES.md')).split('## 交审说明')[1].trim().split('\n\n');
    const marks=frames.map(({key,cue})=>({key,cue}));
    const chapters=content.scenes.filter(sc=>sc.id!=='credits').map(sc=>{
      const t=l.scenes.find(g=>g.id===sc.id);
      return {name: sc.chapter?.[1] || ({open:'开场',bridge:'接下来的问题',end:'回到读书会'})[sc.id] || sc.id,
        start:t.start,lines:sc.cues.filter(c=>!c.silent)};
    });
    return {slug, hash, script, voices, music, frames:marks, duration:l.total, chapters,
      title:content.title, intro:brief[0], transition:brief[4], design:design[0], focus:notes[2],
      name:css.match(/<aside>([^<]+)/)[1], app:css.match(/_src\/(\w+)\.svg/)[1],
      accent:css.match(/--brand:(#[a-f0-9]+)/)[1]};
  });
  records.forEach(({out},i)=>{
    fs.writeFileSync(path.join(out,'index.html'),template.replace('/*RECORDS*/',()=>JSON.stringify(data).replace(/</g,'\\u003c')).replace('/*INITIAL*/',String(i)));
  });
};
