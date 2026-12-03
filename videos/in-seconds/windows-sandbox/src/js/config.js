// 同一把秒尺与会话指示贯穿七场。所有读数由 seek(t) 决定。
const TRACE = window.REVIEW_TRACE || new URLSearchParams(location.search).get('view') === 'trace';
window.ENGINE = {
  sceneFade: false,
  sceneCut: 0,
  chrome() {
    for (const event of soundCues(L)) sfx(event.name,event.time,{g:event.gain,p:event.pan});
    const hud = document.getElementById('hud');
    hud.innerHTML = '<div class="rail"><span class="counter"></span><span>秒剩余</span></div><div class="session"></div><div class="ruler"><i></i></div>';
    const counter = hud.querySelector('.counter');
    const session = hud.querySelector('.session');
    const progress = hud.querySelector('.ruler i');
    F(t => {
      counter.textContent = String(Math.max(0, Math.ceil(TOTAL - t))).padStart(3, '0');
      session.textContent = t < T('k1') ? '主机桌面' : t < T('c1') ? '沙盒会话 01' : t < T('c2') ? '会话已关闭' : '沙盒会话 02';
      progress.style.width = (100 * t / TOTAL) + '%';
    });
  },
};
