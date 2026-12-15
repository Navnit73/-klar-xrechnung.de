from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

W, H = 1200, 630
NAVY = (12, 35, 64)
NAVY_DEEP = (8, 26, 48)
WHITE = (255, 255, 255)
INK = (11, 30, 51)
MUTED = (88, 105, 123)
SOFT = (245, 248, 250)
LEGAL = (223, 231, 238)
GREEN = (14, 134, 96)
GREEN_SOFT = (232, 245, 239)
GREEN_LIGHT = (67, 191, 145)

img = Image.new("RGB", (W, H), NAVY)
d = ImageDraw.Draw(img)

font_dir = Path("public/fonts")
bold = lambda size: ImageFont.truetype(str(font_dir / "Inter-Bold.ttf"), size)
semibold = lambda size: ImageFont.truetype(str(font_dir / "Inter-SemiBold.ttf"), size)
regular = lambda size: ImageFont.truetype(str(font_dir / "Inter-Regular.ttf"), size)
medium = lambda size: ImageFont.truetype(str(font_dir / "Inter-Medium.ttf"), size)

# Flat accent band
d.rectangle([0, 0, W, 8], fill=NAVY_DEEP)
d.rectangle([0, 8, W, 12], fill=GREEN_LIGHT)

# Logo
logo_x, logo_y, logo_s = 72, 55, 46
d.rounded_rectangle([logo_x, logo_y, logo_x + logo_s, logo_y + logo_s], radius=12, fill=WHITE)
d.line([(logo_x + 14, logo_y + 10), (logo_x + 27, logo_y + 10), (logo_x + 34, logo_y + 17), (logo_x + 34, logo_y + 36), (logo_x + 14, logo_y + 36), (logo_x + 14, logo_y + 10)], fill=NAVY, width=2)
d.line([(logo_x + 19, logo_y + 25), (logo_x + 25, logo_y + 31), (logo_x + 33, logo_y + 21)], fill=GREEN, width=3)
d.text((logo_x + logo_s + 14, logo_y + 3), "KlarRechnung", font=bold(30), fill=WHITE)

# Kicker
d.text((72, 133), "XRECHNUNG · ZUGFERD · UMSATZSTEUER", font=bold(17), fill=GREEN_LIGHT)

# Headline
d.text((72, 174), "E-Rechnung", font=bold(84), fill=WHITE)
d.text((72, 262), "ohne Umwege.", font=bold(84), fill=WHITE)

# Subcopy
d.text((76, 388), "30 kostenlose Tools für Rechnungen,", font=regular(27), fill=(196, 213, 229))
d.text((76, 424), "E-Rechnung und Compliance.", font=regular(27), fill=(196, 213, 229))
d.text((76, 476), "Ohne Upload. Ohne Anmeldung. Im Browser.", font=semibold(21), fill=GREEN_LIGHT)

# Chips
chips = ["XRechnung 3.0.2", "ZUGFeRD 2.6", "PDF/A-3B"]
x = 76
for chip in chips:
    tw = d.textlength(chip, font=medium(17))
    d.rounded_rectangle([x, 540, x + tw + 28, 578], radius=8, outline=(72, 104, 133), width=2)
    d.text((x + 14, 549), chip, font=medium(17), fill=(203, 219, 233))
    x += tw + 42

# Right report card
card_x, card_y, card_w, card_h = 748, 122, 380, 396
d.rounded_rectangle([card_x, card_y, card_x + card_w, card_y + card_h], radius=20, fill=WHITE)

d.text((card_x + 28, card_y + 28), "BEISPIELANSICHT", font=bold(12), fill=(124, 139, 153))
d.text((card_x + 28, card_y + 48), "XRechnung-Prüfung", font=bold(25), fill=INK)

# badge
badge_text = "Bestanden"
bw = d.textlength(badge_text, font=bold(13)) + 28
d.rounded_rectangle([card_x + card_w - bw - 28, card_y + 28, card_x + card_w - 28, card_y + 58], radius=16, fill=GREEN_SOFT, outline=(185, 226, 207), width=2)
d.text((card_x + card_w - bw - 15, card_y + 36), badge_text, font=bold(13), fill=(10, 106, 75))

rows = [
    ("Profilkennung 3.0.2", "OK"),
    ("Pflichtfelder", "OK"),
    ("Summen & Steuern", "OK"),
    ("Elektronische Adressen", "OK"),
]
row_y = card_y + 105
for label, status in rows:
    d.ellipse([card_x + 28, row_y + 5, card_x + 48, row_y + 25], fill=GREEN)
    d.line([(card_x + 33, row_y + 15), (card_x + 37, row_y + 20), (card_x + 44, row_y + 10)], fill=WHITE, width=2)
    d.text((card_x + 59, row_y + 3), label, font=semibold(16), fill=INK)
    d.rounded_rectangle([card_x + card_w - 66, row_y + 2, card_x + card_w - 28, row_y + 26], radius=5, fill=GREEN_SOFT)
    d.text((card_x + card_w - 55, row_y + 6), status, font=bold(11), fill=(10, 106, 75))
    d.line([(card_x + 28, row_y + 38), (card_x + card_w - 28, row_y + 38)], fill=LEGAL, width=1)
    row_y += 47

d.text((card_x + 28, card_y + card_h - 63), "61 Regeln bestanden", font=bold(14), fill=INK)
d.text((card_x + card_w - 110, card_y + card_h - 63), "UBL · XML", font=medium(13), fill=MUTED)

# top-right subtle frame blocks (flat)
d.rectangle([1064, 47, 1140, 66], outline=(37, 66, 98), width=2)
d.rectangle([1088, 36, 1164, 55], outline=(37, 66, 98), width=2)

output = Path("public/og-image.png")
img.save(output, optimize=True)
print(f"OG-Bild gespeichert: {output} ({output.stat().st_size} bytes)")
