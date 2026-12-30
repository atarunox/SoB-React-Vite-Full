# Shadows of Brimstone — Hero Tracker App

## Fortress playtest follow-up after faf3325

Codex covers the shared campaign picker, repeat encounter plans, combat reports, wound controls and recovery. Please flag overlapping work here. The Fortress regression in tests/fortressBattle.mjs runs from the two-client campaign walkthrough. It uses an Assassin and a controlled Acidic Tentacles fixture with extra Health and Initiative for testing.

## Campaign follow-up after 3e17649

Codex owns campaign backups, slot management, phone trial checks, deck and hand sync, expansion filters and lazy imports. Please keep scans in separate data files and flag overlap before editing shared deck consumers.

## Campaign slots after 36c5936

Codex owns the campaign switcher, scoped storage imports, Firestore paths and rules, theme artwork, MissionCard sorting and campaign walkthrough. Please keep card data work separate and flag overlap.

## Usability pass after 576cf46

Codex is editing HeroScreen, navigation.css, BattleBoard, DMTurnTracker, EnemyAbilities, shared sync indicators and walkthroughs. Please flag overlap before editing these. Encounter content and rules remain separate. No release merge.

## Explore sections after 2fb6179

Codex is handling AdventureJourney, DMTab, HeroScreen navigation and Explore walkthroughs on ui/redesign. Please flag overlaps before editing. No release merge.

## Drawing with unclaimed loot after b4de16d

Codex is handling AdventureJourney, DMTab's Map drawer, TileMap, AdventureTrackView and map walkthroughs. Please flag overlaps before editing those files. Keep printed content separate and release unchanged.

## DM movement and combat after fa16657

Codex is covering TileMap, TileBoard, boardPieces, positions, BattleBoard, EnemyStrike and the split-figure multiplayer walkthrough. Please flag any overlap before editing those files. Keep printed content on Claude's separate branch and leave release unchanged.

## Overland integration after 16b3cc9

Codex merged the Overland branch and guarded Mine entry, stale day changes and Darkness strikes. Coordinate on AdventureContext, DMAdventureTracker, DMHexcrawlPanel, overland.js and the sync walkthrough before editing. The shared day is separate from the device-local Darkness pursuit tracker.

## Two-phone playtest after 1ddb05e

Codex merged more-missions and adjusted ModeCard toggle state and the Under Siege reroll target in holdBack.js, with a regression in moreMissions.test.mjs. Coordinate before editing these files or the playtest launcher and checklist. Keep release separate until Bryan approves.

## Coordination after 200b999

Codex is working on Town purchases and stock, trade and Undo, Gear writes, the inventory transaction in PosseContext and its tests. Shared files include TownTab/index.jsx, TownTypeGoods, TownTypePanel, TownStayManager, AdventureContext, GearTab and DMTradePanel. Please flag overlapping edits. Claude can continue independent printed data audits.

## Coordination after 0fafd04

Codex is covering AdventureContext track adjustments, DMAdventureTracker, TileMap movement, positions.js, CardActions, useBattlefield transactions and PosseContext deletion safeguards with regression tests. Please flag overlaps before editing those files. Independent printed content and audits can stay on Claude's branch.

## Coordination after 6561c0f

Codex owns the concurrent dashboard counters, IncomingHits, BattleBoard Undo, TileMap Voices, shared Darkness rolls in AdventureContext, AdventureTrackView and DMAdventureTracker, and associated walkthroughs for this pass. Please keep printed data work separate and flag any shared edits before merging.

## Coordination for the post-f2207c2 playtest fixes

Codex is handling Mission payouts, StatsTab history, CreateHero IDs, shared map writes, Depth Track setup, sync and recovery, manual dice and enemy spell state. Please coordinate before changing those components, their contexts or browser walkthroughs. Claude can continue independent printed content and data audits on a separate branch. The release branch stays unchanged.

## Project Overview

React + Vite app for tracking Heroes, Town Visits, and game state for the *Shadows of Brimstone* board game by Flying Frog Productions. Firebase for cloud persistence, localStorage as fallback. Tailwind CSS v4 for styling. Mobile-first target audience.

**Tech stack:** React 18, Vite 8, Tailwind CSS 4.1, Firebase (Firestore), framer-motion, react-router-dom v6.

> **Maintenance note (Dec 2026):** A dead-code pass removed ~199 files that were unreachable from `src/main.jsx` (divergent duplicate charts, three unwired depthEvents trees, the legacy `TownScreen`/`GenericShop`/`panels`/`Shops` path, old Firebase handlers, and unused hooks/rules/utils/components/data). The production bundle was unchanged by this. Mine map tiles were also converted from ~420 KB PNGs to ~50 KB JPGs and their broken `mine/` paths fixed, dropping `public/assets` from ~13 MB to ~3 MB. Sections below may still reference a few removed files — treat the current tree as source of truth.

---

## Critical Codebase Conventions

### Canonical Hero Fields

`sanitizeHero.js` is the single source of truth. Every hero object passes through it on load/save. Fields not in the canonical schema are silently ignored or overwritten.

**Resource pools (read/write these):**
| Field | Meaning | Default |
|---|---|---|
| `currentHealth` | Current HP | 10 |
| `maxHealth` | Max HP | 10 |
| `currentSanity` | Current Sanity | 10 |
| `maxSanity` | Max Sanity | 10 |
| `currentCorruption` | Corruption Points accumulated | 0 |
| `maxCorruption` | Corruption Resistance threshold | 5 |
| `currentGrit` | Current Grit tokens | 0 |
| `Grit` | Max Grit cap | 2 |
| `gold` | Currency | 0 |
| `xp` | Experience points | 0 |

**Core stats (inside `hero.stats`):**
| Stat | Type | Default |
|---|---|---|
| `Strength` | Dice pool | 2 |
| `Agility` | Dice pool | 2 |
| `Cunning` | Dice pool | 2 |
| `Spirit` | Dice pool | 2 |
| `Lore` | Dice pool | 2 |
| `Luck` | Dice pool | 2 |
| `Initiative` | Numeric | 4 |
| `Combat` | Dice pool (attack dice) | 1 |
| `Move` | Numeric | 0 |

**Threshold stats (inside `hero.stats`, "X+" format, lower is better):**
| Stat | Default |
|---|---|
| `Melee To-Hit` | 4+ |
| `Ranged To-Hit` | 4+ |
| `Defense` | 4+ |
| `Willpower` | 5+ |
| `Armor` | — |
| `Spirit Armor` | — |

**Conditions:** `injuries[]`, `madness[]`, `mutations[]` (top-level arrays of objects).

**Gear:** `hero.gear` is a slot-keyed object with 13 standard slots: `Main Hand`, `Off Hand`, `Head`, `Torso`, `Coat`, `Gloves`, `Hands`, `Pants`, `Feet`, `Shoulders`, `Face`, `Extra 1`, `Extra 2`.

### CRITICAL: Field Name Bugs to Avoid

The sanitizer (line 172) mirrors `corruption: currentCorruption` as a **read-only alias**. This means:
- Writing to `corruption` is **silently dropped** on next sanitize pass
- Writing to `corruptionHits` does **nothing** (not a real field)
- Writing to `wounds` does **nothing** (not a real field)
- Writing to `health` is **silently dropped** (overwritten by `currentHealth`)

**Always write to the canonical field:**
```js
// CORRECT — corruption
ctx.updateHero(id, h => ({
  ...h,
  currentCorruption: (h.currentCorruption ?? 0) + amount,
}));

// CORRECT — damage (reduce health)
ctx.updateHero(id, h => ({
  ...h,
  currentHealth: Math.max(0, (h.currentHealth ?? h.maxHealth ?? 10) - wounds),
}));

// CORRECT — healing
ctx.updateHero(id, h => ({
  ...h,
  currentHealth: Math.min(h.maxHealth ?? 10, (h.currentHealth ?? 0) + healAmount),
}));

// WRONG — silently dropped
ctx.updateHero(id, h => ({ ...h, corruption: X }));   // ← dropped
ctx.updateHero(id, h => ({ ...h, wounds: X }));        // ← dropped  
ctx.updateHero(id, h => ({ ...h, health: X }));        // ← dropped
ctx.updateHero(id, h => ({ ...h, corruptionHits: X }));// ← dropped
```

### Willpower Save Pattern for Corruption Hits

Reference implementation: `miningOperationHandler.js:215-228`.

Every source of Corruption Hits **must** allow Willpower saves unless the card text explicitly says "ignoring Willpower":

```js
const h = (ctx.getHeroById ?? ctx.getHero)?.(id) ?? null;
const wpStr = String(h?.willpower ?? h?.stats?.Willpower ?? '5+');
const wpTarget = Number(String(wpStr).match(/\d+/)?.[0]) || 5;
const saveRolls = await ctx.roll?.(hitCount, 6,
  `Willpower ${wpTarget}+ saves vs ${hitCount} Corruption Hits`) || [];
const arr = Array.isArray(saveRolls) ? saveRolls : [saveRolls];
const blocks = arr.filter(n => n >= wpTarget).length;
const unblocked = Math.max(0, hitCount - blocks);
if (unblocked > 0) {
  ctx.updateHero?.(id, hh => ({
    ...hh,
    currentCorruption: (hh.currentCorruption ?? 0) + unblocked,
  }));
}
```

### Stat Calculation Pipeline

`calculateStats.js` merges: base stats → gear mods → skill mods → condition mods.
- Threshold stats (Defense, Willpower, etc.) are improved by **subtracting** the delta (e.g., Defense 4+ with +1 → 3+).
- `conditionRules.js` aggregates non-numeric rules: `forbidSlots`, `noCrit`, `dsAllergy`, `gritCap`, `noGuns`, etc.

---

## Verified Shadows of Brimstone Rules Reference

*Sources: City of the Ancients Rulebook, Swamps of Death Rulebook, Official FAQ (Nov 2019), Esoteric Order of Gamers rules summary v1.2, Shadows of Brimstone Wiki, Brimstone Mission Generator Reference.*

### Combat

**Attack rolls:**
- Roll dice equal to **Combat** stat (or weapon dice). Each die hitting the weapon's **To Hit** target (Melee or Ranged) scores a Hit.
- **Critical Hit:** Natural 6 on an attack die **ignores Defense** — no Defense save allowed.

**Defense (HP path):**
1. Roll 1 Defense die per incoming Hit. Success (meeting Defense target) blocks the entire Hit.
2. Each unblocked Hit deals the weapon's Damage in Wounds.
3. If hero has Armor, roll 1 Armor die per Wound. Success ignores that Wound.

**Willpower (Sanity path):**
1. Roll 1 Willpower die per Horror Hit. Success blocks 1 Hit.
2. Each unblocked Hit deals Sanity damage.
3. If hero has Spirit Armor, roll per Sanity Wound to ignore.

**"Ignoring Defense"** = no Defense save at all; Hits go straight to Damage.
**"Ignoring Willpower"** = no Willpower save; Hits go straight to Sanity damage.
These are **separate flags** — one does not imply the other.

### Corruption

**Corruption Hit vs Corruption Point — CRITICAL DISTINCTION:**
- A **Corruption Hit** is an incoming event → Hero rolls **Willpower save** (1 die per Hit).
- Failed saves become **Corruption Points** added to the tracker.
- Some effects explicitly "ignore Willpower" — only then are points applied directly.

**Overflow → Mutation:**
- When Corruption Points **reach Max Corruption** (default 5), discard all points to 0 and roll on the **Mutation Chart**. Mutation is permanent.

**Dark Stone end-of-adventure roll (two-stage):**
1. For each Dark Stone carried, roll D6. On **1-3**, take a Corruption Hit.
2. Willpower save as normal against each Hit.
3. **No Grit rerolls** on the D6 roll itself. Grit **can** be used on the Willpower save.

### Grit

- **Start of each Mission:** 1 Grit (regardless of max).
- **Max Grit:** Printed per Hero class (often 2-3). Increased by level-ups/items.
- **Usage:** Spend 1 Grit to **reroll any number of failed dice** from a single roll. Cannot reroll the same die twice.
- **Restriction:** Grit **cannot** reroll anything rolled **on a chart** (Injury, Madness, Mutation, Town Event, Exploration, Travel, Trap charts). It CAN reroll attack/defense/save dice even if prompted by a chart result.
- **Recovery:** Skip exploration action (heal D6 or recover 1 Grit), level up (+1), specific abilities/events.

### Health, Sanity, and KO

- **Knocked Out (KO'd):** Health or Sanity reaches 0 during a Fight.
- **End of Fight recovery:** Roll on **Injury Chart** (if HP hit 0) or **Madness Chart** (if Sanity hit 0), then heal **2D6** (split between Wounds and Sanity as desired).
- **Killed / Permanent Madness:** Specific chart results that remove the Hero permanently.
- **Heavy Wounds:** Injury chart results that are cumulative and permanent until cured.

### Town Visits

**Structure:**
- Each Day, each Hero visits **1 Town Location**.
- On visit: roll event (typically D12 for location event chart, entries 1-12).
- Then resolve services (purchases, healing, gambling, etc.).

**Town Event Track (Darkness in Town):**
- Day Marker starts at 1. End of each Day: roll D6. If roll ≤ Day Marker, a Town Event triggers (reset marker to 1). Otherwise advance marker +1.
- Longer stays → events become near-certain → pressure to leave.

**Ending Town Stay:**
- Voluntary (declare at start of new Day) or forced by Town Event.
- Resolve upkeep, then pick next Mission.

**Core Frontier Town locations:** Doc's Office, Saloon, General Store, Sheriff's Office, Frontier Outpost, Gambling Hall, Blacksmith, Indian Trading Post, Street Market, Mutant Quarter, Smuggler's Den, Church (expansion), plus others per expansion.

### XP and Advancement

- **Level thresholds:** 500, 1000, 2000, 3000, 4500, 6000, 8000 XP (Levels 2-8).
- **On level up:** Remove all Wound/Sanity counters, regain 1 Grit, roll **2D6** on the class chart and gain that result. A result can't be gained twice, so roll again. Results 2-12 are dice results, **not levels**.
- **Basic Skills** (Agility, Cunning, Spirit, Strength, Lore, Luck) max out at **6**. A permanent gain past 6 goes to another Skill the player picks (`src/utils/skillCap.js`).
- **New Heroes** get their class starting gear, changed by the class card, plus 1 Personal Item (Drifter 2). Some classes use their own deck (`src/data/items/personalDecks.js`).
- **Skill Trees:** Four upgrade paths per class; each node requires prior nodes.

### Dark Stone

- Carried Dark Stone = risk (end-of-adventure corruption roll).
- Dark Stone weapons grant bonus attack dice but increase corruption exposure.
- Items with `darkStone: true` flag count for end-of-adventure rolls.

### Mutations, Injuries, Madness

- **Mutation Chart:** D66 (36 entries). Permanent stat/rule changes. Some forbid gear slots, change hands available, grant/remove abilities.
- **Injury Chart:** D66 (36 entries). Heavy Wounds, stat losses, equipment restrictions. Cumulative.
- **Madness Chart:** D66 (36 entries). Behavioral rules, stat changes.
- All three are career-permanent unless specifically cured.

---

## File Structure Map

### Core Architecture
```
src/
├── utils/
│   ├── sanitizeHero.js          — Canonical hero schema (SOURCE OF TRUTH)
│   ├── calculateStats.js        — Stat pipeline: base + gear + skills + conditions
│   ├── conditionRules.js        — Non-numeric rule aggregation (forbidSlots, noCrit, etc.)
│   ├── combatResolution.js      — Defense/Armor + Willpower/SpiritArmor resolution
│   ├── diceHelpers.js           — d6, d3, 2d6, Peril die
│   ├── townState.js             — Town visit state (localStorage)
│   └── locationHandlers/        — handler files (see below)
├── data/
│   ├── items/gearCards.js       — 100+ gear items with slots/effects/mods
│   ├── items/mineArtifacts.js   — Mine artifact loot table
│   ├── items/otherWorldArtifacts.js — OtherWorld artifact loot
│   ├── heroClassCards.js        — Hero class definitions
│   ├── getLevelingChart.js      — Per-class level-up charts
│   ├── levelingCharts/          — Detailed per-class progression
│   ├── enemyCards/              — Enemy stat blocks per world
│   └── charts/                  — Mutation/Injury/Madness D66 tables
├── components/
│   ├── StatsTab.jsx             — Hero stats display + gear mod aggregation
│   ├── GearTab.jsx              — Slot-based equipment management
│   ├── ConditionsTab.jsx        — Injuries/Madness/Mutations viewer
│   ├── MiscTab.jsx              — XP, Gold, Skills, Level tracking
│   ├── PosseTab.jsx             — Multi-hero posse management
│   ├── TownTab/                 — Town UI components (current town system)
│   └── DM/                      — DM tools (enemy panels, charts, loot)
│       ├── DMChartPanel.jsx     — Injury/Madness/Mutation resolver (D66 auto-roll, "hear 2 choose 1", mutation resets corruption)
│       ├── DMUpkeepPanel.jsx    — Dark Stone end-of-adventure roll, post-KO 2D6 heal, start-of-mission Grit
│       ├── DMAdventureTracker.jsx — Depth Track + Hold Back the Darkness + GD/BS spaces
│       └── DMCardLibrary.jsx     — browse all documented cards (built-in decks + scanned), by type, with delete
├── context/
│   ├── HeroContext.jsx          — Hero state + Firebase sync
│   └── PosseContext.jsx         — Multi-hero collection management
└── firebase/
    └── firebaseConfig.js        — Firebase init with local-only fallback
```

### Location Handlers
Each file exports an async handler that receives a context object (`ctx`) with `updateHero`, `roll`, `promptChoice`, `doSkillCheck`, `toast`, `showResult`, etc.

```
locationHandlers/
├── blacksmithHandler.js
├── campSiteHandler.js
├── churchHandler.js
├── docsOfficeHandler.js + docsOfficeServices.js
├── frontierOutpostHandler.js + bank/bounties/training services
├── gamblingHallHandler.js + gamblingHallServices.js
├── generalStoreHandler.js
├── indianTradingPostHandler.js + services
├── locationEventHandler.js      — Unified event dispatcher
├── mutantQuarterHandler.js + services
├── saloonHandler.js + saloonServices.js
├── sheriffsOfficeHandler.js + services
├── smugglersDenHandler.js + smugglersDenServices.js
├── streetMarketHandler.js + services + backAlleyServices
└── campSiteHandler.js
```

---

## Map Tile positions

`src/utils/positions.js` knows which Map Tile each Hero, Enemy and the Lantern is on. `components/DM/TileMap.jsx` is the screen (Explore, Battle, and the player's Play page).
- Each place is its own top-level field on the shared Adventure (`at:<heroId>`, `at:<groupId>`, `at:<groupId>:<figure>`), so two phones do not undo each other. Tiles joined to tile N are in `link:<N>`. Nothing saved means the newest tile.
- A figure on an edge is on two joined tiles and counts as being on both.
- `src/utils/tileLayout.js` fits the tiles together (`fit:<N>` on the Adventure) and `TileBoard.jsx` draws them. The cut-out pieces and their doorways are in `src/data/maps/tilePieces.js`, read from the printed Map cards of all seven worlds (`utils/tileCards.js` finds the right one, `interior` marks the Interior symbol). `tileMarks` lists the encounters on a tile; players only see those in play.
- `fit:<N>` also holds which doorway a tile is turned to (`door`) and its closed doorways (`shut`), and its Scavenged markers (`scav`, limit by party size or encounter from `scavenged()` in `tileCards.js`; add new "may be Scavenged N times" encounters to `SCAVENGE_TIMES`). The Map tab's own draws keep the same fields on that phone only, through the `track` prop of `TileMap`.
- An advanced encounter can be played from its star on the map, also on an earlier tile: `mission.pending` then has `tile` and `fromMap`, and `AdventureJourney` (with `onlyCard` on the Map tab) resolves it there.
- Dead ends (Vampire Nest, Altar of the Beast) bring a Cross Passage when no other Door is open: `needsPassage` and `passageBefore` in `tileLayout.js`. The moved tile gets `passage: true`.
- Positions stop at the tile. Spaces are not tracked, so Fear and other "adjacent" rules still ask the DM (`horrorReach` returns 'ask').

## Mobile / UI Conventions

- **Tailwind CSS v4** with `sm:`, `md:`, `lg:` breakpoints. Default is mobile-first.
- **Tap targets:** Minimum 44×44px on interactive elements (buttons, links, toggles).
- **Modals/drawers:** Must respect viewport height; use `max-h-[80vh] overflow-y-auto`.
- **Text:** Use `break-words` or `overflow-wrap: anywhere` for long effect descriptions.
- **Grids:** Use `grid-cols-1 sm:grid-cols-2 md:grid-cols-3` pattern for responsive layouts.
- **Font sizes:** Minimum `text-sm` (14px) for readability on mobile.

---

## Known Issues / Audit Findings

### Critical (data not persisting) — RESOLVED (Dec 2026)
The silent-drop bugs previously listed here are no longer present:
- `heroAccess.js` and `promptApi.js` were dead code and were removed in the Dec 2026 cleanup.
- The live town handlers now write canonical fields: `saloonHandler.js`, `streetMarketHandler.js`, and `gamblingHallServices.js` write `currentHealth`; `docsOfficeServices.js` uses `currentCorruption` as its primary field.

The **field-name rules above still apply** to all new code — always write `currentHealth` / `currentCorruption`, never `wounds` / `health` / `corruption` / `corruptionHits`.

### Missing Willpower Saves
Any Corruption Hit source must allow Willpower saves unless card text explicitly says "ignoring Willpower". Check all `currentCorruption +=` writes to confirm saves are present.

### Not Yet Implemented
- Depth Events (per-depth event deck + draw). NOTE: the Depth Track, Hold Back the Darkness roll, Darkness/Growing Dread card decks (`DMAdventureTracker`, `DMDarknessDrawer`, `DMGrowingDreadDrawer`), and Encounter drawers (`DMEncounterDrawer`) ARE implemented — only the per-depth event cards/draw are missing (`DMScanCards` has a "Depth Event" scan category but no deck consumes it)
- Enemy attack engine (only hero defense is modeled)
- Critical hit handling in combat (nat 6 → ignore Defense)
- Grit reroll restrictions (no rerolls on charts)
- Bleeding/Fear/Madness auto-application post-combat
- Grit spend during combat
- Dark Stone allergy auto-damage (`dsAllergy` flag aggregated but not enforced)
- `gritCap` enforcement from conditions
- `forbidSlots` enforcement in all gear equip paths
- Wanted/Outlaw status tracking on hero
- OtherWorld-specific mutation tables

### Enemy Mechanic Support Reference

When adding new enemy cards, cross-reference abilities against this table.

**Combat resolver handles** (`combatResolution.js`):
- Endurance (X) — max wounds per hit cap, parsed from ability text
- Tough — immune to Critical Hits, parsed from ability text
- Cover X+ — additional save per hit, parsed from ability text
- Enemy Armor X+ — parsed from ability text

**Hero markers implemented** (`statusMarkers.js`):
| Marker key | Matches enemy ability text |
|---|---|
| `bleeding` | "Bleeding marker" |
| `poison` | "Poison marker" |
| `fire` | "Burning marker" (naming mismatch — enemies say "Burning", system uses "fire") |
| `web` | "Webbed marker" |
| `snare` | "Snare marker" |
| `noise` | "Noise marker" |

**Markers NOT in system:**
- Void Venom — used by all Spider variants (stat penalty/damage over time)

**Enemy mechanics NOT implemented:**
- Regeneration (X) — heals X wounds at turn start (Hell Vermin, Undead Gunslinger, Harbinger, Corpse Pile)
- Spawning — add new enemies mid-fight (Egg Sacks spawn Void Spiders, Corpse Pile spawns Hungry Dead)
- Fear/Terror/Unspeakable Terror — automatic Horror Hits at activation start (most enemies)
- D8 dice for To Hit — Magma Giant uses D8 instead of D6 (Massive Fists ability)
- Lava Spaces — terrain markers that heal Lava Men and damage Heroes
- Shootout mechanics — Undead Gunslinger/Outlaws special ranged resolution
- Formation — Lost Army defensive stance (Armor bonus, retreat resistance)
- Enemy special card decks — Serpent Magik, Shaman Juju Trinkets, Deadman's Shot, Cannon reference cards

**Enemy data schema** (`enemyUtils.js:normalizeEnemyData`):
Three schemas exist; the normalizer handles all three:
1. **Old** (mineEnemies): flat `health`, `defense`, `melee: { toHit, damage }`, `eliteChart`
2. **Western** (westernEnemies, scannedEnemies): `stats: { normal, brutal }`, `toHit: { melee, ranged }`, `eliteAbilities`
3. **Scanner internal** (DMScanCards pending queue): flat `normalCombat`, `brutalCombat`, etc. — converted to western format by `formatEnemyForExport`
