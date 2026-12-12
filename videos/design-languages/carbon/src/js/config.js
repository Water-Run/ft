document.documentElement.classList.add(LANG);
window.ENGINE = {
  fonts: [
    ...[300,400,600].flatMap(w => [[`${w} 38px "IBM Plex Sans"`, 'Aa0'], [`${w} 38px "IBM Plex Sans SC"`, '用电周报']]),
    ['400 38px "IBM Plex Mono"', 'H0']
  ],
  sceneFade: false, sceneCut: 0.48,
  chrome() {
    const gate = h('div', 'gate', document.getElementById('hud'));
    const chapters = L.scenes.filter(s => s.chap);
    for (const s of chapters) sfx('thud', s.start + 0.33, {g:0.55});
    F(t => {
      const s = chapters.find(s => s.start <= t && t < s.first);
      gate.style.display = s ? '' : 'none';
      if (s) gate.innerHTML = CD.chapter(t, s);
      document.getElementById('caption').style.visibility = t < L.scenes.at(-1).start + 0.48 ? '' : 'hidden';
    });
  }
};
