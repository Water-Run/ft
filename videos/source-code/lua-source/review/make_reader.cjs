// 在本片目录执行 node review/make_reader.cjs r6。读取本片渲染页中的导读与句号，
// 建一个可以离线打开的分节播放器。生成的 HTML 和同名 MP4 放在一起。
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const lib = require('../../../../kit/tools/lib');
const round = process.argv[2];
if (!/^r[0-9]+$/.test(round || '')) throw Error('请给出预览轮次');
const dir = path.resolve(__dirname, '..');
if (lib.needVideo() !== dir) throw Error('请在本片目录执行');
const {L} = lib.layout('zh');

async function entries() {
  const {server, base} = await lib.startServer();
  try {
    const {browser,page,logs} = await lib.openPage(base, {lang:'zh'});
    try {
      const sections = await page.evaluate(() => Array.from(document.querySelectorAll('[data-read]'), el => [
        el.dataset.read, el.querySelector('.lesson-title').textContent,
        el.querySelector('.lesson-note').textContent,
        Array.from(el.querySelectorAll('.read-paper .row'), row => row.querySelector('.tx')?.textContent || row.textContent).join('\n')
      ]));
      if (logs.length || !sections.length) throw Error('无法读取讲解页 ' + logs.join(' '));
      return [
        ['o1','Lua 和宿主'], ['o4','四行输出，四个动作'], ['o11','从输出到解释器'],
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
    const still = Math.min(stop, (i+1<rows.length && L.cues[rows[i+1][0]].scene===sc.id ? end-1.02 : sc.end-0.5));
    return {id,title,note,code,chapter:sc.chap?.join('  ') || '开场',start,stop,still};
  });
  index.at(-1).chapter='片尾';
  const file = path.join(dir,'out','zh','preview-'+round+'.html');
  const mp4 = path.join(dir,'out','zh','preview-'+round+'.mp4');
  const jpg = execFileSync(lib.FFMPEG(), ['-v','error','-ss',String(L.cues.o3.start + 1.8),'-i',mp4,
    '-frames:v','1','-q:v','2','-f','image2pipe','-c:v','mjpeg','-'], {windowsHide:true});
  const poster = 'data:image/jpeg;base64,' + jpg.toString('base64');
  const data = JSON.stringify({round,index,poster}).replace(/</g,'\\u003c');
  const template = fs.readFileSync(path.join(__dirname,'reader.html'),'utf8');
  fs.writeFileSync(file,template.replace('/*READER_DATA*/null',()=>data));
  console.log(round, index.length, '个可定位片段');
})().catch(e => { console.error(e); process.exitCode=1; });
