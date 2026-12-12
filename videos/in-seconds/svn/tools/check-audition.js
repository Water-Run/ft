// 本地审片页的浏览器实测。使用临时档案，不写系统剪贴板或审稿人的选择。
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const {openPage}=require('../../../../kit/tools/lib');

async function test(){
  const file=pathToFileURL(path.join(root,'out','audition','index.html')).href;
  const {browser,page,logs}=await openPage(file,{url:'#',ready:false,width:1440,height:950});
  const shots=path.join(root,'shots','audition');
  fs.mkdirSync(shots,{recursive:true});
  try{
    const screen = async (width,height,name) => {
      await page.setViewport({width,height});
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(shots,name+'.png'),fullPage:true});
      const result=await page.evaluate(()=>({
        width:document.documentElement.scrollWidth,
        overflow:[...document.querySelectorAll('.audio-row,.part,footer,.direction,nav,.hero')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className),
        images:[...document.querySelectorAll('figure img')].filter(n=>n.naturalWidth===1920 && n.naturalHeight===1080).length,
        cues:document.querySelectorAll('.id').length
      }));
      console.log(name, result);
      assert.equal(result.width,width);
      assert.deepEqual(result.overflow,[]);
      assert.equal(result.images,6);
      assert.equal(result.cues,24);
    };
    await screen(1440,950,'desktop');
    await screen(390,844,'mobile');
    await screen(320,780,'narrow');
    await page.setViewport({width:1366,height:900});
    await page.click('#numbers');
    assert.equal(await page.$eval('.id',n=>n.offsetWidth),0);
    await page.click('#numbers');
    await page.click('.id');
    assert.equal(await page.$eval('#notes',n=>n.value.trim()),'o1');
    const urls=await page.$$eval('a[href]',links=>links.map(a=>a.href));
    for(const url of urls.filter(u=>!u.includes('#')))assert.ok(fs.existsSync(new URL(url)),url);
    const texts = await page.$$eval('.part p',nodes=>nodes.slice(0,-1).map(p=>[...p.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent)));
    const {SCRIPT}=require('../src/js/script');
    assert.deepEqual(texts,SCRIPT.slice(0,-1).map(sc=>sc.cues.map(c=>c[1])));
    await page.click('figure button');
    for (const name of ['A1','A2','A3','B1','B2','B3']){
      await page.$eval('#large',n=>n.decode());
      assert.equal(await page.$eval('#large',n=>n.alt.slice(0,2)),name);
      await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#zoom',d=>d.open),false);
    for(const id of ['V1','V2','V3','V4','V5','M1','M2','M3']){
      await page.click('#solo'+id);
      await page.waitForFunction(key=>player.src.endsWith(key.toLowerCase()+'.mp3') && !player.paused && player.currentTime>.08,{timeout:4500},id);
      console.log(id, await page.$eval('#player',a=>a.duration));
      await page.click('#solo'+id);
      assert.ok(await page.$eval('#player',a=>a.paused));
    }
    for(const v of ['V1','V2','V3','V4','V5']) {
      await page.click('input[value='+v+']');
      for(const m of ['M1','M2','M3']){
        await page.click('input[value='+m+']');
        await page.click('#mix');
        await page.waitForFunction((voice,music)=>player.src.endsWith(voice+'.mp3') && bed.src.endsWith(music+'.mp3') &&
          !bed.paused && !player.paused && bed.currentTime>.08 && player.currentTime>.08 &&
          Math.abs(bed.currentTime-player.currentTime)<.15,{timeout:4000},v.toLowerCase(),m.toLowerCase());
        await page.evaluate(()=>{player.currentTime=4;});
        await page.waitForFunction(()=>bed.currentTime>3.9 && Math.abs(player.currentTime-bed.currentTime)<.15,{timeout:2500});
        await page.evaluate(()=>player.pause());
        await page.waitForFunction(()=>bed.paused,{timeout:2000});
      }
    }
    await page.click('input[value=B]');
    await page.reload();
    const selection=await page.$eval('#selection',n=>n.textContent);
    assert.ok(/B.*V5.*M3/.test(selection));
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.output=s}}}));
    await page.click('#copy');
    assert.ok(await page.evaluate(()=>output.endsWith('o1　') && output.includes('V5') && !output.includes('确认')));
    await page.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('unavailable'))});
    await page.click('#copy');
    assert.ok(await page.evaluate(()=> !document.querySelector('#fallback').hidden && document.querySelector('#fallback').value===output));
    assert.deepEqual(logs,[]);
    console.log('文案、资源链接、6 张静帧、8 段单听、15 种合听与跳转、保存、复制文本及手动回退均已核对');
  } finally {await browser.close();}
}
test().catch(e=>{console.error(e);process.exitCode=1;});
