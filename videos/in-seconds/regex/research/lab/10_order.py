# 10：回溯引擎按什么顺序试 (a+)+$ 在 aaaab 上的八种分法
# 画面把八种分法按「先分长的」逐行列出，游标从上往下扫。这里量三样：
#   1) 参照实现：按回溯语义直接展开 (a+)+$ 的搜索，记下每次「a 分完、去对 $」时的分法
#   2) Python re：换成等价的嵌套写法，用零宽前瞻只放行「不比目标分法更早」的分支，看引擎最先停在哪种分法上
#   3) 反证：内层换成懒惰量词（每轮先试短的），同一套问法的答案应当跟着变
# 嵌套写法与原式的关系：第 j 层的 (a+) 就是外层 + 的第 j 轮，每层是贪婪的可选项，层与层之间的先后与 (a+)+ 相同；
# 尾部的 b 只让「a 恰好分完」成为一次成功（$ 在这里失败），引擎停下来报出分法。
# 不同之处：原式每一轮都记在同一个捕获组里（只剩最后一轮），嵌套写法每轮各有自己的组，量完能读出完整分法；
# 嵌套写法只写到目标分法的轮数，轮数更多的分法走不通，期望值按这一点从参照实现里取。
import platform, re, sys

S = "aaaab"
A_END = S.index("b")          # a 用完的位置


def ways(n, acc=()):
    if n == 0:
        yield acc
        return
    for k in range(n, 0, -1):                 # 先分长的：与 09、画面逐行的顺序一致
        yield from ways(n - k, acc + (k,))


WAYS = list(ways(4))


def fmt(w):
    return "(" + ")(".join("a" * k for k in w) + ")" if w else "无匹配"


def explore(lazy):
    """从每个起点起按回溯语义展开 (a+)+$。返回 (各起点「a 分完去对 $」的次数, 第一个起点上的顺序)。"""
    log = []

    def loop(pos, runs):
        n = 0
        while pos + n < len(S) and S[pos + n] == "a":
            n += 1
        for i in range(n):                    # 内层 a+：贪婪从最长试到最短，懒惰从最短试到最长
            k = i + 1 if lazy else n - i
            if loop(pos + k, runs + (k,)):
                return True
        if pos == A_END:                      # 再进一轮失败 → 循环在 pos 退出、去对 $；此时 a 恰好分完
            log.append(runs)
        return pos == len(S)                  # $：串尾没有换行，只在串尾成立

    counts = []
    for start in range(len(S)):
        before = len(log)
        hit = loop(start, ())
        counts.append(len(log) - before)
        if hit:
            break
    return counts, log[:counts[0]]


def pattern_for(target, lazy):
    """第 j 层的 (a+) 是第 j 轮；每层后面跟一个零宽前瞻：这一轮之后剩下的 a 不少于目标分法的 r 个。"""
    def rec(j):
        if j == len(target):
            return ""
        r = A_END - sum(target[:j + 1])
        la = f"(?=a{{{r}}})" if r else ""
        inner = rec(j + 1)
        return f"(a+{'?' if lazy else ''}){la}" + (f"(?:{inner})?" if inner else "")
    return rec(0) + "b"


def allowed(way, target):
    return all(A_END - sum(way[:j]) >= A_END - sum(target[:j]) for j in range(1, len(way) + 1))


def ask(engine_order, lazy):
    rows = []
    for target in WAYS:
        keep = [w for w in WAYS if allowed(w, target)]
        expected = next(w for w in engine_order if w in keep and len(w) <= len(target))   # 参照实现给出的答案；嵌套写法只写到目标分法的轮数
        p = pattern_for(target, lazy)
        m = re.match(p, S)
        got = tuple(len(g) if g is not None else 0 for g in m.groups()) if m else None
        rows.append((target, keep, expected, p, got))
    return rows


def report(rows):
    same_target = same_ref = 0
    for rank, (target, keep, expected, p, got) in enumerate(rows, 1):
        same_target += got == target
        same_ref += got == expected
        print(f"{rank}  目标 {fmt(target):<20} 放行 {len(keep)} 种  引擎停在 {fmt(got):<20} "
              f"等于目标 {'是' if got == target else '否'}  等于参照实现 {'是' if got == expected else '否'}  {p}")
    print(f"引擎停在目标分法上 {same_target}/8；与参照实现一致 {same_ref}/8")
    print()


print("python", sys.version.split()[0], "re", re.__version__, platform.platform())
print("输入:", S, " 起点 0 上 a 的个数:", A_END)
print()
print("== 1. 参照实现：按回溯语义展开 (a+)+$ ==")
g_counts, g_order = explore(False)
l_counts, l_order = explore(True)
print("贪婪 (a+)  各起点分完去对 $ 的次数", g_counts, " 起点 0 的顺序:", " ".join(fmt(w) for w in g_order))
print("懒惰 (a+?) 各起点分完去对 $ 的次数", l_counts, " 起点 0 的顺序:", " ".join(fmt(w) for w in l_order))
print("贪婪顺序与 09 的枚举顺序相同:", g_order == WAYS, " 懒惰顺序是贪婪顺序的倒序:", l_order == WAYS[::-1])
print()
print("== 2. Python re：贪婪的嵌套写法 ==")
g_rows = ask(g_order, False)
for rank, (target, keep, expected, p, got) in enumerate(g_rows, 1):
    assert expected == target and not any(w in keep for w in g_order[:rank - 1]), "放行集合应恰好排除排在目标之前的分法"
report(g_rows)
print("== 3. 反证：内层换成懒惰量词 a+? ==")
report(ask(l_order, True))
m = re.match(r"(a+)+b", S)
print("原式写法 (a+)+b（外层 +，不嵌套）最先停在:", fmt(tuple(len(g) for g in m.groups())), "（只留最后一轮）")
