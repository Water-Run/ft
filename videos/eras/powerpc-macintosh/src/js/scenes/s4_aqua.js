// 第四章「Aqua」：1999 年 8 月 Power Mac G4；2000 年 1 月展示 Mac OS X，界面叫 Aqua；2001 年 3 月上市；旧程序在 Classic 环境里照常运行。
// 事实只取自 research/FACTS.md（d1–d12）；展板上是真实照片（出处见 research/MATERIALS.md）；
// 屏幕上的 Aqua 界面是自绘的示意（按钮、滑块、窗口、Dock 的画法是通用的），不是苹果的原图。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, C, Y0, yearX } from '../world.js';
import { runway, board, plinth, g4, g5, imac, notebook, tower, glassCase, appBlock, softBox, screen, group, put, std, rbox, yearTag, arc, fly, pm6100, arch } from '../props.js';

scene('aqua', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const XG = yearX(1999.66), XD = 39, XC = XD, X5 = 45.5, A = 'assets/real/', C0 = T('d1') - 0.3;
  runway(w, { x0: yearX(1997.9), x1: yearX(2003.9), ticks: [1998, 1999, 2000, 2001, 2002, 2003] });
  w.shadow([XD - 4, 0, -2], 44, 4096);
  const photo = (src, x, z, ry, html, t, out, align = 'c', hgt = 3.4, off = out) => {
    const b = w.add(put(board(A + src, { h: hgt }), x, Y0, z, ry));
    show3(b, t - 0.3, { d: 0.5 });
    if (off != null) hide3(b, off, { d: 0.4 });
    w.label({ at: [x, hgt + 1.1, z], html, cls: 'note', align, v: 'b', dy: -10, t, out });
  };

  // d1 1999 年 8 月，Power Mac G4 发布
  const g4p = w.add(group());
  plinth(g4p, XG, 0, 5.2, 0.6, 6.2);
  hide3(g4p, T('d6') - 0.4, { d: 0.4 });
  const g4m = g4();
  g4m.position.set(XG, 0.6, 0);
  w.add(g4m);
  pop(g4m, C0, { d: 0.6 });
  hide3(g4m, T('d6') - 0.4, { d: 0.4 });       // 镜头去 d6 之前收掉，免得拉远后被画面左缘切到
  cue('chime', C0, 0.7);
  yearTag(w, 1999, 3.4, { t: C0 + 0.4, out: T('d2') - 0.4 });
  photo('g4_400.jpg', XG - 4.4, -4.2, 0.2, '照片 · Power Mac G4（石墨色）', C0 + 0.8, T('d3') - 0.4, 'r');
  w.label({ at: [XG, 6.0, 0], html: 'Power Mac G4<div class="s">1999 年 8 月发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d1', 'G4') - 0.2, out: T('d2') - 0.3 });

  // d2 苹果称它是第一台达到超级计算机水平的个人电脑（苹果的宣传口径）
  const sup = w.add(tower(10.5, '#3a404a', 3.4, 3.0));
  sup.position.set(XG, Y0, -5.2);
  pose(sup, T('d2', '超级') - 0.4, { sy: 1 }, { d: 1.2, ease: 'out3', base: { sy: 0.001 } });
  hide3(sup, T('d3') - 0.5, { d: 0.4 });
  cue('riser', T('d2', '超级') - 0.4, 0.5);
  photo('g4_inside.jpg', XG + 5.0, -4.2, -0.2, '照片 · Power Mac G4 机箱内部', T('d2') - 0.2, T('d3') - 0.4, 'l');
  w.label({ at: [XG, 11.5, -5.2], html: '每秒超过 10 亿次浮点运算<div class="s">苹果的宣传口径</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d2', '超级') + 0.3, out: T('d3') - 0.4 });

  // d3–d5 一台大显示器：先是真实的 Mac OS X 开机画面，再是自绘的 Aqua 界面（窗口缩进 Dock）
  const disp = w.add(group());
  disp.add(rbox(8.8, 5.8, 0.5, 0.2, std('#eef0f2', { roughness: 0.4 }), 0, 6.4, -0.3));
  disp.add(rbox(1.3, 3.2, 0.4, 0.1, std('#dfe3e7', { roughness: 0.5 }), 0, 1.8, -0.35));
  disp.add(rbox(4.6, 0.25, 2.4, 0.08, std('#dfe3e7', { roughness: 0.5 }), 0, 0.13, -0.1));
  const scr = screen(8, 5, { cw: 960 });
  scr.mesh.position.set(0, 6.4, -0.04);
  disp.add(scr.mesh);
  disp.position.set(XD, Y0, -1.5);
  show3(disp, T('d3') - 0.6, { d: 0.5 });
  w.onFrame((t) => scr.update(t));
  scr.still(T('d3') - 0.4, A + 'osx_startup.png', { bg: '#000000' });
  const T5 = T('d5', 'Dock') - 0.3, clamp01 = (v) => Math.min(1, Math.max(0, v));
  const rr = (c, x, y, wd, hgt, r) => {
    const q = Math.min(r, wd / 2, hgt / 2);
    c.beginPath();
    c.moveTo(x + q, y);
    c.arcTo(x + wd, y, x + wd, y + hgt, q);
    c.arcTo(x + wd, y + hgt, x, y + hgt, q);
    c.arcTo(x, y + hgt, x, y, q);
    c.arcTo(x, y, x + wd, y, q);
    c.closePath();
  };
  const aqua = (c, W, H) => {
    const e = clamp01((scr.now - T5) / 1.1);
    const k = e * e * (3 - 2 * e);
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1c63c4'); g.addColorStop(1, '#8fcbf7');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.88)'; c.fillRect(0, 0, W, 30);
    c.fillStyle = '#2f7fe0'; c.beginPath(); c.arc(36, 15, 9, 0, 7); c.fill();
    c.fillStyle = '#0b1b33'; c.font = '600 17px "Inter", "Sans SC"'; c.textBaseline = 'middle'; c.textAlign = 'left';
    ['文件', '编辑', '显示', '窗口', '帮助'].forEach((m, i) => c.fillText(m, 70 + i * 62, 16));
    c.fillStyle = 'rgba(255,255,255,0.42)'; rr(c, W / 2 - 190, H - 62, 380, 54, 14); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.stroke();
    ['#3fbcf5', '#ff8a33', '#7a5cc4', '#58b947', '#e2574c', '#f2c230'].forEach((col, i) => { c.fillStyle = col; rr(c, W / 2 - 170 + i * 58, H - 54, 38, 38, 9); c.fill(); });
    // 窗口：k 从 0 到 1 时缩进 Dock 的第一个图标
    c.save();
    c.translate(W / 2 - 151 * k, 246 + (H - 35 - 246) * k);
    c.scale(1 - 0.93 * k, 1 - 0.93 * k);
    c.shadowColor = 'rgba(0,20,60,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    c.fillStyle = 'rgba(250,252,255,0.94)'; rr(c, -260, -150, 520, 300, 12); c.fill();
    c.shadowColor = 'rgba(0,0,0,0)';
    const tg = c.createLinearGradient(0, -150, 0, -116);
    tg.addColorStop(0, '#f4f7fb'); tg.addColorStop(1, '#c9d3e0');
    c.fillStyle = tg; rr(c, -260, -150, 520, 34, 12); c.fill(); c.fillRect(-260, -128, 520, 12);
    ['#f0625d', '#f5bd4f', '#61c554'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(-240 + i * 20, -133, 6, 0, 7); c.fill(); });
    c.fillStyle = '#1b2a44'; c.font = '700 17px "Inter", "Sans SC"'; c.textAlign = 'center'; c.fillText('Aqua', 0, -132);
    const bg = c.createLinearGradient(0, -70, 0, -22);
    bg.addColorStop(0, '#9fd4ff'); bg.addColorStop(0.5, '#3f9bf0'); bg.addColorStop(1, '#1f6fd6');
    c.fillStyle = bg; rr(c, -210, -70, 150, 48, 24); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; rr(c, -200, -66, 130, 18, 9); c.fill();
    c.fillStyle = '#ffffff'; c.font = '700 22px "Inter", "Sans SC"'; c.fillText('好', -135, -44);
    c.fillStyle = '#c5cedb'; rr(c, -30, -52, 250, 12, 6); c.fill();
    c.fillStyle = '#3f9bf0'; rr(c, -30, -52, 150, 12, 6); c.fill();
    const kg = c.createRadialGradient(-2, -50, 2, 0, -46, 18);
    kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#8fb6e6');
    c.fillStyle = kg; c.beginPath(); c.arc(120, -46, 17, 0, 7); c.fill();
    c.strokeStyle = '#5f86c0'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(190,205,225,0.55)'; rr(c, 232, -104, 16, 240, 8); c.fill();
    c.fillStyle = '#3f9bf0'; rr(c, 232, -40, 16, 70, 8); c.fill();
    c.fillStyle = '#5b6b85';
    for (let i = 0; i < 3; i++) c.fillRect(-210, 10 + i * 34, 360 - i * 70, 12);
    c.restore();
  };
  scr.draw(T('d4') - 0.3, aqua, (tt) => Math.round(100 * clamp01((tt - T5) / 1.1)));
  photo('osx_public_beta_cd.jpg', XG + 3.6, -4.2, -0.2, '照片 · Mac OS X 公测版安装光盘', T('d3') + 0.3, T('d4') - 0.3, 'r', 3.4, T('d8') - 0.4);
  w.label({ at: [XD, 9.5, -1.5], html: 'Mac OS X<div class="s">2000 年 1 月展示</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d3', 'Mac') - 0.1, out: T('d4') - 0.3 });
  w.label({ at: [XD, 9.5, -1.5], html: 'Aqua<div class="s">Mac OS X 的界面</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, gloss: 'Aqua', t: T('d4', 'Aqua') - 0.1, out: T('d6') - 0.3 });
  w.label({ at: [XD + 1.4, 2.6, -1.4], html: 'Dock', cls: 'big blue', align: 'l', v: 'm', t: T('d5', 'Dock') + 0.4, out: T('d6') - 0.3 });
  cue('whoosh', T5, 0.4);

  // d6–d7 2001 年 3 月 24 日上市，售价 129 美元：显示器旁弹出一只自绘的软件盒
  const box = w.add(put(softBox('Mac OS X'), XD + 5.6, Y0, -1.2, -0.2));
  pop(box, T('d6', '正式') - 0.3, { d: 0.5 });
  hide3(box, T('d8') - 0.4, { d: 0.4 });
  cue('pop', T('d6', '正式') - 0.3, 0.6);
  w.label({ at: [XD, 9.5, -1.5], html: 'Mac OS X<div class="s">2001 年 3 月 24 日上市</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d6', '2001') + 0.05, out: T('d8') - 0.3 });
  w.label({ at: [XD + 5.6, 3.6, -1.2], html: '129 美元', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d7') + 0.2, out: T('d8') - 0.3 });
  cue('pop', T('d7') + 0.2, 0.7);

  // d8–d10 旧的 Mac OS 9 程序在 Classic 环境里照常运行；做法和 1994 年一样
  const cls = w.add(group());
  plinth(cls, XC, 3.0, 3.8, 0.5, 3.8);
  const cs = glassCase(3.2, 3.2, 3.2);
  cs.position.set(XC, 0.5, 3.0);
  cls.add(cs);
  const app = appBlock('#d8cfb8', 1.5);
  app.position.set(XC, 0.5, 3.0);
  cls.add(app);
  show3(cls, T('d8') - 0.4, { d: 0.5 });
  hide3(cls, T('d11') - 0.4, { d: 0.4 });
  photo('imac_os9.jpg', XD + 5.4, 2.6, -0.2, '照片 · Mac OS 9 与 iMac G3', T('d8') - 0.2, T('d11') - 0.4, 'r', 3.0);
  w.label({ at: [XC, 1.5, 3.8], html: 'Mac OS 9 程序', cls: 'note', align: 'c', v: 'm', t: T('d8') + 1.9, out: T('d11') - 0.4 });
  w.label({ at: [XC - 1.6, 2.4, 3.0], html: 'Classic<div class="s">Mac OS 9 的运行环境</div>', cls: 'big blue', dx: -10, align: 'r', v: 'm', gloss: 'Classic', t: T('d9', 'Classic') - 0.1, out: T('d11') - 0.4 });
  cue('chime', T('d9', 'Classic') - 0.1, 0.6);
  w.label({ at: [XD, 9.5, -1.5], html: '1994：68k 模拟器 → 2001：Classic', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d10', '1994') + 0.3, out: T('d11') - 0.4 });
  // 「让旧程序在新机器上继续跑」：三张小卡片依次从旧程序方块里浮起来
  for (let i = 0; i < 3; i++) {
    const slip = w.add(rbox(0.6, 0.06, 0.62, 0.025, std(C.ppc, { roughness: 0.4, emissive: C.ppc, emissiveIntensity: 0.2 }), XC + (i - 1) * 0.42, 1.7, 3.0 + (i % 2 ? 0.12 : -0.12)));
    const k = T('d10', '让') + 0.2 + i * 0.7;
    show3(slip, k - 0.2, { d: 0.3 });
    pose(slip, k, { y: i === 1 ? 2.52 : 2.35 }, { d: 0.9, ease: 'out3' });
    hide3(slip, T('d11') - 0.4, { d: 0.4 });
    cue('pop', k, 0.4 - i * 0.07);
  }

  // d10「做法和 1994 年一样」：把 1994 年的机器和模拟器拱再摆出来一次（第二章的同一套部件），放在玻璃柜左边
  const X94 = XD - 8.0;
  const old = w.add(group());
  plinth(old, X94, 1.2, 4.6, 2.0, 4.8, '#16325c');      // 深蓝展台：机器在上面，拱和方块在它前面，不互相遮挡
  const pm = pm6100();
  pm.position.set(X94, 2.0, 1.2);
  old.add(pm);
  show3(old, T('d10', '一样') - 0.5, { d: 0.5 });
  hide3(old, T('d11') - 0.6, { d: 0.4 });
  cue('pop', T('d10', '一样') - 0.5, 0.6);
  const emu = w.add(group());
  const ar = arch(2.0, C.ppc, 0.2);
  ar.position.set(X94, Y0, 4.6);
  emu.add(ar);
  for (let i = 0; i < 3; i++) {
    const b = appBlock('#d8cfb8', 1.2);
    b.position.set(X94 - 1.3 + i * 1.3, Y0, 4.6);
    emu.add(b);
    const k = T('d10', '让') + 0.2 + i * 0.45;
    pose(b, k, { y: Y0 + 1.2 }, { d: 0.32, ease: 'out2' });
    pose(b, k + 0.32, { y: Y0 }, { d: 0.32, ease: 'in2' });
    cue('pop', k, 0.4);
  }
  show3(emu, T('d10', '一样') - 0.1, { d: 0.5 });
  hide3(emu, T('d11') - 0.6, { d: 0.4 });
  w.label({ at: [X94, 3.1, 1.2], html: '1994 · 模拟器', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d10', '一样') + 0.2, out: T('d11') - 0.6 });

  // d11 2002 年 1 月：所有新 Mac 的默认系统
  const MINI = [[imac('#2b9bb3'), XD - 3.4, 0.45], [g4(), XD, 0.45], [notebook('pb'), XD + 3.4, 0.55]];
  MINI.forEach(([m, x, sc], i) => {
    m.position.set(x, Y0, 3.4);
    m.scale.setScalar(sc);
    w.add(m);
    const k = T('d11') - 0.2 + i * 0.22;
    pop(m, k, { s: sc, d: 0.5 });
    cue('pop', k, 0.5);
    hide3(m, T('d12') - 0.3, { d: 0.4 });
  });
  // 「Mac OS X 成为所有新 Mac 的默认系统」：牌子固定在左上角的深蓝壁纸上（白牌底压在深蓝上，画面变化才够大；压在白色支架上不够）
  w.label({ screen: [60, 24], html: 'Mac OS X<div class="s">所有新 Mac 的默认系统</div>', cls: 'big blue', t: T('d11', '所有') + 0.4, out: T('d12') - 0.3 });

  // d12 接下来登场的，是 G5
  const g5m = g5();
  g5m.position.set(X5, Y0, 0);
  w.add(g5m);
  pop(g5m, T('d12') + 0.2, { d: 0.6 });
  cue('chime', T('d12') + 0.2, 0.7);
  w.label({ at: [X5, 6.0, 0], html: 'Power Mac G5<div class="s">2003 年 6 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d12') + 0.8 });

  // ── 镜头 ──
  cam.track(s.start, { px: XG + 8, py: 8, pz: 27, tx: XG, ty: 3.2, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [XG, 2.6, 0], r0: 28, r1: 23, a0: 0.3, a1: -0.08, h0: 8, h1: 6.5 }, T('d2') - 0.5 - (s.start + 0.3), { ease: 'io2' });
  cam.to(T('d2') - 0.4, { px: XG + 3, py: 9, pz: 31, tx: XG + 1, ty: 5.8, tz: -2 }, { d: 2.0 });
  cam.to(T('d3') - 0.4, { px: XD - 4, py: 7.5, pz: 26, tx: XD - 1.5, ty: 5.6, tz: -1.5 }, { d: 2.2 });
  cam.to(T('d4') - 0.4, { px: XD, py: 6.6, pz: 24, tx: XD, ty: 5.8, tz: -1.5 }, { d: 1.8 });
  arc(cam, T('d5') - 0.5, [XD, 6.2, -1.5], [23, 22.5, 0.05, 0.3, 7.0, 6.8], 1.7, 0.8);
  cam.to(T('d6') - 0.4, { px: XD + 3, py: 7.5, pz: 30, tx: XD + 2, ty: 5.2, tz: -1.5 }, { d: 1.8 });
  cam.to(T('d8') - 0.4, { px: XD + 3.5, py: 6, pz: 21, tx: XD + 1.5, ty: 2.6, tz: 0 }, { d: 2.0 });
  cam.to(T('d10') - 0.4, { px: XD - 0.5, py: 8.5, pz: 31, tx: XD - 0.5, ty: 4.2, tz: -1 }, { d: 2.0 });   // 左边留给 1994 年的机器与拱
  cam.to(T('d11') - 0.4, { px: XD + 1, py: 8.5, pz: 30, tx: XD + 1, ty: 4.2, tz: -1 }, { d: 3.2 });   // 机器与展板居中，左上角留给牌子；镜头在「所有新 Mac」之前落定，牌子紧跟着出现
  fly(cam, T('d12') - 0.4, { px: X5 - 5, py: 6, pz: 17, tx: X5, ty: 3.4, tz: 0 }, 2.2);
});
