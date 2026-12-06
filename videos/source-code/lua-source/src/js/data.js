// 由 tools/gen_data.py 生成：画面上的真实数据（实验回显、程序源码、luac 指令列表）。不要手改。
window.DATA = {
 "logo": {
  "viewBox": "-1.53851 -1.56889 2.98311 2.98311",
  "shapes": [
   {
    "cx": "0",
    "cy": "0",
    "r": "1",
    "fill": "#000080",
    "tag": "circle"
   },
   {
    "cx": "0.41421",
    "cy": "-0.41421",
    "r": "0.29289",
    "fill": "#FFFFFF",
    "tag": "circle"
   },
   {
    "d": "M-0.2709 0.5V0.4262H-0.5949V-0.1561H-0.6786V0.5ZM0.1836 0.5V0.0284H0.1089V0.2885C0.1089 0.3848 0.0585 0.4478 -0.0198 0.4478C-0.0792 0.4478 -0.117 0.4118 -0.117 0.3551V0.0284H-0.1917V0.3848C-0.1917 0.4631 -0.1332 0.5135 -0.0414 0.5135C0.0279 0.5135 0.072 0.4892 0.1161 0.4271V0.5ZM0.7317 0.4982V0.4415C0.7236 0.4433 0.72 0.4433 0.7155 0.4433C0.6894 0.4433 0.675 0.4298 0.675 0.4064V0.1436C0.675 0.0599 0.6138 0.0149 0.4977 0.0149C0.3834 0.0149 0.3132 0.059 0.3087 0.1679H0.3843C0.3906 0.1103 0.4248 0.0842 0.495 0.0842C0.5625 0.0842 0.6003 0.1094 0.6003 0.1544V0.1742C0.6003 0.2057 0.5814 0.2192 0.522 0.2264C0.4158 0.2399 0.3996 0.2435 0.3708 0.2552C0.3159 0.2777 0.288 0.32 0.288 0.3776C0.288 0.4631 0.3474 0.5135 0.4428 0.5135C0.5031 0.5135 0.5616 0.4883 0.603 0.4442C0.6111 0.4802 0.6435 0.5063 0.6804 0.5063C0.6957 0.5063 0.7074 0.5045 0.7317 0.4982ZM0.6003 0.3371C0.6003 0.4046 0.5319 0.4478 0.459 0.4478C0.4005 0.4478 0.3663 0.4271 0.3663 0.3758C0.3663 0.3263 0.3996 0.3047 0.4797 0.293C0.5589 0.2822 0.5751 0.2786 0.6003 0.2669Z",
    "fill": "#FFFFFF",
    "tag": "path"
   },
   {
    "d": "M 1.15198 -0.58696 A 1.29289 1.29289 0 1 1 0.70416 -1.08431",
    "fill": "none",
    "stroke": "#808080",
    "stroke-width": "0.03",
    "stroke-dasharray": "0.11283",
    "tag": "path"
   }
  ],
  "moon": {
   "cx": "1",
   "cy": "-1",
   "r": "0.29289",
   "fill": "#000080",
   "tag": "circle"
  }
 },
 "files": {
  "programs": [
   "lua.c",
   "luac.c"
  ],
  "core": [
   "lzio.c",
   "llex.c",
   "lparser.c",
   "lcode.c",
   "lopcodes.c",
   "lvm.c",
   "ldo.c",
   "lobject.c",
   "lstate.c",
   "lfunc.c",
   "lstring.c",
   "ltable.c",
   "ltm.c",
   "lgc.c",
   "lmem.c",
   "lapi.c",
   "ldebug.c",
   "ldump.c",
   "lundump.c",
   "lctype.c"
  ],
  "lib": [
   "lauxlib.c",
   "linit.c",
   "lbaselib.c",
   "lcorolib.c",
   "loadlib.c",
   "lmathlib.c",
   "lstrlib.c",
   "ltablib.c",
   "liolib.c",
   "loslib.c",
   "lutf8lib.c",
   "ldblib.c"
  ]
 },
 "totals": {
  "c": 34,
  "h": 27,
  "lines": 32202,
  "opcodes": 85
 },
 "counter": {
  "src": [
   "-- A single input for source-to-bytecode-to-result reconstruction (Lua 5.1+).",
   "local function make_counter(start)",
   "  local state = {value = start}",
   "  return function(delta)",
   "    state.value = state.value + delta",
   "    return state.value",
   "  end, state",
   "end",
   "",
   "local next_value, state = make_counter(40)",
   "setmetatable(state, {",
   "  __index = function(_, key)",
   "    if key == \"label\" then return \"counter\" end",
   "  end",
   "})",
   "print(state.label, next_value(2), next_value(3))",
   "",
   "local co = coroutine.create(function()",
   "  coroutine.yield(state.value)",
   "  return next_value(1)",
   "end)",
   "local ok1, first = coroutine.resume(co)",
   "print(\"yield\", ok1, first, coroutine.status(co))",
   "local ok2, last = coroutine.resume(co)",
   "print(\"return\", ok2, last, coroutine.status(co))",
   "local ok3, err = pcall(function() error(\"counter-error\", 0) end)",
   "print(\"protected\", ok3, err)",
   "assert(first == 45 and last == 46 and ok1 and ok2 and not ok3)"
  ],
  "out": [
   "counter\t42\t45",
   "yield\ttrue\t45\tsuspended",
   "return\ttrue\t46\tdead",
   "protected\tfalse\tcounter-error"
  ],
  "listing": [
   {
    "kind": "main",
    "where": "02_counter.lua:0,0",
    "n": 74,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 1,
      "op": "VARARGPREP",
      "args": "0",
      "cmt": ""
     },
     {
      "pc": 2,
      "line": 8,
      "op": "CLOSURE",
      "args": "0 0",
      "cmt": "<address>"
     },
     {
      "pc": 3,
      "line": 10,
      "op": "MOVE",
      "args": "1 0",
      "cmt": ""
     },
     {
      "pc": 4,
      "line": 10,
      "op": "LOADI",
      "args": "2 40",
      "cmt": ""
     },
     {
      "pc": 5,
      "line": 10,
      "op": "CALL",
      "args": "1 2 3",
      "cmt": "1 in 2 out"
     },
     {
      "pc": 6,
      "line": 11,
      "op": "GETTABUP",
      "args": "3 0 0",
      "cmt": "_ENV \"setmetatable\""
     },
     {
      "pc": 7,
      "line": 11,
      "op": "MOVE",
      "args": "4 2",
      "cmt": ""
     },
     {
      "pc": 8,
      "line": 11,
      "op": "NEWTABLE",
      "args": "5 1 0",
      "cmt": "0"
     },
     {
      "pc": 9,
      "line": 11,
      "op": "EXTRAARG",
      "args": "0",
      "cmt": ""
     },
     {
      "pc": 10,
      "line": 14,
      "op": "CLOSURE",
      "args": "6 1",
      "cmt": "<address>"
     },
     {
      "pc": 11,
      "line": 14,
      "op": "SETFIELD",
      "args": "5 1 6",
      "cmt": "\"__index\""
     },
     {
      "pc": 12,
      "line": 11,
      "op": "CALL",
      "args": "3 3 1",
      "cmt": "2 in 0 out"
     },
     {
      "pc": 13,
      "line": 16,
      "op": "GETTABUP",
      "args": "3 0 2",
      "cmt": "_ENV \"print\""
     },
     {
      "pc": 14,
      "line": 16,
      "op": "GETFIELD",
      "args": "4 2 3",
      "cmt": "\"label\""
     },
     {
      "pc": 15,
      "line": 16,
      "op": "MOVE",
      "args": "5 1",
      "cmt": ""
     },
     {
      "pc": 16,
      "line": 16,
      "op": "LOADI",
      "args": "6 2",
      "cmt": ""
     },
     {
      "pc": 17,
      "line": 16,
      "op": "CALL",
      "args": "5 2 2",
      "cmt": "1 in 1 out"
     },
     {
      "pc": 18,
      "line": 16,
      "op": "MOVE",
      "args": "6 1",
      "cmt": ""
     },
     {
      "pc": 19,
      "line": 16,
      "op": "LOADI",
      "args": "7 3",
      "cmt": ""
     },
     {
      "pc": 20,
      "line": 16,
      "op": "CALL",
      "args": "6 2 0",
      "cmt": "1 in all out"
     },
     {
      "pc": 21,
      "line": 16,
      "op": "CALL",
      "args": "3 0 1",
      "cmt": "all in 0 out"
     },
     {
      "pc": 22,
      "line": 18,
      "op": "GETTABUP",
      "args": "3 0 4",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 23,
      "line": 18,
      "op": "GETFIELD",
      "args": "3 3 5",
      "cmt": "\"create\""
     },
     {
      "pc": 24,
      "line": 21,
      "op": "CLOSURE",
      "args": "4 2",
      "cmt": "<address>"
     },
     {
      "pc": 25,
      "line": 18,
      "op": "CALL",
      "args": "3 2 2",
      "cmt": "1 in 1 out"
     },
     {
      "pc": 26,
      "line": 22,
      "op": "GETTABUP",
      "args": "4 0 4",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 27,
      "line": 22,
      "op": "GETFIELD",
      "args": "4 4 6",
      "cmt": "\"resume\""
     },
     {
      "pc": 28,
      "line": 22,
      "op": "MOVE",
      "args": "5 3",
      "cmt": ""
     },
     {
      "pc": 29,
      "line": 22,
      "op": "CALL",
      "args": "4 2 3",
      "cmt": "1 in 2 out"
     },
     {
      "pc": 30,
      "line": 23,
      "op": "GETTABUP",
      "args": "6 0 2",
      "cmt": "_ENV \"print\""
     },
     {
      "pc": 31,
      "line": 23,
      "op": "LOADK",
      "args": "7 7",
      "cmt": "\"yield\""
     },
     {
      "pc": 32,
      "line": 23,
      "op": "MOVE",
      "args": "8 4",
      "cmt": ""
     },
     {
      "pc": 33,
      "line": 23,
      "op": "MOVE",
      "args": "9 5",
      "cmt": ""
     },
     {
      "pc": 34,
      "line": 23,
      "op": "GETTABUP",
      "args": "10 0 4",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 35,
      "line": 23,
      "op": "GETFIELD",
      "args": "10 10 8",
      "cmt": "\"status\""
     },
     {
      "pc": 36,
      "line": 23,
      "op": "MOVE",
      "args": "11 3",
      "cmt": ""
     },
     {
      "pc": 37,
      "line": 23,
      "op": "CALL",
      "args": "10 2 0",
      "cmt": "1 in all out"
     },
     {
      "pc": 38,
      "line": 23,
      "op": "CALL",
      "args": "6 0 1",
      "cmt": "all in 0 out"
     },
     {
      "pc": 39,
      "line": 24,
      "op": "GETTABUP",
      "args": "6 0 4",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 40,
      "line": 24,
      "op": "GETFIELD",
      "args": "6 6 6",
      "cmt": "\"resume\""
     },
     {
      "pc": 41,
      "line": 24,
      "op": "MOVE",
      "args": "7 3",
      "cmt": ""
     },
     {
      "pc": 42,
      "line": 24,
      "op": "CALL",
      "args": "6 2 3",
      "cmt": "1 in 2 out"
     },
     {
      "pc": 43,
      "line": 25,
      "op": "GETTABUP",
      "args": "8 0 2",
      "cmt": "_ENV \"print\""
     },
     {
      "pc": 44,
      "line": 25,
      "op": "LOADK",
      "args": "9 9",
      "cmt": "\"return\""
     },
     {
      "pc": 45,
      "line": 25,
      "op": "MOVE",
      "args": "10 6",
      "cmt": ""
     },
     {
      "pc": 46,
      "line": 25,
      "op": "MOVE",
      "args": "11 7",
      "cmt": ""
     },
     {
      "pc": 47,
      "line": 25,
      "op": "GETTABUP",
      "args": "12 0 4",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 48,
      "line": 25,
      "op": "GETFIELD",
      "args": "12 12 8",
      "cmt": "\"status\""
     },
     {
      "pc": 49,
      "line": 25,
      "op": "MOVE",
      "args": "13 3",
      "cmt": ""
     },
     {
      "pc": 50,
      "line": 25,
      "op": "CALL",
      "args": "12 2 0",
      "cmt": "1 in all out"
     },
     {
      "pc": 51,
      "line": 25,
      "op": "CALL",
      "args": "8 0 1",
      "cmt": "all in 0 out"
     },
     {
      "pc": 52,
      "line": 26,
      "op": "GETTABUP",
      "args": "8 0 10",
      "cmt": "_ENV \"pcall\""
     },
     {
      "pc": 53,
      "line": 26,
      "op": "CLOSURE",
      "args": "9 3",
      "cmt": "<address>"
     },
     {
      "pc": 54,
      "line": 26,
      "op": "CALL",
      "args": "8 2 3",
      "cmt": "1 in 2 out"
     },
     {
      "pc": 55,
      "line": 27,
      "op": "GETTABUP",
      "args": "10 0 2",
      "cmt": "_ENV \"print\""
     },
     {
      "pc": 56,
      "line": 27,
      "op": "LOADK",
      "args": "11 11",
      "cmt": "\"protected\""
     },
     {
      "pc": 57,
      "line": 27,
      "op": "MOVE",
      "args": "12 8",
      "cmt": ""
     },
     {
      "pc": 58,
      "line": 27,
      "op": "MOVE",
      "args": "13 9",
      "cmt": ""
     },
     {
      "pc": 59,
      "line": 27,
      "op": "CALL",
      "args": "10 4 1",
      "cmt": "3 in 0 out"
     },
     {
      "pc": 60,
      "line": 28,
      "op": "GETTABUP",
      "args": "10 0 12",
      "cmt": "_ENV \"assert\""
     },
     {
      "pc": 61,
      "line": 28,
      "op": "EQI",
      "args": "5 45 0",
      "cmt": ""
     },
     {
      "pc": 62,
      "line": 28,
      "op": "JMP",
      "args": "8",
      "cmt": "to 71"
     },
     {
      "pc": 63,
      "line": 28,
      "op": "EQI",
      "args": "7 46 0",
      "cmt": ""
     },
     {
      "pc": 64,
      "line": 28,
      "op": "JMP",
      "args": "6",
      "cmt": "to 71"
     },
     {
      "pc": 65,
      "line": 28,
      "op": "TESTSET",
      "args": "11 4 0",
      "cmt": ""
     },
     {
      "pc": 66,
      "line": 28,
      "op": "JMP",
      "args": "6",
      "cmt": "to 73"
     },
     {
      "pc": 67,
      "line": 28,
      "op": "TESTSET",
      "args": "11 6 0",
      "cmt": ""
     },
     {
      "pc": 68,
      "line": 28,
      "op": "JMP",
      "args": "4",
      "cmt": "to 73"
     },
     {
      "pc": 69,
      "line": 28,
      "op": "NOT",
      "args": "11 8",
      "cmt": ""
     },
     {
      "pc": 70,
      "line": 28,
      "op": "JMP",
      "args": "2",
      "cmt": "to 73"
     },
     {
      "pc": 71,
      "line": 28,
      "op": "LFALSESKIP",
      "args": "11",
      "cmt": ""
     },
     {
      "pc": 72,
      "line": 28,
      "op": "LOADTRUE",
      "args": "11",
      "cmt": ""
     },
     {
      "pc": 73,
      "line": 28,
      "op": "CALL",
      "args": "10 2 1",
      "cmt": "1 in 0 out"
     },
     {
      "pc": 74,
      "line": 28,
      "op": "RETURN",
      "args": "10 1 1k",
      "cmt": "0 out"
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"setmetatable\""
     },
     {
      "k": 1,
      "type": "S",
      "value": "\"__index\""
     },
     {
      "k": 2,
      "type": "S",
      "value": "\"print\""
     },
     {
      "k": 3,
      "type": "S",
      "value": "\"label\""
     },
     {
      "k": 4,
      "type": "S",
      "value": "\"coroutine\""
     },
     {
      "k": 5,
      "type": "S",
      "value": "\"create\""
     },
     {
      "k": 6,
      "type": "S",
      "value": "\"resume\""
     },
     {
      "k": 7,
      "type": "S",
      "value": "\"yield\""
     },
     {
      "k": 8,
      "type": "S",
      "value": "\"status\""
     },
     {
      "k": 9,
      "type": "S",
      "value": "\"return\""
     },
     {
      "k": 10,
      "type": "S",
      "value": "\"pcall\""
     },
     {
      "k": 11,
      "type": "S",
      "value": "\"protected\""
     },
     {
      "k": 12,
      "type": "S",
      "value": "\"assert\""
     }
    ],
    "locals": [
     {
      "n": 0,
      "name": "make_counter",
      "from": 3,
      "to": 75
     },
     {
      "n": 1,
      "name": "next_value",
      "from": 6,
      "to": 75
     },
     {
      "n": 2,
      "name": "state",
      "from": 6,
      "to": 75
     },
     {
      "n": 3,
      "name": "co",
      "from": 26,
      "to": 75
     },
     {
      "n": 4,
      "name": "ok1",
      "from": 30,
      "to": 75
     },
     {
      "n": 5,
      "name": "first",
      "from": 30,
      "to": 75
     },
     {
      "n": 6,
      "name": "ok2",
      "from": 43,
      "to": 75
     },
     {
      "n": 7,
      "name": "last",
      "from": 43,
      "to": 75
     },
     {
      "n": 8,
      "name": "ok3",
      "from": 55,
      "to": 75
     },
     {
      "n": 9,
      "name": "err",
      "from": 55,
      "to": 75
     }
    ],
    "upvalues": [
     {
      "n": 0,
      "name": "_ENV",
      "instack": 1,
      "idx": 0
     }
    ]
   },
   {
    "kind": "function",
    "where": "02_counter.lua:2,8",
    "n": 7,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 3,
      "op": "NEWTABLE",
      "args": "1 1 0",
      "cmt": "0"
     },
     {
      "pc": 2,
      "line": 3,
      "op": "EXTRAARG",
      "args": "0",
      "cmt": ""
     },
     {
      "pc": 3,
      "line": 3,
      "op": "SETFIELD",
      "args": "1 0 0",
      "cmt": "\"value\""
     },
     {
      "pc": 4,
      "line": 7,
      "op": "CLOSURE",
      "args": "2 0",
      "cmt": "<address>"
     },
     {
      "pc": 5,
      "line": 7,
      "op": "MOVE",
      "args": "3 1",
      "cmt": ""
     },
     {
      "pc": 6,
      "line": 7,
      "op": "RETURN",
      "args": "2 3 0k",
      "cmt": "2 out"
     },
     {
      "pc": 7,
      "line": 8,
      "op": "RETURN",
      "args": "2 1 0k",
      "cmt": "0 out"
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"value\""
     }
    ],
    "locals": [
     {
      "n": 0,
      "name": "start",
      "from": 1,
      "to": 8
     },
     {
      "n": 1,
      "name": "state",
      "from": 4,
      "to": 8
     }
    ],
    "upvalues": []
   },
   {
    "kind": "function",
    "where": "02_counter.lua:4,7",
    "n": 7,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 5,
      "op": "GETTABUP",
      "args": "1 0 0",
      "cmt": "state \"value\""
     },
     {
      "pc": 2,
      "line": 5,
      "op": "ADD",
      "args": "1 1 0",
      "cmt": ""
     },
     {
      "pc": 3,
      "line": 5,
      "op": "MMBIN",
      "args": "1 0 6",
      "cmt": "__add"
     },
     {
      "pc": 4,
      "line": 5,
      "op": "SETTABUP",
      "args": "0 0 1",
      "cmt": "state \"value\""
     },
     {
      "pc": 5,
      "line": 6,
      "op": "GETTABUP",
      "args": "1 0 0",
      "cmt": "state \"value\""
     },
     {
      "pc": 6,
      "line": 6,
      "op": "RETURN1",
      "args": "1",
      "cmt": ""
     },
     {
      "pc": 7,
      "line": 7,
      "op": "RETURN0",
      "args": "",
      "cmt": ""
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"value\""
     }
    ],
    "locals": [
     {
      "n": 0,
      "name": "delta",
      "from": 1,
      "to": 8
     }
    ],
    "upvalues": [
     {
      "n": 0,
      "name": "state",
      "instack": 1,
      "idx": 1
     }
    ]
   },
   {
    "kind": "function",
    "where": "02_counter.lua:12,14",
    "n": 5,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 13,
      "op": "EQK",
      "args": "1 0 0",
      "cmt": "\"label\""
     },
     {
      "pc": 2,
      "line": 13,
      "op": "JMP",
      "args": "2",
      "cmt": "to 5"
     },
     {
      "pc": 3,
      "line": 13,
      "op": "LOADK",
      "args": "2 1",
      "cmt": "\"counter\""
     },
     {
      "pc": 4,
      "line": 13,
      "op": "RETURN1",
      "args": "2",
      "cmt": ""
     },
     {
      "pc": 5,
      "line": 14,
      "op": "RETURN0",
      "args": "",
      "cmt": ""
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"label\""
     },
     {
      "k": 1,
      "type": "S",
      "value": "\"counter\""
     }
    ],
    "locals": [
     {
      "n": 0,
      "name": "_",
      "from": 1,
      "to": 6
     },
     {
      "n": 1,
      "name": "key",
      "from": 1,
      "to": 6
     }
    ],
    "upvalues": [],
    "params": "2",
    "slots": 3,
    "n_upvalues": 0,
    "n_locals": 2,
    "n_constants": 2,
    "functions": 0
   },
   {
    "kind": "function",
    "where": "02_counter.lua:18,21",
    "n": 9,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 19,
      "op": "GETTABUP",
      "args": "0 0 0",
      "cmt": "_ENV \"coroutine\""
     },
     {
      "pc": 2,
      "line": 19,
      "op": "GETFIELD",
      "args": "0 0 1",
      "cmt": "\"yield\""
     },
     {
      "pc": 3,
      "line": 19,
      "op": "GETTABUP",
      "args": "1 1 2",
      "cmt": "state \"value\""
     },
     {
      "pc": 4,
      "line": 19,
      "op": "CALL",
      "args": "0 2 1",
      "cmt": "1 in 0 out"
     },
     {
      "pc": 5,
      "line": 20,
      "op": "GETUPVAL",
      "args": "0 2",
      "cmt": "next_value"
     },
     {
      "pc": 6,
      "line": 20,
      "op": "LOADI",
      "args": "1 1",
      "cmt": ""
     },
     {
      "pc": 7,
      "line": 20,
      "op": "TAILCALL",
      "args": "0 2 0",
      "cmt": "1 in"
     },
     {
      "pc": 8,
      "line": 20,
      "op": "RETURN",
      "args": "0 0 0",
      "cmt": "all out"
     },
     {
      "pc": 9,
      "line": 21,
      "op": "RETURN0",
      "args": "",
      "cmt": ""
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"coroutine\""
     },
     {
      "k": 1,
      "type": "S",
      "value": "\"yield\""
     },
     {
      "k": 2,
      "type": "S",
      "value": "\"value\""
     }
    ],
    "locals": [],
    "upvalues": [
     {
      "n": 0,
      "name": "_ENV",
      "instack": 0,
      "idx": 0
     },
     {
      "n": 1,
      "name": "state",
      "instack": 1,
      "idx": 2
     },
     {
      "n": 2,
      "name": "next_value",
      "instack": 1,
      "idx": 1
     }
    ],
    "params": "0",
    "slots": 2,
    "n_upvalues": 3,
    "n_locals": 0,
    "n_constants": 3,
    "functions": 0
   },
   {
    "kind": "function",
    "where": "02_counter.lua:26,26",
    "n": 5,
    "bytes": 0,
    "code": [
     {
      "pc": 1,
      "line": 26,
      "op": "GETTABUP",
      "args": "0 0 0",
      "cmt": "_ENV \"error\""
     },
     {
      "pc": 2,
      "line": 26,
      "op": "LOADK",
      "args": "1 1",
      "cmt": "\"counter-error\""
     },
     {
      "pc": 3,
      "line": 26,
      "op": "LOADI",
      "args": "2 0",
      "cmt": ""
     },
     {
      "pc": 4,
      "line": 26,
      "op": "CALL",
      "args": "0 3 1",
      "cmt": "2 in 0 out"
     },
     {
      "pc": 5,
      "line": 26,
      "op": "RETURN0",
      "args": "",
      "cmt": ""
     }
    ],
    "constants": [
     {
      "k": 0,
      "type": "S",
      "value": "\"error\""
     },
     {
      "k": 1,
      "type": "S",
      "value": "\"counter-error\""
     }
    ],
    "locals": [],
    "upvalues": [
     {
      "n": 0,
      "name": "_ENV",
      "instack": 0,
      "idx": 0
     }
    ]
   }
  ]
 },
 "chapters": {
  "value": {
   "file": "c04_value.lua",
   "src": [
    "-- 03 一个值：变量没有类型，值有；数字分整数与浮点两种子类型",
    "local x = 1",
    "print(type(x), math.type(x))",
    "x = \"one\"",
    "print(type(x))",
    "x = {}",
    "print(type(x))",
    "print(math.type(3), math.type(3.0), 3 == 3.0)",
    "print(math.maxinteger + 1 == math.mininteger)",
    "print(2^53 + 1 == 2^53)"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c04_value.lua",
     "out": [
      "number\tinteger",
      "string",
      "table",
      "integer\tfloat\ttrue",
      "true",
      "true"
     ],
     "listing": null
    }
   ]
  },
  "lex": {
   "file": "c05_lex.lua",
   "src": [
    "-- 04 读入与记号：保留字不能当名字；global 在默认构建里仍可以",
    "print(load(\"local while = 1\"))",
    "local global = 5",
    "print(global)",
    "local a = 1--[[ 注释 ]]+2",
    "print(a)",
    "print(0x10, 1e2, 7 // 2)"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c05_lex.lua",
     "out": [
      "nil\t[string \"local while = 1\"]:1: <name> expected near 'while'",
      "5",
      "3",
      "16\t100.0\t3"
     ],
     "listing": null
    }
   ]
  },
  "parse": {
   "file": "c06_compile.lua",
   "src": [
    "-- 05 边读边生成：用 luac -l 看这三行编译成什么",
    "local a, b, c = 1, 2, 3",
    "a = b + c * 2",
    "local d = 2 * 3"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/luac.exe -l -p chapters/c06_compile.lua",
     "out": [
      "",
      "main <chapters/c06_compile.lua:0,0> (10 instructions at <address>)",
      "0+ params, 4 slots, 1 upvalue, 4 locals, 1 constant, 0 functions",
      "\t1\t[1]\tVARARGPREP\t0",
      "\t2\t[2]\tLOADI    \t0 1",
      "\t3\t[2]\tLOADI    \t1 2",
      "\t4\t[2]\tLOADI    \t2 3",
      "\t5\t[3]\tMULK     \t3 2 0\t; 2",
      "\t6\t[3]\tMMBINK   \t2 0 8 0\t; __mul 2",
      "\t7\t[3]\tADD      \t0 1 3",
      "\t8\t[3]\tMMBIN    \t1 3 6\t; __add",
      "\t9\t[4]\tLOADI    \t3 6",
      "\t10\t[4]\tRETURN   \t4 1 1\t; 0 out"
     ],
     "listing": [
      {
       "kind": "main",
       "where": "chapters/c06_compile.lua:0,0",
       "n": 10,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 1,
         "op": "VARARGPREP",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 2,
         "line": 2,
         "op": "LOADI",
         "args": "0 1",
         "cmt": ""
        },
        {
         "pc": 3,
         "line": 2,
         "op": "LOADI",
         "args": "1 2",
         "cmt": ""
        },
        {
         "pc": 4,
         "line": 2,
         "op": "LOADI",
         "args": "2 3",
         "cmt": ""
        },
        {
         "pc": 5,
         "line": 3,
         "op": "MULK",
         "args": "3 2 0",
         "cmt": "2"
        },
        {
         "pc": 6,
         "line": 3,
         "op": "MMBINK",
         "args": "2 0 8 0",
         "cmt": "__mul 2"
        },
        {
         "pc": 7,
         "line": 3,
         "op": "ADD",
         "args": "0 1 3",
         "cmt": ""
        },
        {
         "pc": 8,
         "line": 3,
         "op": "MMBIN",
         "args": "1 3 6",
         "cmt": "__add"
        },
        {
         "pc": 9,
         "line": 4,
         "op": "LOADI",
         "args": "3 6",
         "cmt": ""
        },
        {
         "pc": 10,
         "line": 4,
         "op": "RETURN",
         "args": "4 1 1",
         "cmt": "0 out"
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      }
     ]
    }
   ]
  },
  "vm": {
   "file": "c08_vm.lua",
   "src": [
    "-- 07 解释循环：字符串加数字，为什么 5.3 与 5.5 结果不同（放进局部变量，编出 ADD 与 MMBIN）",
    "local s, n = \"10\", 1",
    "local r = s + n",
    "print(r, math.type(r))",
    "print(\"3.0\" + n)",
    "print(pcall(function() return {} + n end))"
   ],
   "runs": [
    {
     "cmd": "<build>/5.3.6/lua.exe chapters/c08_vm.lua",
     "out": [
      "11.0\tfloat",
      "4.0",
      "false\tchapters/c08_vm.lua:6: attempt to perform arithmetic on a table value"
     ],
     "listing": null
    },
    {
     "cmd": "<build>/5.4.9/lua.exe chapters/c08_vm.lua",
     "out": [
      "11\tinteger",
      "4.0",
      "false\tchapters/c08_vm.lua:6: attempt to perform arithmetic on a table value"
     ],
     "listing": null
    },
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c08_vm.lua",
     "out": [
      "11\tinteger",
      "4.0",
      "false\tchapters/c08_vm.lua:6: attempt to perform arithmetic on a table value"
     ],
     "listing": null
    },
    {
     "cmd": "<build>/5.5.1/luac.exe -l -p chapters/c08_vm.lua",
     "out": [
      "",
      "main <chapters/c08_vm.lua:0,0> (23 instructions at <address>)",
      "0+ params, 7 slots, 1 upvalue, 3 locals, 6 constants, 1 function",
      "\t1\t[1]\tVARARGPREP\t0",
      "\t2\t[2]\tLOADK    \t0 0\t; \"10\"",
      "\t3\t[2]\tLOADI    \t1 1",
      "\t4\t[3]\tADD      \t2 0 1",
      "\t5\t[3]\tMMBIN    \t0 1 6\t; __add",
      "\t6\t[4]\tGETTABUP \t3 0 1\t; _ENV \"print\"",
      "\t7\t[4]\tMOVE     \t4 2",
      "\t8\t[4]\tGETTABUP \t5 0 2\t; _ENV \"math\"",
      "\t9\t[4]\tGETFIELD \t5 5 3\t; \"type\"",
      "\t10\t[4]\tMOVE     \t6 2",
      "\t11\t[4]\tCALL     \t5 2 0\t; 1 in all out",
      "\t12\t[4]\tCALL     \t3 0 1\t; all in 0 out",
      "\t13\t[5]\tGETTABUP \t3 0 1\t; _ENV \"print\"",
      "\t14\t[5]\tLOADK    \t4 4\t; \"3.0\"",
      "\t15\t[5]\tADD      \t4 4 1",
      "\t16\t[5]\tMMBIN    \t4 1 6\t; __add",
      "\t17\t[5]\tCALL     \t3 2 1\t; 1 in 0 out",
      "\t18\t[6]\tGETTABUP \t3 0 1\t; _ENV \"print\"",
      "\t19\t[6]\tGETTABUP \t4 0 5\t; _ENV \"pcall\"",
      "\t20\t[6]\tCLOSURE  \t5 0\t; <address>",
      "\t21\t[6]\tCALL     \t4 2 0\t; 1 in all out",
      "\t22\t[6]\tCALL     \t3 0 1\t; all in 0 out",
      "\t23\t[6]\tRETURN   \t3 1 1k\t; 0 out",
      "",
      "function <chapters/c08_vm.lua:6,6> (7 instructions at <address>)",
      "0 params, 2 slots, 1 upvalue, 0 locals, 0 constants, 0 functions",
      "\t1\t[6]\tNEWTABLE \t0 0 0\t; 0",
      "\t2\t[6]\tEXTRAARG \t0",
      "\t3\t[6]\tGETUPVAL \t1 0\t; n",
      "\t4\t[6]\tADD      \t0 0 1",
      "\t5\t[6]\tMMBIN    \t0 1 6\t; __add",
      "\t6\t[6]\tRETURN1  \t0",
      "\t7\t[6]\tRETURN0"
     ],
     "listing": [
      {
       "kind": "main",
       "where": "chapters/c08_vm.lua:0,0",
       "n": 23,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 1,
         "op": "VARARGPREP",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 2,
         "line": 2,
         "op": "LOADK",
         "args": "0 0",
         "cmt": "\"10\""
        },
        {
         "pc": 3,
         "line": 2,
         "op": "LOADI",
         "args": "1 1",
         "cmt": ""
        },
        {
         "pc": 4,
         "line": 3,
         "op": "ADD",
         "args": "2 0 1",
         "cmt": ""
        },
        {
         "pc": 5,
         "line": 3,
         "op": "MMBIN",
         "args": "0 1 6",
         "cmt": "__add"
        },
        {
         "pc": 6,
         "line": 4,
         "op": "GETTABUP",
         "args": "3 0 1",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 7,
         "line": 4,
         "op": "MOVE",
         "args": "4 2",
         "cmt": ""
        },
        {
         "pc": 8,
         "line": 4,
         "op": "GETTABUP",
         "args": "5 0 2",
         "cmt": "_ENV \"math\""
        },
        {
         "pc": 9,
         "line": 4,
         "op": "GETFIELD",
         "args": "5 5 3",
         "cmt": "\"type\""
        },
        {
         "pc": 10,
         "line": 4,
         "op": "MOVE",
         "args": "6 2",
         "cmt": ""
        },
        {
         "pc": 11,
         "line": 4,
         "op": "CALL",
         "args": "5 2 0",
         "cmt": "1 in all out"
        },
        {
         "pc": 12,
         "line": 4,
         "op": "CALL",
         "args": "3 0 1",
         "cmt": "all in 0 out"
        },
        {
         "pc": 13,
         "line": 5,
         "op": "GETTABUP",
         "args": "3 0 1",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 14,
         "line": 5,
         "op": "LOADK",
         "args": "4 4",
         "cmt": "\"3.0\""
        },
        {
         "pc": 15,
         "line": 5,
         "op": "ADD",
         "args": "4 4 1",
         "cmt": ""
        },
        {
         "pc": 16,
         "line": 5,
         "op": "MMBIN",
         "args": "4 1 6",
         "cmt": "__add"
        },
        {
         "pc": 17,
         "line": 5,
         "op": "CALL",
         "args": "3 2 1",
         "cmt": "1 in 0 out"
        },
        {
         "pc": 18,
         "line": 6,
         "op": "GETTABUP",
         "args": "3 0 1",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 19,
         "line": 6,
         "op": "GETTABUP",
         "args": "4 0 5",
         "cmt": "_ENV \"pcall\""
        },
        {
         "pc": 20,
         "line": 6,
         "op": "CLOSURE",
         "args": "5 0",
         "cmt": "<address>"
        },
        {
         "pc": 21,
         "line": 6,
         "op": "CALL",
         "args": "4 2 0",
         "cmt": "1 in all out"
        },
        {
         "pc": 22,
         "line": 6,
         "op": "CALL",
         "args": "3 0 1",
         "cmt": "all in 0 out"
        },
        {
         "pc": 23,
         "line": 6,
         "op": "RETURN",
         "args": "3 1 1k",
         "cmt": "0 out"
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      },
      {
       "kind": "function",
       "where": "chapters/c08_vm.lua:6,6",
       "n": 7,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 6,
         "op": "NEWTABLE",
         "args": "0 0 0",
         "cmt": "0"
        },
        {
         "pc": 2,
         "line": 6,
         "op": "EXTRAARG",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 3,
         "line": 6,
         "op": "GETUPVAL",
         "args": "1 0",
         "cmt": "n"
        },
        {
         "pc": 4,
         "line": 6,
         "op": "ADD",
         "args": "0 0 1",
         "cmt": ""
        },
        {
         "pc": 5,
         "line": 6,
         "op": "MMBIN",
         "args": "0 1 6",
         "cmt": "__add"
        },
        {
         "pc": 6,
         "line": 6,
         "op": "RETURN1",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 7,
         "line": 6,
         "op": "RETURN0",
         "args": "",
         "cmt": ""
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      }
     ]
    }
   ]
  },
  "call": {
   "file": "c09_call.lua",
   "src": [
    "-- 08 调用：Lua 调 Lua 不占 C 栈；经过 C 函数就占；尾调用不占新帧",
    "local function deep(n)",
    "  if n == 0 then return 0 end",
    "  return 1 + deep(n - 1)",
    "end",
    "print(deep(100000))",
    "",
    "local function probe(lo, hi)            -- 找出非尾递归能走多深",
    "  while lo < hi do",
    "    local mid = (lo + hi + 1) // 2",
    "    if pcall(deep, mid) then lo = mid else hi = mid - 1 end",
    "  end",
    "  return lo",
    "end",
    "local max = probe(100000, 1000000)",
    "print(\"deepest\", max)",
    "print(select(2, pcall(deep, max + 1)))",
    "",
    "local level = 0",
    "local function viapcall()",
    "  level = level + 1",
    "  local ok, err = pcall(viapcall)",
    "  if not ok then error(err, 0) end",
    "end",
    "print(pcall(viapcall))",
    "print(\"level\", level)",
    "",
    "local function loop(n)",
    "  if n == 0 then return \"done\" end",
    "  return loop(n - 1)",
    "end",
    "print(loop(10000000))"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c09_call.lua",
     "out": [
      "100000",
      "deepest\t499990",
      "chapters/c09_call.lua:4: stack overflow",
      "false\tC stack overflow",
      "level\t197",
      "done"
     ],
     "listing": null
    }
   ]
  },
  "closure": {
   "file": "c10_closure.lua",
   "src": [
    "-- 09 闭包：函数是值；for 循环每一轮都有新的 i；while 循环共用同一个 j",
    "local function twice(f, x) return f(f(x)) end",
    "local add3 = function(n) return n + 3 end",
    "print(twice(add3, 1))",
    "",
    "local fs = {}",
    "for i = 1, 3 do",
    "  fs[i] = function() return i end",
    "end",
    "print(fs[1](), fs[2](), fs[3]())",
    "",
    "local gs = {}",
    "local j = 0",
    "while j < 3 do",
    "  j = j + 1",
    "  gs[j] = function() return j end",
    "end",
    "print(gs[1](), gs[2](), gs[3]())"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c10_closure.lua",
     "out": [
      "7",
      "1\t2\t3",
      "3\t3\t3"
     ],
     "listing": null
    },
    {
     "cmd": "<build>/5.5.1/luac.exe -l -p chapters/c10_closure.lua",
     "out": [
      "",
      "main <chapters/c10_closure.lua:0,0> (46 instructions at <address>)",
      "0+ params, 9 slots, 1 upvalue, 8 locals, 1 constant, 4 functions",
      "\t1\t[1]\tVARARGPREP\t0",
      "\t2\t[2]\tCLOSURE  \t0 0\t; <address>",
      "\t3\t[3]\tCLOSURE  \t1 1\t; <address>",
      "\t4\t[4]\tGETTABUP \t2 0 0\t; _ENV \"print\"",
      "\t5\t[4]\tMOVE     \t3 0",
      "\t6\t[4]\tMOVE     \t4 1",
      "\t7\t[4]\tLOADI    \t5 1",
      "\t8\t[4]\tCALL     \t3 3 0\t; 2 in all out",
      "\t9\t[4]\tCALL     \t2 0 1\t; all in 0 out",
      "\t10\t[6]\tNEWTABLE \t2 0 0\t; 0",
      "\t11\t[6]\tEXTRAARG \t0",
      "\t12\t[7]\tLOADI    \t3 1",
      "\t13\t[7]\tLOADI    \t4 3",
      "\t14\t[7]\tLOADI    \t5 1",
      "\t15\t[7]\tFORPREP  \t3 3\t; exit to 20",
      "\t16\t[8]\tCLOSURE  \t6 2\t; <address>",
      "\t17\t[8]\tSETTABLE \t2 5 6",
      "\t18\t[8]\tCLOSE    \t5",
      "\t19\t[7]\tFORLOOP  \t3 4\t; to 16",
      "\t20\t[10]\tGETTABUP \t3 0 0\t; _ENV \"print\"",
      "\t21\t[10]\tGETI     \t4 2 1",
      "\t22\t[10]\tCALL     \t4 1 2\t; 0 in 1 out",
      "\t23\t[10]\tGETI     \t5 2 2",
      "\t24\t[10]\tCALL     \t5 1 2\t; 0 in 1 out",
      "\t25\t[10]\tGETI     \t6 2 3",
      "\t26\t[10]\tCALL     \t6 1 0\t; 0 in all out",
      "\t27\t[10]\tCALL     \t3 0 1\t; all in 0 out",
      "\t28\t[12]\tNEWTABLE \t3 0 0\t; 0",
      "\t29\t[12]\tEXTRAARG \t0",
      "\t30\t[13]\tLOADI    \t4 0",
      "\t31\t[14]\tLTI      \t4 3 0",
      "\t32\t[14]\tJMP      \t5\t; to 38",
      "\t33\t[15]\tADDI     \t4 4 1",
      "\t34\t[15]\tMMBINI   \t4 1 6 0\t; __add",
      "\t35\t[16]\tCLOSURE  \t5 3\t; <address>",
      "\t36\t[16]\tSETTABLE \t3 4 5",
      "\t37\t[16]\tJMP      \t-7\t; to 31",
      "\t38\t[18]\tGETTABUP \t5 0 0\t; _ENV \"print\"",
      "\t39\t[18]\tGETI     \t6 3 1",
      "\t40\t[18]\tCALL     \t6 1 2\t; 0 in 1 out",
      "\t41\t[18]\tGETI     \t7 3 2",
      "\t42\t[18]\tCALL     \t7 1 2\t; 0 in 1 out",
      "\t43\t[18]\tGETI     \t8 3 3",
      "\t44\t[18]\tCALL     \t8 1 0\t; 0 in all out",
      "\t45\t[18]\tCALL     \t5 0 1\t; all in 0 out",
      "\t46\t[18]\tRETURN   \t5 1 1k\t; 0 out",
      "",
      "function <chapters/c10_closure.lua:2,2> (7 instructions at <address>)",
      "2 params, 5 slots, 0 upvalues, 2 locals, 0 constants, 0 functions",
      "\t1\t[2]\tMOVE     \t2 0",
      "\t2\t[2]\tMOVE     \t3 0",
      "\t3\t[2]\tMOVE     \t4 1",
      "\t4\t[2]\tCALL     \t3 2 0\t; 1 in all out",
      "\t5\t[2]\tTAILCALL \t2 0 0\t; -1 in",
      "\t6\t[2]\tRETURN   \t2 0 0\t; all out",
      "\t7\t[2]\tRETURN0  \t",
      "",
      "function <chapters/c10_closure.lua:3,3> (4 instructions at <address>)",
      "1 param, 2 slots, 0 upvalues, 1 local, 0 constants, 0 functions",
      "\t1\t[3]\tADDI     \t1 0 3",
      "\t2\t[3]\tMMBINI   \t0 3 6 0\t; __add",
      "\t3\t[3]\tRETURN1  \t1",
      "\t4\t[3]\tRETURN0  \t",
      "",
      "function <chapters/c10_closure.lua:8,8> (3 instructions at <address>)",
      "0 params, 2 slots, 1 upvalue, 0 locals, 0 constants, 0 functions",
      "\t1\t[8]\tGETUPVAL \t0 0\t; i",
      "\t2\t[8]\tRETURN1  \t0",
      "\t3\t[8]\tRETURN0  \t",
      "",
      "function <chapters/c10_closure.lua:16,16> (3 instructions at <address>)",
      "0 params, 2 slots, 1 upvalue, 0 locals, 0 constants, 0 functions",
      "\t1\t[16]\tGETUPVAL \t0 0\t; j",
      "\t2\t[16]\tRETURN1  \t0",
      "\t3\t[16]\tRETURN0"
     ],
     "listing": [
      {
       "kind": "main",
       "where": "chapters/c10_closure.lua:0,0",
       "n": 46,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 1,
         "op": "VARARGPREP",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 2,
         "line": 2,
         "op": "CLOSURE",
         "args": "0 0",
         "cmt": "<address>"
        },
        {
         "pc": 3,
         "line": 3,
         "op": "CLOSURE",
         "args": "1 1",
         "cmt": "<address>"
        },
        {
         "pc": 4,
         "line": 4,
         "op": "GETTABUP",
         "args": "2 0 0",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 5,
         "line": 4,
         "op": "MOVE",
         "args": "3 0",
         "cmt": ""
        },
        {
         "pc": 6,
         "line": 4,
         "op": "MOVE",
         "args": "4 1",
         "cmt": ""
        },
        {
         "pc": 7,
         "line": 4,
         "op": "LOADI",
         "args": "5 1",
         "cmt": ""
        },
        {
         "pc": 8,
         "line": 4,
         "op": "CALL",
         "args": "3 3 0",
         "cmt": "2 in all out"
        },
        {
         "pc": 9,
         "line": 4,
         "op": "CALL",
         "args": "2 0 1",
         "cmt": "all in 0 out"
        },
        {
         "pc": 10,
         "line": 6,
         "op": "NEWTABLE",
         "args": "2 0 0",
         "cmt": "0"
        },
        {
         "pc": 11,
         "line": 6,
         "op": "EXTRAARG",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 12,
         "line": 7,
         "op": "LOADI",
         "args": "3 1",
         "cmt": ""
        },
        {
         "pc": 13,
         "line": 7,
         "op": "LOADI",
         "args": "4 3",
         "cmt": ""
        },
        {
         "pc": 14,
         "line": 7,
         "op": "LOADI",
         "args": "5 1",
         "cmt": ""
        },
        {
         "pc": 15,
         "line": 7,
         "op": "FORPREP",
         "args": "3 3",
         "cmt": "exit to 20"
        },
        {
         "pc": 16,
         "line": 8,
         "op": "CLOSURE",
         "args": "6 2",
         "cmt": "<address>"
        },
        {
         "pc": 17,
         "line": 8,
         "op": "SETTABLE",
         "args": "2 5 6",
         "cmt": ""
        },
        {
         "pc": 18,
         "line": 8,
         "op": "CLOSE",
         "args": "5",
         "cmt": ""
        },
        {
         "pc": 19,
         "line": 7,
         "op": "FORLOOP",
         "args": "3 4",
         "cmt": "to 16"
        },
        {
         "pc": 20,
         "line": 10,
         "op": "GETTABUP",
         "args": "3 0 0",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 21,
         "line": 10,
         "op": "GETI",
         "args": "4 2 1",
         "cmt": ""
        },
        {
         "pc": 22,
         "line": 10,
         "op": "CALL",
         "args": "4 1 2",
         "cmt": "0 in 1 out"
        },
        {
         "pc": 23,
         "line": 10,
         "op": "GETI",
         "args": "5 2 2",
         "cmt": ""
        },
        {
         "pc": 24,
         "line": 10,
         "op": "CALL",
         "args": "5 1 2",
         "cmt": "0 in 1 out"
        },
        {
         "pc": 25,
         "line": 10,
         "op": "GETI",
         "args": "6 2 3",
         "cmt": ""
        },
        {
         "pc": 26,
         "line": 10,
         "op": "CALL",
         "args": "6 1 0",
         "cmt": "0 in all out"
        },
        {
         "pc": 27,
         "line": 10,
         "op": "CALL",
         "args": "3 0 1",
         "cmt": "all in 0 out"
        },
        {
         "pc": 28,
         "line": 12,
         "op": "NEWTABLE",
         "args": "3 0 0",
         "cmt": "0"
        },
        {
         "pc": 29,
         "line": 12,
         "op": "EXTRAARG",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 30,
         "line": 13,
         "op": "LOADI",
         "args": "4 0",
         "cmt": ""
        },
        {
         "pc": 31,
         "line": 14,
         "op": "LTI",
         "args": "4 3 0",
         "cmt": ""
        },
        {
         "pc": 32,
         "line": 14,
         "op": "JMP",
         "args": "5",
         "cmt": "to 38"
        },
        {
         "pc": 33,
         "line": 15,
         "op": "ADDI",
         "args": "4 4 1",
         "cmt": ""
        },
        {
         "pc": 34,
         "line": 15,
         "op": "MMBINI",
         "args": "4 1 6 0",
         "cmt": "__add"
        },
        {
         "pc": 35,
         "line": 16,
         "op": "CLOSURE",
         "args": "5 3",
         "cmt": "<address>"
        },
        {
         "pc": 36,
         "line": 16,
         "op": "SETTABLE",
         "args": "3 4 5",
         "cmt": ""
        },
        {
         "pc": 37,
         "line": 16,
         "op": "JMP",
         "args": "-7",
         "cmt": "to 31"
        },
        {
         "pc": 38,
         "line": 18,
         "op": "GETTABUP",
         "args": "5 0 0",
         "cmt": "_ENV \"print\""
        },
        {
         "pc": 39,
         "line": 18,
         "op": "GETI",
         "args": "6 3 1",
         "cmt": ""
        },
        {
         "pc": 40,
         "line": 18,
         "op": "CALL",
         "args": "6 1 2",
         "cmt": "0 in 1 out"
        },
        {
         "pc": 41,
         "line": 18,
         "op": "GETI",
         "args": "7 3 2",
         "cmt": ""
        },
        {
         "pc": 42,
         "line": 18,
         "op": "CALL",
         "args": "7 1 2",
         "cmt": "0 in 1 out"
        },
        {
         "pc": 43,
         "line": 18,
         "op": "GETI",
         "args": "8 3 3",
         "cmt": ""
        },
        {
         "pc": 44,
         "line": 18,
         "op": "CALL",
         "args": "8 1 0",
         "cmt": "0 in all out"
        },
        {
         "pc": 45,
         "line": 18,
         "op": "CALL",
         "args": "5 0 1",
         "cmt": "all in 0 out"
        },
        {
         "pc": 46,
         "line": 18,
         "op": "RETURN",
         "args": "5 1 1k",
         "cmt": "0 out"
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      },
      {
       "kind": "function",
       "where": "chapters/c10_closure.lua:2,2",
       "n": 7,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 2,
         "op": "MOVE",
         "args": "2 0",
         "cmt": ""
        },
        {
         "pc": 2,
         "line": 2,
         "op": "MOVE",
         "args": "3 0",
         "cmt": ""
        },
        {
         "pc": 3,
         "line": 2,
         "op": "MOVE",
         "args": "4 1",
         "cmt": ""
        },
        {
         "pc": 4,
         "line": 2,
         "op": "CALL",
         "args": "3 2 0",
         "cmt": "1 in all out"
        },
        {
         "pc": 5,
         "line": 2,
         "op": "TAILCALL",
         "args": "2 0 0",
         "cmt": "-1 in"
        },
        {
         "pc": 6,
         "line": 2,
         "op": "RETURN",
         "args": "2 0 0",
         "cmt": "all out"
        },
        {
         "pc": 7,
         "line": 2,
         "op": "RETURN0",
         "args": "",
         "cmt": ""
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": [],
       "params": "2",
       "slots": 5,
       "n_upvalues": 0,
       "n_locals": 2,
       "n_constants": 0,
       "functions": 0
      },
      {
       "kind": "function",
       "where": "chapters/c10_closure.lua:3,3",
       "n": 4,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 3,
         "op": "ADDI",
         "args": "1 0 3",
         "cmt": ""
        },
        {
         "pc": 2,
         "line": 3,
         "op": "MMBINI",
         "args": "0 3 6 0",
         "cmt": "__add"
        },
        {
         "pc": 3,
         "line": 3,
         "op": "RETURN1",
         "args": "1",
         "cmt": ""
        },
        {
         "pc": 4,
         "line": 3,
         "op": "RETURN0",
         "args": "",
         "cmt": ""
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      },
      {
       "kind": "function",
       "where": "chapters/c10_closure.lua:8,8",
       "n": 3,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 8,
         "op": "GETUPVAL",
         "args": "0 0",
         "cmt": "i"
        },
        {
         "pc": 2,
         "line": 8,
         "op": "RETURN1",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 3,
         "line": 8,
         "op": "RETURN0",
         "args": "",
         "cmt": ""
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      },
      {
       "kind": "function",
       "where": "chapters/c10_closure.lua:16,16",
       "n": 3,
       "bytes": 0,
       "code": [
        {
         "pc": 1,
         "line": 16,
         "op": "GETUPVAL",
         "args": "0 0",
         "cmt": "j"
        },
        {
         "pc": 2,
         "line": 16,
         "op": "RETURN1",
         "args": "0",
         "cmt": ""
        },
        {
         "pc": 3,
         "line": 16,
         "op": "RETURN0",
         "args": "",
         "cmt": ""
        }
       ],
       "constants": [],
       "locals": [],
       "upvalues": []
      }
     ]
    }
   ]
  },
  "table": {
   "file": "c11_table.lua",
   "src": [
    "-- 10 表：同一张表里既有下标也有字段；1 和 1.0 是同一个键；长度遇到空洞",
    "local t = {10, 20, 30, name = \"lua\"}",
    "print(t[1], t.name, t[\"name\"], #t)",
    "t[1.0] = 11",
    "print(t[1])",
    "local u = {}",
    "u[1] = 1; u[2] = 2; u[4] = 4",
    "print(#u)",
    "local v = {1, 2, nil, 4}",
    "print(#v)"
   ],
   "runs": [
    {
     "cmd": "<build>/5.4.9/lua.exe chapters/c11_table.lua",
     "out": [
      "10\tlua\tlua\t3",
      "11",
      "4",
      "4"
     ],
     "listing": null
    },
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c11_table.lua",
     "out": [
      "10\tlua\tlua\t3",
      "11",
      "2",
      "2"
     ],
     "listing": null
    }
   ]
  },
  "meta": {
   "file": "c12_meta.lua",
   "src": [
    "-- 11 元表：__add 让两张表能相加；__index 串成一条查找链",
    "local V = {}",
    "V.__add = function(p, q) return setmetatable({x = p.x + q.x, y = p.y + q.y}, V) end",
    "local r = setmetatable({x = 1, y = 2}, V) + setmetatable({x = 10, y = 20}, V)",
    "print(r.x, r.y)",
    "",
    "local Animal = {}",
    "Animal.__index = Animal",
    "function Animal.speak(self) return self.name .. \" makes a sound\" end",
    "",
    "local Dog = setmetatable({}, Animal)",
    "Dog.__index = Dog",
    "function Dog.fetch(self) return self.name .. \" fetches\" end",
    "",
    "local rex = setmetatable({name = \"Rex\"}, Dog)",
    "print(rex:fetch())",
    "print(rex:speak())",
    "print(rawget(rex, \"speak\"), rawget(Dog, \"speak\"), rawget(Animal, \"speak\") ~= nil)"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c12_meta.lua",
     "out": [
      "11\t22",
      "Rex fetches",
      "Rex makes a sound",
      "nil\tnil\ttrue"
     ],
     "listing": null
    }
   ]
  },
  "error": {
   "file": "c13_error.lua",
   "src": [
    "-- 12 错误：错误可以是一张表；出错离开时，<close> 变量照样被关闭",
    "local marker = {code = 7}",
    "local ok, e = pcall(function() error(marker) end)",
    "print(ok, e == marker, e.code)",
    "",
    "print(pcall(function()",
    "  local res <close> = setmetatable({}, {__close = function(_, err)",
    "    print(\"closing\", err)",
    "  end})",
    "  error(\"fail\", 0)",
    "end))"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c13_error.lua",
     "out": [
      "false\ttrue\t7",
      "closing\tfail",
      "false\tfail"
     ],
     "listing": null
    }
   ]
  },
  "coro": {
   "file": "c14_coro.lua",
   "src": [
    "-- 13 协程：生产者交出单词，消费者逐个取用；跨过 C 函数不能让出",
    "local producer = coroutine.wrap(function()",
    "  for _, w in ipairs({\"lua\", \"is\", \"small\"}) do",
    "    coroutine.yield(w)",
    "  end",
    "end)",
    "local out = {}",
    "for w in producer do out[#out + 1] = w:upper() end",
    "print(table.concat(out, \" \"))",
    "",
    "local co = coroutine.create(function()",
    "  table.sort({3, 2, 1}, function(a, b) coroutine.yield() return a < b end)",
    "end)",
    "print(coroutine.resume(co))",
    "",
    "local co2 = coroutine.create(function()",
    "  local ok, v = pcall(function() return coroutine.yield(\"inside pcall\") end)",
    "  return ok, v",
    "end)",
    "print(coroutine.resume(co2))",
    "print(coroutine.resume(co2, \"resumed\"))"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c14_coro.lua",
     "out": [
      "LUA IS SMALL",
      "false\tattempt to yield across a C-call boundary",
      "true\tinside pcall",
      "true\ttrue\tresumed"
     ],
     "listing": null
    }
   ]
  },
  "gc": {
   "file": "c15_gc.lua",
   "src": [
    "-- 14 回收：互相引用的两张表，离开以后照样被回收",
    "local function kb() return math.floor(collectgarbage(\"count\")) end",
    "local watch = setmetatable({}, {__mode = \"v\"})",
    "",
    "local function make_cycle()",
    "  local a, b = {}, {}",
    "  a.other, b.other = b, a",
    "  for i = 1, 100000 do a[i] = i end",
    "  watch.cycle = a",
    "end",
    "",
    "collectgarbage(\"collect\")",
    "local base = kb()",
    "make_cycle()",
    "print(\"cycle made\", kb() - base, watch.cycle ~= nil)",
    "collectgarbage(\"collect\")",
    "print(\"after collect\", kb() - base, watch.cycle == nil)"
   ],
   "runs": [
    {
     "cmd": "<build>/5.5.1/lua.exe chapters/c15_gc.lua",
     "out": [
      "cycle made\t1152\ttrue",
      "after collect\t0\ttrue"
     ],
     "listing": null
    }
   ]
  }
 },
 "add": {
  "src": [
   "local a, b, c = 1, 2, 3",
   "a = b + c"
  ],
  "listings": {
   "4.0.1": [
    {
     "kind": "main",
     "where": "0:@snippets/add.lua",
     "n": 8,
     "bytes": 32,
     "code": [
      {
       "pc": 1,
       "line": 1,
       "op": "PUSHINT",
       "args": "1",
       "cmt": ""
      },
      {
       "pc": 2,
       "line": 1,
       "op": "PUSHINT",
       "args": "2",
       "cmt": ""
      },
      {
       "pc": 3,
       "line": 1,
       "op": "PUSHINT",
       "args": "3",
       "cmt": ""
      },
      {
       "pc": 4,
       "line": 2,
       "op": "GETLOCAL",
       "args": "1",
       "cmt": "b"
      },
      {
       "pc": 5,
       "line": 2,
       "op": "GETLOCAL",
       "args": "2",
       "cmt": "c"
      },
      {
       "pc": 6,
       "line": 2,
       "op": "ADD",
       "args": "",
       "cmt": ""
      },
      {
       "pc": 7,
       "line": 2,
       "op": "SETLOCAL",
       "args": "0",
       "cmt": "a"
      },
      {
       "pc": 8,
       "line": 2,
       "op": "END",
       "args": "",
       "cmt": ""
      }
     ],
     "constants": [],
     "locals": [],
     "upvalues": []
    }
   ],
   "5.0.3": [
    {
     "kind": "main",
     "where": "snippets/add.lua:0",
     "n": 5,
     "bytes": 20,
     "code": [
      {
       "pc": 1,
       "line": 1,
       "op": "LOADK",
       "args": "0 0",
       "cmt": "1"
      },
      {
       "pc": 2,
       "line": 1,
       "op": "LOADK",
       "args": "1 1",
       "cmt": "2"
      },
      {
       "pc": 3,
       "line": 1,
       "op": "LOADK",
       "args": "2 2",
       "cmt": "3"
      },
      {
       "pc": 4,
       "line": 2,
       "op": "ADD",
       "args": "0 1 2",
       "cmt": ""
      },
      {
       "pc": 5,
       "line": 2,
       "op": "RETURN",
       "args": "0 1 0",
       "cmt": ""
      }
     ],
     "constants": [],
     "locals": [],
     "upvalues": [],
     "params": "0",
     "slots": 3,
     "n_upvalues": 0,
     "n_locals": 3,
     "n_constants": 3,
     "functions": 0
    }
   ],
   "5.5.1": [
    {
     "kind": "main",
     "where": "snippets/add.lua:0,0",
     "n": 7,
     "bytes": 0,
     "code": [
      {
       "pc": 1,
       "line": 1,
       "op": "VARARGPREP",
       "args": "0",
       "cmt": ""
      },
      {
       "pc": 2,
       "line": 1,
       "op": "LOADI",
       "args": "0 1",
       "cmt": ""
      },
      {
       "pc": 3,
       "line": 1,
       "op": "LOADI",
       "args": "1 2",
       "cmt": ""
      },
      {
       "pc": 4,
       "line": 1,
       "op": "LOADI",
       "args": "2 3",
       "cmt": ""
      },
      {
       "pc": 5,
       "line": 2,
       "op": "ADD",
       "args": "0 1 2",
       "cmt": ""
      },
      {
       "pc": 6,
       "line": 2,
       "op": "MMBIN",
       "args": "1 2 6",
       "cmt": "__add"
      },
      {
       "pc": 7,
       "line": 2,
       "op": "RETURN",
       "args": "3 1 1",
       "cmt": "0 out"
      }
     ],
     "constants": [],
     "locals": [],
     "upvalues": []
    }
   ]
  }
 }
};
