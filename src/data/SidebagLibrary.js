// src/data/SidebagLibrary.js
// Side Bag Tokens. Checked against the official Flying Frog token reference (Oct 24, 2025):
// flyingfrog.net/FAQ_Docs/SOBS_Reference_Tokens_2025_10_24.pdf
// Not on that sheet: Blessed Bandages, Brimstone Ash, Grit, Salve. Wine and Cooked Meat amounts confirmed by Nox.
export const LIBRARY_ENTRIES = [
  {
    category: "Side Bag Tokens",
    entries: [
      { item: "Ale", description: "Discard to Heal D6 Sanity Damage from yourself or an adjacent Hero.", source: "Expedition Supplies – Viking Camp" },
      { item: "Anti-Rad", description: "Discard to remove D6 Corruption Points.", source: "Field Hospital" },
      { item: "Bandages", description: "Discard to Heal D6 Wounds from yourself or an adjacent Hero.", source: "Brotherhood Temple, Desert Marketplace, Doc's Office, Expedition Supplies – Conquistador Camp, Trederran Camp, Viking Camp, Feudal Village Camp Site, Field Hospital, Frontier Town Camp Site, General Store, Gladiator Arena, House of Healing, Mutant Quarter, Sacred Garden, Scavenger Doc, Viking Healer, Village Market, Western Trading Post" },
      { item: "Blessed Bandages", description: "Discard to Heal 2D6 Wounds from yourself or an adjacent Hero. You also take a Blessed Aura from the Deck and gain one Defense.", source: "Church, Brotherhood Temple" },
      { item: "Bomb", description: "Attack. Discard to throw it: Range Strength +3, Bounces like Dynamite. Everyone in that space and the spaces next to it takes D6 Wounds, ignoring Defense.", source: "Dwarf Cave, Expedition Supplies – Conquistador Camp, Guard House, Samurai Lord, Spanish Armory, Village Market" },
      { item: "Brimstone Ash", description: "Discard at any time to do 1 Wound to every adjacent Enemy, ignoring Defense.", source: "Church" },
      { item: "Cooked Meat", description: "Discard to Heal Peril Die Wounds.", source: "Various" },
      { item: "Dark Stone Shiv", description: "Free Attack. Discard to do D6 Wounds to an adjacent Enemy, ignoring Defense. (Performer only)", source: "Saloon" },
      { item: "Dynamite", description: "Attack. Discard to throw it: Range Strength +3. If it misses, it Bounces. Everyone in that space and the spaces next to it takes D6 Wounds, ignoring Defense.", source: "Frontier Outpost, General Store, Mining Operation, Mutant Quarter" },
      { item: "Exotic Herbs", description: "Discard to remove D3 Corruption Points.", source: "Street Market, Tea House, Trade Cart, Western Trading Post" },
      { item: "Fine Cigar", description: "Discard to gain Armor 3+ until the end of the turn.", source: "Gambling Hall" },
      { item: "Fire Sake", description: "Discard to gain D3 Fury Tokens. (Samurai only)", source: "Blacksmith, Gambling Parlor, Samurai Lord, Street Market, Tavern" },
      { item: "Flash", description: "Discard to make all Enemies -2 Initiative until end of turn.", source: "Blacksmith, Command Post, Dwarf Cave, Guard House, Mining Operation, Spanish Armory, Swordsmith, Western Trading Post" },
      { item: "Grit", description: "Discard to Recover 1 Grit.", source: "Various" },
      { item: "Hatchet", description: "Free Attack. Discard to throw it: Range Strength +3, 1 Shot, +2 Damage. Uses your Melee To Hit.", source: "Indian Trading Post" },
      { item: "Hellfire Sake", description: "Discard to gain D6 Fury Tokens. (Samurai only)", source: "Forbidden Fortress" },
      { item: "Herbs", description: "Discard to Heal 2D6 Wounds from yourself or an adjacent Hero.", source: "Doc's Office" },
      { item: "Holy Water", description: "Free Attack. Discard to throw it (Range 5): D8 Wounds to one Undead or Demon Enemy, ignoring Defense and Armor. Or a Holy Hero may Heal 2D6 Wounds.", source: "Church" },
      { item: "Javelin", description: "Free Attack. Discard to throw it: Range Strength +3, 1 Shot, +2 Damage. Uses your Melee To Hit.", source: "Various. $25 anywhere that Dynamite, Bombs or Throwing Axes are sold" },
      { item: "Junk Bomb", description: "Free Attack. Discard to throw it like Dynamite. Everyone in that space and the spaces next to it takes 2D6-5 Wounds, ignoring Defense.", source: "Wasteland Workshop" },
      { item: "Lantern Oil", description: "Discard to Re-roll one of the dice in a Hold Back the Darkness roll.", source: "Street Market" },
      { item: "Merlin's Powder", description: "Free Attack. Discard to throw it: Range Strength +3. If it misses, it Bounces D3 times like Dynamite. Everyone in that space and the spaces next to it takes D3 Wounds that cannot be prevented, and is -1 Defense until the end of the turn. A Questing Knight may buy them for $100 anywhere that Dark Stone Item Upgrades are sold.", source: "Questing Knight" },
      { item: "Magik Tonic", description: "Discard to Recover a Grit and, until the end of the turn, you may Re-roll dice with Grit even if they have already been Re-rolled. (Limit 1 per turn)", source: "Various" },
      { item: "Nectar", description: "Discard to Recover D3 Grit.", source: "Desert Marketplace, Temple" },
      { item: "Plasma Bomb", description: "Attack. Discard to throw it: Range Strength +3. If it misses, it Bounces D3 times like Dynamite. Everyone in that space and the spaces next to it takes D8 Wounds, ignoring Defense, Armor and Endurance.", source: "Targa Plateau" },
      { item: "Potion", description: "Discard to add +2 to one basic Skill (Agility, Lore and so on) until the end of the turn.", source: "Street Market" },
      { item: "Raw Meat", description: "Discard to Heal D3+1 Wounds. You also take 1 Corruption Hit.", source: "Various" },
      { item: "Rum", description: "Discard to Heal D6 Sanity Damage.", source: "Various" },
      { item: "Sake", description: "Discard to Heal D6 Sanity Damage.", source: "Forbidden Fortress" },
      { item: "Salt", description: "Discard to roll 2 extra dice on a Skill test for a Ghost Encounter, or to prevent D6 Wounds from a Ghost Enemy's Attack.", source: "Various" },
      { item: "Salve", description: "Discard to Heal D6 Sanity Damage from yourself or an adjacent Hero.", source: "Various" },
      { item: "Shatter", description: "Attack. Discard to throw it like Dynamite. Everyone in that space and the spaces next to it takes D3 Wounds, ignoring Defense, and gains a Stunned marker.", source: "Various" },
      { item: "Spice", description: "Discard to add D3 Damage to one of your Hits. You also take 1 Wound, ignoring Defense.", source: "Street Market, Desert Marketplace" },
      { item: "Stake", description: "Free Attack. Discard to make a Combat 1 Attack that is a Critical Hit on 5+. +1 Damage against Undead or Beasts, or +2 against a Vampire.", source: "Church" },
      { item: "Strong Sake", description: "Discard to Heal 2D6 Sanity Damage.", source: "Forbidden Fortress" },
      { item: "Swamp Fungus", description: "Discard to Heal D6 Wounds and D6 Sanity Damage.", source: "Various" },
      { item: "Tea", description: "Discard to Heal D6 Health/Sanity (any mix), or to Recover 1 Ability Token. (Limit 1 per turn)", source: "Tea House, Feudal Village" },
      { item: "Tequila", description: "Discard to Heal 2D6 Sanity Damage.", source: "Smuggler's Den, Mutant Quarter" },
      { item: "Throwing Axe", description: "Free Attack. Discard to throw it: Range Strength +3, 1 Shot, +2 Damage. Uses your Melee To Hit.", source: "Various" },
      { item: "Tonic", description: "Discard to Recover 1 Grit.", source: "Doc's Office, General Store, Field Hospital" },
      { item: "Void Sake", description: "Discard to Take 1 Corruption Hit to remove D3 Status Effect markers.", source: "Forbidden Fortress" },
      { item: "Whiskey", description: "Discard to Heal D6 Sanity Damage from yourself or an adjacent Hero.", source: "General Store, Mutant Quarter, Saloon" },
      { item: "Wine", description: "Discard to Heal Peril Die Sanity Damage.", source: "Various" }
    ]
  },
  {
    category: "Large Side Bag Tokens",
    entries: [
      { item: "Amulet of Light", description: "Discard to cancel a Darkness card, as well as all others currently in play. (Takes the space of 2 Side Bag Tokens.)", source: "—" },
      { item: "Elixir of Fortitude", description: "Discard to gain 1 Sanity or remove a Madness. (Takes the space of 2 Side Bag Tokens.)", source: "—" },
      { item: "Elixir of Purity", description: "Discard to gain 1 Corruption Resistance or remove a Mutation or Curse. (Takes the space of 2 Side Bag Tokens.)", source: "—" },
      { item: "Elixir of Vitality", description: "Discard to gain 1 Health or remove an Injury. (Takes the space of 2 Side Bag Tokens.)", source: "—" }
    ]
  },
];

export const flattenTokens = () => {
  const all = [];
  for (const cat of LIBRARY_ENTRIES) {
    if (!Array.isArray(cat.entries)) continue;
    for (const e of cat.entries) {
      all.push({
        name: e.item,
        description: e.description,
        source: e.source,
        category: cat.category,
      });
    }
  }
  // de-dupe by lowercased name
  const map = new Map();
  for (const t of all) map.set(t.name.toLowerCase(), t);
  return [...map.values()];
};
