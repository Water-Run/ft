// 本片部件：浏览器窗口、页面、代码块、请求包、文件条与输出条。
// 所有部件的状态都只由 t 决定：位置与尺寸在构建时定好，变化只通过登记的补间或 F() 逐帧算。

const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };

// 版面常量：what 与 how 的「服务器里」共用同一套位置，换场时文件条不动
const SRV = { x: 60, y: 124, w: 1800, h: 816 };            // 服务器面板
const FILE = { x: 100, y: 196, w: 1000, pad: 6 };          // index.php：14 行
const OUT = { x: 1263, y: 196, w: 557, pad: 6 };           // 输出：10 行；最宽一行 525px，左右各留 16px；右缘与文件条一样离面板边 40px
const LH = 48;                                             // 代码行高
const lineY = (i) => 6 + i * LH;                           // 第 i 行（从 0 数）在条内的纵向位置

// 梯形速度的缓动：两头各 20% 的时间用余弦平滑起落，中间匀速，峰值速度是平均速度的 1.25 倍。
// GSAP 的 power3.inOut 峰值是平均的 4 倍、power2.inOut 是 3 倍、power2.in 是末段 3 倍。
// 运动模糊只有 2 个子帧（相距 1/240 秒），带文字的元素快速移动时，高峰值会把文字叠成相距十几像素的两个影子，所以用这个。
const soft = (k) => {
  const a = 0.2, v = 1 / (1 - a);
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  if (k < a) return v * (k / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * k) / a));
  if (k > 1 - a) return 1 - v * ((1 - k) / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * (1 - k)) / a));
  return v * (k - a / 2);
};

// 代码块：若干行合成一个文字元素（white-space: pre），行号是行内的 span。from..to 是 DATA 里的行下标
function codeBlock(parent, x, y, lines, from, to, cls) {
  const html = lines.slice(from, to).map((ln, i) => `<span class="no">${from + i + 1}</span>${esc(ln)}`).join('\n');
  const e = h('div', 'abs code ' + cls, parent, html); px(e, x, y);
  return e;
}

// 浏览器窗口：地址栏（网址分两段，.php 可以单独反白）+ 页面区
function browser(parent, x, y, w, hh, barH = 80) {
  const el = h('div', 'abs br', parent); px(el, x, y, w, hh); el.dataset.name = '浏览器';
  const bar = h('div', 'abs br-bar', el); px(bar, 0, 0, w, barH);
  const addr = h('div', 'abs br-addr', bar); px(addr, 30, (barH - 48) / 2, w - 60, 48);
  const url = h('span', 'u', addr), ext = h('span', 'ext', addr, '.php');
  const page = h('div', 'abs', el); px(page, 0, barH, w, hh - barH);
  return { el, bar, addr, url, ext, page };
}

// 页面：标题 + 列表项，一个文字元素。kh、ki 是标题与列表项的缩放
function shopPage(parent, x, y, req, kh = 1, ki = 1) {
  const html = `<span class="h">${esc(req.h1)}</span>\n` + req.items.map(([n, p]) => `<span class="i"><i></i>${esc(n)} ${p} 元</span>`).join('\n');
  const e = h('div', 'abs pg', parent, html); px(e, x, y);
  e.style.setProperty('--kh', kh); e.style.setProperty('--ki', ki);
  return e;
}

// 请求包：纸白底、墨色字；ext 是后缀（.php / .html）
function chip(parent, text, ext, x, y) {
  const el = h('div', 'abs chip', parent); px(el, x, y); el.style.height = '64px';
  h('span', '', el, text);
  const e2 = h('span', 'ext', el, ext);
  return { el, ext: e2 };
}

// index.php 文件条：墨色底，PHP 块（第 7–13 行）是 PHP 紫底、墨色字
function fileStrip(parent, x, y) {
  const w = FILE.w, hh = 14 * LH + 2 * FILE.pad;
  const el = h('div', 'abs', parent); px(el, x, y, w, hh); el.dataset.name = 'index.php';
  blk(el, 'bg-ink', 0, 0, w, hh);
  const php = blk(el, 'bg-php', 0, lineY(DATA.phpFrom), w, (DATA.phpTo - DATA.phpFrom + 1) * LH); php.dataset.name = 'PHP 块';
  const top = codeBlock(el, 16, lineY(0), DATA.source, 0, DATA.phpFrom, 'on-ink');
  const mid = codeBlock(el, 16, lineY(DATA.phpFrom), DATA.source, DATA.phpFrom, DATA.phpTo + 1, 'on-php');
  const bot = codeBlock(el, 16, lineY(DATA.phpTo + 1), DATA.source, DATA.phpTo + 1, DATA.source.length, 'on-ink');
  return { el, php, top, mid, bot, x, y };
}

// 输出条：纸白底、墨色字，行数与 index.php 的输出相同
function outStrip(parent, x, y) {
  const w = OUT.w, hh = DATA.output.length * LH + 2 * OUT.pad;
  const el = h('div', 'abs', parent); px(el, x, y, w, hh); el.dataset.name = '输出';
  blk(el, 'bg-paper', 0, 0, w, hh);
  const txt_ = codeBlock(el, 16, lineY(0), DATA.output, 0, DATA.output.length, 'on-paper');
  return { el, txt: txt_, x, y, n: DATA.output.length };
}

// 输出逐行显现：按各行出现的时刻算 clip-path，只由 t 决定
function revealLines(el, n, times, d = 0.25) {
  let last = null;
  F((t) => {
    let k = 0; for (const x of times) k += clamp((t - x) / d);
    const b = Math.max(0, (n - k) * LH), v = b.toFixed(1);
    if (v !== last) { el.style.clipPath = b <= 0.05 ? 'none' : `inset(0px 0px ${v}px 0px)`; last = v; }
  });
}
