// 生成无句号编号的三期通读稿。正文仅来自 script.js，正式哈希取仓库导出工具。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {snapshot}=require('../../../../kit/tools/script-review');
const base=path.resolve(__dirname,'..'), out=path.join(base,'out/audition');
const dirs=['amd-early','amd-bulldozer-era','amd-ryzen'].map(k=>path.resolve(base,'..',k));
function collect(){
 return dirs.map(d=>{
  const project=JSON.parse(fs.readFileSync(path.join(d,'project.json'))),snap=snapshot(d,project,'zh');
  const approval=JSON.parse(fs.readFileSync(path.join(d,'review/approval.json'))).languages.zh;
  assert.equal(approval.content_sha256,snap.hash);
  const {estimate:l,hash,source}=snap;const sections=source.SCRIPT.filter(s=>s.id!=='credits').map((s,i)=>{
   const groups=[];for(const [id,cap,opts] of s.cues){
    if(!cap)continue;
    assert.ok(l.cues[id].d<=project.check.max_cue_seconds);
    assert.ok(cap.replace(/[^\x00-\x7f]/g,'ee').length/2<=project.check.caption_width.zh);
    if(opts.paragraph||!groups.length)groups.push([]);
    groups.at(-1).push({id,text:cap,at:l.cues[id].start});
   }
   return {id:s.id,title:s.chap?.[1]||(i===0?'序幕':'尾声'),at:l.scenes[i].start,groups};
  });
  return {dir:d,meta:project.trilogy,project,title:project.titles.zh,hash,sections,total:l.total};
 });
}
const plain=sec=>sec.groups.map(g=>g.map(c=>c.text).join('')).join('\n\n');
function write(){
 const v=collect();fs.mkdirSync(out,{recursive:true});
 const manuscript=v.map(f=>'# '+f.title+'\n\n'+f.sections.map(plain).join('\n\n')).join('\n\n---\n\n')+'\n';
 fs.writeFileSync(path.join(out,'AMD-三期连读稿.md'),manuscript);
 const cuts=v.slice(1).map((f,i)=>'## '+v[i].meta.label+' → '+f.meta.label+'\n\n'+plain(v[i].sections.at(-1))+'\n\n---\n\n'+plain(f.sections[0])+'\n\n'+plain(f.sections[1]));
 fs.writeFileSync(path.join(out,'AMD-两处接续.md'),cuts.join('\n\n')+'\n');
 for(const f of v)console.log(f.hash,f.sections.flatMap(s=>s.groups.flat()).length,Math.round(f.total));
}
if(require.main===module)write();
module.exports={base,out,dirs,collect,plain};
