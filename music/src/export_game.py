"""Turn the rendered loops (/tmp/mr/<slug>_loop.wav) into the game's music files.

Each file is [last 0.5 s of the loop] + loop + [first 0.5 s of the loop], encoded as 128 kbps mp3
(a track with a play-once intro is intro + loop + [first 0.5 s of the loop]).
The game loops between 0.5 s and 0.5 s + loop length, so any decoder start delay only shifts the
loop window inside music that is continuous anyway, and the seam stays clean.
usage: python3 export_game.py <out_dir> [game ids...]   (only those ids if given; prints LOOPS for src/02_audio.js: loop samples, or [loop, intro] samples)
"""
import os
import subprocess
import sys
import wave

import numpy as np

SLUGS = {"johnston": "johnston_biolab", "cypress": "cypress_landing", "otztal": "otztal", "qingyuan": "qingyuan",
         "cape": "cape_canaveral", "moon": "moon_biodome", "chornobyl": "chornobyl", "pripyat": "pripyat",
         "blue_mountains": "blue_mountains", "malheur": "malheur", "battle_wild": "battle_wild",
         "battle_trainer": "battle_trainer", "battle_gym": "battle_gym", "battle_final": "battle_final",
         "boston": "boston", "victory": "victory",
         # expansion (after Reactor 4): five towns, their gym leaders, one shared wild battle
         "egypt": "valley_kings", "alba": "alba", "paris": "paris", "tokyo": "tokyo", "transylvania": "transylvania",
         "battle_gym_egypt": "battle_gym_valley", "battle_gym_alba": "battle_gym_alba", "battle_gym_paris": "battle_gym_paris",
         "battle_gym_tokyo": "battle_gym_tokyo", "battle_gym_transylvania": "battle_gym_transylvania",
         "battle_wild_exp": "battle_wild_exp"}
# tracks with a fanfare that plays once: samples before the loop starts. Their file is intro + loop + [first 0.5 s
# of the loop], with no lead-in, and the game loops from the end of the intro.
INTRO = {"victory": round(8 * 60 / 126 * 44100)}
PAD = 0.5
out_dir = sys.argv[1]
os.makedirs(out_dir, exist_ok=True)
lens = {}
only = set(sys.argv[2:])
for gid, slug in SLUGS.items():
    if only and gid not in only:
        continue
    w = wave.open(f"/tmp/mr/{slug}_loop.wav")
    sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
    assert sw == 2 and ch == 2, (slug, sw, ch)
    x = np.frombuffer(w.readframes(n), dtype="<i2").reshape(-1, 2)
    p = int(PAD * sr)
    I = INTRO.get(gid, 0)
    padded = np.concatenate([x, x[I:I + p]]) if I else np.concatenate([x[-p:], x, x[:p]])
    tmp = f"/tmp/mr/{gid}_padded.wav"
    with wave.open(tmp, "wb") as o:
        o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes(padded.astype("<i2").tobytes())
    out = os.path.join(out_dir, f"{gid}.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "128k",
                    "-map_metadata", "-1", out], check=True)
    lens[gid] = f"[{n - I}, {I}]" if I else str(n)
    print(f"{gid:15s} loop {(n - I) / sr:9.4f} s  intro {I / sr:5.2f} s  file {os.path.getsize(out) / 1e6:5.2f} MB")
print("LOOPS = { " + ", ".join(f"{k}: {v}" for k, v in lens.items()) + " }")
