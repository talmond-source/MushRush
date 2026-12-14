"""Split the open gym gate (art/props/pz_gate_open.png) into its posts and its raised arm.

The arm sticks up above the gate's row, over the lane you walk through. Drawn as one picture it sat in front of
the player walking past. The game now draws the arm (pz_gate_arm.png) behind people and the posts as before.
Both images keep the full canvas so they line up. Pixels above CUT and right of LEFT are the arm; the posts and pivot start at CUT.
Run once from the repo root: python3 tools/art/gate_arm.py (reads the original from git so it can be re-run)."""
import io, subprocess
from PIL import Image

CUT = 44
LEFT = 38   # the left post's top edge sits on row 43, so keep everything left of the arm with the posts
src = subprocess.run(["git", "show", "73e0708:art/props/pz_gate_open.png"], capture_output=True, check=True).stdout
im = Image.open(io.BytesIO(src)).convert("RGBA")
w, h = im.size
arm, posts = im.copy(), im.copy()
pa, pp = arm.load(), posts.load()
for y in range(h):
    for x in range(w):
        if y < CUT and x >= LEFT: pp[x, y] = (0, 0, 0, 0)
        else: pa[x, y] = (0, 0, 0, 0)
posts.save("art/props/pz_gate_open.png")
arm.save("art/props/pz_gate_arm.png")
print("arm pixels", sum(1 for y in range(h) for x in range(w) if pa[x, y][3]), "posts pixels", sum(1 for y in range(h) for x in range(w) if pp[x, y][3]))
