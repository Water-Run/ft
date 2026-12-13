// 检查同一帧能否在往返跳转时复现，以及跨 WebP 图集时飞机是否丢帧。
// 在本机项目环境中运行 node tools/check-flight.cjs .，不需要重配音或重建几何。
const {startServer,openPage,fs,path}=require('../../../../kit/tools/lib');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
async function check(){
  fs.mkdirSync(path.join(root,'out/lab'),{recursive:true});
  const {server,base}=await startServer();
  try{
    const {browser,page,logs}=await openPage(base,{lang:'zh',scale:.5});
    try{
      const report=await page.evaluate(()=>{
        const {frames,count,cols,w,h}=FLIGHT;
        const landing=frames.length/2;
        const gaps=[];
        for(const [a,b] of [[0,landing],[landing,frames.length]]){
          for(let n=a+1;n<b;n++){
            const d=frames[n][0]-frames[n-1][0],rise=frames[n-1][1]-frames[n][1];
            if(d<1||rise<0)gaps.push(n);
          }
        }
        return {gaps,join:[frames[0],frames.at(-1)],sheets:frames.length/count,cols,w,h};
      });
      assert.deepEqual(report.gaps,[]);
      assert.deepEqual(report.join[0],report.join[1]);
      for(let i=0;i<report.sheets;i++)assert.ok(fs.statSync(path.join(root,'src/design/flight',i+'.webp')).size>0);
      const frame=async t=>{
        await page.evaluate(t=>window.seek(t),t);
        const data=await page.screenshot({type:'png'});
        fs.writeFileSync(path.join(root,'out/lab/probe-'+t+'-'+(side?1:0)+'.png'),data);
        return createHash('sha256').update(data).digest('hex');
      };
      const edge=[.75,.8,1.56,1.6,2.36,2.4,3.15,40.1,56.3,80.4,87.5,100.2,115.68,116.43,116.47,117.27,117.98];
      let side=false;
      const hashes=[];
      for(const t of edge)hashes.push(await frame(t));
      assert.equal(new Set(hashes.slice(0,7)).size,7);
      side=true;
      const issues=[];
      for(let i=edge.length-1;i>=0;i--){
        if(await frame(edge[i])!==hashes[i])issues.push(edge[i]);
      }
      assert.deepEqual(issues,[],'往返截图不同，按秒数检查 out/lab 下的 probe 图片。');
      assert.deepEqual(logs,[]);
      console.log(report.sheets+' 张图集，进出场轨迹与停格锚点一致，'+edge.length+' 个时间点往返像素一致');
    }finally{await browser.close();}
  }finally{server.close();}
}
check().catch(e=>{console.error(e);process.exitCode=1;});
