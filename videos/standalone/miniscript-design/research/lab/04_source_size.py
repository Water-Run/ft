# 04 · 量两代实现的源码规模：按流水线阶段分组数行数，并数出关键字、优先级、记号类型、抽象语法树节点和操作码的个数。
# 用法（在本片目录下运行）：python research/lab/04_source_size.py research/_src/miniscript2-v2.0.0 research/_src/miniscript-v1.6.2 > research/lab/out_04_source_size.txt
# 行数按文件内容的行计（与 wc -l 一致）；只读源码，不运行其中的任何东西。
# 操作码、关键字等个数是从源码文本里数出来的，另由 out_10_precedence.txt 等运行结果印证。
import re
import sys
from pathlib import Path

ms2, ms1 = Path(sys.argv[1]), Path(sys.argv[2])


def lines(p):
    return len(p.read_text(encoding="utf-8", errors="replace").splitlines())


def section(title):
    print(f"\n== {title} ==")


# ── MiniScript 2.0.0：C# 源码（C++ 版由它转译而来） ──────────────────────────
cs = ms2 / "cs"
GROUPS = [
    ("词法分析", ["Lexer.cs"]),
    ("语法分析（Pratt 解析器与优先级表）", ["Parser.cs", "Parselet.cs", "LangConstants.cs"]),
    ("抽象语法树", ["AST.cs"]),
    ("代码生成", ["CodeGenerator.cs", "CodeEmitter.cs", "FuncDef.cs"]),
    ("字节码、汇编器与反汇编器", ["Bytecode.cs", "Assembler.cs", "Disassembler.cs"]),
    ("虚拟机", ["VM.cs", "VarMap.cs"]),
    ("垃圾回收", ["GCInterfaces.cs", "GCItems.cs", "GCManager.cs", "GCSet.cs"]),
    ("值与类型", ["Value.cs", "ValueError.cs"]),
    ("内建函数与字符串工具", ["CoreIntrinsics.cs", "Intrinsic.cs", "IntrinsicAPI.cs", "DateTimeUtils.cs", "StringUtils.cs"]),
    ("解释器外壳、全局表与命令行宿主", ["Interpreter.cs", "Globals.cs", "App.cs", "ShellIntrinsics.cs", "IOHelper.cs", "PRNG.cs", "ErrorTypes.cs"]),
    ("内置测试", ["UnitTests.cs"]),
    ("虚拟机可视化工具", ["VMVis.cs"]),
]
all_cs = sorted(p for p in cs.glob("*.cs"))
named = [n for _, ns in GROUPS for n in ns]
leftover = [p.name for p in all_cs if p.name not in named]
assert not leftover, leftover

print("== 取材 ==")
print(f"MiniScript 2.0.0 源码: JoeStrout/miniscript2 标签 v2.0.0（cs/ 下 {len(all_cs)} 个 .cs 文件）")
print(f"MiniScript 1.6.2 源码: JoeStrout/miniscript 标签 v1.6.2")

section("MiniScript 2.0.0：cs/ 各文件的行数")
total = 0
for p in all_cs:
    n = lines(p)
    total += n
    print(f"  {n:6d}  {p.name}")
print(f"  {total:6d}  合计")

section("MiniScript 2.0.0：按阶段分组")
for title, names in GROUPS:
    sub = sum(lines(cs / n) for n in names)
    detail = "，".join(f"{n} {lines(cs / n)}" for n in names)
    print(f"  {sub:6d}  {title}（{detail}）")

section("MiniScript 2.0.0：语言与实现的词表（从源码文本数出）")
lexer = (cs / "Lexer.cs").read_text(encoding="utf-8")
consts = (cs / "LangConstants.cs").read_text(encoding="utf-8")
bytecode = (cs / "Bytecode.cs").read_text(encoding="utf-8")
ast = (cs / "AST.cs").read_text(encoding="utf-8")
parser = (cs / "Parser.cs").read_text(encoding="utf-8")
kw = re.findall(r'if \(text == "([a-z]+)"\)', lexer)
print(f"  关键字（Lexer.cs 里 if (text == \"…\") 的分支）: {len(kw)} 个")
print("    " + " ".join(kw))
prec_block = re.search(r"enum Precedence[^{]*\{(.*?)\}", consts, re.S).group(1)
names_of = lambda block: [x for x in (re.sub(r"//.*", "", l).strip().rstrip(",") for l in block.splitlines()) if x]
prec = names_of(prec_block)
print(f"  优先级（LangConstants.cs 的 enum Precedence，含 NONE 与 PRIMARY 两端）: {len(prec)} 级")
print("    " + " < ".join(prec))
tok_block = re.search(r"enum TokenType[^{]*\{(.*?)\}", consts, re.S).group(1)
toks = names_of(tok_block)
print(f"  记号类型（enum TokenType）: {len(toks)} 种")
op_block = re.search(r"enum Opcode[^{]*\{(.*?)\}", bytecode, re.S).group(1)
ops = [o.split("=")[0].strip() for o in names_of(op_block) if "OP__COUNT" not in o]
print(f"  操作码（enum Opcode，不含计数的 OP__COUNT）: {len(ops)} 个")
print("    " + " ".join(ops))
nodes = sorted(set(re.findall(r"class (\w+)\s*:\s*\w*\.?\w*Node", ast)))
print(f"  抽象语法树节点类（AST.cs 里名字以 Node 结尾的 class）: {len(nodes)} 个")
regs = re.findall(r"RegisterPrefix\((\w+)\.\w+,", parser)
infx = re.findall(r"RegisterInfix\((\w+)\.\w+,", parser)
print(f"  登记的解析器（Parser.cs 的 RegisterPrefix / RegisterInfix 调用）: 前缀 {len(regs)} 处，中缀 {len(infx)} 处")

section("MiniScript 2.0.0：C++ 一侧")
gen_cpp = sorted((ms2 / "generated").glob("*.g.cpp"))
gen_h = sorted((ms2 / "generated").glob("*.g.h"))
core = sorted(p for p in (ms2 / "cpp" / "core").glob("*") if p.suffix in (".cpp", ".h") and not p.name.startswith(("test_", "debug_")))
gen_lines = sum(lines(p) for p in gen_cpp)
genh_lines = sum(lines(p) for p in gen_h)
core_lines = sum(lines(p) for p in core)
print(f"  转译产物 generated/*.g.cpp: {len(gen_cpp)} 个文件，{gen_lines} 行")
print(f"  转译产物 generated/*.g.h:   {len(gen_h)} 个文件，{genh_lines} 行")
print(f"  手写的 cpp/core（.cpp 与 .h，不含 test_ 前缀）: {len(core)} 个文件，{core_lines} 行")
for p in sorted(core, key=lambda p: -lines(p)):
    print(f"    {lines(p):6d}  {p.name}")

# ── MiniScript 1.6.2 ────────────────────────────────────────────────────────
section("MiniScript 1.6.2：C# 实现（MiniScript-cs/）")
cs1 = sorted((ms1 / "MiniScript-cs").glob("*.cs"))
t1 = 0
for p in cs1:
    n = lines(p)
    t1 += n
    print(f"  {n:6d}  {p.name}")
print(f"  {t1:6d}  合计")
tac = (ms1 / "MiniScript-cs" / "MiniscriptTAC.cs").read_text(encoding="utf-8")
m = re.search(r"class Line\s*\{\s*public enum Op\s*\{(.*?)\}", tac, re.S)
tac_ops = [o.split("=")[0].strip() for o in names_of(m.group(1))]
print(f"  三地址码操作（MiniscriptTAC.cs 里 TAC.Line 的 enum Op）: {len(tac_ops)} 个")
print("    " + " ".join(tac_ops))
kws1 = re.findall(r'^\s*"([a-z]+)",?\s*$', (ms1 / "MiniScript-cs" / "MiniscriptKeywords.cs").read_text(encoding="utf-8"), re.M)
print(f"  Keywords.all（MiniscriptKeywords.cs 列出的保留字）: {len(kws1)} 个")
print("    " + " ".join(kws1))

section("MiniScript 1.6.2：C++ 实现（MiniScript-cpp/src/，含命令行宿主与第三方 editline、whereami）")
cpp1 = sorted(p for p in (ms1 / "MiniScript-cpp" / "src").rglob("*") if p.suffix in (".cpp", ".h", ".c"))
core1 = [p for p in cpp1 if p.parent.name == "MiniScript"]
print(f"  语言核心 MiniScript-cpp/src/MiniScript/: {len(core1)} 个文件，{sum(lines(p) for p in core1)} 行")
for p in sorted(core1, key=lambda p: -lines(p))[:10]:
    print(f"    {lines(p):6d}  {p.name}")
third = [p for p in cpp1 if p.parent.name in ("editline", "whereami")]
print(f"  其中宿主（main.cpp 等）: {sum(lines(p) for p in cpp1 if p.parent.name == 'src')} 行；第三方 editline 与 whereami: {sum(lines(p) for p in third)} 行")
