// 保留旧命令入口。三期及后续预览统一使用仓库审片工具。
const path=require('node:path');
const m=(process.argv[2]||'preview-r3.mp4').match(/^preview-([a-zA-Z0-9._-]+)\.mp4$/);
if(!m)throw Error('指定 preview-rN.mp4');
require('node:child_process').execFileSync(process.execPath,[
  path.resolve(__dirname,'../../../../kit/tests/screening.js'),path.resolve(__dirname,'..'),'--lang','zh','--round',m[1]
],{stdio:'inherit'});
