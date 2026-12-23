--[[
Author: WaterRun
Date: 2026-12-22
File: ft_idle.lua
Description: Hold one freshly started, idle copy of the packaged program on the private desktop so its memory can be sampled from outside.
]]
package.path = "src/?.lua;" .. package.path
local f = require("test.fixture")
f.case("Idle hold", function(root, data)
    f.configure(data)
    f.start(root, root)
    local main = f.control(nil, nil, "New chat  -  yaca")
    f.wait(9000)
    f.op(main, "close")
    f.exit(0)
end)
