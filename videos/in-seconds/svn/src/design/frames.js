// 审稿期的六张静帧。文件名、版本号、回显、按钮文字及字幕分别来自实验与唯一文案。
'use strict';
const [baseRev, firstRev, finalRev] = SVN.revs;
if (SVN.revs.map(r => r.n).join() !== '1,2,3' || SVN.count !== 1 ||
    firstRev.label + SVN.mine.slice(baseRev.label.length) !== finalRev.label) {
  throw Error('演示与取证不符');
}
const { cues } = layoutScript({});
const styles = {
  A: { paper: '#FAF7EE', ink: '#142E57', mid: '#315891', tint: '#CCDBED', bright: '#2353AC',
    mark: '#BD3D1D', pale: '#FFD6B6', white: '#FFFFFF' },
  B: { paper: '#0C202B', ink: '#F4F4E8', mid: '#AEC2C8', tint: '#1E414D', bright: '#65E3C3',
    mark: '#FFB16B', pale: '#513830', white: '#0D303B' },
};
const frame = new URLSearchParams(location.search).get('frame') || 'A1';
const C = styles[frame[0]];
const group = (x, y, body, zoom = 1) => `<g transform="translate(${x} ${y}) scale(${zoom})">${body}</g>`;
const path = (d, fill = 'none', stroke = 'none', width = 0, extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const line = (d, stroke = C.ink, width = 4, extra = '') => path(d, 'none', stroke, width, extra);
const rect = (x, y, w, h, fill = C.ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = (x, y, s, size, color = C.ink, weight = 600, font = 'Sans SC', anchor = 'start', tracking = 0) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" font-family="${font}, Sans SC"
      text-anchor="${anchor}" letter-spacing="${tracking}">${esc(s)}</text>`;
const mono = (x, y, s, size, color, weight = 600, anchor) => text(x, y, s, size, color, weight, 'Mono', anchor);
const mid = (x, y, s, size, color, weight = 700) => text(x, y, s, size, color, weight, 'Sans SC', 'middle');
const poly = (d, fill, width = 6) => path(d, fill, C.ink, width, 'stroke-linejoin="round"');
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
const circle = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const rev = r => '第 ' + r.n + ' 版';

// 剖开的文件抽屉。纸张正面略向下倾，索引签和压纸条与纸在同一坐标系内。
function archive(label) {
  const sheet = (x, y, fill) => group(x, y,
    poly('M0 0 H175 L202 26 H443 V354 H0Z', fill) + line('M38 89 H388 M38 134 H288 M38 179 H357', C.mid, 7));
  const sheetFace = label ?
    mid(235, 151, label, 76, C.ink, 850) + line('M65 184 H405', C.mark, 9) :
    line('M169 82 L104 135 L169 188 M301 82 L366 135 L301 188 M257 55 L211 215', C.bright, 25);
  const files = sheet(130, 3, C.tint) + sheet(96, 51, C.paper)
    + rect(38, 67, 163, 88, C.mark)
    + group(36, 110, poly('M0 0 H395 L470 75 V382 H0Z', C.white)
      + poly('M395 0 V75 H470Z', C.tint, 5) + sheetFace
      + line('M61 242 H405 M61 280 H325', C.mid, 7));
  const body = poly('M0 340 L156 202 H700 V565 L544 703 H0Z', C.bright)
    + poly('M0 340 L156 202 H700 L544 340Z', C.tint)
    + poly('M24 340 L167 221 H655 L512 340Z', C.ink)
    + files
    + poly('M0 340 H544 V703 H0Z', C.bright)
    + poly('M0 340 H544 V369 H0Z', C.tint)
    + poly('M544 340 L700 202 V565 L544 703Z', C.mid)
    + line('M562 352 L682 247 V553 L562 659Z', C.ink, 5)
    + repeat(15, i => line(`M582 ${409+i*13} l81 -72`, C.ink, 4))
    + poly('M78 418 H466 V565 H78Z', C.ink)
    + rect(94, 434, 356, 114, C.paper)
    + mono(272, 508, SVN.file, 49, C.ink, 700, 'middle')
    + poly('M141 611 H403 L378 657 H166Z', C.ink)
    + rect(162, 611, 220, 10, C.tint)
    + [35,509].map(x => [405,665].map(y => circle(x,y,8,C.paper)).join('')).join('');
  return `<g transform="matrix(1 .115 0 1 0 0)">${body}</g>`;
}

function laptop(label) {
  const vents = repeat(5, i => line(`M${412 + 25*i} 419 h14`, C.ink, 6));
  return poly('M50 0 H580 V372 H50Z', C.mid)
    + poly('M72 25 H558 V346 H72Z', C.white, 4)
    + line('M72 99 H558', C.ink, 4)
    + mono(103,78,SVN.file,39,C.ink)
    + rect(110,150,410,139,C.bright)
    + mid(315,243,label,65,C.white)
    + poly('M50 371 H580 L630 411 V440 H0 V411Z', C.tint)
    + line('M0 411 H630 M150 395 H480', C.ink, 5)
    + poly('M244 411 H386 L369 429 H261Z', C.ink, 3) + vents;
}

function titleA() {
  return text(110,216,'100 秒搞明白',62,C.mark,800,'Inter')
    + text(86,596,'SVN',350,C.ink,885,'Inter','start',-5)
    + text(110,836,'中心化的代码管理',91,C.ink,800)
    + group(1080,116,archive(null),.97);
}
function compareA() {
  return text(123,208,'中心仓库',64,C.ink,800)
    + text(460,205,rev(firstRev),48,C.bright,700)
    + group(104,270,archive(firstRev.label),.79)
    + text(1170,208,'小周的工作副本',64,C.ink,800)
    + text(1170,305,'从' + rev(baseRev) + ' 改起',46,C.mid)
    + group(1160,397,laptop(SVN.mine),1.03)
    + mid(910,437,'提交被拒',58,C.mark,800)
    + line('M1150 543 H743', C.mark,12)
    + path('M755 512 L700 543 L755 574Z',C.mark)
    + rect(671,494,14,98,C.mark)
    + mid(910,650,'文件已过期',40,C.mid);
}

function pagePiece(x, y, who, label, markFront) {
  const added = markFront ? label.slice(0, -baseRev.label.length) : label.slice(baseRev.label.length);
  const left = markFront ? added : baseRev.label, right = markFront ? baseRev.label : added;
  return group(x,y,poly('M0 0 H590 L666 76 V237 H0Z',C.white)
    + poly('M590 0 V76 H666Z',C.tint)
    + text(40,65,who,39,C.mid,600) + line('M40 91 H555',C.tint,4)
    + text(143,194,left,95,markFront ? C.mark : C.ink,850)
    + text(333,194,right,95,markFront ? C.ink : C.mark,850));
}
function mergeA() {
  const a = firstRev.label.slice(0,-baseRev.label.length), b = SVN.mine.slice(baseRev.label.length);
  return pagePiece(110,168,'小林',firstRev.label,true) + pagePiece(110,596,'小周',SVN.mine,false)
    + line('M789 293 H938 V505 H1082 M789 715 H938 V505', C.mid, 8)
    + path('M1064 478 L1110 505 L1064 532Z', C.mid)
    + rect(925,492,26,26,C.mark)
    + text(1150,364,'两人商定',56,C.mid,750)
    + rect(1139,408,670,197,C.ink)
    + text(1192,537,a,94,C.pale,900) + text(1380,537,baseRev.label,94,C.white,900)
    + text(1568,537,b,94,C.pale,900)
    + mono(1150,681,SVN.file,40,C.mid) + text(1625,681,'待提交',42,C.mark,750);
}
// 方向 B 把同一行留在编辑区中。尖括号取自更新时保留的冲突标记。
function titleB() {
  const chevrons = (left, y, col) => repeat(3, i => {
    const x = 1226+i*204;
    return line(left ? `M${x+144} ${y} l-144 124 l144 124` : `M${x} ${y} l144 124 l-144 124`,col,52);
  });
  return mono(113,216,'100 秒搞明白  /  Apache Subversion',46,C.bright)
    + text(96,596,'SVN',350,C.ink,850,'Inter','start',-5)
    + rect(905,337,42,260,C.mark)
    + text(116,836,'中心化的代码管理',95,C.ink,730)
    + chevrons(true,146,C.bright) + chevrons(false,627,C.mark)
    + rect(1195,463,591,30,C.tint) + rect(1195,526,591,30,C.tint);
}
function codeLine(y, word, fill, label, col = C.bright) {
  return rect(92,y-105,1736,157,fill)
    + text(133,y,label,47,C.ink,640)
    + mono(596,y,'<button>',64,C.mid,450)
    + text(911,y,word,72,col,780)
    + mono(914+word.length*72,y,'</button>',64,C.mid,450);
}
function compareB() {
  return mono(105,211,SVN.file,48,C.mid)
    + text(98,373,'文件已过期',125,C.mark,810)
    + mono(102,459,SVN.stale,42,C.ink,500)
    + codeLine(630,firstRev.label,C.tint,'仓库 · '+rev(firstRev))
    + codeLine(818,SVN.mine,C.pale,'小周 · 基于'+rev(baseRev),C.mark);
}

function conflictB() {
  const notes = {1: '小周的改动',3:'原来的文字',5:'小林的改动'};
  return text(102,225,'同一行，两种改法',82,C.ink,800)
    + mono(1080,216,SVN.update,48,C.bright)
    + text(1435,216,'更新',43,C.ink)
    + text(1630,216,SVN.count+' 处冲突',42,C.mark)
    + line('M102 285 H1814',C.tint,5)
    + SVN.markers.map((s,i)=>{
      const y = 370+i*85;
      const accent = i === 1 ? C.mark : i === 5 ? C.bright : C.mid;
      return (i === 1 || i === 5 ? rect(102,y-60,1712,83,i===1?C.pale:C.tint) : '')
        + mono(136,y,s,51,notes[i] ? accent : C.mid,notes[i] ? 650 : 450)
        + (notes[i] ? line(`M1100 ${y-18} h216`,accent,4) + text(1378,y,notes[i],46,accent) : '');
    }).join('');
}

const options = {
  A1: [titleA, 'o2', null], A2: [compareA, 'b5', firstRev], A3: [mergeA,'c4',firstRev],
  B1: [titleB, 'o2', null], B2: [compareB, 'b5', firstRev], B3: [conflictB,'c3',firstRev],
};
function draw() {
  const [make, id, current] = options[frame];
  const cue = cues[id], time = (cue.start+cue.end)/2;
  const now = current ? '仓库  /  '+rev(current) : '仓库  /  等待导入';
  const ruler = repeat(TOTAL+1, s=>rect(9+19*s,947,s%10===0?4:2,s%10===0?27:12,s<=time?C.mark:C.mid));
  return rect(0,0,1920,1080,C.paper)
    + mono(85,84,String(Math.ceil(TOTAL-time)).padStart(3,'0'),59,C.ink,750)
    + text(208,82,'秒',33,C.mid,700)
    + text(1827,81,now,38,C.ink,650,'Sans SC','end')
    + (current ? mono(298,82,'SVN',36,C.bright,800) : '')
    + make()
    + ruler + rect(0,944,9+time*19,5,C.mark)
    + mid(960,1043,strip(cue.cap),49,C.ink,580);
}
document.getElementById('key').innerHTML = draw();
document.title = frame + ' · ' + document.title;
