"""Build the original heading alphabet. Optional build tool: fontTools and brotli."""
from base64 import b64encode
from io import BytesIO
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Seven rows per capital, five columns except wide glyphs.
shapes = {
    "А":"0e11111f11111b", "Б":"1f10101e11111e", "В":"1e09090e09091e",
    "Г":"1f111010101018", "Д":"0e0a0a0a0a1f11", "Е":"1f11101e10111f",
    "Ё":"11001f101e101f", "Ж":"6b2a2a1c2a2a6b", "З":"1e11010601111e",
    "И":"1b11131519111b", "Й":"0a041113151911", "К":"1b12141814121b",
    "Л":"0f09090909191b", "М":"63775549414163", "Н":"1b11111f11111b",
    "О":"0e11111111110e", "П":"1f11111111111b", "Р":"1e1109111e1018",
    "С":"0f11101010110e", "Т":"1f15040404040e", "У":"1b11110f01110e",
    "Ф":"081c4949493e08", "Х":"1b110a040a111b", "Ц":"12222222223f01",
    "Ч":"1b11110f010103", "Ш":"6b49494949497f", "Щ":"6b494949497f01",
    "Ъ":"1c140407050507", "Ы":"6361617951517b", "Ь":"1810101e11111e",
    "Э":"1e11010701111e", "Ю":"4e51517151514e", "Я":"0f11110f05091b",
    "0":"0e11131519110e", "1":"040c040404040e", "2":"0e11010204081f",
    "3":"1e01010601111e", "4":"02060a121f0207", "5":"1f101e0101110e",
    "6":"0e10101e11110e", "7":"1f110204040808", "8":"0e11110e11110e",
    "9":"0e11110f01010e", " ":"00000000000000"
}
shapes.update({"Р":"1e1111111e1018","Ф":"083e4949493e08","Ц":"33222222223f01"})
for char, twin in zip("ABCEHKMOPTX", "АВСЕНКМОРТХ"):
    shapes[char]=shapes[twin]
shapes.update({"D":"1e09090909091e","F":"1f11101e101018","G":"0f11101711110e",
               "I":"0e04040404040e","J":"0702020212120c","L":"1810101010111f",
               "N":"1b19191513131b","Q":"0e11111115120d","R":"1e11111e14121b",
               "S":"0f10100e01011e","U":"1b11111111110e","V":"1b1111110a0a04",
               "W":"63414149555522","Y":"1b110a0404040e","Z":"1f11020408111f"})
font=FontBuilder(1000,isTTF=True)
glyphs={".notdef":TTGlyphPen(None).glyph()}
mapping={}
metrics={".notdef":(500,0)}
for char, rows in shapes.items():
    name="uni%04X" % ord(char)
    pen=TTGlyphPen(None)
    lines=list(bytes.fromhex(rows))
    width=max(4,max(lines).bit_length())
    for i,bits in enumerate(lines):
        j=0
        while j<width:
            if not bits & (1 << (width-1-j)):
                j+=1
                continue
            first=j
            while j<width and bits & (1 << (width-1-j)):
                j+=1
            x,y=100*first,100*(6-i)
            pen.moveTo((x,y))
            pen.lineTo((x,y+100))
            pen.lineTo((j*100+20,y+100))
            pen.lineTo((j*100+20,y))
            pen.closePath()
    glyphs[name]=pen.glyph()
    metrics[name]=((width+1)*100,0)
    for ch in (char,char.lower()):
        mapping[ord(ch)]=name
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(mapping)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=850,descent=-150)
font.setupNameTable({"familyName":"Hearth", "styleName":"Regular", "fullName":"Hearth Regular", "psName":"Hearth-Regular"})
font.setupOS2(sTypoAscender=850,sTypoDescender=-150,usWinAscent=850,usWinDescent=150)
font.setupPost()
font.font.flavor="woff2"
font.font["head"].created=font.font["head"].modified=3820000000
font.font.recalcTimestamp=False
data=BytesIO()
font.save(data)
css="@font-face{font-family:Hearth;font-display:swap;src:url(data:font/woff2;base64,"+b64encode(data.getvalue()).decode()+") format('woff2')}"
Path(__file__).resolve().parents[1].joinpath("plugin/panel/letters.css").write_text(css+"\n")
