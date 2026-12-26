// src/data/lootDecks.js

import mineLootDeck from './lootDecks/mineLootDeck.js';
import wastesLootDeck from './lootDecks/wastesLootDeck.js';
// ...import other world loot decks as you add them

export const LOOT_DECKS = {
  Mines: mineLootDeck,
  "Blasted Wastes": wastesLootDeck,
  "The Canyons": wastesLootDeck,
  // ...add other worlds
};
