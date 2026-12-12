"""把摘录中的表头、行和单位还原成静帧可用的结构。"""
from pathlib import Path
import json

d = Path(__file__).resolve().parents[1]
raw = json.loads((d/'research/lab/out_01_records.json').read_text('utf-8'))
parts = raw['article'][:-1]
total = sum(int(x[1]) for x in parts)
assert total == int(raw['article'][-1][1]) == 6975
assert [parts[i][1] for i in (0,2)] == raw['review']
assert [x[1:3] for x in raw['socketA']] == [['2000','256'],['1833','512'],['1733','256']]
assert raw['pi'][3] == raw['ray'][3] == raw['ocGHz']
assert raw['flyby'][:2] == ['640','480']
assert raw['date'] == [3,8,7]
keys = ['处理器','风扇','主板','内存','硬盘','显卡','显示器','机箱电源','键鼠','光驱','U 盘','音箱']
store = raw['akiba']
assert store['customers']==store['crosscheck']==['3','10']
assert list(map(int,store['night']))==[99,8,17,0]
assert store['seconds']=='5' and store['board']=='MS-6167'
assert store['x2']==['4800+','4000+','2.40']
assert store['queue']==['19:00','22:00','E6600','180']
assert store['billing']=='22:30'
assert store['zen']==['3','300','16'] and store['march']==['3','3','0']
assert raw['sep']==['69.99','499'] and raw['p4Flyby']=='247.74'
scores=(d/'research/lab/computerbase.txt').read_text('utf-8').strip().split('\n\n')
def values(score, names):
    lines=score.splitlines()[2:]
    assert all(n in l for n,l in zip(names,lines[::2],strict=True))
    return [n.replace(',','.') for n in lines[1::2]]
summer=values(scores[0],['E6600','FX-60'])
render=values(scores[1],['2600K','FX-8150','1100T'])
assert round(100*(float(summer[0])/float(summer[1])-1))==15
assert render==['6.89','6.03','5.90']
article = [[k,n,p] for k,(n,p) in zip(keys,parts,strict=True)]
challenge=list(map(int,raw['reply']))
assert sum(challenge[:-1]) == challenge[-1] == 6980
assert challenge[0] == int(parts[0][1]) == 760
assert challenge[5] - int(parts[5][1]) == 1000
assert int(parts[0][1])+int(parts[4][1]) == 1500
assert raw['actual']==['1800+','1533','1934','6']
assert raw['last']==['107p4','~~']
assert [int(v) for v in raw['july']]==[1980,1670,1280]
assert raw['autumn']==['FX8120','铁盒','白色纸盒','FX6100','655','10']
assert round(float(raw['flyby'][2])) == 245 and round(float(raw['flyby'][3])) == 300
print('两张单子的差额', challenge[-1]-total,'一周降幅',int(raw['july'][0])-int(raw['july'][-1]))
result = {
    'date': '20%02d.%02d.%02d' % tuple(raw['date']),
    'parts':article, 'budget':raw['budget'], 'total':total, 'change':int(raw['budget'])-total,
    'prices':raw['socketA'], 'pi':raw['pi'], 'ray':raw['ray'], 'flight':raw['flyby'],
    'ghz':raw['athlons'], 'links':raw['sources'],
    'reply':challenge[:-1], 'replyTotal':challenge[-1], 'diff':challenge[-1]-total,
    'akiba':store,'openingDate':'19%02d.%02d.%02d' % tuple(map(int,store['night'][:3])),
    'cbr':render, 'rating':summer, 'p4':raw['p4Flyby'], 'sep':raw['sep'],
    'actual':raw['actual'], 'july':raw['july'], 'autumn':raw['autumn'], 'last':raw['last'],
}
print('总计',total, '预算剩余', result['change'], '圆周率档用时之差', int(result['pi'][2])-int(result['pi'][4]))
(d/'src/js/data.js').write_bytes(('// 由 tools/gen_data.py 生成，不要手改。\nwindow.records = '+json.dumps(result, ensure_ascii=False, indent=2)+';\n').encode())
