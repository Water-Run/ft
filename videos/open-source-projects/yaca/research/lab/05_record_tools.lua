--[[
Author: Claude Opus 5.6
Date: 2026-12-22
File: 05_record_tools.lua
Description: 在 Windows Server 2008 SP2 上录制 yaca 各工具页的动态画面（APNG），供本片使用。
  用 yaca 仓库的 test/fixture.lua 驱动真实窗口；样例文件和模型答复都是合成的，服务只在本机回环上，不带任何密钥。
  用法（在 yaca 仓库副本的根目录）：build\host\lua.exe test\ft_record.lua build\out\yaca.exe <输出目录> <素材目录> [场次,场次…]
]]

package.path = "src/?.lua;" .. package.path
local f = require("test.fixture")
local native = require("yaca.native")
local util = require("yaca.util")
local fsx = require("yaca.fsx")
local sessions = require("yaca.sessions")
local i18n = require("yaca.i18n")
local png = require("tools.png")
i18n.choose("zh", 0)
local t, op = i18n.t, f.op
local output = assert(native.fs_full_path(assert(arg[2])))
local extras = assert(native.fs_full_path(assert(arg[3])))
local workspace = util.canonical(assert(native.fs_full_path("C:\\YacaSample")))
assert(not native.fs_stat(workspace), "sample folder already exists")
assert(fsx.mkdirs(output))
local written, dirs = {}, {}

local function sample(name) return util.join(workspace, name) end
local function put(name, bytes)
    local path = sample(name)
    local parent = util.dirname(path)
    if not native.fs_stat(parent) then assert(native.fs_mkdir(parent, true)); dirs[#dirs + 1] = parent end
    assert(native.fs_write(path, bytes, true))
    written[path] = bytes
end
local function extra(name) return assert(native.fs_read(util.join(extras, name))) end

-- 十一月的备份日志：每天 08:30 一次，个别日子失败若干次
local fails = { [3] = 1, [4] = 2, [9] = 1, [13] = 3, [17] = 1, [18] = 1, [24] = 2, [27] = 1 }
local function month()
    local out = {}
    for d = 1, 30 do
        local day = ("2026-11-%02d"):format(d)
        out[#out + 1] = day .. " 08:30:00  INFO   Backup started"
        for i = 1, fails[d] or 0 do
            out[#out + 1] = ("%s 08:%02d:04  ERROR  Access denied: D:\\Archive\\orders.zip"):format(day, 25 + i * 5)
        end
        out[#out + 1] = day .. " 08:41:05  INFO   Backup stopped"
    end
    return table.concat(out, "\r\n") .. "\r\n"
end
local log = "08:30:00  INFO   Backup started\r\n08:30:04  ERROR  Access denied: D:\\Archive\\orders.zip\r\n08:30:05  INFO   Backup stopped\r\n"

-- 三万行的服务器日志，三千行里夹一条 ERROR
local function server()
    local out, what = {}, { "INFO   Request GET /report 200", "INFO   Request GET /orders 200", "INFO   Cache refreshed", "INFO   Request POST /login 302", "WARN   Slow query 1.2 s" }
    for i = 1, 30000 do
        out[i] = ("2026-11-%02d %02d:%02d:%02d  %s"):format(1 + i // 1001, i // 42 % 24, i // 7 % 60, i * 8 % 60, i % 3000 == 1711 and "ERROR  Access denied: D:\\Archive\\orders.zip" or what[i * 7 % 23 % 5 + 1])
    end
    return table.concat(out, "\r\n") .. "\r\n"
end

local function object(kind, text)
    local raw = kind .. " " .. #text .. "\0" .. text
    local digest = native.script_digest("sha1", raw)
    local id = util.hex(digest):lower()
    put(".git\\objects\\" .. id:sub(1, 2) .. "\\" .. id:sub(3), native.script_deflate(raw, "zlib", 6))
    return id, digest
end
local subjects = {
    "记录每日备份的时间表", "备份失败时保留日志", "归档目录换到 D 盘", "压缩前先检查剩余空间", "日志改用统一的时间格式",
    "列出失败的备份操作", "周日的备份推迟一小时", "修正闰年的日期计算", "备份前先停一下报表服务", "补上归档目录的说明",
    "统计每天的失败次数", "计划任务改用专门的账号",
}
local function repository()
    put(".git\\HEAD", "ref: refs/heads/main\n")
    assert(native.fs_mkdir(sample(".git\\objects"), true)); dirs[#dirs + 1] = sample(".git\\objects")
    local _, blob = object("blob", log)
    local tree = object("tree", "100644 backup.log\0" .. blob)
    local parent = ""
    for i, subject in ipairs(subjects) do
        local who = "Sample <sample@example.invalid> " .. (1795500000 + i * 141300) .. " +0800\n"
        parent = "parent " .. object("commit", "tree " .. tree .. "\n" .. parent .. "author " .. who .. "committer " .. who .. "\n" .. subject .. "\n") .. "\n"
    end
    assert(native.fs_mkdir(sample(".git\\refs"), true)); dirs[#dirs + 1] = sample(".git\\refs")
    put(".git\\refs\\heads\\main", parent:sub(8))
end

local function pieces(text, size)
    local out, count, start = {}, 0, 1
    for position in utf8.codes(text) do
        count = count + 1
        if count > size then out[#out + 1] = text:sub(start, position - 1); start, count = position, 1 end
    end
    out[#out + 1] = text:sub(start)
    return out
end

-- 一个窗口的录像。mark() 打印各步相对起点的毫秒数，做画面时按它对齐旁白
local function reel(window)
    local R = { rec = nil, last = nil, start = nil }
    -- 非活动桌面偶尔把某个子窗口截成纯黑：这样的帧不要
    local function clean(w, h, rows)
        local row, run = w * 3 + 1, 0
        for y = 20, h - 10, 6 do
            local at = y * row + 2
            run = rows:sub(at, at + row - 2):find(("\0"):rep(72), 1, true) and run + 1 or 0
            if run >= 4 then return false end
        end
        return true
    end
    function R.frame()
        local w, h, rows = f.wire.capture(window)
        if not clean(w, h, rows) then return end
        local now = native.now_ms()
        if not R.rec then R.rec = png.recorder(w, h); R.start = now end
        if R.last then R.rec.hold((now - R.last) & 0xffffffff) end
        R.rec.add(rows)
        R.last = now
    end
    function R.film(ms)
        local start = native.now_ms()
        repeat R.frame(); f.wait(30) until (native.now_ms() - start) & 0xffffffff >= ms
    end
    function R.mark(name) print(("  mark %s %d"):format(name, R.start and ((native.now_ms() - R.start) & 0xffffffff) or 0)) end
    function R.save(name, hold)
        R.frame(); R.rec.hold(hold or 500)
        print(name .. " frames " .. R.rec.save(util.join(output, name .. ".png")))
        io.stdout:flush()
    end
    return R
end
local function open(root, data, options, ...)
    f.configure(data, f.wire.listen(), "openai", "zh", "[Agent]\r\nDefaultMode=Std\r\nConfirmYolo=0\r\n")
    local path = util.join(data, "config.ini")
    local text = assert(native.fs_read(path))
    if options.animate then text = text:gsub("Animate=0", "Animate=1") end
    text = text:gsub("(%[Interface%]\r?\n)", "%1Navigation=" .. (options.nav and 1 or 0) .. "\r\nTextScale=" .. (options.scale or 100) .. "\r\n")
    assert(native.fs_write(path, text))
    assert(sessions.register(data, workspace))
    f.start(root, ...)
    local main = f.control(nil, nil, options.title)
    local dpi = op(main, "dpi")
    op(main, "resize", (options.w or 912) * dpi // 96, (options.h or 464) * dpi // 96); op(main, "resize_end")
    f.wait(900)
    return main
end
local function finish(main) op(main, "close"); f.exit(0) end

local S = {}
function S.lua(root, data)
    local main = open(root, data, { h = 640 }, workspace)
    local page = f.menu(main, 1212, t("lua_title"))
    f.wait(500)
    local R = reel(main)
    local code = f.rich(page)
    local lines = {
        "local count = {}",
        "for line in io.lines('month.log') do",
        "    local day = line:match('^(%d+%-%d+%-%d+).-ERROR')",
        "    if day then count[day] = (count[day] or 0) + 1 end",
        "end",
        "for d = 1, 30 do",
        "    local day = ('2026-11-%02d'):format(d)",
        "    if count[day] then print(day, count[day] .. ' 次') end",
        "end",
    }
    op(code, "text", ""); R.film(400)
    R.mark("type")
    for i = 1, #lines do op(code, "text", table.concat(lines, "\r\n", 1, i)); R.film(420) end
    R.film(300); R.mark("run")
    f.click(page, t("lua_run"))
    local box = f.control(nil, "#32770", t("lua_title"))
    R.film(300)
    local B = reel(box); B.film(200); B.save("lua_box")
    op(box, "menu", 6); R.mark("yes")
    R.film(2600); R.mark("done")
    R.save("lua", 1500)
    op(code, "text", ""); f.wait(400)
    finish(main)
end
function S.modes(root, data)
    local main = open(root, data, {}, workspace)
    local R = reel(main)
    R.film(400)
    for _, name in ipairs({ "Readonly", "Yolo", "User", "Std" }) do R.mark(name); f.click(main, name); R.film(700) end
    R.save("modes")
    finish(main)
end
local function unzip(name, choice, out)
    return function(root, data)
        local main = open(root, data, {}, sample(name), workspace)
        local page = f.control(main, nil, t("zip"))
        f.wait(500)
        local R = reel(main)
        R.film(700); R.mark("encoding")
        op(f.control(page, "ComboBox"), "choose", choice)
        R.film(1200); R.mark("extract")
        f.click(page, t("zip_start"))
        R.film(1500)
        R.save(out)
        finish(main)
    end
end
S.zipa = unzip("旧归档.zip", 3, "zip_big5")
S.zipb = unzip("备份.zip", 2, "zip_gbk")
function S.git(root, data)
    local main = open(root, data, {}, workspace)
    local page = f.menu(main, 1023, t("git_title"))
    f.wait(700)
    local R = reel(main)
    R.film(500)
    local list = f.control(page, "ListBox")
    for i = 2, math.min(9, op(list, "count")) do op(list, "row", i); R.mark("row" .. i); R.film(330) end
    R.save("git")
    finish(main)
end
function S.markdown(root, data)
    local main = open(root, data, { scale = 125 }, sample("备份检查.md"), workspace)
    f.wait(600)
    local R = reel(main)
    R.film(500)
    for i = 1, 9 do op(f.rich(main), "wheel", -120); R.film(200) end
    R.save("markdown")
    finish(main)
end
function S.viewer(root, data)
    local main = open(root, data, {}, sample("sched.lua"), workspace)
    f.wait(900)
    local R = reel(main)
    R.film(500)
    for i = 1, 14 do op(f.rich(main), "wheel", -120); R.film(170) end
    R.save("viewer")
    finish(main)
end
function S.guide(root, data)
    local main = open(root, data, { scale = 115 }, workspace)
    local R = reel(main)
    R.film(500); R.mark("f1")
    local page = f.menu(main, 1302, t("guide_title"))
    local list = f.control(page, "ListBox")
    R.film(700)
    for _, row in ipairs({ 4, 5, 6, 8, 9 }) do
        op(list, "row", row); R.mark("row" .. row); R.film(350)
        for i = 1, 5 do op(f.rich(page), "wheel", -240); R.film(170) end
    end
    -- 进阶里的「在旧版 Windows 上工作」
    for index = 1, op(list, "count") do
        if (op(list, "option", index) or ""):find("在旧版 Windows 上工作", 1, true) then op(list, "row", index) break end
    end
    R.mark("legacy"); R.film(1200)
    R.save("guide")
    finish(main)
end
function S.btw(root, data)
    local main = open(root, data, { scale = 125 }, workspace)
    local editor = f.control(main, "Edit")
    op(editor, "text", "统计 month.log 里每天失败的次数，写进 summary.txt。")
    f.click(main, t("send"))
    local peer = f.request()
    f.answer(peer, f.stream("openai", "先看一下日志的格式。", { { "read", { path = "month.log", limit = 12 }, "read_month" } }))
    local reply = f.request()
    local parts = pieces("日志每行开头是日期和时间，失败的行带有 ERROR。\n\n接下来按日期归组，只数 ERROR 行，再把结果写进 summary.txt。成功的日子不列出来，免得真正要看的几行被淹没。", 5)
    local events, tail, total = {}, 'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', 0
    for i, part in ipairs(parts) do events[i] = f.stream("openai", part, nil, true); total = total + #events[i] end
    assert(f.wire.respond(reply, "HTTP/1.1 200 Fixture\r\nContent-Type: text/event-stream\r\nContent-Length: " .. total + #tail
        .. "\r\nConnection: close\r\n\r\n" .. events[1], true))
    f.wait(400)
    local R = reel(main)
    for i = 2, 5 do assert(f.wire.respond(reply, events[i], true)); R.film(170) end
    local typed = ""
    for _, part in ipairs(pieces("/btw 错误 5 是什么意思？", 3)) do typed = typed .. part; op(editor, "text", typed); R.film(80) end
    R.mark("send"); f.click(main, t("send"))
    local side = f.control(nil, nil, t("btw_title", "/"))
    local channel = f.request()
    local Q = reel(side)
    Q.film(300); R.mark("side")
    local answer = pieces("拒绝访问（ERROR_ACCESS_DENIED）。\n\n程序所用的账号没有这个文件或目录的权限。先查是哪个账号在运行，再看目标的权限设置。", 6)
    local chunks, size = {}, 0
    for i, part in ipairs(answer) do chunks[i] = f.stream("openai", part, nil, true); size = size + #chunks[i] end
    assert(f.wire.respond(channel, "HTTP/1.1 200 Fixture\r\nContent-Type: text/event-stream\r\nContent-Length: " .. size + #tail
        .. "\r\nConnection: close\r\n\r\n" .. chunks[1], true))
    -- 主对话和随问同时在出字
    local at = 6
    for i = 2, #chunks do
        assert(f.wire.respond(channel, chunks[i], true)); Q.film(90)
        if at <= #events then assert(f.wire.respond(reply, events[at], true)); at = at + 1; R.film(60) end
    end
    assert(f.wire.respond(channel, tail, false)); Q.film(600)
    while at <= #events do assert(f.wire.respond(reply, events[at], true)); at = at + 1; R.film(110) end
    assert(f.wire.respond(reply, tail, false)); R.film(900)
    Q.save("btw_side"); R.save("btw_main")
    op(side, "close"); f.wait(200)
    finish(main)
end
function S.logo(root, data)
    local main = open(root, data, { animate = true, w = 1340, h = 740 }, workspace)
    local function find(parent)
        for _, child in ipairs(op(parent, "children")) do
            local kind = op(child, "class")
            if kind == "Static" then
                local l, tp, r, b = op(child, "bounds")
                if math.abs((r - l) - (b - tp)) <= 1 and r - l >= 60 then return child end
            elseif kind == "YacaWindow" then local got = find(child); if got then return got end end
        end
    end
    local mark = assert(find(main), "logo")
    local size = op(mark, "width")
    print("  logo size " .. size)
    print(("  logo at %d %d %d %d"):format(op(mark, "bounds")), ("main at %d %d %d %d"):format(op(main, "bounds")))
    local R = reel(main)
    for i = 0, 46 do
        local a = i / 46 * 2 * math.pi - math.pi / 2
        op(mark, "pointer", math.floor(size / 2 + math.cos(a) * size * .46), math.floor(size / 2 + math.sin(a) * size * .46))
        R.film(70)
    end
    op(mark, "leave"); R.film(6000)
    R.save("logo")
    finish(main)
end

function S.task(root, data)
    local main = open(root, data, { scale = 125, animate = true }, workspace)
    local R = reel(main)
    R.film(1800); R.mark("type")
    local editor = f.control(main, "Edit")
    local typed = ""
    for _, part in ipairs(pieces("读一下 backup.log，备份为什么失败了？", 2)) do typed = typed .. part; op(editor, "text", typed); R.film(70) end
    R.film(500); R.mark("send")
    f.click(main, t("send"))
    local first = f.request()
    R.film(700)
    f.answer(first, f.stream("openai", "先读取日志。", { { "read", { path = "backup.log" }, "read_log" } }))
    local second, body = f.request()
    assert(body.messages[#body.messages].content:find("Access denied", 1, true))
    R.mark("read"); R.film(700)
    local events, total = {}, 0
    for i, part in ipairs(pieces("## 备份因访问被拒绝而中止\n\n第 2 行显示，08:30:04 访问 `D:\\Archive\\orders.zip` 时被拒绝。一秒后，备份停止。\n\n**先核对计划任务的运行账号**，再看 `orders.zip` 和所在目录的权限。\n", 5)) do
        events[i] = f.stream("openai", part, nil, true); total = total + #events[i]
    end
    local tail = 'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":2841,"completion_tokens":118}}\n\ndata: [DONE]\n\n'
    assert(f.wire.respond(second, "HTTP/1.1 200 Fixture\r\nContent-Type: text/event-stream\r\nContent-Length: " .. total + #tail
        .. "\r\nConnection: close\r\n\r\n" .. events[1], true))
    R.mark("reply")
    for i = 2, #events do R.film(100); assert(f.wire.respond(second, events[i], true)) end
    R.film(110); assert(f.wire.respond(second, tail, false))
    f.expect(main, "orders.zip"); R.mark("done")
    R.film(1500); R.save("task", 1500)
    finish(main)
end
local function terminal(name, lines, choice)
    return function(root, data)
        local main = open(root, data, {}, workspace)
        local page = f.menu(main, 1211, t("shells_title"))
        op(f.control(page, "ComboBox"), "choose", choice or 3)
        f.wait(900)
        local console = f.rich(page)
        local R = reel(main)
        R.film(500)
        for i, line in ipairs(lines) do
            R.mark("cmd" .. i)
            op(console, "replace", line); R.film(700)
            op(console, "key", 13); R.film(line:find("codex", 1, true) and 3000 or 1700)
        end
        R.save(name)
        f.click(page, t("stop"))
        finish(main)
    end
end
S.cmd = terminal("cmd", { "findstr ERROR month.log",
    'for /f "tokens=1" %i in (\'findstr ERROR month.log\') do @set /a n_%i+=1', "set n_" })
S.agents = terminal("agents", { "cd /d C:\\yft1222b\\agents", "codex.exe --version", "echo %errorlevel%" })
S.vers = terminal("vers", { "ver", "powershell -command $host.version < nul" })
function S.libs(root, data)
    local main = open(root, data, { h = 640 }, workspace)
    local page = f.menu(main, 1212, t("lua_title"))
    f.wait(500)
    local code = f.rich(page)
    local R = reel(main)
    op(code, "text", table.concat({
        "local win, csv = require('win'), require('csv')",
        "local nt = [[HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion]]",
        "print(win.reg(nt, 'ProductName'))",
        "print('服务', #win.services())",
        "print('错误事件', #win.events('System', { level = 'error', max = 5 }))",
        "local db = require('sqlite').open()",
        "db:exec('create table log(day, n)')",
        "for _, r in ipairs(csv.parse(fs.read('fail.csv'), { header = true })) do",
        "    db:exec('insert into log values(?, ?)', r.day, tonumber(r.n))",
        "end",
        "print('合计', db:value('select sum(n) from log'))",
    }, "\r\n"))
    R.film(1200); R.mark("run")
    f.click(page, t("lua_run"))
    op(f.control(nil, "#32770", t("lua_title")), "menu", 6)
    R.film(3200)
    R.save("libs", 1500)
    op(code, "text", ""); f.wait(400)
    finish(main)
end
function S.big(root, data)
    local main = open(root, data, {}, sample("server.log"), workspace)
    f.wait(900)
    local R = reel(main)
    R.film(400)
    for i = 1, 26 do op(f.rich(main), "wheel", -600); R.film(60) end
    R.save("big")
    finish(main)
end
function S.connect(root, data)
    local main = open(root, data, {}, workspace)
    local page = f.menu(main, 1209, t("connections"))
    f.wait(300)
    f.click(page, t("add_connection"))
    local picker = f.control(main, nil, t("add_model"))
    f.wait(400)
    local P = reel(main); P.film(300); P.save("providers")
    f.click(picker, "DeepSeek")
    local profile = f.control(nil, nil, t("settings_title"))
    f.wait(500)
    local D = reel(profile); D.film(400); D.save("profile")
    -- 密钥存储：Windows 保护、密码加密、明文，三种依次选一遍
    local K = reel(profile); K.film(400)
    for i = 2, 3 do K.mark("store" .. i); op(f.control(profile, "ComboBox", nil, 2), "choose", i); K.film(900) end
    K.save("keys")
    op(profile, "close"); f.wait(300)
    finish(main)
end

local order = { "lua", "modes", "zipa", "zipb", "git", "markdown", "viewer", "guide", "btw", "logo", "task", "cmd", "vers", "libs", "big", "connect", "agents" }
local wanted = arg[4] and ("," .. arg[4] .. ",") or nil
assert(native.fs_mkdir(workspace, true))
local failed = 0
local ok, issue = xpcall(function()
    put("backup.log", log); put("month.log", month()); put("备份检查.md", extra("check.md")); put("sched.lua", assert(native.fs_read("src\\yaca\\sched.lua")))
    put("旧归档.zip", extra("big5.zip")); put("备份.zip", extra("gbk.zip"))
    put("fail.csv", "day,n\r\n2026-11-03,1\r\n2026-11-04,2\r\n2026-11-09,1\r\n2026-11-13,3\r\n2026-11-17,1\r\n2026-11-18,1\r\n2026-11-24,2\r\n2026-11-27,1\r\n")
    put("server.log", server())
    repository()
    for _, name in ipairs(order) do
        if not wanted or wanted:find("," .. name .. ",", 1, true) then
            local good, why = pcall(f.case, name, S[name])
            if not good then failed = failed + 1; print("FAIL " .. name .. " " .. tostring(why)) end
            io.stdout:flush()
        end
    end
end, debug.traceback)
-- 只删自己写进去的文件；解压测试多出来的目录另行列出
for path, bytes in pairs(written) do if native.fs_read(path) == bytes then native.fs_remove(path) end end
for i = #dirs, 1, -1 do native.fs_remove(dirs[i]) end
local function sweep(path)
    for _, e in ipairs(native.fs_list(path) or {}) do
        local p = util.join(path, e.name)
        if e.dir and not e.reparse then sweep(p) end
        native.fs_remove(p)
    end
end
sweep(workspace); native.fs_remove(workspace)
assert(ok, issue)
print("failed " .. failed)
os.exit(failed == 0 and 0 or 1)
