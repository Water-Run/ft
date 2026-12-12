"""保留表名，分别更换路径和关系。在副本中验证目标定位，绝不改用户文件。"""
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import json
import posixpath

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

rels = "xl/_rels/workbook.xml.rels"
types = "[Content_Types].xml"
sheet_path = "xl/worksheets/sheet1.xml"
new_path = "xl/worksheets/hall.xml"
with ZipFile(book) as z:
    parts = {name: z.read(name) for name in z.namelist()}

def relocate(name, fix):
    clone = out / name
    with ZipFile(clone, "w") as z:
        for key, blob in parts.items():
            if key == types or (key == rels and fix):
                assert b"sheet1.xml" in blob
                blob = blob.replace(b"sheet1.xml", b"hall.xml")
            z.writestr(new_path if key == sheet_path else key, blob)
    return clone

def follow(path):
    with ZipFile(path) as z:
        entry = next(e for e in ET.fromstring(z.read("_rels/.rels"))
                     if e.get("Type").endswith("/officeDocument"))
        main = entry.get("Target")
        tab = ET.fromstring(z.read(main)).find(".//{*}sheet")
        rid = tab.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
        owner, leaf = posixpath.split(main)
        local = posixpath.join(owner, "_rels", leaf + ".rels")
        edge = next(x for x in ET.fromstring(z.read(local)) if x.get("Id") == rid)
        dest = posixpath.normpath(posixpath.join(owner, edge.get("Target")))
        content = next(e for e in ET.fromstring(z.read(types))
                       if e.get("ContentType", "").endswith("worksheet+xml"))
        item = dict(file=path.name, root_id=entry.get("Id"), main=main, tab=tab.get("name"),
                    rid=rid, rels=local, target=edge.get("Target"), path=dest, found=dest in z.namelist(),
                    declared=content.get("PartName"), content=content.get("ContentType"))
        if item["found"]:
            cell = ET.fromstring(z.read(dest)).find(".//{*}c[@r='A1']")
            item.update(type=cell.get("t"), value=cell.findtext("{*}v"))
            item["readback"] = openpyxl.load_workbook(path)["报名"]["A1"].value
        return item

cases = [follow(p) for p in (book, relocate("断开.xlsx", False), relocate("接通.xlsx", True))]
assert [x["found"] for x in cases] == [True, False, True]
assert cases[0]["readback"] == cases[2]["readback"] == "蓝厅"
assert cases[2]["declared"] == "/" + cases[2]["path"]
assert cases[0]["root_id"] == cases[0]["rid"] == "rId1"
result = dict(parts=list(parts), sha256=sha256(book.read_bytes()).hexdigest(), cases=cases)
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / ("out_" + Path(__file__).stem + ".json")).write_text(report, encoding="utf8", newline="\n")
print(report, end="")
