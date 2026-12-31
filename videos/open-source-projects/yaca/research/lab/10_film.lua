--[[
Author: Claude Opus 5.6
Date: 2026-12-31
File: 10_film.lua
Description: 在 Windows Server 2008 SP2 的私有桌面上走一遍片子要用的全部操作，由 10_record_film.py 整屏录制（1366 × 768）。
  同一场可录多遍：场次名后面加数字，如 task2。标着 real 的场次用真实模型：yaca 连本机回环 18183，经隧道到 Mac Studio 上的 oMLX（Qwen3.8-Flash-Next），答复不预置、不改写。
  其余场次只操作界面，不产生模型答复。样例文件是合成的。每次点击前记下控件的屏幕坐标，画面里的指针按它走。
  用法：build\host\lua.exe test\ft_film.lua <仓库副本> <录制目录> <素材目录> <场次>
]]
local root, output, extras, which = arg[1], arg[2], arg[3], arg[4]
package.path = root .. "\\src\\?.lua;" .. root .. "\\?.lua;" .. package.path
local driver = require("yaca.test")
repeat local armed = io.open(output .. "\\armed", "rb") if armed then armed:close() else driver.wait(50) end until armed
driver.isolate(root)
arg = { root .. "\\build\\out\\yaca.exe" }
local f = require("test.fixture")
local native, util, fsx, sessions, i18n = require("yaca.native"), require("yaca.util"), require("yaca.fsx"), require("yaca.sessions"), require("yaca.i18n")
i18n.choose("zh", 0)
local t, op = i18n.t, f.op
local MODEL = "Qwen3.8-Flash-Next-oQ8e-mtp"
local workspace = "C:\\Work\\Logs"
local marks, start = assert(io.open(output .. "\\marks.txt", "wb")), native.now_ms()
marks:write("tick ", start, "\n") -- 与录制器共用系统启动以来的毫秒数，合成时据此对齐
local function clock() return (native.now_ms() - start) & 0xffffffff end
local function mark(name, control, dx, dy)
    local at = ""
    if control then local l, tp, r, b = op(control, "bounds") at = (" %d %d %d %d"):format(l, tp, r, b) end
    marks:write(clock(), " ", name, at, "\n") marks:flush()
end
local function put(name, bytes)
    local path = util.join(workspace, name)
    local parent = util.dirname(path)
    if not native.fs_stat(parent) then assert(fsx.mkdirs(parent)) end
    assert(native.fs_write(path, bytes, true))
end
local function extra(name) return assert(native.fs_read(util.join(extras, name))) end
local function pieces(text, size)
    local out, count, from = {}, 0, 1
    for position in utf8.codes(text) do count = count + 1 if count > size then out[#out + 1] = text:sub(from, position - 1) from, count = position, 1 end end
    out[#out + 1] = text:sub(from) return out
end
-- 指针先到，停一下，再点
local function click(parent, caption, index, name)
    local id = f.control(parent, "Button", caption, index)
    f.until_ready(function() return op(id, "enabled") == 1 end, caption)
    mark("go " .. (name or caption), id) f.wait(750) mark("click " .. (name or caption), id)
    assert(op(id, "click") == 1) f.wait(200) return id
end
local function type_in(edit, text, size, gap)
    mark("type", edit) local typed = ""
    for _, part in ipairs(pieces(text, size or 2)) do typed = typed .. part op(edit, "text", typed) f.wait(gap or 85) end
    mark("typed", edit)
end
local function choose(combo, n, name) mark("go " .. name, combo) f.wait(500) mark("choose " .. name, combo) op(combo, "choose", n) end
-- 模型要执行操作时停下来等确认：打开「详情」读全文。Lua 脚本只有不写文件、不起进程、不联网才允许，命令一律拒绝；每次的全文和决定都记下来
local FORBID = { "remove", "rename", "write", "execute", "popen", "delete", "mkdir", "copy", "move", "http", "net%.", "shell", "win%.", "%f[%w]run%f[%W]", "['\"][wa]b?%+?['\"]" }
local function decide(main)
    local card = f.find(main, "YacaWindow", t("approval_title")) if not card then return end
    -- Std 会先自动审批：放行了卡片自己消失，拿不准才留下来等人
    local more = nil
    f.until_ready(function()
        if not op(card, "exists") or not f.find(main, "YacaWindow", t("approval_title")) then return true end
        more = f.find(card, "Button", t("approval_detail")) return more and op(more, "enabled") == 1
    end, "approval settled", 60000)
    if not more or not op(card, "exists") then mark("approved by review") return end
    if not pcall(mark, "approval", card) then mark("approved by review") return end f.wait(2600)
    if not op(card, "exists") then mark("approved by review") return end
    mark("go detail", more) f.wait(700) mark("click detail", more) op(more, "click")
    local box = f.control(nil, nil, t("approval_title_full")) f.wait(500) local text = op(f.rich(box), "text") mark("detail", box) f.wait(2600)
    op(f.control(box, "Button", t("close")), "click") f.wait(700)
    local caption = {} for _, c in ipairs(op(card, "children")) do local ok, w = pcall(op, c, "text") if ok and w ~= "" then caption[#caption + 1] = w end end
    local lua, safe = (caption[1] or ""):find("Lua", 1, true) ~= nil, true
    for _, word in ipairs(FORBID) do if text:lower():find(word) then safe = false marks:write("  blocked by ", word, "\n") end end
    local yes = lua and safe
    marks:write("  approval ", yes and "ALLOW " or "DENY ", table.concat(caption, " | "):gsub("[\r\n]+", " "), "\n---\n", text, "\n---\n")
    local id = f.control(card, "Button", t(yes and "allow" or "deny")) mark("go " .. (yes and "allow" or "deny"), id) f.wait(750) mark("click " .. (yes and "allow" or "deny"), id) op(id, "click")
    f.until_ready(function() return not driver.op(card, "exists") or not f.find(main, "YacaWindow", t("approval_title")) end, "approval closed", 15000)
end
-- 等真实模型这一轮答完：停止按钮消失。途中的确认交给 decide
local function idle(main, limit)
    f.until_ready(function() return f.find(main, "Button", t("stop")) end, "task started", 20000)
    f.until_ready(function() decide(main) return not f.find(main, "Button", t("stop")) end, "task finished", limit or 200000)
    local body = f.find(main, "RICHEDIT50W") or f.find(main, "RichEdit20W") if body then marks:write("=== transcript\n", op(body, "text"), "\n===\n") end
end
local function ask(main, text) type_in(f.control(main, "Edit"), text) f.wait(350) click(main, t("send"), nil, "send") end
local function open(place, data, o, ...)
    f.configure(data, o.port, "openai", "zh", (o.real and ("[Connection.1]\r\nProtocol=openai\r\nName=" .. MODEL .. "\r\nEndpoint=http://127.0.0.1:18183/v1/chat/completions\r\n") or "")
        .. "[Agent]\r\nDefaultMode=" .. (o.mode or "Std") .. "\r\nConfirmYolo=0\r\n" .. (o.extra or ""))
    local ini = util.join(data, "config.ini")
    local text = assert(native.fs_read(ini)):gsub("Animate=0", "Animate=1"):gsub("(%[Interface%]\r?\n)", "%1Navigation=" .. (o.nav and 1 or 0) .. "\r\nTextScale=" .. (o.scale or 100) .. "\r\n")
    assert(native.fs_write(ini, text))
    assert(sessions.register(data, workspace))
    if o.chats then o.chats(data) end
    f.start(place, ...)
    local main = f.control(nil, nil) mark("open", main) f.wait(o.settle or 2200) return main
end
local function close(main) mark("end") f.wait(300) op(main, "close") f.exit(0) end

local LOG = "08:30:00  INFO   Backup started\r\n08:30:04  ERROR  Access denied: D:\\Archive\\orders.zip\r\n08:30:05  INFO   Backup stopped\r\n"
local fails = { [3] = 1, [4] = 2, [9] = 1, [13] = 3, [17] = 1, [18] = 1, [24] = 2, [27] = 1 }
local function month()
    local out = {}
    for d = 1, 30 do
        local day = ("2026-11-%02d"):format(d)
        out[#out + 1] = day .. " 08:30:00  INFO   Backup started"
        for i = 1, fails[d] or 0 do out[#out + 1] = ("%s 08:%02d:04  ERROR  Access denied: D:\\Archive\\orders.zip"):format(day, 25 + i * 5) end
        out[#out + 1] = day .. " 08:41:05  INFO   Backup stopped"
    end
    return table.concat(out, "\r\n") .. "\r\n"
end
local function server()
    local out, what = {}, { "INFO   Request GET /report 200", "INFO   Request GET /orders 200", "INFO   Cache refreshed", "INFO   Request POST /login 302", "WARN   Slow query 1.2 s" }
    for i = 1, 30000 do out[i] = ("2026-11-%02d %02d:%02d:%02d  %s"):format(1 + i // 1001, i // 42 % 24, i // 7 % 60, i * 8 % 60, i % 3000 == 1711 and "ERROR  Access denied: D:\\Archive\\orders.zip" or what[i * 7 % 23 % 5 + 1]) end
    return table.concat(out, "\r\n") .. "\r\n"
end
local subjects = { "记录每日备份的时间表", "备份失败时保留日志", "归档目录换到 D 盘", "压缩前先检查剩余空间", "日志改用统一的时间格式", "列出失败的备份操作", "周日的备份推迟一小时", "修正闰年的日期计算", "备份前先停一下报表服务", "补上归档目录的说明", "统计每天的失败次数", "计划任务改用专门的账号" }
local function repository()
    local function object(kind, text)
        local raw = kind .. " " .. #text .. "\0" .. text
        local digest = native.script_digest("sha1", raw) local id = util.hex(digest):lower()
        put(".git\\objects\\" .. id:sub(1, 2) .. "\\" .. id:sub(3), native.script_deflate(raw, "zlib", 6)) return id, digest
    end
    put(".git\\HEAD", "ref: refs/heads/main\n")
    local _, blob = object("blob", LOG) local tree, parent = object("tree", "100644 backup.log\0" .. blob), ""
    for i, subject in ipairs(subjects) do
        local who = "Sample <sample@example.invalid> " .. (1795500000 + i * 141300) .. " +0800\n"
        parent = "parent " .. object("commit", "tree " .. tree .. "\n" .. parent .. "author " .. who .. "committer " .. who .. "\n" .. subject .. "\n") .. "\n"
    end
    put(".git\\refs\\heads\\main", parent:sub(8))
end

local S = {}
-- 上手：没有连接的新装状态，点「连接模型」，DeepSeek 预设，选型号，填密钥，三种保存方式
function S.connect(place, data)
    local main = open(place, data, {}, workspace)
    click(main, t("connect"), nil, "connect")
    click(f.control(main, nil, t("connections")), t("add_connection"), nil, "add")
    local page = f.control(main, nil, t("add_model")) f.wait(1700)
    mark("picker", page) click(page, "DeepSeek")
    local form = f.control(nil, nil, t("settings_title")) f.wait(1600) mark("form", form)
    local model = f.control(form, "ComboBox") mark("model", model)
    for i = 1, op(model, "choices") do marks:write("  option ", i, " ", op(model, "option", i), "\n") end
    choose(model, 1, "model") f.wait(900)
    local edits = {} for i = 1, 6 do local e = f.find(form, "Edit", nil, i) if e then edits[#edits + 1] = e mark("edit" .. i .. (op(e, "masked") ~= 0 and " masked" or ""), e) end end
    for _, e in ipairs(edits) do if op(e, "masked") ~= 0 then type_in(e, "sk-0000000000000000", 1, 60) break end end
    f.wait(500)
    local keep = f.control(form, "ComboBox", nil, 2)
    for i = 1, op(keep, "choices") do marks:write("  option ", i, " ", op(keep, "option", i), "\n") end
    for _, i in ipairs({ 1, 2, 3 }) do choose(keep, i, "store" .. i) f.wait(2600) end
    f.wait(800) close(main)
end
-- 内网自己部署的模型：自定义服务，测试连接和保存都是真的
function S.custom(place, data)
    local main = open(place, data, {}, workspace)
    click(main, t("connect"), nil, "connect")
    click(f.control(main, nil, t("connections")), t("add_connection"), nil, "add")
    local page = f.control(main, nil, t("add_model")) f.wait(900)
    click(page, t("custom_service"), nil, "custom")
    local form = f.control(nil, nil, t("settings_title")) f.wait(1200) mark("form", form)
    for i = 1, 6 do local e = f.find(form, "Edit", nil, i) if e then mark("edit" .. i, e) end end
    for _, c in ipairs(op(form, "children")) do local a, k = pcall(op, c, "class") local b, w = pcall(op, c, "text") if a and b then marks:write("  child ", k, " ", (w:gsub("[\r\n]+", " ")), "\n") end end
    type_in(f.control(form, "Edit"), "http://127.0.0.1:18183/v1/chat/completions", 3, 45) f.wait(300)
    type_in(f.control(form, "Edit", nil, 2), MODEL, 2, 45) f.wait(500)
    click(form, t("test"), nil, "test") f.wait(9000)
    click(form, t("save"), nil, "save") f.wait(2500) close(main)
end
function S.modes(place, data)
    local main = open(place, data, { real = true }, workspace)
    for _, name in ipairs({ "Std", "Readonly", "Yolo", "User", "Std" }) do click(main, name) f.wait(1900) end
    close(main)
end
-- 备份为什么失败：真实模型读三行日志
function S.task(place, data)
    local main = open(place, data, { real = true, scale = 115, settle = 3200 }, workspace)
    ask(main, "备份为什么失败了？") idle(main) mark("done") f.wait(1500)
    for i = 1, 14 do op(f.rich(main), "wheel", 120) mark("up" .. i) f.wait(420) end f.wait(1500) close(main)
end
-- 每天失败几次、三万行的日志：真实模型自己写 Lua
function S.month(place, data)
    local main = open(place, data, { real = true, scale = 115 }, workspace)
    ask(main, "统计 month.log 里每天备份失败了几次。") idle(main) mark("done") f.wait(4000) close(main)
end
function S.big(place, data)
    local main = open(place, data, { real = true, scale = 115 }, workspace)
    ask(main, "server.log 有三万行，写段 Lua 统计 ERROR 出现在哪几行。") idle(main) mark("done") f.wait(4000) close(main)
end
-- 没有调用工具就回答；停到代码块上复制，停到消息上看信息
function S.plain(place, data)
    local main = open(place, data, { real = true, scale = 115 }, workspace)
    ask(main, "不用工具，写一行 CMD 命令，列出当前目录里的 .log 文件。") idle(main) mark("done") f.wait(2500)
    local rich = f.rich(main) mark("body", rich)
    local l, tp, r, b = op(rich, "bounds")
    -- 真实光标不在这张桌面上，按钮出现后系统会按光标位置把它藏回去，所以停留时持续补发悬停
    local at for y = 10, b - tp - 10, 6 do pcall(op, rich, "hover", 0, 160, y) if f.find(main, "Button", t("copy_code")) then at = y break end end
    if at then
        mark("code") for i = 1, 90 do pcall(op, rich, "hover", 0, 160, at + 4) if i == 2 then local id = f.find(main, "Button", t("copy_code")) if id then mark("copy code", id) end end f.wait(15) end
    end
    mark("message") for y = 80, 92, 2 do pcall(op, rich, "hover", 0, 160, y) f.wait(200) end
    f.wait(1200) close(main)
end
-- 随问：主对话在跑，旁边开一个小窗
function S.btw(place, data)
    local main = open(place, data, { real = true }, workspace)
    ask(main, "逐个查看当前目录里的日志，写一份 300 字以上的情况说明。只读文件，直接回答。") f.wait(2500)
    type_in(f.control(main, "Edit"), "/btw 错误 5 是什么意思？", 2, 80) f.wait(300)
    click(main, t("send"), nil, "send")
    local side = f.control(nil, nil, t("btw_title", "/")) mark("side", side)
    f.until_ready(function() return f.find(side, "Static", t("btw_done")) end, "side answer", 120000) mark("answered", side) f.wait(3000)
    op(side, "close") mark("side closed") f.wait(1500)
    f.until_ready(function() decide(main) return not f.find(main, "Button", t("stop")) end, "task finished", 150000) mark("done") f.wait(1500) close(main)
end
-- 斜杠命令、Tab 补全；任务没跑完时引导、插入、排队；Esc 停止
function S.input(place, data)
    local main = open(place, data, { real = true }, workspace)
    local edit = f.control(main, "Edit")
    type_in(edit, "/", 1) f.wait(2600) type_in(edit, "/s", 2) f.wait(1300) mark("tab") op(edit, "key", 9) f.wait(1500) op(edit, "text", "") f.wait(500)
    ask(main, "逐个查看当前目录里的日志，写一份 400 字以上的情况说明。只读文件，直接回答。") f.wait(1500)
    type_in(edit, "说明里把时间也写上", 2, 70) f.wait(300) mark("enter") op(edit, "key", 13) f.wait(3500)
    mark("esc") op(edit, "key", 27) f.wait(2500) close(main)
end
function S.lua(place, data)
    local main = open(place, data, {}, workspace)
    local page = f.menu(main, 1212, t("lua_title")) f.wait(900) mark("page", page)
    local code = f.rich(page) op(code, "text", "") mark("code", code)
    local lines = { "local win, csv = require('win'), require('csv')", "local nt = [[HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion]]", "print(win.reg(nt, 'ProductName'))", "print('服务', #win.services())",
        "print('错误事件', #win.events('System', { level = 'error', max = 5 }))", "local db = require('sqlite').open()", "db:exec('create table log(day, n)')", "for _, r in ipairs(csv.parse(fs.read('fail.csv'), { header = true })) do",
        "    db:exec('insert into log values(?, ?)', r.day, tonumber(r.n))", "end", "print('合计', db:value('select sum(n) from log'))", "print(_VERSION)" }
    for i = 1, #lines do op(code, "text", table.concat(lines, "\r\n", 1, i)) f.wait(380) end
    f.wait(400) click(page, t("lua_check"), nil, "check") f.wait(1800)
    click(page, t("lua_run"), nil, "run")
    local box = f.control(nil, "#32770", t("lua_title")) mark("confirm", box) f.wait(1500) mark("yes") op(box, "menu", 6) f.wait(5000)
    op(code, "text", "") f.wait(300) close(main)
end
function S.cmd(place, data)
    local main = open(place, data, {}, workspace)
    local page = f.menu(main, 1211, t("shells_title")) f.wait(600)
    local kind = f.control(page, "ComboBox") mark("kind", kind)
    for i = 1, op(kind, "choices") do marks:write("  option ", i, " ", op(kind, "option", i), "\n") end
    choose(kind, 3, "cmd") f.wait(1200) local console = f.rich(page)
    for i, line in ipairs({ "ver", "powershell -command $host.version < nul", "findstr ERROR month.log", 'for /f "tokens=1" %i in (\'findstr ERROR month.log\') do @set /a n_%i+=1', "set n_" }) do
        mark("cmd" .. i) op(console, "replace", line) f.wait(700) op(console, "key", 13) f.wait(2100)
    end
    choose(kind, 2, "other") f.wait(2200) close(main)
end
local function unzip(name, choice)
    return function(place, data)
        local main = open(place, data, {}, util.join(workspace, name), workspace)
        local page = f.control(main, nil, t("zip")) f.wait(1200)
        choose(f.control(page, "ComboBox"), choice, "encoding") f.wait(1900) click(page, t("zip_start"), nil, "extract") f.wait(1800) close(main)
    end
end
S.zipa = unzip("旧归档.zip", 3) S.zipb = unzip("备份.zip", 2)
function S.git(place, data)
    local main = open(place, data, {}, workspace)
    local page = f.menu(main, 1023, t("git_title")) f.wait(1000) local list = f.control(page, "ListBox")
    for i = 2, math.min(8, op(list, "count")) do op(list, "row", i) mark("row" .. i) f.wait(480) end f.wait(700) close(main)
end
function S.markdown(place, data)
    local main = open(place, data, { scale = 115 }, util.join(workspace, "备份检查.md"), workspace)
    for i = 1, 16 do op(f.rich(main), "wheel", -120) f.wait(260) end f.wait(500) close(main)
end
function S.viewer(place, data)
    local main = open(place, data, {}, util.join(workspace, "sched.lua"), workspace)
    for i = 1, 18 do op(f.rich(main), "wheel", -120) f.wait(200) end f.wait(500) close(main)
end
function S.guide(place, data)
    local main = open(place, data, { scale = 115 }, workspace)
    mark("f1") local page = f.menu(main, 1302, t("guide_title")) f.wait(1300) local list = f.control(page, "ListBox")
    for _, row in ipairs({ 4, 5, 6, 8, 9 }) do op(list, "row", row) mark("row" .. row) f.wait(500) for _ = 1, 5 do op(f.rich(page), "wheel", -240) f.wait(230) end end
    close(main)
end
-- 设置：逐页看一遍，外观切到深色再切回来
function S.settings(place, data)
    local main = open(place, data, { real = true }, workspace)
    for _, p in ipairs({ { 1206, "general" }, { 1205, "appearance" }, { 1012, "send_options" }, { 1213, "sounds_title" }, { 1209, "connections" }, { 1019, "storage" } }) do
        local page = f.menu(main, p[1], t(p[2])) mark(p[2], page) f.wait(1900)
    end
    local look = f.menu(main, 1205, t("appearance")) f.wait(900) click(look, t("dark"), nil, "dark") f.wait(1900) mark("chat") f.menu(main, 1008) f.wait(1800)
    look = f.menu(main, 1205, t("appearance")) f.wait(700) click(look, t("light"), nil, "light") f.wait(1200)
    mark("updates") f.menu(main, 1303, t("updates")) f.wait(5000) close(main)
end
-- Yolo 也越不过账号权限：切到 Yolo，用 Lua 往系统目录写一个文件，Windows 拒绝
function S.yolo(place, data)
    local main = open(place, data, { real = true }, workspace)
    click(main, "Yolo") f.wait(1200)
    local page = f.menu(main, 1212, t("lua_title")) f.wait(700) local code = f.rich(page) op(code, "text", "") mark("code", code)
    local lines = { "print(io.open('C:\\\\Windows\\\\yaca.txt', 'w'))", "print(io.open('note.txt', 'w') ~= nil)" }
    for i = 1, #lines do op(code, "text", table.concat(lines, "\r\n", 1, i)) f.wait(700) end
    click(page, t("lua_run"), nil, "run")
    local box = f.find(0, "#32770", t("lua_title")) if box then mark("confirm", box) f.wait(1300) op(box, "menu", 6) end
    f.wait(3500) op(code, "text", "") f.wait(300) native.fs_remove(util.join(workspace, "note.txt")) close(main)
end
-- 工作树的颜色：琥珀色是等你批准，红色是失败
function S.amber(place, data)
    local main = open(place, data, { real = true, nav = true, chats = function(d) for _, n in ipairs({ "导出服务的启动方式", "清理三个月前的日志" }) do f.session(d, workspace, n) end end }, workspace)
    ask(main, "用 PowerShell 查一下 C 盘还剩多少空间。")
    f.until_ready(function() return f.find(main, "YacaWindow", t("approval_title")) end, "approval", 90000) mark("approval") f.wait(5000) idle(main) mark("done") f.wait(1500) close(main)
end
function S.red(place, data)
    local main = open(place, data, { nav = true, port = 18999, chats = function(d) for _, n in ipairs({ "导出服务的启动方式", "清理三个月前的日志" }) do f.session(d, workspace, n) end end }, workspace)
    ask(main, "备份为什么失败了？") f.wait(9000) mark("failed") f.wait(2500) close(main)
end
-- 设置里的「以管理员权限重新启动」：只指给人看，不点
function S.admin(place, data)
    local main = open(place, data, { real = true }, workspace)
    local page = f.menu(main, 1206, t("general")) f.wait(1500)
    local id = f.find(page, "Button", t("restart_admin")) if id then mark("restart", id) else for _, c in ipairs(op(page, "children")) do local a, w = pcall(op, c, "text") if a and w ~= "" then marks:write("  child ", (w:gsub("[\r\n]+", " ")), "\n") end end end
    f.wait(2500) close(main)
end
-- 自带的 TLS：同一台机器，系统浏览器打不开的地址，yaca 的 Lua 直接能连
function S.https(place, data)
    local main = open(place, data, { real = true }, workspace)
    local page = f.menu(main, 1212, t("lua_title")) f.wait(700) local code = f.rich(page) op(code, "text", "") mark("code", code)
    local lines = { "local http = require('http')", "local page = http.get('https://www.lua.org/')", "print(page.status)", "print(http.text(page):sub(1, 220))" }
    for i = 1, #lines do op(code, "text", table.concat(lines, "\r\n", 1, i)) f.wait(600) end
    click(page, t("lua_run"), nil, "run")
    local box = f.find(0, "#32770", t("lua_title")) if box then mark("confirm", box) f.wait(1000) op(box, "menu", 6) end
    f.wait(6000) op(code, "text", "") f.wait(300) close(main)
end
-- 界面总览：菜单、标签、导航栏、标记、设置按钮
function S.tour(place, data)
    local main = open(place, data, { nav = true, chats = function(d)
        for _, title in ipairs({ "备份失败的原因", "计划任务改用专门的账号", "导出服务的启动方式", "清理三个月前的日志" }) do f.session(d, workspace, title) end
    end }, workspace)
    local function post(...) local h = assert(io.open(output .. "\\post.tmp", "wb")) h:write(table.concat({ ... }, "\n")) h:close() os.rename(output .. "\\post.tmp", output .. "\\post.txt") end
    mark("menus") post("0x112 0xF100 0") f.wait(500) post("0x100 0x28 0") f.wait(700)
    for i = 1, 6 do mark("menu" .. i) post("0x100 0x27 0") f.wait(750) end
    post("0x100 0x1B 0", "0x100 0x1B 0") f.wait(700) mark("menus done")
    f.menu(main, 1301, "关于") mark("tab about") f.wait(700) f.menu(main, 1212, t("lua_title")) mark("tab lua") f.wait(900)
    f.menu(main, 1009) mark("next") f.wait(900)
    f.menu(main, 1013) mark("nav hide") f.wait(1500) f.menu(main, 1013) mark("nav show") f.wait(1500)
    f.menu(main, 1035) mark("settings on") f.wait(1600) f.menu(main, 1035) mark("settings off") f.wait(1400) f.menu(main, 1009) mark("about") f.wait(600) f.menu(main, 1006) mark("closed") f.wait(900) close(main)
end

assert(not native.fs_stat(workspace), workspace .. " exists: another take is running, or it is not ours")
local files = { ["backup.log"] = function() return LOG end, ["month.log"] = month, ["server.log"] = server, ["备份检查.md"] = function() return extra("check.md") end, ["sched.lua"] = function() return assert(native.fs_read(root .. "\\src\\yaca\\sched.lua")) end,
    ["旧归档.zip"] = function() return extra("big5.zip") end, ["备份.zip"] = function() return extra("gbk.zip") end, ["fail.csv"] = function() return "day,n\r\n2026-11-03,1\r\n2026-11-04,2\r\n2026-11-09,1\r\n2026-11-13,3\r\n2026-11-17,1\r\n2026-11-18,1\r\n2026-11-24,2\r\n2026-11-27,1\r\n" end }
local need = { task = { "backup.log" }, month = { "month.log" }, big = { "server.log" }, plain = { "backup.log", "month.log" }, btw = { "backup.log", "month.log" }, input = { "backup.log", "month.log" }, lua = { "backup.log", "fail.csv" }, cmd = { "backup.log", "month.log" }, zipa = { "旧归档.zip" }, zipb = { "备份.zip" }, markdown = { "备份检查.md" }, viewer = { "sched.lua" } }
assert(fsx.mkdirs(workspace)) for _, name in ipairs(need[which:gsub("%d+$", "")] or { "backup.log", "month.log" }) do put(name, files[name]()) end
if which == "git" then repository() end
which = which:gsub("%d+$", "")
f.until_ready(function() return native.fs_stat(output .. "\\ready") end, "recorder", 40000)
local ok, issue = pcall(f.case, which, assert(S[which], "no such reel"))
marks:write(ok and "PASS\n" or "FAIL " .. tostring(issue) .. "\n") marks:close()
assert(native.fs_write(output .. "\\stop", "", true))
-- 只清自己建的样例目录
local function sweep(path) for _, e in ipairs(native.fs_list(path) or {}) do local p = util.join(path, e.name) if e.dir and not e.reparse then sweep(p) end native.fs_remove(p) end end
sweep(workspace) native.fs_remove(workspace) native.fs_remove("C:\\Work")
