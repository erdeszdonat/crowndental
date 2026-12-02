"""Add optional, printable text fields and a Unicode input font to an A4 master."""
from struct import pack

from pypdf import PdfReader, PdfWriter
from pypdf.generic import (
    ArrayObject, BooleanObject, DecodedStreamObject, DictionaryObject, FloatObject,
    NameObject, NumberObject, TextStringObject,
)


def dictionary(**values):
    return DictionaryObject({NameObject("/"+key): value for key, value in values.items()})


def numbers(values):
    return ArrayObject(FloatObject(value) for value in values)


def stream(writer, data, **entries):
    value = DecodedStreamObject()
    value.set_data(data)
    compressed = value.flate_encode()
    compressed.update(dictionary(**entries))
    return writer._add_object(compressed)


def input_font(writer, face):
    """Use Unicode BMP code points as CIDs; map them to the complete font's real GIDs."""
    cmap = {code: glyph for code, glyph in face.charToGlyph.items()
            if 32 <= code < 0xffff and glyph and not 0xd800 <= code <= 0xdfff}
    codes = sorted(cmap)
    lengths = []
    first = previous = codes[0]
    for code in codes[1:]:
        if code != previous+1:
            lengths.append((first, previous))
            first = code
        previous = code
    lengths.append((first, previous))

    glyph_map = bytearray((codes[-1]+1)*2)
    for code, glyph in cmap.items():
        glyph_map[code*2:code*2+2] = pack(">H", glyph)
    widths = ArrayObject()
    for first, last in lengths:
        widths.append(NumberObject(first))
        widths.append(numbers([round(face.charWidths[c]) for c in range(first, last+1)]))

    mapping = ["""/CIDInit /ProcSet findresource begin
12 dict begin begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /CrownInput-UCS def /CMapType 2 def
1 begincodespacerange <0000> <FFFF> endcodespacerange"""]
    for i in range(0, len(lengths), 100):
        batch = lengths[i:i+100]
        mapping.append(f"{len(batch)} beginbfrange")
        mapping.extend(f"<{lo:04X}> <{hi:04X}> <{lo:04X}>" for lo, hi in batch)
        mapping.append("endbfrange")
    mapping.append("endcmap CMapName currentdict /CMap defineresource pop end end")
    unicode_map = stream(writer, "\n".join(mapping).encode("ascii"))

    font_name = NameObject("/"+face.name.decode("ascii"))
    font_file = stream(writer, face._ttf_data, Length1=NumberObject(len(face._ttf_data)))
    descriptor = writer._add_object(dictionary(
        Type=NameObject("/FontDescriptor"), FontName=font_name,
        Flags=NumberObject(32), FontBBox=numbers(face.bbox), ItalicAngle=FloatObject(face.italicAngle),
        Ascent=FloatObject(face.ascent), Descent=FloatObject(face.descent),
        CapHeight=FloatObject(face.capHeight), StemV=FloatObject(face.stemV), FontFile2=font_file,
    ))
    cid_font = writer._add_object(dictionary(
        Type=NameObject("/Font"), Subtype=NameObject("/CIDFontType2"), BaseFont=font_name,
        CIDSystemInfo=dictionary(Registry=TextStringObject("Adobe"), Ordering=TextStringObject("Identity"), Supplement=NumberObject(0)),
        FontDescriptor=descriptor, DW=NumberObject(1000), W=widths, CIDToGIDMap=stream(writer, glyph_map),
    ))
    return writer._add_object(dictionary(
        Type=NameObject("/Font"), Subtype=NameObject("/Type0"), BaseFont=font_name,
        Encoding=NameObject("/Identity-H"), DescendantFonts=ArrayObject([cid_font]), ToUnicode=unicode_map,
    ))


def add_medical_fields(path, face, fields):
    """Create merged field/widget dictionaries in reading order. Rectangles use PDF points."""
    writer = PdfWriter(clone_from=PdfReader(path))
    page = writer.pages[0]
    font = input_font(writer, face)
    resources = dictionary(Font=dictionary(CrownInput=font))
    form_fields = ArrayObject()
    default_style = "/CrownInput 12 Tf 0 g"
    for name, label, (left, bottom, right, top), multiline in fields:
        bbox = numbers((0, 0, right-left, top-bottom))
        normal = stream(writer, b"/Tx BMC q BT /CrownInput 12 Tf 0 g ET Q EMC\n",
                        Type=NameObject("/XObject"), Subtype=NameObject("/Form"),
                        BBox=bbox, Resources=resources)
        widget = dictionary(
            Type=NameObject("/Annot"), Subtype=NameObject("/Widget"), FT=NameObject("/Tx"),
            T=TextStringObject(name), TU=TextStringObject(label), P=page.indirect_reference,
            F=NumberObject(4), Ff=NumberObject((1 << 23) | ((1 << 12) if multiline else 0)),
            Rect=numbers((left, bottom, right, top)), Border=numbers((0, 0, 0)),
            DA=TextStringObject(default_style), V=TextStringObject(""), DV=TextStringObject(""),
            AP=dictionary(N=normal), Q=NumberObject(0),
        )
        form_fields.append(writer._add_object(widget))

    page[NameObject("/Annots")] = ArrayObject(form_fields)
    page[NameObject("/Tabs")] = NameObject("/R")
    writer.root_object[NameObject("/AcroForm")] = writer._add_object(dictionary(
        Fields=form_fields, DR=resources, DA=TextStringObject(default_style),
        NeedAppearances=BooleanObject(False),
    ))
    with path.open("wb") as output:
        writer.write(output)
