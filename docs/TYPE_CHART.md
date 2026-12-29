# MushRush type chart: fungal ecology types

14 types, defined in `src/10_data_types.js` (`MR.TYPES`, `MR.CHART`). Edit the chart there and keep this file in step.
Super effective = 2×, not very effective = ½×, no effect = 0×. Same-type attack bonus (STAB) is 1.5×.

| Type | What it is | Example species |
|---|---|---|
| Rot | Wood-decay fungi | Chicken of the Woods, Oyster, Lion's Mane |
| Soil | Leaf-litter and soil decomposers | Shaggy Mane, Yellow Morel |
| Root | Mycorrhizal partners of trees | King Bolete, Black Trumpet, Indigo Milk Cap |
| Parasite | Feed on living hosts | Honey Mushroom, Lobster Mushroom, Caterpillarclub |
| Toxin | Chemically defended, poisonous | Fly Agaric, Destroying Angel, The Sickener |
| Glow | Bioluminescent | Jack-o'-Lantern, Bitter Oyster |
| Spore | Puffballs and earthstars | Giant Puffball, Earthstar |
| Jelly | Gelatinous jelly fungi | Witch's Butter |
| Slime | Slime molds (not fungi!) | Dog Vomit Slime Mold |
| Lichen | Fungus + algae partnership | British Soldiers |
| Stink | Stinkhorns (insect-dispersed) | Ravenel's Stinkhorn |
| Shelf | Woody brackets and conks | Turkey Tail, Hemlock Reishi, Tinder Conk |
| Ember | Fire-linked fungi (tinder, fire-loving) | Tinder Conk |
| Mold | Molds and yeasts: microscopic fungi that spoil, ferment and infect | Radiotroph, Blue-Green Mold, Black Mold, Citric Mold, Brewer's Yeast |

## Super effective (2×), with the real biology behind each one

| Attacker → Defender | Why |
|---|---|
| Root → Rot | Healthy mycorrhizal trees resist decay fungi. |
| Root → Soil | The Gadgil effect: mycorrhizal fungi grab nitrogen first and slow down litter decomposers. |
| Rot → Parasite | Decay fungi out-compete parasites for wood once the host tree dies. |
| Rot → Lichen | Decay crumbles the dead wood lichens grow on. |
| Parasite → Root | Hypomyces (lobster mushroom) infects Russula and Lactarius; Armillaria kills the trees mycorrhizae depend on. |
| Parasite → Stink | Insect-killing fungi like Cordyceps take out the flies stinkhorns rely on. |
| Soil → Spore | Leaf litter buries spores before they can spread. |
| Soil → Toxin | Soil microbes break down fungal toxins. |
| Soil → Ember | Burying a fire smothers it. |
| Toxin → Lichen | Lichens are classic pollution indicators: they die in dirty air. |
| Toxin → Slime | Chemical defenses stop grazers like slime molds. |
| Glow → Stink | Night-glowing fungi compete with stinkhorns for insect spore-carriers. |
| Spore → Glow | A dense spore cloud blocks out the light. |
| Jelly → Rot | Witch's butter is a parasite of wood-rotting crust fungi. |
| Jelly → Ember | Water-logged jelly smothers sparks. |
| Slime → Spore | Many slime molds engulf fungal spores. |
| Slime → Soil | Slime molds feed on the bacteria in leaf litter. |
| Lichen → Shelf | Lichen acids slowly etch hard surfaces (they even weather rock). |
| Lichen → Glow | (Gameplay pick; needs a better reason. Change it if you have one.) |
| Stink → Glow | Day-flying flies drawn to stink skip the glowing lure. |
| Shelf → Jelly | A woody bracket outlasts a short-lived jelly fungus. |
| Shelf → Spore | Perennial conks release spores for years; puffballs only once. |
| Ember → Soil | Fire burns away the litter layer. |
| Ember → Lichen | Fire kills slow-growing lichens that take decades to recover. |
| Ember → Shelf | Dry woody conks burn; tinder conks were literally used to carry fire. |
| Ember → Mold | Heat sterilizes: cooking, canning and pasteurizing all kill mold. |
| Lichen → Mold | Lichen acids such as usnic acid stop other fungi from growing. |
| Mold → Jelly | Molds spoil soft, wet things, and a jelly fungus is soft and wet. |
| Mold → Slime | Molds overgrow soft, wet slime mold plasmodia, and some molds feed on them. |

**Resistances added with Mold:** Shelf resists Mold (½×), because hard, dry woody conks give mold little to grow on. Mold resists its own type (½×).

**Immunity:** Parasite → Slime is 0×. Slime molds aren't fungi, so fungal parasites can't infect them.

**Starter triangle:** King Bolete (Root) beats Chicken of the Woods (Rot), which beats Honey Mushroom (Parasite), which beats King Bolete.

## Status conditions
PSN poisoned (1/8 HP per turn) · badly poisoned (grows each turn) · PAR paralyzed (½ speed, 25% can't move) · SLP asleep (1–3 turns) · DRY dried out (½ physical attack, 1/16 HP per turn; the burn equivalent) · FRZ frozen (reserved for later).
Toxin types can't be poisoned; Ember types can't dry out; Jelly types can't dry out in rain.

## Weather
Rain (Jelly/Slime ×1.5, Spore ×1.2, Ember ×½; Raindrop Puff doubles; Rehydrate heals more) · Dry spell (Ember ×1.5, Lichen ×1.2, Jelly/Slime ×½) · Frost (1/16 HP per turn to everything except Lichen, Shelf and Jelly).
