# 生成两个文件名不是 UTF-8 的旧式 ZIP：gbk.zip 与 big5.zip。用法：python make_zips.py
import zipfile
class Raw(zipfile.ZipInfo):
    def _encodeFilenameFlags(self): return self.raw, 0
def make(path, enc, names):
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for name, body in names:
            i = Raw('x', (2006, 3, 14, 9, 30, 0)); i.filename = name; i.raw = name.encode(enc); i.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(i, body)
make('gbk.zip', 'gbk', [('备份说明.txt', '每天 08:30 备份 orders.zip。\r\n'.encode('gbk')), ('二月报表.csv', '日期,金额\r\n2006-02-01,1280\r\n'.encode('gbk')), ('联系人名单.txt', '值班电话见机房门后。\r\n'.encode('gbk')), ('机房巡检记录.log', b'08:30 OK\r\n' * 40)])
make('big5.zip', 'big5', [('備份說明.txt', '每天 08:30 備份。\r\n'.encode('big5')), ('二月報表.csv', '日期,金額\r\n2006-02-01,1280\r\n'.encode('big5')), ('聯絡人名單.txt', '電話見機房門後。\r\n'.encode('big5')), ('機房巡檢記錄.log', b'08:30 OK\r\n' * 40)])
