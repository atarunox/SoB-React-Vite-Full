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

## Connected (branch claude/enemy-abilities)

`groupMechanics(group)` merges the current sheet with rolled Elites. Elite upgrades such as
"are now Fear (3)" replace the printed level.

| Where | Uses |
|---|---|
| `turnOrder.js`, `DMTurnTracker.jsx` | `activationHorror(group)`: every Fear and Terror entry, each with its own In range box and Sanity Damage |
| `battle.mjs` `activateEnemies` | `regeneration`: fixed, dice, per Hero, fewer or more by posse size |
| `enemyAttack.js`, `resolveFullEnemyAttack` | `rolls`, `onHit`, `ignores`, resolved for each Hit |
| `IncomingHits.jsx` | `toHitDie` default, dice damage such as 2D6 or Peril, `onDeath` text |
| `EnemyHealth.jsx` | `onDeath` text once a figure is down |
| `reinforcements.js`, `Reinforcements.jsx` | `reinforcements`, asked once when the next round starts |

Known limits:

- All healing happens at the start of the group's Activation, even when the card says end of turn.
- Horror at other times (enemy Activation, start of the Fight) is card text only.
- Healing from damage dealt is a reminder in the attack log. The DM applies it.
- Void Venom, Potent Poison, Stunned and Corroded are counted, but have no effect in the app.

## Stays with the DM

- Behavior charts: Coffin Breakers, Harbinger, Serpent King.
- Several Activations per turn: The Devil of Black Rock.
- Bonuses that grow during the Fight: Fire Giant, Viking Raiding Party, Feljeagór, Order of the Crimson Hand, Oni Ravager.
- Pools of markers: Black Fang Tribe, Colonel Scafford, Pa Scafford.
- Terrain and zones: Lava Men, Acidic Amoebas, Void Spawn, Egg Sacks webbing.
- Elites that change another ability by name, such as "Quake Smash is now triggered on 5 or 6".

The app has no Bitten marker yet.
