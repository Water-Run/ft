// 从已导出的稿本、静帧和试听文件生成可双击的校对页，无网络依赖。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { snapshot } = require('../../../../kit/tools/script-review');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'out', 'audition');
const project = require('../project.json');
const {content, hash, estimate} = snapshot(root, project, 'zh');
const read = file => fs.readFileSync(path.join(out, file), 'utf8');
const voices = JSON.parse(read('voices.json')), music = JSON.parse(read('music.json'));
assert.equal(estimate.total, 100);
assert.deepEqual(estimate.problems, []);
assert.ok(fs.existsSync(path.join(root, 'review', 'script.zh.' + hash + '.md')));
assert.equal(voices.entries.length, 5);
assert.equal(music.length, 3);
assert.equal(voices.tts, voices.cues.map(id=>estimate.cues[id].tts).join(''));
for (const name of [...voices.entries, ...music].map(t=>t.file).concat(['A1','A2','A3','B1','B2','B3'].map(id=>id+'.png'))) {
  assert.ok(fs.statSync(path.join(out,name)).size > 4096, name);
}
const data = {title:content.title, hash, voices, music, scenes:estimate.scenes, cues:estimate.cues};
const source = path.join(root, 'src', 'design');
const template = fs.readFileSync(path.join(source,'audition.html'),'utf8');
const html = template.replace('/* FILM */null', () => JSON.stringify(data).replaceAll('<', '\\u003c'));
fs.writeFileSync(path.join(out,'index.html'),html);
console.log('out/audition/index.html',hash);
