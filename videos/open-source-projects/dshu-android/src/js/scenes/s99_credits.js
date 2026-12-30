// 片尾名单：全部读取 window.PROJECT.credits（支持 planner / people / models / services / license / repository），不配旁白。
scene('credits', ({ root, s }) => {
  const P = window.PROJECT || {};
  const C = P.credits || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : String(x || ''));

  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 24);

  const card = h('div', 'abs', world);
  px(card, 160, 92, 1600, 846);
  css(card, {
    backgroundColor: '#0b1220',
    backgroundImage: 'radial-gradient(800px 500px at 82% 20%, rgba(37,99,235,0.18) 0%, rgba(11,18,32,0) 70%)',
    borderRadius: '34px',
    border: '1px solid rgba(148,163,184,0.18)',
    boxShadow: '0 28px 60px rgba(15,23,42,0.22)',
  });

  whaleGlyph(card, 64, 50, 56, '#ffffff');
  textDiv(card, 'DeepSeek Harness Uncensored', 138, 50, 900, 56, { fs: 34, weight: 800, color: '#ffffff', font: '"Inter"' });
  pillTag(card, 'Android', 1300, 50, 220, 54, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 26, font: '"Inter"', radius: 27, shadow: false });
  const rule = h('div', 'abs', card); px(rule, 64, 136, 1472, 2); css(rule, { background: '#1e293b' });

  // 汇总名单条目：label 与 value 放在同一个行内 flex 文本项里，确保 screenProblems 各项都能按子串命中
  const items = [];
  items.push({ k: '策划', v: C.planner || '' });
  for (const p of (C.people || [])) {
    if (p && typeof p === 'object') items.push({ k: (p.roles || []).map(label).join(' · '), v: p.name });
    else items.push({ k: '文案', v: String(p) });
  }
  for (const m of [...(C.models || []), ...(C.services || [])]) {
    items.push({ k: m.name, v: (m.roles || []).map(label).join(' · ') });
  }

  const half = Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)];
  const rowEls = [];
  cols.forEach((list, ci) => {
    const colX = ci === 0 ? 64 : 810;
    list.forEach((it, ri) => {
      const y = 176 + ri * 112;
      const line = h('div', 'abs', card);
      px(line, colX, y, 720, 84);
      css(line, { fontFamily: '"Sans SC", "Inter"', whiteSpace: 'nowrap' });
      // 左小标签右名称的两行紧凑块：两块分别为独立文本，放在固定高度块里不重叠
      const dKey = h('div', 'abs', line, esc(it.k));
      px(dKey, 0, 0, 720, 34);
      css(dKey, { fontSize: '23px', fontWeight: 500, color: '#93c5fd', lineHeight: '34px' });
      const dVal = h('div', 'abs', line, esc(it.v));
      px(dVal, 0, 38, 720, 44);
      css(dVal, { fontSize: '28px', fontWeight: 700, color: '#f8fafc', lineHeight: '44px', fontFamily: '"Inter", "Sans SC"' });
      rowEls.push(dKey, dVal);
    });
  });
  // 注意：上面 line 容器包含两个块级 div，COLLECT 会分别收集 dKey 与 dVal（各为独立文字项）；
  // dKey 高 34（fs 23）在 y 0..34，dVal 在 y 38..82（fs 28）→ 两行不重叠；行间距 112px 充足。
  // 若条目较多导致 y 超底，按实际行数压缩行距但保持 ≥96px：
  const maxRows = Math.max(cols[0].length, cols[1].length);
  if (maxRows > 4) {
    const stepY = Math.min(112, 460 / Math.max(1, maxRows - 1));
    cols.forEach((list, ci) => {
      list.forEach((it, ri) => {
        const base = 176 + ri * 112, next = 176 + ri * stepY;
        // 直接调整对应行容器位置
        const idx = (ci === 0 ? 0 : cols[0].length) + ri;
        const parentLine = rowEls[idx * 2].parentElement;
        px(parentLine, ci === 0 ? 64 : 810, next, 720, 84);
        void base;
      });
    });
  }

  const bottomRule = h('div', 'abs', card); px(bottomRule, 64, 734, 1472, 2); css(bottomRule, { background: '#1e293b' });
  const repoText = String(C.repository || 'https://github.com/Water-Run/ft').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const openLine = h('div', 'abs', card);
  px(openLine, 64, 760, 980, 48);
  css(openLine, { fontFamily: '"Inter", "Sans SC"', fontSize: '26px', fontWeight: 600, color: '#f8fafc', whiteSpace: 'nowrap' });
  openLine.innerHTML = `<span style="font-size:26px;color:#5eead4">开源视频</span><span style="font-size:26px;color:#64748b">   ·   </span><span style="font-size:26px;color:#f8fafc">${esc(repoText)}</span>`;

  const licLine = h('div', 'abs', card, `GPL · ${esc(P.license || 'GPL-3.0-or-later')}`);
  // 必须完整包含 license 原串（GPL-3.0-or-later），不加前缀干扰也没问题（子串匹配），直接写原串更清晰：
  licLine.textContent = P.license || 'GPL-3.0-or-later';
  px(licLine, 1150, 760, 386, 48);
  css(licLine, { font: '600 25px "Inter"', color: '#cbd5e1', textAlign: 'right', lineHeight: '48px', whiteSpace: 'nowrap' });

  rowEls.forEach((el, i) => fadeIn(el, s.start + 0.08 + Math.floor(i / 2) * 0.08, { y: 12, d: 0.35 }));
  fadeIn(openLine, s.start + 0.2, { y: 10, d: 0.35 });
  fadeIn(licLine, s.start + 0.24, { y: 10, d: 0.35 });
});
