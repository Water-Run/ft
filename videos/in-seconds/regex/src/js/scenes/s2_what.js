// 它是什么：同一行字上，正则从 2026 一步步写成 \d{4}-\d{2}-\d{2}。每一步的匹配取自 research/lab 的 out_01_build.txt（DATA.steps）。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ST = DATA.steps;
  // 每一步出现的时刻：2026 → \d → \d{4} → 接上横杠（w5 的「横杠」）→ 补齐后面两段（w5 的「样子」）
  // 补齐原本分四下、每下只停 0.6 秒，读不完；合成这两步。SHOW：at 的下标 → DATA.steps 的下标
  const SHOW = [0, 1, 2, 3, 6];
  const at = [Q(T('w1', '2026')), Q(T('w2', '反斜杠')), Q(T('w3', '花括号')), Q(T('w5', '横杠')), Q(T('w5', '样子'))];
  const stepAt = (t) => { let k = -1; for (let i = 0; i < at.length; i++) if (at[i] <= t) k = SHOW[i]; return k; };

  // 上方：当前的正则，每换一步整串换掉，新加的部分砸一下
  const pat = txt(world, 'pat', '', 120, PATY); css(pat, { fontSize: '120px' });
  keyed(pat);
  at.forEach((t, i) => {
    pat._kf.at(t, { html: hls(ST[SHOW[i]].pattern) });
    fromTo(pat, t, { y: -10, opacity: 0.5 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', immediateRender: false });
    sfx(i >= 3 ? 'tick' : 'pop', t, { g: 0.6, p: -0.2 + 0.1 * i });
  });
  vanish(pat, 0); appear(pat, at[0]);
  // 记号的图例：\d 与 {4} 各一句，挂在记号下面
  const lg1 = h('div', 'lab', world, tr('<b class="tk-esc">\\d</b> 任意一个数字', '<b class="tk-esc">\\d</b> any one digit')); px(lg1, 192, PATY + 156);
  const lg2 = h('div', 'lab', world, tr('<b class="tk-quant">{4}</b> 前面这个重复四次', '<b class="tk-quant">{4}</b> the one before, four times')); px(lg2, 420, PATY + 156);
  wipe(lg1, at[1] + 0.2, { dir: 'l', d: 0.4 }); wipe(lg2, at[2] + 0.2, { dir: 'l', d: 0.4 });
  fadeOutAt(lg1, at[3] - 0.1, 0.4); fadeOutAt(lg2, at[3] - 0.1, 0.4);

  // 字带：示例文字，被当前这一步吃掉的字符染色
  const tp = tape(world, DATA.text, { x: TP.x, y: TP.y, cw: TP.cw, fs: TP.fs, ix: true, state: (t) => { const k = stepAt(t); return k < 0 ? {} : spansState(ST[k].pattern, ST[k].spans); } });
  wipe(tp.el, c0 + 0.1, { dir: 'l', d: 0.6 }); sfx('whoosh', c0 + 0.1, { g: 0.5 });
  // w4：订单号的前四位也混了进来
  const tw4 = Q(T('w4') + 0.05);                               // 句首就标出来，留够读的时间
  const br = blk(world, '', TP.x + 3 * TP.cw + 4, TP.y + 86, 4 * TP.cw - 8, 4); css(br, { background: 'var(--quant)' });
  const nb = h('div', 'lab', world, tr('订单号的前四位，也是「连着的四个数字」', 'first four digits of the order number')); px(nb, TP.x + 3 * TP.cw - 4, TP.y + 104);
  nb.style.color = 'var(--quant)';
  wipe(br, tw4, { dir: 'l', d: 0.3 }); wipe(nb, tw4 + 0.1, { dir: 'l', d: 0.4 }); sfx('pop', tw4, { g: 0.6, p: -0.5 });
  fadeOutAt(br, at[3] + 0.3, 0.3); fadeOutAt(nb, at[3] + 0.3, 0.3);
  // 最后一步：两个日期之下各标一个「日期」
  [12, 26].forEach((i, k) => {
    const d = txt(world, 'lab', tr('日期', 'date'), TP.x + i * TP.cw + 4 * TP.cw - 28, TP.y + 104);
    d.style.color = 'var(--esc)';
    show(d, at[4] + 0.15 + 0.1 * k, { y: 8, d: 0.35 });
  });
  sfx('chime', at[4], { g: 0.5 });

  SHOW.forEach((k, i) => gauge(at[i], ST[k].pattern, ST[k].spans.length));
  drift(cam, s, -1);
});
