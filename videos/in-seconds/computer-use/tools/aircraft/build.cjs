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
  // 片名卡增加一个能看清四个进气口的斜前视角。画板主图始终用同一对机位。
  model('scene',2,69,-11.7,-13.4,174,-12.8,1.75,127,.906);
  still('complete',path.join(full,'apron-front.png'),'1920x1800','crop=1920:812:0:928,format=rgb24');
  model('scene',2);
  still('base',path.join(full,'airfield.png'),'1920x1800','format=rgb24');
  still('ink',path.join(full,'surface.png'));
  still('complete',from('airport.png'),'1920x1800','format=rgb24');
  const trace=JSON.parse(fs.readFileSync(from('path.json'),'utf8'));
  const recorded=JSON.parse(fs.readFileSync(path.join(root,'research/lab/wing.json'),'utf8'));
  if(JSON.stringify(trace)!==JSON.stringify(recorded))
    throw Error('机翼形状发生变化。核对 out/aircraft/path.json 和底画后更新 wing.json，重做两次实验和数据。');
}
compile();
art();
