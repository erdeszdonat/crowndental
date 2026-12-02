"""Rebuild private A4 PDF masters using ReportLab, pypdf and locally installed Liberation fonts.

Usage: python scripts/build-staff-document-templates.py /path/to/liberation-fonts
Staff downloads use the checked-in masters. No Python or host fonts are needed at runtime.
"""
import argparse
import json
import re
from pathlib import Path
from xml.etree import ElementTree

from reportlab.graphics.shapes import _renderPath
from reportlab.graphics.svgpath import SvgPath
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "lib/staffDocuments/assets"
W, H = A4
INK = "#1f2827"
GOLD = "#765a31"
LINE = "#909994"
LIGHT = "#e9ece8"
DYNAMIC_CHARS = "0123456789. abcdefghijklmnopqrstuvwxyzáéíóöőúüű"
font_map = {}


def text(c, x, top, value, size=10, font="Sans", color=INK):
    c.setFillColor(HexColor(color))
    c.setFont(font, size)
    c.drawString(x, H-top, value)


def center(c, x, top, value, size=10, font="Sans", color=INK):
    text(c, x-pdfmetrics.stringWidth(value, font, size)/2, top, value, size, font, color)


def rule(c, x, y, x2, y2, color=LINE, weight=0.55):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(weight)
    c.line(x, H-y, x2, H-y2)


def rectangle(c, x, top, width, height, color):
    c.setFillColor(HexColor(color))
    c.rect(x, H-top-height, width, height, stroke=0, fill=1)


def master(kind, title, dynamic=True):
    c = Canvas(str(OUT / (kind+".pdf")), pagesize=A4, invariant=True, pageCompression=1)
    c.setTitle(title)
    c.setAuthor("Crown Dental")
    c.setCreator("Crown Dental")
    if dynamic:
        # Seed the subset before adding static form text. pdf-lib later writes the
        # variable calendar text with this same embedded face and ToUnicode map.
        face = pdfmetrics.getFont("Sans")
        codes = dict(zip(DYNAMIC_CHARS, face.splitString(DYNAMIC_CHARS, c._doc)[0][1]))
        resource = face.getSubsetInternalName(0, c._doc).lstrip("/")
        assert not font_map or font_map == {"resource": resource, "codes": codes}
        font_map.update(resource=resource, codes=codes)
    return c


def logo():
    # Preserve the supplied logo's paths, fill rules, viewBox and multi-stop
    # gradients. Keeping a separate vector master lets pdf-lib reuse one XObject
    # across all twenty-four labels.
    root = ElementTree.parse(ROOT / "public/brand/crown-dental.svg").getroot()
    ns = {"s": "http://www.w3.org/2000/svg"}
    _, _, width, height = map(float, root.attrib["viewBox"].split())
    c = Canvas(str(OUT / "logo.pdf"), pagesize=(width, height), invariant=True)
    c.setTitle("Crown Dental")
    c.translate(0, height)
    c.scale(1, -1)
    group = root.find("s:g", ns)
    tx, ty = re.fullmatch(r"translate\(([\d.]+),([\d.]+)\)", group.get("transform")).groups()
    c.translate(float(tx), float(ty))
    gradients = {}
    for grad in root.findall(".//s:linearGradient", ns):
        stops = grad.findall("s:stop", ns)
        gradients[grad.get("id")] = ([HexColor(s.get("stop-color")) for s in stops],
                                     [float(s.get("offset")) for s in stops])

    def shade(paint, shape, box):
        x1, y1, x2, y2 = box
        colors, positions = gradients[paint[5:-1]]
        c.clipPath(shape, stroke=0, fill=0, fillMode=0)
        # SVG objectBoundingBox gradient coordinates live in a unit square.
        c.translate(x1, y1)
        c.scale(x2-x1, y2-y1)
        c.linearGradient(0, 0, 1, 1, colors, positions)

    for layer in group.findall("s:g", ns):
        for node in layer:
            c.saveState()
            if node.tag.endswith("circle"):
                x, y, r = (float(node.get(k)) for k in ("cx", "cy", "r"))
                weight = float(node.get("stroke-width"))
                paint = node.get("stroke")
                if paint.startswith("url("):
                    ring = c.beginPath()
                    ring.circle(x, y, r+weight/2)
                    ring.circle(x, y, r-weight/2)
                    shade(paint, ring, (x-r, y-r, x+r, y+r))
                else:
                    c.setStrokeColor(HexColor(paint))
                    c.setStrokeAlpha(float(node.get("stroke-opacity", 1)))
                    c.setLineWidth(weight)
                    c.circle(x, y, r, stroke=1, fill=0)
            elif node.tag.endswith("path"):
                source = SvgPath(node.get("d"))
                shape = c.beginPath()
                _renderPath(source, (shape.moveTo, shape.lineTo, shape.curveTo, shape.close))
                paint = layer.get("fill")
                if paint.startswith("url("):
                    shade(paint, shape, source.getBounds())
                else:
                    c.setFillColor(HexColor(paint))
                    c.drawPath(shape, stroke=0, fill=1, fillMode=0)
            else:
                raise ValueError(f"Unknown brand artwork element: {node.tag}")
            c.restoreState()
    c.save()


def log_header(c, title, location_field=None):
    text(c, 107, 46, "CROWN DENTAL", 9.2, "SansBold", GOLD)
    text(c, 106, 76, title, 23.3, "SerifBold")
    rule(c, 36, 102, W-36, 102, GOLD, .8)
    text(c, 36, 124, "Időszak", 9.6, "SansBold")
    if location_field:
        text(c, 295, 124, location_field, 9.6, "SansBold")
        start = 303 + pdfmetrics.stringWidth(location_field, "SansBold", 9.6)
        rule(c, start, 125, W-36, 125)


def fridge():
    c = master("huto-homerseklet", "Hűtőszekrény hőmérsékleti naplója")
    log_header(c, "Hűtőszekrény hőmérsékleti naplója")
    rectangle(c, 36, 144, W-72, 26, LIGHT)
    text(c, 47, 161, "Dátum", 10.3, "SansBold")
    text(c, 276, 161, "Mért hőmérséklet (°C)", 10.3, "SansBold")
    c.showPage()
    c.save()


def laundry():
    c = master("mosasi-naplo", "Mosási napló")
    log_header(c, "Mosási napló", "Rendelő")
    left, top, bottom = 36, 144, H-36
    widths = [45, 50, 93, 111, 76, 78, W-72-453]
    titles = [("Sorszám",), ("Darab-", "szám"), ("Textília", "megnevezése"),
              ("Tisztítószer,", "fertőtlenítőszer"), ("Mosási", "hőmérséklet", "(°C)"),
              ("Mosás", "dátuma"), ("Aláírás",)]
    header = 41
    row_h = (bottom-top-header)/25
    rectangle(c, left, top, W-2*left, header, LIGHT)
    x = left
    for width, lines in zip(widths, titles):
        center_y = top+header/2+3
        for line_num, value in enumerate(lines):
            center(c, x+width/2, center_y+(line_num-(len(lines)-1)/2)*10.4,
                   value, 9.3, "SansBold")
        rule(c, x, top, x, bottom)
        x += width
    rule(c, x, top, x, bottom)
    rule(c, left, top, x, top)
    rule(c, left, top+header, x, top+header, "#737f79", .7)
    for i in range(25):
        y = top+header+i*row_h
        center(c, left+widths[0]/2, y+row_h/2+3, str(i+1), 9.5)
        rule(c, left, y+row_h, x, y+row_h)
    c.showPage()
    c.save()


def labels():
    c = master("fertotlenitoszer-cimkek", "Fertőtlenítőszer-címkék")
    names = ("GIGASEPT INSTRU AF", "ROTASEPT", "HYPEROL 15%")
    margin = 28
    width, height = (W-2*margin)/3, (H-2*margin)/8
    for row in range(8):
        for col, product in enumerate(names):
            x, y = margin+col*width, margin+row*height
            text(c, x+37, y+18.5, product, 10.6, "SansBold")
            text(c, x+8, y+39.5, "Koncentráció:", 8.6)
            rule(c, x+66, y+40, x+width-9, y+40)
            text(c, x+8, y+55.5, "Behatási idő:", 8.6)
            rule(c, x+63, y+56, x+width-32, y+56)
            if product == "ROTASEPT":
                text(c, x+67, y+55.5, "30", 8.6)
            text(c, x+width-27, y+55.5, "perc", 8.6)
            text(c, x+8, y+71.5, "Dátum:", 8.6)
            rule(c, x+94, y+72, x+width-9, y+72)
            text(c, x+8, y+87.5, "Gyártási szám:", 8.6)
            rule(c, x+70, y+88, x+width-9, y+88)
    c.setDash(2.2, 2.2)
    for col in range(4):
        x=margin+col*width
        rule(c, x, margin, x, H-margin, "#8c918f", .45)
    for row in range(9):
        y=margin+row*height
        rule(c, margin, y, W-margin, y, "#8c918f", .45)
    c.showPage()
    c.save()


def medical():
    from medical_acroform import add_medical_fields

    fields = []
    c = master("orvosi-igazolas", "Orvosi Beutalás – Javaslat – Igazolás", dynamic=False)
    text(c, 108, 57, "Orvosi Beutalás – Javaslat – Igazolás*", 20, "SerifBold")
    text(c, 108, 81, "(szakrendelés, gyógyászati segédeszközre, megjelenésről stb.)", 11.6, "Serif")
    rule(c, 36, 108, W-36, 108, "#333333", .9)

    def field(name, x, y, title, till, label=None):
        text(c, x, y, title, 13, "Serif")
        size = pdfmetrics.stringWidth(title, "Serif", 13)
        rule(c, x+size+7, y+1, till, y+1, "#777777")
        fields.append((name, label or title.rstrip(":"), (x+size+7, H-y+1.5, till, H-y+24), False))
    field("nev", 38, 153, "Név:", W-38)
    field("szuletesi_ido", 38, 200, "Szül. idő:", 274, "Születési idő")
    field("taj_szam", 299, 200, "TAJ-szám:", W-38)
    field("anyja_neve", 38, 247, "Anyja neve:", W-38)
    field("lakcim", 38, 294, "Lakcíme:", W-38)
    field("beutalo_kodja", 38, 341, "Beutaló kódja:", 274)
    field("naploszam", 299, 341, "Naplószám:", W-38)
    rule(c, 36, 374, W-36, 374, "#333333", .75)
    text(c, 38, 406, "Kórisme:", 13, "Serif")
    fields.append(("korisme", "Kórisme", (38, H-607, W-38, H-416), True))
    field("kelt_hely", 38, 637, "Kelt:", 246, "Keltezés helye")
    text(c, 248, 637, ",", 13, "Serif")
    rule(c, 268, 638, 337, 638)
    text(c, 343, 637, "év", 12, "Serif")
    rule(c, 367, 638, 442, 638)
    text(c, 449, 637, "hó", 12, "Serif")
    rule(c, 475, 638, 521, 638)
    text(c, 525, 637, "-n.", 12, "Serif")
    for key, label, left, right in [("kelt_ev", "Keltezés éve", 268, 337),
                                    ("kelt_ho", "Keltezés hónapja", 367, 442),
                                    ("kelt_nap", "Keltezés napja", 475, 521)]:
        fields.append((key, label, (left, H-635.5, right, H-613), False))
    center(c, 164, 735, "P. H.", 12, "Serif")
    rule(c, 300, 722, W-45, 722, "#777777")
    center(c, (300+W-45)/2, 743, "Orvos aláírása", 12, "Serif")
    text(c, 38, 797, "*Az orvosi rendelésen való megjelenés igazolása táppénzre nem jogosít!", 10, "Serif")
    c.showPage()
    c.save()
    add_medical_fields(OUT/"orvosi-igazolas.pdf", pdfmetrics.getFont("Sans").face, fields)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("font_directory", type=Path)
    font_dir = parser.parse_args().font_directory
    for key, file in {"Sans":"LiberationSans-Regular", "SansBold":"LiberationSans-Bold",
                      "Serif":"LiberationSerif-Regular", "SerifBold":"LiberationSerif-Bold"}.items():
        pdfmetrics.registerFont(TTFont(key, str(font_dir/(file+".ttf"))))
    OUT.mkdir(parents=True, exist_ok=True)
    logo()
    fridge()
    laundry()
    labels()
    medical()
    (OUT/"calendar-font.json").write_text(json.dumps(font_map, ensure_ascii=False, indent=2)+"\n")
