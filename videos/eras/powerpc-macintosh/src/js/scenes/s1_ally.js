// 第一章「结盟」：1991 年 10 月，苹果、IBM、摩托罗拉结盟；宏大的计划大多没做成，留下来的只有 PowerPC。
// 事实只取自 research/FACTS.md（a1–a10）；监视器里放的是 1991 年发布会的真实影像。
import { world3d, makeCamera, pose, show3, pop, cue, C, Y0, yearX } from '../world.js';
import { runway, tower, monitor, glassCase, plinth, chip, pm6100, group, put, std, rbox, appBlock, yearTag, arc, fly } from '../props.js';

scene('ally', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(1991), A = 'assets/real/', XM = yearX(1994.2);
  runway(w, { x0: yearX(1988.0), x1: yearX(1995.0), ticks: [1991, 1992, 1993, 1994] });
  w.shadow([X + 4, 0, -2], 36, 4096);
  const DIM = T('a9') + 0.2;            // a9 里整体压暗「其余计划」
  const dim = (o) => pose(o, DIM, { a: 0.16 }, { d: 0.9 });
  const rest = w.add(group());

  // ── 三方展台：名字只写文字，不画标志 ──
  const PART = [['苹果', C.ppc, X - 6], ['IBM', '#243a5e', X], ['摩托罗拉', C.alu, X + 6]];
  PART.forEach(([name, color, x]) => {
    plinth(rest, x, 0, 4.6, 1.0, 4.6);
    const tw = tower(3.6, color, 3.0);
    tw.position.set(x, 1.0, 0);
    rest.add(tw);
    pose(tw, T('a1', name) - 0.1, { sy: 1 }, { d: 0.9, ease: 'out3', base: { sy: 0.001 } });
    cue('pop', T('a1', name) - 0.1, 0.6);
    w.label({ at: [x, 2.8, 1.55], html: name, cls: 'big', align: 'c', v: 'm', t: T('a1', name) + 0.3, out: T('a6') - 0.5 });
  });
  yearTag(w, 1991, 2.4, { t: s.start + 0.6, out: T('a2') - 0.6 });

  // a2 开放标准的计算机平台：一块横在三方之上的平台
  const plat = rbox(18.6, 0.3, 5.6, 0.12, std(C.ppc, { roughness: 0.3, transparent: true, opacity: 0.88 }), X, 5.0, 0);
  rest.add(plat);
  show3(plat, T('a2') + 0.5, { d: 0.8 });
  cue('chime', T('a2') + 0.5, 0.6);
  w.label({ at: [X, 5.2, 2.8], html: '开放标准的计算机平台', cls: 'blue', align: 'c', v: 'b', dy: -14, t: T('a2') + 0.9, out: T('a4') - 0.3 });

  // a3 要挑战的：微软与英特尔在个人电脑上的支配地位（两块高墙）
  const wallM = std('#2a303a', { roughness: 0.7 });
  for (const dx of [0, 5.4]) rest.add(rbox(4.6, 15, 2.2, 0.12, wallM, X + 13 + dx, 7.5, -15));
  w.label({ at: [X + 15.7, 15.2, -15], html: '微软与英特尔<div class="s">个人电脑上的支配地位</div>', align: 'c', v: 'b', dy: -12, t: T('a3') + 0.7, out: T('a4') - 0.3 });

  // a4 处理器：以 IBM 的 POWER 架构为基础；旁边的监视器里是 1991 年发布会的真实影像
  const cpu = w.add(chip('601', 2.8));
  cpu.rotation.x = 1.0;
  cpu.position.set(X, 7.8, 0);
  pop(cpu, T('a4') + 0.4);
  cue('pop', T('a4') + 0.4, 0.8);
  w.label({ at: [X, 9.3, 0.9], html: 'PowerPC<div class="s">以 IBM 的 POWER 架构为基础</div>', cls: 'big blue', align: 'c', v: 'b', dy: -14, t: T('a4') + 0.8, out: T('a5') + 0.3 });
  const mon = monitor(w, { x: X + 15, z: -3.5, ry: -0.3 });
  mon.scr.still(s.start, A + 'frames/k91_powerpc.jpg');
  show3(mon.g, T('a4') - 0.3, { d: 0.6 });
  dim(mon.g);
  w.label({ at: [X + 15, 8.3, -3.2], html: '1991 年 10 月 · 发布会影像<div class="s">原始分辨率 720×480 · 再分发权利未解决</div>', cls: 'note', align: 'c', v: 'b', dy: -12, t: T('a4') + 1.0, out: T('a6') - 0.4 });

  // a5 IBM 和摩托罗拉生产，苹果把它装进麦金塔
  w.label({ at: [X, 4.9, 1.55], html: 'IBM 生产', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('a5', 'IBM') + 0.2, out: T('a6') - 0.4 });
  w.label({ at: [X + 6, 4.9, 1.55], html: '摩托罗拉生产', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('a5', '摩托罗拉') + 0.2, out: T('a6') - 0.4 });
  const mac = pm6100();
  mac.position.set(X + 15.5, Y0, 3.2);
  mac.rotation.y = -0.35;
  rest.add(mac);
  pose(mac, T('a5', '苹果') - 0.6, { x: X + 34 }, { d: 0, base: { x: X + 34 } });
  pose(mac, T('a5', '苹果') - 0.5, { x: X + 15.5 }, { d: 1.5, ease: 'out3' });
  pose(cpu, T('a5', '苹果') + 0.7, { x: X + 15.5, y: 3.2, z: 3.2, s: 0.55, rx: 0.4 }, { d: 1.3, ease: 'io3' });
  w.label({ at: [X + 15.5, 3.4, 4.2], html: '装进麦金塔', cls: 'blue', align: 'c', v: 'b', dy: -16, t: T('a5', '苹果') + 1.6, out: T('a6') - 0.4 });

  // a6–a8 没做成的：Taligent、Kaleida 两家软件公司；PReP、CHRP 两个开放标准
  const failG = w.add(group());
  show3(failG, T('a6') - 0.3, { d: 0.7 });
  dim(failG);
  const mon2 = monitor(w, { x: X - 14.3, z: -8.5, ry: 0.2 });
  mon2.scr.still(s.start, A + 'frames/k91_kaleida.jpg');
  mon2.scr.still(T('a7', 'Taligent') - 0.2, A + 'frames/k91_taligent.jpg');
  show3(mon2.g, T('a6') - 0.3, { d: 0.7 });
  dim(mon2.g);
  // 第二台监视器同样放 1991 年发布会的真实影像；它上方贴着画面顶边，标注固定在左上角
  w.label({ screen: [70, 56], html: '1991 年 10 月 · 发布会影像<div class="s">再分发权利未解决</div>', cls: 'note', t: T('a6') + 0.3, out: T('a9') + 0.1 });
  const CASES = [['Taligent', X - 17, '#7a5cc4'], ['Kaleida', X - 11.6, '#d9a521']];
  CASES.forEach(([name, x, color], i) => {
    plinth(failG, x, -1.5, 4.8, 0.8, 4.8);
    const cs = glassCase(4.4, 4.4, 4.4);
    cs.position.set(x, 0.8, -1.5);
    failG.add(cs);
    const app = appBlock(color, 1.6);
    app.position.set(x, 0.8, -1.5);
    failG.add(app);
    const k = T('a7', name);
    w.label({ at: [x, 5.4, 0.8], html: name, align: 'c', v: 'b', dy: -8, t: k + 0.2, out: T('a9') + 0.1 });
    w.label({ at: [x, 2.0, 0.8], html: '失败', cls: 'hot', align: 'c', v: 'm', t: Tend('a7') - 0.5 + i * 0.3, out: T('a9') + 0.1 });
    pose(app, Tend('a7') - 0.4 + i * 0.3, { s: 0.45 }, { d: 0.6, ease: 'in2' });
  });
  [['PReP', X - 17], ['CHRP', X - 11.6]].forEach(([name, x]) => {
    failG.add(rbox(3.6, 0.25, 2.4, 0.08, std('#9aa7b8', { roughness: 0.5 }), x, Y0 + 0.13, 4.2));
    w.label({ at: [x, 0.3, 5.5], html: name + '<div class="s">少有人采用</div>', align: 'c', v: 't', dy: 10, t: T('a8') + 0.3, out: T('a9') + 0.1 });
  });

  // a9 留下来的只有 PowerPC：其余全部压暗，处理器回到正中
  dim(rest);
  pose(cpu, DIM, { x: X, y: 6.2, z: 0, s: 1, rx: 1.0 }, { d: 1.0, ease: 'io3' });
  cue('whoosh', DIM, 0.5);
  w.label({ at: [X, 7.6, 0.9], html: '留下来的：PowerPC', cls: 'big blue', align: 'c', v: 'b', dy: -14, t: T('a9') + 1.1, out: T('a10') + 0.4 });

  // a10 两年半后，它进了苹果的机器：处理器沿跑道飞到 1994 年的位置
  const first = put(pm6100(), XM, Y0, 0);
  w.add(first);
  yearTag(w, 1994, 7, { t: T('a10') + 1.2 });
  pose(cpu, T('a10') + 0.3, { x: XM, y: 3.6, z: 0.4, s: 0.6, rx: 0.5 }, { d: 2.3, ease: 'io3' });
  cue('whoosh', T('a10') + 0.3, 0.6);
  w.label({ at: [X + 9, 0.2, 4.5], html: '约两年半', align: 'c', v: 't', dy: 12, t: T('a10') + 0.9, out: T('a10') + 2.6 });
  w.label({ at: [XM, 2.4, 2.2], html: 'Power Macintosh<div class="s">1994 年 3 月</div>', cls: 'blue', align: 'c', v: 'b', dy: -14, t: T('a10') + 2.3 });

  // ── 镜头 ──（弧线：先到起点，再绕注视点走；整段镜头都在三维里移动）  cam.track(s.start, { px: X + 6, py: 9, pz: 38, tx: X, ty: 3.5, tz: 0, fov: 26 }, []);
  cam.orbit(s.start + 0.2, { c: [X, 3.5, 0], r0: 38, r1: 31, a0: 0.16, a1: -0.12, h0: 9, h1: 7.5 }, 6.4, { ease: 'io2', sfx: false });
  cam.to(T('a2') - 0.4, { px: X - 3, py: 12, pz: 27, tx: X, ty: 4.2, tz: 0 }, { d: 2.0 });
  cam.to(T('a3') - 0.4, { px: X - 8, py: 8.5, pz: 36, tx: X + 8, ty: 7.5, tz: -9 }, { d: 2.2 });
  arc(cam, T('a4') - 0.9, [X + 7.5, 6.0, -1], [33, 29, -0.3, 0.12, 8.5, 7], 3.4, 1.1);
  cam.to(T('a5') + 0.4, { px: X + 8, py: 7.5, pz: 30, tx: X + 8, ty: 3.8, tz: 0 }, { d: 2.2 });
  cam.to(T('a6') - 0.5, { px: X - 12, py: 6.5, pz: 19, tx: X - 14.3, ty: 3.8, tz: -3 }, { d: 2.6 });
  cam.hold(T('a6') + 2.2, T('a9') - 0.6 - (T('a6') + 2.2), { da: 0.03 });
  arc(cam, T('a9') - 0.6, [X, 5.6, 0], [23, 20, 0.35, -0.2, 7, 6.5], 3.0, 1.2);
  fly(cam, T('a10') + 0.2, { px: XM - 7, py: 5.5, pz: 17, tx: XM - 1, ty: 2.6, tz: 0 }, 2.8);
});
