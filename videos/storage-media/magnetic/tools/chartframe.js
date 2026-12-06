// 比较图样张截图：把本集 FACTS「比较图数据」的容量行摆上系列共用的对数柱台拍一张，检查刻度、配色与柱顶标签。
// 用法（在本片目录里，或给出视频目录）：node tools/chartframe.js [a|b|c] [--all 1] [--scale 0.5] [--name 后缀]
// 截图存到 shots/chart_<方向>[_后缀].png，并登记到 shots/chart.json（审片页「比较图样张」一节读它）。
// 拍完顺手核对一遍：柱顶标签有没有互相压住、压住柱子或出画，引线有没有穿过别的标签（按渲染出来的页面量，不按算式猜）。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, VIDEO, LANGS, startServer, openPage, arg, positional, dirs, mkdirp, rel, fs } = require(lib);
(async () => {
  needVideo();
  const look = positional(['all', 'scale', 'name']).filter((a) => a !== VIDEO)[0] || 'a';
  if (!['a', 'b', 'c'].includes(look)) { console.error('方向只能是 a、b 或 c'); process.exit(1); }
  const q = new URLSearchParams({ chart: '1', look });
  if (arg('all') != null) q.set('all', '1');
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { url: '/bench.html?' + q.toString(), scale: +arg('scale', 1), gpu: true });
  await page.evaluate((x) => window.seek(x), 4);
  const png = path.join(mkdirp(dirs(LANGS()[0]).shots), 'chart_' + look + (arg('name') ? '_' + arg('name') : '') + '.png');
  await page.screenshot({ path: png });
  const info = await page.evaluate(() => {
    const w = W3.worlds.find((x) => x.id === 'chart'), st = document.getElementById('stage').getBoundingClientRect();
    const rect = (el) => { const r = el.getBoundingClientRect(); return { x0: r.left - st.left, y0: r.top - st.top, x1: r.right - st.left, y1: r.bottom - st.top }; };
    const labs = w.labels.filter((L) => L.sx != null && L.inner.classList.contains('barlab')).map((L) => ({ t: L.inner.textContent, el: L.inner, ...rect(L.inner) }));
    const bars = [];
    w.scene.traverse((o) => {
      if (o.name !== 'bar') return;
      const b = new W3.THREE.Box3().setFromObject(o), c = [];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new W3.THREE.Vector3(x, y, z).project(w.camera); c.push({ x: (v.x * 0.5 + 0.5) * 1920, y: (0.5 - v.y * 0.5) * 1080 }); }
      bars.push({ x0: Math.min(...c.map((p) => p.x)), y0: Math.min(...c.map((p) => p.y)), x1: Math.max(...c.map((p) => p.x)), y1: Math.max(...c.map((p) => p.y)) });
    });
    const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, bad = [];
    labs.forEach((a, i) => {
      if (a.x0 < 0 || a.y0 < 0 || a.x1 > 1920 || a.y1 > 1080) bad.push(a.t + ' 出画');
      labs.forEach((b, j) => { if (j > i && hit(a, b)) bad.push(a.t + ' 压住 ' + b.t); });
      bars.forEach((b) => { if (hit(a, b)) bad.push(a.t + ' 压住柱子'); });
    });
    // 引线：读出每条线段实际画到的位置，看它有没有穿过别的标签（自己的标签除外）
    const segRect = (px, py, qx, qy, r) => {
      let t0 = 0, t1 = 1;
      const dx = qx - px, dy = qy - py, P = [-dx, dx, -dy, dy], Q = [px - r.x0, r.x1 - px, py - r.y0, r.y1 - py];
      for (let i = 0; i < 4; i++) {
        if (P[i] === 0) { if (Q[i] < 0) return false; continue; }
        const t = Q[i] / P[i];
        if (P[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
      return t0 <= t1;
    };
    for (const d of w.leaders) {
      const m = (d.ln.getAttribute('d').match(/-?[\d.]+/g) || []).map(Number);
      if (m.length < 4) continue;
      for (const a of labs) if (a.el !== (d.to && d.to.inner) && segRect(m[0], m[1], m[2], m[3], a)) bad.push('引线穿过 ' + a.t);
    }
    return { rows: W3.chartData.capacity.filter((r) => !r.extra).length, look: W3.look().label, labels: labs.length, leaders: w.leaders.length, bad };
  });
  const mf = path.join(dirs(LANGS()[0]).shots, 'chart.json');
  let old = {}; try { old = JSON.parse(fs.readFileSync(mf, 'utf8')); } catch (e) { /* 第一次拍 */ }
  const file = path.basename(png), charts = (old.charts || []).filter((k) => k.file !== file).concat([{ file, look, label: info.look, rows: info.rows, ok: !info.bad.length }]);
  fs.writeFileSync(mf, JSON.stringify({ charts }, null, 1));
  console.log('■ ' + rel(png) + '  （' + info.rows + ' 根柱子，' + info.labels + ' 个柱顶标签，' + info.leaders + ' 条引线）');
  console.log(info.bad.length ? '■ 遮挡 ' + info.bad.length + ' 处：\n  ' + info.bad.join('\n  ') : '■ 标签互不遮挡，也不压柱子、不出画；引线不穿过别的标签');
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  await browser.close(); server.close();
})();
