# 09：四个 a 有几种分法；分法数怎样随 a 的个数变化；与 06 实测耗时的相邻比值对照
# 模式 (a+)+$ 里，外层的 + 把内层的 (a+) 重复若干次：一串 n 个 a 可以分成若干段连续的非空组，分法数是 2^(n-1)
import os, platform, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
print("python", sys.version.split()[0], platform.platform())

def groups(n, acc=()):
    if n == 0:
        yield acc
        return
    for k in range(n, 0, -1):                 # 先分长的：与画面上逐行列出的顺序一致
        yield from groups(n - k, acc + (k,))

for n in (4,):
    gs = list(groups(n))
    print(f"n={n}: {len(gs)} ways")
    for g in gs:
        print("   " + "".join("(" + "a" * k + ")" for k in g))
print("count by n:", " ".join(f"{n}:{len(list(groups(n)))}" for n in range(1, 13)))
print("2^(n-1)  :", " ".join(f"{n}:{2 ** (n - 1)}" for n in range(1, 13)))
print("n=24:", len(list(groups(24))), "ways")

# 与 06 的实测对照：分法数每翻一倍，耗时是不是也差不多翻一倍
rows = []
for line in open(os.path.join(HERE, "out_06_backtrack.txt"), encoding="utf-8"):
    m = re.match(r"n=\s*(\d+).*?\(a\+\)\+\$ \s*([\d.]+) ms", line)
    if m:
        rows.append((int(m.group(1)), float(m.group(2))))
for (n0, t0), (n1, t1) in zip(rows, rows[1:]):
    if n1 >= 17:
        print(f"n={n0}->{n1}: ways x{2 ** (n1 - n0)}, time x{t1 / t0:.2f}  ({t0:.0f} -> {t1:.0f} ms)")
