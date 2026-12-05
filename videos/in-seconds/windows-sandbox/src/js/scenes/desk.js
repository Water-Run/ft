// 主机桌面与桌面上发生的五段。open 场景建桌面的底层（壁纸、任务栏、主机的图标），这一层全片常驻（config.js 的 after() 不隐藏它）；
// 每一段的窗口、对话框、光标画在各自场景的画布上。跨场景的沙盒窗口在交接处（kernel 盖满全屏时）按同样的位置与状态重建一扇。
// 镜头：桌面是一张固定的屏幕，各场景的镜头都不动（docs/guides/scenes.md 第 3 节：镜头可以不动）。
const DESK = {};
// 各场景的画布：world 与固定的镜头，fx 是最上层（光标、涟漪、按键提示），场景建完后调 top() 把它提到最上面
function layer(root) {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);
  const fx = h('div', 'abs', world); px(fx, 0, 0, 1920, 968);
  return { world, fx, top: () => world.appendChild(fx) };
}
// 沙盒窗口：每次会话一扇。窗里的桌面在会话开始时出现。quiet：交接处重建的那一扇，入场藏在全屏的蓝色下面，不出声
function sandboxWindow(world, G, tIn, tReady, tOut, o = {}) {
  const w = win(world, { ...G, title: 'Windows 沙盒' });
  const load = h('div', 'abs', w.body); px(load, 0, 0, G.w, G.h - 52); load.dataset.name = '正在启动';
  const sp = svg('svg', { class: 'abs', width: 80, height: 80, viewBox: '0 0 96 96' }, load); px(sp, G.w / 2 - 40, (G.h - 52) / 2 - 70);
  svg('path', { d: 'M48 8 A40 40 0 1 1 12 30', 'stroke-width': 8, 'stroke-linecap': 'round', class: 's-ac' }, sp);
  sp.style.transformOrigin = '40px 40px';
  F((t) => { if (t > tIn - 0.5 && t < tReady + 0.5) sp.style.transform = `rotate(${((t * 300) % 360).toFixed(1)}deg)`; });
  const lt = txt(load, 't-n dim', '正在启动 Windows 沙盒', 0, (G.h - 52) / 2 + 30); css(lt, { width: G.w + 'px', textAlign: 'center' });
  const inner = h('div', 'inner', w.body); px(inner, 0, 0, G.w, G.h - 52); inner.dataset.name = '沙盒里的桌面';
  const itb = h('div', 'itb', inner); itb.dataset.name = '沙盒的任务栏';
  const st = h('div', 'abs', itb, ICON.start); px(st, G.w / 2 - 20, 8, 36, 36);
  const net = h('div', 'netchip' + (o.offline ? ' off' : ''), itb, (o.offline ? ICON.globeOff : ICON.globe) + (o.offline ? '网络已断开' : '网络已连接'));
  px(net, G.w - (o.offline ? 236 : 236), 8); net.dataset.name = o.offline ? '网络已断开' : '网络已连接';
  const bin = dico(inner, 'bin', '回收站', 40, 28, { blue: true });
  if (o.quiet) {
    // 交接：与上一场末尾那一扇完全相同，在同一刻原样接上，看不出切换
    fromTo(w.el, tIn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 });
    set(load, 0, { autoAlpha: 0 });
  } else {
    fromTo(w.el, tIn, { autoAlpha: 0, scale: 0.92, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out', transformOrigin: '50% 100%' });
    fromTo(inner, tReady - 0.25, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    set(load, tReady + 0.1, { autoAlpha: 0 });
    pop(bin, tReady + 0.05, { s: 0.6 });
    fromTo(itb, tReady + 0.3, { y: 52 }, { y: 0, duration: 0.35, ease: 'power3.out' });
    fin(net, tReady + (o.offline ? 0.3 : 0.7), { from: { x: 20 } });
  }
  if (tOut != null) fromTo(w.el, tOut, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.94, duration: 0.35, ease: 'power2.in', immediateRender: false });
  if (!o.quiet) sfx('whoosh', tIn, { g: 0.4 });
  const I = (x, y) => [x - G.x, y - G.y - 52];            // 画面坐标 → 窗里桌面的坐标
  return { ...w, inner, net, bin, I };
}
scene('open', ({ root }) => {
  const { world, fx, top } = layer(root);

  // ── 壁纸与任务栏（原创：几块平涂的大圆，不取 Windows 自带的壁纸）──
  const wall = h('div', 'wall', world);
  // 壁纸画成一整张背景图：几块大圆只是底纹，不是要读的框
  const circ = [[1730, 290, 550, 0.12], [1910, 810, 450, 0.26], [30, 930, 410, 0.12]].map(([x, y, r, a]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='%23005FB8' fill-opacity='${a}'/>`).join('');
  wall.style.backgroundImage = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='968'>${circ}</svg>")`;
  wall.dataset.name = '壁纸';
  const bar = h('div', 'taskbar', world); bar.dataset.name = '任务栏';
  const TBX = { start: 848, search: 904, explorer: 960, sandbox: 1016 };
  const tb = {};
  for (const k of ['start', 'search', 'explorer']) { tb[k] = h('div', 'tb-ico', bar, ICON[k]); tb[k].style.left = TBX[k] + 'px'; tb[k].dataset.name = '任务栏 ' + k; }
  tb.sandbox = h('div', 'tb-ico', bar, ICON.sandbox + '<div class="tb-run"></div>'); tb.sandbox.style.left = TBX.sandbox + 'px'; tb.sandbox.dataset.name = '任务栏 沙盒';
  const TBS = { x: TBX.sandbox + 24, y: 936 };            // 任务栏上沙盒图标的中心

  // ── 主机桌面左列的图标 ──
  const host = {
    doc: dico(world, 'folder', '文档', HOSTX, HOSTY.doc),
    exe: dico(world, 'exe', '安装包.exe', HOSTX, HOSTY.exe),
    zip: dico(world, 'zip', '样片.zip', HOSTX, HOSTY.zip),
    src: dico(world, 'folder', '素材', HOSTX, HOSTY.src),
    out: dico(world, 'folder', '带出', HOSTX, HOSTY.out),
  };
  Object.assign(DESK, { host, tb, TBS, world });

  // ════════ open：来路不明的安装包，弄乱电脑的担心，片名窗 ════════
  const tDrop = Q(T('o1', '解压') - 0.35);
  slide(host.exe, tDrop, { y: -60, d: 0.45 }); slide(host.zip, tDrop + 0.12, { y: -60, d: 0.45 });
  sfx('pop', tDrop + 0.1, { g: 0.7, p: -0.7 }); sfx('pop', tDrop + 0.22, { g: 0.55, p: -0.7 });
  const cur0 = cursorOn(fx, 0.15, 900, 520, [[tDrop + 0.2, 150, HOSTY.exe + 56, 0.8]], { out: T('o2', '沙盒') - 0.2 });
  const tip = txt(world, 'tip', '发布者：未知', 240, HOSTY.exe + 24); tip.dataset.gloss = '来路不明';
  fin(tip, T('o1', '来路') - 0.1, { from: { x: -16 } }); fout(tip, Tend('o1') + 0.2);
  // 弄乱电脑：一把文件从安装包里撒满桌面，再收回去（这只是担心，不是真的发生）
  const rnd = seeded(7), junk = [];
  const ex = HOSTX + 92, ey = HOSTY.exe + 48, tB = Q(T('o1', '弄乱') - 0.15), tR = Q(Tend('o1') + 0.1);
  for (let i = 0; i < 12; i++) {
    const x = 380 + (i % 6) * 240 + rnd() * 90, y = 170 + Math.floor(i / 6) * 330 + rnd() * 200;
    const j = h('div', 'abs', world, ICON.doc); px(j, x, y, 76, 76); j.dataset.name = '杂乱的文件';
    fromTo(j, tB + i * 0.03, { x: ex - x - 38, y: ey - y - 38, scale: 0.3, rotation: 0, autoAlpha: 0 }, { x: 0, y: 0, scale: 1, rotation: (rnd() - 0.5) * 40, autoAlpha: 1, duration: 0.45, ease: 'power3.out' });
    fromTo(j, tR + (11 - i) * 0.02, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: ex - x - 38, y: ey - y - 38, scale: 0.3, autoAlpha: 0, duration: 0.4, ease: 'power3.in', immediateRender: false });
    junk.push(j);
  }
  sfx('whoosh', tB, { g: 0.5, p: 0.2 }); sfx('pop', tB + 0.1, { g: 0.5 }); sfx('pop', tB + 0.22, { g: 0.4, p: 0.4 });
  sfx('whoosh', tR, { g: 0.45, p: -0.5 });

  // 片名窗：从开始按钮里打开的一扇窗，窗里是蓝色的沙盒桌面
  const tStart = Q(T('o2', '自带') - 0.1), tTitle = Q(T('o2', '沙盒') - 0.15);
  ring(fx, tStart, 872, 936); sfx('tick', tStart, { g: 0.6 });
  const tw = win(world, { x: 300, y: 140, w: 1320, h: 680, title: 'Windows 沙盒' });
  const tin = h('div', 'inner', tw.body); px(tin, 0, 0, 1320, 628);
  const k100 = txt(tin, 'paper', '100 秒了解', 96, 104); css(k100, { font: '700 44px "Inter", "Sans SC"' });
  const kT = txt(tin, 't-1 paper', 'Windows 沙盒', 88, 176);
  const kS = txt(tin, 't-3 paper', '系统自带的便携 VM', 96, 380);
  [k100, kT, kS].forEach((e) => { e.dataset.overlapOk = '1'; });
  const tbin = dico(tin, 'bin', '回收站', 1080, 40, { blue: true });
  fromTo(tw.el, tTitle, { autoAlpha: 0, scale: 0.2, x: 872 - 960, y: 936 - 480 }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
  sfx('whoosh', tTitle - 0.05, { g: 0.6 }); sfx('thud', tTitle + 0.4, { g: 0.8 });
  wipe(kT, tTitle + 0.35, { dir: 'l', d: 0.45 });
  fin(k100, tTitle + 0.25, { from: { y: 12 } }); fin(tbin, tTitle + 0.5);
  wipe(kS, Q(T('o2', '一台')), { dir: 'l', d: 0.45 }); sfx('pop', Q(T('o2', '一台')), { g: 0.6 });
  // 「用完就扔」：窗里的桌面上落下几个文件，随即被清空
  const tUse = Q(T('o2', '用完')), tToss = Q(T('o2', '扔') + 0.35);
  ['doc', 'zip', 'photo'].forEach((k, i) => {
    const f = h('div', 'abs', tin, ICON[k]); px(f, 760 + i * 120, 400, 88, 88); f.dataset.name = '用过的文件';
    pop(f, tUse + i * 0.1, { s: 0.5 });
    fromTo(f, tToss + i * 0.06, { autoAlpha: 1, y: 0, scale: 1 }, { autoAlpha: 0, y: 30, scale: 0.4, duration: 0.35, ease: 'power2.in', immediateRender: false });
  });
  sfx('pop', tUse, { g: 0.45, p: 0.3 }); sfx('whoosh', tToss, { g: 0.35, p: 0.3 });
  // 片名窗收进右上角，变成全片的沙盒状态
  fromTo(tw.el, M.meter - 0.55, { autoAlpha: 1, scale: 1, x: 0, y: 0 }, { autoAlpha: 0, scale: 0.18, x: 1680 - 960, y: 70 - 480, duration: 0.55, ease: 'power3.in', immediateRender: false });
  sfx('whoosh', M.meter - 0.55, { g: 0.5, p: 0.6 });

  top();
});

scene('enable', ({ root, s }) => {
  const { world, fx, top } = layer(root);
  const { host, tb, TBS } = DESK;
  // ════════ enable：版本、虚拟化、勾选功能、打开 ════════
  // e1：带有沙盒的版本
  const ed = win(world, { x: 620, y: 150, w: 1120, h: 560, title: '设置 · 系统信息', icon: 'start' });
  const eds = [['Windows 11 专业版', 1, '专业版'], ['Windows 11 企业版', 1, '企业版'], ['Windows 11 教育版', 1, '教育版'], ['Windows 11 家庭版', 0, '家庭版']];
  const t1in = Q(T('e1') - 0.3);
  fin(ed.el, t1in, { from: { y: 24 }, d: 0.35 }); sfx('pop', t1in, { g: 0.5 });
  const edRows = eds.map(([name, ok, word], i) => {
    const r = h('div', 'row', ed.body); px(r, 40, 36 + i * 110, 1040, 92); r.style.background = i === 3 ? 'var(--paper)' : 'var(--ac-1)';
    const n = txt(r, 't-4', name, 36, 22);
    const mark = h('div', 'abs', r, ok ? ICON.sandbox : ICON.cross); px(mark, 960, 18, 56, 56); mark.dataset.name = ok ? '有沙盒' : '没有沙盒';
    const tt = Q(T('e1', word) - 0.15);
    slide(r, tt, { x: 40, d: 0.35 }); sfx('tick', tt, { g: 0.5, p: 0.3 });
    pop(mark, ok ? Q(T('e1', '自带')) + i * 0.1 : Q(T('e1', '没有')), { s: 0.4 }); sfx(ok ? 'pop' : 'tick', ok ? Q(T('e1', '自带')) + i * 0.1 : Q(T('e1', '没有')), { g: ok ? 0.45 : 0.7, p: 0.5 });
    if (!ok) classAt(n, 'dim', Q(T('e1', '没有')) + 0.1);
    return r;
  });
  const here = txt(edRows[0], 't-n ac', '本机', 520, 26); here.style.fontWeight = 700; here.dataset.gloss = '本机';
  fin(here, Q(Tend('e1') - 0.4), { from: { x: -12 } });
  fout(ed.el, Q(Tend('e1') + 0.05), { to: { y: -20 } });

  // e2：固件里的虚拟化开关（示意）。面板与注解留到 e3 结束，步骤一路累积
  const fw = h('div', 'abs bg-ink r8', world); px(fw, 300, 170, 700, 330); fw.dataset.name = '固件设置';
  const fwh = txt(fw, 'mono paper', '固件设置（示意）', 40, 34); css(fwh, { fontSize: '30px' });
  const fwr = txt(fw, 't-4 paper', 'CPU 虚拟化', 40, 150);
  const tg = h('div', 'toggle', fw); px(tg, 520, 146); tg.dataset.name = '开关';
  const knob = h('i', '', tg);
  const tgL = txt(fw, 't-n paper', '已开启', 520, 222);
  const t2in = Q(T('e2') - 0.35), tOn = Q(T('e2', '开着'));
  wipe(fw, t2in, { dir: 't', d: 0.4 }); sfx('whoosh', t2in, { g: 0.4, p: -0.3 });
  fromTo(knob, tOn, { x: 0 }, { x: 56, duration: 0.3, ease: 'back.out(1.6)' });
  classAt(tg, 'on', tOn + 0.1);
  fin(tgL, tOn + 0.15); sfx('pop', tOn, { g: 0.8, p: -0.3 });
  const g2 = h('div', 'note', world, '<b>硬件虚拟化</b>：CPU 自带的一组功能，让一台电脑能同时运行彼此隔离的系统'); px(g2, 300, 528, 700); g2.dataset.gloss = '硬件虚拟化';
  fin(g2, Q(T('e2', '硬件')) - 0.1, { from: { y: 12 } });
  const tFwOut = Q(T('e3', '重启') + 0.1);

  // e3：「启用或关闭 Windows 功能」里勾选沙盒，确定，重启
  const fd = win(world, { x: 1060, y: 140, w: 780, h: 720, title: 'Windows 功能', icon: 'explorer' });
  const fdh = txt(fd.body, 't-b', '启用或关闭 Windows 功能', 36, 26); fdh.style.fontWeight = 700;
  const FEAT = [1, 0, 1, 0, 'sb', 0];
  let sbChk = null, sbRow = null;
  const fRows = FEAT.map((on, i) => {
    const r = h('div', 'row', fd.body); px(r, 24, 104 + i * 80, 732, 72);
    const c = h('div', 'chk' + (on === 1 ? ' on' : ''), r); if (on === 1) c.innerHTML = ICON.check;
    if (on === 'sb') { const n = h('div', 'nm', r, 'Windows 沙盒'); r.dataset.name = 'Windows 沙盒'; sbChk = c; c.innerHTML = ICON.check; c.firstChild.style.opacity = 0; sbRow = r; }
    else { const g = h('div', 'gbar', r); px(g, 76, 27, 240 + ((i * 97) % 200)); g.dataset.name = '其他功能'; }
    return r;
  });
  const ok = h('div', 'btn pri', fd.body, '确定'); px(ok, 440, 596, 140);
  const cancel = h('div', 'btn', fd.body, '取消'); px(cancel, 600, 596, 140);
  const t3in = Q(T('e3') - 0.4), tChk = Q(T('e3', '勾选')), tOk = Q(T('e3', '重启') - 0.4), tRb = Q(T('e3', '重启') + 0.1);
  fin(fd.el, t3in, { from: { y: 30 }, d: 0.35 }); sfx('pop', t3in, { g: 0.5, p: 0.4 });
  fRows.forEach((r, i) => fin(r, t3in + 0.3 + i * 0.12, { from: { x: 24 }, d: 0.3 }));
  // 念到「Windows 功能」时，列表里沙盒那一行亮起来
  const tFind = Q(T('e3', '功能') + 0.1);
  classAt(sbRow, 'hot', tFind); fromTo(sbRow, tFind, { scale: 1 }, { keyframes: [{ scale: 1.03, duration: 0.15 }, { scale: 1, duration: 0.25 }], immediateRender: false }); sfx('tick', tFind, { g: 0.5, p: 0.5 });
  const cx1 = 1060 + 24 + 18 + 18, cy1 = 140 + 52 + 104 + 4 * 80 + 36;
  cursorOn(fx, t3in + 0.1, 1500, 560, [[t3in + 0.2, cx1 + 8, cy1 + 4, Math.max(0.5, tChk - t3in - 0.35)], [tChk + 0.2, 1060 + 510, 140 + 52 + 624 + 4, 0.5]], { out: tRb });
  click(fx, tChk, cx1, cy1); classAt(sbChk, 'on', tChk); fromTo(sbChk.firstChild, tChk, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(2)', transformOrigin: '50% 50%' });
  click(fx, tOk, 1060 + 510, 140 + 52 + 624, { g: 0.7 });
  // 重启：桌面暗下去一会儿，回来时任务栏上多了沙盒
  const rb = blk(world, 'bg-ink', 0, 0, 1920, 968); rb.dataset.name = '重启';
  const rbT = txt(rb, 't-b paper', '正在重新启动', 0, 520); css(rbT, { width: '1920px', textAlign: 'center' });
  const spin = svg('svg', { class: 'abs', width: 96, height: 96, viewBox: '0 0 96 96' }, rb); px(spin, 912, 380);
  svg('path', { d: 'M48 8 A40 40 0 1 1 12 30', 'stroke-width': 8, 'stroke-linecap': 'round', class: 's-paper' }, spin);
  F((t) => { spin.style.transform = `rotate(${((t * 300) % 360).toFixed(1)}deg)`; });
  spin.style.transformOrigin = '48px 48px';
  fromTo(rb, tRb, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
  fout(rb, M.enabled - 0.3, { d: 0.35 });
  sfx('thud', tRb, { g: 0.6 }); sfx('chime', M.enabled, { g: 0.5 });
  set(fd.el, tRb + 0.35, { autoAlpha: 0 }); set(fw, tRb + 0.35, { autoAlpha: 0 }); set(g2, tRb + 0.35, { autoAlpha: 0 });
  pop(tb.sandbox, M.enabled + 0.1, { s: 0.3 }); sfx('pop', M.enabled + 0.1, { g: 0.7 });
  const tbRun = tb.sandbox.querySelector('.tb-run'); tbRun.dataset.name = '运行中';

  // e4：开始菜单里搜到沙盒，打开；几秒后窗口里出现一张新桌面
  const sm = win(world, { x: 660, y: 330, w: 600, h: 540, title: '开始', icon: 'start' });
  const sbx = h('div', 'abs r8', sm.body); px(sbx, 30, 26, 540, 70); sbx.style.background = 'var(--ink-1)'; sbx.dataset.name = '搜索框';
  const sIco = h('div', 'abs', sbx, ICON.search); px(sIco, 18, 17, 36, 36);
  const sTx = txt(sbx, 't-b', '', 72, 12);
  const res = h('div', 'row', sm.body); px(res, 30, 130, 540, 110); res.style.background = 'var(--ac-1)'; res.dataset.name = '搜索结果';
  const rI = h('div', 'abs', res, ICON.sandbox); px(rI, 22, 19, 72, 72);
  const rN = txt(res, 't-b', 'Windows 沙盒', 116, 12); rN.style.fontWeight = 700;
  const rK = txt(res, 't-n dim', '应用', 116, 60);
  const t4in = Q(T('e4') - 0.45), tOpen = Q(T('e4', '打开') + 0.05);
  fromTo(sm.el, t4in, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }); sfx('whoosh', t4in, { g: 0.4 });
  const tStart = Q(T('o2', '自带') - 0.1), tTitle = Q(T('o2', '沙盒') - 0.15);
  classSpans(tb.start, 'on', [[tStart, tTitle + 0.6], [t4in, tOpen + 0.2]]);
  typeText(sTx, '沙盒', t4in + 0.3, 8, { cursor: false });
  fin(res, t4in + 0.6, { from: { y: 10 } });
  cursorOn(fx, t4in + 0.2, 1000, 760, [[t4in + 0.3, 900, 560, Math.max(0.4, tOpen - t4in - 0.45)]], { out: tOpen + 0.5 });
  click(fx, tOpen, 896, 556);
  fromTo(sm.el, tOpen + 0.15, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 60, duration: 0.3, ease: 'power2.in', immediateRender: false });

  const W1 = sandboxWindow(world, WIN, Q(tOpen + 0.25), M.s1, null);
  set(W1.el, L.scenes.find((x) => x.id === 'kernel').start + 0.5, { autoAlpha: 0 });   // kernel 盖满全屏后交给 trial 那一扇
  sfx('chime', M.s1, { g: 0.55, p: 0.3 });
  const fresh = h('div', 'abs r8', world); px(fresh, WIN.x - 8, WIN.y - 8, WIN.w + 16, WIN.h + 16); css(fresh, { outline: '6px solid var(--ac)', outlineOffset: '-6px' }); fresh.dataset.name = '全新的桌面';
  fromTo(fresh, Q(T('e4', '全新') - 0.1), { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
  fout(fresh, Q(Tend('e4') + 0.6), { d: 0.4 }); sfx('tick', Q(T('e4', '全新') - 0.1), { g: 0.5, p: 0.3 });

  top();
});

scene('trial', ({ root, s }) => {
  const { world, fx, top } = layer(root);
  const { host, tb, TBS } = DESK;
  // ════════ trial：复制进去，装好，解出照片；关窗删除；重开是全新的 ════════
  // 从 kernel 收回来的那一扇：位置、状态与 enable 末尾相同
  const W1 = sandboxWindow(world, WIN, s.start - 0.6, s.start - 0.6, M.s1x + 0.25, { quiet: true });
  const [ax, ay] = [600, 350], [bx, by] = [600, 510], [cx, cy] = [800, 190], [dx, dy] = [800, 350];
  const pIn = (G, x, y) => G.I(x, y);
  const cpExe = dico(W1.inner, 'exe', '安装包.exe', ...pIn(W1, ax, ay), { blue: true });
  const cpZip = dico(W1.inner, 'zip', '样片.zip', ...pIn(W1, bx, by), { blue: true });
  const app = dico(W1.inner, 'app', '解压软件', ...pIn(W1, cx, cy), { blue: true });
  const pho = dico(W1.inner, 'photo', '照片.jpg', ...pIn(W1, dx, dy), { blue: true });
  const tCopy = Q(T('t1', '复制')), tPaste = Q(T('t1', '粘贴'));
  // 框选主机上的两个文件
  const tSel = Q(T('t1') - 0.1);
  const selR = h('div', 'abs', DESK.world);   // 框选画在主机图标的下面 px(selR, 28, HOSTY.exe - 12, 210, 308); css(selR, { background: 'var(--ac-1)', outline: '3px solid var(--ac)', outlineOffset: '-3px' }); selR.dataset.name = '框选';
  fromTo(selR, tSel, { autoAlpha: 0, width: 10, height: 10 }, { autoAlpha: 1, width: 210, height: 308, duration: 0.45, ease: 'power2.out' });
  fout(selR, tSel + 0.6, { d: 0.25 });
  DESK.world.insertBefore(selR, host.doc);
  cursorOn(fx, Q(T('t1') - 0.6), 980, 640, [[Q(T('t1') - 0.5), 30, HOSTY.exe - 10, 0.4], [tSel, 236, HOSTY.zip + 160, 0.45], [tCopy + 0.25, 760, 300, Math.max(0.5, tPaste - tCopy - 0.4)],
    [tPaste + 0.55, ax + 92, ay + 50, 0.45], [Q(T('t2', '解出') - 0.75), bx + 92, by + 50, 0.45], [Q(Tend('t2') + 0.1), 1768, 136, 0.6], [Q(T('t3', '确认') - 0.5), 1410, 660, 0.45], [M.s1x + 0.1, TBS.x, TBS.y - 6, 0.6]], { out: Q(T('t4', '全新')) });
  keys(fx, ['Ctrl', 'C'], 260, 520, tCopy, tCopy + 0.9);
  keys(fx, ['Ctrl', 'V'], 840, 320, tPaste, tPaste + 0.9);
  pop(cpExe, tPaste + 0.15); pop(cpZip, tPaste + 0.27); sfx('pop', tPaste + 0.15, { g: 0.7, p: -0.2 }); sfx('pop', tPaste + 0.27, { g: 0.55, p: -0.2 });
  // 装好解压软件
  const tInst = Q(T('t2') - 0.1), tUnz = Q(T('t2', '解出') - 0.3);
  click(fx, tInst, ax + 92, ay + 50, { double: true });
  const iw = win(world, { x: 1000, y: 300, w: 640, h: 230, title: '安装 解压软件', icon: 'exe' });
  const ip = h('div', 'prog', iw.body); px(ip, 40, 90, 560); ip.dataset.name = '安装进度';
  const ipi = h('i', '', ip);
  const ipt = txt(iw.body, 't-n dim', '正在安装', 40, 24);
  fin(iw.el, tInst + 0.25, { from: { scale: 0.95 } }); sfx('pop', tInst + 0.25, { g: 0.5, p: 0.3 });
  fromTo(ipi, tInst + 0.4, { width: 0 }, { width: 560, duration: Math.max(0.6, tUnz - tInst - 1.1), ease: 'power1.inOut' });
  fout(iw.el, tUnz - 0.5, { to: { scale: 0.95 } });
  pop(app, tUnz - 0.4); sfx('chime', tUnz - 0.4, { g: 0.35, p: -0.1 });
  click(fx, tUnz, bx + 92, by + 50, { double: true });
  // 照片从压缩包里出来，落到桌面上
  fromTo(pho, tUnz + 0.25, { autoAlpha: 0, scale: 0.4, x: bx - dx, y: by - dy }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
  sfx('pop', tUnz + 0.3, { g: 0.8 });
  // 解出来的照片在看图窗口里打开
  const tView = tUnz + 0.9;
  const pv = win(world, { x: 1010, y: 220, w: 720, h: 520, title: '照片.jpg', icon: 'photo' });
  const pvi = h('div', 'abs', pv.body, ICON.photo); px(pvi, 190, 40, 340, 340); pvi.dataset.name = '照片（看图）';
  const pvl = txt(pv.body, 'note dim', '在沙盒里解出来的', 0, 400); css(pvl, { width: '720px', textAlign: 'center' });
  fromTo(pv.el, tView, { autoAlpha: 0, scale: 0.3, x: dx + 92 - 1370, y: dy + 50 - 480 }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.45, ease: 'power3.out' });
  sfx('whoosh', tView, { g: 0.4, p: 0.4 });
  fout(pv.el, Q(T('t3') - 0.05), { to: { scale: 0.95 } });
  // 关窗：确认删除，窗里的东西一件件消失
  const tX = Q(T('t3', '关掉')), tCf = Q(T('t3', '确认') + 0.05), tDel = Q(T('t3', '删除'));
  click(fx, tX, 1768, 136);
  const dlg = win(world, { x: 1040, y: 380, w: 620, h: 330, title: 'Windows 沙盒' });
  const dq = h('div', 'note', dlg.body, '关闭后，沙盒里的全部内容都会被删除。'); px(dq, 36, 28, 548);
  const dOk = h('div', 'btn pri', dlg.body, '确定'); px(dOk, 300, 200, 140);
  const dNo = h('div', 'btn', dlg.body, '取消'); px(dNo, 456, 200, 140);
  fin(dlg.el, tX + 0.12, { from: { scale: 0.94 } }); sfx('pop', tX + 0.12, { g: 0.5, p: 0.3 });
  click(fx, tCf, 1410, 660);
  fout(dlg.el, tCf + 0.2, { to: { scale: 0.96 } });
  [cpExe, cpZip, app, pho].forEach((e, i) => {
    fromTo(e, tDel + i * 0.1, { autoAlpha: 1, scale: 1, y: 0 }, { autoAlpha: 0, scale: 0.3, y: 30, duration: 0.4, ease: 'power2.in', immediateRender: false });
  });
  sfx('whoosh', tDel, { g: 0.5, p: 0.2 });
  sfx('thud', M.s1x + 0.25, { g: 0.6, p: 0.2 });
  // 重开：会话 2，全新的桌面；原来摆东西的位置只剩虚线
  const tRe = Q(T('t4', '打开') - 0.05);
  click(fx, tRe, TBS.x, TBS.y);
  const W2 = sandboxWindow(world, WIN, tRe + 0.15, M.s2, null);
  set(W2.el, s.end, { autoAlpha: 0 });                    // boundary 开头按同样的状态接手
  const ghosts = [[ax, ay, '安装包.exe'], [bx, by, '样片.zip'], [cx, cy, '解压软件'], [dx, dy, '照片.jpg']].map(([x, y, n], i) => {
    const g = h('div', 'abs r8', W2.inner); px(g, ...W2.I(x, y), 184, 140);
    css(g, { outline: '3px dashed var(--paper)', outlineOffset: '-3px' }); g.dataset.name = '空位';
    const gl = txt(g, 't-n paper', n, 0, 96); css(gl, { width: '184px', textAlign: 'center', textDecoration: 'line-through' });
    const tg2 = Q(T('t4', '软件') - 0.2) + i * 0.08;
    fin(g, tg2, { a: 0.85, from: { scale: 1.06 } });
    fout(g, Q(Tend('t4') + 0.4) + i * 0.08, { d: 0.45 });
    return g;
  });
  sfx('tick', Q(T('t4', '软件') - 0.2), { g: 0.6, p: -0.2 }); sfx('tick', Q(T('t4', '照片') - 0.1), { g: 0.5, p: -0.1 });
  // 主机上的原件一直在
  const keepT = Q(T('t4', '都没了'));
  classSpans(host.exe, 'sel', [[tSel + 0.35, tPaste + 0.2], [keepT, keepT + 1.4]]); classSpans(host.zip, 'sel', [[tSel + 0.4, tPaste + 0.2], [keepT + 0.08, keepT + 1.4]]);
  const orig = h('div', 'abs r8', world); px(orig, HOSTX - 8, HOSTY.exe - 8, 200, 306); css(orig, { outline: '6px solid var(--ac)', outlineOffset: '-6px' }); orig.dataset.name = '主机上的原件';
  const origL = txt(world, 'tip', '主机上的原件还在', HOSTX + 210, HOSTY.exe + 120);
  const tOrig = Q(Tend('t4') + 1.0);
  fin(orig, tOrig, { from: { scale: 1.1 }, d: 0.3 }); fin(origL, tOrig + 0.1, { from: { x: -12 } }); sfx('tick', tOrig, { g: 0.5, p: -0.8 });
  fout(orig, s.end + 0.2); fout(origL, s.end + 0.2);

  top();
});

scene('boundary', ({ root, s }) => {
  const { world, fx, top } = layer(root);
  const { host, tb, TBS } = DESK;
  // ════════ boundary：配置文件断网、映射文件夹（只读 / 可写） ════════
  const W2 = sandboxWindow(world, WIN, s.start, s.start, M.s2x, { quiet: true });
  // b1：会话 2 的任务栏上写着「网络已连接」
  const tNet = Q(T('b1', '联网') - 0.25);
  const netRing = h('div', 'abs r8', W2.inner); px(netRing, WIN.w - 248, WIN.h - 52 - 52 - 4, 260, 52); css(netRing, { outline: '4px solid var(--ink)', outlineOffset: '-4px' }); netRing.dataset.name = '圈出网络';
  fin(netRing, tNet, { from: { scale: 1.15 }, d: 0.25 }); sfx('tick', tNet, { g: 0.7, p: 0.7 });
  // 配置文件
  const CODE = [
    ['<Configuration>', 0], ['  <Networking>Disable</Networking>', 'net'],
    ['  <MappedFolders>', 'map'], ['    <MappedFolder>', 'map'], ['      <HostFolder>C:\\素材</HostFolder>', 'map'], ['      <ReadOnly>true</ReadOnly>', 'map'], ['    </MappedFolder>', 'map'],
    ['    <MappedFolder>', 'map'], ['      <HostFolder>C:\\带出</HostFolder>', 'map'], ['      <ReadOnly>false</ReadOnly>', 'map'], ['    </MappedFolder>', 'map'], ['  </MappedFolders>', 'map'],
    ['</Configuration>', 0],
  ];
  const hiXml = (s) => esc(s).replace(/(&lt;\/?[A-Za-z]+&gt;)/g, '<span class="tg">$1</span>').replace(/(Disable|true|false)/g, '<span class="v">$1</span>');
  const EDX = 250, EDY = 110, LH = 38;
  const edt = win(world, { x: EDX, y: EDY, w: 730, h: 700, title: '试装.wsb - 记事本', icon: 'wsb' });
  const tEd = Q(T('b1', '配置文件') - 0.35);
  fin(edt.el, tEd, { from: { y: 30 }, d: 0.35 }); sfx('pop', tEd, { g: 0.5, p: -0.4 });
  const lines = CODE.map(([s, k], i) => {
    const e = h('div', 'code', edt.body, ''); px(e, 28, 20 + i * LH); e.dataset.name = s.trim();
    if (k === 0) { e.innerHTML = hiXml(s); fin(e, tEd + 0.1); } else if (k === 'map') e.innerHTML = hiXml(s);
    return e;
  });
  typeText(lines[1], hiXml(CODE[1][0]), Q(T('b1', '配置文件')), 30, { cursor: false });
  const g3 = h('div', 'note dim', edt.body, '<b>.wsb 配置文件</b>：XML 写成的启动设置，双击它，沙盒按这些设置启动'); px(g3, 28, 20 + 13 * LH + 32, 674); g3.dataset.gloss = '配置文件';
  fin(g3, Q(T('b1', '断开') - 0.3), { from: { y: 8 } });
  // 会话 3：按配置文件启动，网络断开
  const WB = { x: 1020, y: 110, w: 840, h: 760 };
  const W3 = sandboxWindow(world, WB, M.s3 - 0.55, M.s3, M.s3x, { offline: true });
  sfx('chime', M.s3, { g: 0.4, p: 0.5 });
  const offR = h('div', 'abs r8', W3.inner); px(offR, WB.w - 248, WB.h - 52 - 52 - 4, 260, 52); css(offR, { outline: '4px solid var(--paper)', outlineOffset: '-4px' }); offR.dataset.name = '圈出断网';
  fin(offR, M.s3 + 0.5, { from: { scale: 1.15 }, d: 0.25 }); fout(offR, Q(T('b2', '映射')), { d: 0.3 }); sfx('tick', M.s3 + 0.5, { g: 0.6, p: 0.7 });
  // b2：主机上的两个文件夹，映射进沙盒
  const tMapL = Q(T('b2', '文件夹') - 0.7), tMap = Q(T('b2', '映射'));
  for (let i = 2; i < 12; i++) fin(lines[i], tMapL + (i - 2) * 0.07, { from: { x: -10 }, d: 0.25 });
  sfx('tick', tMapL, { g: 0.5, p: -0.4 }); sfx('tick', tMapL + 0.35, { g: 0.4, p: -0.4 });
  pop(host.src, Q(T('b2', '主机') - 0.3)); pop(host.out, Q(T('b2', '主机') - 0.18)); sfx('pop', Q(T('b2', '主机') - 0.3), { g: 0.6, p: -0.8 });
  // 样片.zip 收进「素材」
  fromTo(host.zip, Q(T('b2', '文件夹')) - 0.1, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: 0, y: HOSTY.src - HOSTY.zip, scale: 0.4, autoAlpha: 0, duration: 0.45, ease: 'power2.in', immediateRender: false });
  const mSrc = dico(W3.inner, 'folder', '素材', ...W3.I(1060, 330), { blue: true });
  const mOut = dico(W3.inner, 'folder', '带出', ...W3.I(1060, 520), { blue: true });
  pop(mSrc, tMap + 0.1); pop(mOut, tMap + 0.22); sfx('pop', tMap + 0.1, { g: 0.7, p: 0.5 }); sfx('pop', tMap + 0.22, { g: 0.55, p: 0.5 });
  // 两条映射线：从主机的文件夹连到沙盒里同名的文件夹
  const ov = svg('svg', { class: 'abs', width: 1920, height: 968, viewBox: '0 0 1920 968' }, world); ov.style.pointerEvents = 'none';
  const LK = [[HOSTX + 150, HOSTY.src + 50, 1086, 380], [HOSTX + 150, HOSTY.out + 50, 1086, 570]];
  const bez = ([x0, y0, x3, y3], k) => { const x1 = x0, y1 = 990, x2 = x3 - 160, y2 = 990, u = 1 - k; return [u * u * u * x0 + 3 * u * u * k * x1 + 3 * u * k * k * x2 + k * k * k * x3, u * u * u * y0 + 3 * u * u * k * y1 + 3 * u * k * k * y2 + k * k * k * y3]; };
  const links = LK.map((p, i) => {
    const d = `M${p[0]},${p[1]} C${p[0]},990 ${p[2] - 160},990 ${p[2]},${p[3]}`;
    const pa = svg('path', { d, 'stroke-width': 5, 'stroke-dasharray': '14 10', 'stroke-linecap': 'round', class: 's-ac' }, ov); pa.dataset.name = '映射';
    fromTo(pa, tMap - 0.1 + i * 0.12, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
    return pa;
  });
  sfx('whoosh', tMap - 0.1, { g: 0.4 });
  const g4 = h('div', 'note onink', W3.inner, '<b>映射</b>：把主机上的文件夹接进沙盒，两边看到的是同一个文件夹'); px(g4, ...W3.I(1270, 704), 560); g4.dataset.gloss = '映射';
  fin(g4, tMap + 0.1, { from: { y: 10 } });
  // b3：只读。打开「素材」能看到压缩包，改不了
  const tRO = Q(T('b3', '只读') - 0.15), tLook = Q(T('b3', '只能看') - 0.2), tDeny = Q(T('b3', '不能改') - 0.05);
  const hl = h('div', 'hl', edt.body); px(hl, 16, 20 + 5 * LH, 690); hl.dataset.name = '只读这一行';
  edt.body.insertBefore(hl, edt.body.firstChild);
  fromTo(hl, tRO, { autoAlpha: 0, scaleX: 0.2, transformOrigin: '0% 50%' }, { autoAlpha: 1, scaleX: 1, duration: 0.3 }); fout(hl, Q(T('b4', '可写') - 0.2));
  const lockS = h('div', 'abs', mSrc, ICON.lock); px(lockS, 120, 52, 44, 44); lockS.dataset.name = '只读';
  pop(lockS, tRO + 0.15, { s: 0.3 }); sfx('pop', tRO + 0.15, { g: 0.5, p: 0.5 });
  const fv = win(world, { x: 1300, y: 250, w: 520, h: 270, title: '素材（只读）', icon: 'explorer' });
  const fvz = dico(fv.body, 'zip', '样片.zip', 40, 40);
  fin(fv.el, tLook + 0.15, { from: { scale: 0.94 } });
  cursorOn(fx, tRO - 0.1, 1500, 700, [[tRO, 1152, 384, 0.5], [tLook + 0.5, 1430, 380, 0.4], [Q(T('b4', '写进去') - 0.5), 1530, 600, 0.4]], { out: M.s3x });
  click(fx, tLook, 1152, 384, { double: true });
  const deny = txt(world, 'tip', '拒绝访问', 1480, 470); deny.dataset.name = '拒绝访问';
  fromTo(fvz, tDeny, { x: 0 }, { keyframes: [{ x: -12, duration: 0.06 }, { x: 12, duration: 0.08 }, { x: -8, duration: 0.07 }, { x: 0, duration: 0.07 }] });
  pop(deny, tDeny + 0.05, { s: 0.8, d: 0.25 }); sfx('error', tDeny, { g: 0.7, p: 0.5 });
  fout(deny, Q(Tend('b3') + 0.9)); fout(fv.el, Q(T('b4', '写进去') - 0.6), { to: { scale: 0.96 } });
  // b4：可写。照片写进「带出」，沿映射线落到主机的「带出」里；关窗以后它还在
  const tRW = Q(T('b4', '可写') - 0.15), tWr = Q(T('b4', '写进去') - 0.1), tGone = M.s3x;
  const hl2 = h('div', 'hl', edt.body); px(hl2, 16, 20 + 9 * LH, 690); hl2.dataset.name = '可写这一行';
  edt.body.insertBefore(hl2, edt.body.firstChild);
  fromTo(hl2, tRW, { autoAlpha: 0, scaleX: 0.2, transformOrigin: '0% 50%' }, { autoAlpha: 1, scaleX: 1, duration: 0.3 }); fout(hl2, Q(T('b5') + 0.3));
  const phoS = dico(W3.inner, 'photo', '照片.jpg', ...W3.I(1300, 530), { blue: true });
  // 只读也能读：从「素材」里的压缩包解出照片，放在沙盒自己的桌面上
  pop(phoS, tLook + 0.75); sfx('pop', tLook + 0.75, { g: 0.6, p: 0.6 });
  fromTo(phoS, tWr + 0.15, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: 1060 - 1300, y: 520 - 530, scale: 0.35, autoAlpha: 0, duration: 0.45, ease: 'power2.in', immediateRender: false });
  // 沿映射线回到主机的那张照片
  const fly = h('div', 'abs', world, ICON.photo); px(fly, 0, 0, 64, 64); fly.dataset.name = '照片（写回主机）';
  const tFly = tWr + 0.55, dFly = 0.9;
  F((t) => {
    const k = clamp((t - tFly) / dFly), on = t >= tFly && t < tFly + dFly + 0.05;
    const [x, y] = bez(LK[1], 1 - ease.io3(k));
    fly.style.transform = `translate(${(x - 32).toFixed(1)}px, ${(y - 32).toFixed(1)}px)`;
    fly.style.opacity = on ? 1 : 0;
  });
  sfx('whoosh', tFly, { g: 0.5, p: -0.3 });
  const badge = h('div', 'abs', host.out, ICON.photo); px(badge, 112, 40, 56, 56); badge.dataset.name = '带出里的照片';
  pop(badge, tFly + dFly, { s: 0.4 }); sfx('pop', tFly + dFly, { g: 0.8, p: -0.8 });
  links.forEach((pa) => fout(pa, tGone, { d: 0.35 }));
  fout(netRing, M.s2x - 0.05, { d: 0.2 });
  const keep = h('div', 'abs r8', world); px(keep, HOSTX - 6, HOSTY.out - 6, 196, 152); css(keep, { outline: '5px solid var(--ac)', outlineOffset: '-5px' }); keep.dataset.name = '还在';
  fin(keep, Q(T('b4', '还在') - 0.1), { from: { scale: 1.12 }, d: 0.3 }); sfx('chime', Q(T('b4', '还在') - 0.1), { g: 0.5, p: -0.8 });
  // b5：打开主机上的「带出」：关窗之后留下来的只有它
  const tB5 = Q(T('b5') - 0.2);
  fout(edt.el, tB5, { to: { x: -30 } });
  const ex2 = win(world, { x: 560, y: 170, w: 900, h: 560, title: '带出', icon: 'explorer' });
  const big = h('div', 'abs', ex2.body, ICON.photo); px(big, 330, 70, 240, 240); big.dataset.name = '照片.jpg（大）';
  const bigL = txt(ex2.body, 't-4', '照片.jpg', 0, 330); css(bigL, { width: '900px', textAlign: 'center' });
  const path = txt(ex2.body, 'mono dim', 'C:\\带出', 30, 420); css(path, { fontSize: '30px' });
  fromTo(ex2.el, tB5 + 0.25, { autoAlpha: 0, scale: 0.3, x: HOSTX + 92 - 1010, y: HOSTY.out + 60 - 450 }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
  sfx('whoosh', tB5 + 0.25, { g: 0.45, p: -0.4 }); sfx('thud', Q(T('b5', '写回')), { g: 0.5 });
  fout(keep, tB5 + 0.25);
  const tagH = txt(ex2.body, 'tip', '在主机上', 30, 466); css(tagH, { background: 'var(--ac)', fontWeight: 700 });
  slam(tagH, Q(T('b5', '写回') - 0.25), { from: 1.4, d: 0.3 });
  const keep2 = h('div', 'abs r8', world); px(keep2, HOSTX - 6, HOSTY.out - 6, 196, 152); css(keep2, { outline: '8px solid var(--ac)', outlineOffset: '-8px' }); keep2.dataset.name = '主机上的带出';
  fin(keep2, Q(Tend('b5') + 0.1), { from: { scale: 1.12 }, d: 0.3 }); sfx('tick', Q(Tend('b5') + 0.1), { g: 0.5, p: -0.8 });

  fout(ex2.el, L.scenes.find((x) => x.id === 'outro').start + 0.05, { to: { scale: 0.96 } });
  top();
});

scene('outro', ({ root, s }) => {
  const { world, fx, top } = layer(root);
  const { host, tb, TBS } = DESK;
  // ════════ outro：名单窗 ════════
  const tO = s.start;
  const cw = win(world, { x: 280, y: 130, w: 1360, h: 700, title: '关于这部视频' });
  fromTo(cw.el, tO + 0.25, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  sfx('pop', tO + 0.25, { g: 0.6 });
  const cT = txt(cw.body, 't-2', 'Windows<br>沙盒', 60, 60); cT.style.color = 'var(--ac)';
  const cS = txt(cw.body, 't-b dim', '系统自带的便携 VM', 64, 300);
  fin(cT, tO + 0.45, { from: { y: 16 } }); fin(cS, tO + 0.6, { from: { y: 12 } });
  const CR = (window.PROJECT && window.PROJECT.credits) || {}, lab = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const rows = [
    ['策划', CR.planner || ''],
    ...[...(CR.models || []), ...(CR.services || [])].map((m) => [(m.roles || []).map(lab).join(' · '), m.name]),
    ['开源视频 · ' + ((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'), String(CR.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')],
  ];
  rows.forEach(([k, v], i) => {
    const y = 40 + i * 120, last = i === rows.length - 1;
    const a = txt(cw.body, 'note dim', k, 560, y); css(a, { width: '760px', fontSize: '28px', lineHeight: '36px' });
    const b = txt(cw.body, (last ? 'mono ac' : '') + ' t-4', v, 560, y + 40); if (last) css(b, { fontSize: '38px' });
    const tt = tO + 0.6 + i * 0.85;
    fin(a, tt, { from: { x: 16 } }); fin(b, tt + 0.06, { from: { x: 16 } });
    sfx(last ? 'chime' : 'tick', tt, { g: last ? 0.5 : 0.55, p: 0.4 });
  });
  const ul = blk(cw.body, 'bg-ac', 560, 40 + (rows.length - 1) * 120 + 92, 700, 6); ul.dataset.name = '仓库地址下划线';
  fromTo(ul, tO + 0.6 + rows.length * 0.85 + 0.6, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'power2.out' });
  const cI = h('div', 'abs', cw.body, ICON.sandbox); px(cI, 64, 380, 120, 120); cI.dataset.name = '沙盒图标';
  pop(cI, tO + 6.2, { s: 0.5 }); sfx('pop', tO + 6.2, { g: 0.4 });
  top();
});
