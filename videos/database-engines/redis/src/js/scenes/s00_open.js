// 开场（r8：桶阵改为平面 2D 的内存板，与前六集的平面图解一致）：
// 一条命令（近看终端）→ 镜头拉开，内存里整张表 → 请求落进 Alice 那一格，回复回到终端 → 五微秒
// → 磁盘一直没碰 → 内存在上、磁盘在下两层：断电，内存那一层的格子一排排熄灭，磁盘里 Alice 那一项的字节还在
// → 两层拉成两条带：前六集的数据都在磁盘那一层，内存里只有缓存；Redis 的数据在内存那一层，磁盘里另存一份 → 进程被杀，还找得回来吗？
// → 片名卡：大字片名 + 整张内存板。
// 镜头是写定的一条轨迹（不用自动取景）：开头近看命令，请求发出时拉开看到内存板，之后停在全景。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  const us = median(D.hgetallUs);

  /* ───── 第一屏：命令、内存板、五微秒 ───── */
  const t0 = c0 + 0.05;
  // 终端窗口：一开始就摆在那里（第一帧不是空画面），命令敲进去
  const TX = 150, TY = 190, TW = 700, TH = 430;
  const win = [P.box(world, TX, TY, TW, TH, `background:#102a36;border:2px solid ${C.dusk90};border-radius:10px`), P.box(world, TX + 2, TY + 2, TW - 4, 54, `background:${C.dusk90};border-radius:8px 8px 0 0`), P.txt(world, TX + 28, TY + 13, 'redis-cli', 'mono', `font-size:26px;color:${C.dusk30}`)];
  const prompt = P.txt(world, TX + 36, TY + 74, '127.0.0.1:6379&gt;', 'mono', `font-size:30px;color:${C.dusk50}`);
  const cmd = P.txt(world, TX + 32, TY + 108, '', 'mono', 'font-size:56px;font-weight:600;color:#fff');
  const tReply = T('o1', '拿到了') - 0.1;
  typeText(cmd, 'HGETALL user:2050', t0 + 0.1, 22, { cursorUntil: tReply - 0.1, sfxGain: 0.5 });
  const RY = TY + 196, REP = ['1) "name"', '2) "<b style="color:#dcff1e;font-weight:600">Alice</b>"', '3) "age"', '4) "<b style="color:#dcff1e;font-weight:600">42</b>"'];
  const reps = REP.map((l, i) => P.txt(world, TX + 36, RY + i * 56, l, 'mono', `font-size:42px;color:${C.dusk10}`));
  // 回复跟着旁白分两步出来：「拿到了 Alice」时先出 name 与 Alice，「42 岁」时再出 age 与 42（原来四行挤在 0.3 秒里，之后画面要停近 3 秒）
  const tAlice = T('o1', 'Alice'), t42 = T('o1', '42');
  [tReply, tAlice, t42 - 0.25, t42].forEach((t, i) => appear(reps[i], t));
  sfx('blip', tReply, { g: 0.4 });

  // 内存板：8192 个桶按真实桶号排 128 × 64；Alice 在第 3271 号桶
  const BX = 980, BY = 190;
  const F1 = P.board(world, BX, BY, { s: 5, name: '内存里的 8192 个桶' });
  const tField = T('o1', '要') - 0.05;
  wipe(F1.img, tField, { dir: 't', d: 1.1, ease: 'power2.out' });
  const memLab = P.txt(world, BX, 112, '内存', '', 'font-size:48px;font-weight:800;color:#fff');
  const memNote = P.note(world, BX + 2, BY + F1.h + 14, '8192 个桶 · 4096 个键', `color:${C.dusk30}`);
  show(memLab, tField + 0.5, { x: -20, y: 0 }); show(memNote, tField + 0.7, { x: -20, y: 0 });

  // 请求：一条天蓝的弧线从命令落进 Alice 那一格；回复：一条虚线从那一格回到回复
  const [ax, ay] = F1.at(B.alice);
  const req = P.line(ov, `M ${TX + 600} ${TY + 140} C 1000 250, ${ax - 90} ${ay - 150}, ${ax - 11} ${ay - 5}`, 'sky', { w: 3, arrow: true });
  const tReq = T('o1', '2050 号') - 0.05;
  arrowIn(req, tReq, Math.max(0.6, tReply - tReq - 0.35));
  sfx('whoosh', tReq, { g: 0.35 });
  const dia = P.ringSvg(ov, ax, ay, 10, 'red', 3);
  const stem = P.box(world, ax - 2, ay - 176, 4, 166, `background:${C.red}`);
  const atag = P.tag(world, 'red', ax - 84, ay - 228, 'user:2050');
  const tHit = tReply - 0.25;
  draw(dia, tHit, 0.35); wipe(stem, tHit + 0.05, { dir: 'b', d: 0.35 }); slam(atag, tHit + 0.3, { from: 1.25 });
  sfx('pop', tHit, { g: 0.55 });
  const back = P.line(ov, `M ${ax - 12} ${ay + 12} C ${ax - 200} ${ay + 150}, 900 540, ${TX + 260} ${RY + 3 * 56 + 26}`, 'red', { w: 2.5 });
  back.setAttribute('stroke-dasharray', '7 9');
  arrowIn(back, tReply - 0.05, 0.5);
  req.dataset.name = '请求'; back.dataset.name = '回复';

  // 五微秒：从 0 数到 5（服务端执行这一条命令的时间）
  const tRun = T('o2', '执行');
  const big = P.txt(world, BX, 690, `<span class="num n5" style="font-size:150px;line-height:1;color:${C.redSoft}">0</span><span style="font-size:56px;font-weight:800;margin-left:16px">微秒</span>`, 'nw');
  show(big, tRun - 0.2, { y: 0, d: 0.3 });
  // 「执行这条命令」：一道平涂的半透明光带从内存板左边扫到右边，扫完计数器正好数到五——这条命令的工作发生在内存里（原来只有右下角的数字在跳）
  const tFive = T('o2', '五微秒'), SW = 160, swX0 = BX + 14, swX1 = BX + F1.w - 14 - SW;
  const sweep = P.box(world, swX0, BY + 14, SW, F1.h - 28, `background:${C.sky}`);
  sweep.dataset.overlapOk = '';
  world.insertBefore(sweep, F1.img.nextSibling);   // 压在内存板之上，标签与指针之下
  fromTo(sweep, tRun - 0.1, { autoAlpha: 0 }, { autoAlpha: 0.42, duration: 0.2 });   // 平涂色块 + 元素自身不透明度：本片不用渐变（check.js 的源码规则）
  fromTo(sweep, tRun - 0.1, { x: 0 }, { x: swX1 - swX0, duration: Math.max(1.2, tFive - tRun + 0.1), ease: 'none' });
  to(sweep, tFive, { autoAlpha: 0, duration: 0.25 });
  countTo(big.querySelector('.n5'), 0, us, tRun, Math.max(0.6, T('o2', '五微秒') - tRun), (v) => String(Math.round(v)));
  sfx('thud', T('o2', '五微秒'), { g: 0.7 });
  const n1 = P.note(world, BX + 6, 852, '服务端执行这一条命令的时间');
  const n2 = P.note(world, BX + 6, 892, `5 次实测：${D.hgetallUs.join('、')} 微秒`, `color:${C.dusk50}`);
  show(n1, T('o2', '五微秒') + 0.35, { x: -16, y: 0 }); show(n2, T('o2', '五微秒') + 0.5, { x: -16, y: 0 });

  /* ───── 磁盘：这五微秒里一次也没碰 ───── */
  const DK = P.board(world, TX, 700, { s: 2, cells: false, disk: true, fill: C.dusk90, name: '磁盘' });   // 这一屏的磁盘画成实心的一块板（内存板是格子），摆出来和退暗都看得见
  const dkLab = P.txt(world, TX, 648, '磁盘', '', `font-size:40px;font-weight:800;color:${C.dusk30}`);
  const rdb = P.txt(world, TX + DK.w / 2 - 78, 700 + DK.h / 2 - 24, `dump.rdb`, 'mono', `font-size:28px;font-weight:600;color:${C.dusk10};background:${C.midnight};padding:6px 14px;border-radius:6px`);
  const tDk = L.cues.o3.start + 0.05;   // 「在这五微秒里」一开口磁盘就摆出来（原来等到句尾才出，中间要停 3 秒）
  wipe(DK.img, tDk, { dir: 'l', d: 0.6 }); show(dkLab, tDk + 0.15, { x: -16, y: 0 }); show(rdb, tDk + 0.3, { y: 10 });
  // 「一次也没有碰」：磁盘那一层退暗，请求的弧线不经过它
  [DK.img, dkLab, rdb].forEach((e) => to(e, T('o3', '磁盘') + 0.3, { opacity: 0.25, duration: 0.5 }));   // 「碰磁盘」时退暗（试过在「一次」就退，「磁盘」「dump.rdb」只稳定 1.0 秒，不达 F04 的 1.9 秒下限）
  // 「一直就在内存里」：内存两个字亮起，回复的虚线再走一遍
  const memBar = P.box(world, BX + 2, 176, 96, 5, `background:${C.red}`);
  wipe(memBar, T('o4', '内存') - 0.05, { dir: 'l', d: 0.35 });
  // 「一直就在内存里」：整张内存板罩上一层薄光（磁盘那一块此时是暗的；原来只有一条 5 像素的红线）
  const glow = P.box(world, BX + 14, BY + 14, F1.w - 28, F1.h - 28, 'background:#fff');   // 不透明底色 + 元素自身的不透明度：扫描工具只收不透明底色的色块，半透明底色它看不见
  glow.dataset.overlapOk = '';
  world.insertBefore(glow, F1.img.nextSibling);
  fromTo(glow, T('o4', '一直') - 0.1, { opacity: 0 }, { opacity: 0.1, duration: 0.4, ease: 'power2.out' });
  sfx('blip', T('o4', '内存'), { g: 0.45 });

  /* ───── 第二屏：内存在上、磁盘在下；断电 ───── */
  const t2 = Tend('o4') + 0.12;
  [...win, prompt, cmd, ...reps, big, n1, n2, memLab, memNote, memBar, atag, glow].forEach((e, i) => exit(e, t2 + (i % 5) * 0.04, { y: -36, d: 0.4 }));
  [req, back, dia, stem].forEach((e) => hide(e, t2, { y: 0, d: 0.25 }));
  [dkLab, rdb].forEach((e) => hide(e, t2, { y: 0, d: 0.3 }));
  wipeOut(F1.img, t2 + 0.1, { dir: 'l', d: 0.45 }); wipeOut(DK.img, t2 + 0.1, { dir: 'l', d: 0.45 });
  // 两层同宽：内存板在上，磁盘板（虚线框）在下
  const MX = 625, MY = 150, DX = 625, DY = 539;
  const F2 = P.board(world, MX, MY, { s: 4, seam: 3, name: '内存里的 8192 个桶' });
  const DK2 = P.board(world, DX, DY, { s: 4, seam: 3, cells: false, disk: true, name: '磁盘' });
  wipe(F2.img, t2 + 0.35, { dir: 't', d: 0.7 }); wipe(DK2.img, t2 + 0.45, { dir: 'b', d: 0.7 });
  const mLab = P.txt(world, 330, MY + 110, '内存', '', 'font-size:72px;font-weight:800;color:#fff');
  const dLab = P.txt(world, 330, DY + 110, '磁盘', '', 'font-size:72px;font-weight:800;color:#fff');
  show(mLab, t2 + 0.7, { x: -30, y: 0 });
  // 快 / 慢：两只一样的秒表。内存那只指针一眨眼转完一圈，磁盘那只慢慢挪（不写「快」「慢」两个字）
  const watch = (x, y, col) => {
    const d = 92, cx = x + d / 2, cy = y + d / 2;
    const face = P.box(world, x, y, d, d, `background:${C.dusk9};border:6px solid ${col};border-radius:50%`);
    const knob = P.box(world, cx - 10, y - 18, 20, 14, `background:${col};border-radius:4px 4px 0 0`);
    const hub = P.box(world, cx - 7, cy - 7, 14, 14, `background:${col};border-radius:50%`);
    const hand = P.box(world, cx - 3, cy - 38, 6, 42, `background:${col};border-radius:3px`);
    hand.style.transformOrigin = '50% 100%';
    return { els: [face, knob, hub, hand], hand };
  };
  const tFast = T('o5', '很快'), tOff = T('o5', '断电');
  const wM = watch(510, MY + 104, C.red);
  wM.els.forEach((e) => show(e, tFast - 0.3, { y: 0, s: 0.6, d: 0.35 })); sfx('pop', tFast, { g: 0.4 });
  // 内存那只：0.45 秒一圈，一直转到断电那一刻停住
  const spin = Math.max(1.35, tOff - tFast);
  tl.fromTo(wM.hand, { rotation: 0 }, { rotation: 360 * Math.ceil(spin / 0.45), duration: spin, ease: 'none', immediateRender: true }, tFast);
  // 磁盘上的 dump.rdb：一块平放的文件（放在磁盘板的正中）
  const dCx = DX + DK2.w / 2, dCy = DY + DK2.h / 2;
  const file = P.txt(world, dCx - 120, dCy - 40, `<span class="mono" style="font-size:32px;font-weight:600">dump.rdb</span><br><span style="font-size:26px;color:${C.dusk30}">${fmt(D.rdbSize)} 字节</span>`, '', `background:${C.dusk90};padding:10px 18px;border-radius:6px;line-height:1.3;text-align:center;width:204px`);
  // 断电：插头从插座上被拔出来，火花一闪，内存那一层的格子从第一排起一排排熄灭，只剩空的板（不写「断电」两个字）
  const sock = P.box(world, 330, MY + 236, 88, 88, `background:${C.dusk90};border:3px solid ${C.dusk70};border-radius:10px`);
  const hole1 = P.box(world, 356, MY + 258, 10, 30, `background:${C.midnight};border-radius:3px`), hole2 = P.box(world, 382, MY + 258, 10, 30, `background:${C.midnight};border-radius:3px`);
  const plug = P.box(world, 432, MY + 250, 52, 60, `background:${C.dusk50};border-radius:6px 12px 12px 6px`);
  const pr1 = P.box(world, 416, MY + 262, 18, 8, `background:${C.dusk30};border-radius:2px`), pr2 = P.box(world, 416, MY + 290, 18, 8, `background:${C.dusk30};border-radius:2px`);
  const cord = P.box(world, 482, MY + 276, 145, 8, `background:${C.dusk50};border-radius:4px`);
  [sock, hole1, hole2, plug, pr1, pr2, cord].forEach((e, i) => show(e, t2 + 0.9 + i * 0.03, { x: -16, y: 0, d: 0.4 }));
  to([plug, pr1, pr2], tOff - 0.14, { x: 46, duration: 0.22, ease: 'power3.in' });
  to(cord, tOff - 0.14, { scaleX: 99 / 145, transformOrigin: '100% 50%', duration: 0.22, ease: 'power3.in' });
  const SP = [-150, -115, -90, -65, -30].map((a, k) => { const e = P.box(world, 371, MY + 234, 6, 28, `background:${k % 2 ? C.yellow : C.red};border-radius:3px`); e.style.transformOrigin = '50% 160%'; e.style.transform = `rotate(${a}deg)`; return e; });
  SP.forEach((e, k) => { fromTo(e, tOff, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.1 }); to(e, tOff + 0.32 + k * 0.03, { autoAlpha: 0, scale: 1.35, duration: 0.3 }); });
  to(wM.els, tOff + 0.05, { opacity: 0.35, duration: 0.6 });   // 断电后内存那只秒表也停了、灭了
  const E2 = P.board(world, MX, MY, { s: 4, seam: 3, empty: true, name: '断电后的内存' });
  vanish(E2.img, 0);
  tl.set(E2.img, { autoAlpha: 1 }, tOff);
  tl.fromTo(E2.img, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.in', immediateRender: false }, tOff);
  tl.fromTo(F2.img, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.9, ease: 'power2.in', immediateRender: false }, tOff);
  set(F2.img, tOff + 0.92, { autoAlpha: 0 });
  sfx('error', tOff, { g: 0.4 });
  const gone = P.txt(world, MX + F2.w + 46, MY + 110, '0 个键', 'num', `font-size:72px;color:${C.redSoft}`);
  slam(gone, T('o5', '没了'), { from: 1.3 }); sfx('thud', T('o5', '没了'), { g: 0.5 });
  // 磁盘：慢，断电不丢；dump.rdb 里 Alice 那一项的真实字节
  const tD = T('o6', '磁盘');
  const wD = watch(510, DY + 104, C.red);
  show(dLab, tD - 0.25, { x: -30, y: 0 });
  wD.els.forEach((e) => show(e, tD + 0.1, { y: 0, s: 0.6, d: 0.35 }));
  // 磁盘那只：同样长的时间里只挪了一小格
  tl.fromTo(wD.hand, { rotation: 0 }, { rotation: 70, duration: Math.max(2, L.cues.o7.start + 0.36 - tD - 0.1), ease: 'none', immediateRender: true }, tD + 0.1);
  show(file, tD, { y: 14 });
  const hex = D.rdbEntry.hex.match(/../g), per = 10, HX = MX + F2.w + 46, HY = DY + 10;
  const rowsH = []; for (let i = 0; i < hex.length; i += per) rowsH.push(hex.slice(i, i + per));
  const ageAt = hex.length - 3;   // …04 2a 01 ff：倒数第三个字节是 42（0x2a）
  const hexEls = rowsH.map((r, ri) => P.txt(world, HX, HY + ri * 42, r.map((b, k) => (ri * per + k === ageAt ? `<b style="background:${C.red};color:${C.midnight};padding:0 4px;border-radius:3px">${b}</b>` : b)).join(' '), 'mono', `font-size:28px;color:${C.dusk10}`));
  const hexNote = P.note(world, HX, HY + rowsH.length * 42 + 6, 'dump.rdb 里 Alice 那一项', `color:${C.dusk50}`);
  hexEls.forEach((e, i) => wipe(e, tD + 0.3 + i * 0.1, { dir: 'l', d: 0.45 })); show(hexNote, tD + 0.8, { x: -12, y: 0 });
  const tD2 = T('o6', '断电不丢');
  const kept = P.txt(world, HX, HY + rowsH.length * 42 + 56, '42 还在', 'num', 'font-size:64px;color:#fff');
  slam(kept, tD2 - 0.05, { from: 1.3 }); sfx('pop', tD2 - 0.05, { g: 0.5 });

  /* ───── 第三屏：两层拉成两条带；前六集与 Redis ───── */
  const t3 = L.cues.o7.start + 0.36;   // 第二屏留到下一句开头：hex 行与「42 还在」都读得完
  [mLab, ...wM.els, dLab, ...wD.els, sock, hole1, hole2, plug, pr1, pr2, cord, ...SP, gone, kept, hexNote, file, ...hexEls].forEach((e, i) => exit(e, t3 + (i % 6) * 0.03, { y: -30, d: 0.35 }));
  [E2.img, DK2.img].forEach((e) => to(e, t3, { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }));
  const BY1 = 246, BY2 = 580, BH = 250, HEAD_Y = 176;
  const memBand = P.box(world, 120, BY1, 1700, BH, `background:${C.dusk9};border-radius:8px`);
  const dskBand = P.box(world, 120, BY2, 1700, BH, `background:${C.dusk};border-radius:8px`);
  memBand.dataset.name = '内存这一层'; dskBand.dataset.name = '磁盘这一层';
  wipe(memBand, t3 + 0.2, { dir: 'l', d: 0.6 }); wipe(dskBand, t3 + 0.3, { dir: 'l', d: 0.6 });
  const memL = P.label(world, 150, BY1 + BH / 2 - 26, '内存', 'font-size:44px'), dskL = P.label(world, 150, BY2 + BH / 2 - 26, '磁盘', 'font-size:44px');
  show(memL, t3 + 0.45, { x: -16, y: 0 }); show(dskL, t3 + 0.55, { x: -16, y: 0 });
  const ENG = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  // 缓存的叫法取自各集（FACTS S08）；ClickHouse 一集没有讲它的缓存，不画
  const CACHE = ['键缓存', '缓冲池', '页缓存', '页缓存', '', '缓存'];
  const X0 = 316, W = 206, G = 8;
  const tE = T('o7', '前六集'), tDisk = T('o7', '磁盘'), tCache = T('o8', '缓存');
  tl.fromTo(dskBand, { backgroundColor: C.dusk70 }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, tDisk - 0.1);
  const sixEls = [], dbSix = [];
  ENG.forEach((e, i) => {
    const x = X0 + i * (W + G), last = i === 6;
    const hd = P.txt(world, x, HEAD_Y, e, 'nw', `width:${W}px;text-align:center;font-size:${e.length > 8 ? 30 : 34}px;font-weight:800;color:${last ? C.redSoft : C.white}`);
    if (!last) {
      show(hd, tE + i * 0.1, { y: 14 }); sixEls.push(hd);
      // 数据块跟着引擎名一起到场（不先摆一排只有名字的空带）
      const db = P.blk(world, 'dark', x + 14, BY2 + 50, W - 28, 150, '数据', 32);
      db.style.background = C.dusk70; db.style.border = 'none'; sixEls.push(db); dbSix.push(db);
      wipe(db, tE + 0.25 + i * 0.1, { dir: 'b', d: 0.45 });
      if (CACHE[i]) {
        const cb = P.blk(world, 'ghost', x + 30, BY1 + 75, W - 60, 100, CACHE[i], 30); cb.style.borderStyle = 'solid'; cb.style.borderColor = C.dusk50; sixEls.push(cb);
        show(cb, tCache + i * 0.08, { y: -12 });
        // 读过的数据：从磁盘那一块复制一份上来，暂存在缓存里（原件还在磁盘上）
        const cp = P.box(world, x + 44, BY2 + 60, W - 88, 70, `background:${C.dusk50};border-radius:6px`); cp.dataset.overlapOk = '';
        const tCp = T('o8', '读过的数据') - 0.2 + i * 0.12;
        fromTo(cp, tCp, { autoAlpha: 0, y: 0 }, { autoAlpha: 0.9, duration: 0.15 });
        to(cp, tCp + 0.15, { y: -(BY2 - BY1) + 20, duration: 0.6, ease: 'power2.inOut' });
        to(cp, tCp + 0.75, { autoAlpha: 0, duration: 0.3 });
        tl.fromTo(cb, { backgroundColor: 'rgba(138,153,160,0)' }, { backgroundColor: 'rgba(138,153,160,0.35)', duration: 0.3, immediateRender: false }, tCp + 0.7);
      }
    } else {
      const tR = T('o9', 'Redis');
      slam(hd, tR, { from: 1.4 }); sfx('thud', tR, { g: 0.5 });
      // 「则不然」：前六列退到背景里，只看 Redis 这一列
      sixEls.forEach((el) => to(el, tR + 0.1, { opacity: 0.35, duration: 0.5 }));
      const col = P.box(world, x, HEAD_Y - 36, W, BY2 + BH - HEAD_Y + 46, `border:3px solid ${C.red};border-radius:10px`); col.dataset.overlapOk = ''; col.dataset.name = 'Redis 这一列';
      wipe(col, tR + 0.05, { dir: 't', d: 0.5 });
      const red = P.blk(world, 'red', x + 14, BY1 + 35, W - 28, 180, '数据', 36);
      slide(red, T('o9', '内存'), { y: -160, d: 0.7, ease: 'power3.out' }); sfx('pop', T('o9', '内存') + 0.4, { g: 0.6 });
      // 「它直接把数据放在内存里」：前六集的数据亮回来作对照（它们的数据在磁盘那一层）；「磁盘只用来另存一份」时再退回去（原来只有两个小格子在动）
      dbSix.forEach((e) => to(e, T('o9', '内存') + 0.4, { opacity: 1, duration: 0.4 }));
      dbSix.forEach((e) => to(e, T('o9b', '另存') + 0.3, { opacity: 0.35, duration: 0.4 }));
      const copy = P.blk(world, 'ghost', x + 14, BY2 + 50, W - 28, 150, '另存的<br>一份', 30);
      copy.style.borderColor = C.red; copy.style.lineHeight = '1.35'; copy.style.whiteSpace = 'normal';
      wipe(copy, T('o9b', '另存'), { dir: 'b', d: 0.5 });
      // 进程被杀：内存里那一块碎掉；能不能从下面那一份找回来
      const tK = T('o10', '被杀');
      const hole = P.blk(world, 'ghost', x + 14, BY1 + 35, W - 28, 180, '', 30); hole.style.borderColor = C.red; hole.dataset.overlapOk = '';
      appear(hole, tK);
      tl.to(red, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, tK); sfx('error', tK, { g: 0.45 });
      const up = P.line(ov, `M${x + W / 2} ${BY2 + 44} L ${x + W / 2} ${BY1 + 228}`, 'red', { w: 4, arrow: true });
      up.setAttribute('stroke-dasharray', '9 9');
      arrowIn(up, T('o10', '找得回来') - 0.1, 0.5);
      const qm = P.txt(world, x + W / 2 + 22, BY1 + BH + 6, '?', 'num', `font-size:76px;line-height:1;color:${C.redSoft}`);
      slam(qm, T('o10', '找得回来') + 0.25, { from: 1.6 }); sfx('pop', T('o10', '找得回来') + 0.25, { g: 0.5 });
    }
  });

  world.appendChild(ov);   // 弧线与箭头压在内存板、方块之上

  /* ───── 镜头 ───── */
  // 开头近看终端里的命令；请求发出时拉开，内存板整张入画；之后停在全景，每屏极慢地朝一个方向横移
  const tPull = T('o1', '要') - 0.1;
  cam.track(s.start, { x: 560, y: 420, z: 1.6 }, [
    [tPull, { x: 960, y: 540, z: 1 }, 1.5, { ease: 'power2.inOut', sfx: false }],
  ]);

  /* ───── 片名卡：大字片名 + 整张内存板 ───── */
  const tT = L.cues.oT.start;
  const tc = h('div', 'titlecard', root);
  const tcIn = h('div', 'abs', tc); px(tcIn, 0, 0, 1920, 1080); tcIn.style.transformOrigin = '30% 50%';
  const part = P.txt(tcIn, 120, 150, 'PART 7', 'mono', `font-size:52px;font-weight:600;letter-spacing:.1em;background:${C.red};color:${C.midnight};padding:6px 22px;border-radius:8px`);
  const fin = P.txt(tcIn, 390, 160, '最终集', '', `font-size:44px;font-weight:700;color:${C.dusk10}`);
  const ask = P.txt(tcIn, 120, 270, '一个数据库引擎是如何实现的？', '', 'font-size:62px;font-weight:800;color:#fff');
  const ti = P.txt(tcIn, 112, 372, '内存里的键值对', '', 'font-size:128px;font-weight:800;line-height:1.15;color:#fff');
  const rd = P.txt(tcIn, 104, 530, 'Redis', '', `font-family:Inter;font-size:230px;font-weight:800;line-height:1;letter-spacing:-.02em;color:${C.red}`);
  const FT = P.board(tcIn, 1010, 300, { s: 5, name: '片名卡的内存板' });
  const [tx, ty] = FT.at(B.alice);
  const tov = overlay(tcIn);
  const tdia = P.ringSvg(tov, tx, ty, 10, 'red', 3);
  const tstem = P.box(tcIn, tx - 2, ty - 176, 4, 166, `background:${C.red}`);
  const ttag = P.txt(tcIn, tx - 88, ty - 228, 'user:2050', 'mono', `font-size:38px;font-weight:600;color:${C.red}`);
  const ENG7 = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  const chips = ENG7.map((e, i) => { const c = h('div', 'abs', tcIn, e); px(c, 120 + i * 238, 846, 222, 66); css(c, { display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', fontSize: '28px', fontWeight: '700', background: i === 6 ? C.red : C.dusk90, color: i === 6 ? C.midnight : C.dusk10 }); return c; });
  wipe(tc, tT, { dir: 'b', d: 0.6 }); sfx('whoosh', tT, { g: 0.5 });
  tl.set(world, { autoAlpha: 0 }, tT + 0.65);   // 片名卡刷满之后，底下的内容收起
  slide(part, tT + 0.25, { x: -40, d: 0.5, ease: 'power3.out' }); show(fin, tT + 0.45, { x: -16, y: 0 });
  show(ask, tT + 0.4, { y: 20 });
  wipe(ti, tT + 0.6, { dir: 'l', d: 0.6 });
  slam(rd, tT + 1.0, { from: 1.25 }); sfx('thud', tT + 1.0, { g: 0.7 });
  wipe(FT.img, tT + 0.7, { dir: 't', d: 1.2, ease: 'power2.out' });
  draw(tdia, tT + 1.7, 0.35); wipe(tstem, tT + 1.8, { dir: 'b', d: 0.4 }); show(ttag, tT + 2.1, { y: 12 });
  chips.forEach((c, i) => show(c, tT + 2.4 + i * 0.16, { y: 26, d: 0.35 }));
  sfx('chime', tT + 2.4 + 6 * 0.16, { g: 0.4 });
  fromTo(tcIn, tT + 0.6, { scale: 1 }, { scale: 1.02, duration: s.end - tT - 0.6, ease: 'none' });
});
