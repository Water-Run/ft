// 字幕颜色跟着棚面：亮棚深字、暗棚浅字。转场中段底色是中灰，跟着渐变会糊成一片，所以在两种字色对比度相等的那一点（底色亮度约 0.18）直接翻过去
ST.hooks.push((t) => {
  const { a, b, k } = ST.toneAt(t), v = (n) => (n === 'dark' ? 1 : 0), q = v(a) + (v(b) - v(a)) * k, d = clamp((q - 0.5) / 0.06), m = (x, y) => `rgb(${x.map((c, i) => Math.round(c + (y[i] - c) * d)).join(',')})`, st = document.getElementById('caption').style;
  st.setProperty('--cap', m([15, 17, 21], [245, 247, 251])); st.setProperty('--cap-em', m([29, 78, 216], [123, 176, 255]));
  const sg = document.getElementById('stage').style; sg.setProperty('--fg', m([15, 17, 21], [245, 247, 251])); sg.setProperty('--dim', m([75, 82, 99], [170, 179, 196])); sg.setProperty('--ac', m([29, 78, 216], [123, 176, 255])); sg.setProperty('--line', q > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(15,17,21,.16)');
});
