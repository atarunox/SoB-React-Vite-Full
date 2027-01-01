// Read off the printed Upgrade Chart in Bryan's scans (31 December 2026). Columns: Exploration, Glory, Conquest, Swordsmanship.
export default [
  [
    {"name": "Into the Wild", "description": "Gain $10 for each Nothing Here Scavenge card you find. Whenever a Scavenge would draw a Darkness or Growing Dread, roll a D6. If a 6+ is rolled, cancel it. Each Hero with Into the Wild may roll.", "bonus": "+1 Cunning"},
    {"name": "To Glory!", "description": "Once per Adventure, you may exclaim “To Glory!” to Recover 1 Ambition. Any other Heroes with To Glory! on your Map Tile may respond to also Recover 1 Ambition."},
    {"name": "Bravado", "description": "Your Ruthless Warfare ability now earns $15 and lets you Heal 1 Wound and 1 Sanity whenever you kill an Enemy.", "bonus": "+1 Max Grit"},
    {"name": "Fencing", "description": "While you have a Blade Equipped, Enemy Melee To Hit rolls of 1 against you do 1 Wound to that Enemy, ignoring Defense, before the rest of their Hits are resolved (XP may be gained for this).", "bonus": "+1 Initiative"},
  ],
  [
    {"name": "Guided Path", "description": "Once per Adventure, when a Depth Event is rolled, you may roll a D6 (no Grit) and use the number rolled for the Depth Event instead. Gain 25 XP.", "bonus": "+2 Corruption Resistance"},
    {"name": "Tactical Planning", "description": "When a Conquistador Team Ability card is used, gain +1 Combat/Shot during your next Activation. All other Heroes on your Map Tile Activate before Enemies at their Initiative Level.", "bonus": "+1 Initiative"},
    {"name": "Steel Fist", "description": "When making Armor rolls, each roll of 6+ stops an additional incoming Wound. Every Hero on your Map Tile with Tactical Planning may improve their Armor value by 1 (max Armor 4+).", "bonus": "+1 Strength"},
    {"name": "Swift Step", "description": "When rolling Defense for an Enemy Attack, if you roll at least one 6+, you may ignore 1 additional Enemy Hit from this Attack.", "bonus": "+1 Move"},
  ],
  [
    {"name": "Grizzled Explorer", "description": "Immune to Poison. Once per turn, use 1 Ambition to Heal D6 Wounds/Sanity (any mix).", "bonus": "+2 Side Bag Token Capacity"},
    {"name": "Onward", "description": "Whenever a Clue is found, you may roll a D6 (no Grit). On the roll of 5+, draw a Conquistador Team Ability card and add it to the Pool (limit 1 card added per Clue).", "bonus": "+1 Max Grit"},
    {"name": "Belief in the Fight", "description": "", "bonus": "Spirit Armor 5+ and +1 Max Ambition"},
    {"name": "Lunging Thrust", "description": "Once per Attack, you may roll a D8 for one of your Melee To Hit rolls. If already rolling a D8 for your To Hit, instead roll a D8+2."},
  ],
  [
    {"name": "Incredible Journey", "description": "While in a World that you have NOT visited before, you are +2 Combat. While in a World that you HAVE visited before, you are Willpower 3+."},
    {"name": "Fame and Fortune", "description": "Whenever you draw 1 or more Loot cards, draw 1 extra. Double the amount of Gold and Dark Stone gained from Loot cards you draw.", "bonus": "+2 Max Ambition"},
    {"name": "Deadly Accuracy", "description": "(4+ for a Duelist). Once per turn, use 1 Ambition to gain +1 Combat or +1 Shot for an Attack.", "bonus": "Ranged To Hit 3+"},
    {"name": "Through the Heart", "description": "While you have a Blade Equipped, when you assign a Critical Hit to a Large or smaller Enemy (unless Immune to Critical Hits), roll a D6 (no Grit). If the roll is higher than the target's Defense, it is instantly killed."},
  ],
];
