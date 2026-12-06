// 关键帧页面：?k=A1 之类的编号选一张。建好场景与镜头后渲染一次，置 body.dataset.ready。
import { createStage } from './stage.js';
import { FRAMES } from './directions.js';
import { pickInk } from './wall.js';

const q = new URLSearchParams(location.search);
const id = q.get('k') || 'A1';
const FONTS = [
  ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['800 20px "Sans SC"', '字A'],
  ['500 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'],
  ['italic 150px "Serif SC"', 'hello'],
];
const NS = 'http://www.w3.org/2000/svg';
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
// 压在壁纸上的字：plain[0] 用在深蓝处（白），plain[1] 用在浅处（深蓝黑）；hot 是橘色的「3 GHz」
const INK = { plain: [css('--on'), css('--ink')], hot: [css('--hot-hi'), css('--hot-wall')] };

// 按壁纸在该处的实际颜色逐行选字色。带 .on 的标签压在白色台面上，字色由 keys.css 定，不参与。
function paint(el, inks) {
  if (!el || el.classList.contains('on')) return;
  const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && pickInk(r, inks || INK.plain).index === 1) el.classList.add('dk');
}

function placeLabels(stage, specs) {
  const box = document.getElementById('labels'), lines = document.getElementById('lines');
  for (const s of specs) {
    const p = stage.project(s.at);
    const x = p.x + (s.dx || 0), y = p.y + (s.dy || 0);
    const el = document.createElement('div');
    el.className = 'lb ' + (s.cls || '');
    const tx = s.align === 'c' ? '-50%' : s.align === 'r' ? '-100%' : '0';
    const ty = s.v === 'b' ? '-100%' : s.v === 'm' ? '-50%' : '0';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.transform = 'translate(' + tx + ',' + ty + ')';
    el.dataset.stack = s.at.join(',') + '|' + (s.dx || 0);   // 同一个锚点上的几行是一段注解（tools/contrast.js 按它分组）
    let h = '<div class="t">' + s.text + '</div>';
    if (s.sub) h += '<div class="s">' + s.sub + '</div>';
    el.innerHTML = h;
    box.appendChild(el);
    paint(el.querySelector('.t'), s.cls && s.cls.indexOf('accent big') >= 0 ? INK.hot : INK.plain);
    paint(el.querySelector('.s'));
    if (s.line) {
      for (const cls of ['u', 'w']) {            // 先画深蓝描边，再画白线
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('class', cls);
        l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', x); l.setAttribute('y2', y);
        lines.appendChild(l);
      }
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 5);
      lines.appendChild(c);
    }
  }
}
function block(cls, html) {
  const el = document.createElement('div');
  el.className = cls;
  el.innerHTML = html;
  document.getElementById('labels').appendChild(el);
  return el;
}

Promise.all(FONTS.map((f) => document.fonts.load(f[0], f[1]))).then(() => document.fonts.ready).then(() => {
  const stage = createStage(document.getElementById('gl'), { pixelRatio: 2 });
  stage.key.shadow.mapSize.set(4096, 4096);
  const frame = FRAMES[id](stage);
  stage.look(frame.cam.pos, frame.cam.target, frame.cam.fov);
  stage.aimShadow(frame.shadow.center, frame.shadow.half);
  placeLabels(stage, frame.labels || []);
  if (frame.title) {
    const t = frame.title;
    const el = block('title', (t.sub ? '<small>' + t.sub + '</small>' : '') + '<div class="ln a">' + t.a + '</div><div class="ln b">' + t.b + '</div>');
    for (const n of el.children) { n.dataset.stack = 'title'; paint(n); }   // 标题的三行是一段注解（tools/contrast.js 按 data-stack 分组），行距不按「注解之间留 24px」量
  }
  if (frame.heading) {
    paint(block('heading' + (frame.heading.cls ? ' ' + frame.heading.cls : ''), frame.heading.html));
    if (frame.heading.sub) paint(block('deck', frame.heading.sub));
  }
  const stamps = block('stamps', '<span>3D 示意模型，非实物照片</span><span>' + (frame.mark || '') + '</span>');
  stamps.dataset.reviewOnly = '1';              // 示意模型声明与方向戳只给审片看，成片里没有
  for (const n of stamps.children) paint(n);
  stage.render();
  document.body.dataset.ready = '1';
}).catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  document.body.dataset.ready = '1';
});
