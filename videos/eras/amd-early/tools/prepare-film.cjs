// 实物图只缓存浏览器需要的分辨率。保留 Commons 记录及原图哈希。
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process');
const {FFMPEG}=require('../../../../kit/tools/lib');
process.chdir(path.resolve(__dirname,'..'));
fs.mkdirSync('src/media',{recursive:true});
for(const [id,name,author,license,label,sha] of require('../research/photos.json')){
 const f=path.join('research/_src',name);
 if(crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==sha)throw Error(name);
 cp.execFileSync(FFMPEG(),['-v','error','-y','-i',f,'-vf',"scale=w='min(2080,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease",'-frames:v','1','-q:v','2','src/media/'+id+'.jpg']);
}
fs.writeFileSync('src/media/photos.js','window.ALBUM='+JSON.stringify(require('../research/photos.json').map(([id,,author,license,label])=>({id,author,license,label})))+';\n');
