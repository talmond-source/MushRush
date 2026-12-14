"""Turn the rendered loops (/tmp/mr/<slug>_loop.wav) into the game's music files.

Each file is [last 0.5 s of the loop] + loop + [first 0.5 s of the loop], encoded as 128 kbps mp3.
The game loops between 0.5 s and 0.5 s + loop length, so any decoder start delay only shifts the
loop window inside music that is continuous anyway, and the seam stays clean.
usage: python3 export_game.py <out_dir>   (prints the loop lengths for src/02_audio.js)
"""
import os
import subprocess
import sys
import wave

import numpy as np

SLUGS = {"johnston": "johnston_biolab", "cypress": "cypress_landing", "otztal": "otztal", "qingyuan": "qingyuan",
         "cape": "cape_canaveral", "moon": "moon_biodome", "chornobyl": "chornobyl", "pripyat": "pripyat",
         "blue_mountains": "blue_mountains", "malheur": "malheur", "battle_wild": "battle_wild",
         "battle_trainer": "battle_trainer", "battle_gym": "battle_gym", "battle_final": "battle_final"}
PAD = 0.5
out_dir = sys.argv[1]
os.makedirs(out_dir, exist_ok=True)
lens = {}
for gid, slug in SLUGS.items():
    w = wave.open(f"/tmp/mr/{slug}_loop.wav")
    sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
    assert sw == 2 and ch == 2, (slug, sw, ch)
    x = np.frombuffer(w.readframes(n), dtype="<i2").reshape(-1, 2)
    p = int(PAD * sr)
    padded = np.concatenate([x[-p:], x, x[:p]])
    tmp = f"/tmp/mr/{gid}_padded.wav"
    with wave.open(tmp, "wb") as o:
        o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes(padded.astype("<i2").tobytes())
    out = os.path.join(out_dir, f"{gid}.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "128k",
                    "-map_metadata", "-1", out], check=True)
    lens[gid] = n / sr
    print(f"{gid:15s} loop {n / sr:9.4f} s  file {os.path.getsize(out) / 1e6:5.2f} MB")
print("LOOPS = {" + ", ".join(f"{k}: {v:.4f}" for k, v in lens.items()) + "}")
