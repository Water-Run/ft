// 第三章「蓝色」：1998 年 5 月 iMac 发布；上市 139 天卖出 80 万台；1999 年 1 月有了五种颜色。
// 事实只取自 research/FACTS.md（c1–c10）；展板上是真实照片（出处见 research/MATERIALS.md）。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, C, Y0, yearX } from '../world.js';
import { runway, board, imac, chip, g4, tower, group, put, std, rbox, yearTag, arc } from '../props.js';

scene('blue', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(1998.35), A = 'assets/real/', C0 = T('c1') - 0.3;
  runway(w, { x0: yearX(1995.6), x1: yearX(2001.8), ticks: [1996, 1997, 1998, 1999, 2000, 2001] });
  w.shadow([X + 4, 0, -2], 44, 4096);
  const photo = (src, x, z, ry, html, t, out, align = 'c', hgt = 3.4, off = out) => {
    const b = w.add(put(board(A + src, { h: hgt }), x, Y0, z, ry));
    show3(b, t - 0.3, { d: 0.5 });
    if (off != null) hide3(b, off, { d: 0.4 });
    w.label({ at: [x, hgt + 1.1, z], html, cls: 'note', align, v: 'b', dy: -10, t, out });
  };
  const bar = (o, x, hgt, color, wd, t, d) => {
    const b = w.add(tower(hgt, color, wd));
    b.position.set(x, Y0, -4.2);
    pose(b, t, { sy: 1 }, { d, ease: 'out3', base: { sy: 0.001 } });
    hide3(b, T('c9') - 0.6, { d: 0.4 });
    cue('riser', t, 0.5);
    return b;
  };

  // c1 1998 年 5 月 6 日：iMac 登台（章节卡一撤就到位）
  w.add(rbox(20.4, 0.5, 5.2, 0.08, std(C.stage, { roughness: 0.55 }), X, 0.25, 0));
  const bondi = imac('#2b9bb3');
  bondi.position.set(X, 0.5, 0);
  w.add(bondi);
  pop(bondi, C0, { d: 0.6 });
  cue('chime', C0, 0.7);
  hide3(bondi, T('c9') - 0.5, { d: 0.35 });
  yearTag(w, 1998, 3.4, { t: C0 + 0.4, out: T('c2') - 0.4 });
  yearTag(w, 1998, 3.4, { t: T('c6') + 1.5, out: T('c9') - 0.5 });
  photo('imac_bondi.jpg', X + 7.1, -4.2, -0.2, '照片 · 邦迪蓝 iMac G3', C0 + 0.8, T('c2') - 0.9, 'l', 3.4, T('c9') - 0.6);
  w.label({ at: [X, 5.6, 0], html: 'iMac<div class="s">1998 年 5 月 6 日发布</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c1', 'iMac') - 0.2, out: T('c2') - 0.3 });

  // c2 233 MHz 的 PowerPC G3，15 英寸显像管
  const g3 = chip('g3', 2.0);
  g3.position.set(X + 3.6, 3.6, 1.2);
  g3.rotation.x = 1.05;
  w.add(g3);
  pop(g3, T('c2', '233') + 0.3);
  hide3(g3, T('c3') - 0.4, { d: 0.4 });
  cue('pop', T('c2', '233') + 0.3, 0.7);
  photo('ppc750.jpg', X + 11.4, -3.6, -0.3, '照片 · PowerPC 750（G3）处理器', T('c2') - 0.2, T('c3') - 0.3, 'r');
  w.label({ at: [X + 3.6, 4.9, 1.2], html: 'PowerPC G3<div class="s">233 MHz</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c2', '233') + 0.8, out: T('c3') - 0.3 });
  w.label({ at: [X - 0.4, 3.2, 2.4], html: '15 英寸显像管', dx: -150, dy: -30, align: 'r', v: 'm', line: true, t: T('c2', '15') + 0.1, out: T('c3') - 0.3 });

  // c3 半透明的邦迪蓝，没有软驱：镜头绕到侧面看半透明的机身
  w.label({ at: [X, 4.95, 0], html: '半透明邦迪蓝', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c3', '半透明') + 0.1, out: T('c4') - 0.3 });
  w.label({ at: [X + 1.2, 1.6, 2.4], html: '没有软驱', cls: 'hot', dx: 110, dy: 60, align: 'l', v: 'm', line: true, t: T('c3', '没有') + 0.1, out: T('c4') - 0.3 });

  // c4 键盘和鼠标改用 USB
  photo('usb_mouse.jpg', X + 11.4, -3.6, -0.3, '照片 · Apple USB 鼠标', T('c4') - 0.3, T('c5') - 0.3, 'r');
  w.label({ at: [X + 8.6, 5.2, -2], html: 'USB 键盘与鼠标', cls: 'big blue', align: 'r', v: 'b', dy: -12, t: T('c4', 'USB') + 0.2, out: T('c5') - 0.3 });

  // c5 上市 139 天，卖出 80 万台
  bar(null, X - 11.5, 6.4, C.ppc, 2.8, T('c5', '卖出') - 0.3, 1.1);
  w.label({ at: [X - 11.5, 7.2, -4.2], html: '80 万台<div class="s">上市 139 天</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c5', '80') + 0.1, out: T('c6') - 0.3 });

  // c6–c8 截至 1998 年 12 月的季度净赚 1.52 亿美元；一年前同一季度是 4700 万
  bar(null, X + 3.55, 7.6, C.ppc, 2.6, T('c7') - 0.3, 1.2);
  bar(null, X - 3.55, 2.35, '#9aa3ad', 2.6, T('c8') - 0.3, 0.8);
  w.label({ at: [X + 3.55, 8.4, -4.2], html: '1.52 亿美元<div class="s">截至 1998 年 12 月的季度</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c7', '1.52') + 0.2, out: T('c9') - 0.4 });
  w.label({ at: [X - 3.55, 3.1, -4.2], html: '4700 万美元<div class="s">一年前同一季度</div>', align: 'c', v: 'b', dy: -12, t: T('c8', '4700') + 0.2, out: T('c9') - 0.4 });

  // c9 1999 年 1 月：五种颜色（中间那台由邦迪蓝换成蓝莓色）
  const FIVE = [['#f08a24', -8.8], ['#7a4bb8', -4.4], ['#2e6fd8', 0], ['#7cc242', 4.4], ['#d9366e', 8.8]];
  FIVE.forEach(([color, dx], i) => {
    const m = imac(color);
    m.position.set(X + dx, 0.5, 0);
    w.add(m);
    const k = T('c9') - 0.1 + i * 0.18;
    pop(m, k, { d: 0.5 });
    cue('pop', k, 0.5);
  });
  photo('imac_tangerine.png', X - 8.8, -4.6, 0.12, '照片 · 橘色 iMac G3 与 iBook', T('c9') + 0.2, T('c10') - 0.5, 'c', 5.2);
  photo('imac_indigo.jpg', X, -4.6, 0, '照片 · 靛蓝 iMac G3', T('c9') + 0.35, T('c10') - 0.5, 'c', 5.2);
  photo('imac_green.jpg', X + 8.8, -4.6, -0.12, '照片 · 绿色 iMac G3', T('c9') + 0.5, T('c10') - 0.5, 'c', 5.2);
  w.label({ at: [X, 8.1, -2], html: '五种颜色<div class="s">Blueberry · Grape · Tangerine · Lime · Strawberry</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c9', '五种') + 0.3, out: T('c10') - 0.4 });

  // c10 半年后，G4 发布
  const g4m = g4();
  g4m.position.set(X + 13.2, Y0, 0);
  w.add(g4m);
  pop(g4m, T('c10') + 0.2, { d: 0.6 });
  cue('chime', T('c10') + 0.2, 0.7);
  w.label({ at: [X + 13.2, 5.8, 0], html: 'Power Mac G4<div class="s">1999 年 8 月</div>', cls: 'big blue', align: 'c', v: 'b', dy: -12, t: T('c10') + 0.8 });

  // ── 镜头 ──
  cam.track(s.start, { px: X + 7, py: 8, pz: 29, tx: X, ty: 2.6, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.3, { c: [X, 2.6, 0], r0: 30, r1: 25, a0: 0.25, a1: -0.08, h0: 8, h1: 6.5 }, T('c2') - 0.5 - (s.start + 0.3), { ease: 'io2' });
  cam.to(T('c2') - 0.4, { px: X + 5, py: 7, pz: 23, tx: X + 2.6, ty: 3.0, tz: -1 }, { d: 1.8 });
  arc(cam, T('c3') - 0.6, [X, 2.6, 0], [16, 13.5, -0.45, -1.0, 4.6, 5.4], 2.0, 1.0);
  cam.to(T('c4') - 0.4, { px: X + 5, py: 7.5, pz: 27, tx: X + 5, ty: 3.0, tz: -1.5 }, { d: 2.0 });
  cam.to(T('c5') - 0.4, { px: X - 6, py: 8, pz: 25, tx: X - 7.5, ty: 3.4, tz: -2 }, { d: 2.0 });
  cam.to(T('c6') - 0.4, { px: X + 2, py: 9, pz: 33, tx: X + 2, ty: 3.8, tz: -1 }, { d: 2.2 });
  cam.hold(T('c7') + 1.6, T('c9') - 0.5 - (T('c7') + 1.6), { da: 0.02 });
  cam.to(T('c9') - 0.4, { px: X, py: 9.5, pz: 35, tx: X, ty: 3.8, tz: -1 }, { d: 2.0 });
  cam.to(T('c10') - 0.4, { px: X + 9.5, py: 6, pz: 17, tx: X + 13.2, ty: 3.3, tz: 0 }, { d: 2.2 });
});
