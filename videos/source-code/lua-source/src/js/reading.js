/* 本片的讲解单元。作者只给出句号和材料。绑定真实语音后，同一段代码横跨几句，
   状态沿右侧的读序依次揭示。说完的结果留在原位，换焦点不改字色，不缩放文字。
   唯一的连续变量是绝对时间。走过前一帧和直接跳来使用同一个求值函数。 */
const Read = (() => {
  const p = (t, a, b) => clamp((t - a) / Math.max(0.001, b - a));
  const smooth = (v) => v * v * (3 - 2 * v);
  const fade = (t, a, d = 0.55) => smooth(p(t, a, a + d));
  const alpha = (e, a) => { e.style.opacity = clamp(a).toFixed(3); };
  const scale = (e, k) => { e.style.transform = 'scaleX(' + clamp(k).toFixed(5) + ')'; };
  const box = (parent, x, y, w, hh, cls = '') => px(h('div', 'abs ' + cls, parent), x, y, w, hh);
  const text = (parent, x, y, value, cls, size) => {
    const el = txt(parent, x, y, esc(String(value)), cls);
    if (size) el.style.fontSize = size + 'px';
    return el;
  };
  const fit = (el, w, min = 28) => {
    const size = parseFloat(getComputedStyle(el).fontSize);
    const rg = document.createRange(); rg.selectNodeContents(el);
    const width = rg.getBoundingClientRect().width;
    if (width > w) el.style.fontSize = Math.max(min, Math.floor(size * w / width)) + 'px';
    return el;
  };
  const when = (id) => typeof id === 'number' ? id : T(id);
  const paper = (label, lines, type = 'lua', numbers = []) => ({ label, lines, type, numbers });
  // 程序从实验材料取，保持行号且共同缩进只去一次。
  const lua = (chapter, ...ids) => {
    const data = chapter === 'counter' ? DATA.counter : DATA.chapters[chapter];
    const lines = ids.map((n) => data.src[n - 1]);
    const cut = Math.min(...lines.map((s) => s.search(/\S/)).filter((n) => n >= 0));
    return paper(data.file || '02_counter.lua', lines.map((s) => s.slice(cut)), 'lua', ids);
  };
  const source = (file, ...lines) => paper(file + '  ·  摘录', lines, 'c');
  const sample = (label, ...lines) => paper(label, lines, 'lua');
  const math = (label, ...lines) => paper(label, lines, 'notation');
  // 定义直接写在代码上面。反引号强调代码名，不把旁白或 C 注释再当作解释。
  function head(host, title, note, terms = '') {
    const el = txt(host, 118, 146, esc(title), 'lesson-title');
    fit(el, 1640, 48);
    const hint = txt(host, 120, 264, esc(note).replace(/`([^`]+)`/g, '<b>$1</b>'), 'lesson-note');
    if (terms) hint.dataset.gloss = terms;
    if (hint.offsetHeight > 124) hint.style.fontSize = '34px';
    return { el, hint };
  }
  function excerpt(host, spec) {
    const el = h('div', 'abs read-paper', host);
    const label = h('div', 'source-label', el, esc(spec.label));
    const rows = [], washes = [];
    const isCode = spec.type !== 'notation';
    const body = h('div', isCode ? 'code' : 'notation', el);
    const numbers = spec.numbers || [];
    for (const [i, line] of spec.lines.entries()) {
      const row = h('div', 'row', body);
      if (isCode) {
        const shade = h('i', 'tint', row); alpha(shade, 0); washes.push(shade);
        if (numbers.length) {
          const num = h('span', 'ln', row, String(numbers[i]));
          num.style.width = Math.max(...numbers.map((n) => String(n).length)) + 'ch';
        }
        h('span', 'tx', row, codeText(String(line), spec.type));
      } else row.textContent = line;
      rows.push(row);
    }
    const base = isCode ? 40 : 49;
    body.style.fontSize = base + 'px';
    const widest = Math.max(...rows.map((r) => {
      const range = document.createRange(); range.selectNodeContents(r);
      return range.getBoundingClientRect().width;
    }));
    const maxW = isCode ? 786 : 842;
    const size = Math.min(base, Math.floor(base * maxW / Math.max(1, widest)), Math.floor((isCode ? 236 : 264) / (rows.length * 1.56)));
    body.style.fontSize = Math.max(28, size) + 'px';
    return { el, body, label, rows, washes };
  }
  // 实验回显按实际字段排版。错误字符串是末列，不参与后续字段的缩进计算。
  const outputs = DATA.counter.out.map((s) => s.split('\t'));
  const widths = [];
  for (const row of outputs) row.slice(0, -1).forEach((v, i) => { widths[i] = Math.max(widths[i] || 0, v.length + 2); });
  const output = (i) => outputs[i].map((v, j, row) => j === row.length - 1 ? v : v.padEnd(widths[j])).join('');
  function result(host, i) {
    const row = h('div', 'out', host);
    h('span', 'v', row, esc(output(i)));
    return row;
  }

  // 动态剖面。图中的数据格、表项和指针与上方示例共享数字和位置。
  const cells = (labels, values, focus = [], weights = []) => (host) => {
    const gap = labels.length <= 5 ? 18 : 10, room = 838 - gap * (labels.length - 1);
    const ratios = labels.map((_, i) => weights[i] || 1), sum = ratios.reduce((a,b) => a + b, 0);
    let x = 0;
    const blocks = labels.map((label, i) => {
      const w = Math.floor(room * ratios[i] / sum);
      const slot = slab3d(host, { x, y: 44, w, h: 80, d: 10, theme: 'sheet', text: values[i], size: 34 });
      fit(slot.v, w - 12, 28);
      const name = text(host, x, 0, label, 'figure-label', 28);
      css(name, { width: w + 'px', textAlign: 'center' }); fit(name, w - 3);
      x += w + gap;
      return slot;
    });
    return (t, times) => {
      blocks.forEach((b, i) => {
        const v = emphasis(t, times, focus, i);
        b.box.frontEl.setAttribute('fill', color([246,247,252], [187,197,255], v));
      });
    };
  };
  const color = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',') + ')';
  const emphasis = (t, times, focus, i) => {
    let level = 0;
    for (let n = 0; n < times.length - 1; n++) {
      const item = focus.length ? focus[n] : n;
      if (item === i || (Array.isArray(item) && item.includes(i)))
        level = Math.max(level, fade(t, times[n], 0.65) * (1 - fade(t, times[n+1], 0.65)));
    }
    return level;
  };
  // 一列可连读的状态。输入、动作和结果在同一水平线上。
  // 解说移到下一步时，已得到的结果保留，只把这一行的淡紫色收回。
  function trace(parent, name, steps, times, kind) {
    const track = h('div', 'abs trace ' + kind, parent);
    const caption = h('div', 'trace-title', track, esc(name));
    const n = steps.length, pitch = Math.min(185, Math.floor(608 / n));
    const ht = pitch - (kind === 'stack' ? 10 : 4);
    const start = 60 + (608 - pitch * n) / 2;
    caption.style.top = (start - 60) + 'px';
    const axisTop = start + ht / 2;
    box(track, 13, axisTop, 3, pitch * (n - 1), 'spine');
    const advance = box(track, 12, axisTop, 5, 0, 'advance');
    const dot = box(track, 2, axisTop - 12, 25, 25, 'indicator');
    const nodes = steps.map(([cue, a, b], i) => {
      const row = h('div', 'trace-row', track); px(row, 44, start + i * pitch, 706, ht);
      h('div', 'hair', row);
      const ink = h('div', 'ink', row);
      const pin = h('div', 'pin', row); pin.style.top = (ht / 2 - 9) + 'px';
      const stacked = kind === 'trace-lines';
      const field = (value, x, y, w, cls, size) => {
        const mono = /^[\x20-\x7e]+$/.test(value);
        const item = text(row, x, 0, value, cls + (mono ? ' literal' : ''), size);
        fit(item, w);
        item.style.top = (y - item.offsetHeight / 2) + 'px';
        return item;
      };
      const half = ht / 2;
      let value, arrow;
      if (stacked) {
        field(a, 26, half - 27, 650, 'arg', 31);
        value = field(b, 26, half + 22, 650, 'val', 43);
      } else {
        field(a, 24, half, 256, 'arg', 37);
        arrow = field(kind === 'stack' ? '│' : '→', 296, half, 48, 'flow', kind === 'stack' ? 30 : 43);
        value = field(b, 367, half, 317, 'val', 39);
      }
      // 句尾短时，先把最后一对条件和结果排好，旁白到达时再移入指针。
      // 留出一次眼跳和读完整对文字的时间，不在最后半秒才揭开答案。
      const visible = Math.max(3.9, 2.1 + 0.26 * Math.max(...[a,b].map((v) =>
        (v.match(/[一-龥]|[A-Za-z_]+|\d+/g) || []).length)));
      const reveal = Math.min(times[i] + Math.min(1.15, (times[i+1]-times[i])*0.12), times[n] - visible);
      return { row, value, ink, arrow, pin, reveal };
    });
    return (t) => {
      let level = 0;
      nodes.forEach(({ row, value, ink, arrow, pin, reveal }, i) => {
        const a = times[i], b = times[i + 1], d = b - a;
        // 左边条件和箭头先到，答案随后出现。不会反复亮灭。
        const begin = i ? Math.min(a - 0.45, reveal - 0.54) : a;
        alpha(row, fade(t, begin, 0.68));
        alpha(pin, fade(t, begin, 0.7));
        alpha(value, fade(t, reveal, 0.65));
        if (arrow) alpha(arrow, fade(t, begin + 0.25, 0.78));
        const settle = Math.min(0.78, d * 0.12);
        scale(ink, p(t, a, b - settle));
        alpha(ink, 1 - 0.91 * fade(t, b - settle, settle + 0.65));
        if (i) level += fade(t, a - 0.48, 1);
      });
      advance.style.height = (level * pitch).toFixed(2) + 'px';
      dot.style.transform = 'translateY(' + (level * pitch).toFixed(2) + 'px)';
    };
  }

  // 数据按句号起算。相邻段落共用的源代码、剖面图不退场。
  // 每一步是 [句号, 读到的对象, 产生的结果, 对应摘录行（从 1 数起）]。
  function lesson(world, scene, pages) {
    const units = pages.map((item, i) => {
      const [file, title, note, material, label, steps, diagram, gloss, kind = 'trace-lines'] = item;
      const times = steps.map((step) => when(step[0]));
      const begin = times[0], end = i + 1 < pages.length ? when(pages[i + 1][5][0][0]) : scene.end + 0.2;
      if (times.some((v, j) => !Number.isFinite(v) || v >= (times[j + 1] || end))) throw Error('读序不连续 ' + steps[0][0]);
      times.push(end);
      hudFile(begin - 0.18, file);
      const panel = h('div', 'lesson', world);
      panel.dataset.read = steps[0][0];
      panel.dataset.readEnd = end;
      const { el, hint } = head(panel, title, note, gloss);
      const right = trace(panel, label, steps, times, kind);
      const reference = material ? excerpt(panel, material) : null;
      const drawing = diagram && h('div', 'abs drawing', panel);
      const update = diagram && diagram(drawing);
      // 音效跟着动作，不给每个词、每根线、每个数字配声。
      sfx('pop', begin + 0.22, { g: 0.22, p: -0.22 });
      steps.forEach((row, k) => {
        const d = times[k + 1] - times[k];
        sfx(k === steps.length - 1 ? 'blip' : 'tick', times[k] + Math.min(1.2, d * 0.17) + 0.2, { g: k ? 0.2 : 0.16, p: 0.3 });
      });
      const focus = steps.map((v) => Array.isArray(v[3]) ? v[3].map((n) => n - 1) : (v[3] || 0) - 1);
      const entering = i ? begin - 0.45 : begin - 0.8;
      const finish = i + 1 === pages.length ? end + 1 : end;
      const sameBefore = i && pages[i - 1][3] === material;
      const sameAfter = pages[i + 1] && pages[i + 1][3] === material;
      const keepFigure = i && pages[i - 1][6] === diagram;
      const passFigure = pages[i + 1] && pages[i + 1][6] === diagram;
      // 上一段的推演留到新题目和代码就位。避免全屏各层同步退成白纸。
      const track = panel.querySelector('.trace');
      return { panel, entering, finish: finish + 0.86, show(t) {
        const opacity = (a) => fade(t, entering + a, 0.54) * (1 - fade(t, finish - 0.92 + a, 0.46));
        alpha(el, opacity(0));
        // 解释至少留到本句说完。换标题、换解释、换结果错开，避免整屏一齐闪白。
        alpha(hint, fade(t, begin - 0.04, 0.52) * (1 - fade(t, finish - 0.43, 0.39)));
        if (reference) {
          const first = sameBefore ? begin - 0.45 : entering + 0.28;
          // 换页时文字不交叠。共用摘录在同一帧交接。
          const a = sameBefore ? +(t >= first) : fade(t, first, 0.5);
          const b = sameAfter ? +(t < end - 0.45) : 1 - fade(t, finish - 0.66, 0.46);
          alpha(reference.el, a * b);
          reference.washes.forEach((w, k) => alpha(w, emphasis(t, times, focus, k)));
        }
        if (drawing) {
          const a = keepFigure ? +(t >= begin - 0.45) : fade(t, entering + 0.22);
          const b = passFigure ? +(t < end - 0.45) : 1 - fade(t, finish - 0.7, 0.48);
          alpha(drawing, a * b);
          if (update) update(t, times);
        }
        right(t);
        alpha(track, fade(t, i ? begin + 0.83 : entering + 0.12, 0.55) * (1 - fade(t, finish + 0.26, 0.55)));
      }};
    });
    units.forEach(({panel}) => { panel.style.display = 'none'; });
    F((t) => {
      for (const u of units) {
        const shown = t >= u.entering && t < u.finish;
        const display = shown ? '' : 'none';
        if (u.panel.style.display !== display) u.panel.style.display = display;
        if (shown) u.show(t);
      }
    });
  }
  // 沿对象之间的实际路径移动，已走过的连线保留。对象本体与寄存器格分开画。
  function route(labels, objects = [], focus = []) {
    return (host) => {
      const n = labels.length, pitch = 852 / n, w = pitch - 58, y = 76;
      const sv = svg('svg', { width:852, height:158, class:'abs' }, host);
      const pointers = [];
      const shapes = labels.map((v, i) => {
        const x = pitch * (i + 0.5), circle = objects.includes(i);
        if (i) {
          const from = x - pitch + w / 2 + 6, to = x - w / 2 - 8;
          const d = 'M'+from+' 76 H'+to+' m-11 -8 l11 8 -11 8';
          svg('path', { d, fill:'none', stroke:'#B5BDDB', 'stroke-width':3 }, sv);
          const path = svg('path', { d, fill:'none', stroke:NAVY, 'stroke-width':4 }, sv);
          const length = path.getTotalLength();
          path.style.strokeDasharray = String(length);
          pointers.push({path,length});
        }
        const item = circle
          ? svg('ellipse', { cx:x, cy:y, rx:w/2, ry:58, fill:PAGE, stroke:NAVY, 'stroke-width':2.5 }, sv)
          : obox(sv, x - w/2, 36, w, 80, 10, 'sheet').frontEl;
        const tag = text(host, x - w/2, 54, v, 'figure-text', 34);
        tag.style.width = w + 'px'; fit(tag, w - 12);
        return item;
      });
      return (t,times) => {
        // 随数据传递顺序描出一次路径，走过的连线不再闪灭。
        pointers.forEach(({path,length},i) => {
          const enter = times[Math.min(i+1,times.length-2)];
          path.style.strokeDashoffset = (length*(1-fade(t,enter-0.92,1.5))).toFixed(2);
        });
        shapes.forEach((e,i) => {
          e.setAttribute('fill', color([246,247,252], [174,184,255], emphasis(t,times,focus,i)));
        });
      };
    };
  }

  // 原地写入。旧值退出后新值才可见，固定的下标和格子不会随文字重排。
  function bank(labels, initial, changes) {
    return (parent) => {
      const base = cells(labels, initial, labels.map(() => -1))(parent);
      const boxes = [...parent.querySelectorAll('.slab3d')];
      const plan = boxes.map((block,i) => {
        const writes = changes.filter(([,slot]) => slot === i);
        const v = block.querySelector('.v');
        return { block, writes, v, initial: initial[i] };
      });
      return (t,times) => {
        base(t,times);
        for (const {block, writes, v, initial} of plan) {
          let value = initial, a = 1, active = 0;
          for (const [at, , next] of writes) {
            const elapsed = t - when(at);
            if (elapsed >= 0) value = next;
            a = Math.min(a, smooth(clamp(Math.abs(elapsed) / 0.27)));
            active = Math.max(active, fade(elapsed, -0.35, 0.5) * (1 - fade(elapsed, 2.35, 0.9)));
          }
          if (v.textContent !== String(value)) v.textContent = value;
          alpha(v,a);
          block.querySelector('svg polygon:last-child').setAttribute('fill',color([246,247,252],[181,193,255],active));
        }
      };
    };
  }
  // 一段里的局部编号沿用旁白序号。控件保留原时间线，首段、末段和跨段的停留可直接检查。
  function teach(world, s, prefix, pages) {
    const at = (k) => typeof k === 'number' ? prefix + k : k;
    for (const page of pages) for (const step of page[5]) step[0] = at(step[0]);
    lesson(world, s, pages);
  }
  return { p, smooth, fade, alpha, scale, box, text, fit, paper, lua, source, sample, math, head, excerpt, output, result, cells, bank, route, color, emphasis, trace, lesson, teach };
})();
