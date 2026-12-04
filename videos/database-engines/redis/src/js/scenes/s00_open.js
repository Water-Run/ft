// 开场：一条命令拿回 Alice，五微秒，没碰磁盘 → 内存快而会丢、磁盘慢而不丢 → 前六集与 Redis：数据住在哪一层 → 进程被杀，还找得回来吗？ → 片名卡 PART 7
// 三屏在原地接续：内存那块桶阵从第一屏带到第二屏；第二屏的两栏收成第三屏的两层。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const us = median(D.hgetallUs);

  /* ───── 第一屏：终端、五微秒、内存与磁盘 ───── */
  const term = P.term(world, 120, 150, 1000, 312);
  const cmd = term.line('HGETALL user:2050', c0 + 0.15, { type: true, cps: 22, cursorUntil: T('o1', '拿到了') - 0.15 });
  const tOut = T('o1', '拿到了') - 0.1;   // 「拿到了」时回复出来，「Alice」「42」时再依次衬底
  ['1) "name"', '2) "<span class="v">Alice</span>"', '3) "age"', '4) "<span class="v">42</span>"'].forEach((l, i) => term.line(l, tOut + i * 0.08));
  wipe(term.el, c0 + 0.05, { dir: 't', d: 0.5 });
  sfx('tick', tOut, { g: 0.5 });

  const big = P.txt(world, 1220, 140, `<span class="num n5" style="font-size:156px;color:${C.redSoft}">0</span><span style="font-size:58px;font-weight:700;margin-left:16px">微秒</span>`, 'nw');
  // 计时从 0 走到 5：这条命令在服务端执行的时间
  const tRun = T('o2', '执行');
  show(big, tRun - 0.2, { y: 0, d: 0.3 }); countTo(big.querySelector('.n5'), 0, us, tRun, Math.max(0.6, T('o2', '五微秒') - tRun), (v) => String(Math.round(v)));
  sfx('thud', T('o2', '五微秒'), { g: 0.7 });
  // 回复里的 Alice 与 42：依次衬一下底色
  const hlA = h('div', 'mk', term.el); hlA.dataset.overlapOk = ''; px(hlA, 28, 24 + 2 * 48, 936, 46);
  const hl42 = h('div', 'mk', term.el); hl42.dataset.overlapOk = ''; px(hl42, 28, 24 + 4 * 48, 936, 46);
  show(hlA, T('o1', 'Alice'), { y: 0, d: 0.3 }); show(hl42, T('o1', '42'), { y: 0, d: 0.3 });
  const n1 = P.note(world, 1224, 330, '服务端执行这一条命令的时间');
  const n2 = P.note(world, 1224, 378, `5 次实测：${D.hgetallUs.join('、')} 微秒`, `color:${C.dusk30}`);
  show(n1, T('o2', '五微秒') + 0.35); show(n2, T('o2', '五微秒') + 0.5);

  const mem = P.panel(world, 120, 520, 1000, 400, '内存');
  const disk = P.panel(world, 1220, 520, 580, 400, '磁盘', true);
  const g = P.grid(world, 150, 580, 4, 1, { name: '8192 个桶' });
  const [ax, ay] = g.at(B.alice);
  const ring = P.ring(world, ax, ay, 8);
  const lead = P.line(ov, `M${ax + 8} ${ay} L 840 ${ay}`, 'red', { w: 2 });
  const atag = P.tag(world, 'red', 850, ay - 22, 'user:2050');
  const rdb = P.blk(world, 'ghost', 1260, 640, 500, 120, `<span class="mono" style="font-size:30px">dump.rdb</span><span style="font-size:28px;margin-left:16px;color:${C.dusk30}">${fmt(D.rdbSize)} 字节</span>`, 30);
  const tMem = T('o3', '磁盘') - 0.6;
  const tAsk = T('o1', '要') - 0.1;
  wipe(mem, tAsk, { dir: 'l', d: 0.5 }); wipe(g.img, tAsk + 0.15, { dir: 'l', d: 0.6 });
  // 请求：一块写着命令的天蓝小块从终端落进 Alice 那一格
  const ask = P.txt(world, 0, 0, 'HGETALL user:2050', 'mono', `font-size:28px;font-weight:700;background:${C.sky};color:${C.midnight};padding:8px 16px;border-radius:6px`);
  const a0 = T('o1', '2050 号') + 0.1, a1 = Math.max(a0 + 0.8, T('o1', '拿到了') - 0.25);
  F((t) => { const k = clamp((t - a0) / (a1 - a0)); const on = t > a0 && t < a1 + 0.15; ask.style.opacity = on ? 1 : 0; if (!on) return; const e = ease.io3(k); ask.style.left = (lerp(420, ax, e) - 130) + 'px'; ask.style.top = (lerp(440, ay, e) - 24) + 'px'; });
  wipe(disk, tMem, { dir: 'l', d: 0.5 }); show(rdb, tMem + 0.25, { y: 12 });
  to(disk, T('o3', '磁盘') + 0.45, { opacity: 0.45, duration: 0.5 }); to(rdb, T('o3', '磁盘') + 0.45, { opacity: 0.45, duration: 0.5 });
  const tA = T('o4', 'Alice');
  show(ring, tA, { s: 2, y: 0, d: 0.45 }); draw(lead, tA + 0.15, 0.45); slide(atag, tA + 0.45, { x: -30 }); sfx('blip', tA, { g: 0.5 });
  // 引线从 Alice 那一格连到终端里的回复：数据从内存出来
  const back = P.line(ov, `M${ax} ${ay - 8} C ${ax} 480, 700 470, 640 ${375}`, 'red', { w: 2, dashed: true });
  back.setAttribute('stroke-dasharray', '6 8');
  arrowIn(back, T('o4', '内存'), 0.6);

  /* ───── 第二屏：内存快、会丢；磁盘慢、不丢 ───── */
  const t2 = Tend('o4') + 0.15;
  [term.el, big, n1, n2, rdb, atag, hlA, hl42].forEach((e, i) => exit(e, t2 + i * 0.04, { y: -40, d: 0.4 }));
  [ring, lead, back].forEach((e) => hide(e, t2, { y: 0, d: 0.3 }));
  hide(mem, t2, { y: 0, d: 0.35 }); hide(disk, t2, { y: 0, d: 0.35 });
  // 桶阵挪到左栏（带过去的那一样东西）
  const LX = 120, LY = 300;
  to(g.img, t2 + 0.1, { x: LX - g.x, y: LY - g.y, duration: 0.9, ease: 'power3.inOut' });
  const memT = P.label(world, LX, 170, '内存', 'font-size:40px');
  const fast = P.tag(world, 'red', LX + 110, 172, '快');
  const memState = P.tag(world, 'dark', LX, 236, '通电');
  const dskT = P.label(world, 1020, 170, '磁盘', 'font-size:40px');
  const slow = P.tag(world, 'dark', 1020 + 110, 172, '慢');
  const dskState = P.tag(world, 'dark', 1020, 236, '通电');
  const sep = P.box(world, 958, 160, 3, 520, `background:${C.dusk90}`);
  show(memT, t2 + 0.3, { x: -20, y: 0 }); slide(fast, T('o5', '很快'), { y: -16 }); show(memState, t2 + 0.5, { y: 10 });
  wipe(sep, t2 + 0.4, { dir: 't', d: 0.6 });
  // 断电：整张桶阵换成空的
  const empty = P.grid(world, LX, LY, 4, 1, { empty: true, name: '断电后的内存' });
  const tOff = T('o5', '断电');
  appear(empty.img, tOff - 0.01); fromTo(empty.img, tOff, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.in' });
  keyed(memState).at(tOff, { html: '断电', cls: 'tag red' }); sfx('error', tOff, { g: 0.35 });
  const gone = P.txt(world, LX, LY + 340, '0 个键', 'num', `font-size:64px;color:${C.redSoft}`);
  slam(gone, T('o5', '没了'), { from: 1.3 });
  // 磁盘：dump.rdb 里 Alice 那一项的真实字节，断电前后一样
  const hex = D.rdbEntry.hex.match(/../g);
  const rows = [hex.slice(0, 13), hex.slice(13, 26), hex.slice(26)];
  const hexEls = rows.map((r, i) => P.txt(world, 1020, LY + i * 60, r.join(' '), 'mono', `font-size:36px;color:${C.dusk10}`));
  const hexNote = P.note(world, 1020, LY + 196, 'dump.rdb 里 Alice 那一项', `color:${C.dusk30}`);
  const tD = T('o6', '磁盘');
  show(dskT, tD - 0.2, { x: -20, y: 0 }); slide(slow, tD + 0.2, { y: -16 }); show(dskState, tD, { y: 10 });
  hexEls.forEach((e, i) => wipe(e, tD + 0.15 + i * 0.12, { dir: 'l', d: 0.5 })); show(hexNote, tD + 0.6);
  const tD2 = T('o6', '断电不丢');
  keyed(dskState).at(tD2, { html: '断电', cls: 'tag red' });
  const kept = P.txt(world, 1020, LY + 280, '42 还在', 'num', `font-size:64px;color:${C.white}`);
  slam(kept, tD2 + 0.35, { from: 1.3 }); sfx('pop', tD2 + 0.35, { g: 0.5 });
  const hl = P.box(world, 1020 + 10 * 64.8 - 8, LY + 120 - 4, 124, 54, `border:3px solid ${C.red};border-radius:4px`);   // 2a 01：年龄 42 那两个字节（第 3 行第 11、12 个）
  show(hl, tD2 + 0.35, { y: 0, s: 1.3, d: 0.4 });

  /* ───── 第三屏：前六集与 Redis，数据住在哪一层 ───── */
  const t3 = Tend('o6') + 0.15;
  [memT, fast, memState, dskT, slow, dskState, gone, kept, hexNote, hl, ...hexEls].forEach((e, i) => exit(e, t3 + (i % 6) * 0.03, { y: -30, d: 0.35 }));
  hide(sep, t3, { y: 0, d: 0.3 }); hide(empty.img, t3, { y: 0, d: 0.3 }); hide(g.img, t3, { y: 0, d: 0.3 });
  const memBand = P.box(world, 120, 220, 1680, 230, `background:${C.dusk9}`);
  const dskBand = P.box(world, 120, 520, 1680, 230, `background:${C.dusk}`);
  const memL = P.label(world, 150, 312, '内存'), dskL = P.label(world, 150, 612, '磁盘');
  wipe(memBand, t3 + 0.25, { dir: 'l', d: 0.6 }); wipe(dskBand, t3 + 0.35, { dir: 'l', d: 0.6 });
  show(memL, t3 + 0.5, { x: -16, y: 0 }); show(dskL, t3 + 0.6, { x: -16, y: 0 });
  const ENG = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  // 缓存的叫法取自各集（FACTS S08）；ClickHouse 一集没有讲它的缓存，不画
  const CACHE = ['键缓存', '缓冲池', '页缓存', '页缓存', '', '缓存'];
  const X0 = 300, W = 200, G = 10;
  const tE = T('o7', '前六集'), tDisk = T('o7', '磁盘'), tCache = T('o8', '缓存');
  tl.fromTo(dskBand, { backgroundColor: C.dusk70 }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, tDisk - 0.1);   // 「都把数据放在磁盘上」：磁盘那一层亮一下
  ENG.forEach((e, i) => {
    const x = X0 + i * (W + G), last = i === 6;
    const hd = P.txt(world, x, 158, e, 'nw', `width:${W}px;text-align:center;font-size:${e.length > 8 ? 28 : 31}px;font-weight:700;color:${last ? C.redSoft : C.white}`);
    if (!last) {
      show(hd, tE + i * 0.1, { y: 14 });
      const db = P.blk(world, 'dark', x + 10, 560, W - 20, 150, '数据', 30);
      db.style.background = C.dusk70; db.style.border = 'none';
      wipe(db, Math.min(tDisk, tE + 0.5) + i * 0.08, { dir: 'b', d: 0.45 });   // 列名一出来，各列的数据块就落在磁盘那一层（不留两条空带）
      if (CACHE[i]) {
        const cb = P.blk(world, 'ghost', x + 30, 290, W - 60, 90, CACHE[i], 28); cb.style.borderStyle = 'solid'; cb.style.borderColor = C.dusk50; show(cb, tCache + i * 0.08, { y: -12 });
        // 读过的数据：从磁盘那一块复制一份上来，暂存在缓存里（原件还在磁盘上）
        const cp = P.box(world, x + 40, 480, W - 80, 70, `background:${C.dusk50};border-radius:6px`); cp.dataset.overlapOk = '';
        const tCp = T('o8', '读过的数据') - 0.2 + i * 0.12;
        fromTo(cp, tCp, { autoAlpha: 0, y: 0 }, { autoAlpha: 0.9, duration: 0.15 });
        to(cp, tCp + 0.15, { y: -170, duration: 0.6, ease: 'power2.inOut' });
        to(cp, tCp + 0.75, { autoAlpha: 0, duration: 0.3 });
        tl.fromTo(cb, { backgroundColor: 'rgba(138,153,160,0)' }, { backgroundColor: 'rgba(138,153,160,0.35)', duration: 0.3, immediateRender: false }, tCp + 0.7);
      }
    } else {
      const tR = T('o9', 'Redis');
      show(hd, tR, { y: 14 });
      // 「则不然」：前六集那六列退到背景里，只看 Redis 这一列
      [...world.querySelectorAll('.blk')].filter((e) => !e.classList.contains('red') && parseFloat(e.style.top) >= 280 && parseFloat(e.style.left) < x).forEach((e) => to(e, tR + 0.1, { opacity: 0.4, duration: 0.5 }));
      const red = P.blk(world, 'red', x + 10, 250, W - 20, 170, '数据', 32);
      slide(red, T('o9', '内存'), { y: 250, d: 0.7, ease: 'power3.out' }); sfx('pop', T('o9', '内存') + 0.4, { g: 0.6 });
      const copy = P.blk(world, 'ghost', x + 10, 560, W - 20, 150, '另存的<br>一份', 28);
      copy.style.borderColor = C.red; copy.style.lineHeight = '1.35'; copy.style.whiteSpace = 'normal';
      wipe(copy, T('o9b', '另存'), { dir: 'b', d: 0.5 });
      // 进程被杀：内存里那一块没了；能不能从下面那一份找回来
      const tK = T('o10', '被杀');
      const hole = P.blk(world, 'ghost', x + 10, 250, W - 20, 170, '', 30); hole.style.borderColor = C.red; hole.dataset.overlapOk = '';
      appear(hole, tK); to(red, tK, { opacity: 0, duration: 0.35, ease: 'power2.in' }); sfx('error', tK, { g: 0.4 });
      const up = P.line(ov, `M${x + W / 2} 556 L ${x + W / 2} 430`, 'red', { w: 3, arrow: true });
      up.setAttribute('stroke-dasharray', '8 8');
      arrowIn(up, T('o10', '找得回来'), 0.5);
      const qm = P.txt(world, x + W / 2 + 18, 462, '?', 'num', `font-size:56px;color:${C.redSoft}`);
      slam(qm, T('o10', '找得回来') + 0.3, { from: 1.5 });
    }
  });

  /* ───── 片名卡 ───── */
  const tc = h('div', 'titlecard', root, `<div class="part">PART 7</div><div class="series">一个数据库引擎是如何实现的？</div><div class="sub">内存里的键值对：Redis</div>`);
  const tT = L.cues.oT.start;
  wipe(tc, tT, { dir: 'b', d: 0.6 }); sfx('whoosh', tT, { g: 0.5 });
  tl.set(world, { autoAlpha: 0 }, tT + 0.65);   // 片名卡刷满之后，底下的内容收起（不再压在片名卡下面）
  const [pt, se, sb] = tc.children;
  slide(pt, tT + 0.25, { x: -40, d: 0.5, ease: 'power3.out' }); show(se, tT + 0.4, { y: 20 }); show(sb, tT + 0.7, { y: 20 }); sfx('thud', tT + 0.5, { g: 0.6 });
  fromTo(se, tT + 1.1, { scale: 1 }, { scale: 1.015, duration: s.end - tT - 1.1, ease: 'none' }); se.style.transformOrigin = '0 50%';
  const ENG7 = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  ENG7.forEach((e, i) => { const c = h('div', 'abs', tc, e); px(c, 120 + i * 236, 680, 220, 70); css(c, { display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', fontSize: '28px', fontWeight: '700', background: i === 6 ? C.red : C.dusk90, color: i === 6 ? C.midnight : C.dusk10 }); show(c, tT + 2.2 + i * 0.22, { y: 30, d: 0.35 }); });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    [c0 + 0.1, [100, 130, 1040, 352]],   // 开场第一眼：终端
    S('o9', '内存', [100, 200, 1720, 270]),
    S('o10', '找得回来', [1460, 130, 460, 640]),
    [T('o2', '五微秒') + 0.2, [1190, 300, 640, 150]],
    S('o3', null, [100, 120, 1730, 380]),
    S('o1', 'Alice', [100, 130, 1040, 352]),
    S('o2', '执行', [1190, 120, 640, 320]),
    S('o3', '磁盘', [100, 500, 1720, 440]),
    S('o4', '内存', [100, 500, 1040, 440]),
    S('o5', '内存', [100, 150, 840, 330]),
    S('o5', '断电', [100, 280, 840, 420]),
    S('o6', '磁盘', [1000, 150, 840, 330]),
    S('o6', '断电不丢', [1000, 280, 840, 420]),
    S('o7', null, [100, 130, 1720, 650]),
    S('o7', '磁盘', [100, 500, 1720, 270]),
    S('o8', '缓存', [100, 200, 1720, 270]),
    S('o9', 'Redis', [1560, 130, 260, 640]),
    S('o9b', '另存', [100, 500, 1720, 270]),
    S('o10', '被杀', [1560, 200, 260, 300]),
    [L.cues.oT.start - 0.2, null],
  ]);
});
