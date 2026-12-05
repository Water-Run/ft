// 字号阶梯公式核对：Xn = Xn-1 + {INT[(n-2)/4] + 1} * 2，起点 12px。
// 出处：IBM Design Language「Type scale」（https://www.ibm.com/design/language/typography/type-scale/），公式与 17 个字号同页列出。
// 用法：node research/lab/02_type_scale.js
const PUBLISHED = [12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 54, 60, 68, 76, 84, 92];
const calc = [12];
for (let n = 2; n <= 17; n++) calc.push(calc[calc.length - 1] + (Math.floor((n - 2) / 4) + 1) * 2);
for (let i = 0; i < calc.length; i++) console.log('step', String(i + 1).padStart(2), 'size', String(calc[i]).padStart(2), 'increment', i ? calc[i] - calc[i - 1] : '-');
const same = calc.length === PUBLISHED.length && calc.every((v, i) => v === PUBLISHED[i]);
console.log('steps=' + calc.length);
console.log('min=' + calc[0]);
console.log('max=' + calc[calc.length - 1]);
console.log('matches_published=' + same);
if (!same) { console.error('与页面列出的字号不一致', calc, PUBLISHED); process.exit(1); }
