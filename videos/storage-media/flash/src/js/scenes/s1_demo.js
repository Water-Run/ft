// 示例章节：演示标签、引线、镜头轨迹与真实照片。TODO: 整个文件换成本集的内容。
// 镜头只在站与站之间移动（两秒内走完），停留时不动；tools/camcheck.js 核对。
const PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#b9b4a8"/><text x="400" y="310" font-size="56" text-anchor="middle" fill="#3a3a3a" font-family="sans-serif">真实照片</text></svg>');
scene('demo', ({ root, s, c0 }) => {
  const w = W3.stage('demo', root);
  const disc = W3.mesh(w, W3.rbox(2.4, 0.12, 2.4, 0.05, 3), W3.mat.metal('#c9ccd2'), { pos: [-2.2, 0.06, 0] });
  W3.vis(disc, c0); W3.pop(disc, c0 + 0.1);
  W3.label(w, { at: disc, dx: 150, dy: -150, html: '<b>标签</b><small>钉在三维对象上，随镜头移动</small>', t0: T('a1') });
  W3.leader(w, { at: disc, dx: 150, dy: -150, t0: T('a1') - 0.2 });
  const ph = W3.photo(w, { src: PLACEHOLDER, w: 2.6, pos: [2.0, 1.15, -0.6], rot: [-0.1, -0.35, 0] });
  W3.vis(ph, T('a2')); sfx('pop', T('a2'), { g: 0.6 });
  W3.cam(w, s.start, { pos: [0, 3.4, 10], look: [0, 0.6, 0] }, [
    [Tend('a1') + 0.1, { pos: [2.4, 2.4, 7.6], look: [1.2, 0.9, -0.3] }, 1.4],
  ]);
});
