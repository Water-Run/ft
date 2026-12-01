// 07：同一个回溯爆炸的模式交给 Node.js（V8 的正则引擎），对照 06
const { performance } = require('perf_hooks');
console.log('node', process.version, 'v8', process.versions.v8);
for (let n = 14; n <= 26; n += 2) {
  const s = 'a'.repeat(n) + 'b';
  const t0 = performance.now(); const r = /(a+)+$/.test(s); const t1 = performance.now();
  const u0 = performance.now(); const q = /a+$/.test(s); const u1 = performance.now();
  console.log(`n=${String(n).padStart(2)} (a+)+$ ${(t1 - t0).toFixed(2).padStart(10)} ms match=${r}   a+$ ${((u1 - u0) * 1000).toFixed(1).padStart(7)} us match=${q}`);
}
