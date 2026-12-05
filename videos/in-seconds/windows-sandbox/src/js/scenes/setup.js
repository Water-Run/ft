// 上手：版本 → 硬件虚拟化 → 「启用或关闭 Windows 功能」勾选、重启 → 开始菜单打开 → .wsb 配置文件（断网、映射文件夹）。
scene('setup', ({ root, s }) => {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);                                // 镜头不动：屏幕就是一块固定的桌面
  const { fx, top } = layer(world);
  wallpaper(world);
  const tb = taskbar(world);
  const TBS = [1249, 919];
  dico(world, 'ico-bin.png', '回收站', 16, 130); dico(world, 'ico-folder.png', '文档', 16, 290);
  dico(world, 'ico-exe.png', '安装包.exe', 16, 450); dico(world, 'ico-zip.png', '样片.zip', 16, 610);
  // 启用之前任务栏上没有沙盒
  // 接着上一段：先在，随即淡出（还没启用）；重启回来再出现
  fromTo(tb.items.sandbox, s.start + 0.2, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power2.in' });
  fromTo(tb.items.sandbox, M.enabled + 0.1, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: FLUENT, immediateRender: false }); sfx('pop', M.enabled + 0.1, { g: 0.6 });
  F((t) => { tb.items.run.style.opacity = (t < s.start + 0.2) || (t >= M.s3 - 0.6) ? 1 : 0; });

  // s1：哪些版本带着沙盒（设置 · 系统信息）。念到「自带」，三行变绿；念到「没有」，家庭版变红
  const st = win(world, { x: 420, y: 130, w: 1120, h: 700, title: '设置', icon: 'ico-settings.png' });
  const sh = txt(st.body, 't-h', '系统 › 系统信息', 40, 24);
  const card = h('div', 'card', st.body); px(card, 40, 104, 1040, 510); card.dataset.name = '版本';
  const ch = txt(card, 't-b', '带有 Windows 沙盒的版本', 32, 20); ch.style.fontWeight = 600;
  const EDS = [['Windows 11 专业版', 1, '专业版'], ['Windows 11 企业版', 1, '企业版'], ['Windows 11 教育版', 1, '教育版'], ['Windows 11 家庭版', 0, '家庭版']];
  const t1 = Q(T('s1') - 0.2), tYes = Q(T('s1', '自带')), tNo = Q(T('s1', '没有'));
  winOpen(st.el, t1); sfx('pop', t1, { g: 0.4 });
  EDS.forEach(([n, ok, w], i) => {
    const r = blk(card, '', 16, 80 + i * 104, 1008, 92); css(r, { background: 'var(--card2)', borderRadius: '6px', outline: '1px solid var(--stroke)' }); r.dataset.name = n;
    const nm = txt(r, '', n, 28, 22); css(nm, { font: '400 34px/48px "SegUIVar", "YaHeiUI"' });
    const mk = glyph(r, ok ? 0xE73E : 0xE711, 930, 28, 36, ok ? 'var(--ok)' : 'var(--bad)'); mk.dataset.name = ok ? '有' : '没有';
    const tt = Q(T('s1', w) - 0.15);
    fin(r, tt, { from: { x: 40 }, d: 0.25 }); sfx('tick', tt, { g: 0.4, p: 0.3 });
    const tm = ok ? tYes + i * 0.08 : tNo;
    fin(mk, tm, { from: { scale: 0.85 }, d: 0.2 });
    fromTo(r, tm, { backgroundColor: '#FBFBFB' }, { backgroundColor: ok ? '#DFF6DD' : '#FDE7E9', duration: 0.12, immediateRender: false });
  });
  sfx('pop', tYes, { g: 0.5 }); sfx('tick', tNo, { g: 0.6 });
  winClose(st.el, Q(T('s2') + 0.15));

  // s2：硬件虚拟化（固件设置，示意）
  const fw = h('div', 'abs', world); px(fw, 220, 200, 760, 360); css(fw, { background: '#0A0A0A', borderRadius: '8px', boxShadow: 'var(--sh)' }); fw.dataset.name = '固件设置';
  const fh = txt(fw, 'mono', '固件设置（示意）', 36, 30); css(fh, { color: '#BBBBBB', fontSize: '28px' });
  const fr = txt(fw, '', 'CPU 虚拟化', 36, 150); css(fr, { font: '400 40px/52px "SegUIVar", "YaHeiUI"', color: '#FFFFFF' });
  const tg = blk(fw, '', 480, 150, 112, 52); css(tg, { borderRadius: '26px', outline: '2px solid #CCCCCC', outlineOffset: '-2px' }); tg.dataset.name = '开关';
  const kn = blk(tg, '', 12, 12, 28, 28); css(kn, { borderRadius: '50%', background: '#CCCCCC' });
  const tgl = txt(fw, '', '已开启', 610, 156); css(tgl, { font: '400 32px/40px "YaHeiUI"', color: '#FFFFFF' });
  const t2 = Q(T('s2') + 0.4), tOn = Q(Math.max(T('s2', '开启'), T('s2') + 0.9));
  winOpen(fw, t2); sfx('pop', t2, { g: 0.4, p: -0.3 });
  fromTo(kn, tOn, { x: 0, backgroundColor: '#CCCCCC' }, { x: 60, backgroundColor: '#FFFFFF', duration: 0.25, ease: FLUENT });
  fromTo(tg, tOn, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: '#4CC2FF', duration: 0.2 });
  fin(tgl, tOn + 0.1); sfx('pop', tOn, { g: 0.7 });
  const g1 = note(world, '<b>硬件虚拟化</b>：CPU 里让多个系统互相隔离、同时运行的功能', 220, 590, 740, '硬件虚拟化');
  fin(g1, Q(Math.max(T('s2', '硬件'), t2 + 0.3)), { from: { y: 10 } });

  // s3：「启用或关闭 Windows 功能」（按本机对话框的样式仿制）：滚到「Windows 沙盒」，勾选，确定，重启
  const fd = win(world, { x: 1000, y: 124, w: 835, h: 740, title: 'Windows 功能', icon: 'ico-features.png', bg: '#F0F0F0', noMax: true });
  const fdh = txt(fd.body, '', '启用或关闭 Windows 功能', 24, 22); css(fdh, { font: '400 34px/46px "YaHeiUI"', color: '#1E3287' });
  const hp = glyph(fd.body, 0xE9CE, 760, 26, 34, '#1E64C8');
  const fdd = h('div', 'abs', fd.body, '若要启用一种功能，请选择其复选框。若要关闭一种功能，请清除其复选框。填充的框表示仅启用该功能的一部分。'); px(fdd, 24, 84, 780); css(fdd, { font: '400 25px/36px "YaHeiUI"', whiteSpace: 'normal' });
  const lb = h('div', 'abs', fd.body); px(lb, 24, 170, 786, 396); css(lb, { background: '#FFFFFF', outline: '1px solid #ADADAD', overflow: 'hidden' }); lb.dataset.name = '功能列表';
  const list = h('div', 'abs', lb); px(list, 0, 0, 786, 1200);
  const ROWS = ['Microsoft XPS 文档写入程序', 'Microsoft 消息队列(MSMQ)服务器', 'MultiPoint Connector', 'NFS 服务', 'SMB 1.0/CIFS 文件共享支持', '', '', 'Windows 沙盒', 'Windows 虚拟机监控程序平台', '适用于 Linux 的 Windows 子系统', '虚拟机平台'];
  let sbChk = null, sbRow = null;
  ROWS.forEach((n, i) => {
    const y = 12 + i * 52;
    if (!n) { const gb = blk(list, '', 88, y + 16, 300 + i * 40, 18); css(gb, { background: '#E6E6E6', borderRadius: '9px' }); gb.dataset.name = '其他功能'; return; }
    const r = blk(list, '', 4, y, 778, 48); r.dataset.name = n;
    const c = blk(r, 'chk', 40, 9, 30, 30); c.dataset.name = '复选框';
    pic(r, 'ico-folder.png', 82, 6, 36, 36);
    const tx = txt(r, '', n, 128, 4); css(tx, { font: '400 27px/40px "SegUIVar", "YaHeiUI"' });
    if (i < 5) glyph(r, 0xE710, 6, 12, 24, '#555');
    if (n === 'Windows 沙盒') { sbChk = c; sbRow = r; }
  });
  const okB = h('div', 'btn', fd.body, '确定'); px(okB, 466, 596, 160); const noB = h('div', 'btn', fd.body, '取消'); px(noB, 646, 596, 160);
  const t3 = Q(T('s3') + 0.1), tScroll = Q(T('s3', '启用') - 0.1), tChk = Q(T('s3', '勾选')), tOk = Q(T('s3', '重启') - 0.45), tRb = Q(T('s3', '重启') + 0.1);
  winOpen(fd.el, t3); sfx('pop', t3, { g: 0.4, p: 0.3 });
  fromTo(list, tScroll + 0.3, { y: 0 }, { y: -7 * 52 + 120, duration: 0.7, ease: 'power3.inOut' }); sfx('tick', tScroll + 0.4, { g: 0.4 }); sfx('tick', tScroll + 0.6, { g: 0.35 });
  classSpans(sbRow, 'hot', [[tScroll + 1.0, 999]]);
  classSpans(sbChk, 'on', [[tChk, 999]]); sfx('tick', tChk, { g: 0.7, p: 0.3 });
  const SBY = 124 + 64 + 170 + 12 + 120;   // 滚动之后「Windows 沙盒」那一行的位置
  const cx1 = 1000 + 24 + 4 + 40 + 15, cy1 = SBY + 9 + 15;
  sfx('tick', tChk, { g: 0.5 });
  click(fx, tOk, 1000 + 466 + 80, 124 + 64 + 596 + 32); press(okB, tOk);
  // 重启：Windows 11 的重启画面（黑底、转圈的点、「正在重新启动」）
  const rb = blk(world, '', 0, 0, 1920, 968); rb.style.background = '#000'; rb.dataset.name = '重启';
  const spin = h('div', 'abs', rb); px(spin, 928, 400, 64, 64); spin.dataset.name = '转圈';
  for (let i = 0; i < 6; i++) { const d = blk(spin, '', 28, 0, 8, 8); css(d, { borderRadius: '50%', background: '#FFF', transformOrigin: '4px 32px' }); F((t) => { const a = ((t * 420 + i * 22 * (1 + 0.6 * Math.sin(t * 6))) % 360); d.style.transform = `rotate(${a.toFixed(1)}deg)`; }); }
  const rt = txt(rb, '', '正在重新启动', 0, 520); css(rt, { width: '1920px', textAlign: 'center', font: '400 34px/44px "YaHeiUI"', color: '#FFF' });
  fromTo(rb, tRb, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power1.inOut' });
  set(fd.el, tRb + 0.5, { autoAlpha: 0 }); set(fw, tRb + 0.5, { autoAlpha: 0 }); set(g1, tRb + 0.5, { autoAlpha: 0 });
  fout(rb, M.enabled - 0.5, { d: 0.55 }); sfx('thud', tRb, { g: 0.5 }); sfx('chime', M.enabled, { g: 0.45 });

  // s4：开始菜单里搜「沙盒」，打开；几秒后是一张新桌面
  const sm = h('div', 'abs', world); px(sm, 560, 150, 800, 700); css(sm, { background: 'rgba(242, 242, 242, .94)', backdropFilter: 'blur(40px)', borderRadius: '8px', boxShadow: 'var(--sh)', outline: '1px solid rgba(0,0,0,.1)' }); sm.dataset.name = '开始菜单';
  const sbx = h('div', 'abs', sm); px(sbx, 40, 36, 720, 68); css(sbx, { background: '#FFFFFF', borderRadius: '34px', outline: '2px solid var(--ac)', outlineOffset: '-2px' }); sbx.dataset.name = '搜索框';
  glyph(sbx, 0xE721, 26, 20, 28);
  const stx = txt(sbx, '', '', 72, 12); css(stx, { font: '400 30px/44px "YaHeiUI"' });
  const bm = txt(sm, '', '最佳匹配', 40, 140); css(bm, { font: '600 26px/36px "YaHeiUI"' });
  const res = h('div', 'abs', sm); px(res, 24, 186, 752, 120); css(res, { background: 'rgba(0,0,0,.05)', borderRadius: '6px' }); res.dataset.name = '搜索结果';
  pic(res, 'app-sbapp.png', 24, 20, 80, 80);
  const rn = txt(res, '', 'Windows Sandbox', 128, 22); css(rn, { font: '600 32px/42px "SegUIVar"' });
  const rk = txt(res, 't-s', '应用', 128, 66);
  const t4 = M.menu, tOpen = M.open;
  click(fx, t4 - 0.1, 636 + 37, 919);
  fromTo(sm, t4, { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: FLUENT }); sfx('whoosh', t4, { g: 0.4 });
  typeText(stx, '沙盒', t4 + 0.3, 10, { cursor: false });
  fin(res, t4 + 0.55, { from: { y: 8 } });
  click(fx, tOpen, 960, 396); press(res, tOpen);
  fromTo(sm, tOpen + 0.1, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 80, duration: 0.2, ease: 'power2.in', immediateRender: false });
  const W3 = sandboxWin(world, SB);
  winOpen(W3.el, tOpen + 0.2, { s: 0.9, y: 40, origin: '50% 100%' }); sfx('whoosh', tOpen + 0.2, { g: 0.45 });
  W3.ready(M.s3); sfx('chime', M.s3, { g: 0.4 });

  // s5：.wsb 配置文件。同一时间只能开一个沙盒：先关上这一个，再按配置文件启动
  const t5 = Q(T('s5') - 0.35);
  winClose(W3.el, t5 + 0.2);                                 // 同一时间只能开一个沙盒：先关上这一个，再按配置文件启动
  const np = win(world, { x: 420, y: 130, w: 900, h: 560, title: '试装.wsb - 记事本', icon: 'app-notepad.png', bg: '#FFFFFF' });
  const mb = txt(np.body, 't-s', '文件　　编辑　　查看', 24, 6); css(mb, { color: 'var(--tx)' });
  const CODE = ['<Configuration>', '  <Networking>Disable</Networking>', '  <MappedFolders>', '    <MappedFolder>', '      <HostFolder>C:\\带出</HostFolder>', '      <ReadOnly>false</ReadOnly>', '    </MappedFolder>', '  </MappedFolders>', '</Configuration>'];
  const tNet = Q(T('s5', '断网') - 0.1), tMap = Q(T('s5', '映射') - 0.1);
  const lines = CODE.map((c, i) => { const e = txt(np.body, 'code', esc(c), 28, 64 + i * 42); e.dataset.name = c.trim(); fin(e, (i === 0 || i === 8 ? t5 + 0.5 : i === 1 ? Math.max(tNet, t5 + 0.6) : tMap + (i - 2) * 0.06), { from: { x: -8 }, d: 0.2 }); return e; });
  const hl1 = blk(np.body, '', 20, 64 + 42, 860, 42); css(hl1, { background: 'var(--ac-l)', borderRadius: '4px' }); np.body.insertBefore(hl1, np.body.firstChild);
  const hl2 = blk(np.body, '', 20, 64 + 4 * 42, 860, 84); css(hl2, { background: 'var(--ac-l)', borderRadius: '4px' }); np.body.insertBefore(hl2, np.body.firstChild);
  fin(hl1, tNet + 0.1); fout(hl1, tMap); fin(hl2, tMap + 0.3);
  winOpen(np.el, t5 + 0.35); sfx('pop', t5 + 0.35, { g: 0.4, p: -0.5 }); sfx('tick', tNet, { g: 0.5 }); sfx('tick', tMap, { g: 0.5 });
  const hOut = dico(world, 'ico-folder.png', '带出', 190, 290); pop(hOut, tMap + 0.2); sfx('pop', tMap + 0.2, { g: 0.5, p: -0.8 });
  const wsb = dico(world, 'ico-wsb.png', '试装.wsb', 190, 130); pop(wsb, t5 + 0.3);
  const tDbl = Q(T('s5', '配置文件') + 0.05);
  winClose(np.el, M.s4 - 0.6);
  click(fx, tDbl, 190 + 84, 130 + 50, { double: true });
  const W4 = sandboxWin(world, SB);
  winOpen(W4.el, M.s4 - 0.65, { s: 0.9, y: 40, origin: '50% 100%' }); W4.ready(M.s4);
  const mOut = dico(W4.desk, 'ico-folder.png', '带出', 12, 324); pop(mOut, M.s4 + 0.1); sfx('pop', M.s4 + 0.1, { g: 0.6, p: 0.3 });
  W4.net.innerHTML = String.fromCodePoint(0xEB55); W4.net.dataset.name = '网络已断开';
  const off = txt(W4.desk, 'tip', '网络已断开', SB.w - 300, SB.h - 64 - 78 - 70); pop(off, M.s4 + 0.25, { s: 0.8 });
  const g2 = note(world, '<b>.wsb 配置文件</b>：XML 写成的启动设置；双击它，沙盒按这些设置启动', 420, 724, 900, '配置文件');
  fin(g2, Q(T('s5') + 0.2), { from: { y: 8 } }); fout(g2, M.s4 - 0.6);
  // 光标
  cursorOn(fx, t4 - 0.9, 1400, 700, [[t4 - 0.6, 673, 919, 0.45], [tOpen - 0.5, 960, 396, 0.4], [t5 + 0.4, 274, 180, Math.max(0.4, tDbl - t5 - 0.6)]], { out: M.s4 });
  cursorOn(fx, t3 + 0.1, 1300, 700, [[tScroll + 1.1, cx1 + 6, cy1 + 4, Math.max(0.3, tChk - tScroll - 1.2)], [tChk + 0.15, 1000 + 466 + 86, 124 + 64 + 596 + 36, Math.max(0.3, tOk - tChk - 0.25)]], { out: tRb });
  top();
});
