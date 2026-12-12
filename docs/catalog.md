# 片单入口

在[视频片单](../videos/README.md)查看各片的进度和下一步，在 [Credit 盘点](../videos/CREDITS.md)查找参与者和分工。

更改选题或系列归属时，按[系列说明](guides/series.md)维护 [videos/catalog.json](../videos/catalog.json)。制作阶段、下一步和署名由各片的 `project.json` 提供。

修改源文件后，在仓库根目录运行 `npm run catalog`，再运行 `npm run check:repo` 验证生成结果。
