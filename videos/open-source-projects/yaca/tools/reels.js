// 把 research/lab/10_film.lua 录下的各场导出成片子用的录像：src/media/<场次>.png，并把各场的时间标记汇进 src/js/marks.js
// 用法：node tools/reels.js <录像根目录> <场次[=名字]>…
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = process.argv[2], film = path.join(__dirname, '..'), file = path.join(film, 'src/js/marks.js'); global.window = {}; if (fs.existsSync(file)) require(file); const M = window.MARKS || {};
for (const a of process.argv.slice(3)) { const [take, name = take] = a.split('='), out = path.join(film, 'src/media', name + '.png'); process.stdout.write(name + ' ' + execFileSync('node', [path.join(film, 'research/lab/08_compose.js'), path.join(root, take), 'film', out, 'all'])); const j = out.replace(/png$/, 'json'); M[name] = JSON.parse(fs.readFileSync(j)); fs.unlinkSync(j); }
fs.writeFileSync(file, '// 各条录像里的时间标记：[毫秒, 名字, 左, 上, 右, 下]，由 tools/reels.js 写出\nwindow.MARKS = {\n' + Object.keys(M).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(M[k])},\n`).join('') + '};\n');
