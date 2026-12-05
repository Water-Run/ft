// 关键帧静页共用的部件：记号牌、空格格、终端板、指令条、寄存器架、开关、章节标题。
// 只搭静态的页面，不做动画；正式场景另有实现（src/js/scenes/）。
(function () {
  const d = document;
  const el = (tag, cls, text) => { const e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const put = (parent, child, x, y, w, h) => {
    child.classList.add('abs'); child.style.left = x + 'px'; child.style.top = y + 'px';
    if (w != null) child.style.width = w + 'px'; if (h != null) child.style.height = h + 'px';
    parent.appendChild(child); return child;
  };
  const row = (kids, gap) => { const r = el('div', 'row'); r.style.gap = (gap == null ? 18 : gap) + 'px'; kids.forEach((k) => r.appendChild(k)); return r; };

  // 记号牌：flag = 前面有空格（橙色小片），hollow = 前面没有空格（虚线空位）
  function tile(text, o = {}) {
    const t = el('div', 'tile' + (o.flag ? ' flag' : o.hollow ? ' hollow' : '') + (o.dim ? ' dim' : '') + (o.cls ? ' ' + o.cls : ''), text);
    if (o.w) { t.style.width = o.w + 'px'; t.style.padding = '0'; }
    if (o.size) t.style.fontSize = o.size + 'px';
    return t;
  }
  const gap = (on, w) => { const g = el('div', 'gap' + (on ? ' on' : '')); if (w) g.style.width = w + 'px'; return g; };

  // 终端板：lines 是真实输出的各行
  function term(lines, o = {}) {
    const t = el('div', 'term' + (o.cls ? ' ' + o.cls : ''));
    (Array.isArray(lines) ? lines : [lines]).forEach((ln) => {
      if (typeof ln === 'object') { const p = el('div', ln.cls || ''); p.textContent = ln.t; t.appendChild(p); } else t.appendChild(el('div', '', ln));
    });
    if (o.size) t.style.fontSize = o.size + 'px';
    return t;
  }

  // 指令条：addr 是地址，hex 是 8 位十六进制的指令，mnem 是反汇编里的写法（[文字, 类名] 交替）
  function bar(addr, hex, mnem) {
    const b = el('div', 'bar');
    b.appendChild(el('span', 'addr', addr));
    const cells = el('span', 'bits');
    for (let i = 0; i < 32; i++) {
      const bit = (parseInt(hex[i >> 2], 16) >> (3 - (i & 3))) & 1;
      const c = el('i', 'c' + (i < 8 ? ' op' : '') + (bit ? ' one' : '') + (i === 7 ? ' last8' : ''));
      cells.appendChild(c);
    }
    b.appendChild(cells);
    const mn = el('span', 'mn');
    mnem.forEach((part, i) => { if (i % 2) mn.appendChild(el('b', '', part)); else mn.appendChild(d.createTextNode(part)); });
    b.appendChild(mn);
    return b;
  }

  // 寄存器架：每格 [名字, 值, 宽度]
  function rack(cells) {
    const r = el('div', 'rack');
    cells.forEach((c) => { const x = el('div', 'cell'); if (c[2]) x.style.width = c[2] + 'px'; x.appendChild(el('div', 'r', c[0])); x.appendChild(el('div', 'v', c[1])); r.appendChild(x); });
    return r;
  }
  const sw = (on) => el('div', 'sw' + (on ? '' : ' off'));

  // 章节标题（编号、标题）与右上角的龙猫
  function chrome(num, title, dark) { const c = el('div', 'chrome' + (dark ? ' dark' : '')); c.appendChild(el('span', 'num', num)); c.appendChild(el('span', 'ttl', title)); return c; }
  function minnie(size) { const i = el('img', 'minnie'); i.src = 'minnie.png'; i.style.width = size + 'px'; i.style.height = size + 'px'; return i; }

  // 括线与标签：brk 的 x、y 是左上角与宽度；lab 的 x 是左端（align 为 'c' 时是中心）
  function brk(parent, x, y, w, cls) { return put(parent, el('div', 'brk' + (cls ? ' ' + cls : '')), x, y, w); }
  function lab(parent, x, y, text, cls, align) {
    const l = put(parent, el('div', 'lab' + (cls ? ' ' + cls : ''), text), x, y);
    if (align === 'c') l.style.transform = 'translateX(-50%)';
    return l;
  }

  // 页面的搭法交给 D.ready：等字体真的载入之后再量字宽、摆位置，最后才告诉工具「页面就绪」
  const queue = [];
  const fonts = ['400 20px "Sans SC"', '700 20px "Sans SC"', '600 20px "Serif SC"', '700 20px "Serif SC"', '400 20px "Mono"', '800 20px "Mono"'];
  window.D = { el, put, row, tile, gap, term, bar, rack, sw, chrome, minnie, brk, lab, ready: (fn) => queue.push(fn) };
  Promise.all(fonts.map((f) => d.fonts.load(f, '字A0'))).catch(() => {})
    .then(() => queue.forEach((fn) => fn())).then(() => d.fonts.ready).then(() => { d.body.dataset.ready = '1'; });
})();
