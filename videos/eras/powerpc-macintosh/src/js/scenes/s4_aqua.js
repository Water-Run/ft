// 第四章「Aqua」：1999 年 8 月 Power Mac G4；2000 年 1 月展示 Mac OS X，界面叫 Aqua；2001 年 3 月上市；旧程序在 Classic 环境里照常运行；2002 年成为默认系统。
// 事实只取自 research/FACTS.md（d1–d12）；照片窗里是真实照片（出处见 research/MATERIALS.md）；
// 显示器上的 Aqua 桌面与 Mac OS 9 窗口是自绘的示意（窗口、按钮、滑块、Dock 的画法是通用的），不是苹果的原图。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, Y0, yearX } from '../world.js';
import { runway, board, g4, g5, imac, notebook, appBlock, softBox, screen, group, put, std, rbox, yearTag, arc, fly, pm6100, arch, aquaTex, source } from '../props.js';
import * as THREE from 'three';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const sstep = (e) => { e = clamp01(e); return e * e * (3 - 2 * e); };
function rr(c, x, y, wd, hgt, r) {
  const q = Math.min(r, wd / 2, hgt / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + wd, y, x + wd, y + hgt, q);
  c.arcTo(x + wd, y + hgt, x, y + hgt, q);
  c.arcTo(x, y + hgt, x, y, q);
  c.arcTo(x, y, x + wd, y, q);
  c.closePath();
}
// 本片壁纸的同一套渐变：Aqua 桌面
function wallpaper(c, W, H) {
  const lg = c.createLinearGradient(0, 0, W, H);
  lg.addColorStop(0, '#19538d'); lg.addColorStop(0.53, '#75beda'); lg.addColorStop(1, '#f0faff');
  c.fillStyle = lg; c.fillRect(0, 0, W, H);
  const eg = c.createRadialGradient(W * 1.25, H * 0.68, 0, W * 1.25, H * 0.68, W * 0.78);
  eg.addColorStop(0.55, '#1157a4'); eg.addColorStop(0.72, '#64baeb'); eg.addColorStop(0.85, 'rgba(217,251,255,0.6)'); eg.addColorStop(1, 'rgba(217,251,255,0)');
  c.fillStyle = eg; c.fillRect(0, 0, W, H);
}
function menubar(c, W) {
  c.fillStyle = 'rgba(255,255,255,0.86)'; c.fillRect(0, 0, W, 30);
  c.fillStyle = '#2f7fe0'; c.beginPath(); c.arc(30, 15, 8, 0, 7); c.fill();
  c.fillStyle = '#0b1b33'; c.font = '600 17px "Inter", "Sans SC"'; c.textBaseline = 'middle'; c.textAlign = 'left';
  ['文件', '编辑', '显示', '窗口', '帮助'].forEach((m, i) => c.fillText(m, 62 + i * 62, 16));
}
const DOCK = ['#3fbcf5', '#ff8a33', '#7a5cc4', '#58b947', '#e2574c', '#f2c230'];
function dock(c, W, H) {
  c.fillStyle = 'rgba(255,255,255,0.42)'; rr(c, W / 2 - 190, H - 62, 380, 54, 14); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.stroke();
  DOCK.forEach((col, i) => {
    const x = W / 2 - 170 + i * 58, y = H - 54;
    const g = c.createLinearGradient(0, y, 0, y + 38); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col); g.addColorStop(1, col);
    c.fillStyle = g; rr(c, x, y, 38, 38, 9); c.fill();
  });
}
// Aqua 窗口：细条纹底、渐变标题栏、红黄绿三颗凝胶按钮、一颗凝胶按钮与一条滑块
function aquaWin(c, title) {
  c.shadowColor = 'rgba(0,20,60,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  c.fillStyle = '#eef0f3'; rr(c, -260, -150, 520, 300, 12); c.fill();
  c.shadowColor = 'rgba(0,0,0,0)';
  c.save(); rr(c, -260, -150, 520, 300, 12); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.65)'; for (let y = -150; y < 150; y += 4) c.fillRect(-260, y, 520, 2);
  const tg = c.createLinearGradient(0, -150, 0, -116); tg.addColorStop(0, '#f6f8fb'); tg.addColorStop(1, '#c7d0dc');
  c.fillStyle = tg; c.fillRect(-260, -150, 520, 34);
  c.restore();
  ['#ec5b56', '#f2b83c', '#5ec04f'].forEach((col, i) => {
    const g = c.createRadialGradient(-242 + i * 22, -137, 1, -240 + i * 22, -133, 8); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col); g.addColorStop(1, col);
    c.fillStyle = g; c.beginPath(); c.arc(-240 + i * 22, -133, 7, 0, 7); c.fill();
  });
  c.fillStyle = '#1b2a44'; c.font = '700 17px "Inter", "Sans SC"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 0, -132);
  const bg = c.createLinearGradient(0, -70, 0, -22);
  bg.addColorStop(0, '#a8dcff'); bg.addColorStop(0.48, '#4aa6f2'); bg.addColorStop(0.52, '#1d6fd4'); bg.addColorStop(1, '#49a9f6');
  c.fillStyle = bg; rr(c, -210, -70, 150, 48, 24); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.6)'; rr(c, -198, -66, 126, 17, 8); c.fill();
  c.fillStyle = '#ffffff'; c.font = '700 22px "Inter", "Sans SC"'; c.fillText('好', -135, -45);
  c.fillStyle = '#c5cedb'; rr(c, -30, -52, 250, 12, 6); c.fill();
  c.fillStyle = '#3f9bf0'; rr(c, -30, -52, 150, 12, 6); c.fill();
  const kg = c.createRadialGradient(-2, -50, 2, 0, -46, 18); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#8fb6e6');
  c.fillStyle = kg; c.beginPath(); c.arc(120, -46, 17, 0, 7); c.fill();
  c.strokeStyle = '#5f86c0'; c.lineWidth = 2; c.stroke();
  c.fillStyle = 'rgba(190,205,225,0.55)'; rr(c, 232, -104, 16, 240, 8); c.fill();
  c.fillStyle = '#3f9bf0'; rr(c, 232, -40, 16, 70, 8); c.fill();
  c.fillStyle = '#5b6b85';
  for (let i = 0; i < 3; i++) c.fillRect(-210, 10 + i * 34, 360 - i * 70, 12);
}
// Mac OS 9 的「白金」窗口：浅灰、方角、标题栏六道细横线、左边一个方形关闭框
function platinumWin(c) {
  c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 10; c.shadowOffsetX = 4; c.shadowOffsetY = 4;
  c.fillStyle = '#dedede'; c.fillRect(-200, -130, 400, 260);
  c.shadowColor = 'rgba(0,0,0,0)';
  c.strokeStyle = '#222'; c.lineWidth = 2; c.strokeRect(-200, -130, 400, 260);
  c.fillStyle = '#c8c8c8'; c.fillRect(-199, -129, 398, 24);
  c.fillStyle = '#8a8a8a'; for (let i = 0; i < 6; i++) c.fillRect(-180, -125 + i * 3.4, 360, 1.4);
  c.fillStyle = '#c8c8c8'; c.fillRect(-58, -129, 116, 24);
  c.fillStyle = '#e8e8e8'; c.fillRect(-190, -124, 14, 14); c.strokeStyle = '#333'; c.lineWidth = 1.5; c.strokeRect(-190, -124, 14, 14);
  c.fillStyle = '#111'; c.font = '600 15px "Inter", "Sans SC"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Untitled', 0, -116);
  c.fillStyle = '#ffffff'; c.fillRect(-190, -98, 364, 218);
  c.fillStyle = '#bbbbbb'; c.fillRect(176, -98, 16, 218);
  c.fillStyle = '#7a7a7a';
  [300, 330, 250, 310, 180].forEach((wd, i) => c.fillRect(-176, -80 + i * 30, wd, 8));
}

scene('aqua', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const XG = yearX(1999.66), XD = 39, X5 = 45.5, A = 'assets/real/', C0 = T('d1') - 0.3;
  const clip = [yearX(1997.9), yearX(2003.9), -7, 7];
  runway(w, { x0: yearX(1997.9), x1: yearX(2003.9), ticks: [1998, 1999, 2000, 2001, 2002, 2003] });
  w.shadow([XD - 4, 0, -2], 44, 4096);
  const photo = (src, x, z, ry, title, t, out, hgt = 3.4) => {
    const b = w.add(put(board(A + src, { h: hgt, title }), x, Y0, z, ry));
    show3(b, t - 0.3, { d: 0.5 });
    if (out != null) hide3(b, out, { d: 0.4 });
    return b;
  };

  // d1 1999 年 8 月，Power Mac G4 发布
  const g4m = g4();
  g4m.position.set(XG, Y0, 0);
  w.add(g4m);
  reflect(w, g4m, { clip });
  pop(g4m, C0, { d: 0.6 });
  hide3(g4m, T('d6') - 0.4, { d: 0.4 });       // 镜头去 d6 之前收掉，免得拉远后被画面左缘切到
  cue('chime', C0, 0.7);
  yearTag(w, 1999, 3.4, { t: C0 + 0.4, out: T('d2') - 0.4 });
  photo('g4_400.jpg', XG - 5.0, -4.6, 0.24, 'Power Mac G4（石墨色）', C0 + 0.8, T('d3') - 0.4, 3.6);
  w.label({ at: [XG, 5.4, 0], html: 'Power Mac G4<div class="s">1999 年 8 月发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d1', 'G4') - 0.2, out: T('d2') - 0.3 });

  // d2 苹果称它是第一台达到超级计算机水平的个人电脑：每秒超过 10 亿次浮点运算（苹果的宣传口径），数字往上数
  photo('g4_inside.jpg', XG + 5.2, -4.2, -0.22, 'Power Mac G4 机箱内部', T('d2') - 0.2, T('d3') - 0.4);
  const flops = w.label({ at: [XG, 5.4, 0], html: '每秒 <span class="n">0</span> 亿次以上<div class="s">浮点运算 · 苹果的宣传口径</div>', cls: 'big blue num', align: 'c', v: 'b', dy: -12, t: T('d2', '超级') - 0.3, out: T('d3') - 0.4 });
  {
    const n = flops.tag.querySelector('.n'), t0 = T('d2', '超级') - 0.2;
    let last = null;
    F((t) => { const v = String(Math.round(10 * sstep((t - t0) / 1.4))); if (v !== last) { n.textContent = v; last = v; } });
  }
  cue('riser', T('d2', '超级') - 0.2, 0.5);

  // d3–d5 一台大显示器：先是真实的 Mac OS X 开机画面，再是自绘的 Aqua 桌面（窗口缩进 Dock）
  const disp = w.add(group());
  disp.add(rbox(8.8, 5.8, 0.5, 0.2, std('#eef0f2', { roughness: 0.4 }), 0, 6.4, -0.3));
  disp.add(rbox(1.3, 3.2, 0.4, 0.1, std('#dfe3e7', { roughness: 0.5 }), 0, 1.8, -0.35));
  disp.add(rbox(4.6, 0.25, 2.4, 0.08, std('#dfe3e7', { roughness: 0.5 }), 0, 0.13, -0.1));
  const scr = screen(8, 5, { cw: 1024 });
  scr.mesh.position.set(0, 6.4, -0.04);
  disp.add(scr.mesh);
  disp.position.set(XD, Y0, -1.5);
  show3(disp, T('d3') - 0.6, { d: 0.5 });
  reflect(w, disp, { clip });
  w.onFrame((t) => scr.update(t));
  // 显示器上：d3 是 2000 年 1 月发布会的原片（Mac OS X 的结构图，最上面一层亮出 AQUA）；d4 是当年第一次演示的 Aqua 对话框（按钮、滑块）；
  // d5 是当年演示里窗口缩进 Dock 的原片；d6「正式上市」时换成真实的 Mac OS X 开机画面，d8 起是自绘的 Aqua 桌面，讲 Classic
  scr.clip(T('d3') - 0.3, A + 'clips/k00_aqua', 60, 12);
  scr.clip(T('d4') - 0.3, A + 'clips/k00_desk', 60, 12);
  source(w, '2000 年 1 月 · Macworld 旧金山 · 发布会影像 · 再分发权利未解决', T('d3') - 0.1, T('d6', '正式') - 0.3);
  const T5 = T('d5', 'Dock') - 0.3, T9 = T('d9', 'Classic') - 0.5;
  const desk = (c, W, H) => {
    const k = sstep((scr.now - T5) / 1.1), q = sstep((scr.now - T9) / 0.7);
    c.save(); c.scale(W / 960, H / 600); W = 960; H = 600;
    wallpaper(c, W, H);
    menubar(c, W);
    dock(c, W, H);
    // Aqua 窗口：k 从 0 到 1 时缩进 Dock 的第一个图标
    if (k < 0.999) {
      c.save();
      c.translate(W / 2 - 151 * k, 260 + (H - 35 - 260) * k);
      c.scale(1 - 0.93 * k, 1 - 0.93 * k);
      aquaWin(c, 'Aqua');
      c.restore();
    }
    // d9 Classic：一扇 Mac OS 9 的白金窗口在 Aqua 桌面上打开
    if (q > 0.001) {
      c.save(); c.globalAlpha = q;
      c.translate(W / 2 + 10, 270); c.scale(0.7 + 0.3 * q, 0.7 + 0.3 * q);
      platinumWin(c);
      c.restore();
    }
    c.restore();
  };
  const deskKey = (tt) => Math.round(100 * clamp01((tt - T5) / 1.1)) + ':' + Math.round(100 * clamp01((tt - T9) / 0.7));
  scr.clip(T('d5', 'Dock') - 2.5, A + 'clips/k00_genie', 43, 12);       // 当年的原片：窗口以「神灯」效果缩进 Dock，落进 Dock 的那一刻对到「Dock」
  scr.still(T('d6', '正式') - 0.2, A + 'osx_startup.png', { bg: '#000000' });
  scr.draw(T('d8') - 0.5, desk, deskKey);
  photo('osx_public_beta_cd.jpg', XG + 3.8, -4.2, -0.22, 'Mac OS X 公测版安装光盘', T('d3') + 0.3, T('d8') - 0.4);
  w.label({ at: [XD, 9.5, -1.5], html: 'Mac OS X<div class="s">2000 年 1 月展示</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, dx: 110, t: T('d3', 'Mac') - 0.1, out: T('d4') - 0.3 });
  w.label({ at: [XD, 9.5, -1.5], html: 'Aqua<div class="s">Mac OS X 的界面</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, dx: 110, gloss: 'Aqua', t: T('d4', 'Aqua') - 0.1, out: T('d6') - 0.3 });
  w.label({ at: [XD + 1.4, 3.85, -1.4], html: 'Dock', cls: 'big blue', align: 'l', dx: 20, v: 'm', t: T('d5', 'Dock') + 0.4, out: T('d6') - 0.3 });
  cue('whoosh', T5, 0.4);

  // d6–d7 2001 年 3 月 24 日上市，售价 129 美元：显示器旁弹出一只自绘的软件盒
  const box = w.add(put(softBox('Mac OS X'), XD + 5.8, Y0, -1.2, -0.2));
  reflect(w, box, { clip });
  pop(box, T('d6', '正式') - 0.3, { d: 0.5 });
  hide3(box, T('d8') - 0.4, { d: 0.4 });
  cue('pop', T('d6', '正式') - 0.3, 0.6);
  w.label({ at: [XD, 9.5, -1.5], html: 'Mac OS X<div class="s">2001 年 3 月 24 日上市</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d6', '2001') + 0.05, out: T('d8') - 0.3 });
  w.label({ at: [XD + 5.8, 3.4, -1.2], html: '129 美元', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d7') + 0.2, out: T('d8') - 0.3 });
  cue('pop', T('d7') + 0.2, 0.7);

  // d8–d9 旧的 Mac OS 9 程序在 Classic 环境里照常运行：桌面上开出一扇 OS 9 的窗口；显示器前，OS 9 程序（白金色的砖）从 Classic 的拱下过去
  photo('imac_os9.jpg', XD + 6.6, 1.4, -0.3, 'Mac OS 9 与 iMac G3', T('d8') + 0.2, T('d11') - 0.4, 3.0);
  const XC = XD + 0.4, ZC = 3.4;
  const cls = w.add(group());
  const car = arch(2.1, C.ppc, 0.18);
  car.position.set(XC, Y0, ZC);
  cls.add(car);
  const os9 = [];
  for (let i = 0; i < 3; i++) { const b = appBlock('#c9cbcf', 0.9); b.position.set(XC - 1.25 + i * 1.25, Y0, ZC); cls.add(b); os9.push(b); }
  show3(cls, T('d8') + 0.2, { d: 0.5 });
  pose(car, T('d9', 'Classic') - 0.3, { s: 1 }, { d: 0.6, ease: 'back', base: { s: 0.001 } });
  hide3(cls, T('d11') - 0.4, { d: 0.4 });
  w.label({ at: [XC - 2.6, 0.5, ZC], html: 'Mac OS 9 程序', cls: 'note', align: 'r', v: 'm', dx: -10, t: T('d8') + 0.6, out: T('d11') - 0.4 });
  w.label({ at: [XD - 1.0, 6.6, -1.4], html: 'Classic<div class="s">Mac OS 9 的运行环境</div>', cls: 'big blue', dx: -260, dy: -40, align: 'r', v: 'm', line: true, gloss: 'Classic', t: T('d9', 'Classic') - 0.1, out: T('d11') - 0.4 });
  cue('chime', T('d9', 'Classic') - 0.1, 0.6);

  // d10 做法和 1994 年一样：1994 年的机器和它的模拟器拱（第二章的同一套部件）摆在左边，两边的程序同时过拱
  const X94 = XD - 8.6;
  const old = w.add(group());
  const pm = pm6100();
  pm.position.set(X94, Y0, 0.6);
  old.add(pm);
  const ear = arch(2.0, C.ppc, 0.18);
  ear.position.set(X94, Y0, ZC);
  old.add(ear);
  const b94 = [];
  for (let i = 0; i < 3; i++) { const b = appBlock('#d8cfb8', 0.9); b.position.set(X94 - 1.25 + i * 1.25, Y0, ZC); old.add(b); b94.push(b); }
  reflect(w, pm, { clip });
  show3(old, T('d10', '一样') - 0.5, { d: 0.5 });
  hide3(old, T('d11') - 0.6, { d: 0.4 });
  cue('pop', T('d10', '一样') - 0.5, 0.6);
  w.label({ at: [X94, 2.4, ZC], html: '1994 · 68k 模拟器', cls: 'blue', align: 'c', v: 'b', dy: -12, t: T('d10', '一样') + 0.1, out: T('d11') - 0.6 });
  w.label({ at: [XC, 2.5, ZC], html: '2001 · Classic', cls: 'blue', align: 'c', v: 'b', dy: -12, t: T('d10', '一样') + 0.3, out: T('d11') - 0.6 });
  // 「让旧程序在新机器上继续跑」：两边的程序砖一起跳过拱下
  for (const set of [os9, b94]) set.forEach((b, i) => {
    for (let n = 0; n < 2; n++) {
      const k = T('d10', '让') + n * 1.0 + i * 0.12;
      pose(b, k, { y: Y0 + 1.0 }, { d: 0.3, ease: 'out2' });
      pose(b, k + 0.3, { y: Y0 }, { d: 0.3, ease: 'in2' });
    }
  });
  cue('pop', T('d10', '让'), 0.4);
  cue('pop', T('d10', '让') + 1.0, 0.4);

  // d11 2002 年 1 月：所有新 Mac 的默认系统——三台新机器的屏幕一起亮成 Aqua 桌面
  const aq = aquaTex();
  const MINI = [[imac('#2b9bb3'), XD - 3.4, 0.62], [g4(), XD, 0.5], [notebook('pb'), XD + 3.6, 0.72]];
  MINI.forEach(([m, x, sc], i) => {
    m.position.set(x, Y0, 3.6);
    m.scale.setScalar(sc);
    w.add(m);
    reflect(w, m, { clip });
    const k = T('d11') - 0.2 + i * 0.22;
    pop(m, k, { s: sc, d: 0.5 });
    cue('pop', k, 0.5);
    hide3(m, T('d12') - 0.3, { d: 0.4 });
    const sm = m.userData.screen;
    if (sm) {
      const ov = new THREE.Mesh(sm.geometry, new THREE.MeshBasicMaterial({ map: aq, toneMapped: false, transparent: true }));
      ov.position.copy(sm.position); ov.rotation.copy(sm.rotation); ov.position.z += 0.006;
      sm.parent.add(ov);
      pose(ov, T('d11', '所有') - 0.1 + i * 0.25, { a: 1 }, { d: 0.6, base: { a: 0 } });
    }
  });
  cue('chime', T('d11', '所有'), 0.6);
  // 同一天发布的液晶屏 iMac（真实照片）
  photo('imac_g4.jpg', XD - 7.6, 1.0, 0.35, 'iMac G4 · 2002 年 1 月 7 日发布', T('d11') + 0.4, T('d12') - 0.3, 3.2);
  w.label({ at: [XD, 3.1, 3.6], html: 'Mac OS X<div class="s">2002 年 1 月起</div>', cls: 'blue', align: 'c', v: 'b', dy: -24, t: T('d11', '所有') + 0.4, out: T('d12') - 0.3 });

  // d12 接下来登场的，是 G5
  const g5m = g5();
  g5m.position.set(X5, Y0, 0);
  w.add(g5m);
  reflect(w, g5m, { clip });
  pop(g5m, T('d12') + 0.2, { d: 0.6 });
  cue('chime', T('d12') + 0.2, 0.7);
  w.label({ at: [X5, 5.8, 0], html: 'Power Mac G5<div class="s">2003 年 6 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('d12') + 0.8 });

  // ── 镜头 ──
  cam.track(s.start, { px: XG + 8, py: 7.5, pz: 27, tx: XG, ty: 3.0, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [XG, 2.4, 0], r0: 28, r1: 23, a0: 0.3, a1: -0.08, h0: 7.5, h1: 6.2 }, T('d2') - 0.5 - (s.start + 0.3), { ease: 'io2' });
  cam.to(T('d2') - 0.4, { px: XG + 2, py: 7.5, pz: 26, tx: XG + 1, ty: 3.6, tz: -2 }, { d: 2.0 });
  cam.to(T('d3') - 0.4, { px: XD - 4, py: 7.5, pz: 26, tx: XD - 1.5, ty: 5.6, tz: -1.5 }, { d: 2.2 });
  cam.to(T('d4') - 0.4, { px: XD, py: 6.6, pz: 22, tx: XD, ty: 5.9, tz: -1.5 }, { d: 1.8 });
  arc(cam, T('d5') - 0.5, [XD, 6.0, -1.5], [21, 20.5, 0.05, 0.28, 7.0, 6.8], 1.7, 0.8);
  cam.to(T('d6') - 0.4, { px: XD + 3, py: 7.5, pz: 30, tx: XD + 2, ty: 5.2, tz: -1.5 }, { d: 1.8 });
  cam.to(T('d8') - 0.4, { px: XD + 1.5, py: 7.4, pz: 26, tx: XD + 1.4, ty: 3.4, tz: 0.4 }, { d: 2.0 });
  cam.to(T('d10') - 0.4, { px: XD - 4, py: 8.5, pz: 29, tx: XD - 4, ty: 3.8, tz: 0 }, { d: 2.0 });   // 左边是 1994 年的机器与拱，右边是显示器与 Classic 的拱
  cam.to(T('d11') - 0.4, { px: XD - 2.2, py: 7.8, pz: 22, tx: XD - 2.2, ty: 2.6, tz: 2.2 }, { d: 2.6 });
  fly(cam, T('d12') - 0.4, { px: X5 - 5, py: 6, pz: 17, tx: X5, ty: 3.0, tz: 0 }, 2.2);
});
