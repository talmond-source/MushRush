# Contact sheets for the expansion species: one PNG per town, front views at 2x with name + town labels. usage: python3 tools/expansion_sheet.py OUTDIR [quick]
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
meta = json.load(open('/tmp/exp.json')); raw = open('/tmp/exp.raw', 'rb').read(); S = 128
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def font(sz, bold=False):
    for f in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F1, F2, FT = font(17, True), font(13), font(30, True)
off, frames = 0, []
for m in meta:
    fr = Image.frombytes('RGBA', (S, S), raw[off:off + S*S*4]); off += S*S*4
    bw = m['bw']; bk = Image.frombytes('RGBA', (bw, bw), raw[off:off + bw*bw*4]); off += bw*bw*4
    frames.append((m, fr, bk))
towns = []
for m, _, _ in frames:
    if m['group'] not in towns: towns.append(m['group'])
Z, CW, CH, COLS = 2, 300, 330, 4
for ti, town in enumerate(towns):
    items = [f for f in frames if f[0]['group'] == town]; rows = (len(items) + COLS - 1) // COLS
    W, Hh = COLS * CW + 20, rows * CH + 70
    im = Image.new('RGB', (W, Hh), (236, 240, 228)); d = ImageDraw.Draw(im)
    d.text((16, 14), f"MushRush expansion species: {town}  ({len(items)} sprites)", font=FT, fill=(40, 50, 36))
    for i, (m, fr, bk) in enumerate(items):
        x, y = 10 + (i % COLS) * CW, 60 + (i // COLS) * CH
        d.rounded_rectangle((x + 4, y, x + CW - 6, y + CH - 10), 10, fill=(214, 226, 204))
        big = fr.resize((S * Z, S * Z), Image.NEAREST); im.paste(big, (x + (CW - S * Z) // 2, y + 4), big)
        name = m['name'] if m['name'] == m['species'] else f"{m['name']} ({m['species']})"
        d.text((x + 14, y + 266), name, font=F1, fill=(24, 30, 22)); d.text((x + 14, y + 290), f"{m['sci']}  ·  {m['town']}", font=F2, fill=(70, 80, 66))
    fn = os.path.join(out, f"{ti+1}-{town.lower().replace(' ', '-').replace(',', '')}.png"); im.save(fn); print(fn, im.size)
