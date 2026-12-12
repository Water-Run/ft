// 本地静态模型检查，不访问桌面。先校验 GLB 的物理尺度和逐组件索引，再核对离线查看页的各机位。
const {openPage}=require('../../tools/lib');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const out=path.resolve(__dirname,'../../../out/airliners');
for (const [name,l,h,w,num] of [['737-800',39.47,12.55,35.8,2],['747-400',70.66,19.41,64.42,4]]) {
  const bytes=fs.readFileSync(path.join(out,name+'.glb'));
  assert.equal(bytes.readUInt32LE(0),0x46546c67);assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,20+len));
  assert.equal(doc.buffers[0].byteLength+len+28,bytes.length);
  const binary=bytes.subarray(len+28), mins=[Infinity,Infinity,Infinity],maxs=mins.map(x=>-x);
  assert.equal(doc.meshes.filter(m=>/^(Port|Starboard) (engine|inboard|outboard)$/.test(m.name)).length,num);
  for(const v of doc.bufferViews)assert.ok(v.byteOffset+v.byteLength<=binary.length);
  for(const mesh of doc.meshes)for(const p of mesh.primitives){
    const pos=doc.accessors[p.attributes.POSITION],iv=doc.accessors[p.indices],idx=doc.bufferViews[iv.bufferView];
    const view=doc.bufferViews[pos.bufferView];
    assert.equal(iv.count%3,0);
    for(let i=0;i<iv.count;i++)assert.ok(binary.readUInt32LE(idx.byteOffset+i*4)<pos.count);
    for(let i=0;i<pos.count;i++){
      const offset=view.byteOffset+i*view.byteStride;
      let length=0;
      for(let k=0;k<3;k++){
        const q=binary.readFloatLE(offset+k*4);
        assert.ok(Number.isFinite(q));
        length+=binary.readFloatLE(offset+12+k*4)**2;
        mins[k]=Math.min(mins[k],q);maxs[k]=Math.max(maxs[k],q);
      }
      assert.ok(Math.abs(length-1)<.0001);
    }
  }
  const bounds=maxs.map((x,k)=>+(x-mins[k]).toFixed(3));
  console.log(name,'长 / 高 / 翼展（米）',bounds,'发动机',num);
  for(const [i,d] of [l,h,w].entries())assert.ok(Math.abs(bounds[i]-d)<.06);
}
async function run(){
  const {page,browser,logs}=await openPage(pathToFileURL(path.join(out,'index.html')).href,{url:'#model',ready:false,lang:'zh',width:1260,height:790});
  try{
    const ready=await page.evaluate(()=>window.ready);assert.equal(ready,0);
    for(let id=0;id<2;id++){
      for(let i=0;i<9;i++){
        const got=await page.evaluate(([id,i])=>{select(id);orient(i);return [gl.getError(),model.groups.length]},[id,i]);
        assert.equal(got[0],0);assert.ok(got[1]>=10);
        if([0,2,8].includes(i))await page.screenshot({path:path.join(out,'audit-'+id+'-'+i+'.png')});
      }
    }
    console.log('两架飞机共 18 个机位，WebGL 绘制通过。');
    for(const msg of logs)if(!msg.includes('WebGL')&&!msg.includes('ReadPixels'))throw Error(msg);
  } finally {await browser.close()}
}
if(!process.argv.includes('--mesh-only'))run().catch(e=>{console.error(e);process.exitCode=1});
