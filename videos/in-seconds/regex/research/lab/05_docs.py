# 05：本机 Python 自带的 re 文档字符串（与源码一同发布），记下 search / finditer / Pattern.match 的说明
import re, platform
print("python", platform.python_version())
for name, obj in [("re.search", re.search), ("re.finditer", re.finditer), ("Pattern.match", re.Pattern.match)]:
    print(f"## {name}\n{obj.__doc__}\n")
