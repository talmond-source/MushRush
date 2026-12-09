# Build 2: the two forage routes north of Johnston, painted like the towns. exec'd inside layouts.py after towns2.py.
KIND_COLORS.update({"litter": (170, 95, 45), "pond": (60, 130, 190), "memorial": (205, 205, 195), "hemlock": (20, 52, 36), "floor": (95, 120, 60), "moss": (40, 140, 110)})
KIND_TEXT.update({"litter": "deep autumn leaf litter and tall grass (wild mushrooms hide here)", "pond": "a calm pond with lily pads", "memorial": "a paved granite memorial plaza",
                  "hemlock": "dense dark hemlock forest border", "floor": "shady forest floor of brown hemlock needles", "moss": "thick green moss and ferns (wild mushrooms hide here)",
                  "trail": "packed dirt walking trail", "grass": "mown park grass"})
KIND_COLORS["trail"] = (196, 160, 100)
LITTER_ENC = '''{ litter: { rate: 0.12,
      day: [{ sp: "shaggy_mane", min: 2, max: 4, w: 25 }, { sp: "earthstar", min: 2, max: 4, w: 20 }, { sp: "oyster", min: 2, max: 4, w: 15 },
            { sp: "turkey_tail", min: 3, max: 5, w: 15 }, { sp: "giant_puffball", min: 3, max: 4, w: 12 }, { sp: "dog_vomit_slime", min: 3, max: 4, w: 10 }, { sp: "morel", min: 4, max: 5, w: 3 },
            { sp: "birds_nest", min: 2, max: 4, w: 10 }, { sp: "scarlet_cup", min: 2, max: 4, w: 8 }, { sp: "wolfs_milk", min: 3, max: 5, w: 8 }, { sp: "chanterelle", min: 4, max: 5, w: 4 }],
      night: [{ sp: "bitter_oyster", min: 3, max: 5, w: 30 }, { sp: "oyster", min: 2, max: 4, w: 25 }, { sp: "earthstar", min: 2, max: 4, w: 20 },
              { sp: "shaggy_mane", min: 2, max: 4, w: 15 }, { sp: "jack_o_lantern", min: 4, max: 5, w: 10 }, { sp: "wolfs_milk", min: 3, max: 5, w: 10 }] } }'''
MOSS_ENC = '''{ moss: { rate: 0.13,
      day: [{ sp: "fly_agaric", min: 5, max: 8, w: 16 }, { sp: "sickener", min: 5, max: 8, w: 14 }, { sp: "black_trumpet", min: 6, max: 8, w: 10 },
            { sp: "indigo_milkcap", min: 6, max: 8, w: 9 }, { sp: "witchs_butter", min: 5, max: 7, w: 10 }, { sp: "british_soldiers", min: 5, max: 7, w: 9 },
            { sp: "hemlock_reishi", min: 6, max: 8, w: 9 }, { sp: "caterpillar_club", min: 6, max: 8, w: 6 }, { sp: "lobster", min: 6, max: 8, w: 6 },
            { sp: "lions_mane", min: 7, max: 9, w: 4 }, { sp: "tinder_conk", min: 7, max: 9, w: 5 }, { sp: "destroying_angel", min: 8, max: 9, w: 1 },
            { sp: "old_man_woods", min: 6, max: 8, w: 9 }, { sp: "bleeding_tooth", min: 6, max: 8, w: 7 }, { sp: "usnea", min: 5, max: 7, w: 8 }, { sp: "chocolate_tube", min: 5, max: 7, w: 8 },
            { sp: "bolete_eater", min: 6, max: 8, w: 6 }, { sp: "hen_of_the_woods", min: 8, max: 9, w: 3 }, { sp: "cauliflower", min: 8, max: 9, w: 3 }],
      night: [{ sp: "jack_o_lantern", min: 6, max: 8, w: 25 }, { sp: "bitter_oyster", min: 5, max: 8, w: 25 }, { sp: "stinkhorn", min: 6, max: 8, w: 15 },
              { sp: "witchs_butter", min: 5, max: 7, w: 10 }, { sp: "caterpillar_club", min: 6, max: 8, w: 10 }, { sp: "tinder_conk", min: 7, max: 9, w: 10 },
              { sp: "destroying_angel", min: 8, max: 9, w: 2 }, { sp: "chocolate_tube", min: 5, max: 7, w: 10 }, { sp: "usnea", min: 5, max: 7, w: 8 }] } }'''

# ---------------------------------------- Memorial Park (24 x 36, north of Johnston) ----------------------------------------
t = Town("trail1", "Memorial Park", 24, 36, style_ref="trail1"); T[t.id] = t
t.music, t.route, t.enc, t.tuft = "route", True, LITTER_ENC, "litter_tuft"
border(t, "forest")
t.fill(11, 0, 12, 35, ",", "trail")                                   # main trail, south entrance to north exit
t.fill(7, 27, 16, 31, ",", "memorial")                                # war memorial plaza by the entrance
t.fill(2, 11, 11, 11, ",", "trail"); t.fill(2, 21, 11, 21, ",", "trail"); t.fill(2, 11, 2, 21, ",", "trail")   # pond loop
t.fill(4, 13, 8, 19, "~", "pond")
t.fill(14, 21, 21, 25, '"', "litter"); t.fill(15, 4, 21, 9, '"', "litter"); t.fill(3, 3, 8, 7, '"', "litter")
t.p("war_memorial", 10, 27).p("trail_map", 13, 33).p("park_bench", 8, 32)
t.p("park_bench", 4, 20).p("cattails", 3, 14).p("cattails", 9, 17).p("cattails", 3, 18).p("cattails", 9, 13)
t.p("white_oak", 15, 13).p("picnic_table", 19, 16).p("picnic_table", 15, 18).p("park_maple", 19, 12).p("park_maple", 3, 24)
t.p("pine", 6, 26).p("pine", 17, 27).p("park_maple", 18, 30).p("white_oak", 3, 29).p("pine", 20, 33).p("pine", 2, 33)
t.p("mossy_log", 13, 2).p("park_maple", 9, 3).p("pine", 13, 7).p("white_oak", 4, 8).p("park_maple", 14, 10).p("mossy_log", 18, 2).p("pine", 21, 11)
t.npcs += [NPC("camper1", 17, 11, "greenthumb_m", "down", trainer=TR("Leo", "Green Thumb", [("earthstar", 4), ("shaggy_mane", 5)], 4, 80,
               before=["Hey! You've got a mushroom partner too? Let's battle!"], after=["Aw, my puffs went flat."], defeated=["Earthstars open up when it rains. Pretty cool, huh?"])),
           NPC("lass1", 13, 19, "greenthumb_f", "left", trainer=TR("Ivy", "Green Thumb", [("oyster", 5), ("dog_vomit_slime", 5)], 3, 90,
               before=["I found these on my picnic. Want to see them fight?"], after=["My oyster mushroom was so brave!"], defeated=["Did you know oyster mushrooms eat tiny worms?"])),
           NPC("p_walker", 5, 21, "j_oldman", "right", "wander", talk=["I walk the pond loop every morning.", "After a rain the leaf piles fill up with mushrooms. Bring a bag!"])]
t.objects += [OBJ(f"memorial{i}", 10 + i, 28, "exhibit", "A granite memorial honors the people of Johnston who served in the armed forces. Someone has left fresh flowers.") for i in range(4)]
t.warps += ['{ x: 11, y: 35, to: "johnston", tx: 4, ty: 1, face: "down" }', '{ x: 12, y: 35, to: "johnston", tx: 5, ty: 1, face: "down" }',
            '{ x: 11, y: 0, to: "hollow", tx: 11, ty: 34, face: "up" }', '{ x: 12, y: 0, to: "hollow", tx: 12, ty: 34, face: "up" }']
t.npcs.append(NPC("p_prof", 8, 30, "prof", "down", show="!prof_saved"))      # chased around the memorial until you step in
t.objects.append(OBJ("prof_bag", 10, 32, "exhibit", "Professor Almond's field bag.", show="!prof_saved", sprite="field_kit"))
t.extra = {"heal": ("home", 6, 5), "signs": '[{ x: 13, y: 33, text: "MEMORIAL PARK\\nNorth: Hemlock Hollow\\nSouth: Johnston" }]',
           "triggers": '[11, 12].map((x) => ({ x, y: 33, if: "!prof_saved", script: "prof_rescue" }))'}

# ---------------------------------------- Hemlock Hollow (24 x 36) ----------------------------------------
t = Town("hollow", "Hemlock Hollow", 24, 36, style_ref="hollow"); T[t.id] = t
t.music, t.route, t.enc, t.tuft, t.dark = "woods", True, MOSS_ENC, "moss_tuft", 0.12
t.fill(0, 0, 23, 35, ".", "floor"); border(t, "hemlock")
t.fill(11, 28, 12, 35, ",", "trail"); t.fill(11, 27, 18, 28, ",", "trail"); t.fill(17, 19, 18, 28, ",", "trail")
t.fill(5, 19, 18, 20, ",", "trail"); t.fill(5, 9, 6, 20, ",", "trail"); t.fill(5, 9, 16, 10, ",", "trail"); t.fill(15, 0, 16, 10, ",", "trail")
t.fill(2, 23, 21, 24, "~", "stream"); t.fill(17, 23, 18, 24, "=", "bridge")
t.fill(3, 26, 9, 32, "m", "moss"); t.fill(8, 12, 14, 17, "m", "moss"); t.fill(18, 3, 21, 12, "m", "moss"); t.fill(8, 2, 13, 6, "m", "moss")
t.p("hemlock_big", 14, 30).p("hemlock", 19, 31).p("hemlock", 2, 34 - 1).p("rock_ledge", 13, 25).p("fern", 10, 25).p("stump_conk", 20, 26)
t.p("hemlock", 2, 21).p("hemlock", 8, 21).p("mossy_log", 12, 21).p("fern", 20, 21).p("hemlock_big", 19, 16).p("stump_conk", 15, 16)
t.p("hemlock", 2, 13).p("hemlock", 2, 16).p("boulder", 8, 18).p("fern", 15, 12).p("hemlock_big", 8, 7).p("rock_ledge", 2, 6)
t.p("hemlock", 18, 14).p("birch_tree", 13, 13).p("hemlock", 2, 3).p("fern", 14, 4).p("mossy_log", 17, 1).p("boulder", 19, 2 + 13)
t.npcs += [NPC("ento1", 13, 20, "mycomaniac_m", "left", trainer=TR("Raj", "MycoManiac", [("caterpillar_club", 8), ("stinkhorn", 8)], 4, 160,
               before=["Insects and fungi are tangled together in so many ways! Let me show you!"], after=["Fascinating. Truly fascinating."], defeated=["Stinkhorns pay flies in stink to carry their spores."])),
           NPC("hiker1", 17, 9, "cavediver_m", "down", trainer=TR("Dale", "Cave Diver", [("turkey_tail", 9), ("tinder_conk", 9)], 3, 180,
               before=["These conks have been on that birch longer than you've been alive!"], after=["Tough as wood, but not tough enough."], defeated=["Otzi the Iceman carried tinder fungus 5,000 years ago."])),
           NPC("forager1", 7, 14, "cavediver_f", "left", trainer=TR("Mia", "Cave Diver", [("black_trumpet", 9), ("indigo_milkcap", 10)], 4, 200,
               before=["Shh! You'll scare off my black trumpets!"], after=["They really do vanish into the leaves..."], defeated=["Always go foraging with an expert. Some look-alikes are deadly."]))]
t.warps += ['{ x: 11, y: 35, to: "trail1", tx: 11, ty: 1, face: "down" }', '{ x: 12, y: 35, to: "trail1", tx: 12, ty: 1, face: "down" }']
t.fill(15, 0, 16, 0, "T", "hemlock"); t.p("mossy_log", 15, 1)          # Birchfield was cut: a fallen hemlock now closes the north trail
t.extra = {"heal": ("home", 6, 5), "signs": '[{ x: 10, y: 28, text: "HEMLOCK HOLLOW\\nMind the mushrooms. Not all of them are friendly." }, { x: 15, y: 1, text: "A huge hemlock has fallen across the trail. There is no way north." }, { x: 16, y: 1, text: "A huge hemlock has fallen across the trail. There is no way north." }]'}
