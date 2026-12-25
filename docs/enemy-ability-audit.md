# Enemy abilities as data

Checked 24 December 2026 against all 181 enemies in `ENEMY_CARDS`, both sides, plus the
Elite charts on the printed sheets. No enemy card was changed.

## What reads what

- `src/utils/enemyDefense.js`: Armor, Critical Hit rules, Tough, Cover.
- `src/utils/enemyMechanics.js`: healing, automatic Horror Hits, D8 To Hit, To Hit roll
  triggers, effects on a Hit or Wound, deaths, reinforcements. Field list is at the top.

Both read the printed text, so scanned cards and rolled Elite abilities work. A card's own
`mechanics` object wins over the text.

`enemyMechanics` finds, on printed abilities (distinct wordings): 8 healing, 44 Horror,
70 roll triggers, 16 on-hit effects, 16 deaths, 6 reinforcements, 10 D8 lines.

## Still to connect

| Where | Today | Use |
|---|---|---|
| `turnOrder.parseFearFromGroup` | first Fear or Terror only, from the base sheet, not Elites | `horror`, `horrorSanity` |
| `battle.regeneration` | whole numbers only | `regeneration` |
| `resolveFullEnemyAttack` | a few marker wordings | `rolls`, `onHit` |
| Attack form default die | D6 | `toHitDie` |
| When a figure is killed | nothing | show `onDeath` text |
| End of turn | nothing | `reinforcements` |

Pass Elite abilities in with the printed ones: `[...abilities, ...eliteAbilityList]`.
Show the text whenever `alsoRead` is true.

## Stays with the DM

- Behavior charts: Coffin Breakers, Harbinger, Serpent King.
- Several Activations per turn: The Devil of Black Rock.
- Bonuses that grow during the Fight: Fire Giant, Viking Raiding Party, Feljeagór, Order of the Crimson Hand, Oni Ravager.
- Pools of markers: Black Fang Tribe, Colonel Scafford, Pa Scafford.
- Terrain and zones: Lava Men, Acidic Amoebas, Void Spawn, Egg Sacks webbing.
- Elites that change another ability by name, such as "Quake Smash is now triggered on 5 or 6".

The app has no marker for Void Venom, Potent Poison, Corroded, Stunned or Bitten yet.
