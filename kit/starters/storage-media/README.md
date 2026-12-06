# 存储介质系列的起点

`new.js` 新建系列分集时，把这个目录的 `src/`、`project.json`、`tools/` 盖在通用模板之上。它只放三集共用的**机制**，不放任何一集的内容。

| 机制 | 位置 | 说明 |
|---|---|---|
| 三维舞台 | `src/js/world3d.js` | 共享 WebGL 画布、摄影棚环境与主光、镜头轨迹、标签与引线投影、材质与几何小工具、动作小工具 |
| 比较图 | `src/js/scale3d.js` | 容量随年份的对数柱台（系列说明的「比较图」） |
| 道具库 | `src/js/props.js`、`src/js/props_ep.js` | 尺寸换算（1 单位 = 5 cm）、共用的颜色与实物；各集在自己的 `props_ep.js` 里登记本集的实物（`W3.props.def`），约定见 `props.js` 开头 |
| 道具检视台 | `src/bench.html`、`src/js/bench_script.js`、`src/js/scenes/bench.js`、`tools/propbench.js` | 建模时检查形体与质感：`node tools/propbench.js <名字\|all> [--rot x,y,z] [--cam x,y,z] [--explode 距离]`。不依赖文案稿，不进成片 |
| 视觉方向 | `src/js/looks.js` | 三套「台面、灯光与字色」（a 标本台 / b 暗场 / c 蓝图）；`config.js` 里用 `W3.opts.look` 选定，三集共用。`W3.stage()` 的缺省值与版式的 CSS 变量都随它 |
| 样张 | `src/js/frame.js`、`tools/lookframe.js` | 按某个视觉方向摆一帧成片的样子并截图，给策划者比较：`node tools/lookframe.js <a\|b\|c> [--hero 道具名] [--photo 路径] [--title …]` |
| 版式 | `src/css/style.css`、`src/js/config.js` | 字体与字号阶梯、系列角标、章节卡、进度条；颜色随视觉方向 |
| three.js | `src/vendor/` | 0.187.0，MIT，未压缩 |
| 三维截图 | `tools/shot3d.js` | 启用显卡打开页面取帧（`look.js` 不带显卡参数） |
| 镜头自查 | `tools/camcheck.js` | 停留时有没有推拉或超限横移，站间移动是否两秒内走完，镜头两段有没有重叠 |

## 画面怎样只由 t 决定

- 三维对象的属性用 `W3.pop / drop / spin / fade / explode` 或引擎的 `fromTo / to` 登记在同一条 GSAP 时间线上。
- 镜头用 `W3.cam` 写成显式的关键帧轨迹，每帧直接求值；停留时不动。
- 每帧在 `seek(t)` 里同步渲染，再把标签与引线投影到屏幕坐标。不用定时器、`requestAnimationFrame` 或时间线回调。
- WebGL 不可用时页面照常就绪（标签仍在），并在页面日志里报错。

## 各集必须自己做的

- `src/css/style.css` 不能与本起点或别的片子完全相同（`check.js` 的 F21）：在共用的版式上补本集对象自己的部件样式。
- `script.js`、场景、封面与 `tools/music.py` 是占位，全部换成本集的内容。
- `project.json` 的 `check.duration` 按系列说明里本集的时长收紧。

## three.js

- 版本 0.187.0，npm 包 `three`，文件 `three.module.js`、`three.core.js`，许可 MIT（`src/vendor/LICENSE-three.txt`）。
- SHA-256：`three.module.js` 104F56145899722094556490D787AAE0617CC2FC3382F31DF02D724EA1AEE341；`three.core.js` 613E370F76638FDEF83926642BF256DC9615684922DE1CE1F63A8583E5D78578。
