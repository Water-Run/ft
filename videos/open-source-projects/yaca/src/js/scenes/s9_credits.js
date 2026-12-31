// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何制作者的名字；照片署名按各自许可写全。名单不配旁白。
scene('credits', ({ root: base, s }) => {
  const root = h('div', 'world', base); makeCamera(root, 1920, SHOW_H); // 叠在舞台上的一层（Lua 页、圈注、标签）取景不动；录像与底片的镜头在 shot() 的 cam 里
  const C = (window.PROJECT && window.PROJECT.credits) || {}, label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x), page = sheet(root, s.start - 0.05, s.end + 9, { bg: '#181a20' });
  css(page, { height: '1080px' }); root.style.height = '1080px'; document.getElementById('scenes').style.overflow = 'visible'; root.style.overflow = 'visible';
  const list = [['策划', C.planner || '']]; for (const m of [...(C.models || []), ...(C.services || [])]) list.push([(m.roles || []).map(label).join('、'), m.name]);
  list.push(['许可', (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'], ['开源视频', String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')], ['照片', '4084470 0.smil（CC BY 4.0）、Jim.henderson、Capitalistcakes（CC0）']);
  const box = css(h('div', '', page), { position: 'absolute', left: '150px', top: 0, height: '1080px', width: '1360px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '34px' });
  list.forEach(([k, v], i) => { const r = h('div', '', box), t0 = s.start + 0.3 + i * 1.2; css(r, { display: 'flex', alignItems: 'flex-start' }); r.innerHTML = `<span style="width:640px;margin-right:50px;flex:none;font-size:30px;line-height:44px;padding-top:7px;color:#c3c4ce">${k}</span><span style="font-size:40px;line-height:58px;font-weight:500;color:#f4f4f4">${v}</span>`; F((t) => { r.style.opacity = io(clamp((t - t0) / 0.4)).toFixed(3); }); });
  logo(page, 1480, 350, 380, [[s.start, 'about']], { bg: 0x181a20 });
});
