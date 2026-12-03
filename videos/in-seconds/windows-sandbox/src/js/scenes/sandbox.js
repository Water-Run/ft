// 窗口、文件与状态图都在这里构造。每个揭示都取脚本里的句子起点。
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const bar = name => '<div class="titlebar">' + name + '<span class="winbuttons" aria-hidden="true">−　□　×</span></div>';
const fileNames = { setup: '安装包', zip: '样片.zip', tool: '解压工具', photo: '照片.jpg' };
const fileTile = kind => '<div class="file ' + kind + '"><i class="fileicon"></i>' + fileNames[kind] + '</div>';
const filesRow = kinds => '<div class="files">' + kinds.map(fileTile).join('') + '</div>';
const desk = (heading, path, body) => '<div class="paper desktop">' + bar(heading) + '<div class="innerdesk"><div class="breadcrumb">' + path + '</div>' + body + '</div></div>';
const hero = '<div class="heroart"><i class="sheet back"></i><i class="sheet middle"></i><div class="sheet front"><div class="folds"><i></i><i></i><i></i></div></div></div>';
const place = (heading, detail, content) => '<div class="place"><div><strong>' + heading + '</strong><small>' + detail + '</small></div>' + content + '</div>';
const layer = (title, detail, accent) => '<div class="layer' + (accent ? ' accent' : '') + '"><strong>' + title + '</strong><p>' + detail + '</p></div>';
const flag = (title, selected) => '<div class="featureline' + (selected ? ' on' : '') + '"><i class="box">' + (selected ? '✓' : '') + '</i>' + title + '</div>';
const feature = (title, labels, source = 'Windows 功能 · 操作示意') => '<div class="paper feature">' + bar(source) + '<div class="dialog"><h3>' + title + '</h3>' + labels.join('') + '</div></div>';
const pair = (first, second) => '<div class="twoplaces">' + first + second + '</div>';
const state = (cue, label, title, line, art) => ({ cue, label, title, line, art });
const layouts = {
  open: [
    state('o1', '试装软件', '装在哪儿？', '手上有个压缩包。', desk('我的电脑', '下载', '<h3>准备试用</h3>' + filesRow(['setup','zip']))),
    state('o2', '100 秒了解', 'Windows<small>沙盒</small>', '系统自带的便携 VM', hero),
  ],
  enable: [
    state('e1', '打开沙盒', '先看这台电脑', 'Windows 11 专业版', feature('启用条件', [flag('支持沙盒的 Windows 版本', true),flag('虚拟化已开启',true)],'准备工作 · 示意')),
    state('e2', '打开沙盒', '找到可选功能', '在开始菜单搜索。', feature('启用或关闭 Windows 功能', [flag('Windows 沙盒', false)])),
    state('e3', '打开沙盒', '勾选沙盒', '按提示重启。', feature('启用或关闭 Windows 功能', [flag('Windows 沙盒',true)])),
    state('e4', '打开沙盒', '从开始菜单启动', '家庭版不支持 Windows 沙盒。', desk('开始 · 操作示意', '搜索结果', '<h3>Windows 沙盒</h3><div class="featureline on">打开</div>')),
  ],
  kernel: [
    state('k1', '窗口里的 Windows', '第二张桌面', '沙盒刚刚启动。', desk('Windows 沙盒 · 示意', '沙盒　›　桌面', '<h3>新会话</h3><div class="empty">尚未试装</div>')),
    state('k2', '窗口里的 Windows', '独立的内核', '应用由沙盒内核运行。', '<div class="stack">' + layer('主机内核','外面的电脑',false) + layer('沙盒内核','窗口里的 Windows',true) + '</div>'),
    state('k3', '启动映像', '系统从哪来？', '沿用已有的系统文件。', '<div class="stack">' + layer('主机上不变的系统文件','启动时复用',true) + '</div>'),
    state('k4', '启动映像', '拼出一套系统', '两部分合起来，沙盒就有了启动所需的 Windows。', '<div class="stack">' + layer('不变的系统文件','沿用主机上的文件',false) + layer('可变系统文件的干净副本','沙盒自用',true) + '</div>'),
  ],
  trial: [
    state('t1', '沙盒会话 01', '把文件放进来', '从主机复制到沙盒。', desk('Windows 沙盒 · 示意','沙盒　›　桌面','<h3>刚刚复制</h3>' + filesRow(['setup','zip']))),
    state('t2', '沙盒会话 01', '解出一张照片', '打开压缩包。', desk('Windows 沙盒 · 示意','沙盒　›　桌面','<h3>解压到桌面</h3>' + filesRow(['zip','tool','photo']))),
    state('t3', '沙盒会话 01', '只在这次会话', '解压位置是沙盒桌面。', desk('Windows 沙盒 · 示意','沙盒　›　桌面','<h3>本次试装的结果</h3>' + filesRow(['tool','photo']))),
  ],
  boundary: [
    state('b1', '照片的去向', '换个保存位置', '存入共享目录。', pair(place('沙盒桌面','本次会话',fileTile('photo')),place('主机共享目录','可写',''))),
    state('b2', '照片的去向', '写到了主机', '这个目录允许沙盒写入。', pair(place('沙盒桌面','临时文件',fileTile('photo')),place('主机共享目录','允许写入',fileTile('photo')))),
    state('b3', '共享设置', '只读取文件', '只给沙盒读取权限。', feature('共享文件夹', [flag('只读映射',true)],'.wsb 配置 · 示意')),
    state('b4', '启动配置 · .wsb', '离线试装', '用配置文件关闭网络。', '<div class="stack">' + layer('默认启动','网络开启',false) + layer('离线配置','Networking = Disable',true) + '</div>'),
  ],
  close: [
    state('c1','结束试装','关闭整个窗口','确认丢弃。',desk('Windows 沙盒 · 操作示意','沙盒会话 01','<h3>关闭沙盒</h3><div class="featureline on">确认丢弃</div>')),
    state('c2','再打开一次','照片还在哪儿？','写进主机的那份留下了。',pair(place('新沙盒桌面','工具和本地照片已清除',''),place('主机共享目录','上次写入的文件',fileTile('photo')))),
  ],
};

// 第二个方向：同一份输入的两条保存路径，从一开始就在同一平面上对照。
const traceArt = (title, upper, lower) => '<div class="traceboard"><h3>' + title + '</h3>' + upper + lower + '</div>';
const alternatives = {
  o2: state('o2','100 秒了解','Windows<small>沙盒</small>','系统自带的便携 VM',traceArt('两张桌面',place('主机','已经有了原始文件',fileTile('zip')),place('沙盒','新开的临时 Windows',''))),
  t2: state('t2','跟着文件走','同一份压缩包','主机保留原件；在沙盒的副本里解压。',traceArt('试装过程中',place('主机桌面','原始文件',fileTile('zip')),place('沙盒桌面','从副本解出的照片',fileTile('photo')))),
  c2: state('c2','跟着文件走','关窗以后','两张照片的去留，取决于写入的位置。',traceArt('同一次关闭',place('沙盒桌面','本地照片随会话丢弃','已清空'),place('主机共享目录','写入主机的照片保留',fileTile('photo')))),
};

// 让窗口中的操作按语义发生。归一位置在当前镜头内计算，文案实测后随镜头长度移动。
const beats = {
  o1: [['.setup',.12],['.zip',.32]], o2:[['.sheet.middle',.14],['.sheet.front',.32]],
  e1: [['.featureline:first-of-type',.10],['.featureline:last-child',.26]],
  e2: [['.dialog h3',.12],['.featureline',.45]], e3:[['.box',.30]],
  e4: [['.innerdesk h3',.23],['.featureline',.48]],
  k1: [['.innerdesk h3',.15],['.empty',.28]],
  k2: [['.layer:first-child',.12],['.layer:last-child',.32]],
  k3: [['.layer strong',.12],['.layer p',.33]],
  k4: [['.layer:first-child',.14],['.layer:last-child',.40],['.layer:last-child p',.50]],
  t1: [['.setup',.18],['.zip',.32]], t2:[['.tool',.10],['.zip',.32],['.photo',.4]],
  t3: [['.tool',.16],['.photo',.47]],
  b1: [['.place:last-child',.15]], b2:[['.place:last-child .photo',.42]],
  b3: [['.box',.42]], b4:[['.layer:first-child',.12],['.layer:last-child',.44]],
  c1: [['.featureline',.18]], c2:[['.place:first-child small',.19],['.place:last-child',.42],['.place:last-child .photo',.61]],
};
function revealAt(element, age, at, length = .60) {
  const u = ease.out3(clamp((age-at) / length));
  element.style.opacity = u.toFixed(3);
  element.style.translate = '0 ' + ((1-u)*24).toFixed(2) + 'px';
}
// 可选功能用指针点选，架构图用左侧括线标出正在解释的一层或两层。
const focusTargets = {
  e1: '.featureline:last-child', e3: '.featureline', e4: '.featureline',
  k2: '.layer:last-child', k3: '.layer', k4: '.stack',
  b1: '.place:last-child', b2: '.place:last-child',
};
function focusMark(art, cue) {
  const target = focusTargets[cue] && art.querySelector(focusTargets[cue]);
  if (!target) return null;
  const bracket = cue.startsWith('k');
  const mark = h('i', bracket ? 'bracket' : 'pointer', art);
  mark.dataset.name = bracket ? '结构层级括线' : '操作指针';
  return age => {
    const u = ease.io3(clamp((age-.49)/.26));
    const outer = art.getBoundingClientRect(), inner = target.getBoundingClientRect();
    const scale = outer.width / art.offsetWidth || 1;
    mark.style.opacity = String(clamp(u*4));
    if (bracket) {
      mark.style.left = ((inner.left-outer.left)/scale-18)+'px';
      mark.style.top = ((inner.top-outer.top)/scale+6)+'px';
      mark.style.height = (Math.max(0,inner.height/scale-12)*u)+'px';
    } else {
      const rightInset = cue.startsWith('b') ? 190 : 45;
      mark.style.left = ((inner.right-outer.left)/scale-rightInset+(1-u)*54)+'px';
      mark.style.top = ((inner.top-outer.top+inner.height*.55)/scale+(1-u)*45)+'px';
    }
  };
}

function illustrate(steps) {
  return ({root, s}) => {
    const group = h('div', 'layout', root);
    const copy = h('div','copy',group), label = h('div','eyebrow',copy), title = h('h1','heading',copy), line = h('p','deck',copy);
    const art = h('div','art',group);
    if (TRACE) root.classList.add('trace');
    const poses = steps.map((entry, i) => {
      const pose = TRACE && alternatives[entry.cue] || entry;
      const at = i === 0 ? s.start : T(entry.cue);
      const end = steps[i+1] ? T(steps[i+1].cue) : s.end;
      return { ...pose, at, span:end-at };
    });
    let previous = null;
    let actions = [];
    let focus = null;
    F(t => {
      if (t < s.start || t > s.end) return;
      // 直接从另一场跳入时，先恢复布局，再量本场的窗口与目标位置。
      root.style.display = '';
      const p = poses.findLast(item => t >= item.at) || poses[0];
      if (previous !== p) {
        label.textContent = p.label; title.innerHTML = p.title; line.textContent = p.line; art.innerHTML = p.art;
        title.classList.toggle('english',p.cue === 'o2'); previous = p;
        const sequence = TRACE && alternatives[p.cue] ? [['.place:first-child',.12],['.place:last-child',.38]] : beats[p.cue];
        actions = sequence.flatMap(([selector,part]) => Array.from(art.querySelectorAll(selector), element => [element,p.span*part]));
        focus = focusMark(art,p.cue);
      }
      const age = t-p.at;
      for (const [element,at] of actions) revealAt(element,age,at);
      // 左栏保留作阅读锚点；用户可以一边读，一边看右侧动作。
      revealAt(line, age, 0);
      const u = ease.out3(clamp((t - p.at) / 0.65));
      art.style.transform = 'translateY(' + ((1-u)*25).toFixed(2) + 'px)';
      art.style.opacity = (0.67 + u*0.33).toFixed(3);
      if (focus) focus(age/p.span);
      const sheets = art.querySelector('.heroart');
      if (sheets) sheets.style.transform = 'translateX(' + (Math.min(12,Math.max(0,t-p.at)*2)).toFixed(2) + 'px)';
    });
  };
}
scene('open', illustrate(layouts.open));
scene('enable', illustrate(layouts.enable));
scene('kernel', illustrate(layouts.kernel));
scene('trial', illustrate(layouts.trial));
scene('boundary', illustrate(layouts.boundary));
scene('close', illustrate(layouts.close));
scene('outro', ({root, s}) => {
  const p = window.PROJECT;
  const credits = p.credits;
  const row = (name, role) => '<div class="creditrow"><b>' + escapeHTML(name) + '</b><span>' + escapeHTML(role) + '</span></div>';
  const people = [row(credits.planner, '策划'), ...credits.models.concat(credits.services || []).map(m => row(m.name,m.roles.join('、')))];
  const layout = h('div','layout',root);
  layout.style.display = 'flex';
  layout.innerHTML = '<div class="credits"><div><div class="eyebrow">100 秒了解</div><h1 class="heading english">Windows<small>沙盒</small></h1></div><div>' +
    people.join('') + '<div class="license">开源视频　' + escapeHTML(p.license) + '　·　' + escapeHTML(credits.repository.replace(/^https?:\/\//,'')) + '</div></div></div>';
  const rows = [...layout.querySelectorAll('.creditrow,.license')];
  F(t => {
    if (t < s.start) return;
    rows.forEach((row,i) => revealAt(row,t-s.start,i*1.55,.85));
  });
});
