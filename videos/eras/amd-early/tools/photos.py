"""按文件名定位 Commons 原图，核对原始字节。"""
from pathlib import Path
from urllib.parse import quote
import hashlib, json, requests, time
D = Path(__file__).resolve().parents[1]
src = D/'research/_src'
src.mkdir(exist_ok=True)
for k,name,author,lic,label,digest in json.loads((D/'research/photos.json').read_text('utf-8')):
    h = hashlib.md5(name.encode()).hexdigest()
    url = f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/'+quote(name,safe='-()')
    path = src / name
    if not path.exists():
        time.sleep(1)
        response = requests.get(url,headers={'User-Agent':'FT-OpenVideo/1.0 (https://github.com/Water-Run/ft; historical research)'},timeout=60)
        response.raise_for_status()
        if hashlib.sha256(response.content).hexdigest()!=digest:
            raise ValueError(name+' 上游文件变化，须人工核对。')
        path.write_bytes(response.content)
    if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
        raise ValueError(name+' 哈希与记录不符')
    print(k,lic,author)
