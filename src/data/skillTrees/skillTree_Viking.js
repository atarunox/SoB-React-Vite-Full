// Read off the printed Upgrade Chart in Bryan's scans (31 December 2026). Columns: Raiding, Warfare, Blood Rage, Clan Honor.
export default [
  [
    {"name": "Ransack", "description": "You gain +5 XP from Scavenge cards. Once per turn, when successfully Scavenging, use 2 Rage to allow every Hero with Ransack on your Map Tile to draw a free Scavenge card.", "bonus": "+1 Cunning"},
    {"name": "Splitting Chop", "description": "Once per turn, use 1 Rage to add +D3 Damage to one of your Melee Critical Hits.", "bonus": "+1 Strength"},
    {"name": "Frenzied Speed", "description": "You may spend Rage to gain +2 Move each until the end of the turn. At the end of a Fight, you only lose 1 Rage (instead of D3).", "bonus": "+1 Max Rage"},
    {"name": "Honor the Clan", "description": "Once per turn, use 4 Rage to Recover a Grit. Any other Heroes with Honor the Clan may also Recover a Grit on the D6 roll of 5+ each.", "bonus": "+1 Max Grit"},
  ],
  [
    {"name": "Bash and Slash", "description": "While equipped with a Shield and a Hand Weapon, you are +1 Combat.", "bonus": "+1 Agility"},
    {"name": "Leading the Charge", "description": "Every adjacent Hero to you gains Cover 6+. Once per Adventure, when a Viking Team Ability card is used, roll a D6. On the roll of 3+, that card does not need to be discarded.", "bonus": "+1 Max Rage"},
    {"name": "Feeding on Shadows", "description": "Whenever the Darkness moves forward a space on the Depth Track, gain 1 Rage (or 2 if it moves onto a Blood Spatter or Growing Dread space). Whenever you kill a Beast Enemy, Heal 3 Wounds."},
    {"name": "Trusted Guard", "description": "Once per turn, use 1 Grit to gain +2 Shots with a Bow or +1 Shot with a Throwing Axe. At the end of each turn, Heal 1 Wound from every adjacent Hero with Leading the Charge."},
  ],
  [
    {"name": "Raiding Party", "description": "Whenever you assign a Critical Hit, every Hero on your Map Tile with Raiding Party, Viking Fury, Furious Hack, or Eagle Eye may either Heal 1 Wound/Sanity (any mix), or gain 1 Rage.", "bonus": "+2 Side Bag Token Capacity"},
    {"name": "Viking Fury", "description": "You may add one extra Viking Team Ability card to the pool each Adventure.", "bonus": "+2 Max Rage"},
    {"name": "Furious Hack", "description": "Once per turn, use 3 Rage to double the Damage just rolled for one of your Combat Hits, or 6 Rage to triple the roll instead.", "bonus": "+1 Combat"},
    {"name": "Eagle Eye", "description": "(3+ for a Huscarl).", "bonus": "Ranged To Hit 4+ and +1 Spirit"},
  ],
  [
    {"name": "Burn it to the Ground!", "description": "Once per Fight, until the end of the turn, your Rage tokens add +2 Damage each instead of only +1 (or +3 each if combined with the Battle Rage Team Ability card).", "bonus": "+2 Max Rage"},
    {"name": "Viking Warlord", "description": "(4+ for a Berserker).", "bonus": "Melee To Hit 3+ and +1 Combat"},
    {"name": "Rage Unleashed", "description": "Once per Fight, use 5 Rage to make an additional Attack this turn.", "bonus": "+2 Max Rage"},
    {"name": "Legendary Shot", "description": "Once per Ranged Hit, use 2 Rage to make it count as 2 Hits on that target instead (if a Critical Hit, counts as 2 Critical Hits).", "bonus": "+1 Max Rage and +1 Max Grit"},
  ],
];
