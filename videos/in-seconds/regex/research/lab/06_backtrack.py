# 06：回溯爆炸。同一个看似无害的模式，输入每多一个字符，耗时约翻一倍
# 模式 (a+)+$：一串 a 后面接一个 b，整串必定匹配失败；回溯引擎要把「这串 a 怎样分组」的每种分法都试一遍
import re, sys, time, platform
print("python", sys.version.split()[0], "re", re.__version__, platform.platform())
PAT = re.compile(r"(a+)+$")
SAFE = re.compile(r"a+$")
def best(p, s, k=3):
    t = []
    for _ in range(k):
        t0 = time.perf_counter(); r = p.search(s); t.append(time.perf_counter() - t0)
    return min(t), r
for n in range(14, 25):
    s = "a" * n + "b"
    tb, r1 = best(PAT, s, 5)   # 取 5 次中最快的一次，减少机器负载的干扰
    ts, r2 = best(SAFE, s)
    print(f"n={n:2d} len={len(s):2d}  (a+)+$ {tb*1e3:10.2f} ms  match={r1}   a+$ {ts*1e6:7.2f} us  match={r2}")
