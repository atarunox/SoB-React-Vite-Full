// How many of each card Bryan's decks hold, counted on his scan pages of 28 and 29
// December 2026. Cards not named here are single. Pistol is two entries in the Gear list.
const GEAR = {
  "Tequila Bottle": 2, "Axe": 2, "Bandana": 2, "Bandages": 4, "Badlands Adventure Gear": 3,
  "Canteen": 4, "Dead Man's Boots": 3, "Dead Man's Dice": 2, "Dark Fragment": 3, "Dynamite": 4,
  "Exotic Herbs": 2, "Far Eastern Potion": 2, "Fine Cigar": 2, "Flash Powder": 2, "Gunpowder Keg": 2,
  "Healing Herbs": 4, "Holy Charm": 2, "Hunting Knife": 2, "Jack of Hearts": 2, "Journal Pages": 3,
  "Lucky Bowler": 3, "Lantern Oil": 2, "Matches": 2, "Mining Lantern": 2, "Old Map": 2,
  "Pick Axe": 2, "Rare Spices": 2, "Sawed-Off Shotgun": 4, "Scafford Wanted Poster": 2, "Telescope": 2,
  "War Paint": 2, "Whiskey Bottle": 4, "Tonic": 4, "Throwing Hatchets": 2,
};
// Artifacts with two copies, counted on the scan pages of each deck.
const MINE = new Set(["Scroll of Flames", "Life Water", "Vial of Brimstone Ash", "Crushed Dark Stone", "Hell Bullets", "Brace of Dark Stone Pistols", "Void Scroll", "Jewel of the Void"]);
const WORLDS = new Set([
  // Jargono
  "Thu’fer Dust", "Terri-Terri Leaf", "Gar’Dhuli Swamp Salve", "Dark Stone Club", "BogBat Ichor", "Harrowfern Fungus",
  // Caverns of Cynder
  "Ash of Shadows", "Belian Robes", "Amulet of Styx", "Scroll of E’scaro",
  // Targa Plateau
  "Warp Crystals", "Experiment Canister", "Frozen Isopod", "Holo Recording", "Void Crystals", "Archive Disc", "Time Crystal",
  // Derelict Ship
  "Boarding Rifle", "Science Log", "Security Key Card", "Mission Log", "Energy Blaster",
  // Blasted Wastes
  "Rusted Shackles", "Desert Pike", "The Kraken's Nectar", "Jagged Blade",
  // The Canyons
  "12th Cavalry Bandana", "12th Cavalry Carbine", "Ghost Paint", "Ghost Warrior Hatchet", "12th Cavalry Pistol", "Letter Home",
]);
// Forbidden Fortress, counted the same way.
const FORTRESS = {"Ring of Heaven": 2, "Amulet of Sankarra": 4, "Yamabushi Leg Armor": 2, "Blade of Vengeance": 2, "Scroll of Thunder": 4, "Arcane Scroll": 2, "Nobuhara Shackles": 2, "Chochin Lantern": 2, "Siege Axe": 4, "Amulet of Heinghal": 2, "Hell Scroll": 2, "Meteoric Shard": 2, "Blood Sake": 2, "Takobake Rifle": 2, "Takobake Hat": 2, "Oni Tiger Pants": 2, "Book of Seven Deaths": 2};
const FOREST = new Set(["Rusty Axe", "Spirit Scroll", "Enchanted Skull", "Bone Sword"]);
const BELLY = { "Plasma Tick": 4, "Sedimentary Stones": 4, "Rupture Gland": 4, "Gonyoku Clan Armor": 2, "Mucus Whip": 2, "Burrowing Snarku": 2, "Squim Feeler": 2, "Marrow Dagger": 2, "Gonyoku Katana": 2, "Gonyoku Sash": 2, "Sticky Scroll": 2, "Bile Sack": 2, "Marrow Blade": 2, "Spine Glove": 2, "Marrow Plate": 2, "Burst Tube": 2 };
export function copiesOf(item, deck = 'GEAR') {
  if (item?.feudal || item?.gearHome) return item.copies || 1;
  if (deck === 'GEAR') return GEAR[item?.name] || 1;
  if (item?.world === 'Forbidden Fortress') return FORTRESS[item.name] || 1;
  if (['Spanish Fort', 'Valley of the Serpent Kings', 'Norse Lands', 'The Library'].includes(item?.world)) return item.copies || 1;
  if (item?.world === 'Forest of the Dead') return FOREST.has(item.name) ? 2 : 1;
  if (item?.world === 'Belly of the Beast') return BELLY[item.name] || 1;
  return (deck === 'MINE' ? MINE : WORLDS).has(item?.name) ? 2 : 1;
}
