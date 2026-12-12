// 在本片目录运行 node research/lab/04_report.js。输入为 S24 留存和 S30/S31 的本地副本。
// 度数是本片设置的测试输入。以下代码检验示例、主题实际取值及提交内容。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, '../_src', name), 'utf8');
const json = name => JSON.parse(read(name).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
const first = json('web/gh-first.json');
assert.equal(first.parents.length, 0);
assert.deepEqual(first.files.map(f => f.filename), ['README.md']);
assert.equal(first.stats.additions, 2);
assert.equal(first.stats.deletions, 0);
const palette = json('tokens/colors.tokens.json');
function hex(theme, file, name) {
  const ref = json('tokens/' + theme + '/' + file + '.tokens.json')[name].$value;
  return ref.slice(1,-1).split('.').reduce((p,k) => p[k], palette).$value.hex;
}
const samples = ['white','g10','g90','g100'].map(theme => ({
  theme, paper: hex(theme, 'theme', 'background'), ink: hex(theme, 'theme', 'text-primary'),
  outline: hex(theme, 'button', 'button-tertiary')
}));
assert.equal(samples[0].ink, samples[3].paper);
assert.notEqual(samples[0].ink, samples[0].paper);
assert.equal(samples[0].paper, '#ffffff');
assert.ok(samples.every(s => s.ink !== s.paper && s.outline !== s.paper));
const usage = [18, 24, 21, 36, 30, 15, 12];
const peak = usage.indexOf(Math.max(...usage));
const delta = usage[peak] - usage[peak-1];
assert.equal(peak, 3);
assert.equal(delta, 15);
const cells = { wide: [10, 6], narrow: [4, 4] };
assert.equal(cells.wide[0] + cells.wide[1], 16);
const result = { initial: { date: first.commit.author.date.slice(0,10), ref: first.sha.slice(0,7),
  file: first.files[0].filename, lines: first.stats.additions, title: first.files[0].patch.split('\n')[1].slice(1) },
  samples, usage, peak, delta, cells };
fs.writeFileSync(path.join(__dirname,'out_04_report.json'), JSON.stringify(result,null,2)+'\n');
console.log(result);
