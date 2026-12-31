// 本片的引擎配置：预载字体、常驻的舞台与字幕条、场景的显隐。
// 全片是一段连续的画面，没有章节卡：底下一直是「桌面上的机器」，讲到代码、网页、照片时整页盖上来，讲完回到桌面。
document.documentElement.classList.add(LANG);
window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    buildStage(document.getElementById('bg')); dimmer(document.getElementById('bg')); speedMark(document.getElementById('bg'));
    // 字幕条左端是 yaca 对话页头的小标志：有旁白时按程序里「回答」的动作张嘴，停顿时按「空闲」眨眼
    const bar = h('div', 'capbar', document.getElementById('stage')), m = MARK.element(bar, 60, 18, 76, 0x181a20), list = [[-4000, 'idle']];
    for (const id of L.order) { const c = L.cues[id]; if (c.silent || !c.cap) continue; const say = c.end * 1000 - 120; list.push([c.start * 1000, 'speaking', (t) => Math.max(0, t - say)], [c.end * 1000 + 480, 'idle']); }
    document.getElementById('stage').insertBefore(bar, document.getElementById('caption'));
    const last = L.scenes[L.scenes.length - 1]; F((t) => { bar.style.visibility = t < last.start ? 'visible' : 'hidden'; if (t < last.start) m.show(MARK.chain(list, t * 1000)); });
  },
  after() { L.scenes.forEach((s, i) => { const r = document.getElementById('sc-' + s.id), nx = L.scenes[i + 1]; F((t) => { r.style.display = (i === 0 || t >= s.start) && (!nx || t < nx.start) ? '' : 'none'; }); }); },
};
