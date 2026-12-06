// 道具检视台用的最小脚本：与 script.js 同样的接口，只有一个很长的 bench 场景。不依赖本集的文案稿，改文案时检视台照常可用。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const SCRIPT = [{ id: 'bench', chap: null, lead: 0, tail: 0, cues: [['bench', null, { pause: 3600 }]] }];
  const pick = (v) => v, tr = (zh) => zh, ttsNorm = (s) => s, strip = (s) => s, ttsText = (c) => c[1] || '';
  function layoutScript() {
    const cue = { id: 'bench', scene: 'bench', cap: null, start: 0, end: 3600, d: 3600, silent: true, tts: null, words: null };
    return { cues: { bench: cue }, scenes: [{ id: 'bench', chap: null, start: 0, first: 0, end: 3600, lead: 0 }], order: ['bench'], total: 3600 };
  }
  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
