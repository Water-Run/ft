// 第一章「结盟」：1991 年 10 月，苹果、IBM、摩托罗拉在旧金山的发布会上结盟；宏大的计划大多没做成，留下来的只有 PowerPC。
// 事实只取自 research/FACTS.md（a1–a10；a1 的地点见 IA91，a3 的 80386、80486 见 WPPC，a7 的年份见 WAIM）。
// 发布会的长桌、桌牌、投影幕是模型；投影幕上放的是 1991 年发布会的真实影像（权利未解决，左上角标出处）。
import { world3d, makeCamera, pose, show3, hide3, pop, cue, reflect, C, Y0, yearX } from '../world.js';
import { runway, presTable, nameCard, mic, projScreen, pcTower, glassCase, plinth, chip, pm6100, softBox, board, group, put, std, rbox, yearTag, span, source, arc, fly } from '../props.js';

scene('ally', ({ root, s }) => {
  const w = world3d(root, s);
  const cam = makeCamera(w, s.start);
  const X = yearX(1991), A = 'assets/real/', XM = yearX(1994.2), TH = 3.0;
  const clip = [yearX(1988.0), yearX(1995.0), -7, 7];
  runway(w, { x0: yearX(1988.0), x1: yearX(1995.0), ticks: [1991, 1992, 1993, 1994] });
  w.shadow([X + 4, 0, -2], 36, 4096);
  const DIM = T('a9') + 0.2;            // a9 里其余的一切压暗，只留处理器
  const dim = (o) => pose(o, DIM, { a: 0.14 }, { d: 0.9 });
  const rest = w.add(group());

  // ── 发布会：长桌、三块桌牌、话筒；后面一块投影幕放当年的影像 ──
  const tb = presTable(19, TH, 3.4);
  tb.position.set(X, 0, 0.4);
  rest.add(tb);
  const PART = [['苹果', X - 6], ['IBM', X], ['摩托罗拉', X + 6]];
  PART.forEach(([name, x]) => {
    const nc = nameCard(name);
    nc.position.set(x, TH + 0.11, 1.3);
    rest.add(nc);
    pop(nc, T('a1', name) - 0.15, { d: 0.45 });
    cue('pop', T('a1', name) - 0.15, 0.6);
    const m = mic(); m.position.set(x - 1.9, TH + 0.11, 0.6); m.rotation.y = 0.3; rest.add(m);
  });
  const pj = projScreen(w, { x: X, z: -6.5, y: 10.4, sw: 13, sh: 8.67 });
  // 投影幕上是当年的影像：a1 会场全景（台上大屏写着 APPLE · IBM · MOTOROLA）→ 苹果与 IBM 的两位握手；
  // a2 斯卡利讲 IBM 和苹果在定义「平台技术」；a4 起是当年的 PowerPC 要点页
  pj.scr.still(s.start, A + 'frames/k91_powerpc.jpg');
  pj.scr.clip(T('a1') - 0.4, A + 'clips/k91_hall', 38, 12);
  pj.scr.clip(Tend('a1') - 0.2, A + 'clips/k91_shake', 43, 12);
  pj.scr.clip(T('a2') - 0.2, A + 'clips/k91_sculley', 84, 12);
  pj.scr.still(T('a4') - 0.3, A + 'frames/k91_powerpc.jpg');
  dim(pj.g);
  source(w, '1991 年 10 月 · 旧金山 · 发布会影像 · 再分发权利未解决', T('a1') - 0.2, T('a9') + 0.1);
  yearTag(w, 1991, 6.5, { t: T('a1') - 0.2, out: T('a3') - 0.6 });
  // 发布会的地点：旧金山 Fairmont 酒店（真实照片，今天的样子）
  const fair = w.add(put(board(A + 'fairmont_sf.jpg', { h: 4.2, title: '旧金山 Fairmont 酒店 · 1991 年同盟发布会的地点' }), X - 15.5, Y0, -2.5, 0.38));
  show3(fair, T('a1') - 0.3, { d: 0.5 });
  hide3(fair, T('a3') - 0.5, { d: 0.4 });

  // a2 开放标准的计算机平台：一块水蓝的平台板浮在桌子上方（PReP 与 CHRP 是同盟的开放平台标准）
  const plat = rbox(17, 0.28, 4.6, 0.12, std(C.ppc, { roughness: 0.25, transparent: true, opacity: 0.85 }), X, 5.0, -1.4);
  w.add(plat);            // 不放进 rest：同一物体只走一条不透明度轨道（嵌套的整体淡入淡出会互相覆盖材质）
  show3(plat, T('a2') + 0.3, { d: 0.8 });
  pose(plat, T('a2') + 0.3, { y: 5.0 }, { d: 0.9, ease: 'out3', base: { y: 6.2 } });
  cue('chime', T('a2') + 0.3, 0.6);
  w.label({ at: [X - 6.5, 6.0, -6.4], html: '约翰·斯卡利 · 苹果 CEO', cls: 'note', align: 'l', v: 't', dy: 6, t: T('a2') + 0.3, out: T('a3') - 0.3 });
  w.label({ at: [X + 7.5, 5.2, 0.9], html: '开放平台标准<div class="s">PReP · CHRP</div>', cls: 'blue', align: 'c', v: 'b', dy: -14, t: T('a2', '开放') + 0.2, out: T('a4') - 0.3 });

  // a3 要挑战的：微软与英特尔在个人电脑上的支配地位——右边一整面墙的米色 PC
  const wall = w.add(group());
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
    const pc = pcTower();
    pc.position.set(X + 15 + i * 2.05, r * 3.75, -8);
    wall.add(pc);
  }
  show3(wall, T('a3') - 0.3, { d: 0.7 });
  pose(wall, T('a3') - 0.3, { y: 0 }, { d: 0.9, ease: 'out3', base: { y: -3 } });
  cue('thud', T('a3') + 0.3, 0.6);
  dim(wall);
  w.label({ at: [X + 19.1, 11.4, -8], html: '微软 · 英特尔<div class="s">1991 年，大多数 PC 用英特尔的 80386、80486</div>', align: 'c', v: 'b', dy: -12, t: T('a3', '微软') + 0.2, out: T('a4') - 0.3 });

  // a4 处理器：以 IBM 的 POWER 架构为基础
  const cpu = w.add(chip('601', 2.6));
  cpu.rotation.x = 1.0;
  cpu.position.set(X, 8.6, 0);
  pop(cpu, T('a4') + 0.3);
  cue('pop', T('a4') + 0.3, 0.8);
  w.label({ at: [X, 10.0, 0.9], html: 'PowerPC<div class="s">以 IBM 的 POWER 架构为基础</div>', cls: 'big blue', align: 'c', v: 'b', dy: -14, t: T('a4') + 0.7, out: T('a5') - 0.2 });

  // a5 由 IBM 和摩托罗拉生产（两张桌牌后面各升起一颗），苹果把它装进麦金塔（右手边一台机器）
  const made = [[X, 'IBM'], [X + 6, '摩托罗拉']].map(([x, who]) => {
    const c = w.add(chip('601', 1.1));
    c.rotation.x = 0.9;
    c.position.set(x, TH + 0.4, -0.6);
    pose(c, T('a5', who) - 0.2, { y: TH + 2.6 }, { d: 0.7, ease: 'out3' });
    show3(c, T('a5', who) - 0.2, { d: 0.3 });
    cue('pop', T('a5', who) - 0.2, 0.5);
    w.label({ at: [x, TH + 3.4, -0.6], html: who + ' 生产', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('a5', who) + 0.2, out: T('a6') - 0.4 });
    return c;
  });
  const mac = pm6100();
  mac.position.set(X + 14, Y0, 3.4);
  mac.rotation.y = -0.4;
  rest.add(mac);
  reflect(w, mac, { clip });
  pose(mac, T('a5', '苹果') - 0.6, { x: X + 30 }, { d: 0, base: { x: X + 30 } });
  pose(mac, T('a5', '苹果') - 0.5, { x: X + 14 }, { d: 1.4, ease: 'out3' });
  made.forEach((c, i) => {
    pose(c, T('a5', '苹果') + 0.6 + i * 0.25, { x: X + 14, y: 1.2, z: 3.4, s: 0.5 }, { d: 1.1, ease: 'io3' });
    hide3(c, T('a5', '苹果') + 1.7 + i * 0.25, { d: 0.3 });
  });
  w.label({ at: [X + 14, 1.6, 4.4], html: '装进麦金塔', cls: 'blue', align: 'c', v: 'b', dy: -16, t: T('a5', '苹果') + 1.6, out: T('a6') - 0.4 });

  // a6–a8 没做成的：Taligent、Kaleida 两家软件公司（玻璃柜里的软件盒）；开放平台标准少有人采用（平台板沉下去、变淡）
  const failG = w.add(group());
  // 玻璃柜里放的是 1991 年发布会上介绍它们的那一页（当年的原片截图）：Taligent 的标志页、Kaleida 的多媒体要点页
  const CASES = [['Taligent', X - 17.5, 'frames/k91_taligent.jpg', '1998 年并入 IBM'], ['Kaleida', X - 12, 'frames/k91_kaleida.jpg', '1995 年关闭']];
  CASES.forEach(([name, x, img, fate], i) => {
    plinth(failG, x, -1.5, 4.8, 0.8, 4.8);
    const cs = glassCase(4.4, 4.4, 4.4);
    cs.position.set(x, 0.8, -1.5);
    failG.add(cs);
    const box = board(A + img, { h: 2.2, aspect: 1.5, lift: 0.0, title: name + ' · 1991 年发布会' });
    box.position.set(x, 0.8, -0.6);
    failG.add(box);
    const k = T('a7', name);
    w.label({ at: [x, 5.4, 0.8], html: name, align: 'c', v: 'b', dy: -8, t: k + 0.1, out: T('a9') + 0.1 });
    // 失败：盒子向后倒下、褪成灰色
    pose(box, Tend('a7') - 0.6 + i * 0.35, { rx: -1.42 }, { d: 0.8, ease: 'in2' });
    cue('thud', Tend('a7') - 0.6 + i * 0.35 + 0.75, 0.5);
    w.label({ at: [x, 1.4, 0.8], html: fate, cls: 'note', align: 'c', v: 't', dy: 10, t: Tend('a7') - 0.2 + i * 0.35, out: T('a9') + 0.1 });
  });
  // 整组的淡入淡出要在子件都放进去之后再登记（登记时会遍历子件、克隆材质）
  show3(failG, T('a6') - 0.3, { d: 0.7 });
  dim(failG);
  pose(plat, T('a8') + 0.1, { y: 3.6, a: 0.35 }, { d: 1.1, ease: 'io3' });
  pose(plat, DIM, { a: 0.1 }, { d: 0.9 });
  w.label({ at: [X, 4.3, 0.9], html: 'PReP · CHRP', cls: 'note', align: 'c', v: 'b', dy: -10, t: T('a8') + 0.6, out: T('a9') + 0.1 });

  // a9 留下来的只有 PowerPC：其余全部压暗，处理器回到正中
  dim(rest);
  pose(cpu, DIM, { x: X, y: 7.0, z: 1.5, s: 1.15, rx: 1.0 }, { d: 1.0, ease: 'io3' });
  cue('whoosh', DIM, 0.5);
  w.label({ at: [X, 8.6, 2.4], html: 'PowerPC', cls: 'big blue', align: 'c', v: 'b', dy: -14, t: T('a9', 'PowerPC') + 0.2, out: T('a10') + 0.4 });

  // a10 两年半后，它进了苹果的机器：处理器沿跑道飞到 1994 年的位置
  const first = put(pm6100(), XM, Y0, 0);
  w.add(first);
  reflect(w, first, { clip });
  yearTag(w, 1994, 7, { t: T('a10') + 1.2 });
  pose(cpu, T('a10') + 0.3, { x: XM, y: 3.6, z: 0.4, s: 0.6, rx: 0.5 }, { d: 2.3, ease: 'io3' });
  cue('whoosh', T('a10') + 0.3, 0.6);
  const sp = span(w, yearX(1991.8), yearX(1994.2), Y0 + 0.02, 6.1, C.ppcDeep);
  pose(sp, T('a10') + 0.4, { sx: 1 }, { d: 2.0, ease: 'io3', base: { sx: 0.001 } });
  w.label({ at: [yearX(1993), Y0, 6.1], html: '1991 年 10 月 → 1994 年 3 月', cls: 'note', align: 'c', v: 't', dy: 16, t: T('a10') + 1.1 });
  w.label({ at: [XM, 2.4, 2.2], html: 'Power Macintosh<div class="s">1994 年 3 月</div>', cls: 'blue', align: 'c', v: 'b', dy: -14, t: T('a10') + 2.3 });

  // ── 镜头 ──
  cam.track(s.start, { px: X + 2, py: 9, pz: 44, tx: X - 4, ty: 5.5, tz: -1, fov: 26 }, []);
  cam.orbit(s.start + 0.2, { c: [X - 4, 5.5, -1], r0: 45, r1: 40, a0: 0.14, a1: -0.02, h0: 9, h1: 8.4 }, T('a2') - 0.5 - (s.start + 0.2), { ease: 'io2', sfx: false });
  cam.to(T('a2') - 0.4, { px: X - 1, py: 12.5, pz: 34, tx: X, ty: 7.6, tz: -2 }, { d: 2.0 });
  cam.to(T('a3') - 0.4, { px: X + 4, py: 10, pz: 44, tx: X + 9, ty: 6.5, tz: -4 }, { d: 2.2 });
  arc(cam, T('a4') - 0.8, [X + 3, 6.5, -1], [33, 30, -0.12, 0.1, 9.5, 8.5], 3.2, 1.0);
  cam.to(T('a5') + 0.3, { px: X + 9, py: 8.5, pz: 31, tx: X + 7, ty: 4.0, tz: 0.5 }, { d: 2.2 });
  cam.to(T('a6') - 0.5, { px: X - 10, py: 7.5, pz: 24, tx: X - 12, ty: 4.2, tz: -2 }, { d: 2.6 });
  cam.hold(T('a6') + 2.2, T('a8') - 0.4 - (T('a6') + 2.2), { da: 0.025 });
  cam.to(T('a8') - 0.3, { px: X - 6, py: 9, pz: 32, tx: X - 6, ty: 4.6, tz: -1.5 }, { d: 1.8 });
  arc(cam, T('a9') - 0.4, [X, 6.4, 1], [24, 21, 0.32, -0.16, 8, 7.4], 2.8, 1.0);
  fly(cam, T('a10') + 0.2, { px: yearX(1993) - 2, py: 7, pz: 22, tx: yearX(1993.2), ty: 2.4, tz: 1 }, 2.8);
});
