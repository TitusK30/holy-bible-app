import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONT = sys.argv[1]; FONT_GK = sys.argv[2]; OUT = sys.argv[3]
def icon(size, pad=0):
    S = 1024
    im = Image.new("RGB", (S, S))
    d = ImageDraw.Draw(im)
    top, bot = (138, 48, 42), (98, 30, 28)
    for y in range(S):
        t = y / S
        d.line([(0, y), (S, y)], fill=tuple(int(top[i] * (1 - t) + bot[i] * t) for i in range(3)))
    gold = (226, 196, 138)
    inner = int(S * (0.1 + pad))
    d.rounded_rectangle([inner, inner, S - inner, S - inner], radius=int(S * 0.06), outline=gold + (0,), width=max(3, int(S * 0.006)))
    f1 = ImageFont.truetype(FONT, int(S * (0.17 - pad * 0.3)))
    f2 = ImageFont.truetype(FONT_GK, int(S * (0.085 - pad * 0.15)))
    def ctext(y, s, f, fill):
        w = d.textlength(s, font=f); d.text(((S - w) / 2, y), s, font=f, fill=fill)
    ctext(S * 0.33, "HOLY", f1, (245, 233, 210))
    ctext(S * 0.50, "BIBLE", f1, (245, 233, 210))
    d.line([(S * 0.44, S * 0.70), (S * 0.56, S * 0.70)], fill=gold, width=4)
    ctext(S * 0.73, "λόγος", f2, gold)
    return im.resize((size, size), Image.LANCZOS)
icon(180).save(f"{OUT}/apple-touch-icon.png")
icon(192).save(f"{OUT}/icon-192.png")
icon(512).save(f"{OUT}/icon-512.png")
icon(512, pad=0.08).save(f"{OUT}/icon-maskable-512.png")
