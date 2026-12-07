# 120 秒搞懂 PHP 是如何呈现出一个网站的

给见过 `.php` 网址、却不知道浏览器为什么只收到 HTML 的人：用一次真实的请求走完「浏览器 → Web 服务器 → PHP 解释器 → 输出 → 浏览器」，再演示改代码、改数据库都不用重启服务器。中文，120 秒。

系列：[XX 秒速通](../README.md)。只遵守系列说明里写明的共同约定，其余按本片的对象设计。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。流程与规则见仓库的 `docs/`。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | `build`：页面可播放，六个场景写完，做完一轮自对抗审查；文案未确认，未配音、未配乐、未渲染 |
| 下一步，依赖什么 | 策划者确认文案（`review/NOTES.md`）→ `tts.js` 配音并按实测时长重排时间线 → `tools/music.py` 配乐 → 预览迭代 |
| 等待策划者的事 | 文案校对确认（指定校对者 WaterRun）。确认前不配音，不把 `review/approval.json` 改成已确认 |
| 本次会话的角色 | 制作方。取证、文案、视觉、场景由 MiniMax M4 一次做完，没有经过准备方 |

## 简报

- 目标观众已有的知识：知道网址、见过网页源代码；没有用过 PHP。
- 看完能回答的一个核心问题：一个 `.php` 网址，浏览器收到的为什么是没有 PHP 的 HTML。
- 用哪个具体例子走完解释，关键因果与边界是什么：本机实验里的 `index.php`（14 行 278 字节）经 PHP 8.5.12 处理，输出 10 行 204 字节 HTML；`about.html`（143 字节）原样发回。边界：改一行代码、改数据库里的数据，下一次请求就是新的，不用重启服务器进程。
- 逐章怎样推进，各章的答案：
  - open：现象——网址以 `.php` 结尾，查看源代码却找不到一行 PHP。
  - what：PHP 是主要在服务器上运行的程序语言；一个 `.php` 文件里 HTML 和 PHP 写在一起，用一对 PHP 标签隔开；浏览器拿到的不是这个文件。
  - how：跟着一次请求走三站——Web 服务器按后缀分拣；解释器从上往下读，HTML 原样抄进输出，PHP 标签里改成执行；输出十行 HTML 发回浏览器。
  - edge：每来一次请求重新执行一遍；改代码后等两三秒（缺省 2 秒检查一次）、改数据库后，下一次请求就是新的；三次请求浏览器收到的都只有 HTML。
  - end：PHP 不在浏览器里画页面，它在服务器上把 HTML 算出来。
  - outro：片尾名单，约 7.5 秒，不配旁白。
- 决定不讲的材料与理由：PHP 的历史与版本差异、框架与 Composer、OPcache 的配置项、数据库的内部实现——与「一次请求怎样变成 HTML」没有直接关系，120 秒也放不下。
- 时长上限与语言：zh；120 秒定长（`check.duration` 119.9–120.1）。
- 策划者的要求（原话、日期）：
  - 2026-12-07：「256 秒搞懂 PHP 是如何呈现出一个网站的 -> 120 秒搞懂 PHP 是如何呈现出一个网站的\n并出HTML, 契合PHP的紫色风格」
  - 2026-12-07：「包括请求级热更新」

## 设计

- 解释方法：先给现象，再把一次请求拆成三站跟着走一遍，最后用三次请求讲边界。不列清单，不讲历史。
- 贯穿的对象：同一个 `index.php` 和它输出的十行 HTML，在开场、what、how、edge、end 反复出现。
- 视觉系统（F16、F21）：取 PHP 官方标志的紫色，单色体系，只用颜色值与「PHP」文字，不画标志。夜 = 底，深紫 = 服务器，PHP 紫 = 服务器上要执行的 PHP，纸白 = 浏览器拿到的 HTML，墨 = 代码底；纸白与 PHP 紫不混用。平涂，无圆角、无阴影、无渐变。
- 机制揭示：how 一场是 5760 像素宽的横向画布，镜头跟着请求从浏览器移到 Web 服务器，再进服务器内部。读头逐行下移，「抄写」换成「执行」；三道菜从数据库飞到输出里变成 `<li>`；扫描线数出 `<?php 0 处`；最后一份 HTML 随镜头回到浏览器，浏览器画出页面。
- 边界与请求级热更新：edge 一场上排是 `index.php` 第 5 行与 `menu.db` 里的菜，中间是真实走两秒的等待条与「服务器进程 123528 · 未重启」，下排是三次请求各自收到的页面与 `<?php 0 处`。
- 常驻元素：底部字幕带与秒尺、左上角剩余秒数、右上角「请求 N」计数。
- 封面：`src/cover.html` 用本片配色重做；夜色一侧是 PHP、120 秒与片名，纸色一侧是「源代码里的 PHP」与读数「0 处」，十条横条按十行 HTML 的显示列数排。
- 实际看过的范围：`look.js` 看了全部 27 个 cue 说完那一刻（25 句旁白、片名卡与片尾两段停顿），均为「问题：无」；改动处的中间帧逐张看了截图；`scan.js` 错误 0、提示 1 条；`overlap.js` 193 处、`readable.js` 6 段不足，逐条判定，结论见 `review/NOTES.md`。源码规则的静态自查通过；`check.js` 停在第一道闸门「文案校对」。
- 音色、配乐与音效（F06、F17）：未做。`tools/music.py` 仍是系列起点的占位。

## 交付

尚未到验收：没有成片、没有封面图、没有配音与混音。`check.js` 目前停在「文案校对」（`review/approval.json` 为 pending），其后的检查项尚未由工具跑过。

## 复现

```bash
node kit/tools/script-review.js videos/in-seconds/php check   # 核对当前稿本的人工确认
node kit/tools/tts.js     videos/in-seconds/php               # 合成旁白，更新时间线
node kit/tools/check.js   videos/in-seconds/php               # 制作期总闸门
node kit/tools/audio.js   videos/in-seconds/php               # 混音
node kit/tools/render.js  videos/in-seconds/php               # 渲染
node kit/tools/finish.js  videos/in-seconds/php               # 封装成片
node kit/tools/covers.js  videos/in-seconds/php               # 封面
node kit/tools/check.js   videos/in-seconds/php --final       # 交付前总闸门
```
