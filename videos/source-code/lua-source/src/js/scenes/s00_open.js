// T01–T08、F02、P03。开场先把程序当作黑盒。四行输出逐行积累，读者不用追源码。
// 同一组回显一直留到片名，随后在第 17 章回到真正产生它们的源代码行。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root); makeCamera(world);
  const { box, text, p, fade, alpha, scale, result } = Read;
  const title = box(world, 0, 0, 1920, 1080, 'lesson');
  const logo = h('img', 'abs', world); logo.src = 'img/lua-logo.svg'; px(logo, 174, 294, 416, 416);
  logo.style.transformOrigin = '0 0';
  const name = text(title, 703, 302, 'Lua 源码全解析', 'open-hero', 98);
  const wash = (parent, x, y, w, hh, fill) => {
    const el = box(parent, x, y, w, hh);
    return css(el, { background: fill, transformOrigin: '0 50%' });
  };
  const language = wash(title, 693, 450, 548, 108, '#C3CBFF');
  const note = text(title, 710, 462, '一门小巧的脚本语言', 'open-line', 54);
  const host = box(title, 714, 604, 928, 108);
  css(host, { border: '3px solid #9198CD', padding: '20px' });
  const site = wash(host, 0, 0, 536, 102, '#B7C1F7');
  const domains = text(host, 30, 28, '游戏　·　嵌入式系统', 'open-line', 36);
  const code = box(host, 575, 13, 332, 76);
  css(code, { background: '#DFE3FF', color: NAVY, textAlign: 'center', font: '500 40px/76px "Inter","Sans SC"' });
  code.textContent = 'Lua 脚本';
  const run = h('div', 'lesson', world);
  const title2 = text(run, 268, 93, '28 行 Lua，一次运行', 'h2', 64);
  const title3 = text(run, 268, 93, '四行输出是怎么来的？', 'h2', 64);
  const left = box(run, 150, 233, 1620, 72);
  const summary = text(left, 0, 0, '程序做了什么', 'figure-label', 35);
  const terminalTint = wash(left, 913, -20, 705, 78, '#B6C0F5');
  const terminal = text(left, 928, 0, '屏幕上的四行输出', 'figure-label', 35);
  const results = box(run, 150, 301, 1620, 510, 'term');
  const notes = [
    ['两次相加', '40  →  42  →  45'],
    ['中途暂停', '交出 45，记住停在哪'],
    ['恢复执行', '45 + 1 → 46'],
    ['捕获错误', '调用失败，程序继续'],
  ];
  const rows = notes.map(([action, detail], i) => {
    const base = box(results, 0, i * 122, 1620, 122, 'open-result');
    const tint = h('div', 'out-ink', base);
    const ix = h('div', 'out-index', base, '0' + (i + 1));
    const actionText = h('div', 'out-name', base, action);
    const story = h('div', 'out-state', base, detail);
    const out = result(base, i);
    const start = T('o' + (5 + i)), next = T('o' + (6 + i));
    sfx('pop', start + 0.35, { g: 0.25, p: -0.25 });
    sfx('blip', start + 1.68, { g: 0.27, p: 0.35 });
    return { base, tint, ix, actionText, story, out, start, next };
  });
  const versionLine = box(run, 150, 834, 1620, 87);
  text(versionLine, 0, 15, '换版本再运行', 'figure-label', 37);
  const v = ['5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'].map((n, i) => {
    const e = text(versionLine, 350 + 204 * i, 0, n, 'figure-text', 37);
    css(e, { width: '184px', lineHeight:'74px', background:NAVY, color:PAGE });
    return e;
  });
  const same = text(versionLine, 1406, 0, '结果相同', 't-body navy');
  css(same, { width: '214px', lineHeight:'74px', background:'#B4BFF7', textAlign:'center' });
  const files = box(run, 1000, 284, 775, 586);
  const imp = text(files, 0, 0, 'Lua 5.5.1 的 C 解释器', 'h2', 46);
  css(imp, { width: '751px', padding: '12px 22px', color: PAGE, background:NAVY });
  const batch = (y, label, n, theme) => {
    const row = box(files, 0, y, 770, 109);
    text(row, 0, 18, label, 'open-line', 38);
    const graph = svg('svg', { class: 'abs', width: 456, height: 93, style:'left:296px;top:0' }, row);
    const blocks = Array.from({length:n}, (_, i) => obox(graph, 1 + i % 17 * 26, 8 + Math.floor(i / 17) * 39, 20, 31, 5, theme));
    return { row, blocks };
  };
  const c = batch(112, '34 个 C 文件', DATA.totals.c, 'navy');
  const headers = batch(238, '27 个头文件', DATA.totals.h, 'lav');
  const totalBg = wash(files, 0, 354, 752, 133, '#AFB9F9');
  const total = text(files, 20, 369, '32 202 行', 't-big', 95);
  const counted = text(files, 5, 496, '包括注释和空行', 'figure-label', 35);
  const questionTint = wash(run, 133, 842, 1000, 83, '#B8C2FA');
  const question = text(run, 150, 852, '从 Lua 脚本到 C 解释器，这条路怎么走？', 'h2', 48);
  const underline = box(run, 150, 941, 1618, 9);
  css(underline, { background: NAVY, transformOrigin: '0 50%' });
  const a = T('o4'), b = T('o11'), z = T('o14');
  for (const [cue, sound] of [['o1','pop'],['o2','tick'],['o4','whoosh'],['o9','tick'],['o10','blip'],['o11','whoosh'],['o12','pop'],['o13','pop'],['o14','chime']])
    sfx(sound, T(cue) + 0.12, { g: sound === 'chime' ? 0.28 : 0.3 });
  F((t) => {
    if (t > s.end + 0.7) return;
    const dock = fade(t, a - 1.35, 1.64);
    alpha(logo, fade(t, 0, 0.64));
    logo.style.transform = 'translate(' + (-24 * dock) + 'px,' + (-212 * dock) + 'px) scale(' + (1 - 0.78 * dock) + ')';
    alpha(title, 1 - fade(t, a - 1.45, 0.88));
    alpha(name, fade(t, 0.25, 0.9)); alpha(note, fade(t, T('o1') + 0.4, 1.16));
    scale(language, p(t, T('o1') + 0.45, T('o2') + 0.2));
    scale(site, p(t, T('o3') - 0.16, a - 1.4));
    code.style.transform = 'translateY(' + (-108 * (1 - fade(t, T('o2'), 1.5))) + 'px)';
    alpha(host, fade(t, T('o2'), 1.1)); alpha(domains, fade(t, T('o3'), 1.05));
    alpha(run, fade(t, a - 0.5, 0.9));
    alpha(title2, 1 - fade(t, b - 0.45, 0.5)); alpha(title3, fade(t, b + 0.1, 0.68));
    const shift = fade(t, b - 0.36, 1.48);
    alpha(summary, fade(t, a + 0.85, 0.8) * (1 - fade(t, b - 1, 0.6)));
    alpha(terminal, fade(t, a + 2.6, 0.9));
    scale(terminalTint, p(t, a + 1.75, T('o5') - 0.3));
    alpha(terminalTint, 1 - fade(t, T('o5'), 1));
    terminal.style.transform = 'translateX(' + (-928 * shift) + 'px)';
    rows.forEach(({ base, tint, ix, actionText, story, out, start, next }, i) => {
      alpha(base, fade(t, a + 1.45 + i * 0.64, 0.78));
      base.style.width = (1620 - 926 * shift) + 'px';
      const show = 1 - fade(t, b - 1.05, 0.64);
      alpha(ix, show * fade(t, a + 1.6 + i * 0.78, 0.65)); alpha(actionText, show * fade(t, start, 0.7));
      alpha(story, show * fade(t, start + 0.66, 0.8));
      alpha(out, fade(t, start + 1.4, 0.85));
      out.style.left = (928 * (1 - shift)) + 'px';
      scale(tint, p(t, start, next));
      alpha(tint, 1 - 0.86 * fade(t, next, 1.1));
    });
    alpha(versionLine, fade(t, T('o9') - 0.1, 0.82) * (1 - fade(t, b - 0.9, 0.8)));
    v.forEach((el, i) => alpha(el, fade(t, T('o9') + i * 0.48, 0.86)));
    alpha(same, fade(t, T('o10') + 1.45, 0.96));
    alpha(imp, fade(t, b + 1.85, 1.2));
    for (const [group, start] of [[c, T('o12') - 0.34], [headers, T('o12') + 1.15]]) {
      alpha(group.row, fade(t, start, 0.7));
      group.blocks.forEach((el, i) => alpha(el.g, fade(t, start + i * 0.055, 0.4)));
    }
    scale(totalBg, p(t, T('o13') + 1, z - 0.3));
    alpha(total, fade(t, T('o13') + 1.9, 1.12));
    alpha(counted, fade(t, T('o13') + 0.1, 0.9));
    alpha(question, fade(t, z - 0.27, 1.03));
    scale(questionTint, p(t, z + 0.2, s.end - 0.5));
    scale(underline, p(t, z + 0.15, s.end - 0.15));
  });
});
