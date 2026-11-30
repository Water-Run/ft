# 03：其他常用符号在同一行文字上的效果，以及「只认样子，不懂意思」
import re
from texts import T1, T2, DATE
def show(pat, s):
    ms = [(m.start(), m.end(), m.group()) for m in re.finditer(pat, s)]
    print(f"{pat!r:24} on {s!r}: {ms}")
for pat in [r"\d+", r"\d*", r"2026-1.", r"2026-1[12]", r"发货|送达", r"[0-9]{4}-[0-9]{2}-[0-9]{2}"]:
    show(pat, T1)
show(DATE, T2)
print("re.fullmatch(DATE, '2026-13-45') ->", bool(re.fullmatch(DATE, "2026-13-45")))
import datetime
try:
    datetime.date(2026, 13, 45); print("datetime: ok")
except ValueError as e:
    print("datetime.date(2026, 13, 45) ->", type(e).__name__ + ":", e)
