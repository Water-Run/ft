// 由仓库根目录调用。只使用系统编译器和仓库已有的 FFmpeg，无下载。
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const {FFMPEG}=require('../../tools/lib');
const root=path.resolve(__dirname,'../../..'), out=path.join(root,'out/airliners');
const from=key=>path.join(out,key);
fs.mkdirSync(out,{recursive:true});
const execute=(exe,args)=>execFileSync(exe,args,{cwd:root,stdio:'inherit',windowsHide:true});
const ff=(...args)=>execute(FFMPEG(),['-loglevel','error','-y',...args]);
const bin=from(process.platform==='win32'?'model.exe':'model');
const model=(...args)=>execute(bin,args.map(String));
function compile(){
  execute(process.env.CXX||'g++',['-O3','-std=c++17','-Wall','-Wextra',
    ...(process.env.AIRCRAFT_OMP==='0'?[]:['-fopenmp']),path.join(__dirname,'model.cpp'),'-o',bin]);
}
function still(source,target,size='1920x1800',filter='format=rgba'){
  ff('-f','rawvideo','-pix_fmt','rgba','-s',size,'-i',from(source+'.rgba'),'-vf',filter,
    '-frames:v','1','-compression_level','8',target);
}
function sheets(){
  model('sheet');
  for(const id of [737,747])ff('-f','image2','-c:v','rawvideo','-pixel_format','rgba','-video_size','1440x756',
    '-i',from(id+'-%d.rgba'),'-vf','scale=1024:538:flags=lanczos,tile=2x4:padding=6:color=white','-frames:v','1',from(id+'.png'));
}
const pad=(buf,n=0)=>Buffer.concat([buf,Buffer.alloc((4-buf.length%4)%4,n)]);
function pack(id){
  const title=id===737?'737-800':'747-400', names=['Fuselage','Flight deck','Starboard wing','Port wing','Fin','Horizontal tail','Landing gear','Fittings','Starboard inboard','Starboard outboard','Port inboard','Port outboard'];
  if(id===737){names[8]='Starboard engine';names[10]='Port engine';}
  const gltf={asset:{version:'2.0',generator:'ft • aircraft',copyright:'WaterRun/ft · GPL-3.0-or-later'},
    scene:0, scenes:[{nodes:[0]}],nodes:[{name:title,children:[]}],meshes:[],materials:[],images:[],textures:[{source:0}],
    buffers:[{byteLength:0}],bufferViews:[],accessors:[]};
  const chunks=[];
  function push(buf,attrs={}){
    const v=gltf.bufferViews.length;
    gltf.bufferViews.push({buffer:0,byteOffset:gltf.buffers[0].byteLength,byteLength:buf.length,...attrs});
    chunks.push(pad(buf));gltf.buffers[0].byteLength+=chunks.at(-1).length;
    return v;
  }
  function attr(view,offset,componentType,type,count,extra={}){
    return gltf.accessors.push({bufferView:view,byteOffset:offset,componentType,type,count,...extra})-1;
  }
  still(id+'-skin',from(id+'-skin.png'),'4096x1536','format=rgb24');
  gltf.images.push({mimeType:'image/png',bufferView:push(fs.readFileSync(from(id+'-skin.png')))});
  for(const textured of [false,true]){
    gltf.materials.push({name:textured?'Paint and windows':'Airframe finish',doubleSided:true,
      pbrMetallicRoughness:{metallicFactor:.16,roughnessFactor:.46,...(textured?{baseColorTexture:{index:0}}:{})}});
  }
  const mesh=fs.readFileSync(from(id+'.mesh')), groups=new Map();
  const conversion=Array.from({length:256},(_,i)=>Math.round(255*(i/255<=.04045?i/3294.6:((i/255+.055)/1.055)**2.4)));
  if(mesh.length%112)throw Error('网格字节不完整');
  for(let i=0;i<mesh.length;i+=112){
    const key=mesh.readUInt32LE(i);
    if(!groups.has(key))groups.set(key,{verts:[],index:[],map:new Map(),min:[1e8,1e8,1e8],max:[-1e8,-1e8,-1e8]});
    const g=groups.get(key);
    for(let j=0;j<3;j++){
      const p=i+4+36*j;
      const vert=mesh.subarray(p,p+36);
      for(let k=0;k<3;k++)vert[32+k]=conversion[vert[32+k]];
      const hash=vert.toString('latin1');
      if(!g.map.has(hash)){
        g.map.set(hash,g.verts.length);g.verts.push(vert);
        for(let k=0;k<3;k++){
          const v=vert.readFloatLE(4*k);
          if(!Number.isFinite(v))throw Error('顶点坐标有误');
          g.min[k]=Math.min(g.min[k],v);g.max[k]=Math.max(g.max[k],v);
        }
      }
      g.index.push(g.map.get(hash));
    }
  }
  const objects=new Map();
  for(const [key,g] of groups){
    const part=key>>1;
    if(!objects.has(part)){
      const node={name:names[part],mesh:gltf.meshes.length};
      gltf.nodes[0].children.push(gltf.nodes.push(node)-1);
      const obj={name:node.name,primitives:[]};objects.set(part,obj);gltf.meshes.push(obj);
    }
    const n=g.verts.length, view=push(Buffer.concat(g.verts),{byteStride:36,target:34962});
    const indices=push(Buffer.from(new Uint32Array(g.index).buffer),{target:34963});
    const attributes={POSITION:attr(view,0,5126,'VEC3',n,{min:g.min,max:g.max}),NORMAL:attr(view,12,5126,'VEC3',n),
      TEXCOORD_0:attr(view,24,5126,'VEC2',n),COLOR_0:attr(view,32,5121,'VEC4',n,{normalized:true})};
    objects.get(part).primitives.push({attributes,indices:attr(indices,0,5125,'SCALAR',g.index.length),material:key&1});
  }
  const header=pad(Buffer.from(JSON.stringify(gltf)),32),bytes=Buffer.concat(chunks);
  const words=xs=>Buffer.from(new Uint32Array(xs).buffer);
  const glb=Buffer.concat([words([0x46546c67,2,28+header.length+bytes.length,header.length,0x4e4f534a]),header,words([bytes.length,0x004e4942]),bytes]);
  if(glb.length!==glb.readUInt32LE(8)||bytes.length!==gltf.buffers[0].byteLength)throw Error('GLB 长度异常');
  console.log(title,objects.size,'assemblies',mesh.length/112,'triangles',glb.length,'bytes');
  fs.writeFileSync(from(title+'.glb'),glb);
}
const mode=process.argv[2]||'all';
if(!['all','models','viewer'].includes(mode))throw Error('build.cjs [all|models|viewer]');
if(mode!=='viewer')compile();
if(mode==='all'||mode==='models'){
  model('mesh');pack(737);pack(747);sheets();
}
if(mode!=='models'){
  const assets=['737-800','747-400'].map(key=>fs.readFileSync(from(key+'.glb')).toString('base64'));
  fs.writeFileSync(from('index.html'),fs.readFileSync(path.join(__dirname,'viewer.html'),'utf8')
    .replace('/*GLB*/[]',()=>JSON.stringify(assets)));
}
