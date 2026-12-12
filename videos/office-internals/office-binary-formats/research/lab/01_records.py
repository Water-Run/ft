"""生成简短的 BIFF8 表与相同内容的 xlsx。解析仅针对这个无续记录的样本。"""
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from struct import unpack_from
from zipfile import ZipFile, is_zipfile
import json

import olefile
import xlrd
import xlwt
import xlsxwriter

lab = Path(__file__).resolve().parent
out = lab.parents[1] / "out" / "lab"
out.mkdir(parents=True, exist_ok=True)
old, new = out / "报名.xls", out / "报名.xlsx"
rows = [["蓝厅", 12], ["蓝厅", 18]]
book = xlwt.Workbook()
sheet = book.add_sheet("报名")
with xlsxwriter.Workbook(new) as modern:
    modern.set_properties({"created": datetime(2026, 12, 12)})
    peer = modern.add_worksheet("报名")
    for r, row in enumerate(rows):
        peer.write_row(r, 0, row)
        for c, value in enumerate(row):
            sheet.write(r, c, value)
book.save(str(old))
reader = xlrd.open_workbook(old, formatting_info=True)
assert reader.biff_version == 80
assert [reader.sheet_by_index(0).row_values(i) for i in range(2)] == rows
with olefile.OleFileIO(old) as ole:
    streams = ole.listdir()
    data = ole.openstream("Workbook").read()
labels, pos = [], 0
while pos + 4 <= len(data):
    tag, size = unpack_from("<HH", data, pos)
    if tag == size == 0:
        break
    body = data[pos+4:pos+4+size]
    if tag == 0x00fc:  # 本例只有一项，未压缩的 UTF-16LE，无富文本
        count, distinct, length, flags = unpack_from("<IIHB", body)
        assert flags == 1 and distinct == 1 and count == 2
        text = body[11:11+length*2].decode("utf-16-le")
        sst = dict(offset=pos, count=count, distinct=distinct, text=text, hex=body.hex(" ").upper())
    if tag == 0x00fd:
        r, c, style, index = unpack_from("<HHHI", body)
        assert reader.sheet_by_index(0).cell_xf_index(r, c) == style
        labels.append(dict(cell=xlrd.cellname(r, c), offset=pos, length=size, row=r, col=c, style=style,
                           index=index, hex=data[pos:pos+4+size].hex(" ").upper()))
    pos += 4 + size
assert [x["cell"] for x in labels] == ["A1", "A2"] and all(x["index"] == 0 for x in labels)
assert text == rows[0][0] and data.count(text.encode("utf-16-le")) == 1
assert not is_zipfile(old) and is_zipfile(new)
with ZipFile(new) as z:
    assert "蓝厅" in z.read("xl/sharedStrings.xml").decode("utf8")
    parts = z.namelist()
result = dict(book=old.name, format="Excel 97–2003", biff=reader.biff_version, rows=rows,
              streams=streams, labels=labels, sst=sst, parts=parts,
              files=[dict(name=f.name, zip=is_zipfile(f), signature=f.read_bytes()[:8].hex(" ").upper(),
                          sha256=sha256(f.read_bytes()).hexdigest()) for f in (old, new)])
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / "out_01_records.json").write_text(report, encoding="utf8", newline="\n")
print(report, end="")
