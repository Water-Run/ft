# 讲解对象的材料

讲解对象自己的视觉与声音材料，供设计取用（经验规则 F16）。每一项写明取自哪里、怎样取得、取得的日期。这里只记**材料与约束**，不写怎么用——用法由制作方在 README 的「设计」里决定（`docs/roles.md` 第 3 节）。

| 材料 | 值或文件 | 出处 | 取得方式与日期 |
|---|---|---|---|
| 标志 | | | |
| 主色、辅色 | | | |
| 字体 | | | |
| 官方部件（界面、文档里的表格、提示框等） | | | |
| 真实界面或输出的截图（已脱敏） | grep 匹配处的缺省样式：粗体红字（转义序列 `ESC[01;31m … ESC[m`） | 本机 GNU grep 3.0，`research/lab/08_grep_color.sh` → `out_08_grep_color.txt` | 2026-12-01 实测 |
| 历史文献的版面 | Thompson 1968 年论文首页（CACM 第 419 页，「Programming Techniques」栏头、标题、署名单位 Bell Telephone Laboratories）；文中的例子 `a(b\|c)*d` 与它的逆波兰式 `abc\|*·d·` | 期刊扫描本 https://www.oilshell.org/archive/Thompson-1968.pdf | 2026-12-01 读取；扫描件只作画面引用，不入库 |
| 历史文献的版面 | Kleene RM-704 封面与第 46 页 §7.1「(We would welcome any suggestions as to a more descriptive term.)」 | RAND 扫描 PDF（见 FACTS） | 2026-11-30 读取 |
| 历史文献的版面 | Unix 第 4 版 grep(1) 手册页：「grep - search a file for a pattern」，日期 `3/3/73` | TUHS 手册源文件 | 2026-12-01 读取 |

## 策划者对视觉与声音的明确要求

<!-- 原话与日期；没有就写「无」。 -->
