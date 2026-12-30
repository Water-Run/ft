# DeepSeek Harness Uncensored 现已支持 Android

介绍 DSHU（DeepSeek Harness Uncensored）随 2026.12.30.0 版本加入的 Android 原生支持：PRoot Fedora 45 环境、三个面板、三套自适应 UI 与移动端增强。面向用过或听说过 DSHU、关心手机与平板能否独立承担开发工作的人。中文。

系列：[开源项目](../README.md)。本片的阶段、署名、发布与评分记在 `project.json`，事实依据在 `research/FACTS.md`，文案只在 `src/js/script.js`。

## 状态

| 项 | 记录 |
|---|---|
| 当前停在哪里 | **预览阶段**（文案确认、配音、场景实现、有声预演与自对抗审查完成，源码已准备推送）；尚未出正式 1080p60 成片，未登记交付或发布 |
| 下一步，依赖什么 | 策划者在本机审看有声预演 `out/zh/preview.mp4`（4 分 59.7 秒）与封面 `out/cover-zh-16x9.jpg`、`out/cover-zh-4x3.jpg`，给预览意见或明确说「出正式片」 |
| 等待策划者的事 | ① 试听判断 `f5`（root 权限）与 `m13`（Shell）两处英文词读音是否需再改；② 听旁白/「流明」配乐平衡与全片观感；③ 决定是否出正式片 |
| 本次会话的角色 | 准备方 + 制作方（Kimi K3.2 Flash） |

## 简报

- 目标观众已有的知识：听说过或用过 DeepSeek Harness Uncensored（DSHU）或 DeepSeek Harness（DSH）；知道 Linux、终端、Docker、输入法这些日常概念，不需要了解安卓底层系统调用细节。
- 看完能回答的一个核心问题：DSHU 在 Android 上是怎么做到不 Root、开箱即用跑起来的，它保留了桌面版哪些体验、受哪些限制，又为手机和平板做了哪些原生设计？
- 用哪个具体例子走完解释，关键因果与边界是什么：用「在手机上打开 DSHU，在开发页让智能体写一个脚本，切到终端运行，切到文件页预览和修改，再切到后台跑长任务」这条链路贯穿：Android 应用沙盒限制 → 内置 Termux PRoot 与 Fedora 45 → 三个面板共用主目录 → 三套 UI 按屏幕形态重排 → 保活、环境背景提示、中文/命令输入、备份与内置授权。
- 逐章推进，各章的答案：
  - 开场：DSHU 随 2026.12.30.0 版本正式支持 Android，可在移动设备上更自由也更便携地探索未至之境。
  - 01 PRoot Fedora：Android 是沙盒，DSHU 内置 Termux PRoot 与 Fedora 45 实现标准 Linux 开发环境，免 Root 直接安装可用；大部分桌面能力保留，受限项（桌面操控、Landlock、Frida、Kuna、模拟 root/Docker 等）明确列出；共用同一套 Fedora 使 `dnf` 软件可被智能体直接调用；代价是约七百多兆的安装包、建议 3 GB 存储空间与文件读写性能开销。
  - 02 三个面板：顶部多出「文件、开发、终端」标签（默认开发页）；开发页是熟悉的主界面，文件与终端为安卓原生实现；文件页内置完整文件浏览器（编辑、多格式预览、多选、压缩解压、设为工作区/开终端）；终端 fish 多窗口独立进程；共用主目录且开发页重试不影响后台任务与终端。
  - 03 三套 UI 设计：面向手机竖屏、手机横屏与平板大屏（尤其接键盘场景），随窗口自适应；不是简单把桌面 UI 缩小丢到手机——随问/旁问/目标独立按钮与底部面板、遵循 Android 规范的二级页返回与异形屏避让；三套中平板大屏最接近桌面版。
  - 04 其它增强：通知权限与后台保活、默认开启的环境背景提示（减少模型试错打转）、终端中文输入与命令模式、应用级数据的脆弱性与备份工具（升级/降级前导出备份）、内置 WebView 完成 DeepSeek 登录授权。
  - 结尾：设备要求 Android 9 以上、arm64；以「更自由的（停顿），且便携的，探索未至之境」收束。
- 决定不讲的材料与理由：为保持叙事聚焦 Android 体验，不展开桌面端本版的其它更新（macOS 修复、Linux 路径、桌面更新窗细节等），也不展开未做实测的性能跑分倍数与运行内存数值；「连接桌面端」「系统镜像 vs 个人备份」的细节只在画面辅助呈现（不挤占旁白）。
- 时长上限与语言：中文（`zh`）；策划者最终给定区间约 **4 到 5 分钟**（`project.json` 的 `check.duration` 设为 `[240, 305]` 秒）。
- 策划者的要求（原话、日期，均出自 2026-12-30 本会话）：
  - 立项与结构草稿：
    > 考虑DSHU快做好的安卓支持. 考虑新增视频:
    > DeepSeek Harness Uncensored(DSHU)现以支持Android
    > ……随着DeepSeek Harness Uncensored 版本 的发布, DSHU正式加入了对Android的支持…… PRoot Fedora …… 三套UI设计 …… 其它增强 …… DeepSeek Harness Uncensored, 更自由的(停顿), 且便携的, 探索未至之境.
  - 补充增强方向并要求对齐：
    > 其它增强包括后台保活 环境提示词注入 之类的 完整阅读了解对齐情况 我没你清楚
  - 篇幅控制（早期约 3 分钟，后被 4–5 分钟指示更新）：
    > 太长 比如开场只要 随着 DeepSeek Harness Uncensored 2026.12.30.0 版本的发布，DSHU 正式加入了对 Android 的支持。 它不是在手机上开个远程桌面窗口，而是把整套 DSHU 直接跑在你的设备上。现在你可以在移动设备上，更自由、也更便携地探索未至之境了。 片长计划约3分钟左右
    > 可以4分钟到5分钟 关键讲明白
  - 补充结构（新增第二节「三个面板」讲解设计）与开场原话（后续确认稿开场又精简掉远程桌面对比句，以最终贴出的确认稿为准）：
    > 我发现要补一个第二节. 讲解设计. 另外, 开场我改了些 参考我的文风来
  - 原生 UI 与文件浏览器要求：
    > 提到不是简单的把桌面UI丢移动端 而是移动端原生的UI设计 包括大屏幕平板是最接近桌面的
    > 三个部分提到DSHU直接内置了一整个完整的文件浏览器包括各种查看
  - 最终文案确认与制作、推送指令：
    > 确认文稿 起草视频 推送仓库

## 设计

- **视觉来源与材料（F16）**：取自 DSHU 官方 Android README（`apps/android/README.zh.md`）的柔光实拍设备海报风格与官方 UI token。色值取自官方主题：`#2563eb` 品牌蓝、四模式真实 accent（缺省 `#2563eb`、网安 `#dc2626`、逆向 `#15803d`、写作 `#a16207`，出自 `ui-theme/base.css` 与 `research/MATERIALS.md`）、原生浅色底 `#ffffff` / `#f5f6f7`、深色 `#151517`、正文 `#0f1115`、次文字 `#61666b`；白鲸图标取自 `apps/desktop/resources/icon.svg`（DeepSeek 轮廓 MIT，DSHU 改黑底）。官方截图与素材清单一一见 `research/MATERIALS.md`，运行画面引用 `src/media/` 内的 `icon.svg`、`form-factors-home.webp`、`bootstrap-ink.webp`，并按原图像素内屏矩形等比裁切嵌入机身，不拉伸。
- **总体视觉语言**：浅蓝灰柔光摄影棚舞台（`#eef2f8` + 白色径向柔光）上的拟真窄边框金属机身（圆角、挖孔、侧键、底部手势条、柔和落地投影），字幕为底部圆角白底胶囊、空字幕时隐藏底框；章节卡用 DSHU 墨青深色（`#0b1220`）白鲸风格。外层机身与屏幕内容按时间纯函数连续补间（如手机在原地 0.95 秒由竖屏平滑重排为横屏）。
- **每章主画面与机制演示（F18/F23/F29）**：
  - `open`：实拍手机安装 DSHU 图标点亮首页，左侧发布版本铭牌 `2026.12.30.0` 与背景路线光点延伸（暗合「未至之境」）。
  - `fedora`：手机与右侧「Android 应用沙盒 / Termux PRoot / Fedora 45」三层剖面联动，层间光点上升表示运行在同一环境；PRoot 定义注解卡常驻；随后浮出四模式真实色卡、旁问/随问与生长中的费用曲线。
  - `limits`：受限四项（桌面操控/Landlock/Frida/Kuna）在边界侧依次亮起后被锁定置灰（含 Landlock 定义注解），`root · 模拟身份` 与 Docker 撞停；三入口汇入同一 `/usr`，`dnf` 安装包落下后被终端与智能体两侧共同取用。
  - `cost`：平板内嵌官方首启墨鲸截图与实时进度卡；右侧按候选 APK 实测字节比例分段填充包裹条（精确数据出自 `research/lab/out_01_apk_payloads.txt` 与 `data_local.js`，APK 实测 798,513,900 字节 = 761.52 MiB，单位标明 MiB）、3 GB 可用存储刻度尺，以及经过 PRoot 转换门与直接读写两条文件块流的密度差（不画虚构倍数）。
  - `panels`：一台手机机身贯穿、顶部三标签触控切换；右侧放大镜依次演示原生文件浏览器的代码语法高亮打字、Markdown、图片、PDF 翻页、视频计时、多选压缩、设为工作区/开终端菜单；三个 fish 终端窗口各自滚动进程输出；共用主目录流转 `demo.py` 与 WebView 点「重试」时后台终端进度不停的对照。
  - `ui` / `layouts`：三设备同台实拍构图（竖屏手机、横屏手机、带键盘底座的平板），随问/旁问/目标独立胶囊按钮弹出底部 Sheet 且不改动主草稿；单机连续演示全屏二级页与左上角返回、滑动指示条、挖孔安全区包络、底部 Sheet、横屏连续重排与平板桌面式三栏。
  - `more_bg` / `more_ime` / `more_data` / `more_web`：常驻通知卡实时计时与设置开关拨动、System Prompt 尾部追加环境要点与模型试错弯路变直达路径；实体键盘键帽压下演示中文光标组词候选栏 vs 命令模式半角符号直通；卸载动画中应用级数据沙盒消散对比系统环境稳固，并接存储管理页导出加密备份与升降级前备份提醒；内置 WebView 授权闭环（点击授权→对勾→自动关浮层回到登录后对话）与普通外链分流。
  - `outro` / `credits`：实拍双机与 `Android 9+` / `arm64-v8a` 徽章后转入墨青舞台，白鲸沿弧线游出拉出青色光轨，`更自由的，` 后留 0.9 秒旁白停顿；片尾名单从 `project.json` 的 `credits` 动态生成，不配旁白。
- **镜头与衔接**：所有场景建立 `makeCamera`，镜头固定 `z=1` 只做 ≤20–30px 单向慢横移（ZOOM 检查 0 项），主体运动靠对象自身的流程与状态变化；各场独占时段显示、相邻场不叠字。
- **配乐与声音（按策划者要求沿用前作「流明」风格，覆盖 F21 不同配乐缺省）**：`tools/music.py` 为自写原创实现（非字节复制前作脚本），沿用 112 BPM、E 小调 `Em9 → Cmaj9 → D6/9 → Bm7` 电子空灵走向：超锯齿暖铺底、FM 玻璃钟声琶音与六音符动机（`B4–E5–D5–B4–F#4–G4`）、柔和次低音、软底鼓与高通镲片；按本片 13 个场景重排段落层进出，`z3` 起撤鼓与低音留高处稀疏动机收束。音效 276 个事件（8 种类型 + 打字声），只在关键动作登记。
- **与近期两片 DSHU 成片的区别**：首发片围绕破甲/四模式文字与组件介绍、12 月更新片围绕「四条版本时间链条 + Windows 安装器/黑化灌墨 1:1」展开；本片按策划者指定改用安卓 README 的实拍设备海报与三面板连续实操为主角，辅以 PRoot/Fedora 环境分层与数据沙盒可视化，不再讲版本时间链或安装器灌墨。

## 交接

- 文案与审稿：`src/js/script.js` 为唯一文案源；确认记录见 `review/approval.json` 与 `review/NOTES.md`。
- 发布版本口径：旁白按 WaterRun 指定「随着 2026.12.30.0 版本的发布」写；截至取证时 GitHub 最新公开正式版仍为 `v2026.12.25.0`（无 APK），下一版候选在 `product.json` 中为 `2026.12.30.0`，Android 正式签名分发与真机最终手工冒烟在 DSHU 仓记录中仍属发布前收尾项。若正式发布版号或分发位置变化，需同步 `o2` 字幕与画面版本铭牌（并按规则重新交审）。
- 性能口径：旁白保留策划者原话「大量读写文件也有显著劣化」（与安卓 README 所述文件遍历/装依赖比电脑慢一致），全片不出现未实测的慢几倍、内存占用几 GB 等数字。
- 音色与风格口径（策划者最新明确指定，覆盖此前缺省）：
  - 原话：`不要用edge音频啊 和前面的DSHU相同配音和风格`、`参考安卓README的实拍风`（2026-12-30），并给出仓库本地 `kit/local/matrix-tts.md` 矩阵 TTS 指南（`kit/local/` 不入库）。
  - 配音实现：MiniMax 平台 API 国内站 Token Plan 报 `2056`、国际站报 `2049` 后，改走矩阵 TTS 连接器（`connector__matrix__synthesize_speech` / `batch_text_to_audio`，扣 MCode 账户积分），`voice_id` 为前作同款 `Chinese (Mandarin)_Warm_Bestie`、`speed` 1.1。由本片自带脚本 `tools/tts_matrix.py`（不改共享 `kit/`）批量合成、经 `get_asset_url` 下载并按 `ffprobe`/`silencedetect` 实测去尾静音时长，写入标准 `audio/zh/`、`dur.json` 与 `src/js/timing.zh.js`；矩阵接口无逐字时间戳，`words` 如实置 `null` 由引擎按比例回退，不伪造。全片配音服务署名据此记为 `MiniMax 矩阵 TTS（模型未披露）`。曾临时生成过的 edge 音频已全部删除，未进入本片任何交付物。
  - 配乐与视觉：配乐按原话沿用前作「流明」风格（112 BPM、E 小调 `Em9 → Cmaj9 → D6/9 → Bm7` 电子空灵走向，为本片场景重新编曲），视觉参考安卓 README 的柔光实拍设备与官方截图风格。

## 交付

**当前为预览交付（`stage: preview`），未按第三道闸门登记正式交付（`delivered`）或发布。** 策划者只指示了「确认文稿 起草视频 推送仓库」，按 `docs/process.md` 流程须由策划者看过预览并明确同意后才出正式片与登记交付。

- **本地有声预演（不入库，在本机可直接播放）**：`out/zh/preview.mp4`（960×540、30 fps、H.264 + AAC，实测 299.733 秒 / 4 分 59.7 秒，约 36 MB），由 `preview.js` 对 8992 帧逐帧验证渲染并封装当前有效混音；其 `preview_video.mp4.json` 源码快照与最终推送源码核对 `sourceChanges: []`。
- **封面（本地生成物）**：`out/cover-zh-16x9.jpg`（1920×1080）、`out/cover-zh-4x3.jpg`（1600×1200）及 4K PNG；已用 ReadMediaFile 目视核对，底部 15% 安全区无文字，`look.js` 对两种比例封面报「问题：无」。`covers.js` 记录与当前源码一致。
- **旁白配音**：96 句 `Chinese (Mandarin)_Warm_Bestie` × 1.1 由矩阵 TTS 积分通道合成（`tools/tts_matrix.py`），全部 MP3 在本地 `audio/zh/cues/`（不入库）；总时长 299.72 秒，中位语速 4.91 字/秒，无 >6s 单句、无 >6.3 字/秒过快、无 <0.2s 停顿（`stats.js`）。
- **混音数值**：旁白均值 -21.2 dB，配乐无旁白处约 -35 至 -40 dB、旁白下再压低，峰值 0.568，0 个削波采样，积分响度 -18.8 LUFS（封装时 `finish.js` 会按目标 LUFS 再归一）；276 个音效事件（8 种类型 + 打字声）。
- **自动闸门（制作期 `check.js`）**：文案校对、源码规则（18 文件）、13 场景齐全、时长与节奏（zh 4:59，在 `[240, 305]` 区间）、全片扫描（zh）与音效覆盖 6 项全部通过；`overlap.js --step 0.25` 全片 0 处；全片像素预演 `没有超过 3 秒的静止段`；`lessons.js check --final` 复核表完整。唯一非阻断提示：`[DENSE] t=127.0s` 同时可见 42 段文字（三个并列真实终端窗口的固有文字段数，画面为真实三窗并列对比而保留）。
- **`review/lessons.json` 记为 `open` 的 4 项（未解决，交策划者决定）**：
  - `F04`：未跑 `readable.js` 全量可读区间测量，也未以 1x 连续播放核对各二级子卡片的阅读停留。
  - `F06`：模型无听音通道，混音数值达标但未做人耳连续试听三轨平衡。
  - `F12`：`f5`（root 权限）、`m13`（Shell）两处英文词重配后仍有 Whisper small 转写噪声，未做人耳确认。
  - `F27`：已通看每 4 秒共 75 帧接触表与修补帧，未以 1x 实时连续视听看完整部有声 MP4。
- **正式片未做项**：未运行正式 1080p60 `render.js` 与 `finish.js`（故无三件套正式 MP4、SRT 与 `check.js --final` 交付物核对）；未填验收通过结论。下一步策划者审预演后按反馈修改并重新预演，或直接指示出正式片。
- **署名核对依据与开源交付**：
  - 参与者据本次会话与审稿记录核对：策划与文案 `WaterRun`；模型 `Kimi K3.2 Flash`（取证核对、文案草稿、视觉与场景、配乐、配音适配）；服务 `MiniMax 矩阵 TTS（模型未披露）`（配音音色 `Chinese (Mandarin)_Warm_Bestie`）与 `Whisper small`（读音回听）。`s99_credits.js` 从 `project.json` 动态读取，已按 `credits.screenProblems` 核对全部名字与分工在画面内完整可见；预演片尾约在 `293.0–299.7s`，无声名单、无旁白。注：预演渲染早于本轮「署名分工补全」，预演片尾的模型分工行是补全前的五项，比 `project.json` 少「文案草稿 / 配音适配」中的文案草稿与配音适配字样（预演未重渲，正式渲染时按 `project.json` 自动更新）。涉及子代理的两个 coder 子任务与主会话同为 `kimi-code/k3.2-flash`（任务记录中子代理 model 字段已核实），无其它型号漏登。
  - 许可与源码：本片文案、场景、样式、部件与配乐源码按 `GPL-3.0-or-later` 发布在公开仓库 `https://github.com/Water-Run/ft` 的本片目录 `videos/open-source-projects/dshu-android/`（本次推送后的提交号见 `git log` 与远端记录；正式登记交付时会补写对应成片哈希与精确提交号）。
  - 第三方材料：官方截图与鲸标来源及许可见 `research/MATERIALS.md`（DSHU Android 合并包 GPL-3.0-only，DeepSeek 鲸鱼轮廓 MIT，鲸标黑底为 DSHU 改动；画面引用的官方图随本片源码以原样文件附带出处与许可说明；品牌商标归权利人，仅作讲解对象展示）。字体使用仓库 `assets/fonts/`（SIL OFL 1.1，渲染为像素不内嵌字体文件），GSAP 3.13.0 运行时由 `node_modules` 加载（GreenSock Standard License，见 `docs/reference/third-party.md`），语音由 MiniMax 矩阵 TTS 服务生成（发布前请策划者按 MiniMax 服务条款确认配音使用用途）。

## 复现

```bash
# 配音请用本片矩阵脚本（依赖本机 mcode-tools 宿主授权），不要用默认 edge 的 tts.js 覆盖配音
node kit/tools/script-review.js videos/open-source-projects/dshu-android check --lang zh
.venv/Scripts/python.exe videos/open-source-projects/dshu-android/tools/tts_matrix.py
node kit/tools/audio.js   videos/open-source-projects/dshu-android --lang zh
node kit/tools/covers.js  videos/open-source-projects/dshu-android --lang zh
node kit/tools/render.js  videos/open-source-projects/dshu-android --lang zh --workers 4 --encoder auto
node kit/tools/finish.js  videos/open-source-projects/dshu-android --lang zh
node kit/tools/check.js   videos/open-source-projects/dshu-android --final
```
