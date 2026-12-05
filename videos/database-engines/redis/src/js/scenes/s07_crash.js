// 07 出错怎么办：进程一死内存就空 → 快照 RDB（子进程写）→ 没存快照就被杀：0 个键；存过快照再改：回到 42 → 命令日志 AOF（先存快照，再追加命令）→ 改 43 立刻杀：43；不停加一：33287 → 交给操作系统的还在，每秒才落盘，断电可能丢一秒 → 存过就找得回，回到哪一刻取决于多久写一次
// 主画面：上面是进程的内存（那张桶阵），下面是磁盘（一个个文件）；中间那层「操作系统」在讲 AOF 落盘时出现。
scene('crash', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  const MX = 120, MY = 140, MW = 1000, MH = 330, DY = 600, DH = 330;
  const mem = P.panel(world, MX, MY, MW, MH, 'Redis 进程 · 内存');
  const disk = P.panel(world, MX, DY, MW, DH, '磁盘', true);
  wipe(mem, c0 + 0.1, { dir: 'l', d: 0.5 }); wipe(disk, c0 + 0.25, { dir: 'l', d: 0.5 });
  const g = P.grid(world, MX + 30, MY + 70, 3, 1, { name: '内存里的桶阵', iso: true });
  show(g.img, c0 + 0.4, { y: 0 });
  const [bx, by] = g.at(B.alice);
  const aCell = P.box(world, bx - 1.5, by - 1.5, 3, 3, `background:${C.red}`); appear(aCell, c0 + 0.4);
  const empty = P.grid(world, MX + 30, MY + 70, 3, 1, { empty: true, name: '空的桶阵', iso: true });
  const keysN = P.txt(world, MX + 580, MY + 90, '4,096', 'num', `font-size:64px;color:${C.white}`);
  const keysL = P.txt(world, MX + 580, MY + 170, '个键', 'nw', `font-size:30px;color:${C.dusk30}`);
  const ageV = P.txt(world, MX + 780, MY + 90, '42', 'num', `font-size:64px;color:${C.yellow}`);
  const ageL = P.txt(world, MX + 780, MY + 170, 'Alice 的年龄', 'nw', `font-size:30px;color:${C.dusk30}`);
  [keysN, keysL, ageV, ageL].forEach((e, i) => show(e, c0 + 0.6 + i * 0.08, { y: 10 }));
  // 内存的状态：由若干关键时刻决定（空 / 满；键数；年龄）
  const memState = []; // [t, emptyOn, keysText, ageText]
  const setMem = (t, on, k, a) => memState.push([t, on, k, a]);
  setMem(-1, false, '4,096', '42');
  F((t) => {
    let st = memState[0];
    for (const m of memState) if (t >= m[0]) st = m;
    const k = clamp((t - st[0]) / 0.35);
    empty.img.style.opacity = st[1] ? k : (memState.indexOf(st) > 0 && memState[memState.indexOf(st) - 1][1] ? 1 - k : 0);
    keysN.textContent = st[2]; ageV.textContent = st[3];
    keysN.style.color = st[2] === '0' ? C.redSoft : C.white;
  });
  // 只压暗桶阵那一块（数据没了）；右边的键数、年龄与面板标题照常可读，边框变红
  const dead = P.box(world, MX + 22, MY + 62, 528, 272, `background:rgba(9,26,35,.82);border:3px solid ${C.red};border-radius:6px`); dead.dataset.overlapOk = '';
  const deadAt = [];   // [t, on]
  F((t) => { let on = false, t0 = -9; for (const [tt, v] of deadAt) if (t >= tt) { on = v; t0 = tt; } const k = clamp((t - t0) / 0.3); const a = on ? k : (t0 > 0 ? 1 - k : 0); dead.style.opacity = a; dead.style.visibility = a > 0 ? 'visible' : 'hidden'; });
  const kill = (t, label = 'kill -9') => { deadAt.push([t + 0.05, true]); deadAt.sort((a, b) => a[0] - b[0]); const e = P.tag(world, 'red', MX + MW - 190, MY + 18, label); show(e, t, { y: 0, s: 1.4, d: 0.3 }); hide(e, t + 0.9, { y: 0, d: 0.25 }); sfx('error', t, { g: 0.45 }); return e; };
  const restart = (t) => { deadAt.push([t, false]); deadAt.sort((a, b) => a[0] - b[0]); const e = P.tag(world, 'dark', MX + MW - 190, MY + 18, '重启'); show(e, t, { y: 0, s: 1.3, d: 0.3 }); hide(e, t + 1.4, { y: 0, d: 0.3 }); sfx('tick', t, { g: 0.4 }); return e; };

  /* A. 进程一死，内存就空（f3–f4） */
  const tK0 = T('f3', '被杀');
  kill(tK0); setMem(tK0 + 0.1, true, '0', '—');
  const dead2 = P.box(world, MX + 22, MY + 62, 528, 272, `background:${C.midnight};border-radius:6px`); dead2.dataset.overlapOk = '';
  fromTo(dead2, T('f3', '就没了') - 0.2, { autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.4 }); to(dead2, T('f5', '快照') - 0.6, { autoAlpha: 0, duration: 0.3 });
  const tBack = T('f3b', '找回'); fromTo(disk, tBack, { borderColor: C.dusk90 }, { borderColor: C.red, duration: 0.4 });
  const slotR = P.blk(world, 'ghost', MX + 40, DY + 80, 440, 200, '', 30), slotA = P.blk(world, 'ghost', MX + 520, DY + 80, 440, 200, '', 30);
  const tTwo = T('f4', '两种办法');
  tl.fromTo(disk, { backgroundColor: 'rgba(22,51,65,0)' }, { backgroundColor: 'rgba(22,51,65,1)', duration: 0.4, immediateRender: false }, tBack);
  tl.to(disk, { backgroundColor: 'rgba(22,51,65,0)', duration: 0.5 }, tTwo + 0.6);
  const copy0 = P.blk(world, 'ghost', MX + 280, DY + 80, 440, 200, '另存的一份', 32); copy0.style.borderColor = C.red; copy0.style.background = 'rgba(138,34,28,.55)'; copy0.style.color = C.white;
  show(copy0, T('f3b', '另存的一份'), { y: 14 }); to(copy0, tTwo - 0.1, { opacity: 0, scale: 1.1, duration: 0.35 });
  show(slotR, tTwo, { y: 14 }); show(slotA, tTwo + 0.15, { y: 14 });
  const n1s = P.txt(world, MX + 230, DY + 140, '①', 'num', `font-size:64px;color:${C.dusk30}`), n2s = P.txt(world, MX + 710, DY + 140, '②', 'num', `font-size:64px;color:${C.dusk30}`);
  slam(n1s, tTwo + 0.1, { from: 1.4 }); slam(n2s, tTwo + 0.3, { from: 1.4 });
  sfx1('thud', tTwo + 0.1, { g: 0.4 }); sfx1('pop', tTwo + 0.3, { g: 0.35 });   // 两种办法
  [slotR, slotA].forEach((e, i) => { tl.fromTo(e, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.4, immediateRender: false }, tTwo + 0.1 + i * 0.15); tl.to(e, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.5 }, tTwo + 1.6); });
  // 第 9 稿：讲快照的四十秒里，第二个空槽不留着一个「②」干等：编号收起、空槽退淡，讲到命令日志时再亮回来
  hide(n1s, T('f5', '快照') - 0.3, { y: 0, d: 0.3 }); hide(n2s, T('f5', '快照') - 0.3, { y: 0, d: 0.3 });
  to(slotA, T('f5', '快照') + 0.4, { opacity: 0.3, duration: 0.5 }); to(slotA, T('f14', '命令日志') - 0.4, { opacity: 1, duration: 0.4 });
  // 要找回：从磁盘那一份读回内存（虚线箭头 + 问号）
  const back0 = P.line(ov, `M${MX + MW - 120} ${DY - 4} L ${MX + MW - 120} ${MY + MH + 6}`, 'red', { w: 3, arrow: true }); back0.setAttribute('stroke-dasharray', '8 8');
  arrowIn(back0, tBack, 0.5); const bq = P.txt(world, MX + MW - 100, MY + MH + 40, '?', 'num', `font-size:52px;color:${C.redSoft}`); slam(bq, T('f3b', '另存的一份'), { from: 1.5 });
  sfx1('pop', T('f3b', '另存的一份'), { g: 0.4 });
  hide(back0, tTwo - 0.2, { y: 0, d: 0.3 }); hide(bq, tTwo - 0.2, { y: 0, d: 0.3 });
  to(disk, tTwo + 0.6, { borderColor: C.dusk90, duration: 0.4 });

  /* B. 快照 RDB：子进程把全部数据写成一个文件（f5–f9） */
  const tR = T('f5', '快照');
  setMem(tR - 0.6, false, '4,096', '42'); deadAt.push([tR - 0.6, false]); deadAt.sort((a, b) => a[0] - b[0]);
  tl.fromTo(slotR, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.3, immediateRender: false }, tR);
  tl.to(slotR, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.6 }, tR + 1.2);
  const rdbT = P.txt(world, MX + 70, DY + 100, 'RDB 快照', 'nw', `font-size:30px;font-weight:700`); show(rdbT, tR, { x: -12, y: 0 });
  const gl = P.gloss(world, 1200, 140, 600, 'RDB', 'Redis 的快照文件：<br>某一刻内存里全部数据的完整一份，<br>文件名默认 dump.rdb。', 'RDB');
  show(gl, T('f5', 'RDB'), { x: -16, y: 0 });
  const file = P.blk(world, 'dark mono', MX + 70, DY + 160, 380, 90, '', 28);
  file.innerHTML = `<div style="text-align:left"><div>dump.rdb</div><div style="font-size:28px;color:${C.dusk30};font-weight:500" class="sz">0 字节</div></div>`;
  const tW = T('f6', '写成一个文件');
  show(file, tW - 0.3, { y: 10 });
  const sz = file.querySelector('.sz');
  countTo(sz, 0, D.rdbSize, tW, 1.6, (v) => fmt(Math.round(v)) + ' 字节');
  sfx1('thud', tW + 1.6, { g: 0.4, p: -0.3 });   // 快照写完
  // 整张桶阵的一份拷贝落进文件
  const snap = P.grid(world, MX + 30, MY + 70, 3, 1, { name: '快照：整份数据', iso: true });
  const tS6 = T('f6', '每隔一段时间');
  tl.fromTo(mem, { backgroundColor: 'rgba(22,51,65,0)' }, { backgroundColor: 'rgba(22,51,65,1)', duration: 0.35, immediateRender: false }, T('f6', '全部数据') - 0.2);
  tl.to(mem, { backgroundColor: 'rgba(22,51,65,0)', duration: 0.5 }, T('f7', '子进程') - 0.3);
  tl.fromTo(slotR, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.3, immediateRender: false }, T('f6', '写成一个文件'));
  tl.to(slotR, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.6 }, T('f6', '写成一个文件') + 1.4);
  show(snap.img, tS6, { y: 0, d: 0.2, a: 0.8 }); to(snap.img, tS6 + 0.25, { y: DY + 160 - (MY + 70), scale: 0.35, opacity: 0, duration: 1.3, ease: 'power2.in' }); snap.img.style.transformOrigin = '0 0';
  // 子进程
  const child = P.blk(world, 'line', 1200, 330, 360, 110, '', 30);
  child.innerHTML = `<div><div style="font-size:32px">子进程</div><div style="font-size:28px;color:${C.dusk10};font-weight:500;margin-top:4px">fork 用时 ${D.fork.usec} 微秒</div></div>`;
  const tCh = T('f7', '子进程');
  hide(gl, tCh - 0.5, { y: 0, d: 0.3 });   // 子进程那一块要用这块地方：RDB 的注解先收
  slide(child, tCh - 0.2, { x: 40 });
  sfx1('whoosh', tCh - 0.2, { g: 0.3, p: 0.4 });   // fork 出子进程
  const c1 = P.line(ov, `M${MX + MW + 4} ${MY + 200} C 1160 ${MY + 200}, 1160 385, 1196 385`, 'red', { w: 2.5, arrow: true });
  const c2 = P.line(ov, `M1380 444 C 1380 600, 700 560, ${MX + 260} ${DY + 156}`, 'red', { w: 2.5, arrow: true });
  arrowIn(c1, tCh, 0.4); arrowIn(c2, tCh + 0.3, 0.6);
  child.style.background = C.redDeep;
  tl.fromTo(mem, { backgroundColor: 'rgba(22,51,65,0)' }, { backgroundColor: 'rgba(22,51,65,1)', duration: 0.3, immediateRender: false }, T('f7', '照常处理'));
  tl.to(mem, { backgroundColor: 'rgba(22,51,65,0)', duration: 0.6 }, T('f7', '照常处理') + 1.4);
  const busy = P.txt(world, 1200, 460, '主进程照常处理命令', 'nw', `font-size:28px;color:${C.dusk30}`); show(busy, T('f7', '照常处理'), { y: 8 });
  // Alice 的 27 个字节原样在文件里
  const tB = T('f8', '27 个字节');
  hide(gl, tB - 0.4, { y: 0, d: 0.3 });
  const rdbHex = D.rdbEntry.hex.match(/../g).slice(12);
  const hx = P.txt(world, 1200, 150, rdbHex.slice(0, 14).join(' ') + '\n' + rdbHex.slice(14).join(' '), 'mono', `font-size:25px;line-height:1.5;color:${C.yellow}`);
  const hxL = P.txt(world, 1200, 250, `dump.rdb 里偏移 ${fmt(D.rdbEntry.offset)} 处`, 'nw', `font-size:28px;color:${C.dusk30}`);
  wipe(hx, tB - 0.2, { dir: 'l', d: 0.6 }); show(hxL, tB + 0.2, { y: 8 });
  sfx1('tick', tB - 0.2, { g: 0.35 });
  // 默认的存快照规则（P03）
  const tRule = T('f9', '按默认配置');
  [child, busy, hx, hxL].forEach((e) => hide(e, tRule - 0.4, { y: 0, d: 0.3 })); [c1, c2].forEach((e) => hide(e, tRule - 0.4, { y: 0, d: 0.3 }));
  const RULES = [['3600 秒内', '至少 1 次改动'], ['300 秒内', '至少 100 次改动'], ['60 秒内', '至少 10000 次改动']];
  const ruleEls = RULES.map(([a, b], i) => { const e = P.txt(world, 1200, 160 + i * 64, `<span class="mono" style="color:#fff">${a}</span>　${b}`, 'nw', `font-size:30px;color:${C.dusk30}`); show(e, tRule + i * 0.2, { x: -12, y: 0 }); return e; });
  const rBand = P.box(world, 1186, 152, 620, 54, `background:${C.dusk90};border-radius:6px`); rBand.dataset.overlapOk = ''; world.insertBefore(rBand, world.firstChild);
  fromTo(rBand, T('f9', '改动越多') - 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
  to(rBand, T('f9', '间隔越短') - 0.1, { y: 64, duration: 0.35, ease: 'power2.inOut' }); to(rBand, T('f9', '最短') - 0.2, { y: 128, duration: 0.35, ease: 'power2.inOut' });
  tl.to(rBand, { backgroundColor: C.redDeep, duration: 0.3 }, T('f9', '一分钟') - 0.1); to(rBand, T('f10', '4096') - 0.4, { autoAlpha: 0, duration: 0.3 });
  const ruleL = P.txt(world, 1200, 360, '满足任一条就存一次快照', 'nw', `font-size:28px;color:${C.dusk30}`); show(ruleL, tRule + 0.6, { y: 8 });
  fromTo(ruleEls[2], T('f9', '最短一分钟'), { color: C.dusk30 }, { color: C.white, duration: 0.3 });

  /* C. 两次实验：没存快照就被杀；存过快照再改（f10–f13c） */
  const tX = T('f10', '4096');
  [...ruleEls, ruleL].forEach((e) => hide(e, tX - 0.4, { y: 0, d: 0.3 }));
  const log = P.term(world, 1200, 140, 620, 440); log.el.style.fontSize = '29px';
  wipe(log.el, tX - 0.3, { dir: 'l', d: 0.5 });
  sfx1('tick', tX - 0.3, { g: 0.35, p: 0.4 });   // 实验记录
  const exA = log.line('<span class="d">实验一</span>', tX - 0.1);
  setMem(tX - 0.15, true, '0', '—'); setMem(tX + 0.3, true, '1,024', '—'); setMem(tX + 0.7, true, '2,048', '—'); setMem(tX + 1.1, true, '3,072', '—'); setMem(tX + 1.5, false, '4,096', '42');
  log.line('写入 4,096 个用户', tX);
  const pgBg = P.box(world, MX + 580, MY + 240, 380, 30, `background:${C.dusk9};border:2px solid ${C.dusk70};border-radius:6px`), pgF = P.box(world, MX + 582, MY + 242, 0, 26, `background:${C.white};border-radius:4px`);
  show(pgBg, tX - 0.1, { y: 0, d: 0.2 }); show(pgF, tX - 0.1, { y: 0, d: 0.2 }); fromTo(pgF, tX, { width: 0 }, { width: 376, duration: 1.5, ease: 'none' });
  [pgBg, pgF].forEach((e) => hide(e, tX + 1.9, { y: 0, d: 0.3 }));
  // 实验一从空目录开始：磁盘上还没有快照文件（X01）；实验二 SAVE 之后才有
  const noSnap = P.txt(world, MX + 100, DY + 184, '实验一：还没有快照', 'nw', `font-size:30px;font-weight:700;color:${C.redSoft}`);
  to(file, tX - 0.35, { opacity: 0.15, duration: 0.35 }); show(noSnap, tX - 0.1, { y: 8, d: 0.4 });
  hide(noSnap, T('f12', '再来一次') + 0.1, { y: 0, d: 0.3 }); to(file, T('f12', '再来一次') + 0.3, { opacity: 1, duration: 0.3 });
  const tK1 = T('f10b', '强行杀掉');
  log.line('<span class="r">kill -9</span>　（还没存快照）', tK1);
  kill(tK1); setMem(tK1 + 0.1, true, '0', '—');
  const tR1 = T('f11', '重启');
  restart(tR1); log.line('重启 → DBSIZE <span class="r">0</span>', T('f11', '一个键也没有'));
  const tX2 = T('f12', '再来一次');
  setMem(tX2 - 0.2, false, '4,096', '42');
  log.line('<span class="d">实验二</span>', tX2);
  log.line('SAVE　→ dump.rdb 里是 42', tX2 + 0.3);
  tl.fromTo(file, { backgroundColor: C.yellow }, { backgroundColor: C.dusk, duration: 1.2, immediateRender: false }, tX2 + 0.3);
  const ageHl = P.box(world, MX + 766, MY + 82, 120, 84, `background:${C.yellow};border-radius:8px`); ageHl.dataset.overlapOk = ''; world.insertBefore(ageHl, world.firstChild);
  fromTo(ageHl, T('f12', '43'), { autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.15 }); to(ageHl, T('f12', '43') + 0.25, { autoAlpha: 0, duration: 1.0 });
  tl.fromTo(ageV, { color: C.midnight }, { color: C.yellow, duration: 1.0, immediateRender: false }, T('f12', '43') + 0.25);
  const snap3 = P.grid(world, MX + 30, MY + 70, 3, 1, { name: '实验二：SAVE 存下的整份数据', iso: true }); snap3.img.style.transformOrigin = '0 0';
  show(snap3.img, tX2 + 0.3, { y: 0, d: 0.2, a: 0.8 }); to(snap3.img, tX2 + 0.55, { y: DY + 160 - (MY + 70), scale: 0.35, opacity: 0, duration: 1.1, ease: 'power2.in' });
  const t43 = T('f12', '43');
  setMem(t43, false, '4,096', '43');
  log.line('HSET … age <span class="v">43</span>', t43);
  const tK2 = T('f12b', '杀掉');
  log.line('<span class="r">kill -9</span>', tK2); kill(tK2); setMem(tK2 + 0.1, true, '0', '—');
  const tR2 = T('f13', '重启');
  restart(tR2); setMem(T('f13', '42') - 0.1, false, '4,096', '42');
  tl.fromTo(file, { backgroundColor: C.sky }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, T('f13', '42') - 0.9);
  tl.fromTo(file, { backgroundColor: C.yellow }, { backgroundColor: C.dusk, duration: 1.2, immediateRender: false }, T('f13c', '只靠快照'));
  const back2 = P.grid(world, MX + 30, MY + 70, 3, 1, { name: '从 dump.rdb 读回的数据', iso: true }); back2.img.style.transformOrigin = '0 0';
  fromTo(back2.img, T('f13', '42') - 0.9, { autoAlpha: 0, y: DY + 160 - (MY + 70), scale: 0.35 }, { autoAlpha: 0.8, y: 0, scale: 1, duration: 0.8, ease: 'power2.out' }); to(back2.img, T('f13', '42') - 0.1, { autoAlpha: 0, duration: 0.3 });
  log.line('重启 → age <span class="v">42</span>', T('f13', '42'));
  const strike = P.box(world, 1232, 140 + 24 + 6 * 43.5 + 22, 330, 3, `background:${C.red}`); strike.dataset.overlapOk = ''; wipe(strike, T('f13c', '只靠快照'), { dir: 'l', d: 0.4 });
  sfx1('error', T('f13c', '只靠快照'), { g: 0.4 });   // 只靠快照：43 丢了
  const tline = P.txt(world, 1200, 600, '快照 ─── <span style="text-decoration:line-through;color:#fd736a">改成 43</span> ─── 被杀', 'nw', `font-size:30px;color:${C.dusk10};background:${C.dusk90};padding:10px 18px;border-radius:8px`); show(tline, T('f13c', '都会丢'), { y: 8 });

  /* D. 命令日志 AOF：开启时先存快照，之后每条修改命令追加到末尾（f14–f16） */
  const tA = T('f14', '命令日志');
  [log.el, strike, tline].forEach((e) => hide(e, tA - 0.4, { y: 0, d: 0.3 }));
  tl.fromTo(slotA, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.3, immediateRender: false }, tA);
  tl.to(slotA, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.6 }, tA + 1.6);
  const aofT = P.txt(world, MX + 550, DY + 100, 'AOF 命令日志', 'nw', `font-size:30px;font-weight:700`); show(aofT, tA, { x: -12, y: 0 });
  const gl2 = P.gloss(world, 1200, 140, 600, 'AOF', 'Append Only File，只追加的命令日志：<br>把每条修改数据的命令，<br>按顺序写在文件末尾；默认关闭。', 'AOF');
  show(gl2, T('f14', 'AOF'), { x: -16, y: 0 });
  const defNo = P.txt(world, MX + 550, DY + 286, 'appendonly no（默认）', 'mono', `font-size:28px;color:${C.dusk30}`); show(defNo, T('f14', '默认关闭'), { y: 8 });
  keyed(defNo).at(T('f15', '开启时'), { html: 'appendonly yes' });
  const base = P.blk(world, 'dark mono', MX + 550, DY + 160, 200, 90, '', 24);
  base.innerHTML = `<div style="text-align:left"><div>base.rdb</div><div style="font-size:28px;color:${C.dusk30};font-weight:500">${fmt(D.aofLog.base)} 字节</div></div>`;
  show(base, T('f15', '快照'), { y: 10 });
  sfx1('thud', T('f15', '快照'), { g: 0.4, p: -0.2 });   // 开启 AOF：先存一份快照 base.rdb
  tl.fromTo(slotA, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.3, immediateRender: false }, T('f15', '开启时'));
  tl.to(slotA, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.6 }, T('f15', '快照') - 0.2);
  tl.fromTo(base, { backgroundColor: C.yellow }, { backgroundColor: C.dusk, duration: 1.2, immediateRender: false }, T('f15', '存成') + 1.1);
  // 开启时的那份快照：内存里的整张桶阵拷一份，落进 base.rdb（与 RDB 那一段同一个动作）
  const snap2 = P.grid(world, MX + 30, MY + 70, 3, 1, { name: '开启 AOF 时的整份数据', iso: true }); snap2.img.style.transformOrigin = '0 0';
  const tS15 = T('f15', '存成');
  show(snap2.img, tS15 - 0.25, { y: 0, d: 0.2, a: 0.8 }); to(snap2.img, tS15, { x: 520, y: DY + 160 - (MY + 70), scale: 0.35, opacity: 0, duration: 1.3, ease: 'power2.in' });
  const incr = P.blk(world, 'line mono', MX + 760, DY + 160, 220, 90, '', 24);
  incr.innerHTML = `<div style="text-align:left"><div>incr.aof</div><div style="font-size:28px;color:${C.dusk10};font-weight:500">追加的命令</div></div>`;
  show(incr, T('f15b', '追加'), { y: 10 });
  sfx1('pop', T('f15b', '追加'), { g: 0.4, p: 0.2 });
  incr.style.background = C.dusk90;
  for (let i = 0; i < 3; i++) { const c = P.box(world, MX + 640, MY + MH - 60, 70, 44, `background:${C.yellow};border-radius:5px`); c.dataset.overlapOk = ''; const t = T('f15b', '每执行') + i * 0.45; fromTo(c, t, { autoAlpha: 0, x: 0, y: 0 }, { autoAlpha: 1, duration: 0.1 }); to(c, t + 0.1, { x: 180, y: DY + 190 - (MY + MH - 60), duration: 0.6, ease: 'power2.in' }); to(c, t + 0.7, { autoAlpha: 0, duration: 0.15 }); }
  // incr 里多出来的那一条，就是命令本身（P06）
  const resp = D.aof.split('\r\n').filter((x, i) => i >= 0).join(' ');
  const aofLine = P.txt(world, 1200, 372, '*4 $4 HSET $9 user:2050 $3 age $2 43', 'mono', `font-size:28px;color:${C.yellow}`);
  const aofL = P.txt(world, 1200, 424, 'incr.aof 里多出来的 69 字节', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(aofLine, T('f15b', '命令') + 0.2, { y: 10 }); show(aofL, T('f15b', '命令') + 0.4, { y: 8 });
  const ap = P.line(ov, `M${MX + MW + 4} ${MY + 260} C 1100 520, 1000 ${DY + 120}, ${MX + 870} ${DY + 156}`, 'red', { w: 2.5, arrow: true });
  arrowIn(ap, T('f15b', '追加') + 0.2, 0.6);
  // 重启：先读快照，再执行一遍日志
  const tRp = T('f16', '先读入快照');
  hide(gl2, tRp - 0.3, { y: 0, d: 0.3 });
  const up1 = P.line(ov, `M${MX + 650} ${DY + 156} L ${MX + 650} ${MY + MH + 6}`, 'sky', { w: 3, arrow: true });
  const up2 = P.line(ov, `M${MX + 870} ${DY + 156} L ${MX + 870} ${MY + MH + 6}`, 'sky', { w: 3, arrow: true });
  const n1 = P.tag(world, 'sky', MX + 600, MY + MH + 50, '① 读快照'), n2 = P.tag(world, 'sky', MX + 820, MY + MH + 50, '② 重放命令');
  tl.fromTo(mem, { backgroundColor: 'rgba(22,51,65,0)' }, { backgroundColor: 'rgba(22,51,65,1)', duration: 0.3, immediateRender: false }, tRp);
  tl.to(mem, { backgroundColor: 'rgba(22,51,65,0)', duration: 0.6 }, T('f16', '执行一遍') + 0.6);
  tl.fromTo(base, { backgroundColor: C.sky }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, tRp);
  tl.fromTo(incr, { backgroundColor: C.yellow }, { backgroundColor: C.dusk90, duration: 1.0, immediateRender: false }, T('f16', '执行一遍'));
  arrowIn(up1, tRp, 0.5); show(n1, tRp + 0.2, { y: 8 }); arrowIn(up2, T('f16', '执行一遍'), 0.5); show(n2, T('f16', '执行一遍') + 0.2, { y: 8 });
  sfx1('tick', tRp, { g: 0.4 }); sfx1('tick', T('f16', '执行一遍'), { g: 0.4 });   // 重启：先读快照，再执行日志

  /* E. 两次实验：改 43 立刻杀；不停加一中途杀（f18a–f19b） */
  const tE = T('f18a', '43') - 0.3;
  [aofLine, aofL, n1, n2].forEach((e) => hide(e, tE - 0.3, { y: 0, d: 0.3 })); [ap, up1, up2].forEach((e) => hide(e, tE - 0.3, { y: 0, d: 0.3 }));
  const log2 = P.term(world, 1200, 140, 620, 440); log2.el.style.fontSize = '29px';
  wipe(log2.el, tE - 0.2, { dir: 'l', d: 0.5 });
  sfx1('tick', tE - 0.2, { g: 0.35, p: 0.4 });
  log2.line('<span class="d">实验三（开着 AOF）</span>', tE);
  setMem(tE + 0.2, false, '4,096', '43');
  log2.line('HSET … age <span class="v">43</span>', tE + 0.2);
  const tK3 = T('f18a', '杀掉');
  log2.line('<span class="r">kill -9</span>　（立刻）', tK3); kill(tK3); setMem(tK3 + 0.1, true, '0', '—');
  const tR3 = T('f18b', '重启后');
  restart(tR3); setMem(T('f18b', '43') - 0.1, false, '4,096', '43');
  log2.line('重启 → age <span class="v">43</span>', T('f18b', '43'));
  const tX4 = T('f18', '不停地加一');
  log2.line('<span class="d">实验四</span>', tX4);
  const incrLn = log2.line('INCR counter ……', tX4 + 0.2);
  const tK4 = T('f18', '中途杀掉');
  log2.line('<span class="r">kill -9</span>　（0.5 秒时）', tK4); kill(tK4);
  log2.line(`客户端最后收到：<span class="v">${D.crashCounter[0]}</span>`, T('f19', '33287') - 0.4);
  const ctr = P.txt(world, 1500, 600, '0', 'num', `font-size:56px;color:${C.yellow}`);
  show(ctr, tX4 + 0.2, { y: 8 }); countTo(ctr, 0, D.crashCounter[0], tX4 + 0.2, Math.max(0.8, tK4 - tX4 - 0.2), (v) => String(Math.round(v)));
  sfx1('tick', tX4 + 0.2, { g: 0.35 });
  const ctrL = P.txt(world, 1500, 676, 'counter', 'mono', `font-size:28px;color:${C.dusk30}`); show(ctrL, tX4 + 0.3, { y: 8 });
  keyed(ctrL).at(T('f19b', '重启'), { html: '重启后仍是这个数' });
  to(ctr, T('f19', '33287'), { color: C.white, duration: 0.3 });
  const ctrBg = P.box(world, 1480, 590, 250, 84, `background:${C.red};border-radius:8px`); ctrBg.dataset.overlapOk = ''; world.insertBefore(ctrBg, world.firstChild);
  fromTo(ctrBg, L.cues.f19.start, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); tl.to(ctr, { color: C.midnight, duration: 0.3 }, L.cues.f19.start);
  tl.fromTo(ctrBg, { backgroundColor: C.white }, { backgroundColor: C.red, duration: 0.9, immediateRender: false }, T('f19', '33287'));
  tl.to(ctr, { color: C.yellow, duration: 0.3 }, T('f20', '操作系统') - 0.6); hide(ctrBg, T('f20', '操作系统') - 0.6, { y: 0, d: 0.3 });
  const tR4 = T('f19b', '重启');
  restart(tR4); log2.line(`重启 → counter <span class="v">${D.crashCounter[1]}</span>`, T('f19b', '这个数'));
  const same = P.res(world, 1200, 600, '一条不少', 'red'); slam(same, T('f19b', '这个数') + 0.3, { from: 1.3 });
  sfx1('chime', T('f19b', '这个数') + 0.3, { g: 0.6 });   // 重启后还是最后回复的那个数

  /* F. 交给操作系统的还在；每秒才落盘；断电可能丢一秒（f20–f24b） */
  const tO = T('f20', '操作系统') - 0.2;
  [log2.el, same, ctr, ctrL].forEach((e) => hide(e, tO - 0.4, { y: 0, d: 0.3 }));
  // 中间那一层：操作系统的缓冲
  const os = P.panel(world, MX, MY + MH + 20, MW, 100, '');
  os.style.borderColor = C.sky;
  const osL = P.txt(world, MX + 28, MY + MH + 50, '操作系统 · 缓冲', 'nw', `font-size:30px;font-weight:700;color:${C.sky}`);
  wipe(os, tO, { dir: 'l', d: 0.5 }); show(osL, tO + 0.2, { x: -12, y: 0 });
  sfx1('whoosh', tO, { g: 0.3 });   // 操作系统的缓冲
  // 命令一条条从进程交给操作系统（小方块），每隔一秒整批落到磁盘
  const pkts = [];
  for (let i = 0; i < 8; i++) { const p = P.box(world, MX + 380 + i * 60, MY + MH + 40, 40, 40, `background:${C.yellow};border-radius:4px`); pkts.push(p); }
  const tHand = Math.max(T('f20', '交给了'), tO + 0.45);   // 操作系统那一层出来之后，命令才落进去
  pkts.forEach((p, i) => { fromTo(p, tHand + i * 0.18, { autoAlpha: 0, y: -120 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.in' }); });
  const tDead = T('f21', '进程被杀');
  const cross = P.box(world, MX + 22, MY + 62, 528, 272, `background:rgba(9,26,35,.82);border:3px solid ${C.red};border-radius:6px`); cross.dataset.overlapOk = '';
  [keysN, keysL, ageV, ageL].forEach((e) => { to(e, tDead, { opacity: 0.35, duration: 0.35 }); to(e, T('f25', '存过一份') - 0.6, { opacity: 1, duration: 0.3 }); });
  const crossL = P.txt(world, MX + 170, MY + 158, '进程没了', 'num', `font-size:56px;color:${C.redSoft}`);
  show(cross, tDead, { y: 0, d: 0.35 }); slam(crossL, tDead + 0.1, { from: 1.3 }); sfx('error', tDead, { g: 0.4 });
  tl.fromTo(os, { backgroundColor: 'rgba(128,219,255,0)' }, { backgroundColor: 'rgba(128,219,255,.22)', duration: 0.4, immediateRender: false }, T('f21', '还在') - 0.2);
  tl.to(os, { backgroundColor: 'rgba(128,219,255,0)', duration: 0.4 }, T('f22', '断电') - 0.1);
  const stillL = P.txt(world, MX + MW + 30, MY + MH + 50, '缓冲里的还在', 'nw', `font-size:30px;color:${C.sky}`); show(stillL, T('f21', '还在'), { x: -10, y: 0 });
  // 每秒落盘一次（fsync）
  const tSec = T('f21b', '每隔一秒');
  const fs1 = P.line(ov, `M${MX + 600} ${MY + MH + 124} L ${MX + 600} ${DY - 4}`, 'yellow', { w: 3, arrow: true });
  const fsL = P.tag(world, 'dark', MX + 620, MY + MH + 140, '每秒一次 fsync');
  arrowIn(fs1, tSec, 0.4); show(fsL, tSec + 0.2, { x: -10, y: 0 });
  const waitL = P.txt(world, MX + MW + 30, MY + MH + 90, '剩下的等下一秒', 'nw', `font-size:28px;color:${C.dusk30}`); show(waitL, T('f21b', '写进磁盘') + 0.3, { y: 8 }); hide(waitL, T('f22', '断电') - 0.2, { y: 0, d: 0.3 });
  pkts.slice(0, 5).forEach((p, i) => to(p, tSec + 0.5 + i * 0.04, { y: DY + 200 - (MY + MH + 40), opacity: 0.0, duration: 0.5, ease: 'power2.in' }));
  // 断电：缓冲也没了，最后不到一秒的命令丢失
  const tPw = T('f22', '断电');
  const blackout = P.box(world, 0, 0, 1920, 1080, `background:#000`); blackout.dataset.overlapOk = '';
  fromTo(blackout, tPw - 0.05, { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 0.05 }); to(blackout, tPw + 0.15, { autoAlpha: 0, duration: 0.7, ease: 'power2.in' });
  const osX = P.box(world, MX, MY + MH + 20, MW, 100, `background:rgba(255,68,56,.22);border-radius:10px`); osX.dataset.overlapOk = '';
  show(osX, tPw, { y: 0, d: 0.3 }); pkts.slice(5).forEach((p, i) => to(p, tPw + 0.1, { opacity: 0, scale: 0.4, duration: 0.3 })); sfx('error', tPw, { g: 0.4 });
  const pwL = P.txt(world, 1200, 560, '最后一秒左右', 'num', `font-size:52px;color:${C.redSoft}`);
  const pwS = P.txt(world, 1200, 630, '按文档：everysec 遇到断电，可能丢 1 秒的数据', 'wrap', `font-size:28px;color:${C.dusk30};width:600px`);
  slam(pwL, T('f23', '最后一秒'), { from: 1.3 }); show(pwS, T('f23', '最后一秒') + 0.3, { y: 8 });
  sfx1('thud', T('f23', '最后一秒'), { g: 0.45 });
  // always：每条命令都先写进磁盘
  const tAl = T('f24', '每条修改命令');
  const alw = P.txt(world, 1200, 740, '<span class="mono" style="color:#fff">appendfsync always</span><br>每条命令先 fsync 再回复', 'wrap', `font-size:28px;color:${C.dusk30};width:600px`);
  show(alw, tAl, { y: 8 });
  to(osX, tAl, { opacity: 0, duration: 0.5 });
  // always：每一条都直接写到磁盘
  for (let i = 0; i < 9; i++) { const p = P.box(world, MX + 640 + (i % 5) * 64, MY + MH + 34, 52, 52, `background:${C.white};border-radius:4px`); const t = tAl + 0.3 + i * 0.6; fromTo(p, t, { autoAlpha: 0, y: -100 }, { autoAlpha: 1, y: 0, duration: 0.25 }); to(p, t + 0.3, { y: DY + 200 - (MY + MH + 40), duration: 0.35, ease: 'power2.in' }); to(p, t + 0.65, { opacity: 0, duration: 0.15 }); }
  const slowT = P.tag(world, 'dark', 1200, 830, '最稳妥 · 最慢'); show(slowT, T('f24b', '最慢'), { y: 8 });

  /* G. 回答开场：存过就找得回；回到哪一刻，取决于多久写一次磁盘（f25–f25b） */
  const tG = T('f25', '存过一份') - 0.3;
  [os, osL, osX, cross, crossL, stillL, fsL, pwL, pwS, alw, slowT].forEach((e, i) => hide(e, tG - 0.3 + (i % 6) * 0.02, { y: 0, d: 0.3 })); hide(fs1, tG - 0.3, { y: 0, d: 0.3 });
  setMem(tG - 0.3, false, '4,096', '42');
  const RX = 1200, RW = 600, RY = 160;
  const killX = RX + RW * 0.82;
  const rows = [['只有快照', [0.12, 0.62], C.dusk10], ['AOF · 每秒', Array.from({ length: 10 }, (_, i) => 0.03 + i * 0.08), C.yellow], ['AOF · always', null, C.white]];
  const rowEls = [];
  rows.forEach(([lab, marks, col], i) => {
    const y = RY + i * 120;
    const l = P.txt(world, RX, y, lab, 'nw', `font-size:30px;font-weight:700;color:${col}`);
    const ln = P.box(world, RX, y + 44, RW, 28, `background:${C.dusk90};border-radius:4px`);
    tl.fromTo(ln, { backgroundColor: C.dusk90 }, { backgroundColor: C.dusk10, duration: 0.3, immediateRender: false }, T('f25b', '哪个时刻') + 0.4 + i * 0.6);
    tl.to(ln, { backgroundColor: C.dusk90, duration: 0.5 }, T('f25b', '哪个时刻') + 1.1 + i * 0.6);
    tl.fromTo(ln, { backgroundColor: C.dusk90 }, { backgroundColor: C.dusk50, duration: 0.3, immediateRender: false }, T('f25b', '多久写一次') + i * 0.15);
    show(l, tG + i * 0.15, { x: -12, y: 0 }); wipe(ln, tG + i * 0.15, { dir: 'l', d: 0.5 });
    rowEls.push(l, ln);
    if (marks) marks.forEach((m) => { const mk = P.box(world, RX + RW * m - 2, y + 44, 4, 26, `background:${col}`); show(mk, tG + 0.2 + i * 0.15 + m * 0.4, { y: 0 }); rowEls.push(mk); });
    else { const full = P.box(world, RX, y + 50, RW * 0.82, 14, `background:${col};opacity:.85`); wipe(full, tG + 0.4 + i * 0.15, { dir: 'l', d: 0.6 }); rowEls.push(full); }
    // 能找回到哪里
    const back = marks ? Math.max(...marks.filter((m) => m < 0.82)) : 0.82;
    const lost = P.box(world, RX + RW * back, y + 44, RW * (0.82 - back), 28, `background:${C.red};opacity:.8`);
    const tLost = T('f25b', '哪个时刻') - 0.2 + i * 0.25;
    if (back < 0.82) { wipe(lost, tLost, { dir: 'l', d: 0.4 }); rowEls.push(lost); }
    const bl = P.txt(world, RX + RW * back - (i === 2 ? 120 : 60), y + 74, ['最近一次快照', '最近一秒', '最后一条'][i], 'nw', `font-size:28px;color:${C.white}`);
    show(bl, T('f25b', '取决于') + 0.2 + i * 0.5, { y: -6 });
    to(l, Tend('f25b') + 0.3 + i * 0.5, { color: C.white, duration: 0.3 });
  });
  const kl = P.box(world, killX - 1.5, RY - 20, 3, 3 * 120 + 10, `background:${C.red}`);
  const klL = P.tag(world, 'red', killX - 50, RY + 360, '出事');
  wipe(kl, T('f25', '找得回来'), { dir: 't', d: 0.5 }); show(klL, T('f25', '找得回来') + 0.3, { y: 8 });
  sfx1('chime', T('f25', '找得回来'), { g: 0.55 });   // 回答开场的问题
  tl.fromTo(mem, { backgroundColor: 'rgba(22,51,65,0)' }, { backgroundColor: 'rgba(22,51,65,1)', duration: 0.4, immediateRender: false }, T('f25', '找得回来') - 0.2);
  tl.to(mem, { backgroundColor: 'rgba(22,51,65,0)', duration: 0.6 }, T('f25b', '哪个时刻'));
  const lostLeg = P.txt(world, RX, RY + 420, '<span style="color:#ff4438">■</span> 找不回来的那一段', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(lostLeg, T('f25b', '哪个时刻') + 0.6, { y: 8 });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('f3', '就没了', [680, 150, 460, 220]),
    S('f13c', '快照之后', [100, 580, 1040, 370]),
    S('f13c', '都会丢', [1180, 570, 680, 120]),
    S('f15', '开启时', [600, 650, 520, 280]),
    S('f15', '快照', [MX + 530, DY + 140, 240, 130]),
    S('f15b', '之后', [860, 650, 320, 280]),
    S('f3b', '另存的一份', [100, 580, 1040, 370]),
    S('f8', '原样', [100, 580, 1040, 370]),
    S('f9', '最短一分钟', [1180, 250, 640, 120]),
    S('f10', '用户', [680, 150, 460, 220]),
    S('f12', '存过快照', [100, 580, 1040, 370]),
    S('f14', '默认关闭', [600, 810, 520, 120]),
    S('f16', '执行一遍', [800, 440, 320, 280]),
    S('f18b', '这一次', [680, 150, 460, 220]),
    S('f19', '回复', [1440, 540, 420, 240]),
    S('f19', '33287', [1180, 380, 680, 260]),
    S('f19b', '重启', [100, 120, 1040, 370]),
    S('f20', '回复之前', [100, 120, 1040, 370]),
    S('f21b', '写进磁盘', [100, 580, 1040, 370]),
    S('f24', '再回复', [100, 120, 1040, 370]),
    S('f25', '找得回来', [1560, 120, 280, 520]),
    S('f25b', '多久写一次磁盘', [1180, 130, 320, 420]),
    S('f3', '被杀', [100, 120, 1040, 370]),
    S('f3b', '找回', [880, 430, 340, 220]),
    S('f4', '两种办法', [100, 120, 1040, 830]),
    S('f5', '快照', [130, 650, 500, 260]),
    S('f5', 'RDB', [1180, 120, 640, 160]),
    [T('f5', 'RDB') + 1.4, [MX + 40, DY + 80, 440, 220]],   // 讲完名字，回到磁盘上 RDB 那一格
    S('f6', '全部数据', [100, 120, 1040, 830]),
    S('f7', '子进程', [1180, 300, 440, 200]),
    S('f7', '照常处理', [100, 120, 1040, 370]),
    S('f8', '27', [1180, 120, 640, 180]),
    S('f9', '默认配置', [1180, 130, 640, 270]),
    S('f10', '4096', [100, 120, 1040, 370]),
    S('f10b', '强行杀掉', [1180, 120, 640, 470]),
    S('f11', '一个键也没有', [100, 120, 1040, 370]),
    S('f12', '再来一次', [680, 150, 460, 220]),
    S('f12', '43', [100, 120, 1040, 370]),
    S('f12b', '杀掉', [1180, 120, 640, 470]),
    S('f13', '42', [100, 120, 1040, 370]),
    S('f13c', '只靠快照', [1180, 380, 640, 290]),
    S('f14', '命令日志', [610, 650, 500, 260]),
    S('f14', 'AOF', [1180, 120, 640, 180]),
    S('f15b', '追加', [860, 330, 960, 600]),
    S('f16', '读入快照', [590, 440, 520, 280]),
    S('f18a', '43', [1180, 120, 640, 470]),
    S('f18a', '杀掉', [100, 120, 1040, 370]),
    S('f18b', '43', [100, 120, 1040, 370]),
    S('f18', '不停地加一', [1180, 120, 640, 470]),
    S('f18', '中途杀掉', [100, 120, 1040, 370]),
    S('f19b', '这个数', [1470, 560, 360, 180]),
    S('f20', '操作系统', [100, 460, 1040, 150]),
    S('f21', '进程被杀', [100, 120, 1040, 370]),
    S('f21', '还在', [100, 460, 1720, 150]),
    S('f21b', '每隔一秒', [100, 460, 1040, 490]),
    S('f22', '断电', [100, 460, 1040, 150]),
    S('f23', '最后一秒', [1180, 530, 640, 180]),
    S('f24', '每条修改命令', [1180, 710, 640, 140]),
    S('f24', '先写入磁盘', [100, 460, 1040, 490]),
    S('f24b', '最慢', [1180, 810, 640, 110]),
    S('f25', '存过一份', [1180, 130, 640, 500]),
    S('f25b', '哪个时刻', [1180, 130, 640, 400]),
    [Tend('f25b') + 0.6, [100, 120, 1720, 830]],
  ]);
});
