// src/data/lootDecks.js

import mineLootDeck from './lootDecks/mineLootDeck.js';
import wastesLootDeck from './lootDecks/wastesLootDeck.js';
import { fortressLootDeck, spanishLootDeck } from './lootDecks/settingLootDecks.js';
import { FORTRESS, NORSE, SPANISH } from '../utils/settingNames.js';

export const LOOT_DECKS = {
  Mines: mineLootDeck,
  "Blasted Wastes": wastesLootDeck,
  "The Canyons": wastesLootDeck,
  [FORTRESS]: fortressLootDeck,
  [SPANISH]: spanishLootDeck,
  [NORSE]: spanishLootDeck, // The same 8 cards, printed again.
};
