# AMD Yes! 锐龙年代的AMD

## 状态

2026-12-12　制作方。第 3 期有声预览 R4 入口为 `out/zh/preview-r4.html`，与同名 MP4 一起使用，约 07:27。文案沿用[中文第二稿更名版 0d736983](review/script.zh.0d736983443b22092585ca6aa53c4818e97dc3babac3924cb988567ab4607bdf.md)，正文、句号、章节、配音与时间线均未改。R4 由 Claude Opus 5.5 做全片审查与画面修订：2017 年店头改为 TSUKUMO eX.，1999 年回忆改用第一期同一家 TWO-TOP 的门面，三轮游戏对比和 5800X3D 的两项测试改成随旁白跑完的帧数条，片尾名单列出全部参与模型。逐项见[校对记录](review/NOTES.md)。待 WaterRun 审片反馈，未登记正式验收或发布。制作署名 GPT-6.3-Astra（史料核对、文案、视觉设计、配乐、联审页、动画、混音）与 Claude Opus 5.5（全片审查、画面与动画修订、预览）。

## 简报

策划 2026-12-12 指定三个片名，感叹号后保留一个半角空格。

> 片名改成:
> AMD Go! 恐龙年代的AMD
> AMD No! 农机年代的AMD
> AMD Yes! 锐龙年代的AMD

本期片头、片尾和审片页均以 `project.json` 中的片名为准。技术名称与年份保留在片头的年代说明里。原预览 R2 和原轮次批注仍可从 `out/zh/preview-r2.html` 回看。

> 推送 然后开发后两期预览, 每完成一期推送一次, 然后下一期
>
> 确认农机和锐龙两期，依次制作推送
>
> 完成锐龙Preview后, 推送, 收尾暂停

已核对上一期推送到 c2dd9ae 后再制作本期。按策划要求推送本期后暂停，保留各期本地审片页、MP4 与重建所用缓存，待下一次审片意见。

策划 2026-12-12 原话

> 后面的部分太多啦, 别忘记了系列有三期:
> AMD的恐龙年代
> AMD的农机年代
> AMD Yes!--Ryzen, AMD的锐龙年代
>
> 三期连续的. 这样吧, 你直接整好这三期的连续视觉 配乐和文案吧.
>
> 标题也改一下吧, 每个都参考第三个
>
> 在下一个节点先收尾暂停打包推送吧, 额度不是很多

面向经历过电脑城和装机年代的观众。从锐龙开售时的主板短缺讲到小芯片、三级缓存、五年前的主板升级与 AM5。2024 年的秋叶原回到第一期那扇门。 遵照三期连续的要求，以同一条街、买旗舰的钱和渲染一幅图贯穿。Go!、No! 为拟题，不作历史口号。锐龙从「电子发展史」转入本系列，沿用原项目及史料。

> 继续, 完成内容, 片单添加锐龙.
> 完成后做一个合并的HTML, 包括所有的统一设计, 配音配乐等
>
> 每集之间的起承转合处理好
>
> 文案的AI味道还是太重, 最关键的起承转合衔接不好 阅读负担大. 优化一版本, 我准备让其它模型再介入

把初版的前后跳年删掉。东京发售接施劳特独立复测，主板旧事留到 2022 年再回收。最后一幕与第一期开头在同一条街。

## 设计与交接

深靛色基板、橙色叠层、实物裸片和堆叠缓存剖面。 配乐《雨后开门 · 72 BPM》，沿用 M1 的五度跳进再下行。沿用已选 V1 沉稳男声。第三方照片按原许可，仅本地审片，发布前复核。事实表见 [FACTS](research/FACTS.md)，署名见 [project.json](project.json)。已按实测语长重编配乐。

三期现连排在「一个电子时代」。[接稿说明](../amd-early/review/HANDOFF.md) 列有篇目、接续和复核范围。片源以本期 [script.js](src/js/script.js) 为准，改动后重导出校对稿。旁白试读由第一期 `tools/auditions.py` 取短段，V1 为 MiniMax speech-2.8-hd 的 Chinese (Mandarin)_Sincere_Adult，语速 1.04。三首原创配乐共享四音动机，按各期场次估时编排。名单只上画面。

### 本期有声预览

锐龙的名字从第二期带过来，雨后的街道和买不到主板的购物袋形成开头。实物照片进入 3900X 的封装细节。两个 16 MB 与一块 32 MB 的区别由同一组核心示意，接下来从侧面看新增缓存。五年后重新开机的主板回应那只购物袋，最后一段回到第一期的三位顾客。

[时间线](src/js/sequence.js)登记开场、六章、尾声、无旁白名单与合成音效。[场景](src/js/story.js)控制镜头内物体。[部件](src/js/parts.js)与[丝印工具](src/js/press.js)锁定本片版本。

在本片目录运行 `python tools/photos.py`、`python tools/gen_data.py` 和 `node tools/prepare-film.cjs` 准备本地素材。按需用 `node ../../../kit/tools/tts.js . --lang zh` 重建本地旁白缓存，限频时设置 `LVS_TTS_JOBS=1`。运行 `python tools/voice-levels.py` 检查异常电平，再用实际声音复核。按仓库流程执行 scan、readable 和 overlap。

运行 `node ../../../kit/tools/preview.js . --mix --lang zh --round r3 --scale 0.5 --fps 24 --gpu 1 --encoder auto --workers 4 --cq 23 --crf 19`。保留 `out/zh/preview-r3.html` 和同名 MP4 在同目录，再运行 `node ../../../kit/tests/screening.js . --lang zh --round r3`。审片用[统一流程](../../../docs/reference/tools.md#逐帧审片)，本机保存标记与截图。新一轮更换轮次号。

### 联审页历史复现

- 在各期目录用仓库环境运行 `python tools/photos.py` 和 `python tools/gen_data.py`。前者按已登记的原始哈希核对 Commons 照片。
- 下面步骤都在第一期目录 `videos/eras/amd-early/` 运行。仅导出文字用 `node tools/reading.cjs`。已有本地试读则复用，否则用 `python tools/auditions.py` 生成六段短样，需要仓库配置的语音服务。正式配音另待文案确认。
- 依次运行 `python tools/album.py`、`python tools/fonts.py`、`node tools/trilogy.cjs`、`node tools/test-collection.cjs`。使用仓库配置的浏览器、FFmpeg、Node 与 Python，字体子集另需 fonttools 和 brotli。首轮单期页和旧小样脚本留作历史。
- 各期本地入口均为 `out/audition/index.html`，页面嵌入图像、声音和字体。第一期目录下运行 `python tools/pack_review.py` 可生成文案交接包和联审包。生成物不提交。原创源码按 GPL-3.0-or-later 共享，照片、试读和字体按各自许可，见 [素材表](research/MATERIALS.md)。
