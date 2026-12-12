"""比较 XML、公式模式与只读缓存模式。直接改副本模拟未重算的写入程序。"""
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import json

import openpyxl
import xlsxwriter

lab = Path(__file__).resolve().parent
out = lab.parents[1] / "out" / "lab"
out.mkdir(parents=True, exist_ok=True)
book = out / "报名.xlsx"
with xlsxwriter.Workbook(book) as wb:
    wb.set_properties({"created": datetime(2026, 12, 12)})
    sheet = wb.add_worksheet("报名")
    sheet.write_row("A1", ["蓝厅", 12])
    sheet.write_row("A2", ["蓝厅", 18])
    sheet.write("A3", "合计")
    sheet.write_formula("B3", "=SUM(B1:B2)", None, 12 + 18)

def changed(name, before, after):
    path = out / name
    with ZipFile(book) as src, ZipFile(path, "w") as dst:
        for item in src.infolist():
            blob = src.read(item)
            if item.filename == "xl/worksheets/sheet1.xml":
                assert blob.count(before) == 1
                blob = blob.replace(before, after)
            dst.writestr(item, blob)
    return path

def inspect(path):
    with ZipFile(path) as z:
        rows = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
        strings = ET.fromstring(z.read("xl/sharedStrings.xml"))
        table = [x.findtext("{*}t") for x in strings]
        cells = {c.get("r"): dict(type=c.get("t"), f=c.findtext("{*}f"), v=c.findtext("{*}v"))
                 for c in rows.findall(".//{*}c")}
    raw = openpyxl.load_workbook(path, data_only=False).active
    saved = openpyxl.load_workbook(path, data_only=True).active
    assert raw["B3"].value == "=" + cells["B3"]["f"] == "=SUM(B1:B2)"
    assert saved["B3"].value == int(cells["B3"]["v"])
    for addr in ["A1", "A2", "A3"]:
        assert raw[addr].value == table[int(cells[addr]["v"])]
    return dict(file=path.name, table=table, cells=cells, formula=raw["B3"].value,
                rows=list(saved.values), cached=saved["B3"].value, total=sum(saved[x].value for x in ["B1", "B2"]))

a = inspect(book)
b = inspect(changed("补报.xlsx", b"<v>18</v>", b"<v>19</v>"))
c = inspect(changed("零人.xlsx", b"<v>12</v>", b"<v>0</v>"))
assert (b["total"], b["cached"], c["rows"][0][1]) == (31, 30, 0)
result = dict(sha256=sha256(book.read_bytes()).hexdigest(), original=a, edited=b, zero=c)
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / ("out_" + Path(__file__).stem + ".json")).write_text(report, encoding="utf8", newline="\n")
print(report, end="")
