// 随身携带：U 盘 → 盘符变了照样定位 → 更新只检查不安装 → 插上、双击
scene('usb', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const a = s.start - 0.05, b = T('c193') - 0.1, c = T('c197') - 0.15, d = T('c201') - 0.15, end = s.end;
  shot(a, { plate: 'stick', from: { k: 1.25, x: 880, y: 520 }, cam: [[a, { k: 1.6, x: 930, y: 600 }, 1.8]] });
  const at = (id, w) => T(id, w) - 0.1, e1 = at('c195', '家里'), f1 = at('c195', '成了');
  const pg = luaPage(root, b, c + 0.3, { tab: 'U 盘', size: 68, top: 250, lines: [[b + 0.1, '<drive>', { hot: [[e1, f1 - 0.1], [f1, at('c196', '对话')]] }], [T('c193', 'exe') - 0.1, '  yaca.exe', { hot: [[T('c193', 'exe'), at('c193', '数据')], [T('c194', '呀') - 0.1, T('c194', '目录') - 0.1]] }], [at('c193', '数据'), '  __yaca__\\   -- 配置和对话', { hot: [[at('c193', '数据') + 0.3, T('c194') + 0.1], [T('c194', '目录') - 0.1, at('c195')]] }], [at('c196', '对话'), '-- 工作目录、对话：照样找到', { hot: [at('c196', '对话'), c + 1] }]] });
  const k = keyed(pg.body.children[0].querySelector('.tx')); k.at(0, { html: 'E:\\' }).at(f1, { html: '<i class="n">F:\\</i>' }); sfx('pop', f1, { g: 0.6 });
  // 更新检查
  const U = msOf('settings', 'updates'); shot(b, { blank: true });
  shot(c, { reel: 'settings', from: { z: 1.6, x: 683, y: 370 }, cut: 0.01, pointer: false, play: [[c, U + 200], [c + 1, U + 3600], [T('c199') + 0.3, U + 4600]], cam: [[T('c198') - 0.4, { z: 2, x: 683, y: 520 }, 1.2]] });
  const cs = T('c199') - 0.15; shot(cs, { plate: 'desk', reel: 'task', from: 'one', cut: 0.4, pointer: false, play: [[cs, 12600], [d, 12600 + (d - cs) * 1000]] });
  ring(root, T('c197', '只') - 0.1, T('c198', 'Git') - 0.1, [226, 551, 852, 571]); ring(root, T('c198', 'Git') - 0.05, cs, [776, 616, 988, 652]);
  // 插上，双击，连上
  const dc = T('c201', '双击'), m = T('c202') - 0.1; shot(d, { plate: 'stick', from: { k: 1.35, x: 930, y: 560 }, cut: 0.3, cam: [[d, { k: 1.6, x: 930, y: 600 }, 1.2]] }); sfx('thud', T('c201') + 0.2, { g: 0.6 });
  shot(dc - 0.15, { reel: 'desk-open', from: { z: 1.26, x: 683, y: 384 }, cut: 0.2, play: [[dc - 0.15, msOf('desk-open', 'open') - 350], [dc + 0.2, msOf('desk-open', 'open')], [m, msOf('desk-open', 'open') + 900]] }); sfx('tick', dc + 0.06, { g: 0.8 }); sfx('tick', dc + 0.2, { g: 0.8 });
  shot(m, { reel: 'connect', from: { z: 2, x: 700, y: 330 }, pointer: false, play: [[m, msOf('connect', 'form')], [end + 0.3, msOf('connect', 'form') + 300]] }); const od = T('c203') - 0.1; shot(od, { reel: 'desk-open', from: 'one', pointer: false, play: [[od, msOf('desk-open', 'open') + 1500], [end + 0.3, msOf('desk-open', 'open') + 4000]], cam: [[od + 0.2, 'wide', 1.8]] }); ring(root, T('c202', 'V') - 0.1, od, markOf('connect', 'model').box, { text: 'deepseek-flash：V4.1 Flash 1214 的调用名', at: 'b' });
});
