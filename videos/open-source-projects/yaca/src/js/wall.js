// 市面上的 Coding Agent：各家产品自己的标志（来源见 research/MATERIALS.md），不改形、不改色
const AGENTS = [['aider', 'Aider'], ['junie', 'Junie'], ['qoder', 'Qoder'], ['amp', 'Amp'], ['gemini-cli', 'Gemini CLI'], ['cursor', 'Cursor'], ['devin', 'Devin'], ['trae', 'Trae'], ['zencoder', 'Zencoder'], ['gptme', 'gptme'],
  ['warp', 'Warp'], ['openhands', 'OpenHands'], ['kimi', 'Kimi Code'], ['opencode', 'OpenCode'], ['claude-code', 'Claude Code'], ['codex', 'Codex'], ['antigravity', 'Antigravity'], ['mimo-code', 'MiMo Code'], ['kiro', 'Kiro'], ['swe-agent', 'SWE-agent'],
  ['crush', 'Crush'], ['mistral-vibe', 'Mistral Vibe'], ['codebuddy', 'CodeBuddy'], ['grok-build', 'Grok Build'], ['qwen-code', 'Qwen Code'], ['copilot-cli', 'Copilot CLI'], ['codewhale', 'Codewhale'], ['dsh', 'DS Harness'], ['goose', 'goose'], ['droid', 'Droid'],
  ['letta', 'Letta Code'], ['roo', 'Roo Code'], ['continue', 'Continue'], ['cline', 'Cline'], ['kilo', 'Kilo Code'], ['auggie', 'Auggie'], ['command-code', 'Command Code'], ['zed', 'Zed'], ['plandex', 'Plandex'], ['freebuff', 'Freebuff']];
const FLAT = new Set(['aider', 'warp', 'crush', 'zed', 'droid', 'auggie', 'continue', 'letta', 'plandex', 'gptme', 'swe-agent', 'codewhale', 'freebuff', 'claude']); // 这些只有官方头像，自带底色，铺满方块；其余是矢量标志，放在白底上
const VENDOR = new Set(['claude-code', 'codex', 'gemini-cli', 'kimi', 'qwen-code', 'mimo-code', 'grok-build', 'mistral-vibe', 'dsh', 'antigravity']); // 做模型的厂商自己出的
// 从 Claude Code 与 Codex 两个标志拉远，露出整面四十个；pick[t0, t1] 之间只留厂商自家的
function logoWall(root, t0, t1, pull, pick) {
  const page = sheet(root, t0, t1, { d: 0.01 }), w = h('div', '', page), cx = 960, cy = 366, G = {}; css(w, { position: 'absolute', left: 0, top: 0, width: '1920px', height: '968px', transformOrigin: '0 0' });
  AGENTS.forEach(([id, name], i) => {
    const x = 62 + (i % 10) * 180, y = 28 + Math.floor(i / 10) * 234, g = h('div', '', w), flat = FLAT.has(id), pad = flat ? 0 : 24, b = h('div', '', g), im = h('img', '', b); css(g, { position: 'absolute', inset: 0 });
    css(b, { position: 'absolute', left: x + 13 + 'px', top: y + 'px', width: '150px', height: '150px', background: '#fff', borderRadius: '30px', overflow: 'hidden', border: '2px solid #bec7d8', boxSizing: 'border-box' }); im.src = `img/logos/${id}.${flat ? 'png' : 'svg'}`; wait(im.decode()); css(im, { position: 'absolute', left: pad - 2 + 'px', top: pad - 2 + 'px', width: 150 - 2 * pad + 'px', height: 150 - 2 * pad + 'px', objectFit: 'contain' });
    const n = h('div', '', g, name); css(n, { position: 'absolute', left: x + 'px', top: y + 158 + 'px', width: '176px', textAlign: 'center', fontSize: '26px', lineHeight: '36px', whiteSpace: 'nowrap', color: '#161922' }); G[id] = g;
  });
  F((t) => { const k = MARK.ease(clamp((t - pull[0]) / (pull[1] - pull[0]))), z = Math.exp(lerp(Math.log(4.1), 0, k)); w.style.transform = k >= 1 ? 'none' : `translate(${(960 - cx * z).toFixed(3)}px,${lerp(484 - cy * z, 0, 1 - (z - 1) / 3.1).toFixed(3)}px) scale(${z.toFixed(5)})`; const f = io(clamp((t - pick[0]) / 0.35)) * (1 - io(clamp((t - pick[1]) / 0.4))); for (const id in G) G[id].style.opacity = VENDOR.has(id) ? 1 : (1 - 0.86 * f).toFixed(3); });
  return page;
}
