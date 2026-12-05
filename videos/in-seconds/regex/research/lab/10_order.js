// 10（Node.js）：同一个顺序问题交给 V8 的正则引擎，对照 10_order.py
// 第 j 层的 (a+) 是外层 + 的第 j 轮；每层后面的零宽前瞻只放行「这一轮之后剩下的 a 不少于目标分法」的分支。
// 嵌套写法只写到目标分法的轮数，轮数更多的分法走不通，期望值按这一点从参照实现里取。
const S = 'aaaab', A_END = S.indexOf('b');
const ways = (n, acc = []) => {
  if (n === 0) return [acc];
  const out = [];
  for (let k = n; k >= 1; k--) out.push(...ways(n - k, acc.concat(k)));
  return out;
};
const WAYS = ways(4);
const fmt = (w) => (w ? '(' + w.map((k) => 'a'.repeat(k)).join(')(') + ')' : '无匹配');
const sum = (a) => a.reduce((x, y) => x + y, 0);
const same = (x, y) => x !== null && y !== null && x.length === y.length && x.every((v, i) => v === y[i]);
const has = (list, w) => list.some((x) => same(x, w));

function explore(lazy) {
  const log = [];
  const loop = (pos, runs) => {
    let n = 0;
    while (pos + n < S.length && S[pos + n] === 'a') n++;
    for (let i = 0; i < n; i++) {
      const k = lazy ? i + 1 : n - i;
      if (loop(pos + k, runs.concat(k))) return true;
    }
    if (pos === A_END) log.push(runs);
    return pos === S.length;
  };
  const counts = [];
  for (let start = 0; start < S.length; start++) {
    const before = log.length;
    const hit = loop(start, []);
    counts.push(log.length - before);
    if (hit) break;
  }
  return { counts, order: log.slice(0, counts[0]) };
}

function patternFor(target, lazy) {
  const rec = (j) => {
    if (j === target.length) return '';
    const r = A_END - sum(target.slice(0, j + 1));
    const la = r ? '(?=a{' + r + '})' : '';
    const inner = rec(j + 1);
    return '(a+' + (lazy ? '?' : '') + ')' + la + (inner ? '(?:' + inner + ')?' : '');
  };
  return rec(0) + 'b';
}

const allowed = (way, target) => {
  for (let j = 1; j <= way.length; j++) {
    if (A_END - sum(way.slice(0, j)) < A_END - sum(target.slice(0, j))) return false;
  }
  return true;
};

function ask(engineOrder, lazy) {
  return WAYS.map((target) => {
    const keep = WAYS.filter((w) => allowed(w, target));
    const expected = engineOrder.find((w) => has(keep, w) && w.length <= target.length);   // 嵌套写法只写到目标分法的轮数
    const p = patternFor(target, lazy);
    const m = new RegExp(p).exec(S);
    const got = m ? m.slice(1).map((g) => (g === undefined ? 0 : g.length)) : null;
    return { target, keep, expected, p, got };
  });
}

function report(rows) {
  let sameTarget = 0, sameRef = 0;
  rows.forEach((r, i) => {
    const eqT = same(r.got, r.target), eqR = same(r.got, r.expected);
    if (eqT) sameTarget++;
    if (eqR) sameRef++;
    console.log((i + 1) + '  目标 ' + fmt(r.target).padEnd(20) + ' 放行 ' + r.keep.length + ' 种  引擎停在 ' + fmt(r.got).padEnd(20) +
      ' 等于目标 ' + (eqT ? '是' : '否') + '  等于参照实现 ' + (eqR ? '是' : '否') + '  ' + r.p);
  });
  console.log('引擎停在目标分法上 ' + sameTarget + '/8；与参照实现一致 ' + sameRef + '/8');
  console.log('');
}

console.log('node', process.version, 'v8', process.versions.v8, process.platform, process.arch);
console.log('输入:', S, ' 起点 0 上 a 的个数:', A_END);
console.log('');
console.log('== 1. 参照实现：按回溯语义展开 (a+)+$ ==');
const g = explore(false), l = explore(true);
console.log('贪婪 (a+)  各起点分完去对 $ 的次数', g.counts.join(' '), ' 起点 0 的顺序:', g.order.map(fmt).join(' '));
console.log('懒惰 (a+?) 各起点分完去对 $ 的次数', l.counts.join(' '), ' 起点 0 的顺序:', l.order.map(fmt).join(' '));
const eq = (a, b) => a.length === b.length && a.every((w, i) => same(w, b[i]));
console.log('贪婪顺序与 09 的枚举顺序相同:', eq(g.order, WAYS), ' 懒惰顺序是贪婪顺序的倒序:', eq(l.order, WAYS.slice().reverse()));
console.log('');
console.log('== 2. V8：贪婪的嵌套写法 ==');
const gRows = ask(g.order, false);
gRows.forEach((r, i) => {
  if (!same(r.expected, r.target) || g.order.slice(0, i).some((w) => has(r.keep, w))) throw new Error('放行集合应恰好排除排在目标之前的分法');
});
report(gRows);
console.log('== 3. 反证：内层换成懒惰量词 a+? ==');
report(ask(l.order, true));
const m = /(a+)+b/.exec(S);
console.log('原式写法 (a+)+b（外层 +，不嵌套）最先停在:', fmt(m.slice(1).map((x) => x.length)), '（只留最后一轮）');
