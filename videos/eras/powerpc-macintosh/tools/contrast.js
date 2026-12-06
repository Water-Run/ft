// 量关键帧上每段文字压在真实像素上的对比度，并列出贴得太近、贴边或伸进字幕条的文字。
// 用法（仓库根目录）：node videos/eras/powerpc-macintosh/tools/contrast.js [A1 B2 …]   不带参数则查全部九张
// look.js 的对比度检查按 DOM 推断底色：页面只有渐变时，纸色取到的是透明底色，被当成黑色，
// 白字对黑色永远合格，于是「白字压白底」这类问题它查不出来（第一轮 B2 的「热区 3、4」就是这样漏掉的）。
// 这里补上这一页的检查：
// 把标签层与引线层藏起来截一张图，得到每段文字底下真实的像素；按出现频率归成几种底色，逐个算对比度，取最不利的一种。
// 阈值同 docs/guides/visual.md：56px 及以上的字 3:1，其余 4.5:1。
// 间距按 docs/lessons.md F19「注解、标签、图注与旁边不相干的东西留出间距（至少约 24 像素）」：
//   同一个锚点上的几行（年份、机型、处理器）是一段注解，行距不按这条量，只查字形有没有叠在一起；
//   重叠的量法同 kit/tools/inspect.js：行框上下各收 14% 当字形范围，重叠超过 20% 才算重叠。
// 留边 60px 是本脚本自己的下限（版心 120px 的一半），不是仓库标准里的数。
// 左下角的两行戳记（示意模型声明与方向）带 data-review-only，只给审片看、成片里没有：它们不按「伸进字幕条」算，但照样量对比度与留边，并单独列出。
// 开头还会核对 src/js/keys/wall.js 的壁纸取色函数与页面实际像素是否一致（标签的字色靠它判定）。
const path = require('path');
const VIDEO = path.resolve(__dirname, '..'), REPO = path.resolve(VIDEO, '..', '..', '..');
process.argv.splice(2, 0, VIDEO);          // kit 的公共库从命令行找视频目录，这里显式传入
const { startServer, openPage } = require(path.join(REPO, 'kit', 'tools', 'lib.js'));
const { decode } = require(path.join(REPO, 'kit', 'tools', 'pngfix.js'));

const want = process.argv.slice(3).filter((a) => /^[ABC][123]$/.test(a));
const LIST = want.length ? want : ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];
const CAP_TOP = 968;                      // 字幕条占 968–1080（docs/guides/visual.md）
const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

// 页面里执行：每一段文字的范围、字号、字色、它属于哪一段注解（同一个锚点上的几行算一段）、是否只给审片看
function TEXTS() {
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
  const box = (el, own) => {
    const rg = document.createRange();
    if (own) { const ns = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim()); if (!ns.length) return null; rg.setStartBefore(ns[0]); rg.setEndAfter(ns[ns.length - 1]); }
    else rg.selectNodeContents(el);
    const b = rg.getBoundingClientRect();
    return b.width > 0 && b.height > 0 ? { x: b.left, y: b.top, w: b.width, h: b.height } : null;
  };
  const item = (el, own, group, review) => {
    const b = box(el, own); if (!b) return null;
    const cs = getComputedStyle(el);
    return { text: own ? ownText(el) : el.textContent.replace(/\s+/g, ' ').trim(), ...b, fs: parseFloat(cs.fontSize), col: cs.color, group, review };
  };
  const out = []; let seq = 0;
  const add = (el, review) => {
    review = review || el.hasAttribute('data-review-only');
    const group = el.dataset.stack || 'g' + (seq++);
    if (el.classList.contains('lb')) { for (const s of ['.t', '.s']) { const n = el.querySelector(s); if (n) out.push(item(n, false, group, review)); } return; }
    if (ownText(el)) { out.push(item(el, true, group, review)); const sm = el.querySelector('small'); if (sm) out.push(item(sm, false, group, review)); return; }
    for (const c of el.children) add(c, review);
  };
  for (const el of document.getElementById('labels').children) add(el, false);
  return out.filter(Boolean);
}
// 一段文字底下的底色：按 5 位一档归并，占比不到 3% 的零散像素（模型边缘、反光）不算
function backdrops(im, t) {
  const x0 = Math.max(0, Math.floor(t.x)), y0 = Math.max(0, Math.floor(t.y)), x1 = Math.min(im.w, Math.ceil(t.x + t.w)), y1 = Math.min(im.h, Math.ceil(t.y + t.h));
  const hist = new Map(); let n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const o = (y * im.w + x) * im.ch, r = im.px[o], g = im.px[o + 1], b = im.px[o + 2];
    const k = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3), e = hist.get(k) || [0, 0, 0, 0];
    e[0]++; e[1] += r; e[2] += g; e[3] += b; hist.set(k, e); n++;
  }
  return [...hist.values()].filter((e) => e[0] >= n * 0.03).map((e) => ({ share: e[0] / n, rgb: [e[1] / e[0], e[2] / e[0], e[3] / e[0]] })).sort((a, b) => b.share - a.share);
}
// 字形大致占的范围：行框上下各收 14%（同 kit/tools/inspect.js）
const glyph = (t) => ({ x: t.x, y: t.y + t.h * 0.14, w: t.w, h: t.h * 0.72 });
const overlap = (a, b) => { const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y), r = Math.min(a.x + a.w, b.x + b.w), bt = Math.min(a.y + a.h, b.y + b.h); return r > x && bt > y ? (r - x) * (bt - y) : 0; };

(async () => {
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { url: '/keys.html?k=' + LIST[0], width: 1920, height: 1080, ready: false });
  const cdp = await page.createCDPSession();
  let bad = 0, total = 0, layout = 0, worst = { k: Infinity };
  // 壁纸取色函数与页面实际像素核对：两边不一致，标签的字色就会选错
  await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
  const grid = await page.evaluate(async () => {
    const m = await import('./js/keys/wall.js');
    const pts = [];
    for (let y = 30; y < 1080; y += 60) for (let x = 30; x < 1920; x += 60) pts.push([x, y, m.wallColor(x + 0.5, y + 0.5)]);   // 浏览器按像素中心取色
    for (const k of ['gl', 'labels', 'lines']) document.getElementById(k).style.visibility = 'hidden';
    return pts;
  });
  const wallShot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
  await page.evaluate(() => { for (const k of ['gl', 'labels', 'lines']) document.getElementById(k).style.visibility = ''; });
  const wim = decode(Buffer.from(wallShot.data, 'base64'));
  let dev = 0, at = '';
  for (const p of grid) {
    const o = (p[1] * wim.w + p[0]) * wim.ch;
    const d = Math.max(Math.abs(wim.px[o] - p[2][0]), Math.abs(wim.px[o + 1] - p[2][1]), Math.abs(wim.px[o + 2] - p[2][2]));
    if (d > dev) { dev = d; at = p[0] + ',' + p[1]; }
  }
  const wallBad = dev > 3;
  console.log('壁纸取色函数与实际像素的最大偏差 ' + dev.toFixed(1) + '（' + at + '）' + (wallBad ? '  ✗ 与 style.css 的 --wall 不一致' : ''));
  for (const id of LIST) {
    await page.goto(base + '/keys.html?k=' + id, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
    const items = await page.evaluate(TEXTS);
    await page.evaluate(() => { for (const k of ['labels', 'lines']) document.getElementById(k).style.visibility = 'hidden'; });
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
    await page.evaluate(() => { for (const k of ['labels', 'lines']) document.getElementById(k).style.visibility = ''; });
    const im = decode(Buffer.from(data, 'base64'));
    const rows = [], problems = [], notes = [], gaps = [];
    for (const t of items) {
      const where = ' x=' + Math.round(t.x) + '–' + Math.round(t.x + t.w) + ' y=' + Math.round(t.y) + '–' + Math.round(t.y + t.h);
      const m = (t.col || '').match(/rgba?\(([^)]+)\)/);
      if (!m) { problems.push('读不出字色 ' + t.col + '「' + t.text + '」'); continue; }
      const p = m[1].split(',').map(parseFloat), a = p.length > 3 ? p[3] : 1, need = t.fs >= 56 ? 3 : 4.5;
      const bds = backdrops(im, t);
      if (!bds.length) { problems.push('量不到底色「' + t.text + '」'); continue; }
      let min = Infinity, minBg = bds[0];
      for (const b of bds) { const k = contrast(p.slice(0, 3).map((v, i) => a * v + (1 - a) * b.rgb[i]), b.rgb); if (k < min) { min = k; minBg = b; } }
      total++; if (min < worst.k) worst = { k: min, id, text: t.text };
      const ok = min >= need; if (!ok) { bad++; problems.push('对比度不足 ' + min.toFixed(1) + ':1（需 ≥' + need + '）「' + t.text + '」 字色 ' + t.col + ' 最不利底色 ' + hex(minBg.rgb) + where); }
      rows.push('  ' + String(Math.round(t.fs)).padStart(3) + 'px ' + (ok ? ' ' : '✗') + min.toFixed(1).padStart(5) + ':1 ' + where + '  底 ' + bds.map((b) => hex(b.rgb) + ' ' + Math.round(b.share * 100) + '%').join('、') + '  「' + t.text + '」');
      if (t.fs < 28) problems.push('字号 ' + t.fs + 'px 小于 28「' + t.text + '」' + where);
      if (t.x < 60 || t.x + t.w > 1860) problems.push('贴近左右边缘（留边 <60px）「' + t.text + '」' + where);
      if (t.y + t.h > CAP_TOP) {
        if (t.review) notes.push('审片戳记在字幕条内（成片里没有这一行）「' + t.text + '」' + where);
        else problems.push('伸进字幕条（y>' + CAP_TOP + '）「' + t.text + '」' + where);
      }
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j], ga = glyph(a), gb = glyph(b), o = overlap(ga, gb);
      if (o && o / Math.min(ga.w * ga.h, gb.w * gb.h) > 0.2) { problems.push('两段文字重叠：「' + a.text + '」与「' + b.text + '」'); continue; }
      if (a.group === b.group) continue;
      const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
      const gap = dx >= 0 && dy >= 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
      gaps.push({ gap, a: a.text, b: b.text });
      if (gap < 24) problems.push('两段文字相距 ' + gap.toFixed(1) + 'px（<24）「' + a.text + '」与「' + b.text + '」');
    }
    layout += problems.length;
    gaps.sort((p, q) => p.gap - q.gap);
    console.log('■ ' + id + '  ' + items.length + ' 段文字');
    for (const r of rows) console.log(r);
    console.log(problems.length ? '  问题：\n' + problems.map((s) => '   ✗ ' + s).join('\n') : '  问题：无');
    for (const s of notes) console.log('   · ' + s);
    if (gaps.length) console.log('   · 离得最近的两处：' + gaps.slice(0, 2).map((g) => '「' + g.a + '」↔「' + g.b + '」 ' + g.gap.toFixed(1) + 'px').join('；'));
  }
  if (logs.length) console.log('\n页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  console.log('\n共 ' + total + ' 段文字；最低对比度 ' + worst.k.toFixed(1) + ':1（' + worst.id + '「' + worst.text + '」）；对比度不达标 ' + bad + ' 处；版面问题 ' + (layout - bad) + ' 处');
  await browser.close(); server.close();
  process.exit(layout || wallBad ? 1 : 0);
})().catch((e) => { console.error(e && e.stack ? e.stack : e); process.exit(2); });
