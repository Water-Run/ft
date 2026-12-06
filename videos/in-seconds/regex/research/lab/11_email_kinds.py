# 11：按 RFC 822 校验邮箱的那条正则（PW，Mail::RFC822::Address 页面，Wayback 2025-01-02 存档），每个字符属于哪一类记号
# 输入：research/_src/controversy/pdw_regex_joined.txt（页面上的正则去掉硬换行，不入库）
# 输出：out_11_email_kinds.txt —— 长度、SHA-256、各类字符数，以及每个字符一类的字母串（每行 100 个）
# 分类与画面的语法着色（src/js/parts.js 的 tokens()）同一套规则：
#   e 转义类（\x、[...]、.）  q 量词（{m,n}、+ * ?）  g 分组（( )）  a 或（|）  n 锚点（^ $）  l 普通字符
import hashlib, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(HERE, '..', '_src', 'controversy', 'pdw_regex_joined.txt')
raw = open(src, 'rb').read()
pat = raw.decode('ascii')
BS = chr(92)                                   # 反斜杠
kinds = []
i = 0
while i < len(pat):
    c = pat[i]
    if c == BS:
        kinds += ['e', 'e']; i += 2
    elif c == '[':
        j = i + 1
        if j < len(pat) and pat[j] == '^': j += 1
        if j < len(pat) and pat[j] == ']': j += 1       # 「[]...]」开头的 ] 是字符
        while pat[j] != ']':
            j += 2 if pat[j] == BS else 1
        kinds += ['e'] * (j + 1 - i); i = j + 1
    elif c == '{':
        j = pat.index('}', i); kinds += ['q'] * (j + 1 - i); i = j + 1
    elif c in '+*?':
        kinds.append('q'); i += 1
    elif c in '()':
        kinds.append('g'); i += 1
    elif c == '|':
        kinds.append('a'); i += 1
    elif c in '^$':
        kinds.append('n'); i += 1
    elif c == '.':
        kinds.append('e'); i += 1
    else:
        kinds.append('l'); i += 1
assert len(kinds) == len(pat), (len(kinds), len(pat))
s = ''.join(kinds)
print('source: Mail::RFC822::Address (pdw.ex-parrot.com, Wayback 2025-01-02), hard line breaks removed')
print('length:', len(pat))
print('sha256:', hashlib.sha256(raw).hexdigest())
print('counts:', ' '.join(f'{k}={s.count(k)}' for k in 'eqganl'))
print('kinds:')
for k in range(0, len(s), 100):
    print(s[k:k + 100])
