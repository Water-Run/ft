# 01：同一行文字，正则一步步写完整，每一步找到什么（Python re.finditer）
import re, sys, platform
from texts import T1, DATE
print("python", platform.python_version(), "| re", re.__version__ if hasattr(re, "__version__") else "-")
print("text:", T1)
print("index:", " ".join(f"{i}:{c}" for i, c in enumerate(T1)))
for pat in ["2026", r"\d", r"\d{4}", r"\d{4}-", r"\d{4}-\d{2}", r"\d{4}-\d{2}-", DATE]:
    ms = list(re.finditer(pat, T1))
    print(f"\npattern {pat!r}: {len(ms)} match(es)")
    for m in ms:
        print(f"  [{m.start()},{m.end()}) {m.group()!r}")
