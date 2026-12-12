"""同一版式的两页。读回各层原始位置与 python-pptx 解析出来的位置。"""
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import json

from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from pptx.util import Cm, Pt

lab = Path(__file__).resolve().parent
out = lab.parents[1] / "out" / "lab"
out.mkdir(parents=True, exist_ok=True)
p = Presentation()
p.slide_width, p.slide_height = Cm(32), Cm(18)
layout = p.slide_layouts[5]  # Title Only
master = layout.slide_master.placeholders[0]
def position(shape, y):
    shape.left, shape.top, shape.width, shape.height = Cm(2), Cm(y), Cm(28), Cm(3)

position(master, 1)
for title in ["蓝厅共31人。", "读书会安排"]:
    slide = p.slides.add_slide(layout)
    slide.shapes.title.text = title
    slide.shapes.title.text_frame.paragraphs[0].font.size = Pt(32)
    rule = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Cm(2), Cm(9), Cm(8), Cm(0.25))
    rule.fill.solid()
    rule.fill.fore_color.rgb = RGBColor.from_string("C43E1C")
    rule.line.fill.background()
position(p.slides[1].shapes.title, 1)

def read(part):
    tree = ET.fromstring(part)
    title = next(s for s in tree.findall(".//{*}sp") if s.find(".//{*}ph[@type='title']") is not None)
    ph = title.find(".//{*}ph")
    offset = title.find("{*}spPr/{*}xfrm/{*}off")
    return dict(type=ph.get("type"), idx=ph.get("idx"), y=int(offset.get("y")) if offset is not None else None)

def sample(name):
    path = out / name
    p.save(path)
    parsed = Presentation(path)
    with ZipFile(path) as z:
        roots = ["ppt/slides/slide1.xml", "ppt/slides/slide2.xml", "ppt/slideLayouts/slideLayout6.xml",
                 "ppt/slideMasters/slideMaster1.xml"]
        edges = []
        for part in roots[:3]:
            base, leaf = part.rsplit("/", 1)
            rels = ET.fromstring(z.read(base + "/_rels/" + leaf + ".rels"))
            edge = next(r for r in rels if r.get("Type").split("/")[-1] in ("slideLayout", "slideMaster"))
            edges.append(edge.get("Target"))
        assert edges == ["../slideLayouts/slideLayout6.xml"] * 2 + ["../slideMasters/slideMaster1.xml"]
        layers = [read(z.read(x)) for x in roots]
        raw = ET.fromstring(z.read(roots[0])).findall(".//{*}sp")[1]
        rect = raw.find(".//{*}prstGeom").get("prst")
        assert rect == "rect" and raw.find(".//{*}ph") is None
        return dict(file=name, edges=edges, layers=layers, size=[parsed.slide_width.cm, parsed.slide_height.cm],
                    text=[s.shapes.title.text for s in parsed.slides],
                    top=[s.shapes.title.top.cm for s in parsed.slides],
                    geometry=dict(x=parsed.slides[0].shapes.title.left.cm, width=parsed.slides[0].shapes.title.width.cm,
                                  height=parsed.slides[0].shapes.title.height.cm, barWidth=parsed.slides[0].shapes[1].width.cm,
                                  barHeight=parsed.slides[0].shapes[1].height.cm),
                    rectangle=rect, rule=[s.shapes[1].top.cm for s in parsed.slides],
                    sha256={k:sha256(z.read(k)).hexdigest() for k in roots})

a = sample("汇报.pptx")
position(master, 4)
b = sample("改母版.pptx")
position(layout.placeholders[0], 2)
c = sample("改版式.pptx")
assert [s["top"] for s in (a, b, c)] == [[1, 1], [4, 1], [2, 1]]
assert all(s["rule"] == [9, 9] for s in (a, b, c))
assert len({tuple(s["sha256"].values())[:2] for s in (a, b, c)}) == 1
result = dict(before=a, master=b, layout=c)
report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
(lab / ("out_" + Path(__file__).stem + ".json")).write_text(report, encoding="utf8", newline="\n")
print(report, end="")
