// 比较图样张：把本集 FACTS「比较图数据」的容量行摆上系列共用的对数柱台，检查刻度、配色与柱顶标签。
// 由道具检视台调用（node tools/chartframe.js [a|b|c] [--all 1]），不进成片。参数：look=a|b|c  all=1
function sampleChart(root, q) {
  W3.applyLook(q.get('look') || 'a');
  const plain = document.getElementById('bench-plain');
  if (plain) plain.remove();
  const w = W3.stage('chart', root, { tableAt: [0.45, 0.2] });
  W3.cam(w, 0, { pos: [0.45, 3.6, 15.5], look: [0.45, 2.4, 0], fov: 30 }, []);      // 先定镜头：柱顶标签按它的起始姿态避让
  const rows = W3.chartData.capacity.filter((r) => q.get('all') === '1' || !r.extra);
  const bars = rows.map((r, i) => ({
    year: r.year, bytes: r.bytes, fam: r.fam, t: 0.3 + i * 0.12, dz: r.dz, dx: r.dx, dy: r.dy,
    label: '<b>' + esc(r.cap) + '</b>' + (r.name ? '<small>' + esc(r.name) + '</small>' : '') + (r.sub ? '<small>' + esc(r.sub) + '</small>' : ''),
  }));
  W3.scale(w, { pos: [0.45, 0, 0], span: 12, y0: 1950, y1: 2030, unit: 0.4, top: 1e14, t0: 0.2, bars,
    keepOut: [[100, 90, 1150, 190], [300, 950, 1320, 90]] });          // 标题与口径说明、字幕

  // 标题、口径、字幕与常驻元素
  const kick = h('div', 'abs t-note', root, '系列共用比较图 · 容量'); px(kick, 120, 104);
  const title = h('div', 'abs', root, '从 1 KB 到 100 TB');
  css(title, { left: '120px', top: '142px', font: '900 64px/1.1 "Serif SC", "Sans SC"', color: 'var(--ink)' });
  const note = h('div', 'abs t-note', root, '柱高取字节数的常用对数；十进制字节（1 KB = 1000 B）；数据见本集 FACTS.md'); px(note, 120, 222, 1180);
  const cap = h('div', 'abs', root, esc(q.get('cap') || W3.chartData.caption || '').replace(/\*([^*]+)\*/g, '<em>$1</em>'));
  css(cap, { left: 0, right: 0, bottom: '52px', textAlign: 'center', fontSize: '40px', fontWeight: 500, lineHeight: '60px', color: 'var(--ink)' });
  const hud = document.getElementById('hud');
  h('div', 'badge', hud, '<span class="series">' + SERIES + '</span><span class="ep">' + EP + '</span>');
  h('div', 'fill', h('div', 'progress', hud)).style.width = '576px';
}
