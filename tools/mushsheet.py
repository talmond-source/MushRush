import json, sys
from PIL import Image, ImageDraw
names = json.load(open('/tmp/mush.json')); raw = open('/tmp/mush.raw','rb').read(); S = 128; z = int(sys.argv[1]) if len(sys.argv) > 1 else 2
cols = min(len(names), int(sys.argv[2]) if len(sys.argv) > 2 else 6); rows = (len(names) + cols - 1) // cols
out = Image.new('RGB', (cols*(S*z+6), rows*(S*z+18)), (126, 168, 122)); d = ImageDraw.Draw(out)
for i, n in enumerate(names):
    im = Image.frombytes('RGBA', (S, S), raw[i*S*S*4:(i+1)*S*S*4]).resize((S*z, S*z), Image.NEAREST)
    x, y = (i % cols)*(S*z+6), (i//cols)*(S*z+18); out.paste(im, (x, y), im); d.text((x+2, y+S*z+2), n, fill=(20, 30, 20))
out.save('/tmp/mush.png'); print(out.size)
