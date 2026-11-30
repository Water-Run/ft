// 关键帧页面共用的小工具（静态页面，只用于选方向；正式场景另写）
// 用法：<script src="../js/data.js"></script><script src="common.js"></script>
(function () {
  const Q = new URLSearchParams(location.search);
  const D = window.DATA;
  const el = (tag, cls, html, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const isWide = (ch) => /[　-鿿＀-￯]/.test(ch);
  // 把正则拆成「段」：\d、{4}、普通字符各为一段，供着色与对位
  const tokens = (pat) => {
    const out = [];
    for (let i = 0; i < pat.length;) {
      if (pat[i] === '\\') { out.push({ t: pat.slice(i, i + 2), k: 'class' }); i += 2; }
      else if (pat[i] === '{') { const j = pat.indexOf('}', i); out.push({ t: pat.slice(i, j + 1), k: 'quant' }); i = j + 1; }
      else if ('.+*?'.includes(pat[i])) { out.push({ t: pat[i], k: 'quant' }); i++; }
      else { out.push({ t: pat[i], k: 'lit' }); i++; }
    }
    return out;
  };
  // 某个位置是否落在某一步的匹配里；返回第几处（从 0 起）或 -1
  const hitIndex = (spans, i) => spans.findIndex(([a, b]) => i >= a && i < b);
  // 常驻元素：左上剩余秒数、右上仪表、底部字幕带与秒尺
  function chrome(root, o) {
    const total = 200;
    el('div', 'hud-left', `<b>${Math.ceil(total - o.t)}</b><span>秒</span>`, root);
    const g = el('div', 'hud-right', `<span class="g-pat">/${esc(o.pat)}/g</span><span class="g-n"><b>${o.n}</b> 处</span>`, root);
    const band = el('div', 'band', null, root);
    const ruler = el('div', 'ruler', null, band);
    el('div', 'ruler-done', null, ruler).style.width = (o.t / total * 100) + '%';
    for (let s = 0; s <= total; s += 10) {
      const tk = el('i', s % 50 === 0 ? 'tick major' : 'tick', null, ruler);
      tk.style.left = (s / total * 100) + '%';
    }
    el('div', 'caption', o.cap, band);
    return g;
  }
  window.K = { Q, D, el, esc, isWide, tokens, hitIndex, chrome, frame: +(Q.get('f') || 1) };
})();
