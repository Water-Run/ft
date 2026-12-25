# 讲解对象的视觉与声音材料

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| DSHU 标志与鲸鱼路径 | 黑底 `#1c202b → #080a0f`、白鲸，路径 `src/js/whale.js`，原 SVG `src/design/assets/dshu-icon.svg` | `Water-Run/deepseek-harness-uncensored` `apps/desktop/resources/icon.svg`（GPL-3.0-or-later；鲸鱼图形商标归深度求索） | 本地仓库，2026-12-25 |
| DSH 原版标志 | 白底 `#FBFBFB`、深鲸，`src/design/assets/dsh-icon.svg` | `deepseek-ai/deepseek-harness` `apps/desktop/resources/icon.svg`（MIT；商标归深度求索） | 同上，2026-12-25 |
| 模式主题色 | 缺省 `#2563EB`、网安 `#DC2626`、逆向 `#15803D`、写作 `#A16207`（标记色 `#f2b200`） | DSHU README 模式表与 `docs/assets/dshu/swatch-*.svg` | 本地仓库，2026-12-25 |
| 真实界面截图与动图参照 | `installer.webp`、`uninstaller.webp`、`startup.webp`、`update-center.webp`、`about.webp`、`balance.webp`、`mode-settings.webp`、`model-source-badge.webp`、`model-source-notice.webp`、`materials-writing.webp` | `Water-Run/deepseek-harness-uncensored` `docs/assets/dshu/`（`v2026.12.25.0`） | 查阅关键帧并按代码 1:1 重绘（不直接嵌入截图），2026-12-25 / 12-26 |
| 真实安装器 / 卸载器 / 欢迎页 / 更新中心源码 | `apps/desktop/installer/{ink.h,brand.h,ui.h,uninstaller-ui.h}`、`apps/desktop/scripts/render-installer-animation.ts`、`packages/client/ui-settings-models/src/client/{ink-motion.ts,ink-flow.ts,WelcomeNotice.tsx,WelcomeNotice.module.css}`、`packages/client/ui-theme/src/styles/onboarding.css`、`apps/desktop/renderer/{update-card.css,update-center.css}` | `Water-Run/deepseek-harness-uncensored`（`v2026.12.25.0`，GPL-3.0-or-later） | 1:1 移植动画数学与样式到 `src/js/ink_real.js` 与 `s4_install_update.js`，2026-12-26 |
| Water-Run 公开头像 | `src/design/assets/water-run-avatar.jpg` | `github.com/Water-Run.png`（策划者本人公开头像） | 沿用首发片已获授权素材，2026-12-25 |
| GitHub / Linux / Windows / Apple 矢量标志 | 内联 SVG 于 `src/js/parts.js` | simple-icons（CC0，商标归各自权利人）；Windows 11 四方块按形状绘制 | 2026-12-25 |
| 配乐风格参照 | 112 BPM，E 小调（`Em9 → Cmaj9 → D6/9 → Bm7`），电子空灵「流明」音色 | 策划者 2026-12-25 明确要求沿用首发片配乐风格；程序合成重写于 `tools/music.py` | 2026-12-25 |
