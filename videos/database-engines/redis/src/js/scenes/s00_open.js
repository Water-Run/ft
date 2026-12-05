// 开场（第 9 稿重做画面）：一条命令 → 镜头拉开，内存里整张桶阵（等轴测，柱高 = 键数）→ 请求落进 Alice 那一格，回复回到终端 → 五微秒
// → 磁盘一直没碰 → 内存在上、磁盘在下两层：断电，内存那一层的柱子一排排塌平，磁盘里 Alice 那一项的字节还在
// → 两层拉成两条带：前六集的数据都在磁盘那一层，内存里只有缓存；Redis 的数据在内存那一层，磁盘里另存一份 → 进程被杀，还找得回来吗？
// → 片名卡：与封面候选 1 同一构图（大字片名 + 整张桶阵）。
// 镜头是写定的一条轨迹（不用自动取景）：开头近看命令，请求发出时拉开看到桶阵，之后停在全景。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  const us = median(D.hgetallUs);

  /* ───── 第一屏：命令、桶阵、五微秒 ───── */
  const t0 = c0 + 0.05;
  const prompt = P.txt(world, 124, 142, '127.0.0.1:6379&gt;', 'mono', `font-size:30px;color:${C.dusk50}`);
  const cmd = P.txt(world, 120, 182, '', 'mono', 'font-size:56px;font-weight:600;color:#fff');
  appear(prompt, t0); appear(cmd, t0);
  const tReply = T('o1', '拿到了') - 0.1;
  typeText(cmd, 'HGETALL user:2050', t0 + 0.1, 22, { cursorUntil: tReply - 0.1, sfxGain: 0.5 });
  const REP = ['1) "name"', '2) "<b style="color:#dcff1e;font-weight:600">Alice</b>"', '3) "age"', '4) "<b style="color:#dcff1e;font-weight:600">42</b>"'];
  const reps = REP.map((l, i) => P.txt(world, 124, 280 + i * 60, l, 'mono', `font-size:42px;color:${C.dusk10}`));
  reps.forEach((e, i) => appear(e, tReply + i * 0.07));
  sfx('blip', tReply, { g: 0.4 });

  // 整张桶阵：8192 个桶，柱高是键数；Alice 在第 3271 号桶
  const F1 = P.field(world, 820, 300, { s: 6, hz: 9, name: '桶阵：8192 个桶，柱高为键数' });
  F1.img.style.transformOrigin = '0 0';
  const tField = T('o1', '要') - 0.05;
  wipe(F1.img, tField, { dir: 't', d: 1.1, ease: 'power2.out' });
  const memLab = P.txt(world, 700, 612, '内存', '', 'font-size:48px;font-weight:800;color:#fff');
  const memNote = P.note(world, 702, 688, '8192 个桶 · 4096 个键', `color:${C.dusk30}`);
  show(memLab, tField + 0.5, { x: -20, y: 0 }); show(memNote, tField + 0.7, { x: -20, y: 0 });

  // 请求：一条天蓝的弧线从命令落进 Alice 那一格；回复：一条虚线从那一格回到回复
  const [ax, ay] = F1.at(B.alice);
  const req = P.line(ov, `M 640 214 C 980 200, ${ax - 60} ${ay - 260}, ${ax} ${ay - 6}`, 'sky', { w: 3, arrow: true });
  const tReq = T('o1', '2050 号') - 0.05;
  arrowIn(req, tReq, Math.max(0.6, tReply - tReq - 0.35));
  sfx('whoosh', tReq, { g: 0.35 });
  const dia = P.diamond(ov, ax, ay, 6, 2.8, 'red', 3);
  const stem = P.box(world, ax - 2, ay - 170, 4, 160, `background:${C.red}`);
  const atag = P.tag(world, 'red', ax - 84, ay - 222, 'user:2050');
  const tHit = tReply - 0.25;
  draw(dia, tHit, 0.35); wipe(stem, tHit + 0.05, { dir: 'b', d: 0.35 }); slam(atag, tHit + 0.3, { from: 1.25 });
  sfx('pop', tHit, { g: 0.55 });
  const back = P.line(ov, `M ${ax - 14} ${ay - 14} C ${ax - 240} ${ay - 60}, 760 420, 560 ${300 + 3 * 60 - 18}`, 'red', { w: 2.5 });
  back.setAttribute('stroke-dasharray', '7 9');
  arrowIn(back, tReply - 0.05, 0.5);
  req.dataset.name = '请求'; back.dataset.name = '回复';

  // 五微秒：从 0 数到 5（服务端执行这一条命令的时间）
  const tRun = T('o2', '执行');
  const big = P.txt(world, 1290, 92, `<span class="num n5" style="font-size:180px;line-height:1;color:${C.redSoft}">0</span><span style="font-size:64px;font-weight:800;margin-left:18px">微秒</span>`, 'nw');
  show(big, tRun - 0.2, { y: 0, d: 0.3 });
  countTo(big.querySelector('.n5'), 0, us, tRun, Math.max(0.6, T('o2', '五微秒') - tRun), (v) => String(Math.round(v)));
  sfx('thud', T('o2', '五微秒'), { g: 0.7 });
  const n1 = P.note(world, 1296, 296, '服务端执行这一条命令的时间');
  const n2 = P.note(world, 1296, 338, `5 次实测：${D.hgetallUs.join('、')} 微秒`, `color:${C.dusk50}`);
  show(n1, T('o2', '五微秒') + 0.35, { x: -16, y: 0 }); show(n2, T('o2', '五微秒') + 0.5, { x: -16, y: 0 });

  /* ───── 磁盘：这五微秒里一次也没碰 ───── */
  // 磁盘那一层：与桶阵同样大小的底座（没有柱子），先以半尺寸放在左下，第二屏移到内存那一层的正下方
  const DK = P.field(world, 180, 600, { s: 6, cells: false, slab: 22, slabColor: '#1d3b49', name: '磁盘' });
  DK.img.style.transformOrigin = '0 0';
  set(DK.img, 0, { scale: 0.5 });
  const dkCx = 180 + (DK.corner.nw[0] - 180 + DK.corner.se[0] - 180) / 4, dkCy = 600 + (DK.corner.nw[1] - 600 + DK.corner.se[1] - 600) / 4;   // 半尺寸时顶面的中心
  const dkLab = P.txt(world, 130, 532, '磁盘', '', `font-size:44px;font-weight:800;color:${C.dusk30}`);
  const rdb = P.txt(world, 0, 0, `dump.rdb`, 'mono', `font-size:28px;font-weight:600;color:${C.dusk10};background:${C.dusk90};padding:6px 14px;border-radius:6px`);
  px(rdb, dkCx - 78, dkCy - 24);
  const tDk = T('o3', '磁盘') - 0.45;
  wipe(DK.img, tDk, { dir: 'l', d: 0.6 }); show(dkLab, tDk + 0.15, { x: -16, y: 0 }); show(rdb, tDk + 0.3, { y: 10 });
  // 「一次也没有碰」：磁盘那一层退暗，请求的弧线不经过它
  [DK.img, dkLab, rdb].forEach((e) => to(e, T('o3', '磁盘') + 0.5, { opacity: 0.4, duration: 0.5 }));
  // 「一直就在内存里」：内存两个字亮起，回复的虚线再走一遍
  const memBar = P.box(world, 702, 674, 96, 5, `background:${C.red}`);
  wipe(memBar, T('o4', '内存') - 0.05, { dir: 'l', d: 0.35 });
  sfx('blip', T('o4', '内存'), { g: 0.45 });

  /* ───── 第二屏：内存在上、磁盘在下；断电 ───── */
  const t2 = Tend('o4') + 0.12;
  [prompt, cmd, ...reps, big, n1, n2, memLab, memNote, memBar, atag].forEach((e, i) => exit(e, t2 + (i % 5) * 0.04, { y: -36, d: 0.4 }));
  [req, back, dia, stem].forEach((e) => hide(e, t2, { y: 0, d: 0.25 }));
  // 桶阵缩到一半，移到上层；磁盘底座移到它正下方，恢复亮度
  const MX = 760, MY = 96, DX = 760, DY = 560;
  to(F1.img, t2 + 0.1, { x: MX - 820, y: MY - 300, scale: 0.5, duration: 1.0, ease: 'power3.inOut' });
  to(DK.img, t2 + 0.2, { x: DX - 180, y: DY - 600, opacity: 1, duration: 1.0, ease: 'power3.inOut' });
  [dkLab, rdb].forEach((e) => hide(e, t2, { y: 0, d: 0.3 }));
  // 两层的位置（世界坐标）：半尺寸桶阵与底座的四个角
  const half = (F, x0, y0) => { const q = {}; for (const k in F.corner) q[k] = [x0 + (F.corner[k][0] - F.x) / 2, y0 + (F.corner[k][1] - F.y) / 2]; return q; };
  const mq = half(F1, MX, MY), dq = half(DK, DX, DY);
  const mLab = P.txt(world, 470, mq.nw[1] + 40, '内存', '', 'font-size:72px;font-weight:800;color:#fff');
  const mFast = P.tag(world, 'red', 470 + 170, mq.nw[1] + 62, '快');
  const dLab = P.txt(world, 470, dq.nw[1] + 30, '磁盘', '', 'font-size:72px;font-weight:800;color:#fff');
  const dSlow = P.tag(world, 'dark', 470 + 170, dq.nw[1] + 52, '慢');
  show(mLab, t2 + 0.7, { x: -30, y: 0 }); slide(mFast, T('o5', '很快'), { y: -16 }); sfx('pop', T('o5', '很快'), { g: 0.4 });
  // 磁盘上的 dump.rdb：一块平放的文件（放在底座顶面的中心）
  const dCx = (dq.nw[0] + dq.se[0]) / 2, dCy = (dq.nw[1] + dq.se[1]) / 2;
  const file = P.txt(world, dCx - 120, dCy - 34, `<span class="mono" style="font-size:30px;font-weight:600">dump.rdb</span><br><span style="font-size:24px;color:${C.dusk30}">${fmt(D.rdbSize)} 字节</span>`, '', `background:${C.dusk90};padding:8px 18px;border-radius:6px;line-height:1.3;text-align:center;width:204px`);
  // 断电：内存那一层的柱子从第 0 号桶那一角起一排排塌平；只剩空的底座
  const tOff = T('o5', '断电');
  const E1 = P.field(world, 0, 0, { s: 3, hz: 4.5, empty: true, name: '断电后的内存' });
  px(E1.img, mq.nw[0] - (E1.corner.nw[0] - 0), mq.nw[1] - (E1.corner.nw[1] - 0));
  vanish(E1.img, 0);
  // 空底座从左上角斜着铺开，满的桶阵在同一条斜线上被裁掉（两张图的裁剪互补）
  tl.fromTo(E1.img, { autoAlpha: 1, clipPath: 'polygon(0% 0%, 0% 0%, 0% 0%)' }, { autoAlpha: 1, clipPath: 'polygon(0% 0%, 260% 0%, 0% 260%)', duration: 0.9, ease: 'power2.in', immediateRender: false }, tOff);
  tl.fromTo(F1.img, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)' }, { clipPath: 'polygon(260% 0%, 260% 0%, 100% 100%, 0% 260%, 0% 260%)', duration: 0.9, ease: 'power2.in', immediateRender: false }, tOff);
  set(F1.img, tOff + 0.92, { autoAlpha: 0 });
  const off = P.tag(world, 'red', 470, mq.nw[1] + 160, '断电');
  slam(off, tOff - 0.05, { from: 1.3 }); sfx('error', tOff, { g: 0.4 });
  const gone = P.txt(world, mq.ne[0] + 40, mq.ne[1] - 40, '0 个键', 'num', `font-size:72px;color:${C.redSoft}`);
  slam(gone, T('o5', '没了'), { from: 1.3 }); sfx('thud', T('o5', '没了'), { g: 0.5 });
  // 磁盘：慢，断电不丢；dump.rdb 里 Alice 那一项的真实字节
  const tD = T('o6', '磁盘');
  show(dLab, tD - 0.25, { x: -30, y: 0 }); slide(dSlow, tD + 0.25, { y: -16 });
  show(file, tD, { y: 14 });
  const hex = D.rdbEntry.hex.match(/../g), per = 10, HX = dq.ne[0] + 36, HY = dq.ne[1] - 165;
  const rowsH = []; for (let i = 0; i < hex.length; i += per) rowsH.push(hex.slice(i, i + per));
  const ageAt = hex.length - 3;   // …04 2a 01 ff：倒数第三个字节是 42（0x2a）
  const hexEls = rowsH.map((r, ri) => P.txt(world, HX, HY + ri * 42, r.map((b, k) => (ri * per + k === ageAt ? `<b style="background:${C.red};color:${C.midnight};padding:0 4px;border-radius:3px">${b}</b>` : b)).join(' '), 'mono', `font-size:28px;color:${C.dusk10}`));
  const hexNote = P.note(world, HX, HY + rowsH.length * 42 + 6, 'dump.rdb 里 Alice 那一项', `color:${C.dusk50}`);
  hexEls.forEach((e, i) => wipe(e, tD + 0.3 + i * 0.1, { dir: 'l', d: 0.45 })); show(hexNote, tD + 0.8, { x: -12, y: 0 });
  const tD2 = T('o6', '断电不丢');
  const kept = P.txt(world, HX, HY + rowsH.length * 42 + 56, '42 还在', 'num', 'font-size:64px;color:#fff');
  slam(kept, tD2 + 0.3, { from: 1.3 }); sfx('pop', tD2 + 0.3, { g: 0.5 });

  /* ───── 第三屏：两层拉成两条带；前六集与 Redis ───── */
  const t3 = Tend('o6') + 0.15;
  [mLab, mFast, dLab, dSlow, off, gone, kept, hexNote, file, ...hexEls].forEach((e, i) => exit(e, t3 + (i % 6) * 0.03, { y: -30, d: 0.35 }));
  // 两层朝各自的带收拢：内存那一层上移变扁，磁盘那一层下移变扁，带子在同一位置刷出
  [E1.img, DK.img].forEach((e) => to(e, t3, { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }));
  const BY1 = 214, BY2 = 548, BH = 250;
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
  const sixEls = [];
  ENG.forEach((e, i) => {
    const x = X0 + i * (W + G), last = i === 6;
    const hd = P.txt(world, x, 150, e, 'nw', `width:${W}px;text-align:center;font-size:${e.length > 8 ? 30 : 34}px;font-weight:800;color:${last ? C.redSoft : C.white}`);
    if (!last) {
      show(hd, tE + i * 0.1, { y: 14 }); sixEls.push(hd);
      const db = P.blk(world, 'dark', x + 14, BY2 + 50, W - 28, 150, '数据', 32);
      db.style.background = C.dusk70; db.style.border = 'none'; sixEls.push(db);
      wipe(db, Math.min(tDisk, tE + 0.5) + i * 0.08, { dir: 'b', d: 0.45 });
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
      const col = P.box(world, x, 140, W, BY2 + BH - 140 + 10, `border:3px solid ${C.red};border-radius:10px`); col.dataset.overlapOk = ''; col.dataset.name = 'Redis 这一列';
      wipe(col, tR + 0.05, { dir: 't', d: 0.5 });
      const red = P.blk(world, 'red', x + 14, BY1 + 35, W - 28, 180, '数据', 36);
      slide(red, T('o9', '内存'), { y: -160, d: 0.7, ease: 'power3.out' }); sfx('pop', T('o9', '内存') + 0.4, { g: 0.6 });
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

  world.appendChild(ov);   // 弧线与箭头压在桶阵、方块之上

  /* ───── 镜头 ───── */
  // 开头近看命令；请求发出时拉开，桶阵整张入画；之后停在全景，每屏极慢地朝一个方向横移
  const tPull = T('o1', '要') - 0.1;
  cam.track(s.start, { x: 700, y: 340, z: 1.24 }, [
    [tPull, { x: 960, y: 540, z: 1 }, 1.5, { ease: 'power2.inOut', sfx: false }],
    [tPull + 1.6, { x: 976 }, Math.max(1, t2 - tPull - 1.7), { ease: 'none', sfx: false }],
    [t2, { x: 960 }, 0.9, { ease: 'power2.inOut', sfx: false }],
    [t2 + 1.0, { x: 944 }, Math.max(1, t3 - t2 - 1.1), { ease: 'none', sfx: false }],
    [t3, { x: 960 }, 0.6, { ease: 'power2.inOut', sfx: false }],
    [t3 + 0.7, { x: 976 }, Math.max(1, L.cues.oT.start - t3 - 0.8), { ease: 'none', sfx: false }],
  ]);

  /* ───── 片名卡：与封面候选 1 同一构图 ───── */
  const tT = L.cues.oT.start;
  const tc = h('div', 'titlecard', root);
  const tcIn = h('div', 'abs', tc); px(tcIn, 0, 0, 1920, 1080); tcIn.style.transformOrigin = '30% 50%';
  const part = P.txt(tcIn, 120, 150, 'PART 7', 'mono', `font-size:52px;font-weight:600;letter-spacing:.1em;background:${C.red};color:${C.midnight};padding:6px 22px;border-radius:8px`);
  const fin = P.txt(tcIn, 390, 160, '最终集', '', `font-size:44px;font-weight:700;color:${C.dusk10}`);
  const ask = P.txt(tcIn, 120, 270, '一个数据库引擎是如何实现的？', '', 'font-size:62px;font-weight:800;color:#fff');
  const ti = P.txt(tcIn, 112, 370, '内存里的键值对', '', 'font-size:140px;font-weight:800;line-height:1.15;color:#fff');
  const rd = P.txt(tcIn, 104, 530, 'Redis', '', `font-family:Inter;font-size:230px;font-weight:800;line-height:1;letter-spacing:-.02em;color:${C.red}`);
  const FT = P.field(tcIn, 1060, 340, { s: 4.4, hz: 8, name: '片名卡的桶阵' });
  const [tx, ty] = FT.at(B.alice);
  const tov = overlay(tcIn);
  const tdia = P.diamond(tov, tx, ty, 4.4, 3, 'red', 3);
  const tstem = P.box(tcIn, tx - 2, ty - 200, 4, 190, `background:${C.red}`);
  const ttag = P.txt(tcIn, tx - 88, ty - 256, 'user:2050', 'mono', `font-size:38px;font-weight:600;color:${C.red}`);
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
