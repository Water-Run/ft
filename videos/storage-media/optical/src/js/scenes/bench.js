// 道具检视台（不进成片）：把道具库里的一件或全部实物摆到标本台上，检查形体、质感与部件名。
// 网址参数：prop=<名字>（缺省 all：全部摆开；逗号分隔可摆多件）  cam=x,y,z  look=x,y,z  fov=30
//           rot=x,y,z（度，整体摆姿）  spin=圈/秒（绕竖轴转动）  explode=距离（分解图）  lab=0（不标部件名）
scene('bench', ({ root }) => {
  const q = new URLSearchParams(location.search);
  if (q.get('frame')) return sampleFrame(root, q);        // 样张模式：frame=<视觉方向>，见 js/frame.js
  if (q.get('chart')) return sampleChart(root, q);        // 比较图样张：chart=1&look=<视觉方向>，见 js/chartframe.js
  const vec = (k) => (q.get(k) ? q.get(k).split(',').map(Number) : null);
  const want = q.get('prop') || 'all', names = want === 'all' ? Object.keys(W3.props.meta) : want.split(',');
  const rot = vec('rot') || [0, 0, 0], ry = rot[1] * Math.PI / 180, spin = +(q.get('spin') || 0), ex = +(q.get('explode') || 0), lab = q.get('lab') !== '0';
  const meta = W3.props.meta, THREE = W3.THREE, w = W3.stage('bench', root);
  const items = [];
  for (const name of names) {
    if (!W3.props[name]) { console.error('道具库里没有：' + name); continue; }
    const p = W3.props[name](w, {});
    items.push({ name, p, size: p.size || [2, 1, 2] });
  }
  // 摆位：按登记顺序排成几行，每行居中
  const rows = [[]];
  let rowW = 0;
  for (const it of items) {
    if (rows[rows.length - 1].length && rowW + it.size[0] > 16) { rows.push([]); rowW = 0; }
    rows[rows.length - 1].push(it); rowW += it.size[0] + 1;
  }
  let z = 0;
  for (const r of rows) {
    const depth = Math.max(...r.map((it) => it.size[2]));
    let x = -(r.reduce((a, it) => a + it.size[0], 0) + (r.length - 1)) / 2;
    for (const it of r) { it.cx = x + it.size[0] / 2; it.cz = z + depth / 2; x += it.size[0] + 1; }
    z += depth + 1.4;
  }
  const box = new THREE.Box3(), tmp = new THREE.Box3();
  for (const it of items) {
    const pivot = W3.group(w);                       // 绕模型中心摆姿势；分解时整体抬高，向下散开的部件不会沉到台面以下
    pivot.position.set(it.cx, it.size[1] / 2 + (ex > 0 ? ex : 0), it.cz);
    it.p.group.position.set(0, -it.size[1] / 2, 0);
    pivot.add(it.p.group);
    pivot.rotation.set(rot[0] * Math.PI / 180, ry, rot[2] * Math.PI / 180);
    if (spin) F((t) => { pivot.rotation.y = ry + t * spin * Math.PI * 2; });
    if (ex > 0) W3.explode(it.p.group.children.filter((c) => !c.userData.fixed), 0, { dist: ex, center: [0, 0, 0] });
    it.pivot = pivot;
  }
  w.scene.updateMatrixWorld(true);
  for (const it of items) box.union(tmp.setFromObject(it.pivot));
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
  const sb = Math.min(24, Math.max(3, r * 2.4)), sc = w.key.shadow.camera;
  sc.left = -sb; sc.right = sb; sc.top = sb; sc.bottom = -sb; sc.updateProjectionMatrix();
  if (w.drop) { const dc = w.drop.shadow.camera; dc.left = -sb; dc.right = sb; dc.top = sb; dc.bottom = -sb; dc.updateProjectionMatrix(); }
  // 镜头：缺省按模型大小自动取景——把包围盒的八个角投到镜头平面上，取让模型不超过画面宽的一半、高的三分之二的那段距离
  const fov = +(q.get('fov') || 30), tan = Math.tan(fov * Math.PI / 360), dir = new THREE.Vector3(0.42, 0.62, 0.66).normalize();
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right);
  const hs = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  let d = 1;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Vector3(sx * hs.x, sy * hs.y, sz * hs.z), dep = p.dot(dir);
    d = Math.max(d, Math.abs(p.dot(right)) / (tan * 16 / 9 * 0.5) + dep, Math.abs(p.dot(up)) / (tan * 0.66) + dep);
  }
  const pos = vec('cam') || [c.x + dir.x * d, c.y + dir.y * d, c.z + dir.z * d], look = vec('look') || [c.x, c.y, c.z];
  W3.cam(w, 0, { pos, look, fov }, []);
  // 标注：多件时标名字，单件时标部件名
  if (items.length > 1) {
    for (const it of items) W3.label(w, { at: [it.cx, 0, it.cz + it.size[2] / 2], dy: 36, align: 'c', html: (meta[it.name].label || it.name) + '<small>' + it.name + '</small>' });
  } else if (items.length === 1 && lab) {
    const it = items[0], off = [[170, -150, 'l'], [190, 50, 'l'], [-170, -120, 'r'], [-190, 80, 'r'], [0, -210, 'c'], [0, 210, 'c']];
    Object.entries(it.p.parts || {}).forEach(([k, part], i) => {
      const o = off[i % off.length], cn = (meta[it.name].partNames || {})[k];
      // 引线落点：部件包围盒顶面上、绕中心错开的一个点（部件的原点常常在模型中心，引线会挤在一起）
      const pb = new THREE.Box3();
      for (const x of Array.isArray(part) ? part : [part]) pb.union(new THREE.Box3().setFromObject(x));      // 数组型部件（多个单元、多个电子）取整体的包围盒
      const pc = pb.getCenter(new THREE.Vector3()), ps = pb.getSize(new THREE.Vector3());
      const a = Math.PI / 4 + i * (Math.PI * 2 / 3), at = new THREE.Vector3(pc.x + Math.cos(a) * ps.x * 0.32, pb.max.y, pc.z + Math.sin(a) * ps.z * 0.32);
      const L = W3.label(w, { at, dx: o[0], dy: o[1], align: o[2], html: '<b>' + k + '</b>' + (cn ? '<small>' + cn + '</small>' : '') });
      W3.leader(w, { at, to: L, dx: o[2] === 'r' ? -10 : o[2] === 'c' ? 0 : 10, dy: o[2] === 'c' ? (o[1] < 0 ? 24 : -24) : 0 });
    });
  }
  // 比例尺：1 个单位 = 5 cm
  if (items.length === 1) {
    const it = items[0], x0 = it.cx - it.size[0] / 2 - 0.2, z0 = it.cz + it.size[2] / 2 + 0.25;
    W3.mesh(w, new THREE.BoxGeometry(1, 0.012, 0.03), W3.mat.flat(W3.opts.ink), { pos: [x0 + 0.5, 0.006, z0], cast: false, receive: false });
    W3.label(w, { at: [x0 + 0.5, 0, z0], dy: 26, align: 'c', html: '5 cm', cls: 'tick' });
  }
  const head = h('div', 'abs t-note', root, items.length === 1 ? (meta[items[0].name].label || '') + ' · ' + items[0].name + (meta[items[0].name].note ? '　' + meta[items[0].name].note : '') : '道具库里的全部实物（' + items.length + ' 件）');
  px(head, 120, 70);
});
