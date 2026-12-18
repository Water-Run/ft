# 事实出处

画面与旁白里的每一项事实都要有出处。优先级：亲手做实验取得的数据 > 源码 > 官方文档 > 其他。实验脚本与完整回显放在 `research/lab/`；这里只记结论与定位。

## 环境与版本

| 项 | 版本 | 获取方式 |
|---|---|---|
| PHP | 8.5.12 (cli)，Zend Engine v4.5.12，Zend OPcache v8.5.12（built: Oct 20 2026，Windows x64） | `php -v`，回显 `research/lab/out_00_env.txt` |
| Web 服务器 | PHP 自带的开发服务器 `php -S 127.0.0.1:8000`，工作目录 `research/lab/site` | `research/lab/30_request.ps1` 等 |
| 数据库 | SQLite 文件 `research/lab/site/shop.db`，经 PDO 访问（`php -d extension=pdo_sqlite`） | `research/lab/10_seed.php` |
| OPcache 设置 | `opcache.enable=On`、`opcache.enable_cli=Off`、`opcache.revalidate_freq=2`、`opcache.validate_timestamps=On`；php.ini 里生效的 opcache 指令 0 条，即全部是缺省值 | `php -i`，回显 `out_00_env.txt` |
| 手册 | php.net 英文手册现行页面 | 2026-12-07 读取，地址见下表 |
| 实验回显 | 2026-12-15 按电商示例整体重跑（示例由「今日菜单」改为电商系统），`out_*.txt`、`out_*.html` 均为这一天的结果 | `research/lab/` |
| 站点文件 | `site/index.php`（14 行，277 字节）、`site/help.html`（133 字节）、`site/shop.db`（3 件商品） | `research/lab/site/` |

## 对象与解释路径

一个 `.php` 文件里混着两种内容：PHP 标签之外的 HTML，和标签之内要执行的 PHP 代码。浏览器请求这个文件时，Web 服务器按后缀把它交给 PHP 解释器；解释器顺序读文件，标签外的 HTML 原样进输出，标签内的代码执行（连数据库取数据、把每件商品写成列表项），最后得到一份纯 HTML 发回浏览器（open → what → how）。因为每次请求都重新执行这段代码，运行中改代码或改数据库，下一次请求就会反映出来，不必重启服务器（edge）。PHP 源码（`ZendAccelerator.c`）在 raw.githubusercontent.com 取不到（404），OPcache 的生效时间只依据实测与配置文档。

## 逐章

### open

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| o1 | 打开的网址以 `.php` 结尾 | RFC 2606 第 3 节：example.com 保留给文档示例；实验实际请求 `http://127.0.0.1:8000/index.php`（`out_30_server.err`：`[200]: GET /index.php`） | — | 画面地址是示意，实验地址是本机 | 2026-12-15 已核 |
| o2 | 页面正常显示 | `out_30_response.txt`：`HTTP/1.1 200 OK`、`Content-type: text/html; charset=UTF-8`；响应体 `out_30_body.html`（10 行，198 字节） | 命令行 `php index.php` 的输出与响应体逐字节相同（`out_50_compare.txt`：`body equals cli output: True`） | PHP 8.5.12 | 2026-12-15 已核 |
| o2 | 查看源代码，找不到一行 PHP | `out_50_compare.txt`：`source <?php count: 1`、`body <?php count: 0` | — | 同上 | 2026-12-15 已核 |
| o2 注解 | 画面注解：PHP 是一种程序语言；全称是 PHP: Hypertext Preprocessor | php.net `introduction.php`：「PHP (recursive acronym for PHP: Hypertext Preprocessor) is a widely-used open source general-purpose scripting language…」 https://www.php.net/manual/en/introduction.php | 与 w1 同一句出处 | 手册现行页面；「程序语言」与 w1 用同一个词 | 2026-12-07 已核（全称）；2026-12-15 已核（程序语言） |
| o3、oT | 片名与「120 秒」 | `videos/catalog.json` 的标题；`videos/in-seconds/README.md` 的定长约定 | — | — | 2026-12-07 已核 |

### what

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| w1 | PHP 是一种程序语言，主要在服务器上运行 | php.net `introduction.php`：「PHP is a widely-used open source general-purpose scripting language that is especially suited for web development and can be embedded into HTML.」；同页 What can PHP do?：「PHP is mainly focused on server-side scripting」 | 实验：代码在服务器进程里执行，响应体里没有 PHP（`out_50_compare.txt`） | 旁白把「脚本语言」说成「程序语言」，并用「主要」限定服务器场景：PHP 也能在命令行运行（`out_20_cli.txt`） | 2026-12-15 已核 |
| w1 画面 | 服务器里有一个文件 `index.php` | `research/lab/site/index.php` | — | — | 2026-12-15 已核 |
| w2 | `.php` 文件里，HTML 和 PHP 代码写在一起 | php.net `language.basic-syntax.phpmode.php`：「Everything outside of a pair of opening and closing tags is ignored by the PHP parser which allows PHP files to have mixed content.」 https://www.php.net/manual/en/language.basic-syntax.phpmode.php | 实验：源文件 14 行，第 1–6、14 行是 HTML，第 7–13 行是 PHP（`out_50_compare.txt`） | PHP 8.5.12 | 2026-12-15 已核 |
| w2 注解 | HTML 是标记语言，浏览器直接显示 | MDN「HTML: Creating the content」：「HTML is a markup language consisting of a series of elements used to wrap (or enclose) text content to define its structure and cause it to behave in a certain way.」「This HTML will render as follows in a web browser」；MDN `/Web/HTML` 页面标题「HTML: HyperText Markup Language」 https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content | — | MDN 现行页面 | 2026-12-07 已核 |
| w3 | HTML 与 PHP 代码之间，用一对 PHP 标签隔开 | 同上 `language.basic-syntax.phpmode.php` | 实验：源文件里 `<?php` 与 `?>` 各 1 处（`out_50_compare.txt`） | PHP 8.5.12 | 2026-12-15 已核 |
| w3 注解 | `<?php` 是开始标签，`?>` 是结束标签 | 同上 `language.basic-syntax.phpmode.php` 的说明与示例 | — | 手册现行页面 | 2026-12-07 已核 |
| w4 | 浏览器拿到的并不是这个文件（文件里的 PHP 代码要在服务器上执行） | `out_50_compare.txt`：源文件 14 行 277 字节，响应体 10 行 198 字节 | — | PHP 8.5.12 | 2026-12-15 已核 |

### how

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| h1 | 浏览器向服务器要这个文件 | `out_30_server.err`：`[200]: GET /index.php` | — | PHP 8.5.12 | 2026-12-15 已核 |
| h2 | Web 服务器看到 .php 后缀，就把它交给 PHP 解释器 | php.net `tutorial.firstpage.php`：「The server finds out that this file needs to be interpreted by PHP because you used the ".php" extension, which the server is configured to pass on to PHP.」 https://www.php.net/manual/en/tutorial.firstpage.php | 实验：响应头 `X-Powered-By: PHP/8.5.12`（`out_30_response.txt`） | 手册讲的是「服务器被配置成把 .php 交给 PHP」；片中的分拣是缺省配置的示意 | 2026-12-15 已核 |
| h2 注解 | 画面注解：解释器是执行 PHP 代码的程序；本机是 PHP 8.5.12 | php.net `tutorial.firstpage.php`：「this file needs to be interpreted by PHP」 https://www.php.net/manual/en/tutorial.firstpage.php （2026-12-17 复核，页面原文仍在）；实验：PHP 块的代码执行后得到响应体第 7–9 行（`out_30_body.html`）；版本见 `out_00_env.txt` | — | 「执行 PHP 代码的程序」是自拟的通俗定义，依据是手册的「interpreted by PHP」与实验结果；PHP 8.5.12 | 2026-12-17 已核 |
| h3 | 后缀是 .html 时，服务器原样发回（旁白承接上一句的主语） | 实验：`help.html` 133 字节，响应体 133 字节，SHA-256 相同（`out_32_static_compare.txt`） | php.net `features.commandline.webserver.php`：「the requested resource is returned as-is」「Standard MIME types are returned for files with extensions: … .htm, .html …」 https://www.php.net/manual/en/features.commandline.webserver.php | PHP 自带服务器；别的服务器可以把别的后缀也配置成交给 PHP，片中不展开 | 2026-12-15 已核 |
| h3 画面 | 133 字节进，133 字节出 | `out_32_static_compare.txt` | — | PHP 8.5.12 | 2026-12-15 已核 |
| h4 | 解释器拿到文件，从上往下读 | 实验：响应体的行序与源文件一致（`out_30_body.html` 对照 `site/index.php`） | php.net `language.basic-syntax.phpmode.php`：标签之外的内容原样通过 | 「从上往下」是对顺序执行的通俗说法 | 2026-12-15 已核 |
| h5 | HTML 部分，原样抄进输出 | `out_50_compare.txt`；`tools/gen_data.py` 的断言 `output[:6] == source[:6]` | 同上手册 | PHP 8.5.12 | 2026-12-15 已核 |
| h6 | 读到 PHP 标签，就执行里面的代码 | php.net `language.basic-syntax.phpmode.php` | 实验：响应体第 7–9 行是执行结果（`out_30_body.html`） | PHP 8.5.12 | 2026-12-15 已核 |
| h7 | 第一行代码先连上数据库，取出三件商品 | 源文件第 8–9 行：`new PDO('sqlite:shop.db')`、`query('SELECT * FROM goods')` | 实验 `out_10_seed.txt`：保温杯 59、帆布包 79、充电宝 99 | PHP 8.5.12 | 2026-12-15 已核 |
| h7 注解 | 画面注解：数据库是存放数据的文件 shop.db | 源文件第 8 行的 DSN `sqlite:shop.db`；`research/lab/site/shop.db` 是实验用的数据库文件（`10_seed.php` 建库）；`out_00_env.txt`：`PDO drivers: sqlite` | — | 本机这个库是 SQLite 文件；画面只说「存放数据的文件」，不引入 SQLite 这个名词 | 2026-12-15 已核 |
| h8 | 接着把每件商品写成一个列表项 | 源文件第 10–12 行：`foreach … echo "<li>…</li>"` | `out_50_compare.txt`：`body li` 三行 | PHP 8.5.12 | 2026-12-15 已核 |
| h9 | 读完，得到十行 HTML | `out_50_compare.txt`：`body lines: 10`，198 字节 | — | PHP 8.5.12 | 2026-12-15 已核 |
| h9b | 里面没有一行 PHP | `out_50_compare.txt`：`body <?php count: 0` | — | PHP 8.5.12 | 2026-12-15 已核 |
| h10 | 这份 HTML 发回浏览器，浏览器把它画成页面 | `out_30_response.txt` | — | PHP 8.5.12 | 2026-12-15 已核 |

### edge

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| e1 | 这样的过程，每来一次请求就重新来一遍（代码重新执行） | php.net `book.opcache.php`：「OPcache improves PHP performance by storing precompiled script bytecode in shared memory, thereby removing the need for PHP to load and parse scripts on each request.」 https://www.php.net/manual/en/book.opcache.php | 实验 `70_three_requests.ps1`：同一个服务器进程（PID 207936）处理三次请求，第三次响应反映第二次之后改过的数据（`out_70_times.txt`、`out_70_3.html`） | 旁白说的是整段过程重来一遍，包含代码重新执行；编译结果可以由 OPcache 缓存，所以不是每次都重新编译 | 2026-12-15 已核 |
| e2 | 改一行代码，不用重启服务器 | 实验 `60_hot_update.ps1`：改 `index.php` 第 5 行后不重启，两次请求前后 PID 相同、`server exited: False`（`out_60_default_wait2500.txt`） | `out_70_times.txt`：三次请求全程 PID 207936 | PHP 8.5.12 缺省设置 | 2026-12-15 已核 |
| e2 画面 | 改的是第 5 行：`<h1>商品列表</h1>` → `<h1>商品列表 · 促销</h1>` | `70_three_requests.ps1`、`60_hot_update.ps1` 里的 `$edited` | `out_70_2.html` | PHP 8.5.12 | 2026-12-15 已核 |
| e2 画面 | 服务器进程号 207936 | `out_70_times.txt` | — | 本机这一次实验的进程号 | 2026-12-15 已核 |
| e3 | 等上两三秒，刷新页面，就是新的 | 实验 `62_boundary.ps1`：改完到请求间隔 1.57 秒仍是旧代码，2.25、2.86、3.26 秒是新代码（`out_62_boundary.txt`）；`60_hot_update.ps1`：等 0 秒仍是旧代码，等 2.5 秒是新代码（`out_60_default_nowait.txt`、`out_60_default_wait2500.txt`） | php.net `opcache.configuration.php`：`opcache.revalidate_freq`「How often to check script timestamps for updates, in seconds. 0 will result in OPcache checking for updates on every request.」；`opcache.validate_timestamps`「If enabled, OPcache will check for updated scripts every opcache.revalidate_freq seconds.」 https://www.php.net/manual/en/opcache.configuration.php | PHP 8.5.12 缺省设置；关掉 OPcache 或把 revalidate_freq 设为 0 时立即生效（`out_60_freq0.txt`）；`validate_timestamps=Off` 时须重启 | 2026-12-15 已核 |
| e3 画面 | PHP 缺省每 2 秒检查一次改动 | `out_00_env.txt`：`opcache.revalidate_freq => 2 => 2`，php.ini 中生效的 opcache 指令 0 条 | 同上手册 | 「缺省」指本机 PHP 8.5.12 的缺省值 | 2026-12-15 已核 |
| e4 | 数据库里加一件商品，页面同样跟着变 | 实验 `40_update.php`：`UPDATE goods SET price = 49 WHERE name = '保温杯'`、`INSERT INTO goods … ('耳机', 199)`；`out_70_3.html`：4 个列表项，保温杯 49 | — | 旁白只说「加一件商品」；同一次改动里还有价格 59 → 49，画面照实显示 | 2026-12-15 已核 |
| e5 | 三次请求，浏览器收到的都只有 HTML | `out_71_count_tags.txt`：三次响应里 `<?php`、`?>` 各 0 处；10、10、11 行 | — | 说的是本片这个页面；PHP 也可以输出图片、JSON 等别的内容，片中不展开 | 2026-12-15 已核 |

### end

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| c1、c2 | PHP 不在浏览器里画页面；它在服务器上，把 HTML 算出来；那几行代码一直都在（服务器上） | 以上各章的出处汇总；`out_50_compare.txt`：源文件 `<?php` 1 处、响应体 0 处，源文件始终留在服务器上 | — | PHP 8.5.12 | 2026-12-15 已核 |

### 片尾与封面

| 句号或位置 | 陈述 | 原始出处与定位 | 独立印证 | 适用版本、环境与截至日期 | 核查日期与状态 |
|---|---|---|---|---|---|
| 片尾名单 | 策划、参与模型与分工、仓库地址与许可 | `project.json` 的 `credits`、`license` | — | — | 2026-12-07 已核 |
| 封面 | 秒数、标题、代码行 | `videos/catalog.json`；`src/js/data.js`（由 `tools/gen_data.py` 生成） | — | — | 2026-12-07 已核 |

## 取证中发现、没有进入成片的事实

- `opcache.enable_cli=Off`，但内置服务器（cli-server）下 OPcache 已启用（`out_61_probe.txt`）。
- `opcache.revalidate_freq=0` 时改完立即生效（`out_60_freq0.txt`）。
- `opcache.validate_timestamps=Off` 时须手动重置或重启（手册 `opcache.configuration.php`）。
- 响应头里有 `X-Powered-By: PHP/8.5.12`（`out_30_response.txt`）。
- 命令行 `php index.php` 的输出与 Web 响应逐字节相同（`out_50_compare.txt`）。
- 内置服务器是单进程、单线程的，只适合开发（手册 `features.commandline.webserver.php`）。
- 第二次请求的响应体是 208 字节、第三次是 232 字节（`out_71_count_tags.txt`）。

## 复核

成片出来之后对事实做的复核（2026-12-18，v5 正式片）。

| 项 | 范围 | 依据 | 结论 |
|---|---|---|---|
| 旁白 25 句 | 第三稿全文 | 本表各行；`research/lab/out_*.txt` | 逐句对出处，没有发现与出处冲突的陈述 |
| 画面文字、注解与读数 | 六个场景、片名卡、片尾、两版封面 | 本表各行；成片抽帧 | `index.php` 14 行 277 字节、输出 10 行 198 字节、`help.html` 133 字节、三件商品、进程号 207936、PHP 8.5.12、「缺省每 2 秒」与实验回显一致；注解三处改写（o2、h2、h7）的依据行已更新 |
| 官方页面 | php.net 首页、手册 Introduction 页 | 2026-12-18 实际渲染截图 | 手册「What is PHP?」原文与 w1 引文一致；现行官方页面的标志是白色字样，没有出现 `#777BB3`，本片主色取自 PHP 标志的紫色（见 README「设计」） |
| 画面上的名称与地址 | 成片、字幕、封面、源码 | F07 文字核对 | 只有 `example.com/index.php`（保留的示例域名）、`index.php`、`help.html`、`shop.db`、版本号、进程号与仓库地址；没有个人目录、主机名、内网地址 |
| 读音 | h2 的「Web」 | 音频理解模型盲听 | 多次被听成「外部 / 微步 / 微博 / 微波」，字幕与画面标注都是「Web 服务器」；留策划者听辨，不属于事实 |

更正：`review/NOTES.md` 术语表的「数据库」行原写「shop.db · SQLite」，与源码不符，已改为「数据库：存放数据的文件 shop.db」。

没有做的：没有人耳或正常速度连续观看；MiniMax speech-2.8-hd 的使用条款未核。
