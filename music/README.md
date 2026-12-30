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
| egypt.mp3 | Valley of the Kings (1922), the Dry Wadi, the dig house and tombs (oud, ney-style flute, darbuka, desert wind) | src/valley_kings.py |
| alba.mp3 | Alba, the Truffle Woods (mandolin and accordion waltz) | src/alba.py |
| paris.mp3 | Paris and the Old Quarry Tunnels (a cafe musette waltz that turns eerie underground, then climbs back up) | src/paris.py |
| tokyo.mp3 | Tokyo, the Hachijo-jima Glow Forest (koto-style melody, shakuhachi-style flute, soft city beat) | src/tokyo.py |
| transylvania.mp3 | Transylvania, the Carpathian Beech Forest, the castle (harpsichord and cimbalom waltz, choir, organ) | src/transylvania.py |
| battle_gym_egypt, battle_gym_alba, battle_gym_paris, battle_gym_tokyo, battle_gym_transylvania | leaders (and rematches) in each expansion town, each with its town's instruments | src/expansion_battles.py [valley, alba, paris, tokyo or transylvania] |
| battle_wild_exp | wild battles in all five expansion towns (oud, mandolin, koto and cimbalom take turns on the tune) | src/expansion_battles.py wild |

Which theme a map uses is `MR.Audio.areaOf` in `src/02_audio.js`. Short sound effects are still the chiptune ones.

## Remaking a track
```
pip install numpy scipy              # ffmpeg and Pillow are also needed
cd /tmp && python3 <repo>/music/src/battles.py gym          # writes /tmp/mr/battle_gym_loop.wav and a preview mp4
python3 <repo>/music/src/export_game.py <repo>/music        # rebuilds every game file from /tmp/mr/*_loop.wav
python3 <repo>/music/src/export_game.py <repo>/music tokyo  # or only the game ids you name
```
The expansion instruments (oud, mandolin, accordion, harpsichord, cimbalom, electric piano, hand drums, choir, organ) are in `src/synth_ext.py`.
`export_game.py` needs every loop it exports rendered first, and prints the loop lengths. If a loop length changes, update `LOOPS` in `src/02_audio.js` (sample counts at 44.1 kHz; [loop, intro] for a track with a fanfare).

Each mp3 is [last 0.5 s of the loop] + loop + [first 0.5 s], and the game loops between 0.5 s and 0.5 s + the loop length. That keeps the loop seamless on every browser, even ones that add a short delay when decoding mp3.
