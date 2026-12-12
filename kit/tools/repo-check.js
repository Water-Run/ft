// 仓库级检查，不启动浏览器、不合成语音、不改文件。控制熵的规则（docs/README.md 第 5 节）能查的都在这里。
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

// 仅在直接向原仓库推送的工作区检查分支。只读本地引用，不联网，不更改 Git 配置。
function branchProblems(root, repository) {
  const lines = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
  const identity = (address) => {
    try {
      const url = new URL(address.replace(/^git@([^:]+):/, 'ssh://git@$1/'));
      return (url.hostname + url.pathname).replace(/\/$/, '').replace(/\.git$/i, '').toLowerCase();
    } catch { return null; }
  };
  const original = identity(repository);
  if (!original || !lines('remote').includes('origin')) return [];
  const destinations = lines('remote', 'get-url', '--push', '--all', 'origin');
  if (!destinations.some((url) => identity(url) === original)) return [];
  const allowed = new Set(['refs/heads/main', 'refs/remotes/origin/main', 'refs/remotes/origin/HEAD']);
  return lines('for-each-ref', '--format=%(refname)', 'refs/heads', 'refs/remotes/origin')
    .filter((ref) => !allowed.has(ref))
    .map((ref) => `原仓库只用 main，发现额外分支引用 ${ref}。请先核对远端和独有提交，见 CONTRIBUTING.md。`);
}

// npm 脚本中的本地入口也要存在；避免文档重整后留下失效别名。
function commandProblems(pkg, root) {
  const problems = [];
  for (const [name, command] of Object.entries(pkg.scripts || {})) {
    if (typeof command !== 'string') { problems.push(`npm run ${name} 不是命令字符串`); continue; }
    for (const match of command.matchAll(/(?:^|\s)(kit\/[\w./-]+\.(?:js|py))(?=\s|$)/g)) {
      if (!fs.existsSync(path.join(root, match[1]))) problems.push(`npm run ${name} 指向不存在的入口 ${match[1]}`);
    }
  }
  return problems;
}

function markdownAnchors(markdown) {
  const text = markdown.replace(/```[\s\S]*?```/g, '').replace(/<!--[\s\S]*?-->/g, ''), anchors = new Set(), used = new Set();
  for (const match of text.matchAll(/^ {0,3}#{1,6}\s+(.+?)(?:\s+#+\s*)?$/gm)) {
    const title = match[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&');
    const base = title.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');
    let id = base, n = 0;
    while (used.has(id)) id = base + '-' + ++n;
    used.add(id); anchors.add(id);
  }
  for (const match of text.matchAll(/<(?:a|h[1-6])\b[^>]*\b(?:id|name)=["']([^"']+)["']/g)) anchors.add(match[1]);
  return anchors;
}

// Markdown 写法在 GitHub（cmark-gfm）上会不会露出原始符号。中文标点紧贴 ** 时，
// 按 CommonMark 的左右侧规则常常配不成加粗，星号原样显示；表格一行的格数与表头不同时，多出的格被丢掉。
const MD_PUNCT = /[!-\/:-@\[-`{-~\p{P}]/u, MD_SPACE = /[\s\p{Zs}]/u;
function markdownStyleProblems(markdown) {
  const problems = [], lines = markdown.split(/\r?\n/);
  let fence = null, table = 0;
  const cells = (row) => row.replace(/\\\|/g, 'xx').replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').length;
  lines.forEach((raw, i) => {
    const n = i + 1, f = raw.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; return; }
    if (f) { fence = f[1]; table = 0; return; }
    if (/^\s{0,3}#{1,6}[^\s#]/.test(raw)) problems.push(`第 ${n} 行：标题的 # 后面缺空格`);
    // 表格：表头下一行是分隔行；之后连续的行与表头同样多的格
    const sep = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
    if (!table && i + 1 < lines.length && raw.includes('|') && sep.test(lines[i + 1]) && lines[i + 1].includes('-')) table = cells(raw);
    else if (table && (!raw.trim() || !raw.includes('|'))) table = 0;
    else if (table && !sep.test(raw) && cells(raw) !== table) problems.push(`第 ${n} 行：表格这一行有 ${cells(raw)} 格，表头是 ${table} 格`);
    // 加粗：去掉注释、代码内容与转义后，按定界符的左右侧规则配对
    let s = raw.replace(/<!--.*?-->/g, (m) => ' '.repeat(m.length)).replace(/\\[*_`|]/g, 'xx');
    s = s.replace(/(`+)(.+?)\1(?!`)/g, (m, ticks, body) => ticks + 'x'.repeat(body.length) + ticks);
    s = s.replace(/^(\s*)[*+-](\s)/, '$1-$2');
    const segments = table ? s.split('|') : [s];
    for (const seg of segments) {
      const stack = [];
      for (const m of seg.matchAll(/\*{2,}/g)) {
        if (/^\s*\*{3,}\s*$/.test(seg)) break;
        const before = m.index ? seg[m.index - 1] : ' ', after = seg[m.index + m[0].length] ?? ' ';
        const left = !MD_SPACE.test(after) && (!MD_PUNCT.test(after) || MD_SPACE.test(before) || MD_PUNCT.test(before));
        const right = !MD_SPACE.test(before) && (!MD_PUNCT.test(before) || MD_SPACE.test(after) || MD_PUNCT.test(after));
        if (right && stack.length) stack.pop();
        else if (left) stack.push(m.index);
        else { problems.push(`第 ${n} 行：「${seg.slice(Math.max(0, m.index - 8), m.index + m[0].length + 8).trim()}」里的 ** 配不成对，会原样显示`); stack.length = 0; break; }
      }
      if (stack.length) problems.push(`第 ${n} 行：「${seg.slice(Math.max(0, stack[0] - 4), stack[0] + 12).trim()}」开头的 ** 没有配对，会原样显示`);
    }
  });
  return problems;
}

// Git 不单独登记目录。文档可以链接仓库根、文件及其父目录。
function linkTargets(files) {
  const targets = new Set(['.']);
  for (const file of files) {
    let name = file;
    while (!targets.has(name)) {
      targets.add(name);
      name = path.posix.dirname(name);
    }
  }
  return targets;
}

function checkRepository(root = path.resolve(__dirname, '../..')) {
  const errors = [];
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const tracked = git('ls-files', '-z');
  const listed = [...new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard'))].filter((file) => fs.existsSync(path.join(root, file)));
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  errors.push(...branchProblems(root, JSON.parse(read('kit/studio.json')).repository));

  // 1. 生成物、本机配置与第三方源码不入库
  for (const file of tracked) {
    if (/^(node_modules\/|\.venv\/|kit\/config\.local\.json$|kit\/local\/|assets\/(?!README\.md$))/.test(file) || /^videos\/.*\/(audio|out|shots|build|research\/_src)\//.test(file) || /(^|\/)\.ft-work\.lock$/.test(file)) errors.push('生成物或本机配置已跟踪：' + file);
  }

  // 2. 根目录只放约定的入口；仓库、系列、视频三级之外不另起目录
  const ROOT_ALLOWED = new Set(['.editorconfig', '.gitattributes', '.github', '.gitignore', 'AGENTS.md', 'CONTRIBUTING.md', 'LICENSE', 'README.md', 'SECURITY.md', 'assets', 'docs', 'kit', 'package-lock.json', 'package.json', 'videos']);
  for (const top of new Set(listed.map((file) => file.split('/')[0]))) if (!ROOT_ALLOWED.has(top)) errors.push('根目录多出了 ' + top + '：新东西放进仓库、系列或视频三级之一（docs/README.md）');
  if (read('AGENTS.md').split('\n').length > 80) errors.push('AGENTS.md 超过 80 行：入口只写角色、边界与去哪里读，细则放进 docs/');
  if (/bilibili\.com\/video|youtube\.com\/watch|youtu\.be\//.test(read('README.md'))) errors.push('根 README 里有某一部片子的发布链接：发布记录只放在该片 project.json 的 release，片单索引会生成');

  // 3. 经验规则：规则表合法，文档的规则表与它一致
  try {
    const lessons = require('./lessons'), data = lessons.registry(root);
    const doc = read('docs/lessons.md');
    if (lessons.renderDoc(doc, data) !== doc) errors.push('docs/lessons.md 与 docs/lessons.json 不一致；运行 node kit/tools/lessons.js render');
    const log = read('docs/log/feedback.md'), ids = new Set([...log.matchAll(/^\| ([PC]\d+) \|/gm)].map((m) => m[1]));
    for (const r of data.rules) for (const src of r.sources || []) if (!ids.has(src)) errors.push(`经验规则 ${r.id} 的来源 ${src} 不在 docs/log/feedback.md 里`);
  } catch (error) { errors.push(error.message); }

  // 4. 依赖锁与工具语法
  const json = (file) => JSON.parse(read(file));
  const pkg = json('package.json'), lock = json('package-lock.json').packages[''];
  errors.push(...commandProblems(pkg, root));
  if (JSON.stringify(pkg.dependencies) !== JSON.stringify(lock.dependencies) || pkg.engines.node !== lock.engines.node) errors.push('package.json 与 package-lock.json 的依赖或 Node 版本不一致');
  for (const file of listed.filter((file) => /^kit\/(tools|tests)\/.*\.js$/.test(file))) {
    const result = spawnSync(process.execPath, ['--check', file], { cwd: root, encoding: 'utf8' });
    if (result.status !== 0) errors.push(file + '：' + result.stderr.trim());
  }

  // 5. docs/ 下的每篇文档都在文档地图里登记过（只追加的 docs/log/ 除外）
  const map = read('docs/README.md'), mapped = new Set([...map.matchAll(/\]\(([^)#\s]+)/g)].map((m) => path.posix.normalize('docs/' + m[1])));
  for (const file of listed.filter((file) => /^docs\/.*\.md$/.test(file) && !file.startsWith('docs/log/') && file !== 'docs/README.md')) if (!mapped.has(file)) errors.push(file + ' 没有登记在 docs/README.md 的「全部文档」里');

  // 6. 本地文件链接：根目录、docs/、kit/ 下的说明，片单索引、系列说明与各片 README
  const targets = linkTargets(listed);
  const docs = listed.filter((file) => /^[^/]+\.md$/.test(file) || /^docs\/.*\.md$/.test(file) || /^kit\/.*\.md$/.test(file) || /^videos\/[^/]+(\/README)?\.md$/.test(file) || /^videos\/[^/]+\/[^/]+\/README\.md$/.test(file));
  for (const file of docs) {
    const content = read(file).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    for (const match of content.matchAll(/\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\)/g)) {
      const href = match[1] || match[2];
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href) || href.includes('{{')) continue;
      const target = decodeURIComponent(href.split('#')[0].split('?')[0]);
      const absolute = target ? path.resolve(root, path.dirname(file), target) : path.join(root, file);
      const relative = path.relative(root, absolute).split(path.sep).join('/') || '.';
      if (!targets.has(relative)) { errors.push(file + '：仓库中没有链接目标 ' + href); continue; }
      // 共享的现行文档同时查章节锚点；历史与单片记录保留其原有版本。
      const active = /^[^/]+\.md$/.test(file) || /^docs\/(?!log\/)/.test(file) || /^kit\//.test(file) || /^videos\/[^/]+\/README\.md$/.test(file);
      const fragment = href.includes('#') ? decodeURIComponent(href.slice(href.indexOf('#') + 1)) : '';
      if (active && fragment && absolute.endsWith('.md') && !markdownAnchors(fs.readFileSync(absolute, 'utf8')).has(fragment)) errors.push(file + '：章节链接不存在 ' + href);
    }
  }

  // 6b. 共享的现行文档在 GitHub 上不露出 Markdown 原始符号（历史记录与各片目录各自维护）
  for (const file of listed.filter((file) => /^[^/]+\.md$/.test(file) || /^docs\/(?!log\/).*\.md$/.test(file) || /^kit\/.*\.md$/.test(file) || /^\.github\/.*\.md$/.test(file) || /^videos\/[^/]+\.md$/.test(file) || /^videos\/[^/]+\/README\.md$/.test(file))) {
    for (const problem of markdownStyleProblems(read(file))) errors.push(file + '：' + problem);
  }

  // 7. 新版目录（project.json 的 layout 为 2）的视频只放约定的文件
  const VIDEO_ALLOWED = /^(README\.md|project\.json|research|review|src|tools|expect\.[a-z]+\.json|\.gitignore|\.gitattributes)$/;
  for (const group of fs.readdirSync(path.join(root, 'videos'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const dir of fs.readdirSync(path.join(root, 'videos', group.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const base = `videos/${group.name}/${dir.name}`;
      let p; try { p = json(`${base}/project.json`); } catch (error) { continue; }
      if (p.layout >= 2) for (const top of new Set(listed.filter((f) => f.startsWith(base + '/')).map((f) => f.split('/')[3]))) if (!VIDEO_ALLOWED.test(top)) errors.push(`${base}/${top}：新版目录不放这类文件（交接写进 README，任务书与交付说明已并入 README）`);
    }
  }

  // 8. 片单、索引、系列说明与各片署名
  const catalog = spawnSync(process.execPath, ['kit/tools/catalog.js', '--check'], { cwd: root, encoding: 'utf8' });
  if (catalog.status !== 0) errors.push((catalog.stdout + catalog.stderr).trim());

  return errors;
}

module.exports = { branchProblems, commandProblems, linkTargets, markdownAnchors, markdownStyleProblems, checkRepository };
if (require.main === module) {
  const errors = checkRepository();
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('仓库检查通过，已核对分支引用、入库边界、根目录、经验规则、依赖锁、命令入口、工具语法、文档登记与链接、Markdown 写法、视频目录、片单与署名。');
}
