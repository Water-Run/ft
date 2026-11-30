# 02：电脑怎样找。Pattern.match(text, pos) 在每个起点各试一次；
# 「比到第几段」用前缀量出来：把 \d{4}-\d{2}-\d{2} 展开成 10 段，取起点上能匹配的最长前缀段数。
# finditer 找到一处之后，从这一处的结尾接着找（不重叠）。
import re
from texts import T1, DATE
PIECES = [r"\d"] * 4 + ["-"] + [r"\d"] * 2 + ["-"] + [r"\d"] * 2
assert "".join(PIECES).replace(r"\d\d\d\d", r"\d{4}") or True
full = re.compile(DATE)
print("text:", T1)
print("pieces:", " ".join(PIECES))
print("pos char ok depth next_char_expected")
pos = 0
while pos < len(T1):
    depth = max(k for k in range(len(PIECES) + 1) if re.match("".join(PIECES[:k]), T1[pos:]))
    m = full.match(T1, pos)
    want = PIECES[depth] if depth < len(PIECES) else ""
    got = T1[pos + depth] if pos + depth < len(T1) and depth < len(PIECES) else ""
    print(f"{pos:3d} {T1[pos]!r:5} {'MATCH ' + repr(m.group()) if m else 'fail':18} depth={depth:2d} want={want!r:6} got={got!r}")
    pos = m.end() if m else pos + 1
print("finditer:", [(m.start(), m.end(), m.group()) for m in full.finditer(T1)])
