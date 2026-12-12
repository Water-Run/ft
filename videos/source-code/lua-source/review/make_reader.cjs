// 在本片目录执行 node review/make_reader.cjs r7。读取本片渲染页中的导读与句号，
// 导读版和仓库逐帧播放器共用同一个 MP4，另存文件以免覆盖逐帧播放器。
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const lib = require('../../../../kit/tools/lib');
const round = process.argv[2];
if (!/^r[0-9]+(?:-fix)?$/.test(round || '')) throw Error('请给出预览轮次');
const dir = path.resolve(__dirname, '..');
if (lib.needVideo() !== dir) throw Error('请在本片目录执行');
const {L} = lib.layout('zh');

async function entries() {
  const {server, base} = await lib.startServer();
  try {
    const {browser,page,logs} = await lib.openPage(base, {lang:'zh'});
    try {
      const sections = await page.evaluate(() => Array.from(document.querySelectorAll('[data-read]'), el => [
        el.dataset.read, el.dataset.title,
        el.querySelector('.lesson-note').textContent,
        JSON.parse(el.dataset.excerpt).join('\n')
      ]));
      const source = await page.evaluate(() => DATA.counter.src);
      const line = n => source[n - 1].trim();
      if (logs.length || !sections.length) throw Error('无法读取讲解页 ' + logs.join(' '));
      return [
        ['o1','Lua 和宿主'], ['o4','运行 28 行 Lua','看左边的 print，和右边的输出对照。','$ lua 02_counter.lua'],
        ['o5','两次相加','第 16 行用同一个计数器先加 2，再加 3。',line(16)],
        ['o6','暂停','第 19 行交出 45，等下次继续。',line(19)],
        ['o7','恢复','从暂停处接着执行，第 20 行加 1 得到 46。',line(20)],
        ['o8','接住错误','第 26 行的 pcall 返回 false 和错误信息。',line(26)],
        ['o9','换版本运行'], ['o11','从输出到解释器'],
        ...sections, ['credits','制作与开源信息']
      ];
    } finally { await browser.close(); }
  } finally { server.close(); }
}

(async () => {
  const rows = await entries();
  const index = rows.map(([id,title,note,code], i) => {
    const c = L.cues[id], sc = L.scenes.find(s=>s.id===c.scene);
    const first = !i || L.cues[rows[i-1][0]].scene !== sc.id;
    // 浏览器把 seek 的秒数舍入到媒体时基。用毫秒精度，别把边界舍回上一节。
    const start = Math.round((first ? sc.start : Math.max(sc.start, c.start-0.16))*1000)/1000;
    if (i && start <= L.cues[rows[i-1][0]].start) throw Error('时间顺序错误 '+id);
    const end = i+1 === rows.length ? L.total : L.cues[rows[i+1][0]].start;
    const last = L.order.map(k=>L.cues[k]).filter(q=>q.scene===sc.id && !q.silent && q.start>=c.start && q.start<end).at(-1);
    // 听完末句，再回到换题前最后一张完整画面。续播时从原音频断点开始。
    const stop = Math.min(sc.end, (last?.end ?? sc.end) + 0.03);
    // 开场等源码滚稳或终端打印后再定格。普通段落避开下一段提前出现的图层。
    const margin = sc.id === 'open' ? 0.54 : 1.02;
    const still = Math.min(stop, (i+1<rows.length && L.cues[rows[i+1][0]].scene===sc.id ? end-margin : sc.end-0.5));
    return {id,title,note,code,chapter:sc.chap?.join('  ') || '开场',start,stop,still};
  });
  index.at(-1).chapter='片尾';
  const file = path.join(dir,'out','zh','preview-'+round+'-guide.html');
  const mp4 = path.join(dir,'out','zh','preview-'+round+'.mp4');
  const jpg = execFileSync(lib.FFMPEG(), ['-v','error','-ss',String(L.cues.o3.start + 1.8),'-i',mp4,
    '-frames:v','1','-q:v','2','-f','image2pipe','-c:v','mjpeg','-'], {windowsHide:true});
  const poster = 'data:image/jpeg;base64,' + jpg.toString('base64');
  const data = JSON.stringify({round,index,poster}).replace(/</g,'\\u003c');
  const template = fs.readFileSync(path.join(__dirname,'reader.html'),'utf8');
  fs.writeFileSync(file,template.replace('/*READER_DATA*/null',()=>data));
  console.log(round, index.length, '个可定位片段');
})().catch(e => { console.error(e); process.exitCode=1; });
