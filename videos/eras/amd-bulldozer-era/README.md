# AMD No!——Bulldozer，AMD 的农机年代

## 状态

2026-12-12　准备方兼制作方。三期联审第二版，第 2 期。[中文第二稿 0988891f](review/script.zh.0988891f092292feb3dcfb88e6c954dccc0a583e66ef1f713835cd7c1a59663a.md) 共 110 句，含静默署名估时 07:19。**待 WaterRun 校对。** 本轮交付通读稿、五张关键帧、开场与片尾短试读、全长器乐试样《八路时钟》和跨期接续。未制作全片旁白和正式场景，未验收。策划指定署名 GPT-6.3-Astra。

## 简报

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

面向经历过电脑城和装机年代的观众。从 8.429 GHz 的短时纪录进入推土机，比较单线程与并行、功耗和产品定价，经过四代农机到旧金山的 Zen 工程样片。最后留下 Ryzen 的名字。 遵照三期连续的要求，以同一条街、买旗舰的钱和渲染一幅图贯穿。Go!、No! 为拟题，不作历史口号。锐龙从「电子发展史」转入本系列，沿用原项目及史料。

> 继续, 完成内容, 片单添加锐龙.
> 完成后做一个合并的HTML, 包括所有的统一设计, 配音配乐等
>
> 每集之间的起承转合处理好
>
> 文案的AI味道还是太重, 最关键的起承转合衔接不好 阅读负担大. 优化一版本, 我准备让其它模型再介入

从短暂的频率纪录讲到一台电脑要过几个夏天。高端桌面缺席的几年，接到另一组人在做的 Zen。旧金山看两台电脑画图，留下记者和新名字。

## 设计与交接

琥珀色线路、履带轮廓、FX 实物与模块分工，落到同一轮多线程成绩。 配乐《八路时钟 · 112 BPM》，沿用 M1 的五度跳进再下行。沿用已选 V1 沉稳男声。第三方照片按原许可，仅本地审片，发布前复核。事实表见 [FACTS](research/FACTS.md)，署名见 [project.json](project.json)。下一步先收校对意见，再确认各期稿本。

三期现连排在「一个电子时代」。[接稿说明](../amd-early/review/HANDOFF.md) 列有篇目、接续和复核范围。片源以本期 [script.js](src/js/script.js) 为准，改动后重导出校对稿。旁白试读由第一期 `tools/auditions.py` 取短段，V1 为 MiniMax speech-2.8-hd 的 Chinese (Mandarin)_Sincere_Adult，语速 1.04。三首原创配乐共享四音动机，按各期场次估时编排。名单只上画面。

### 本地复现

- 在各期目录用仓库环境运行 `python tools/photos.py` 和 `python tools/gen_data.py`。前者按已登记的原始哈希核对 Commons 照片。
- 下面步骤都在第一期目录 `videos/eras/amd-early/` 运行。仅导出文字用 `node tools/reading.cjs`。已有本地试读则复用，否则用 `python tools/auditions.py` 生成六段短样，需要仓库配置的语音服务。正式配音另待文案确认。
- 依次运行 `python tools/album.py`、`python tools/fonts.py`、`node tools/trilogy.cjs`、`node tools/test-collection.cjs`。使用仓库配置的浏览器、FFmpeg、Node 与 Python，字体子集另需 fonttools 和 brotli。首轮单期页和旧小样脚本留作历史。
- 各期本地入口均为 `out/audition/index.html`，页面嵌入图像、声音和字体。第一期目录下运行 `python tools/pack_review.py` 可生成文案交接包和联审包。生成物不提交。原创源码按 GPL-3.0-or-later 共享，照片、试读和字体按各自许可，见 [素材表](research/MATERIALS.md)。
