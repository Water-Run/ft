"""读取报道中实际刊出的行。只保留数字、型号与核对合计所需的字段。"""
from pathlib import Path
from html import unescape
import json
import re
import requests

root = Path(__file__).resolve().parents[1]
urls = {
    'board': 'https://news.zol.com.cn/2003/0807/67382.shtml',
    'summer': 'https://diy.zol.com.cn/2004/0923/121907.shtml',
    'first': 'https://www.cpushack.com/CIC/announce/2000/k7.1000.html',
    'price': 'https://tech.sina.com.cn/h/2005-03-10/0910546433.shtml',
    'oc': 'https://www.pcstats.com/articles/1490/2.html',
    'time': 'https://www.pcstats.com/articles/1490/4.html',
    'flight': 'https://www.pcstats.com/articles/1469/18.html',
    'july24': 'https://cpu.zol.com.cn/31/318368_all.html',
    'july29': 'https://tech.sina.com.cn/h/2006-07-29/000652873.shtml',
    'dinghao': 'https://memory.zol.com.cn/255/2551749.html',
    'countdown': 'https://pc.watch.impress.co.jp/docs/article/990817/athlon.htm',
    'shop': 'https://akiba-pc.watch.impress.co.jp/hotline/990821/athlon.html',
    'earlyshop': 'https://akiba-pc.watch.impress.co.jp/hotline/990813/athlon.html',
    'x2show': 'https://www.itmedia.co.jp/pcupdate/articles/0506/20/news064.html',
    'shop06': 'https://akiba-pc.watch.impress.co.jp/hotline/20060805/etc_core2midnight.html',
    'zenline': 'https://akiba-pc.watch.impress.co.jp/docs/news/news/1047509.html',
    'zen16': 'https://ascii.jp/elem/000/001/445/1445576/',
    'amd16': 'https://ir.amd.com/news-events/press-releases/detail/664/amd-offers-new-thermal-solutions-and-processors-for-reliable-near-silent-performance',
    'zenprice': 'https://ir.amd.com/news-events/press-releases/detail/750/innovation-and-competition-return-to-high-performance-pcs-march-2nd-with-worldwide-amd-ryzen-7-availability',
}
def source(key):
    page = root / '_src' / (key + '.htm')
    if not page.exists():
        page.parent.mkdir(exist_ok=True)
        r = requests.get(urls[key], headers={'User-Agent': 'FT-OpenVideo/1.0 (https://github.com/Water-Run/ft; historical research)'}, timeout=30)
        r.raise_for_status()
        page.write_bytes(r.content)
    encoding = 'gb18030' if key in ('board','summer','price','july24','july29','dinghao') else 'cp1252'
    if key in ('countdown','shop','earlyshop','shop06','zenline','zen16','amd16','zenprice'):
        encoding='utf8'
    if key=='x2show':
        encoding='cp932'
    html = page.read_bytes().decode(encoding, 'replace')
    return ' '.join(unescape(re.sub('<[^>]*>', ' ', html)).split())

data = {'sources': urls}
board = source('board')
def capture(pat, s):
    match = re.search(pat, s, re.I)
    if not match:
        raise ValueError('未找到对应原文，请按出处重新核查 ' + pat)
    return match.groups()
data['date'] = list(map(int, capture(r'(\d{2})年(\d{2})月(\d{2})日', board[board.index('03年08月07日'):])))
data['budget'], = capture(r'(\d+)元内哦', board)
rows = board[board.index('CPU Athlon XP 2500+'):board.index('价格合计')+12]
data['article'] = [
    capture(pat, rows) for pat in [
        r'CPU (Athlon XP \d+\+) (\d+)',r'Cooler master (酷龙v\d+)涡轮式风扇 (\d+)',
        r'(EP-8RDA3\+) .*?Raid0,1 (\d+)',r'(DDR400) .*?双通道DDR (\d+)',
        r'(7200.7 SATA 80G).*?缓存 (\d+)',r'盈通 (剑龙 G\d+) .*?FX5600 (\d+)',
        r'三星 (785MB) .*?03 (\d+)',r'百盛 (青台Q06).*?电源(\d+)',
        r'(光学灵动) (\d+)',r'(女神 48X Combo) (\d+)',r'(F602 32MB) 替代软驱 (\d+)',
        r'(M-880/4.1) 4.1声道 (\d+)',r'(价格合计) (\d+)']]
reply = board.split('我挑战 CPU ',1)[1].split('价格合计 ',1)
# 顺序与第一张相同。只取本帖涉及的报价，不保留个人简介及联系方式。
data['reply'] = [capture(pat+r' (\d+)',reply[0])[0] for pat in [
    r'^2500\+', 'AVC112C86', 'KT600', 'DDR400', r'7200\.7', '盈通9700',
    '796FD2', '蓝牙', '键鼠套装', '三星52X', '32MB', 'R301TII']]
data['reply'].append(reply[1].split()[0])
data['actual'] = capture(r'笔者使用(\d+\+).*?从(\d+)MHZ提升到(\d+)MHZ.*?满负荷测试(\d+)小时通过',board)
data['last'] = capture(r'显示器换了一个飞利浦(\w+)，其他一样.*?真的吗,这样的话可得请我吃饭哦(~+)',board)
data['review'] = capture(r'Athlon XP 2500＋ (\d+) .*?EP-8RDA3\+ (\d+)', source('summer'))
data['athlons'] = capture(r'(\d+)GHz AMD Athlon processors priced.*?of (\d+)MHz and (\d+)MHz', source('first'))
price = source('price')
data['socketA'] = [capture(pat + r' Socket A (\d+)MHz/(\d+)KB \d+元 (\d+)元', price) for pat in
                   [r'AMD Athlon (XP2400\+)\(散\)', r'AMD Athlon (XP2500\+)\(散\)',r'AMD (Sempron 2500\+)\(盒\)']]
data['ocGHz'], = capture(r'total clock speed of ([.\d]+) GHz',source('oc'))
time = source('time')
for key, mark in [('pi', 'Super PI (1 Million digits)'), ('ray','POVRay Benchmark Results')]:
    data[key] = capture(r'Athlon64 3200\+ (\d+) 3. AthlonXP 3200\+ (\d+) 4. AthlonXP 2500\+ (\d+) 5. AthlonXP 2500\+ @ ([.\d]+) GHz (\d+)', time[time.index(mark):])
data['flyby'] = capture(r'UT2003 Demo (\d+)x(\d+) Flyby.*?AthlonXP 3200\+ ([.\d]+) 3. Athlon64 3200\+ ([.\d]+)',source('flight'))
data['p4Flyby'], = capture(r'UT2003 Demo 640x480 Flyby.*?Pentium 4 3.2C ([.\d]+) 2.',source('flight'))
j24,j29=source('july24'),source('july29')
assert '醉龙殇' in j24 and '醉龙殇' in j29 and '7月24日下午2:00' in j24
data['july'] = capture(r'AM2 ATHLON 64 X2 3800\+\(盒\) (\d+) (\d+) -310',j24) + capture(
    r'ATHLON 64 X2 3800\+\(盒\) SOCKET AM2 2000MHz/1024KB/双核心 \d+ (\d+)',j29)
fall = source('dinghao')
data['autumn'] = capture(r'(FX8120)八核处理器，(铁盒)包装.*?(白色纸盒)包装的(FX6100).*?速龙 II X4 640\(散\) 四核 .*? (\d+) ↓(\d+)',fall)
midnight,shop = source('countdown'),source('shop')
data['akiba']={
    'night':capture(r"'(\d+)年(\d+)月(\d+)日(\d+)時",midnight),
    'customers':capture(r'開店前に並んだお客さんは(\d+)名.*?最終的に(\d+)名ほど',midnight),
    'crosscheck':capture(r'0時前に並んだ買い物客は(\d+)名、1時までの購入者は計(\d+)人程度',shop),
    'seconds':capture(r'店員のみが(\d+)秒',midnight)[0],
    'badge':capture(r'「(7th GENERATION PROCESSOR)」',shop)[0],
    'board':capture(r'マザーボードはMicrostarの(MS-\d+)のみ',source('earlyshop'))[0],
    'x2':capture(r'「Athlon 64 X2 (\d+\+)」.*?「Athlon 64 (\d+\+)」.*?(\d+\.\d+)GHz',source('x2show')),
    'queue':capture(r'実際には(\d+:\d+)前後.*?会計は(\d+:\d+)から.*?(E6600)で、(\d+)個の在庫',source('shop06')),
    'billing':capture(r'(\d+:\d+)から会計',source('shop06'))[0],
    'zen':capture(r'の(\d+)店舗には、合計(\d+)名ほど.*?合計(\d+)モデルが発売',source('zen16')),
    'march':capture(r'(\d+)月(\d+)日（金）(\d+)時に発売解禁',source('zenline')),
}
data['sep'] = [capture(r'Athlon™ X4 845 - \$([\d.]+) USD',source('amd16'))[0],
               capture(r'1800X 3.6 4.0 95 N/A \$(\d+)',source('zenprice'))[0]]
out = root / 'lab' / 'out_01_records.json'
out.write_bytes((json.dumps(data, ensure_ascii=False, indent=2)+'\n').encode())
print(out.name)
