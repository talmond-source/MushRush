# MushRush soundtrack

Original music composed in code (numpy and scipy synthesis, no samples, no AI audio). One looping theme per area and one per battle type.

| File | Plays in | Composer script |
|---|---|---|
| johnston.mp3 | Johnston, the BioLab, Memorial Park, Hemlock Hollow; also the title screen | src/johnston_biolab.py |
| cypress.mp3 | Cypress Landing, Boardwalk Trail, the warehouse | src/cypress_landing.py |
| otztal.mp3 | Ötztal Village, Alpine Pass, the ice tunnels and temple | src/otztal.py |
| qingyuan.mp3 | Qingyuan, Tea Terraces, the Mycelium Cellars | src/qingyuan.py |
| cape.mp3 | Cape Canaveral and the Old Mission Wing | src/cape_canaveral.py |
| moon.mp3 | the Lunar Biodome | src/moon_biodome.py |
| chornobyl.mp3 / pripyat.mp3 | Chornobyl / Pripyat | src/chornobyl.py [chornobyl or pripyat] |
| blue_mountains.mp3 / malheur.mp3 | Blue Mountains / Malheur Forest and the fire lookout | src/blue_mountains.py [blue_mountains or malheur] |
| boston.mp3 | Boston (a dramatic champion-battle style: solo piano runs, then strings, brass and drums) | src/boston.py |
| victory.mp3 | after a won battle: a fanfare that plays once, then a gentle loop on the Johnston tune | src/victory.py |
| battle_wild, battle_trainer, battle_gym, battle_final | wild battles, trainers, leaders (and rematches), the final double battle | src/battles.py [wild, trainer, gym or final] |

Which theme a map uses is `MR.Audio.areaOf` in `src/02_audio.js`. Short sound effects are still the chiptune ones.

## Remaking a track
```
pip install numpy scipy              # ffmpeg and Pillow are also needed
cd /tmp && python3 <repo>/music/src/battles.py gym          # writes /tmp/mr/battle_gym_loop.wav and a preview mp4
python3 <repo>/music/src/export_game.py <repo>/music        # rebuilds every game file from /tmp/mr/*_loop.wav
```
`export_game.py` needs every loop rendered first, and prints the loop lengths. If a loop length changes, update `LOOPS` in `src/02_audio.js` (sample counts at 44.1 kHz; [loop, intro] for a track with a fanfare).

Each mp3 is [last 0.5 s of the loop] + loop + [first 0.5 s], and the game loops between 0.5 s and 0.5 s + the loop length. That keeps the loop seamless on every browser, even ones that add a short delay when decoding mp3.
