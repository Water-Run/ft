// 磁吸键盘：挂在平板机身下沿的三维部件，和机身同一套几何、棚灯与材质。画面只由 t 决定。
// 用法：const kb = ST.keyboard(平板设备, { open: 112 });   // open 为屏幕与键盘面的夹角
//       kb.press(T('k5'), ['ctrl', 'shift', 'i'], 0.5);    // 从该时刻起按下 0.5 秒
//       kb.type(T('k2'), 'gengziyou', 0.09);               // 逐键敲，间隔 0.09 秒
(function () {
  // 一行一组：[键名, 上档字, 宽度]。总宽每行 15 个单位
  const k = (id, lab = id.toUpperCase(), w = 1, sub = '') => ({ id, lab, w, sub });
  const ROWS = [
    [k('esc', 'esc', 1.25), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f.toLowerCase(), f, 1.04)), k('del', 'del', 1.27)],
    [k('`', '`', 1, '~'), k('1', '1', 1, '!'), k('2', '2', 1, '@'), k('3', '3', 1, '#'), k('4', '4', 1, '$'), k('5', '5', 1, '%'), k('6', '6', 1, '^'), k('7', '7', 1, '&'), k('8', '8', 1, '*'), k('9', '9', 1, '('), k('0', '0', 1, ')'), k('-', '-', 1, '_'), k('=', '=', 1, '+'), k('back', 'backspace', 2)],
    [k('tab', 'tab', 1.5), ...'qwertyuiop'.split('').map((c) => k(c)), k('[', '[', 1, '{'), k(']', ']', 1, '}'), k('\\', '\\', 1.5, '|')],
    [k('caps', 'caps', 1.8), ...'asdfghjkl'.split('').map((c) => k(c)), k(';', ';', 1, ':'), k("'", "'", 1, '"'), k('enter', 'enter', 2.2)],
    [k('shift', 'shift', 2.3), ...'zxcvbnm'.split('').map((c) => k(c)), k(',', ',', 1, '<'), k('.', '.', 1, '>'), k('/', '/', 1, '?'), k('rshift', 'shift', 2.7)],
    [k('ctrl', 'ctrl', 1.3), k('fn', 'fn', 1), k('meta', '◆', 1), k('alt', 'alt', 1.3), k(' ', '', 5.8), k('ralt', 'alt', 1.1), k('rctrl', 'ctrl', 1), k('left', '←', 0.83), k('up', '↑', 0.83), k('right', '→', 0.84)],
  ];
  const UNIT = 84, PITCH = 82, TOP = 50, GAP = 9, MX = 32, MY = 30, HINGE = 34;   // 单位与机身一致，都是 dp

  ST.keyboard = function (D, o = {}) {
    const THREE = ST.THREE, { outline, plate, loft } = ST.geo, M = D.M, P = M.P, open = o.open ?? 112;
    const W = M.W, iw = UNIT * 15, H = HINGE + MY + TOP + GAP + PITCH * 5 + MY - GAP, dk = 13;
    const col = o.finish === 'light' ? { deck: '#cfd4dc', cap: '#f4f6f9', ink: '#30353f' } : { deck: '#23272f', cap: '#15181e', ink: '#dfe5ef' };
    const g = new THREE.Group(); M.g.add(g);
    // 键盘面的坐标：x 向右，y 向上（朝转轴），z 朝键帽法线。原点在转轴上，键盘整块在 y < 0 一侧
    g.position.set(0, -M.H / 2 - 5, -P.d / 2 + 5); g.rotation.x = -(180 - open) * Math.PI / 180;
    const deck = new THREE.Group(); deck.position.set(0, -H / 2, 0); g.add(deck);
    const body = outline(W, H, 34, 2.5, 20), r = 5, hd = dk / 2, prof = [];
    for (let i = 0; i <= 7; i++) { const a = i / 7 * Math.PI / 2; prof.push([r - r * Math.sin(a), hd - r + r * Math.cos(a), Math.sin(a), Math.cos(a)]); }
    for (let i = 0; i <= 7; i++) { const a = i / 7 * Math.PI / 2; prof.push([r - r * Math.cos(a), -hd + r - r * Math.sin(a), Math.cos(a), -Math.sin(a)]); }
    const deckMat = new THREE.MeshPhysicalMaterial({ color: col.deck, roughness: 0.62, metalness: 0.25, clearcoat: 0.12, clearcoatRoughness: 0.6, envMapIntensity: 0.42 });
    deck.add(new THREE.Mesh(loft(body, prof, []), deckMat), new THREE.Mesh(plate(body, r, hd, W, H), deckMat), new THREE.Mesh(plate(body, r, -hd, W, H, true), deckMat));
    // 转轴：一条贴着机身下沿的圆杆，两端收圆
    const hinge = new THREE.Mesh(new THREE.CapsuleGeometry(8.5, W * 0.72, 8, 24), new THREE.MeshStandardMaterial({ color: '#6d7480', metalness: 1, roughness: 0.34 })); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, -2, 3); g.add(hinge);
    // 字符：整块键盘一张画布，键帽按自己的位置取
    const TW = 4096, TK = TW / W, cv = document.createElement('canvas'); cv.width = TW; cv.height = Math.ceil(H * TK); const c = cv.getContext('2d');
    c.fillStyle = col.cap; c.fillRect(0, 0, cv.width, cv.height);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = Math.min(16, ST.aniso);
    const capMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.56, metalness: 0.02, clearcoat: 0.1, clearcoatRoughness: 0.55, envMapIntensity: 0.3 });
    const sideMat = new THREE.MeshPhysicalMaterial({ color: col.cap, roughness: 0.55, metalness: 0.02, envMapIntensity: 0.45 });
    const well = new THREE.Mesh(plate(outline(iw + 8, TOP + PITCH * 5 + 8, 14, 2.3, 10), 0, hd + 0.05, W, H), new THREE.MeshStandardMaterial({ color: o.finish === 'light' ? '#b4bac5' : '#0b0d11', roughness: 0.9, metalness: 0 }));
    well.position.y = H / 2 - HINGE - MY - (TOP + PITCH * 5) / 2 + GAP / 2; deck.add(well);
    const keys = {}, list = []; let y = H / 2 - HINGE - MY;
    ROWS.forEach((row, ri) => {
      const h = (ri === 0 ? TOP : PITCH) - GAP, sum = row.reduce((a, q) => a + q.w, 0); let x = -iw / 2;
      for (const q of row) {
        const w = q.w / sum * iw, kw = w - GAP, cx = x + w / 2, cy = y - h / 2, o2 = outline(kw, h, ri === 0 ? 8 : 11, 2.4, 6), G = new THREE.Group();
        G.position.set(cx, cy, hd); const kh = 6.5, side = new THREE.Mesh(loft(o2, [[2.6, kh, 0.35, 0.93], [1.1, kh - 0.9, 0.8, 0.6], [0.4, kh - 2.6, 0.98, 0.2], [0, 0, 1, 0]], []), sideMat), pl = plate(o2, 2.6, kh, 1, 1);
        const pos = pl.attributes.position, uv = pl.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + cx) / W + 0.5, (pos.getY(i) + cy) / H + 0.5);
        const glow = new THREE.Mesh(plate(o2, 2.6, kh + 0.12, 1, 1), new THREE.MeshBasicMaterial({ color: '#2a63f5', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
        G.add(side, new THREE.Mesh(pl, capMat), glow); glow.visible = false; deck.add(G);
        const K = { G, glow, hits: [] }; list.push(K); keys[q.id] = K;
        // 画字
        const px = (cx + W / 2) * TK, py = (H / 2 - cy) * TK; c.fillStyle = col.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
        const one = q.lab.length === 1, sz = (ri === 0 ? 17 : one ? (q.sub ? 25 : 29) : 19) * TK; c.font = `500 ${sz}px Inter, "Sans SC", sans-serif`;
        if (q.sub) { c.fillText(q.lab, px, py + 15 * TK); c.globalAlpha = 0.72; c.font = `500 ${21 * TK}px Inter, sans-serif`; c.fillText(q.sub, px, py - 15 * TK); c.globalAlpha = 1; }
        else if (q.w > 1.2 && !one && ri > 0) { const right = ['back', 'enter', 'rshift'].includes(q.id); c.textAlign = right ? 'right' : 'left'; c.fillText(q.lab, px + (right ? 1 : -1) * (kw / 2 - 14) * TK, py + 16 * TK); }
        else c.fillText(q.lab, px, py);
        x += w;
      }
      y -= h + GAP;
    });
    tex.needsUpdate = true;
    // 桌面上的影子：键盘底下一片实的，机身背后一片散的
    const base = 10 + D.order * 10; g.traverse((q) => { if (q.isMesh) q.renderOrder = base; }); list.forEach((q) => { q.glow.renderOrder = base + 1; });
    const cs = document.createElement('canvas'); cs.width = 512; cs.height = 256; const sc = cs.getContext('2d'); sc.filter = 'blur(26px)'; sc.fillStyle = '#000'; sc.fillRect(70, 70, 372, 116);
    const st = new THREE.CanvasTexture(cs), floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.42, (H + 380) * 1.9), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: o.shade ?? 0.5, depthWrite: false, color: '#1c2740' }));
    floor.position.set(0, -H / 2 + 150, -hd - 8); floor.renderOrder = 1; g.add(floor);
    const KB = {
      g, keys, H, W,
      press(t, ids, d = 0.35) { for (const id of [].concat(ids)) if (keys[id]) keys[id].hits.push([t, d]); return KB; },
      type(t, s, dt = 0.09) { for (const ch of s) { if (keys[ch]) keys[ch].hits.push([t, Math.min(0.12, dt * 1.2)]); t += dt; } return KB; },
      // 键盘面坐标（dp，左上角起）→ 机身组内的世界坐标，给镜头对位用
      at(id) { const v = new THREE.Vector3(); keys[id].G.getWorldPosition(v); return v; },
    };
    // 机身的透明度循环会遍历整个组；影子和高亮的透明度在它之后写回
    ST.hooks.push((t) => {
      if (!M.g.visible) return; const p = D.tr.at(t); floor.material.transparent = true; floor.material.opacity = (o.shade ?? 0.5) * p.o;
      for (const K of list) { let v = 0; for (const [a, d] of K.hits) { const u = t - a; if (u > 0 && u < d + 0.14) v = Math.max(v, Math.min(1, u / 0.045) * (u < d ? 1 : 1 - (u - d) / 0.14)); } K.G.position.z = hd - 3.6 * v; K.glow.visible = v > 0.002; K.glow.material.transparent = true; K.glow.material.opacity = v * 0.92 * p.o; }
    });
    return KB;
  };
})();
