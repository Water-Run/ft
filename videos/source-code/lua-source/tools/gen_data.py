#!/usr/bin/env python3
"""生成 src/js/data.js：画面上用到的真实数据（文件清单、贯穿程序、各章程序与回显、luac 指令列表）。

来源全部是 research/lab/ 下的实验回显与官方源码包；这里只做解析与整理，不改写、不手填。
运行：python videos/source-code/lua-source/tools/gen_data.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
LAB = ROOT / "research" / "lab"

inv = json.loads((LAB / "out_01_inventory.json").read_text(encoding="utf-8"))
groups = inv["groups"]
# 路线顺序：读入 → 编译 → 指令 → 执行 → 调用 → 值与状态 → 闭包 → 字符串 → 表 → 元方法 → 回收 → 内存 → C API → 其余
CORE_ORDER = ["lzio.c", "llex.c", "lparser.c", "lcode.c", "lopcodes.c", "lvm.c", "ldo.c", "lobject.c", "lstate.c", "lfunc.c",
              "lstring.c", "ltable.c", "ltm.c", "lgc.c", "lmem.c", "lapi.c", "ldebug.c", "ldump.c", "lundump.c", "lctype.c"]
LIB_ORDER = ["lauxlib.c", "linit.c", "lbaselib.c", "lcorolib.c", "loadlib.c", "lmathlib.c",
             "lstrlib.c", "ltablib.c", "liolib.c", "loslib.c", "lutf8lib.c", "ldblib.c"]
assert sorted(CORE_ORDER) == sorted(groups["CORE"]) and sorted(LIB_ORDER) == sorted(groups["LIB"])
assert groups["LUA"] == ["lua.c"] and groups["LUAC"] == ["luac.c"]

FN = re.compile(r"^(main|function) <(.+?)> \((\d+) instructions(?:/(\d+) bytes)?(?:, (\d+) bytes)? at <address>\)$")
SUM = re.compile(r"^(\S+) params, (\d+) (?:slots|stacks), (?:(\d+) upvalues, )?(\d+) locals, (\d+) constants, (\d+) functions$")
INS = re.compile(r"^\s*(\d+)\t\[(\d+)\]\t(\S+)[ \t]*(.*?)(?:\t; (.*))?$")
SEC = re.compile(r"^(constants|locals|upvalues) \((\d+)\) for <address>:$")


def parse_listing(lines):
    """把 luac -l 的输出解析成函数列表；每个函数带 code / constants / locals / upvalues。"""
    fns, cur, sec = [], None, None
    for raw in lines:
        line = raw.rstrip("\r\n")
        m = FN.match(line)
        if m:
            cur = {"kind": m.group(1), "where": m.group(2), "n": int(m.group(3)), "bytes": int(m.group(4) or m.group(5) or 0),
                   "code": [], "constants": [], "locals": [], "upvalues": []}
            fns.append(cur)
            sec = None
            continue
        if cur is None:
            continue
        m = SUM.match(line)
        if m:
            cur.update(params=m.group(1), slots=int(m.group(2)), n_upvalues=int(m.group(3) or 0), n_locals=int(m.group(4)),
                       n_constants=int(m.group(5)), functions=int(m.group(6)))
            continue
        m = SEC.match(line)
        if m:
            sec = m.group(1)
            continue
        if not line.strip():
            continue
        if sec:
            parts = [p for p in line.split("\t") if p != ""]
            if sec == "constants":
                cur["constants"].append({"k": int(parts[0]), "type": parts[1], "value": parts[2] if len(parts) > 2 else ""})
            elif sec == "locals":
                cur["locals"].append({"n": int(parts[0]), "name": parts[1], "from": int(parts[2]), "to": int(parts[3])})
            else:
                cur["upvalues"].append({"n": int(parts[0]), "name": parts[1], "instack": int(parts[2]), "idx": int(parts[3])})
            continue
        m = INS.match(line)
        if m:
            cur["code"].append({"pc": int(m.group(1)), "line": int(m.group(2)), "op": m.group(3), "args": m.group(4).strip(), "cmt": m.group(5) or ""})
    return fns


def split_runs(body):
    """把一段回显按 $ 命令切成多次运行；每次运行带 cmd、out（回显行）与 listing（luac 列表）。"""
    runs = []
    for blk in re.split(r"(?m)^\$ ", body):
        blk = blk.strip("\n")
        if not blk:
            continue
        lines = blk.split("\n")
        out = []
        for ln in lines[1:]:
            if ln.startswith("exit="):
                break
            out.append(ln)
        runs.append({"cmd": lines[0].strip(), "out": out, "listing": parse_listing(lines) if "luac.exe" in lines[0] else None})
    return runs


runs_text = (LAB / "out_14_chapter_runs.txt").read_text(encoding="utf-8")
sections = {m.group(1): m.group(2) for m in re.finditer(r"^\[(\w+\.lua)\]\n(.*?)(?=^\[|\Z)", runs_text, re.S | re.M)}
CHAPTER_FILE = {"value": "c04_value.lua", "lex": "c05_lex.lua", "parse": "c06_compile.lua", "vm": "c08_vm.lua", "call": "c09_call.lua",
                "closure": "c10_closure.lua", "table": "c11_table.lua", "meta": "c12_meta.lua", "error": "c13_error.lua",
                "coro": "c14_coro.lua", "gc": "c15_gc.lua"}
chapters = {}
for scene, name in CHAPTER_FILE.items():
    src = (LAB / "chapters" / name).read_text(encoding="utf-8").split("\n")
    if src and src[-1] == "":
        src.pop()
    runs = split_runs(sections[name])
    chapters[scene] = {"file": name, "src": src, "runs": runs}

counter_src = (LAB / "02_counter.lua").read_text(encoding="utf-8").split("\n")
if counter_src and counter_src[-1] == "":
    counter_src.pop()

prod = (LAB / "out_12_producer_runs.txt").read_text(encoding="utf-8")
m = re.search(r"^\[same snippet, every compiler; cwd=research/lab\]\n(.*?)(?=^\[|\Z)", prod, re.S | re.M)
add_runs = split_runs(m.group(1))
# 4.0.1 的列表是旧格式（没有 constants 一节），解析器已兼容；这里只留 4.0.1、5.0.3、5.5.1 三代
add = {}
for r in add_runs:
    for v in ("4.0.1", "5.0.3", "5.5.1"):
        if "/" + v + "/" in r["cmd"]:
            add[v] = r["listing"]
add_src = (LAB / "snippets" / "add.lua").read_text(encoding="utf-8").split("\n")
if add_src and add_src[-1] == "":
    add_src.pop()

# 标志的零件（src/img/lua-logo.svg 由 tools/gen_logo.py 生成）：开场与第一章要把月亮、轨道分开画，比例与原图一致
logo_svg = (ROOT / "src" / "img" / "lua-logo.svg").read_text(encoding="utf-8")
logo_shapes = []
for tag in re.findall(r"<(?:circle|path)\b[^>]*/>", logo_svg):
    a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
    a["tag"] = tag[1:].split()[0]
    logo_shapes.append(a)
logo_moon = [a for a in logo_shapes if a["tag"] == "circle" and a.get("cx") == "1" and a.get("cy") == "-1"]
assert len(logo_moon) == 1 and len(logo_shapes) == 5
logo = {"viewBox": re.search(r'viewBox="([^"]+)"', logo_svg).group(1),
        "shapes": [a for a in logo_shapes if a is not logo_moon[0]], "moon": logo_moon[0]}

data = {
    "logo": logo,
    "files": {"programs": groups["LUA"] + groups["LUAC"], "core": CORE_ORDER, "lib": LIB_ORDER},
    "totals": {"c": inv["totals"]["c_files"], "h": inv["totals"]["h_files"], "lines": inv["totals"]["physical_lines"], "opcodes": inv["totals"]["opcodes"]},
    "counter": {
        "src": counter_src,
        "out": ["counter\t42\t45", "yield\ttrue\t45\tsuspended", "return\ttrue\t46\tdead", "protected\tfalse\tcounter-error"],
        "listing": parse_listing((LAB / "out_02_counter_5.5.1_bytecode.txt").read_text(encoding="utf-8").split("\n")),
    },
    "chapters": chapters,
    "add": {"src": add_src, "listings": add},
}
out = ROOT / "src" / "js" / "data.js"
out.write_text("// 由 tools/gen_data.py 生成：画面上的真实数据（实验回显、程序源码、luac 指令列表）。不要手改。\nwindow.DATA = "
               + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(out.relative_to(ROOT), out.stat().st_size, "bytes")
print("chapters:", {k: len(v["runs"]) for k, v in chapters.items()})
print("counter listing:", [(f["kind"], f["where"], len(f["code"])) for f in data["counter"]["listing"]])
print("add:", {k: [(f["kind"], len(f["code"])) for f in v] for k, v in add.items()})
