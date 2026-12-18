// 它是什么：服务器上的一个文件，HTML 与 PHP 写在一起，用一对标签隔开；浏览器拿到的不是这个文件。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  // 服务器面板：换场刷进来时它已经在了
  blk(world, 'bg-deep', SRV.x, SRV.y, SRV.w, SRV.h);
  txt(world, 'lab c-paper', '服务器', 100, 140);
  const name = txt(world, 'c-paper', 'index.php', 300, 142); name.style.font = '500 30px/1.2 "Mono"';

  // w1：PHP 块落在服务器里 →「程序语言」标注 →「服务器上」把整块服务器框出来 →「运行」PHP 块亮一下。
  // 这一句 4.3 秒，分句各有一个动作；只有 PHP 块和一条细线时画面有 3.8 秒不动（预览的像素静止检测查出来的）
  const t1 = Q(T('w1', 'PHP')), tLang = Q(T('w1', '程序语言')), tSrv = Q(T('w1', '服务器')), tRun = Q(T('w1', '运行'));
  const grp = h('div', 'abs', world); px(grp, 660, 330, 600, 440);
  const box = h('div', 'abs', grp); px(box, 0, 0, 600, 310); box.dataset.name = 'PHP';
  blk(box, 'bg-php', 0, 0, 600, 310);
  const phpT = txt(box, 'c-ink', 'PHP', 100, 44); phpT.style.font = '900 210px/1 "Inter"'; phpT.style.letterSpacing = '-.04em';   // 大字按字宽居中：左右各留 100px
  const ver = txt(box, 'c-ink', DATA.php, 378, 250); ver.style.font = '500 34px/1 "Mono"';                                       // 版本号右缘与大字的右缘对齐：框里的内容左右留白相同
  const plate = h('div', 'abs', grp); px(plate, 60, 336, 480, 104); plate.dataset.name = '程序语言';
  blk(plate, 'bg-paper', 0, 0, 480, 104);
  const plateT = txt(plate, 'c-ink', '程序语言', 104, 14); plateT.style.font = '900 68px/1.1 "Sans SC"';
  slam(grp, t1, { from: 1.25, d: 0.45 }); sfx('thud', t1);
  wipe(plate, tLang, { dir: 'l', d: 0.35 }); sfx('pop', tLang, { g: 0.6 });
  const ov = svg('svg', { class: 'abs', width: 1920, height: VH, viewBox: '0 0 1920 968' }, world);
  const rim = svg('path', { d: `M${SRV.x} ${SRV.y} H${SRV.x + SRV.w} V${SRV.y + SRV.h} H${SRV.x} Z`, fill: 'none', stroke: C.paper, 'stroke-width': 6 }, ov);
  const ul = blk(world, 'bg-paper', 100, 186, 104, 6);
  draw(rim, tSrv, 0.4);
  fromTo(ul, tSrv, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.4, ease: 'power3.out' }); sfx('tick', tSrv, { g: 0.7 });
  fromTo(grp, tRun, { scale: 1 }, { keyframes: [{ scale: 1.06, duration: 0.16, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '50% 50%', immediateRender: false });
  sfx('pop', tRun, { g: 0.6 });

  // w2：index.php 的 14 行；HTML 部分先在，PHP 块随后刷出
  const t2 = Q(T('w2')), tH = Q(T('w2', 'HTML')), tP = Q(T('w2', 'PHP'));
  wipeOut(grp, t2 - 0.4, { dir: 'r', d: 0.3 });
  to(rim, t2 - 0.4, { autoAlpha: 0, duration: 0.25 });
  const F0 = fileStrip(world, FILE.x, FILE.y);
  wipe(F0.el, t2 - 0.1, { dir: 'l', d: 0.5 }); sfx('whoosh', t2 - 0.1, { g: 0.5 });
  wipe(name, t2 + 0.2, { dir: 'l', d: 0.3 });
  wipe(F0.php, tP, { dir: 'l', d: 0.45 }); wipe(F0.mid, tP, { dir: 'l', d: 0.45 }); sfx('blip', tP, { g: 0.6 });

  // 文件条右侧的括线与标注
  const bx = FILE.x + FILE.w + 10, lx = bx + 34, y = (i) => FILE.y + lineY(i);
  const bTop = blk(world, 'bg-paper', bx, y(0) + 4, 6, y(6) - y(0) - 8);
  const bPhp = blk(world, 'bg-paper', bx, y(6) + 4, 6, y(13) - y(6) - 8);
  const bBot = blk(world, 'bg-paper', bx, y(13) + 4, 6, y(14) - y(13) - 8);
  const hLab = txt(world, 't-g c-paper', '<span class="c-mist">HTML</span>：标记语言<br>浏览器直接显示', lx, y(0) + 6);
  hLab.dataset.gloss = 'HTML';
  const pLab = txt(world, 't-g c-paper', 'PHP 代码', lx, y(9) + 6);
  const sLab = txt(world, 't-g c-paper', '开始标签', lx, y(6) + 6), eLab = txt(world, 't-g c-paper', '结束标签', lx, y(12) + 6);
  sLab.dataset.gloss = 'PHP 标签';
  wipe(bTop, tH, { dir: 't', d: 0.4 }); wipe(hLab, tH + 0.1, { dir: 'l', d: 0.35 }); sfx('pop', tH, { g: 0.6, p: 0.3 });
  wipe(bPhp, tP + 0.1, { dir: 't', d: 0.4 }); wipe(pLab, tP + 0.2, { dir: 'l', d: 0.3 });

  // w3：一对标签把两种内容隔开
  const tPair = Q(T('w3', '一对')), tSep = Q(T('w3', '隔开'));
  const tx = FILE.x + 16 + 76, tw = (n) => n * 0.6 * 34;
  const u1 = blk(world, 'bg-paper', tx, y(6) + 43, tw(5), 5), u2 = blk(world, 'bg-paper', tx, y(12) + 43, tw(2), 5);
  const k1 = blk(world, 'bg-paper', tx + tw(5) + 14, y(6) + 24, bx - tx - tw(5) - 14, 3);
  const k2 = blk(world, 'bg-paper', tx + tw(2) + 14, y(12) + 24, bx - tx - tw(2) - 14, 3);
  [u1, u2].forEach((e) => wipe(e, tPair, { dir: 'l', d: 0.25 }));
  [k1, k2].forEach((e, i) => fromTo(e, tPair + 0.15, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.35, ease: 'power3.out' }));
  wipe(sLab, tPair, { dir: 'l', d: 0.3 }); wipe(eLab, tPair + 0.0625, { dir: 'l', d: 0.3 }); sfx('tick', tPair + 0.1, { g: 0.6, p: 0.3 });   // 与下划线同时出：两个标签各要留够 2.3 秒
  wipe(bBot, tSep, { dir: 't', d: 0.3 });

  // w4：浏览器拿到的不是这个文件——右边是十行 HTML
  const t4 = Q(T('w4'));
  const notes = [bTop, bPhp, bBot, hLab, pLab, sLab, eLab, u1, u2, k1, k2];
  notes.forEach((e) => exit(e, t4 - 0.15, { x: -60, d: 0.3 }));                // 标注退场推后：「开始标签」「结束标签」各要留够 2.3 秒
  const O0 = outStrip(world, OUT.x, OUT.y);
  wipe(O0.el, t4, { dir: 'r', d: 0.5 }); sfx('whoosh', t4, { g: 0.5, p: 0.3 });
  const c1 = txt(world, 't-g c-paper', `${DATA.source.length} 行 · ${DATA.bytes.source} 字节`, FILE.x, FILE.y + 14 * LH + 2 * FILE.pad + 14);
  const c2 = txt(world, 't-g c-paper', `${DATA.output.length} 行 · ${DATA.bytes.body} 字节`, OUT.x, OUT.y + DATA.output.length * LH + 2 * OUT.pad + 14);
  wipe(c1, t4 + 0.35, { dir: 'l', d: 0.3 });
  wipe(c2, t4 + 0.6, { dir: 'l', d: 0.35 }); sfx('pop', t4 + 0.6, { g: 0.6, p: 0.3 });

  // 停留：朝右极慢横移
  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
