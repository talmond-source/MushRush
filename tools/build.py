#!/usr/bin/env python3
"""Build MushRush into single-file games.
  python3 tools/build.py            -> dist/student/index.html (no touch controls) and dist/app/index.html (touch)
  python3 tools/build.py dev        -> dist/dev/index.html (touch + debug keys)
Real art in art/ is inlined automatically; anything missing falls back to placeholder art.
The soundtrack (music/*.mp3) is copied next to each build as dist/<flavor>/music/, and the game loads it from there."""
import base64, json, os, re, sys, glob, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")

def sources(flavor):
    files = sorted(f for f in os.listdir(SRC) if f.endswith(".js"))
    if flavor == "student":
        files = [f for f in files if "touch" not in f]
    return files

def art_manifest(flavor=""):
    """Every PNG under art/ becomes ASSETS[key] where key is its path without extension (e.g. species/king_bolete_2_front)."""
    out = {}
    files = glob.glob(os.path.join(ROOT, "art", "**", "*.png"), recursive=True) + glob.glob(os.path.join(ROOT, "art", "**", "*.webp"), recursive=True)
    for p in sorted(files):
        key, ext = os.path.splitext(os.path.relpath(p, os.path.join(ROOT, "art"))); key = key.replace(os.sep, "/")
        if key.startswith("_") or (flavor == "student" and key == "ui/pad"):  # source sheets; the touch controller never ships to students
            continue
        out[key] = f"data:image/{ext[1:]};base64," + base64.b64encode(open(p, "rb").read()).decode()
    return out

def build(flavor):
    phaser = open(os.path.join(ROOT, "node_modules/phaser/dist/phaser.min.js"), encoding="utf-8").read()
    build_cfg = {"flavor": flavor, "touch": flavor != "student", "debug": flavor == "dev"}
    parts = [f"globalThis.MR = {{ BUILD: {json.dumps(build_cfg)} }};", f"globalThis.MR.ASSETS = {json.dumps(art_manifest(flavor))};"]
    for f in sources(flavor):
        code = open(os.path.join(SRC, f), encoding="utf-8").read()
        parts.append(f"// ===== {f} =====\n(function(){{ const MR = globalThis.MR;\n{code}\n}})();")
    game = "\n".join(parts)
    html = open(os.path.join(SRC, "index.template.html"), encoding="utf-8").read()
    a, b = html.split("/*PHASER*/"); html = a + phaser + b
    a, b = html.split("/*GAME*/"); html = a + game.replace("</script", "<\\/script") + b
    if flavor == "student":  # the student site ships with no touch controls at all
        html = re.sub(r"/\*TOUCH-CSS\*/.*?/\*END-TOUCH-CSS\*/", "", html, flags=re.S)
    else:
        html = html.replace("/*TOUCH-CSS*/", "").replace("/*END-TOUCH-CSS*/", "")
    html = html.replace("{{TITLE}}", "MushRush").replace("{{FLAVOR}}", flavor)
    out = os.path.join(ROOT, "dist", flavor); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
    music = os.path.join(out, "music"); shutil.rmtree(music, ignore_errors=True); os.makedirs(music)
    for f in sorted(glob.glob(os.path.join(ROOT, "music", "*.mp3"))): shutil.copy2(f, music)
    print(f"built dist/{flavor}/index.html  ({len(html)//1024} KB, {len(sources(flavor))} source files)")

if __name__ == "__main__":
    flavors = sys.argv[1:] or ["student", "app"]
    for fl in flavors: build(fl)
