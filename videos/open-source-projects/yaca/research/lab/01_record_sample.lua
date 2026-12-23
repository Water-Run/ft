--[[
Author: WaterRun
Date: 2026-12-21
File: manual_motion.lua
Description: Record the README's animated page captures from the verified Win32 program: a new chat's welcome motion and one complete task with a tool step and a streamed answer. Uses synthetic text, a private loopback server and a fresh sample folder. No real key or model request is involved.
]]

package.path = "src/?.lua;" .. package.path
local f = require("test.fixture")
local native = require("yaca.native")
local util = require("yaca.util")
local sessions = require("yaca.sessions")
local i18n = require("yaca.i18n")
local png = require("tools.png")
local t = i18n.t
local output = assert(native.fs_full_path(assert(arg[2], "supply an unused output directory")))
local workspace = util.canonical(assert(native.fs_full_path(arg[3] or "C:\\YacaSample")))
assert(not native.fs_stat(output), "output already exists")
assert(not native.fs_stat(workspace), "sample folder already exists")
assert(require("yaca.fsx").mkdirs(output))
local log = "08:30:00  INFO   Backup started\r\n08:30:04  ERROR  Access denied: D:\\Archive\\orders.zip\r\n08:30:05  INFO   Backup stopped\r\n"
local sample = util.join(workspace, "backup.log")
local words = {
    zh = {
        task = "请读 backup.log，查明备份失败的原因。",
        intro = "先读取日志。",
        reply = "## 备份因访问被拒绝而中止\n\n第 2 行显示，08:30:04 访问 `D:\\Archive\\orders.zip` 时被拒绝。一秒后，备份任务停止。\n\n"
            .. "**建议先核对运行账号。** 计划任务使用的账号可能与你登录时的账号不同。\n\n"
            .. "- 查看计划任务的运行账号\n- 检查 `orders.zip` 和所在目录的权限\n",
    },
    en = {
        task = "Read backup.log. Why did the backup fail?",
        intro = "I will read the log first.",
        reply = "## The backup stopped after an access error\n\nLine 2 shows that access to `D:\\Archive\\orders.zip` was denied at 08:30:04. "
            .. "The job stopped one second later.\n\n**Check the account that runs the job.** It may differ from your sign-in account.\n\n"
            .. "- Identify the scheduled task account\n- Check the permissions on `orders.zip` and its folder\n",
    },
}

-- Split text into display-sized pieces without breaking a UTF-8 sequence.
--@param text string Complete UTF-8 text.
--@param size integer Approximate number of characters per piece.
--@return table Ordered pieces whose concatenation equals the text.
local function pieces(text, size)
    local out, count, start = {}, 0, 1
    for position in utf8.codes(text) do
        count = count + 1
        if count > size then
            out[#out + 1] = text:sub(start, position - 1)
            start, count = position, 1
        end
    end
    out[#out + 1] = text:sub(start)
    return out
end

-- Record one language into its own folder.
--@param root string Private installation.
--@param data string Temporary portable settings.
--@return nil No return value.
--@effect Writes two animated PNG files and serves fixed loopback replies.
--@error Raises if an expected control or request does not appear.
local function record(root, data)
    local language, text = i18n.language, words[i18n.language]
    local directory = util.join(output, language)
    assert(native.fs_mkdir(directory))
    local port = f.wire.listen()
    assert(native.fs_write(util.join(data, "config.ini"), "[Yaca]\r\nFormat=1\r\n[Interface]\r\nLanguage=" .. language
        .. "\r\nTheme=light\r\nAnimate=1\r\nSystemTray=0\r\nCloseToTray=0\r\n"
        .. "[Updates]\r\nAutomatic=0\r\n[Connection.1]\r\nProtocol=openai\r\nName=local-chat\r\n"
        .. "Endpoint=http://127.0.0.1:" .. port .. "/v1/chat/completions\r\n[Agent]\r\nDefaultMode=Std\r\n"))
    assert(sessions.register(data, workspace))
    f.start(root, workspace)
    local main = f.control()
    local dpi = f.op(main, "dpi")
    f.op(main, "resize", 1440 * dpi // 96, 860 * dpi // 96)
    f.op(main, "resize_end")
    f.wait(900)
    local recorder, last
    -- Capture the frame now on screen and charge the elapsed time to the frame it replaces.
    --@param none Uses the active recorder.
    --@return nil No return value.
    --@effect Adds a frame when the window changed.
    local function frame()
        local w, h, rows = f.wire.capture(main)
        local now = native.now_ms()
        if not recorder then recorder = png.recorder(w, h) end
        if last then recorder.hold((now - last) & 0xffffffff) end
        recorder.add(rows)
        last = now
    end
    -- Keep capturing for a fixed period.
    --@param milliseconds integer Duration of the sequence.
    --@return nil No return value.
    --@effect Adds frames at the capture rate the desktop allows.
    local function film(milliseconds)
        local start = native.now_ms()
        repeat
            frame()
            f.wait(40)
        until (native.now_ms() - start) & 0xffffffff >= milliseconds
    end
    -- Finish one recording, holding its last frame.
    --@param name string File name without extension.
    --@param hold integer Milliseconds the final frame stays visible before the loop restarts.
    --@return nil No return value.
    --@effect Writes the animated PNG.
    local function save(name, hold)
        frame()
        recorder.hold(hold)
        print(name .. " frames " .. recorder.save(util.join(directory, name .. ".png")))
        recorder, last = nil, nil
    end
    f.menu(main, 1001)
    film(2200)
    save("welcome", 2600)
    local editor = f.control(main, "Edit")
    local typed = ""
    for _, part in ipairs(pieces(text.task, language == "zh" and 2 or 4)) do
        typed = typed .. part
        f.op(editor, "text", typed)
        frame()
        f.wait(60)
    end
    film(500)
    f.click(main, t("send"))
    local first = f.request()
    film(700)
    f.answer(first, f.stream("openai", text.intro, { { "read", { path = "backup.log" }, "read_log" } }))
    local second, body = f.request()
    assert(body.messages[#body.messages].content:find("Access denied", 1, true))
    film(500)
    local chunks = pieces(text.reply, language == "zh" and 9 or 18)
    local events = {}
    for i, part in ipairs(chunks) do events[i] = f.stream("openai", part, nil, true) end
    -- End with a usage report, as a service does, so the footer settles on a measured rate.
    local tail = 'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":2841,"completion_tokens":'
        .. #text.reply // 3 .. '}}\n\ndata: [DONE]\n\n'
    local total = #tail
    for _, event in ipairs(events) do total = total + #event end
    assert(f.wire.respond(second, "HTTP/1.1 200 Fixture\r\nContent-Type: text/event-stream\r\nContent-Length: " .. total
        .. "\r\nConnection: close\r\n\r\n" .. events[1], true))
    for i = 2, #events do
        film(110)
        assert(f.wire.respond(second, events[i], true))
    end
    film(110)
    assert(f.wire.respond(second, tail, false))
    f.expect(main, "orders.zip")
    film(1200)
    save("task", 3600)
    f.op(main, "close")
    f.exit(0)
end

-- Record both languages and remove only the newly reserved sample folder.
--@param none Uses the command-line output and workspace.
--@return nil No return value.
--@effect Creates private fixtures for each interface language.
--@error Propagates setup and navigation failures.
local function run()
    assert(native.fs_write(sample, log, true))
    for _, language in ipairs({ "zh" }) do
        i18n.choose(language, 0)
        f.case("Motion " .. language, record)
    end
end

assert(native.fs_mkdir(workspace))
local ok, err = xpcall(run, debug.traceback)
if native.fs_read(sample) == log then assert(native.fs_remove(sample)) end
assert(native.fs_remove(workspace))
assert(ok, err)
