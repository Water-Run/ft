--[[
Author: Claude Opus 5.6
Date: 2026-12-23
File: 08_task.lua
Description: 在 Server 2008 的私有桌面上走一遍真实的 yaca 任务，供 08_record_desktop.py 整屏录制。
  模型答复是合成的，服务只在本机回环上，不带任何密钥。用法：lua.exe test\ft_task.lua <仓库副本> <录制目录>
]]
local root, output = arg[1], arg[2]
package.path = root .. "\\src\\?.lua;" .. root .. "\\?.lua;" .. package.path
local driver = require("yaca.test")
repeat local armed = io.open(output .. "\\armed", "rb") if armed then armed:close() else driver.wait(50) end until armed
driver.isolate(root)
arg = { root .. "\\build\\out\\yaca.exe" }
local f = require("test.fixture")
local native, util, fsx, sessions, i18n = require("yaca.native"), require("yaca.util"), require("yaca.fsx"), require("yaca.sessions"), require("yaca.i18n")
i18n.choose("zh", 0)
local t, op, start = i18n.t, f.op, nil
local workspace = "C:\\YacaSample"
assert(not native.fs_stat(workspace), "sample folder already exists")
local marks = assert(io.open(output .. "\\marks.txt", "wb"))
local function mark(name) start = start or native.now_ms() marks:write(name, " ", (native.now_ms() - start) & 0xffffffff, "\n") marks:flush() end
local function pieces(text, size)
    local out, count, from = {}, 0, 1
    for position in utf8.codes(text) do count = count + 1 if count > size then out[#out + 1] = text:sub(from, position - 1) from, count = position, 1 end end
    out[#out + 1] = text:sub(from) return out
end
f.until_ready(function() return native.fs_stat(output .. "\\ready") end, "recorder", 40000)
assert(fsx.mkdirs(workspace))
local log = workspace .. "\\backup.log"
assert(native.fs_write(log, "08:30:00  INFO   Backup started\r\n08:30:04  ERROR  Access denied: D:\\Archive\\orders.zip\r\n08:30:05  INFO   Backup stopped\r\n", true))
local ok, issue = xpcall(f.case, debug.traceback, "task", function(place, data)
    f.configure(data, f.wire.listen(), "openai", "zh", "[Agent]\r\nDefaultMode=Std\r\nConfirmYolo=0\r\n")
    local ini = util.join(data, "config.ini")
    assert(native.fs_write(ini, (assert(native.fs_read(ini)):gsub("Animate=0", "Animate=1"))))
    assert(sessions.register(data, workspace))
    f.start(place, workspace)
    local main = f.control(nil, nil)
    mark("open") f.wait(3400) mark("type")
    local editor, typed = f.control(main, "Edit"), ""
    for _, part in ipairs(pieces("读一下 backup.log，备份为什么失败了？", 2)) do typed = typed .. part op(editor, "text", typed) f.wait(90) end
    f.wait(600) mark("send") f.click(main, t("send"))
    local first = f.request() mark("asked") f.wait(1300)
    f.answer(first, f.stream("openai", "先读取日志。", { { "read", { path = "backup.log" }, "read_log" } }))
    local second, body = f.request()
    assert(body.messages[#body.messages].content:find("Access denied", 1, true)) mark("read") f.wait(1200)
    local events, total = {}, 0
    for i, part in ipairs(pieces("## 备份因访问被拒绝而中止\n\n第 2 行显示，08:30:04 访问 `D:\\Archive\\orders.zip` 时被拒绝。一秒后，备份停止。\n\n**先核对计划任务的运行账号。** 它可能与你登录时用的账号不同。日志没有说明是目录还是文件拒绝了访问。", 4)) do
        events[i] = f.stream("openai", part, nil, true) total = total + #events[i]
    end
    local tail = 'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":2841,"completion_tokens":118}}\n\ndata: [DONE]\n\n'
    assert(f.wire.respond(second, "HTTP/1.1 200 Fixture\r\nContent-Type: text/event-stream\r\nContent-Length: " .. total + #tail .. "\r\nConnection: close\r\n\r\n" .. events[1], true))
    mark("reply")
    for i = 2, #events do f.wait(100) assert(f.wire.respond(second, events[i], true)) end
    f.wait(100) assert(f.wire.respond(second, tail, false)) mark("done") f.wait(4200)
    op(main, "close") f.exit(0)
end)
assert(native.fs_write(output .. "\\stop", "", true))
native.fs_remove(log) native.fs_remove(workspace)
marks:write(ok and "PASS\n" or tostring(issue) .. "\n") marks:close()
