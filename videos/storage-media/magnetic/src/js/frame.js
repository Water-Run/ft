// 样张：按某个视觉方向摆一帧成片的样子（实物、真实照片、标题、标签、字幕、常驻元素），给策划者比较三个方向。
// 由道具检视台调用（node tools/lookframe.js a|b|c），不进成片。
// 参数：look=a|b|c  hero=道具名（缺省 disc）  tilt=实物后仰的角度（度；缺省 disc 为 58，其余为 0）
//       photo=照片路径（相对 index.html）  kick=  title=  sub=  cap=（*词* 强调）  photoCap=（<br> 换行）  credit=  label=
//       chapNo=  chapTitle=（右上角的章节标记；由 lookframe.js 按 --chap 场景号从正片文案稿里查出来）
function sampleFrame(root, q) {
  const meta = W3.props.meta, rad = Math.PI / 180;
  W3.applyLook(q.get('look') || q.get('frame') || 'a');
  const plain = document.getElementById('bench-plain');
  if (plain) plain.remove();
  const w = W3.stage('frame', root, { tableAt: [2.6, 0.4] });

  // 实物：斜插在底座上，朝向镜头
  const heroName = q.get('hero') || 'disc';
  if (!W3.props[heroName]) { console.error('道具库里没有：' + heroName); return; }
  const hp = W3.props[heroName](w, {}), size = hp.size || [2, 1, 2];
  const tilt = (q.get('tilt') != null ? +q.get('tilt') : (heroName === 'disc' ? 58 : 0)) * rad;
  const hx = 3.7, hz = 0.9, R = size[2] / 2, hy = R * Math.sin(tilt);
  const pivot = W3.group(w);
  pivot.position.set(hx, hy, hz);
  pivot.rotation.set(tilt, -0.28, 0);
  pivot.add(hp.group);
  if (tilt > 0.05) W3.mesh(w, W3.rbox(Math.min(1.1, size[0] * 0.5), 0.07, 0.36, 0.02, 2), W3.mat.plastic(W3.col.shellDark, { rough: 0.6 }), { pos: [hx, 0.035, hz + R * Math.cos(tilt) - 0.05] });

  // 一位数据：摆在实物前面
  const bit = W3.props.bit(w, {});
  bit.group.position.set(2.05, 0, 2.1);
  bit.group.rotation.y = 0.5;

  // 真实照片：一张带白边的相纸，立在实物后面
  const src = q.get('photo');
  if (src) {
    const lean = 0.13, border = 0.1;
    const ph = W3.photo(w, { src, w: 3.0, border, pos: [1.15, 1.1, -1.5], rot: [-lean, 0.2, 0] });
    Promise.resolve(window.PENDING && window.PENDING[window.PENDING.length - 1]).then(() => {
      const sz = ph.userData.size;
      if (sz) ph.position.y = (sz.h / 2 + border) * Math.cos(lean) + 0.02;
    });
    const top = () => [1.15, ph.position.y + ((ph.userData.size && ph.userData.size.h) || 2) / 2 + border, -1.5];
    const pc = esc(q.get('photoCap') || '').replace(/&lt;br&gt;/g, '<br>');
    W3.label(w, { at: top, dy: -60, align: 'c', cls: 'mid', html: pc + '<small>' + esc(q.get('credit') || '') + '</small>' });
  }

  // 标签与引线
  const heroAt = [hx, hy + R * 0.7 * Math.sin(tilt), hz - R * 0.7 * Math.cos(tilt)];
  const L1 = W3.label(w, { at: heroAt, dx: 0, dy: -120, align: 'c', html: '<b>' + esc(q.get('label') || ((meta[heroName].partNames || {})[Object.keys(hp.parts || {})[0]] || meta[heroName].label || heroName)) + '</b>' });
  W3.leader(w, { at: heroAt, to: L1, dx: 0, dy: 24 });
  const bitAt = [2.05, 0.1, 2.1];
  const L2 = W3.label(w, { at: bitAt, dx: -110, dy: 66, align: 'r', html: '<b>一位数据</b>' });
  W3.leader(w, { at: bitAt, to: L2, dx: -12 });

  W3.cam(w, 0, { pos: [0.3, 3.5, 12.5], look: [0.3, 1.0, 0], fov: 30 }, []);

  // 标题、字幕与常驻元素
  const kicker = h('div', 'abs t-note', root, esc(q.get('kick') || '存储介质')); px(kicker, 120, 236);
  const title = h('div', 'abs d-2', root, esc(q.get('title') || '片名')); px(title, 114, 282);
  const sub = h('div', 'abs t-body', root, esc(q.get('sub') || '')); px(sub, 120, 414, 640);
  const cap = h('div', 'abs', root, esc(q.get('cap') || '').replace(/\*([^*]+)\*/g, '<em>$1</em>'));
  css(cap, { left: 0, right: 0, bottom: '52px', textAlign: 'center', fontSize: '40px', fontWeight: 500, lineHeight: '60px', color: 'var(--ink)' });
  const hud = document.getElementById('hud');
  h('div', 'badge', hud, '<span class="series">' + SERIES + '</span><span class="ep">' + EP + '</span>');
  const cno = q.get('chapNo'), cti = q.get('chapTitle');      // 检视台不加载正片文案，章节由 lookframe.js 按场景号查好传进来
  if (cno && cti) h('div', 'chapmark', hud, '<span class="no">' + esc(cno) + '</span>' + esc(cti));
  h('div', 'fill', h('div', 'progress', hud)).style.width = '576px';
}
