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
  console.log('地图、当前文件、四行回显、源码滚动、重散列与片尾署名检查通过');
})().catch((e) => { console.error(e); process.exitCode = 1; });
