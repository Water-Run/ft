// 开场：2003 年 WWDC 的模拟发布会 → 镜头升过舞台后墙，露出整条跑道 → 沿跑道飞回 1991 年。
// 数字与引语只取自 research/FACTS.md（o1–o12）；舞台与乔布斯是模拟的，大屏上放的是真实的发布会影像。
import { world3d, makeCamera, pose, show3, cue, C, GHZ, TOP, Y0, yearX } from '../world.js';
import { runway, keynote, jobs, pillar, ceiling, dashes, slide, group, put, g5, pm6100, imac, g4, macpro, plinth, std, rbox, fly } from '../props.js';

// 模拟大屏上的承诺页（自绘）：3 GHz，十二个月内
const promise = (c, W, H) => {
  const gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#12305a'); gr.addColorStop(1, '#0a1830');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ff9a4a';
  c.font = '800 ' + Math.round(H * 0.3) + 'px "Inter"';
  c.fillText('3 GHz', W / 2, H * 0.4);
  c.fillStyle = '#ffffff';
  c.font = '500 ' + Math.round(H * 0.1) + 'px "Inter", "Sans SC"';
  c.fillText('within 12 months', W / 2, H * 0.7);
};

scene('open', ({ root, s }) => {
  const w = world3d(root, s, { env: 0.45 });
  const cam = makeCamera(w, s.start);
  const X = yearX(2003), ZR = -40, SY = 0.25, A = 'assets/real/';

  // ── 模拟发布会舞台 ──
  const st = keynote(w, { x: X, z: -8, width: 64, height: 28, sw: 38, sh: 21.4, sy: 15.5 });
  w.shadow([X - 10, 0, -14], 62, 4096, [-40, 90, 60]);
  w.light('#cfe0ff', 1.3, [X - 50, 26, -40], [X - 13, 10, -1]);
  st.scr.draw(s.start, slide('WWDC 2003', 'San Francisco · June 23'));
  st.scr.clip(T('o5') - 0.3, A + 'clips/k03_fastest', 48, 12);   // 真实的发布会影像连续播放 4 秒，之后停在最后一帧
  st.scr.draw(T('o6') + 0.6, promise);
  st.scr.still(T('o7') - 0.2, A + 'frames/k04_25.jpg');

  // G5 连同小展台从右侧推上台
  const g5g = group(rbox(4.0, 1.0, 5.6, 0.08, std('#14181f', { roughness: 0.4 }), 0, 0.5, 0), put(g5(), 0, 1.0, 0));
  g5g.position.set(X + 7, SY, -2);
  pose(g5g, T('o2') - 1.0, { x: X + 44 }, { d: 0, base: { x: X + 44 } });
  pose(g5g, T('o2') - 0.8, { x: X + 7 }, { d: 2.4, ease: 'io3' });
  w.add(g5g);
  cue('thud', T('o2') + 1.5, 0.7);

  // 乔布斯（模拟形象）：o6 抬手指向主频柱，o8 两手一摊
  const jb = w.add(jobs());
  jb.position.set(X - 13, SY, -1.5);
  const { armL, armR, foreL, foreR, head } = jb.userData;
  pose(head, T('o6') + 0.1, { ry: 0.4 }, { d: 0.8 });
  pose(armR, T('o6') + 0.2, { rz: 1.15 }, { d: 0.8, ease: 'io3' });
  pose(foreR, T('o6') + 0.35, { rz: 1.25 }, { d: 0.8, ease: 'io3' });
  pose(armR, T('o7') - 0.4, { rz: 0.1 }, { d: 0.8 });
  pose(foreR, T('o7') - 0.4, { rz: 0.08 }, { d: 0.8 });
  pose(head, T('o7') - 0.4, { ry: 0 }, { d: 0.8 });
  pose(armL, T('o8') + 0.5, { rz: -0.5 }, { d: 0.7 });
  pose(foreL, T('o8') + 0.5, { rz: -1.0 }, { d: 0.7 });
  pose(armR, T('o8') + 0.5, { rz: 0.5 }, { d: 0.7 });
  pose(foreR, T('o8') + 0.5, { rz: 1.0 }, { d: 0.7 });

  // 2.0 GHz 的凝胶柱从台面长出来，3 GHz 的橙色顶面悬在它上方
  const col = w.add(pillar(2.0, 'ppc', 2.4));
  col.position.set(X + 19, SY, -2);
  pose(col, T('o6') + 0.5, { sy: 1 }, { d: 1.3, ease: 'out3', base: { sy: 0.001 } });
  cue('riser', T('o6') + 0.5, 0.6);
  const top = w.add(ceiling(X + 6, X + 34, -7, 4, SY + TOP, C.hot));
  show3(top, T('o6') + 1.7, { d: 0.9 });
  cue('chime', T('o6') + 1.7, 0.7);
  const gap = w.add(group());
  dashes(gap, [X + 20.6, SY + 2.0 * GHZ + 0.3, -1.4], [X + 20.6, SY + TOP - 0.2, -1.4], 7, C.hot);
  show3(gap, T('o6') + 1.9, { d: 0.6 });

  // ── 舞台后墙后面的跑道：1991 到 2006，机器站在各自的年份上 ──
  // 观众席的视角里看不到它：镜头升过墙之前不让它出现，免得从舞台侧面露出一角
  const rw = runway(w, { x0: yearX(1989.2), x1: yearX(2009.2), z: ZR, ticks: [1991, 1994, 1998, 1999, 2003, 2006] });
  rw.add(put(pm6100(), yearX(1994.2), Y0, ZR));
  rw.add(put(imac('#2b9bb3'), yearX(1998.35), Y0, ZR + 1.2));
  rw.add(put(g4(), yearX(1999.7), Y0, ZR));
  rw.add(put(g5(), X, Y0, ZR));
  rw.add(put(macpro(), yearX(2006), Y0, ZR));
  rw.add(ceiling(yearX(2002), yearX(2008.8), ZR - 3.3, ZR + 3.0, TOP, C.hot));
  plinth(rw, yearX(1991), ZR, 5.6, 1.2, 6);
  show3(rw, T('o9') - 0.4, { d: 0.6 });

  // ── 标签 ──
  w.label({ at: [X + 7, SY + 6.3, -0.2], html: 'Power Mac G5', cls: 'big', dx: 120, dy: -60, line: true, t: T('o3') + 0.1, out: T('o5') - 0.6 });
  cue('pop', T('o3') + 0.1, 0.7);
  w.label({ at: [X + 6, SY + 2.6, -0.2], html: 'PowerPC G5<div class="s">IBM 与苹果共同设计</div>', cls: 'blue', dx: -150, dy: 40, align: 'r', v: 'm', line: true, gloss: 'PowerPC', t: T('o4', 'PowerPC'), out: T('o5') - 0.6 });
  cue('pop', T('o4', 'PowerPC'), 0.7);
  w.label({ at: [X - 19, 4.8, -7.9], html: 'WWDC 2003 · 6 月 23 日<div class="s">档案影像 · 原始分辨率 256×192 · 再分发权利未解决</div>', cls: 'note', dx: 16, dy: -14, v: 'b', t: T('o5') + 0.4, out: T('o6') - 0.5 });
  w.label({ at: [X - 19, 4.8, -7.9], html: 'WWDC 2004 · 6 月 28 日<div class="s">档案影像 · 原始分辨率 256×192 · 再分发权利未解决</div>', cls: 'note', dx: 16, dy: -14, v: 'b', t: T('o7') + 0.3, out: T('o9') - 0.6 });
  w.label({ at: [X - 13, SY + 18.2, -1.5], html: '乔布斯（模拟形象）', cls: 'note', align: 'c', v: 'b', dy: -8, t: T('o6') + 0.2, out: T('o9') - 0.6 });
  w.label({ at: [X + 19, SY + 2.0 * GHZ, -1], html: '2.0 GHz', cls: 'blue', dx: 70, dy: 6, v: 'm', line: true, t: T('o6') + 1.3, out: T('o7') - 0.5 });
  w.label({ at: [X + 22, SY + TOP, 4], html: '3 GHz', cls: 'big hot', align: 'c', dy: -34, v: 'b', t: T('o6') + 1.9, out: T('o7') - 0.5 });
  w.label({ screen: [70, 900], html: '<div class="q">今天 2 GHz，十二个月内到 3 GHz</div>“We’re at 2 GHz today. IBM and Apple are today announcing that within 12 months, we’ll be at 3 GHz.”', cls: 'quote hot', v: 'b', t: T('o6') + 2.3, out: T('o7') - 0.5 });
  cue('pop', T('o6') + 2.3, 0.7);
  w.label({ screen: [70, 932], html: '<div class="q">What happened?</div>“I stood up here a year ago and said we’d have 3 GHz within a year. What happened?”', cls: 'quote hot', v: 'b', t: T('o8', '发生了什么') - 0.2, out: T('o9') - 0.6 });
  cue('pop', T('o8', '发生了什么') - 0.2, 0.8);

  const zf = ZR + 7;
  w.label({ at: [yearX(1994), Y0, zf], html: '1994', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o9') + 2.6, out: T('o12') - 0.3 });
  w.label({ at: [yearX(2006), Y0, zf], html: '2006', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o9') + 3.1, out: T('o12') - 0.3 });
  w.label({ at: [yearX(2000), Y0, zf], html: '十二年 · PowerPC', cls: 'blue', align: 'c', v: 't', dy: 12, t: T('o9') + 3.6, out: T('o12') - 0.3 });
  w.label({ at: [yearX(1996.2), Y0, ZR - 7], html: '最危险的几年', align: 'c', v: 'b', dy: -30, t: T('o10') + 0.8, out: T('o11') + 0.1 });
  w.label({ at: [yearX(2005.4), TOP, ZR], html: '撞上了一堵墙', cls: 'big hot', align: 'c', v: 'b', dy: -26, t: T('o11') + 0.5, out: T('o12') - 0.3 });
  cue('thud', T('o11') + 0.5, 0.8);
  w.label({ at: [yearX(1991), Y0, zf], html: '1991', cls: 'year', align: 'c', v: 't', dy: 12, t: T('o12') + 3.0 });

  // ── 镜头 ──
  cam.track(s.start, { px: X + 5, py: 10, pz: 76, tx: X, ty: 12, tz: -8, fov: 30 }, []);
  cam.to(T('o1') - 0.3, { pz: 64, py: 9.5 }, { d: 3.2, ease: 'io2' });
  cam.to(T('o2') - 0.2, { px: X + 17, py: 5.6, pz: 12, tx: X + 9, ty: 4.0, tz: -2, fov: 28 }, { d: 2.6 });
  cam.hold(T('o2') + 2.5, T('o3') - T('o2') - 2.7, { da: 0.012 });
  cam.to(T('o3') + 0.2, { px: X + 2.5, py: 4.6, pz: 12.5, tx: X + 7, ty: 4.2, tz: -2 }, { d: 1.9 });
  cam.hold(T('o3') + 2.2, T('o5') - 0.5 - (T('o3') + 2.2), { da: 0.02 });
  cam.to(T('o5') - 0.4, { px: X + 1, py: 9, pz: 56, tx: X, ty: 12.5, tz: -8, fov: 30 }, { d: 2.4 });
  cam.hold(T('o5') + 2.1, T('o6') - 0.5 - (T('o5') + 2.1), { da: 0.01 });
  cam.to(T('o6') - 0.4, { px: X + 3, py: 17, pz: 60, tx: X + 4, ty: 7, tz: -3 }, { d: 2.4 });
  cam.hold(T('o6') + 2.1, T('o7') - 0.4 - (T('o6') + 2.1), { da: 0.015 });
  cam.to(T('o7') - 0.3, { px: X - 4, py: 9.5, pz: 38, tx: X - 4, ty: 10, tz: -5 }, { d: 2.2 });
  cam.hold(T('o7') + 2.0, T('o9') - 0.5 - (T('o7') + 2.0), { da: 0.02 });
  fly(cam, T('o9') - 0.4, { px: X + 22, py: 130, pz: 60, tx: 30, ty: 2, tz: ZR }, 5.0);
  cam.hold(T('o9') + 4.7, T('o12') - 0.5 - (T('o9') + 4.7), { da: 0.02 });
  cam.to(T('o12') - 0.4, { px: 14, py: 46, pz: 2, tx: 0, ty: 2, tz: ZR, fov: 28 }, { d: 2.0 });
  fly(cam, null, { px: -2, py: 6.5, pz: -14, tx: yearX(1991), ty: 3, tz: ZR }, 2.8);
});
