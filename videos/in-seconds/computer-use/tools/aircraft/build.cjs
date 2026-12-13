// 从本片或仓库根目录调用。只使用系统编译器和仓库已有的 FFmpeg，无下载。
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const {FFMPEG}=require('../../../../../kit/tools/lib');
const root=path.resolve(__dirname,'../..'), out=path.join(root,'out/aircraft');
const from=key=>path.join(out,key);
const full=path.join(root,'src/design');
fs.mkdirSync(out,{recursive:true});
const execute=(exe,args)=>execFileSync(exe,args,{cwd:root,stdio:'inherit',windowsHide:true});
const ff=(...args)=>execute(FFMPEG(),['-loglevel','error','-y',...args]);
const bin=from(process.platform==='win32'?'model.exe':'model');
const model=(...args)=>execute(bin,args.map(String));
function compile(){
  execute(process.env.CXX||'g++',['-O3','-std=c++17','-Wall','-Wextra',
    ...(process.env.AIRCRAFT_OMP==='0'?[]:['-fopenmp']),'-I',path.join(root,'../../../kit/models/airliners'),path.join(__dirname,'model.cpp'),'-o',bin]);
}
function still(source,target,size='1920x1800',filter='format=rgba'){
  ff('-f','rawvideo','-pix_fmt','rgba','-s',size,'-i',from(source+'.rgba'),'-vf',filter,
    '-frames:v','1','-compression_level','8',target);
}
function art(){
  model('scene',2);
  still('base',path.join(full,'airfield.png'),'1920x1800','format=rgb24');
  still('ink',path.join(full,'surface.png'));
  // 离线双击画板时，使用同源内嵌纹理使用户能继续撤销、读取像素。
  const uri='data:image/png;base64,'+fs.readFileSync(path.join(full,'surface.png')).toString('base64');
  fs.writeFileSync(path.join(full,'coat.js'),'// 由 build.cjs 从 surface.png 同步生成。\nconst COAT_URL = '+JSON.stringify(uri)+';\n');
  still('ground',path.join(full,'apron.png'),'3840x1800','scale=1920:900:flags=lanczos,format=rgb24');
  still('complete',from('airport-full.png'),'1920x1800','format=rgb24');
  still('complete',from('airport.png'),'1920x1800','scale=960:900:flags=lanczos,format=rgb24');
  const trace=JSON.parse(fs.readFileSync(from('path.json'),'utf8'));
  const recorded=JSON.parse(fs.readFileSync(path.join(root,'research/lab/wing.json'),'utf8'));
  if(JSON.stringify(trace)!==JSON.stringify(recorded))
    throw Error('机翼形状发生变化。核对 out/aircraft/path.json 和底画后更新 wing.json，重做两次实验和数据。');
}
function motion(){
  model('flight');
  const dest=path.join(full,'flight');
  fs.mkdirSync(dest,{recursive:true});
  const meta=JSON.parse(fs.readFileSync(from('flight.json'),'utf8'));
  fs.writeFileSync(path.join(dest,'track.js'),'// 三维轨迹由 tools/aircraft/build.cjs 生成。\nconst FLIGHT = '+JSON.stringify(meta)+';\n');
  for(let i=0;i<meta.frames.length/meta.count;i++){
    const w=meta.cols*meta.w,h=meta.count/meta.cols*meta.h;
    ff('-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i',from('motion'+i+'.rgba'),'-frames:v','1',
      '-c:v','libwebp','-lossless','0','-q:v','94','-compression_level','5',path.join(dest,i+'.webp'));
  }
}
compile();
if(!process.argv.includes('--motion-only'))art();
if(!process.argv.includes('--still-only'))motion();
