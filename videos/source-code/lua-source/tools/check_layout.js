// 本片的画面回归检查。在本片目录执行 node tools/check_layout.js。
// 与 kit 的全片检查互补，时刻取自当前文案和配音，不依赖留存的截图。
const assert = require('node:assert/strict');
const { startServer, openPage, layout, PROJECT } = require('../../../../kit/tools/lib');
const { COLLECT, signature } = require('../../../../kit/tools/inspect');
const credits = require('../../../../kit/tools/credits');

async function check(page) {
  const { L, SCRIPT } = layout('zh');
  await page.evaluate(() => {
    const check = (ok, msg) => { if (!ok) throw Error(msg); };
    const names = archRows().flatMap((r) => r.files);
    const files = Object.values(DATA.files).flat();
    check(new Set(names).size === files.length && names.length === files.length &&
      files.every((n) => names.includes(n)), '地图与 C 文件清单不一致');
    const maps = document.querySelectorAll('.map3d svg, .hud-map svg');
    check(maps.length === L.scenes.filter((s) => s.chap).length + 1, '缺少章节地图');
    for (const map of maps) {
      check(map.querySelectorAll(':scope > g').length === files.length, '地图上的文件块数有误');
    }
    // r7 的开场要展示整份源码。仍要求先看清输出和解释，不能上下追行。
    for (const [scene, start, end] of [['open', 'o4', 'o11'], ['recap', 'w1', 'w63']]) {
      const root = document.getElementById('sc-' + scene);
      const script = root.querySelector('.counter-view .code');
      const rows = [...script.querySelectorAll('.row')];
      check(rows.length === DATA.counter.src.length, scene + ' 源文件缺行');
      rows.forEach((row, i) => {
        check(row.querySelector('.tx').textContent.replace(/\u00a0/g, '') === DATA.counter.src[i], scene + ' 源码有误 ' + (i+1));
      });
      let last = 0, moves = 0, moving = false;
      const inspect = (t) => {
        window.seek(t);
        const offset = -new DOMMatrixReadOnly(script.style.transform).m42;
        check(offset >= last && offset - last < 45, scene + ' 源码反向或单帧跳行 ' + t);
        const changed = offset > last;
        if (changed && !moving) moves++;
        moving = changed;
        last = offset;
        check(rows.filter(row => +row.style.getPropertyValue('--focus') > 0.5).length <= 5,
          scene + ' 同时要求关注的源码超过五行 ' + t);
      };
      const points = scene === 'open' ? ['o4', 'o6'] : ['w11', 'w45'];
      for (const cue of points) {
        const until = T(cue) + (cue === 'o4' ? 5 : 2);
        for (let t = T(cue) - 0.7; t <= until; t += 1/15) inspect(t);
      }
      inspect(T(end) - 0.65);
      check(moves === 2 && last === script.offsetHeight - script.parentElement.offsetHeight, scene + ' 应分两次滚到末行');
      window.seek(T(start) + 1);
      check(script.offsetWidth >= script.scrollWidth && !rows.some(row => row.scrollWidth > row.offsetWidth), scene + ' 长行被截断');
    }
    const opening = document.getElementById('sc-open');
    const explanations = opening.querySelectorAll('.open-caption .ref');
    check(explanations.length === 4, '开场要解释四个结果');
    [16,19,20,26].forEach((n, i) => {
      window.seek(Tend('o' + (i+5)) - 0.1);
      const line = opening.querySelectorAll('.code .row')[n-1];
      const label = explanations[i].parentElement;
      check(explanations[i].textContent === n + ' 行' && label.innerText.length > 8 &&
        label.getBoundingClientRect().left > line.getBoundingClientRect().right &&
        +line.style.getPropertyValue('--focus') === 1 && +line.style.opacity === 1 && effOp(label) >= 0.99,
        '右侧解释没有对准正在看的源码 ' + n);
    });
    const sections = [...document.querySelectorAll('[data-read]')];
    for (const sc of L.scenes.filter((s) => s.chap)) {
      const root = document.getElementById('sc-' + sc.id);
      check(root.querySelector('[data-read]'), sc.id + ' 缺少导读');
    }
    for (const section of sections) {
      const cue = section.dataset.read;
      const guide = section.querySelector('.lesson-note');
      check(guide && guide.textContent.trim(), cue + ' 没有中文解释');
      const excerpt = JSON.parse(section.dataset.excerpt);
      check(excerpt.length <= 5, cue + ' 摘录超过五行');
      check(+section.dataset.readEnd - T(cue) >= 8, cue + ' 导读停留不足八秒');
      window.seek(T(cue) + 1.2);
      const box = guide.getBoundingClientRect();
      check(box.height > 0 && box.bottom <= 142 && box.right < 1560 && effOp(guide) >= 0.99,
        cue + ' 导读越过右上地图或进入演示区');
    }
    for (const cue of ['v21','p50','c8','r19','k26','u44','e23','a14','w55']) {
      window.seek(T(cue) + 1.2);
      const page = sections.find((s) => T(s.dataset.read) <= T(cue) && T(cue) < +s.dataset.readEnd);
      const note = page.querySelector('.lesson-note').getBoundingClientRect();
      const panels = [...page.parentElement.querySelectorAll('.code')].filter(el =>
        el.getBoundingClientRect().width && effOp(el) > 0.5 && getComputedStyle(el).visibility === 'visible');
      check(note.height && panels.length && panels.every(panel =>
        note.bottom < (panel.closest('.counter-view') || panel).getBoundingClientRect().top),
        cue + ' 解释应在代码上方');
    }
    // r7 将指令列表和解释器并排。pc 必须留在指令栏，回边必须接在 for 循环上。
    for (const cue of ['r10', 'r13']) {
      window.seek(T(cue) + 0.75);
      const [pc, loop] = ['下一条指令', '解释循环回边'].map(name =>
        document.querySelector('#sc-vm [data-name="' + name + '"]').getBoundingClientRect());
      check(pc.width && pc.right < 200 && loop.width && loop.left >= 770 && loop.right < 1040,
        cue + ' 解释循环图形错位');
    }
    // deep 的实参原地换编号。上下层指向同一个格子，不能画成第三格。
    window.seek(T('k26') + 1);
    const arg = document.querySelector('#sc-call .shared-argument');
    const index = document.querySelector('#sc-call .shared-index');
    const cellRect = arg.getBoundingClientRect(), ix = index.getBoundingClientRect();
    check(effOp(arg) > 0.95 && effOp(index) > 0.95 && ix.top > cellRect.bottom &&
      ix.left < cellRect.left + cellRect.width / 2 && ix.right > cellRect.left + cellRect.width / 2, '实参和新编号错位');
    // F34、P36。暂停和恢复都查，包含跨段求值与倒放。
    const dot = document.querySelector('#sc-coro [data-name="控制权"]');
    for (const [id, offset, x] of [['y14',1.4,1620],['y21',1.4,300],['y44',1.8,300],
      ['y51',1,1620],['y48',0.8,300],['y49',0.5,1620],['y65',1,300],['y63',1.6,1620],['y46',1.2,300],['y18',1.6,1620]]) {
      window.seek(T(id) + offset);
      check(+dot.getAttribute('cx') === x, id + ' 控制权位置错误');
    }
    // 主例的两次整数加法均从 RETURN1 返回。MMBIN 和末尾 RETURN0 不会执行。
    for (let t = T('w39'); t < T('w43'); t += 1/15) {
      window.seek(t);
      const active = document.querySelector('#sc-recap .cside .row.hlon');
      check(!active || !/MMBIN|RETURN0/.test(active.innerText), '计数函数执行了不应进入的指令 ' + t);
    }
    // r8。递归位数从一位长到六位时，标签、单位和 C 栈的读数都不能被挤走。
    const call = document.getElementById('sc-call');
    let left;
    for (const cue of ['k1', 'k2', 'k3', 'k4', 'k7', 'k10']) {
      window.seek(Tend(cue) - 0.15);
      const tag = call.querySelector('.lua-depth .meter-value').getBoundingClientRect();
      const units = call.querySelector('.lua-usage span:last-child').getBoundingClientRect();
      const cStack = call.querySelector('.c-depth').getBoundingClientRect();
      if (left == null) left = tag.left;
      check(tag.left === left && units.right + 24 <= cStack.left, cue + ' 递归读数挤到相邻文字');
    }

    // P30。逐帧核对哈希区、飞行中的键和已落位的格子。任何时刻一个键只出现一次。
    const table = document.getElementById('sc-table');
    for (let i = 0; i <= 77; i++) {
      window.seek(T('t57') + i / 15);
      // r9 起，键 5 从「要放入的键」队列里一直悬在 5 号上方，重散列时直接滑进数组第 5 格，也算飞行中的键。
      const flying = [...table.querySelectorAll('[data-moving-key]')].filter(e => e.style.visibility === 'visible')
        .concat([...table.querySelectorAll('[data-queue-key]')].filter(e => effOp(e) > 0.5));
      const keys = [...table.querySelectorAll('[data-hash-node] .tb-k, [data-array-index] .v'), ...flying]
        .map(e => e.textContent.trim()).filter(Boolean).map(Number).sort((a,b) => a - b);
      check(keys.join() === '0,1,2,3,4,5,6,7,10', '重散列时重影或缺键，第 ' + i + ' 帧 ' + keys);
      for (const el of table.querySelectorAll('[data-array-index]')) {
        const key = el.querySelector('.v').textContent.trim();
        check(!key || el.dataset.arrayIndex === key, '键落到了错误的下标 ' + key);
      }
      for (const a of flying) for (const b of flying) {
        if (a === b) continue;
        const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
        check(x.right <= y.left || x.bottom <= y.top || y.right <= x.left || y.bottom <= x.top,
          '飞行中的键相撞，第 ' + i + ' 帧');
      }
    }

    // P36。恢复过程始终在同一段源码上，指令按执行顺序、保留原行号。
    for (const cue of ['y48','y49','y50','y51']) {
      window.seek(T(cue) + 1);
      const src = document.querySelector('#sc-coro .resume-path');
      check(effOp(src) > 0.98 && src.getBoundingClientRect().height > 0, cue + ' 恢复过程源码提前切走');
    }
    window.seek(T('a23') + 2);
    for (const name of ['print','pcall','coroutine.resume']) {
      const pair = [...document.querySelectorAll('[data-callback="' + name + '"]')];
      check(pair.length === 2 && pair.every(e => effOp(e) > 0.98) &&
        pair[0].getBoundingClientRect().top === pair[1].getBoundingClientRect().top, name + ' 入口与函数名没有对齐');
    }
    window.seek(T('w44') + 1.1);
    // 两个返回值沿用原有的节点。参数顺序取决于落位后的屏幕坐标。
    const args = [...document.querySelectorAll('#sc-recap [data-argument]')]
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    check(args.map(e => e.textContent).join() === '"counter",42,45' && args.every((e, i) =>
      +e.dataset.argument === i && effOp(e) > 0.98 && (!i ||
        args[i-1].getBoundingClientRect().right < e.getBoundingClientRect().left)),
      'print 的三个参数与实验不符');
    check(effOp(document.querySelector('#sc-recap .cside')) === 0, '回显时仍有上一段指令');
    for (const [cue, file] of [['p50', 'lparser.h'], ['p58', 'lparser.c'], ['p70', 'lcode.c'], ['a27', 'loadlib.c']]) {
      window.seek(T(cue) + 0.5);
      check(document.querySelector('.hud-file').textContent === file, cue + ' 当前文件错误');
      const active = document.querySelectorAll('.hud-map svg > g')[names.indexOf(file.replace(/\.h$/, '.c'))];
      check(active.lastElementChild.getAttribute('fill') === NAVY, cue + ' 角标没有点亮当前模块');
    }

    // 检查真实文字占用的行数和宽度，避免一个回显被折成两行，或超出深色高亮底板。
    for (const [id, cue] of [['open', 'o9'], ['recap', 'w63']]) {
      window.seek(T(cue) + 0.2);
      const rows = document.querySelectorAll('#sc-' + id + ' .term .out');
      check(rows.length === DATA.counter.out.length, id + ' 终端行数错误');
      rows.forEach((row, i) => {
        const range = document.createRange();
        range.selectNodeContents(row.querySelector('.v'));
        const box = row.getBoundingClientRect(), text = range.getBoundingClientRect();
        check(row.textContent.trim().replace(/\s+/g, '\t') === DATA.counter.out[i], id + ' 回显与实验不符');
        check(text.height > 0 && text.height <= parseFloat(getComputedStyle(row).lineHeight) + 1 &&
          text.left >= box.left - 1 && text.right <= box.right + 1, id + ' 回显换行或越界 ' + (i + 1));
      });
    }

    // 临近高亮切换时，视口位置应连续。检查正放和倒放，避免把跳帧问题藏在缓存里。
    const code = document.querySelector('#sc-recap .code');
    const position = (t) => { window.seek(t); return code.getBoundingClientRect().top; };
    const times = [T('w14', '出错'), T('w53', '46'), T('w54'), T('w60', '表'), T('w62', 'lua close')];
    for (const t of times) {
      const before = position(t - 0.005), at = position(t), after = position(t + 0.005);
      check(Math.abs(after - before) < parseFloat(getComputedStyle(code).lineHeight), '源码滚动跳变 ' + t);
      check(at === position(t), '源码倒放位置不一致 ' + t);
    }
  });
  // 重新散列时，同一个键的出现和移动会同时开始，检查重叠时间内的正放与倒放。
  const capture = async (t) => {
    await page.evaluate((time) => window.seek(time), t);
    return signature(await page.evaluate(COLLECT));
  };
  const move = L.cues.t57.start;
  const samples = [];
  for (let i = 0; i <= 45; i++) {
    const t = move + i / 15;
    samples.push([t, await capture(t)]);
  }
  await capture(L.cues.t59.start);
  for (const [t, expected] of samples.reverse()) {
    if ((await capture(t)) !== expected) throw Error('重散列倒放不一致 ' + t);
  }

  const frames = [];
  for (const [id, , opts] of SCRIPT.flatMap((s) => s.cues)) {
    if (!opts?.credits) continue;
    const cue = L.cues[id];
    for (const p of [0.3, 0.55, 0.8, 0.97]) {
      await page.evaluate((t) => window.seek(t), cue.start + cue.d * p);
      frames.push(await page.evaluate(COLLECT));
    }
  }
  assert.deepEqual(credits.cueProblems(SCRIPT), []);
  assert.deepEqual(credits.screenProblems(PROJECT(), 'zh', frames), []);
}

(async () => {
  const { server, base } = await startServer();
  try {
    const { page, browser, logs } = await openPage(base, { lang: 'zh' });
    try {
      await check(page);
      assert.deepEqual(logs, []);
    } finally { await browser.close(); }
  } finally { server.close(); }
  console.log('导读位置、代码行数与停留、地图、解释循环、回显、源码定位、重散列及片尾检查通过');
})().catch((e) => { console.error(e); process.exitCode = 1; });
