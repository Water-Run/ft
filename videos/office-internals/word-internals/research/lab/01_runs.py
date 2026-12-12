"""创建三份同文通知，分别改变段落样式和局部颜色。"""
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import json

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.shared import RGBColor, Pt

lab = Path(__file__).resolve().parent
out = lab.parents[1] / "out" / "lab"
out.mkdir(parents=True, exist_ok=True)
ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
blue, green = "185ABD", "107C41"

def notice(name, color, pin):
    file = out / name
    doc = Document()
    style = doc.styles.add_style("Notice", WD_STYLE_TYPE.PARAGRAPH)
    style.font.color.rgb = RGBColor.from_string(color)
    style.font.size = Pt(24)
    p = doc.add_paragraph(style=style)
    p.add_run("蓝厅共")
    number = p.add_run("31")
    number.bold = True
    if pin:
        number.font.color.rgb = RGBColor.from_string(blue)
    p.add_run("人。")
    doc.save(file)
    with ZipFile(file) as z:
        raw = z.read("word/document.xml")
        styles = z.read("word/styles.xml")
        paragraph = ET.fromstring(raw).find(".//{*}p")
        key = paragraph.find("{*}pPr/{*}pStyle").get(ns + "val")
        default = ET.fromstring(styles).find(f"{{*}}style[@{ns}styleId='{key}']/{{*}}rPr/{{*}}color")
        runs = []
        for run in paragraph.findall("{*}r"):
            local = run.find("{*}rPr/{*}color")
            runs.append(dict(text=run.findtext("{*}t"), bold=run.find("{*}rPr/{*}b") is not None,
                             direct=local.get(ns+"val") if local is not None else None))
    again = Document(file).paragraphs[0]
    assert again.style.style_id == key and again.text == "".join(r["text"] for r in runs)
    assert again.text == "蓝厅共31人。" and again.text.encode() not in raw
    assert [bool(r.bold) for r in again.runs] == [False, True, False]
    return dict(name=name, paragraph=again.text, raw_match=again.text.encode() in raw, style=key,
                color=default.get(ns+"val"), runs=runs, document_sha256=sha256(raw).hexdigest(),
                styles_sha256=sha256(styles).hexdigest())

a = notice("通知.docx", blue, False)
b = notice("换色.docx", green, False)
c = notice("锁色.docx", green, True)
assert a["document_sha256"] == b["document_sha256"] != c["document_sha256"]
assert a["styles_sha256"] != b["styles_sha256"] == c["styles_sha256"]
result = dict(before=a, changed=b, direct=c)
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / ("out_" + Path(__file__).stem + ".json")).write_text(report, encoding="utf8", newline="\n")
print(report, end="")
