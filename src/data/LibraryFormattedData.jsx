import { LIBRARY_ENTRIES as SIDE_BAG } from './SidebagLibrary.js';

export const LIBRARY_ENTRIES = [
  ...SIDE_BAG,
  {
    category: "Status/Condition Markers",
    entries: [
      { item: "Stone", description: "For each marker: -1 Move (minimum 1) and -1 Initiative. At Initiative 0 you are turned to stone. A Hero may use 1 Grit to remove D3 markers, but not once that happens.", source: "—" },
      { item: "Traumatized", description: "-2 Sanity. A Hero may use 1 Grit to remove it.", source: "—" },
      { item: "Bleeding", description: "-3 Health for each marker. A Hero may use 1 Grit to remove one. Undead are immune.", source: "—" },
      { item: "Burning", description: "At the start of the Activation, remove 1 marker and take 2 Wounds, ignoring Defense.", source: "—" },
      { item: "Cooldown", description: "Skip weapon attack this turn. Remove the marker at end of Activation.", source: "—" },
      { item: "Death Mark", description: "All Enemies do +2 Damage to you on their Attacks. (Limit 1 per Hero)", source: "—" },
      { item: "Energy Shield", description: "Discard one to cancel all damage from a Hit. Roll 5+ each turn to regain.", source: "—" },
      { item: "Ensnared", description: "You cannot Move and are -1 Defense. At the start of the Activation, a Strength 5+ test removes it. (Limit 1)", source: "—" },
      { item: "Entangle", description: "While entangled: -1 Defense. If hit again, take 2D6 Damage ignoring Defense.", source: "—" },
      { item: "Exertion", description: "If enclosed by barriers, take D6 Wounds at 3+ markers. Remove one per turn outside.", source: "—" },
      { item: "Noise", description: "Only matters for some Enemies, such as Bone Eaters. Gained for moving 3+ spaces, Attacks, Spells, Side Bag Tokens, Skill tests and Scavenging, with 1 extra for a Gun. Remove D6 at the start of your Activation, and D6 more when an Explosive goes off.", source: "—" },
      { item: "Poison", description: "At the start of the Activation, roll a D6 for each marker. On 1-2, take 1 Wound, ignoring Defense and Armor. On 6, discard that marker.", source: "—" },
      { item: "Potent Poison", description: "At the start of the Activation, roll a D6 for each marker. On 1-3, take that many Wounds, ignoring Defense and Armor. On 6, discard that marker.", source: "—" },
      { item: "Shaken", description: "For each marker: -1 Max Grit and -1 Max Ability Tokens (minimum 1 each). A Hero may spend 6 Move all at once to remove one.", source: "—" },
      { item: "Stunned", description: "-1 Defense for each marker. At the start of the Activation, roll a D6. On 4+, remove 1 marker.", source: "—" },
      { item: "Unwanted Attention", description: "On a Location roll of 7, you may be attacked. Removed after Town Stay.", source: "—" },
      { item: "Void Venom", description: "You are -1 on all To Hit rolls during your next Activation. Natural rolls of 6+ are still Critical Hits. Remove all at the end of that Activation, at the end of the Adventure, or if KO'd.", source: "—" },
      { item: "Webbed", description: "For each marker: -1 Move (minimum 0) and +1 Damage from every Enemy Hit. At the start of your Activation, make a Strength 5+ test: each 5+ removes 1. An adjacent friend may give up an Attack to test as well.", source: "—" }
    ]
  },
  {
    category: "Ability Tokens",
    entries: [
      { item: "Ambition", description: "Conquistador Team Heroes, Cursed Eternal", source: "—" },
      { item: "Faith", description: "Preacher / Nun", source: "—" },
      { item: "Fortune", description: "Gambler", source: "—" },
      { item: "Fury", description: "Damiyo, Samurai Warrior, Wandering Samurai", source: "—" },
      { item: "Ki", description: "Traveling Monk", source: "—" },
      { item: "Magik", description: "Dark Stone Shaman, Blood Priestess / Blood Priest", source: "—" },
      { item: "Mana", description: "Sorcerer / Sorceress, Kitsune", source: "—" },
      { item: "Rage", description: "Ulfsark Skinwalker, Viking Team Heroes", source: "—" },
      { item: "Strike", description: "Trederran Strike Team Heroes", source: "—" }
    ]
  },
  {
    category: "Hits",
    entries: [
      { item: "Hits", description: "Cause Wounds unless prevented by Defense.", source: "—" },
      { item: "Horror Hits", description: "Cause Sanity Damage unless prevented by Willpower.", source: "—" },
      { item: "Corruption Hits", description: "Cause Corruption Points unless prevented by Willpower.", source: "—" },
      { item: "Hex Hits", description: "Deal Wounds, resisted with Willpower.", source: "—" },
      { item: "Toxin Hits", description: "Apply Poison tokens. Defended with Defense.", source: "—" }
    ]
  },
  {
    category: "Key Terms and Rules",
    entries: [
      { item: "Adjacent", description: "Spaces that share an edge. Also includes the other side of Gates.", source: "—" },
      { item: "Line of Sight", description: "A clear path with no obstructions between two points.", source: "—" },
      { item: "Cover", description: "Defensive bonus vs. Ranged Attacks.", source: "—" },
      { item: "Critical Hit", description: "A Hit that bypasses Defense or deals extra damage.", source: "—" },
      { item: "Hold Back the Darkness", description: "Roll at the start of each turn to prevent Darkness advancing.", source: "—" }
    ]
  }
];


export default function Placeholder() { return null; }
