const frame = document.querySelector('iframe');
const clock = document.getElementById('clock');
const firstFrame = 0;
frame.srcdoc = JSON.parse(document.getElementById('filmSource').textContent);
let ready = false;
let raf = 0;
function paint() {
  if (ready) frame.contentWindow.seek(Math.min(frame.contentWindow.TOTAL, clock.currentTime || firstFrame));
}
// 播放器只读取媒体时钟。场景内部始终用同一个 seek(t)，拖动、倒放定位都不积累状态。
function tick() {
  paint();
  if (!clock.paused && !clock.ended) raf = requestAnimationFrame(tick);
}
frame.addEventListener('load', async () => {
  await frame.contentWindow.READY;
  ready = true;
  paint();
});
clock.addEventListener('play', () => { cancelAnimationFrame(raf); tick(); });
for (const event of ['pause','ended','seeked','timeupdate']) clock.addEventListener(event, paint);
document.querySelectorAll('.cue').forEach(button => button.addEventListener('click', () => {
  clock.currentTime = Number(button.dataset.time);
  paint();
  document.getElementById('film').scrollIntoView({block:'start'});
}));
document.addEventListener('play', event => {
  if (event.target instanceof HTMLAudioElement) {
    for (const other of document.querySelectorAll('audio')) if (other !== event.target) other.pause();
  }
}, true);
const zoom = document.getElementById('zoom');
document.querySelectorAll('.frame').forEach(button => button.addEventListener('click', () => {
  const img = button.querySelector('img');
  zoom.querySelector('img').src = img.src;
  zoom.querySelector('img').alt = img.alt;
  zoom.querySelector('p').textContent = img.alt;
  zoom.showModal();
}));
zoom.querySelector('button').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', event => { if (event.target === zoom) zoom.close(); });
