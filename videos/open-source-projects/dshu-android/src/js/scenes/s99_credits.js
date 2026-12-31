// 场景 13：片尾署名（Obsidian Studio 暗调无缝衔接，从 project.json 动态生成，无旁白）
scene('credits', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const P = window.PROJECT || {};
  const C = P.credits || {};
  const roleText = (r) => (typeof r === 'string' ? r : (r && (r[LANG] || r.zh)) || '');
  const planner = C.planner || 'WaterRun';
  const people = Array.isArray(C.people) ? C.people : [];
  const models = Array.isArray(C.models) ? C.models : [];
  const services = Array.isArray(C.services) ? C.services : [];
  const license = P.license || 'GPL-3.0-or-later';
  const repo = (C.repository || 'https://github.com/Water-Run/ft').replace(/^https?:\/\//, '');

  // 背景柔光缓移（保证 6 秒静默片尾在像素预演中也无静止告警）
  const glow = h('div', 'abs', world);
  px(glow, -200, 140, 2320, 760);
  css(glow, {
    background: 'radial-gradient(920px 540px at 34% 48%, rgba(37,99,235,0.16) 0%, rgba(11,14,22,0) 70%)',
  });
  F((t) => {
    const u = clamp((t - s.start) / Math.max(1, s.end - s.start));
    glow.style.transform = `translateX(${lerp(-140, 240, u).toFixed(1)}px)`;
  });

  // 居中暗色建筑卡片
  const card = h('div', 'abs surf-dark', world);
  px(card, 140, 100, 1640, 860);
  css(card, {
    background: 'linear-gradient(155deg, #131823 0%, #0d111a 100%)',
    border: '1.5px solid rgba(255,255,255,0.12)',
    borderRadius: '26px',
    boxShadow: '0 36px 86px rgba(0,0,0,0.68)',
  });

  // 顶部栏
  appIcon(card, 56, 46, 56, 14);
  textDiv(card, 'DeepSeek Harness Uncensored', 132, 44, 680, 38, { fs: 32, weight: 800, font: '"Inter"', color: '#f8fafc', lh: 38 });
  textDiv(card, '现已支持 Android', 132, 84, 420, 28, { fs: 23, color: '#9ba3b4', lh: 28 });
  pillTag(card, 'Android', 1420, 50, 164, 46, {
    bg: '#162542', color: '#7bb0ff', border: '#3b82f6', font: '"Inter"', fs: 24, radius: 14, shadow: false,
  });

  const topRule = h('div', 'abs', card);
  px(topRule, 56, 134, 1528, 1);
  css(topRule, { background: 'rgba(255,255,255,0.10)' });

  // 左列：策划 + 文案 + 参与模型
  let ly = 166;
  const addLeft = (label, value, subVal) => {
    textDiv(card, label, 56, ly, 720, 30, { fs: 23, weight: 600, color: '#6ea2ff', lh: 30 });
    textDiv(card, value, 56, ly + 34, 720, 38, { fs: 29, weight: 800, color: '#f8fafc', lh: 38 });
    if (subVal) {
      textDiv(card, subVal, 56, ly + 76, 740, 62, { fs: 22, color: '#cbd5e1', lh: 31, wrap: true });
      ly += 152;
    } else {
      ly += 94;
    }
  };
  addLeft('策划', planner);
  for (const pp of people) {
    const r = (pp.roles || []).map(roleText).filter(Boolean).join(' · ');
    addLeft(r || '协作者', pp.name);
  }
  for (const m of models) {
    const r = (m.roles || []).map(roleText).filter(Boolean).join(' · ');
    addLeft('模型参与', m.name, r);
  }

  // 右列：语音与核查服务 + 开源与第三方说明
  let ry = 166;
  for (const sv of services) {
    const r = (sv.roles || []).map(roleText).filter(Boolean).join(' · ');
    textDiv(card, '服务', 860, ry, 720, 30, { fs: 23, weight: 600, color: '#4ade80', lh: 30 });
    textDiv(card, sv.name, 860, ry + 34, 724, 38, { fs: 27, weight: 700, color: '#f8fafc', lh: 38 });
    textDiv(card, r, 860, ry + 76, 724, 36, { fs: 22, color: '#cbd5e1', lh: 32 });
    ry += 136;
  }

  // 底部开源条（严格包含「开源视频」、license 与完整仓库地址）
  const botRule = h('div', 'abs', card);
  px(botRule, 56, 742, 1528, 1);
  css(botRule, { background: 'rgba(255,255,255,0.10)' });

  textDiv(card, '开源视频', 56, 774, 160, 40, { fs: 27, weight: 800, color: '#4ade80', lh: 40 });
  textDiv(card, repo, 224, 774, 760, 40, { fs: 26, weight: 600, font: '"Mono"', color: '#e2e8f0', lh: 40 });
  textDiv(card, license, 1200, 774, 384, 40, { fs: 26, weight: 700, font: '"Mono"', color: '#7bb0ff', align: 'right', lh: 40 });

  fadeIn(card, c0, { y: 18, d: 0.55 });
  camDrift(cam, s, 16);
});
