# Enemy abilities that still need structured data

Checked 24 December 2026 against all 181 enemies in `ENEMY_CARDS`, both sides, at 4 Heroes.
Abilities are free text. Combat code reads them with regular expressions, so an odd
wording is either missed or misread. No enemy data was changed for this audit.

## Misread today (wrong results, fix first)

| Problem | Enemies | Where |
|---|---|---|
| Armor is only in the ability text, so it is never pre-filled | Conquistadors, Feljeagór Deathbringers, Feljeagór Slayers, Feral Vampires, Frost Giant, Samurai War Party, Scafford Highwaymen, Shikarri Nomad Crusaders, Frozen Sentinels, Targa Constructs, Centurions, Temple Guard, Dark Stone Construct, Magma Golem, Security Automatons, Scavenger Raiders, Junk Golems, Avalanche Golem, Fallen Samurai, Crab Spiders | `stats.armor` |
| Critical Hits only reduce Defense to 2 or 3. The app ignores Defense completely | Undead Outlaws, Lost Marshals, Sand Crabs, Slashers, Swamp Slashers, Targa Pylons, Guardian, Archive Guardian, Targa Librarian, Wasteland Terralisk, The Devil of Black Rock | `equippedAttack`, `resolveHeroAttack` |
| Immune to Critical Hits, but the text never says "Tough" | Ghost Warriors, Harvester Drill Team, Frozen Sentinels, Mire Stalkers, Dark Stone Construct, Magma Golem, Security Automatons, Acidic Amoebas, Avalanche Golem | `isTough` |
| Treated as Tough because the ability name contains the word | Mutant Brute ("Tough Hide"), Hell Cannon ("Tough Crew", not when the attacker is adjacent) | `isTough` |
| Cover that only applies sometimes is always applied | Frontier Bandits (next to a wall), Coffin Breakers (one result on the Unearthed chart) | `getCover` |
| Regeneration is not a plain number at the start of the line | Dark Stone Hydra (D6), Gastric Horror (D3), Cave Trolls (D3), Dire Werewolf (silver ignores it), Lumia Vampires | `regeneration` |
| Two Fear effects, only the first is read | Undead Outlaws, Bog Zombies | `parseFearFromGroup` |

## Not automated yet

Counts are a text search, so treat them as a guide.

| Mechanic | Enemies | Examples |
|---|---|---|
| Extra effect on To Hit rolls of 5, 6 or 7+ | about 64 | Tentacles, Stranglers, Magma Giant |
| Ignores Defense or Armor | about 56, some only in part | VenomStrike Ballista, Hell Cannon, Trolls |
| Adds a marker to the Hero on a Hit or Wound | about 25 | Void Spiders (Void Venom), Lava Men (Burning), Sting attacks |
| Something happens when it dies | 8 | Dark Stone Hydra, Lumia Vampires, Bog Zombies |
| Adds more enemies mid-fight | 6 | Egg Sacks, Corpse Pile, Harbinger, Occultist |
| Uses the D8 To Hit | 6 | Lost Marshals, Scafford Highwaymen, Magma Giant, Croxin Beast |
| Bonus to other enemies nearby | 6 | Colonel Scafford, Captain Burns, Nerve Clusters |
| Value depends on Heroes, Noise or Corruption | 4 | Pa Scafford, Gastric Horror, Trench Spiders |
| Behavior chart or several Activations per turn | 3 | Coffin Breakers, The Devil of Black Rock, Void Hounds |

"Burning" on the cards is the app's `fire` marker. The app has no Void Venom or Stunned marker.

## Suggested shape

Add a `mechanics` object beside `abilities`. Keep the printed text for players, and let
combat read `mechanics` first, then fall back to the text.

```js
mechanics: {
  armor: 5,                              // 5+
  critDefense: 2,                        // Critical Hits reduce Defense to this
  critImmune: true,                      // or 'ranged', or 'notAdjacent'
  endurance: 3,
  damageReduction: 1,
  cover: { target: 5, when: 'always' },  // 'always' | 'explosives' | 'ask'
  regeneration: { amount: 'D6', at: 'turnStart' },
  horror: [{ hits: 1, range: 'tile' }, { hits: 2, range: 'adjacent' }],
  attacks: [{ type: 'ranged', die: 8, range: 5, shots: 1, damage: 5, ignores: ['defense'] }],
  onHit: [{ roll: 6, marker: 'fire', count: 1 }],   // no roll = every Hit
  onDeath: 'text',                       // shown to the DM
  spawns: { sheet: 'Void Spiders', count: 'D3', when: 'text' },
}
```
