'use strict';
// 在各集 src 中生成独立的运行快照。原始商标只写本地忽略目录，读当前审稿版的真实数据与版式。
const path=require('node:path'),fs=require('node:fs');
const catalog=require('../../../../kit/tools/catalog'),review=require('../../../../kit/tools/script-review');
const series=path.resolve(__dirname,'../..');
const episodes=catalog.load().videos.filter(v=>v.series===path.basename(series));
const read=f=>fs.readFileSync(f,'utf8');
const asset=f=>read(path.join(__dirname,f));
for(const [index,entry] of episodes.entries()){
  if(process.argv[2] && process.argv[2]!==entry.slug)continue;
  const dir=path.join(series,entry.slug),src=path.join(dir,'src');
  const project=JSON.parse(read(path.join(dir,'project.json')));
  review.assertApproved(dir,project,['zh']);
  const source=review.snapshot(dir,project,'zh');
  require(path.join(src,'js/data.js'));
  const frames=require('./frames.cjs')({episode:index+1,source,log:globalThis.OFFICE,render:require(path.join(src,'design/frames.cjs'))});
  const blocks={};
  for(const {key,html} of frames){
    const [_,cls,body]=html.match(/<body class="([^"]+)">([\s\S]+?)<div class="note">/);
    blocks[key]={cls,body:body.replaceAll('../../research/_src/','local/')};
  }
  const save=(f,s)=>fs.writeFileSync(path.join(src,f),s.trim()+'\n');
  fs.mkdirSync(path.join(src,'local'),{recursive:true});
  for(const v of new Set(frames.map(f=>f.brand))){
    const file=v+'.svg', data=fs.readFileSync(path.join(dir,'research/_src',file));
    const hash=require('node:crypto').createHash('sha256').update(data).digest('hex');
    if(!read(path.join(dir,'research/MATERIALS.md')).includes(hash))throw Error('图标版本已变 '+file);
    fs.writeFileSync(path.join(src,'local',file),data);
  }
  save('js/config.js','// 来自第一集 tools/prepare.cjs、tools/film 和本集 src/design，重建后同步。\n'+
    `window.FILM=${JSON.stringify({episode:index+1,subject:frames[0].subject,blocks},null,2)};\n`+asset('film/config.js'));
  const theme=frames[0].html.match(/<style>([\s\S]*?)<\/style>/)[1];
  save('css/style.css','/* 由首集 tools/prepare.cjs 从联审版式和本集视觉源码生成。 */\n'+
    asset('frames.css').replaceAll('../../../../../assets/fonts/','/fonts/')+'\n'+theme+'\n'+asset('film/style.css')+(entry.slug==='excel-internals'?'\n.selected-part .fx i,.fx.selected-part i{color:white}':''));
  const html=read(path.join(src,'index.html'));
  save('index.html',html.split('<script src="js/config.js">')[0].split('<script src="js/data.js">')[0]+[
    'data','config','engine','util','scenes/story','scenes/s9_credits','boot',
  ].map(name=>`<script src="js/${name}.js"></script>`).join('\n')+'\n</body>\n</html>');
  save('js/scenes/s9_credits.js',asset('film/credits.js'));
  save('cover.html',asset('film/cover.html'));
  console.log(entry.slug,source.hash.slice(0,8));
}
