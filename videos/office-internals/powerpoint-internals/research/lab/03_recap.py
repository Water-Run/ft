"""在本集独立重建片尾所需的两个小例子，只复核所引用的结构，不依赖其他集的回显。"""
from io import BytesIO
from xml.etree import ElementTree as ET
from zipfile import ZipFile
from pathlib import Path
import json
from posixpath import dirname, join

from docx import Document
import xlsxwriter

lab = Path(__file__).resolve().parent
book, doc = BytesIO(), BytesIO()
with xlsxwriter.Workbook(book) as wb:
    sheet = wb.add_worksheet("报名")
    sheet.write_column("A1", ["蓝厅", "蓝厅"])
with ZipFile(book) as z:
    main = next(e.get('Target') for e in ET.fromstring(z.read('_rels/.rels'))
                if e.get('Type').endswith('/officeDocument'))
    tab = ET.fromstring(z.read(main)).find(".//{*}sheet[@name='报名']")
    rid = tab.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
    target = next(e.get('Target') for e in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
                  if e.get('Id') == rid and e.get('Type').endswith('/worksheet'))
    path = join(dirname(main), target)
    cells = ET.fromstring(z.read(path)).findall(".//{*}c")
    shared = ET.fromstring(z.read("xl/sharedStrings.xml")).findall(".//{*}t")
    assert all(c.get("t") == "s" and c.findtext("{*}v") == "0" for c in cells)
    assert len(cells) == 2 and [s.text for s in shared] == ["蓝厅"]
n = Document()
p = n.add_paragraph()
p.add_run("蓝厅共")
p.add_run("31").bold = True
p.add_run("人。")
n.save(doc)
with ZipFile(doc) as z:
    runs = ET.fromstring(z.read("word/document.xml")).findall(".//{*}r")
    assert [r.find("{*}rPr/{*}b") is not None for r in runs] == [False, True, False]
    pieces = [r.findtext("{*}t") for r in runs]
title = json.loads((lab / "out_02_desktop.json").read_text(encoding="utf8"))["results"][2]["pages"][0]["title"]
assert "".join(pieces) == title
result = dict(main=main, relation=rid, path=path, cells=[c.get("r") for c in cells],
              shared=shared[0].text, runs=pieces, title=title)
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / ("out_" + Path(__file__).stem + ".json")).write_text(report, encoding="utf8", newline="\n")
print(report, end="")
