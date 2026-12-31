#!/usr/bin/env python3
"""Import the Dec 29 expansion art (Valley of the Kings 1922, Alba, Paris, Tokyo, Transylvania) from Tom's ChatGPT pictures.
Prompts: MushRush-expansion-art-prompts-Dec29.docx. Source folder: $EXP_IN (default the project's mushrush/expansion-art/),
files named NNN_subject.png after the prompt numbers.

  python3 tools/import_expansion.py            -> everything
  python3 tools/import_expansion.py sheets     -> one kind only (ground, sheets, shells, walk, portraits, faces, battle)

Ground maps -> art/ground/<map>.webp (32 px per tile), room shells -> art/shells/<map>.webp, object sheets -> art/props/<key>.png
(each object scaled to its footprint width, as tools/import_layout_art.py does), walking sheets -> art/chars/<sprite>.png,
the front view of each design sheet -> art/trainers/<sprite>.png, face sheets -> art/faces/<sprite>.png, battle -> art/battle/."""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__))
from prep_art import remove_bg, remove_bg_strong, ART
import import_sheets as IS
import import_portraits as IP
# blobs, tidy, scale_to and save are the same as in tools/import_layout_art.py (copied: that module needs the old catalog)
def blobs(img, n_expected):
    a = remove_bg(img); al = np.array(a)[..., 3] > 0
    al[-12:, :] = False                                   # screen captures can carry a sliver of page under the image
    al = ndimage.binary_opening(al, iterations=2)         # drop JPEG specks and 1-px fringes
    for it in (3, 2, 1, 0):                               # separate objects that nearly touch
        lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=it) if it else al)
        big = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 12000]
        if len(big) >= n_expected: break
    sl = ndimage.find_objects(lab); sizes = [((s[0].stop - s[0].start) * (s[1].stop - s[1].start), i) for i, s in enumerate(sl)]
    keep = sorted(sizes, reverse=True)[:n_expected]
    boxes = [sl[i] for _, i in keep]
    # reading order: group into rows by vertical centre
    boxes.sort(key=lambda b: (b[0].start + b[0].stop) / 2)
    rows, cur = [], []
    for b in boxes:
        cy = (b[0].start + b[0].stop) / 2
        if cur and cy - (cur[-1][0].start + cur[-1][0].stop) / 2 > min(c[0].stop - c[0].start for c in cur) * 0.5: rows.append(cur); cur = []
        cur.append(b)
    if cur: rows.append(cur)
    out = [b for r in rows for b in sorted(r, key=lambda b: b[1].start)]
    return a, out

def tidy(a):
    """Crop, then peel off the pink halo that JPEG capture leaves where an object met the magenta background
    (only pixels on the object's outer edge, so purple details inside an object are kept)."""
    a = a.crop(a.getbbox()); x = np.array(a).astype(int)
    for _ in range(3):
        al = x[..., 3] > 0
        edge = al & ~ndimage.binary_erosion(al)
        r, g, b = x[..., 0], x[..., 1], x[..., 2]
        pink = edge & (r - g > 50) & (b - g > 50) & (b > 110)
        if not pink.any(): break
        x[pink, 3] = 0
    return Image.fromarray(x.astype(np.uint8))

def scale_to(a, w_tiles):
    a = tidy(a); s = (w_tiles * 32) / a.width
    sm = a.resize((w_tiles * 32, max(1, round(a.height * s))), Image.LANCZOS)
    al = sm.split()[3].point(lambda v: 255 if v >= 120 else 0); sm.putalpha(al); return sm

def save(im, rel, webp=False):
    p = os.path.join(ART, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    if webp: im.convert("RGB").save(p, quality=88, method=6)
    else: im.save(p)

SRC = os.environ.get("EXP_IN", "/mnt/project-files/mushrush/expansion-art/")

def src(n):
    f = glob.glob(os.path.join(SRC, f"{n:03d}_*.png")); assert f, f"no picture {n}"; return f[0]

def frame(im):
    """Trim the black or see-through margin a screen capture can leave around a painted map or room."""
    a = np.array(im.convert("RGBA")).astype(int); ok = (a[..., 3] > 200) & (a[..., :3].sum(-1) > 30)
    ys, xs = np.nonzero(ok); return im.convert("RGB").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

# ---------------- what each picture is ----------------
GROUND = {1: "egypt", 2: "eg_wadi", 36: "alba", 37: "al_woods", 59: "paris", 60: "pa_quarry", 81: "tokyo", 82: "tk_glow", 103: "transylvania", 104: "tr_forest"}
SHELLS = {10: ("eg_dighouse", 15, 12), 11: ("eg_tent", 12, 9), 12: ("eg_house", 12, 9), 13: ("eg_labtomb", 14, 10), 14: ("eg_corridor", 8, 16),
          15: ("eg_ante", 18, 12), 16: ("eg_burial", 16, 12), 17: ("eg_arena", 16, 24),
          42: ("al_station", 15, 12), 43: ("al_market", 12, 9), 44: ("al_tower", 12, 12), 45: ("al_house", 12, 9), 46: ("al_arena", 16, 24),
          65: ("pa_station", 15, 12), 66: ("pa_cheese", 12, 9), 67: ("pa_institute", 18, 13), 68: ("pa_house", 12, 9), 69: ("pa_arena", 16, 24),
          87: ("tk_station", 15, 12), 88: ("tk_miso", 12, 9), 89: ("tk_brewery", 18, 13), 90: ("tk_house", 12, 9), 91: ("tk_arena", 16, 24),
          109: ("tr_station", 15, 12), 110: ("tr_market", 12, 9), 111: ("tr_castle", 18, 13), 112: ("tr_house", 12, 9), 113: ("tr_arena", 16, 24)}
# object sheets: picture -> [(prop key, footprint width in tiles)] in reading order; "first" keeps only the first N objects left to right
SHEETS = {
  3: [("b_egdig", 6), ("b_egtent", 6), ("b_eghouse", 5), ("b_eglabtomb", 6)],
  4: [("b_eggym", 4), ("eg_figtree", 4), ("mine_cart", 2), ("donkey", 2)],
  5: [("date_palm", 2), ("tamarisk", 1), ("rockrose_tuft", 1), ("desert_grass_tuft", 1), ("sand_sieve", 2), ("basket_stack", 1), ("lantern_pole", 1), ("limestone_pile", 1), ("water_jars", 1)],
  6: [("camp_cot", 2), ("medicine_chest", 2), ("scope_table", 2), ("wash_basin", 1), ("tent_counter", 3), ("supply_shelf", 3), ("brass_tray", 1), ("mud_bench", 3), ("plate_camera", 1), ("pottery_table", 3)],
  7: [("funeral_couch", 3), ("food_boxes", 1), ("chariot_parts", 2), ("guardian_statue", 1), ("alabaster_vases", 1), ("gilded_shrine", 4), ("sarcophagus", 3), ("hunt_chest", 2)],
  8: [("sealed_door", 2), ("spore_cloud", 2), ("bat_ledge", 2), ("moldy_bread", 1), ("mold_dishes", 2), ("spotted_wall", 2), ("mask_tray", 1), ("evidence_board", 2)],
  9: [("spore_gate", 3), ("spore_gate_on", 3), ("arrival_ring", 2)],
  18: [("pz_mirror_a", 1), ("pz_mirror_b", 1), ("pz_mirror_dull", 1), ("pz_beam_h", 1), ("pz_beam_v", 1), ("pz_moldwall", 2), ("pz_moldwall_open", 2), ("pz_skylight", 1)],
  38: [("b_alstation", 6), ("b_almarket", 7), ("b_altower", 3), ("b_alhouse", 5)],
  39: [("b_algym", 4), ("al_oak", 4), ("al_fountain", 2), ("cafe_set", 2)],
  40: [("hazel_bush", 1), ("poplar", 1), ("young_oak", 2), ("linden", 2), ("vine_row", 3), ("oakleaf_tuft", 1), ("crocus_tuft", 1), ("iron_lamp", 1), ("herb_pots", 1), ("bicycle", 1)],
  41: [("truffle_counter", 3), ("jar_shelf", 3), ("truffle_case", 2), ("vineyard_painting", 2), ("dog_bed", 1), ("pasta_table", 3), ("iron_stove", 2), ("al_heal_counter", 3), ("hazel_barrels", 2)],
  47: [("pz_mound", 1), ("pz_mound_flies", 1), ("pz_hole_truffle", 1), ("pz_hole", 1), ("pz_paws", 1), ("pz_irongate", 2), ("pz_irongate_open", 2), ("pz_oakstump", 1)],
  61: [("b_pastation", 6), ("b_pacheese", 6), ("b_painstitute", 7), ("b_pahouse", 6)],
  62: [("b_pagym", 4), ("pa_plane", 4), ("pa_fountain", 3), ("metro_entrance", 3)],
  63: [("plane_young", 2), ("paris_lamp", 1), ("pa_bench", 2), ("cafe_wicker", 2), ("flower_cart", 2), ("iron_railing", 2), ("dandelion_tuft", 1), ("daisy_tuft", 1), ("green_chair", 1)],
  64: [("cheese_counter", 3), ("cheese_rack", 2), ("swan_bench", 3), ("brass_scope", 1), ("mold_cabinet", 2), ("grand_piano", 2), ("marble_fireplace", 2), ("tall_bookcase", 2), ("pa_heal_counter", 3)],
  70: [("pz_line_h", 1), ("pz_line_v", 1), ("pz_line_corner", 1), ("pz_line_t", 1), ("pz_bonewall", 3), ("pz_candles", 1), ("pz_marker", 1), ("pz_archgate", 2), ("pz_archgate_open", 2)],
  83: [("b_tkstation", 6), ("b_tkmiso", 6), ("b_tkbrewery", 7), ("b_tkhouse", 5)],   # the picture also repeats the four big props: keep the first four
  84: [("b_tkgym", 4), ("tk_ginkgo", 4), ("torii", 3), ("ferry_pier", 4)],
  85: [("ginkgo_young", 2), ("red_maple", 2), ("tk_stone_lantern", 1), ("vending", 1), ("tree_fern", 2), ("fallen_log", 2), ("ginkgo_tuft", 1), ("fern_tuft", 1), ("plant_steps", 1), ("paper_lantern", 1)],
  86: [("miso_barrels", 3), ("koji_shelf", 2), ("tk_counter", 3), ("sake_tank", 2), ("rice_steamer", 2), ("tatami_table", 2), ("futon_shelf", 2), ("tk_heal_counter", 3), ("brew_tools", 2)],
  92: [("pz_rice", 1), ("pz_koji", 1), ("pz_koji_hot", 1), ("pz_brazier", 1), ("pz_brazier_on", 1), ("pz_shoji", 2), ("pz_shoji_open", 2)],
  105: [("b_trstation", 6), ("b_trmarket", 6), ("b_trchurch", 6), ("b_trhouse", 5)],
  106: [("b_trgym", 4), ("tr_castle", 8), ("tr_beech", 4), ("hay_cart", 3)],
  107: [("beech_young", 2), ("dark_fir", 2), ("haystack", 1), ("tr_well", 1), ("wicker_fence", 2), ("garlic_stand", 1), ("beechleaf_tuft", 1), ("crocus_fern_tuft", 1), ("tr_lantern", 1), ("beech_log", 2)],
  108: [("market_counter", 3), ("garlic_shelf", 2), ("banquet_table", 3), ("armor_stand", 1), ("candelabra", 1), ("bat_desk", 2), ("tile_stove", 1), ("folk_chest", 2), ("tr_heal_counter", 3)],
  114: [("pz_plank", 1), ("pz_quietstone", 1), ("pz_bats_sleep", 1), ("pz_bats_awake", 2), ("pz_stalagmite", 1), ("pz_batgate", 2), ("pz_batgate_open", 2)],
}
SHEET_FOUND = {83: 8}   # pictures with more objects than we keep
# pictures the blob finder can't split on its own (a thin plank, a swirl of three separate bats): boxes in reading order, x0 y0 x1 y1
SHEET_BOXES = {114: [(95, 150, 300, 290), (418, 126, 592, 300), (692, 87, 954, 288), (1040, 55, 1520, 335), (102, 454, 287, 717), (367, 362, 771, 724), (848, 362, 1256, 742)]}
# walking sheets (3 x 4: down, up, left, right) and how tall the person stands in a 58 px frame (adults 50, like everyone else)
WALK = {24: ("eg_samira", 50), 25: ("eg_director", 50), 26: ("eg_foreman", 50), 27: ("eg_waterboy", 42),
        52: ("al_rosa", 46), 53: ("al_dog", 26), 54: ("al_seller", 50), 55: ("al_chef", 50),
        75: ("pa_bastien", 50), 76: ("pa_cheesemonger", 50), 77: ("pa_guide", 50),
        97: ("tk_haruka", 50), 98: ("tk_grandma", 46), 99: ("tk_guide", 50),
        119: ("tr_mirela", 50), 120: ("tr_farmer", 48), 121: ("tr_guide", 50)}
DESIGN = {20: "eg_samira", 21: "eg_director", 22: "eg_foreman", 23: "eg_waterboy", 49: "al_rosa", 50: "al_seller", 51: "al_chef",
          72: "pa_bastien", 73: "pa_cheesemonger", 74: "pa_guide", 94: "tk_haruka", 95: "tk_grandma", 96: "tk_guide",
          116: "tr_mirela", 117: "tr_farmer", 118: "tr_guide"}
FACES = {28: ["eg_samira", "eg_director", "eg_foreman", "eg_waterboy"], 56: ["al_rosa", "al_seller", "al_chef"],
         78: ["pa_bastien", "pa_cheesemonger", "pa_guide"], 100: ["tk_haruka", "tk_grandma", "tk_guide"],
         122: ["tr_mirela", "tr_farmer", "tr_guide"]}
# Dec 30: the 47 expansion townspeople and trainers who borrowed old sprites get their own (prompts 126-219,
# MushRush-new-character-prompts-Dec30.docx). Trainers of the same class share one look.
WALK.update({
    127: ("eg_digger", 50), 129: ("eg_archaeologist", 50), 131: ("eg_photographer_f", 50), 133: ("eg_photographer_m", 50),
    135: ("eg_cameldriver", 50), 137: ("eg_botanist", 50), 139: ("eg_merchant", 50), 141: ("eg_grandma", 46),
    143: ("al_nurse", 50), 145: ("al_hiker", 50), 147: ("al_curator", 50), 149: ("al_guide", 50),
    151: ("al_hunter_m", 50), 153: ("al_hunter_f", 50), 155: ("al_mycologist", 50), 157: ("al_hazelfarmer", 50),
    159: ("pa_nurse", 50), 161: ("pa_student", 50), 163: ("pa_scientist", 50), 165: ("pa_resident", 50),
    167: ("pa_kid", 42), 169: ("pa_cheesemaker", 50), 171: ("pa_microbiologist", 50), 173: ("pa_grower", 50),
    175: ("pa_cataphile_m", 50), 177: ("pa_cataphile_f", 50), 179: ("pa_quarryguide", 50), 181: ("tk_nurse", 50),
    183: ("tk_traveler", 50), 185: ("tk_brewer", 50), 187: ("tk_grandpa", 48), 189: ("tk_townguide", 50),
    191: ("tk_farmer", 50), 193: ("tk_kojimaker", 50), 195: ("tk_nighthiker", 50), 197: ("tk_ranger", 50),
    199: ("tr_nurse", 50), 201: ("tr_batresearcher", 50), 203: ("tr_shopkeeper", 50), 205: ("tr_grandma", 46),
    207: ("tr_ranger", 50), 209: ("tr_batbiologist", 50), 211: ("tr_batcounter", 50), 213: ("tr_caver", 50), 215: ("tr_shepherd", 50), 217: ("tr_forager", 50), 219: ("tr_woodcutter", 50)})
DESIGN.update({
    126: "eg_digger", 128: "eg_archaeologist", 130: "eg_photographer_f", 132: "eg_photographer_m", 134: "eg_cameldriver",
    136: "eg_botanist", 138: "eg_merchant", 140: "eg_grandma", 142: "al_nurse", 144: "al_hiker",
    146: "al_curator", 148: "al_guide", 150: "al_hunter_m", 152: "al_hunter_f", 154: "al_mycologist",
    156: "al_hazelfarmer", 158: "pa_nurse", 160: "pa_student", 162: "pa_scientist", 164: "pa_resident",
    166: "pa_kid", 168: "pa_cheesemaker", 170: "pa_microbiologist", 172: "pa_grower", 174: "pa_cataphile_m",
    176: "pa_cataphile_f", 178: "pa_quarryguide", 180: "tk_nurse", 182: "tk_traveler", 184: "tk_brewer",
    186: "tk_grandpa", 188: "tk_townguide", 190: "tk_farmer", 192: "tk_kojimaker", 194: "tk_nighthiker",
    196: "tk_ranger", 198: "tr_nurse", 200: "tr_batresearcher", 202: "tr_shopkeeper", 204: "tr_grandma",
    206: "tr_ranger", 208: "tr_batbiologist", 210: "tr_batcounter", 212: "tr_caver", 214: "tr_shepherd", 216: "tr_forager", 218: "tr_woodcutter"})
FACES.update({
    220: ["eg_digger", "eg_archaeologist", "eg_photographer_f", "eg_photographer_m"],
    221: ["eg_cameldriver", "eg_botanist", "eg_merchant", "eg_grandma"],
    222: ["al_nurse", "al_hiker", "al_curator", "al_guide"],
    223: ["al_hunter_m", "al_hunter_f", "al_mycologist", "al_hazelfarmer"],
    224: ["pa_nurse", "pa_student", "pa_scientist", "pa_resident"],
    225: ["pa_kid", "pa_cheesemaker", "pa_microbiologist", "pa_grower"],
    226: ["pa_cataphile_m", "pa_cataphile_f", "pa_quarryguide"],
    227: ["tk_nurse", "tk_traveler", "tk_brewer", "tk_grandpa"],
    228: ["tk_townguide", "tk_farmer", "tk_kojimaker", "tk_nighthiker"],
    229: ["tk_ranger"],
    230: ["tr_nurse", "tr_batresearcher", "tr_shopkeeper", "tr_grandma"],
    231: ["tr_ranger", "tr_batbiologist", "tr_batcounter", "tr_caver"],
    232: ["tr_shepherd", "tr_forager", "tr_woodcutter"]})
# Dec 31: Easter Island (Rapa Nui) and the Battle Tower, prompts 233-277 (MushRush-easter-island-tower-art-prompts-Dec31.docx)
GROUND.update({233: "rn_town", 234: "rn_crater"})
SHELLS.update({240: ("rn_station", 15, 12), 241: ("rn_store", 12, 9), 242: ("rn_house", 12, 9), 243: ("tw_lobby", 18, 13), 244: ("tw_single", 12, 12), 245: ("tw_double", 16, 12)})
SHEETS.update({
  235: [("b_rnstation", 6), ("b_rnstore", 6), ("b_rnhouse", 5), ("b_twtower", 7)],
  236: [("rn_toromiro", 4), ("rn_ahu", 9), ("rn_boat", 3), ("rn_horse", 2)],
  237: [("coco_palm", 2), ("banana_plant", 1), ("hibiscus", 1), ("rn_grass_tuft", 1), ("rn_flower_tuft", 1), ("lava_wall", 2), ("rn_lamp", 1), ("rn_bench", 2), ("eucalyptus", 2)],
  238: [("rn_heal_counter", 3), ("rapamycin_case", 2), ("rn_painting", 2), ("rn_counter", 3), ("rn_shelf", 3), ("rn_fishing", 2), ("rn_table", 3), ("rn_ukulele", 1), ("rn_sofa", 3)],
  239: [("tw_desk", 4), ("tw_prize_counter", 4), ("tw_lift", 2), ("tw_lift_open", 2), ("tw_trophies", 2), ("tw_screen", 3), ("tw_fern", 1), ("tw_bench", 3), ("tw_circle", 2), ("tw_banner", 1)],
})
WALK.update({247: ("tw_master", 50), 249: ("tw_receptionist", 50), 251: ("tw_clerk", 50), 253: ("rn_ranger", 50), 255: ("rn_fisher", 50), 257: ("rn_nurse", 50),
             259: ("tw_ace_m", 50), 261: ("tw_ace_f", 50), 263: ("tw_professor", 50), 265: ("tw_researcher", 50), 267: ("tw_chef", 52), 269: ("tw_caver", 50),
             271: ("tw_surfer", 50), 273: ("tw_captain", 50)})
DESIGN.update({246: "tw_master", 248: "tw_receptionist", 250: "tw_clerk", 252: "rn_ranger", 254: "rn_fisher", 256: "rn_nurse", 258: "tw_ace_m", 260: "tw_ace_f",
               262: "tw_professor", 264: "tw_researcher", 266: "tw_chef", 268: "tw_caver", 270: "tw_surfer", 272: "tw_captain"})
FACES.update({274: ["tw_master", "tw_receptionist", "tw_clerk", "rn_ranger"]})
BATTLE = {29: "eg_wadi", 30: "eg_tomb", 31: "eg_arena", 57: "al_woods", 58: "al_arena", 79: "pa_quarry", 80: "pa_arena", 101: "tk_glow", 102: "tk_arena", 123: "tr_forest", 124: "tr_arena"}
BATTLE.update({275: "tw_single", 276: "tw_double", 277: "rn_crater"})
BADGES = {125: ["badge_scarab", "badge_truffle", "badge_quarry", "badge_koji", "badge_wing"]}   # 32 x 32 each, for the Forager License

# ---------------- importers ----------------
# pixels copied across a painted map after cutting (32 px per tile): (x0, y0, x1, y1) -> (to x, to y). Hanga Roa's road runs on east
# to Rano Kau (the painting stopped it at the hills).
GROUND_COPY = {"rn_town": [((832, 366, 928, 432), (928, 366))]}

def do_ground():
    for n, name in GROUND.items():
        im = frame(Image.open(src(n))).resize((32 * 32, 24 * 32), Image.LANCZOS)
        for box, to in GROUND_COPY.get(name, []): im.paste(im.crop(box), to)
        save(im, f"ground/{name}.webp", True); print("ground", name)

def do_shells():
    for n, (name, w, h) in SHELLS.items():
        save(frame(Image.open(src(n))).resize((w * 32, h * 32), Image.LANCZOS), f"shells/{name}.webp", True); print("shell", name)

def do_sheets():
    for n, items in SHEETS.items():
        want = SHEET_FOUND.get(n, len(items))
        if n in SHEET_BOXES:
            a = remove_bg(Image.open(src(n)).convert("RGBA"))
            for (k, w), (x0, y0, x1, y1) in zip(items, SHEET_BOXES[n]):
                im = scale_to(a.crop((x0, y0, x1, y1)), w)
                if k == "pz_bats_awake":   # the swirl lines came out magenta-pink: make them pale wind lines
                    x = np.array(im); pink = (x[..., 3] > 0) & (x[..., 0].astype(int) - x[..., 1] > 60) & (x[..., 2].astype(int) - x[..., 1] > 40)
                    x[pink, :3] = (235, 235, 225); im = Image.fromarray(x)
                save(im, f"props/{k}.png")
            print("sheet", n, [k for k, _ in items]); continue
        a, boxes = blobs(Image.open(src(n)).convert("RGBA"), want)
        if want != len(items): boxes = sorted(boxes, key=lambda b: b[1].start)[:len(items)]
        if len(boxes) != len(items): print(f"!! {n}: found {len(boxes)} objects, expected {len(items)}")
        for (k, w), b in zip(items, boxes): save(scale_to(a.crop((b[1].start, b[0].start, b[1].stop, b[0].stop)), w), f"props/{k}.png")
        print("sheet", n, [k for k, _ in items])

def defringe(fig, band=3):
    """Screenshots saved as JPEG let the magenta background bleed into a figure's dark outline: on the outer few pixels,
    turn magenta-tinted colours into the warm dark brown of the other outlines (purple inside the figure is left alone)."""
    x = np.array(fig).astype(int); al = x[..., 3] > 0
    edge = al & ~ndimage.binary_erosion(al, iterations=band)
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    tint = edge & (r - g > 22) & (b - g > 22)
    x[tint, 0] = np.minimum(255, g[tint] * 1.3 + 8); x[tint, 2] = g[tint] * 0.9
    return Image.fromarray(x.astype(np.uint8))

def figures12(im):
    """The 12 people on a 3 x 4 walking sheet, each cut from the whole picture (not from an even grid, which ChatGPT doesn't
    keep to): every blob goes to the grid cell its centre falls in, and only the biggest blob in each cell and the pieces
    beside it (a bag, a cane) are kept, so a sliver of the next row's feet or head never comes along."""
    a = remove_bg(im); al = ndimage.binary_opening(np.array(a)[..., 3] > 0, iterations=1)
    lab, n = ndimage.label(al); sl = ndimage.find_objects(lab); sizes = ndimage.sum(al, lab, range(1, n + 1))
    cw, ch = im.width / 3, im.height / 4; cellof = {}
    for i, s in enumerate(sl):
        cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
        cellof.setdefault((min(3, int(cy // ch)), min(2, int(cx // cw))), []).append(i)
    out = []
    for r in range(4):
        row = []
        for c in range(3):
            ids = sorted(cellof.get((r, c), []), key=lambda i: -sizes[i]); main = ids[0]; m = sl[main]
            keep = [main] + [i for i in ids[1:] if sizes[i] >= sizes[main] * 0.004 and sl[i][0].start >= m[0].start - 6 and sl[i][0].stop <= m[0].stop + 6
                             and sl[i][1].stop >= m[1].start - 12 and sl[i][1].start <= m[1].stop + 12]
            mask = np.isin(lab, [i + 1 for i in keep]); x = np.array(a); x[..., 3] = np.where(mask, 255, 0)
            fig = defringe(Image.fromarray(x)); row.append(fig.crop(fig.getbbox()))
        out.append(row)
    return out

def walk_sheet(n, name, tall):
    figs = figures12(Image.open(src(n)).convert("RGBA"))
    IS.SCALE = tall / max(f.height for row in figs for f in row)
    fr = [[IS.shrink(figs[r][c]) for c in range(3)] for r in range(4)]
    for r in (0, 1): fr[r][2] = fr[r][1].transpose(Image.FLIP_LEFT_RIGHT)   # the same step twice: mirror it for the other foot
    for r in (2, 3): fr[r][2] = fr[r][1]
    if name in WALK_SWAPLR: fr[2], fr[3] = fr[3], fr[2]                      # game rows are down, up, left, right
    if name in WALK_LEFT_FROM_RIGHT: fr[2] = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr[3]]   # left row drawn facing both ways
    sh = Image.new("RGBA", (IS.FW * 3, IS.FH * 4))
    for r in range(4):
        for c in range(3): sh.paste(fr[r][c], (c * IS.FW, r * IS.FH))
    save(IS.quant(sh), f"chars/{name}.png"); print("walk", name, round(IS.SCALE, 3))

WALK_SWAPLR = {"al_dog"}
WALK_LEFT_FROM_RIGHT = {"tw_caver", "tw_captain"}   # their left-facing row mixed directions: use the right-facing row, mirrored   # sheets drawn with the right-facing row above the left-facing one (filled in after looking at each sheet)

def do_walk():
    for n, (name, tall) in WALK.items(): walk_sheet(n, name, tall)

def do_portraits():
    for n, name in DESIGN.items():
        a, boxes = IP.figures(Image.open(src(n)).convert("RGBA"), cut=0.98)
        b = boxes[0]; IP.save(IP.shrink(a.crop((b[1].start, b[0].start, b[1].stop, b[0].stop))), f"trainers/{name}.png"); print("portrait", name)

def do_faces():
    for n, names in FACES.items():
        a = remove_bg_strong(Image.open(src(n)).convert("RGBA")); al = np.array(a)[..., 3] > 0
        lab, k = ndimage.label(ndimage.binary_dilation(al, iterations=2))
        boxes = sorted([b for b in ndimage.find_objects(lab) if (b[0].stop - b[0].start) > al.shape[0] * 0.3], key=lambda b: b[1].start)
        if len(boxes) != len(names):   # portraits that touch: cut the row into equal columns, each trimmed to what's in it
            print(f"faces {n}: found {len(boxes)} blobs, cutting {len(names)} equal columns")
            cw = al.shape[1] / len(names); boxes = []
            for i in range(len(names)):
                c0, c1 = int(i * cw), int((i + 1) * cw); ys, xs = np.nonzero(al[:, c0:c1])
                boxes.append((slice(ys.min(), ys.max() + 1), slice(c0 + xs.min(), c0 + xs.max() + 1)))
        for name, b in zip(names, boxes):
            y0, y1, x0, x1 = b[0].start, b[0].stop, b[1].start, b[1].stop; side = max(x1 - x0, y1 - y0); cx = (x0 + x1) // 2
            c = Image.new("RGBA", (side, side)); fc = defringe(a.crop((x0, y0, x1, y1)), 4); c.paste(fc, (side // 2 - (cx - x0), side - (y1 - y0)), fc)
            save(c.resize((96, 96), Image.LANCZOS), f"faces/{name}.png")
        print("faces", names)

def do_battle():
    for n, name in BATTLE.items():
        im = Image.open(src(n)).convert("RGB"); s = min(im.size); x0 = (im.width - s) // 2; y0 = im.height - s
        save(im.crop((x0, y0, x0 + s, y0 + s)).resize((480, 480), Image.LANCZOS), f"battle/{name}.webp", True); print("battle", name)

def do_badges():
    for n, names in BADGES.items():
        a, boxes = blobs(Image.open(src(n)).convert("RGBA"), len(names))
        if len(boxes) != len(names): print(f"!! badges {n}: found {len(boxes)}, expected {len(names)}")
        for name, b in zip(names, sorted(boxes, key=lambda b: b[1].start)):
            c = tidy(a.crop((b[1].start, b[0].start, b[1].stop, b[0].stop))); s = 32 / max(c.size)
            c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
            out = Image.new("RGBA", (32, 32)); out.paste(c, ((32 - c.width) // 2, (32 - c.height) // 2)); save(out, f"ui/badges/{name}.png")
        print("badges", names)

if __name__ == "__main__":
    lo = int(os.environ.get("EXP_FROM", 0))   # EXP_FROM=103: only pictures from that number on (e.g. one new town)
    hi = int(os.environ.get("EXP_TO", 9999))   # EXP_TO=277: up to that number
    for D in (GROUND, SHELLS, SHEETS, WALK, DESIGN, FACES, BATTLE, BADGES):
        for n in [n for n in D if n < lo or n > hi]: del D[n]
        if os.environ.get("EXP_SKIP_MISSING"):   # pictures not saved yet (a ChatGPT run still going) are left for later
            for n in [n for n in D if not glob.glob(os.path.join(SRC, f"{n:03d}_*.png"))]: print("not yet:", n); del D[n]
    kinds = sys.argv[1:] or ["ground", "shells", "sheets", "walk", "portraits", "faces", "battle", "badges"]
    for k in kinds: globals()["do_" + k]()
