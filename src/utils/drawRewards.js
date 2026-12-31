// Drawing Loot, Gear and Artifact cards into the shared Loot Pool.
// `deck` is the card registry (useDeckRegistry): a drawn item leaves its deck.
import { lootDeckFor } from './homeDecks.js';
import { FORTRESS, LIBRARY, NORSE, SPANISH, VALLEY, isHomeWorld, otherWorlds, themeOf } from './themes.js';
import { additionalCards } from './printedDecks.js';

/* =========================================================
   World awareness
========================================================= */
export const normalizeWorldKey = (world) => {
  const w = String(world || "").trim().toLowerCase();
  if (w === "city of the ancients" || w === "the city of the ancients") return "Mines";
  if (w === "mines" || w === "the mines") return "Mines";
  if (w.includes("jargono")) return "Jargono";
  if (w.includes("targa")) return "Targa Plateau";
  if (w.includes("cynder")) return "Cynder";
  if (w.includes("trederra")) return "Trederra";
  if (w.includes("derelict")) return "Derelict Ship";
  if (w.includes("blasted") && w.includes("waste")) return "Blasted Wastes";
  if (w.includes("fortress") || /haunted castle|fire caves|deep forest|island castle|dark swamp/.test(w)) return "Forbidden Fortress";
  if (w.includes("forest of the dead")) return "Forest of the Dead";
  if (w.includes("belly of the beast")) return "Belly of the Beast";
  if (w.includes("canyon")) return "The Canyons";
  if (w.includes("canyons")) return "The Canyons";
  return world;
};
const isMinesWorld = (world) => normalizeWorldKey(world) === "Mines";

const getOWTagForWorld = (world) => {
  const key = normalizeWorldKey(world);
  switch (key) {
    case "Jargono":         return "Jargono";
    case "Targa Plateau":   return "Targa"; // artifacts use "Targa"
    case "Cynder":          return "Cynder";
    case "Trederra":        return "Trederra";
    case "Derelict Ship":   return "Derelict Ship";
    case "Blasted Wastes":  return "Blasted Wastes";
    case "The Canyons":     return "The Canyons";
    case "Forbidden Fortress": return "Forbidden Fortress";
    case "Forest of the Dead": return "Forest of the Dead";
    case "Belly of the Beast": return "Belly of the Beast";
    case SPANISH: case VALLEY: case NORSE: case LIBRARY: return key;
    default:                return null;
  }
};

/* =========================================================
   Loot card → item expansion rules
========================================================= */
const textOf = (card) => `${card?.name || ""} ${card?.effect || ""}`.toLowerCase();

const isGearDrawCard = (card) => /draw\s+(a\s+)?gear\s+card/.test(textOf(card));
const isArtifactDrawCard = (card) => /draw\s+(an?\s+)?artifact/.test(textOf(card));

function makeExpandedItemEntry(item, kind, sourceLootName, drawnFor, lootXp = 0) {
  const instanceId = `${item.id}::${Date.now()}::${Math.random().toString(36).slice(2,8)}`;
  return {
    ...item,
    type: kind,                // "Gear" or "Artifact"
    drawnFor,
    claimedBy: null,
    resolvedResources: null,
    _isExpanded: true,
    lootXp,
    _sourceLootName: sourceLootName,
    _instanceId: instanceId,
  };
}

const OTHER_WORLDS = ['Jargono', 'Targa', 'Cynder', 'Trederra', 'Derelict Ship', 'Blasted Wastes'];
const isRelicCard = (card) => /^relic from another place/.test(textOf(card));

/** Deals cards without putting them back, and shuffles again when the deck is empty. */
export function dealer(cards, random = Math.random) {
  let pile = [];
  return () => {
    if (!pile.length) pile = [...cards];
    return pile.splice(Math.floor(random() * pile.length), 1)[0];
  };
}

// Expand a drawn loot card into a concrete item when appropriate
export function expandLoot(deck, baseCard, drawnFor, worldName, random = Math.random) {
  // The Fortress is a home, like the Mines: Gear stays Gear, and an Artifact is a Fortress Artifact.
  // So are the Spanish Fort and the Norse Lands.
  const here = normalizeWorldKey(worldName), inMines = isHomeWorld(here);
  const home = { [FORTRESS]: "Fortress", [SPANISH]: "Spanish Fort", [NORSE]: "Norse" }[here] || "Mines";
  const homeArtifact = (at = here) => (at === "Mines" ? deck.drawMineArtifact() : deck.drawOtherWorldArtifact(at));
  // "Good Find!" of the Spanish Fort Loot deck: a D8 says what it is.
  if (/^good find!?: roll/.test(textOf(baseCard))) {
    const die = 1 + Math.floor(random() * 8), what = die < 4 ? 'Gain D3 Dark Stone.' : die < 7 ? 'Draw a Gear card.' : 'Draw an Artifact card.';
    return expandLoot(deck, { ...baseCard, name: `Good Find! (rolled ${die}): ${what}` }, drawnFor, worldName, random);
  }

  // "Something in the Sand": the card names the Artifact deck, wherever it is drawn.
  if (/draw\s+a\s+blasted wastes artifact/.test(textOf(baseCard))) {
    const item = deck.drawOtherWorldArtifact('Blasted Wastes');
    if (item) return makeExpandedItemEntry(item, 'Artifact', baseCard.name, drawnFor, baseCard.xp);
  }
  if (isRelicCard(baseCard)) {
    // In the Fortress the home Artifact and the OtherWorlds are its own.
    const theme = themeOf(worldName), away = otherWorlds(theme, OTHER_WORLDS);
    const die = 1 + Math.floor(random() * 6), from = away[Math.floor(random() * away.length)];
    const item = die < 5 ? deck.drawGear() : die === 5 ? homeArtifact(theme) : deck.drawOtherWorldArtifact(from);
    if (item) return makeExpandedItemEntry(item, die < 5 ? 'Gear' : 'Artifact',
      `Relic From Another Place (rolled ${die}: ${die < 5 ? 'Gear' : die === 5 ? (theme === FORTRESS ? 'Fortress Artifact' : theme === 'Mines' ? 'Mine Artifact' : theme + ' Artifact') : from + ' Artifact'})`, drawnFor, baseCard.xp);
  }

  // Gear draw card (may swap to Artifact if NOT Mines)
  if (isGearDrawCard(baseCard)) {
    const item = inMines
      ? deck.drawGear()
      : deck.drawOtherWorldArtifact(getOWTagForWorld(worldName));
    if (item) {
      return makeExpandedItemEntry(
        item,
        inMines ? "Gear" : "Artifact",
        `${baseCard.name} (${inMines ? home : normalizeWorldKey(worldName)})`,
        drawnFor,
        baseCard.xp
      );
    }
  }

  // Artifact draw card (may swap to Gear if NOT Mines)
  if (isArtifactDrawCard(baseCard)) {
    const item = inMines
      ? homeArtifact()
      : deck.drawGear();
    if (item) {
      return makeExpandedItemEntry(
        item,
        inMines ? "Artifact" : "Gear",
        `${baseCard.name} (${inMines ? home : "Other World"})`,
        drawnFor,
        baseCard.xp
      );
    }
  }

  // Normal loot card (kept as-is)
  return {
    ...baseCard,
    lootXp: baseCard.xp || 0,
    drawnFor,
    claimedBy: null,
    resolvedResources: null,
  };
}


const DRAWS = /^(?:(Mine|Targa|Derelict Ship|Blasted Wastes) )?(Loot|Gear|Artifact)$/i;

/**
 * Cards for "draw 2 Loot cards" and the like. `draws` is [{ name, deck, count }].
 * `only` replaces the Loot deck, for a One Shot game.
 * Returns { loot, left, ids }: cards for the Loot Pool, draws the app has no deck
 * for, and the ids to give back if the save fails.
 */
export function drawRewards(deck, draws, world, scannedLoot = [], random = Math.random, only = null) {
  const loot = [], left = [], ids = [];
  const base = lootDeckFor(normalizeWorldKey(world));
  const next = dealer(only || [...base, ...additionalCards(base, scannedLoot)], random);
  for (const d of draws) {
    const kind = d.deck.match(DRAWS);
    let missing = 0;
    for (let i = 0; i < d.count; i++) {
      let entry = null;
      if (kind && /loot/i.test(kind[2])) entry = expandLoot(deck, next(), d.name, world, random);
      else if (kind) {
        const from = kind[1] ? (/^mine$/i.test(kind[1]) ? 'Mines' : kind[1]) : world;
        const gear = /gear/i.test(kind[2]);
        const item = gear ? deck.drawGear() : isMinesWorld(from) ? deck.drawMineArtifact() : deck.drawOtherWorldArtifact(getOWTagForWorld(from));
        if (item) entry = makeExpandedItemEntry(item, gear ? 'Gear' : 'Artifact', '', d.name);
      }
      if (!entry) { missing++; continue; }
      if (entry._isExpanded) ids.push(entry.id);
      loot.push(entry);
    }
    if (missing) left.push({ ...d, count: missing });
  }
  return { loot, left, ids };
}
