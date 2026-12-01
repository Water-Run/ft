// 关键帧页面共用的小工具（静态页面，只用于选方向；正式场景另写）
// 用法：<script src="../js/data.js"></script><script src="../js/script.js"></script><script src="common.js"></script>
// 字幕与时刻取自 script.js 的同一句（按字数估算的时间线），不在关键帧里另写一份
(function () {
  const Q = new URLSearchParams(location.search);
  const D = window.DATA;
  const L = window.layoutScript();
  const el = (tag, cls, html, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  const css = (e, o) => { for (const k in o) e.style[k] = typeof o[k] === 'number' && !/^(opacity|zIndex|fontWeight|lineHeight|flex)$/.test(k) ? o[k] + 'px' : o[k]; return e; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const isWide = (ch) => /[　-鿿＀-￯]/.test(ch);
  // 把正则拆成带种类的记号，供语法着色：转义类、量词、分组、或、锚点、字符集、普通字符
  const tokens = (pat) => {
    const out = [];
    for (let i = 0; i < pat.length;) {
      const c = pat[i];
      if (c === '\\') { out.push({ t: pat.slice(i, i + 2), k: 'esc' }); i += 2; }
      else if (c === '{') { const j = pat.indexOf('}', i); out.push({ t: pat.slice(i, j + 1), k: 'quant' }); i = j + 1; }
      else if (c === '[') { const j = pat.indexOf(']', i); out.push({ t: pat.slice(i, j + 1), k: 'set' }); i = j + 1; }
      else if ('+*?'.includes(c)) { out.push({ t: c, k: 'quant' }); i++; }
      else if ('()'.includes(c)) { out.push({ t: c, k: 'group' }); i++; }
      else if (c === '|') { out.push({ t: c, k: 'alt' }); i++; }
      else if ('^$'.includes(c)) { out.push({ t: c, k: 'anchor' }); i++; }
      else if (c === '.') { out.push({ t: c, k: 'esc' }); i++; }
      else { out.push({ t: c, k: 'lit' }); i++; }
    }
    return out;
  };
  const hl = (pat) => tokens(pat).map((x) => `<span class="tk-${x.k}">${esc(x.t)}</span>`).join('');
  const hitIndex = (spans, i) => spans.findIndex(([a, b]) => i >= a && i < b);
  // 一句旁白在估算时间线上的字幕与时刻；at 为句内比例（0 = 开头，1 = 结尾）
  const cue = (id, at = 0.6) => {
    const c = L.cues[id];
    if (!c) throw new Error('script.js 里没有句号 ' + id);
    return { cap: esc(window.strip ? c.cap : c.cap).replace(/\*(.+?)\*/g, '<em>$1</em>'), t: c.start + c.d * at };
  };
  // 常驻元素：左上剩余秒数、右上仪表、底部字幕带与秒尺
  function chrome(root, o) {
    const total = window.TOTAL || 200;
    const { cap, t } = cue(o.cue, o.at);
    el('div', 'hud-left', `<b>${Math.ceil(total - t)}</b><span>秒</span>`, root);
    el('div', 'hud-right', o.gauge, root);
    const band = el('div', 'band', null, root);
    const ruler = el('div', 'ruler', null, band);
    el('div', 'ruler-done', null, ruler).style.width = (t / total * 100) + '%';
    for (let s = 0; s <= total; s += 10) {
      const tk = el('i', s % 50 === 0 ? 'tick major' : 'tick', null, ruler);
      tk.style.left = (s / total * 100) + '%';
    }
    el('div', 'caption', cap, band);
  }
  window.K = { Q, D, L, el, css, esc, isWide, tokens, hl, hitIndex, cue, chrome, frame: +(Q.get('f') || 1) };
})();
