# Stand-in art for the Chornobyl shelter's tray puzzle (Dec 25), drawn in code until the ChatGPT pieces arrive:
#   pz_plate / pz_tray_on reuse the hot-spot plate drawings (pz_hot / pz_hot_on); pz_tray is the black-fungus tray on wheels;
#   pz_blast / pz_blast_open a round steel blast door in a concrete wall; reset_lever a red lever on a grey box.
import os, shutil
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); P = os.path.join(ROOT, 'art', 'props') + '/'
S = 4
def outline(im, col=(28, 20, 16, 255)):
    a = im.split()[3].point(lambda v: 255 if v > 90 else 0); grown = a.filter(ImageFilter.MaxFilter(3))
    e = Image.new('RGBA', im.size, col); e.putalpha(grown); e.alpha_composite(im); return e
shutil.copy(P + 'pz_hot.png', P + 'pz_plate.png'); shutil.copy(P + 'pz_hot_on.png', P + 'pz_tray_on.png')
# tray on wheels
im = Image.new('RGBA', (32 * S, 28 * S)); d = ImageDraw.Draw(im)
for x in (7, 25): d.ellipse(((x - 3) * S, 22 * S, (x + 3) * S, 27 * S), fill=(40, 40, 44, 255))
d.rounded_rectangle((3 * S, 12 * S, 29 * S, 24 * S), radius=2 * S, fill=(80, 86, 92, 255))
d.rounded_rectangle((4 * S, 10 * S, 28 * S, 20 * S), radius=3 * S, fill=(140, 146, 152, 255))
im = im.resize((32, 28), Image.LANCZOS)
f = Image.open(P + 'black_fungus.png').convert('RGBA'); f = f.resize((24, round(f.height * 24 / f.width)), Image.LANCZOS)
im.alpha_composite(f, (4, 18 - f.height + 2)); outline(im).save(P + 'pz_tray.png')
# blast door, closed and open
def door(open_):
    W, H = 64 * S, 58 * S; im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    d.rectangle((0, 6 * S, W, H), fill=(128, 136, 128, 255)); d.rectangle((0, 6 * S, W, 9 * S), fill=(160, 168, 160, 255))
    for y in range(14, 58, 10): d.line((0, y * S, W, y * S), fill=(110, 118, 110, 255), width=S)
    cx, cy, R = 32 * S, 34 * S, 20 * S
    d.ellipse((cx - R - 3 * S, cy - R - 3 * S, cx + R + 3 * S, cy + R + 3 * S), fill=(70, 74, 78, 255))
    if open_:
        d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(18, 18, 20, 255)); d.rectangle((cx - R, cy, cx + R, H), fill=(18, 18, 20, 255))
        d.ellipse((cx + R - 6 * S, cy - R, cx + R + 10 * S, cy + R), fill=(120, 126, 132, 255))
    else:
        d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(130, 136, 142, 255)); d.ellipse((cx - R + 3 * S, cy - R + 3 * S, cx + R - 3 * S, cy + R - 3 * S), fill=(108, 114, 120, 255))
        d.ellipse((cx - 7 * S, cy - 7 * S, cx + 7 * S, cy + 7 * S), outline=(200, 60, 40, 255), width=2 * S)
        for a, b in ((cx - 9 * S, cy), (cx + 9 * S, cy)): d.line((a, cy, b, cy), fill=(200, 60, 40, 255), width=2 * S)
        d.line((cx, cy - 9 * S, cx, cy + 9 * S), fill=(200, 60, 40, 255), width=2 * S)
    lamp = (60, 220, 90, 255) if open_ else (230, 50, 40, 255)
    d.ellipse((cx - 3 * S, 0, cx + 3 * S, 6 * S), fill=lamp)
    return outline(im.resize((64, 58), Image.LANCZOS))
door(False).save(P + 'pz_blast.png'); door(True).save(P + 'pz_blast_open.png')
# reset lever
im = Image.new('RGBA', (32 * S, 38 * S)); d = ImageDraw.Draw(im)
d.rectangle((8 * S, 14 * S, 24 * S, 36 * S), fill=(128, 134, 140, 255)); d.rectangle((10 * S, 16 * S, 22 * S, 26 * S), fill=(232, 226, 200, 255))
d.ellipse((13 * S, 18 * S, 19 * S, 24 * S), outline=(40, 40, 40, 255), width=S)
d.line((16 * S, 30 * S, 24 * S, 4 * S), fill=(60, 60, 64, 255), width=3 * S); d.ellipse((20 * S, 0, 30 * S, 10 * S), fill=(210, 50, 40, 255))
outline(im.resize((32, 38), Image.LANCZOS)).save(P + 'reset_lever.png')
print('ok')
