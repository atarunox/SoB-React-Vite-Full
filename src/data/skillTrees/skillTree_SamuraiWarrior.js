// Read off the printed Upgrade Chart in Bryan's scans. Columns: Battle Tactics, Fury, Way of the Warrior, Honor.
export default [
  [
    { name: "Battle Tested", description: "New Warrior Samurai Battle Tactic.", bonus: "+1 Luck" },
    { name: "Growing Rage", description: "Once per Adventure, gain 1 Fury for every 2 Wounds you currently have on you. While at half Health or less, you are +1 Combat." },
    { name: "Defense Discipline", description: "Once per Fight, you may add +1 to all of your Armor rolls just rolled.", bonus: "+1 Max Grit" },
    { name: "Leadership", description: "At the start of each turn, choose any one Hero or Ally to Heal 1 Wound or 1 Sanity Damage.", bonus: "+1 Lore" },
  ],
  [
    { name: "Warrior's Training", description: "New Warrior Samurai Battle Tactic.", bonus: "+1 Max Grit" },
    { name: "Shout at the Darkness", description: "Once per turn, spend 3 Fury to cancel a Darkness card on the D6 roll of 3+.", bonus: "+1 Max Fury" },
    { name: "Attack Discipline", description: "All Keyword Strike Battle Tactics cost you 1 less Fury to activate (min 1).", bonus: "+1 Initiative" },
    { name: "Toe to Toe", description: "Once per Adventure, use 1 Grit to gain +2 Combat for each Large or bigger Enemy adjacent to you (limit +6).", bonus: "+1 Strength" },
  ],
  [
    { name: "Unrelenting Resolve", description: "New Warrior Samurai Battle Tactic.", bonus: "+1 Initiative" },
    { name: "Furious Speed", description: "Once per turn, at the start of a turn, spend any number of Fury to gain +1 Initiative each.", bonus: "+1 Max Grit and +1 Max Fury" },
    { name: "Movement Discipline", description: "Whenever you roll a 1 for Move, you may also gain D3 Fury.", bonus: "+1 Move" },
    { name: "Stalwart", description: "For each Clothing Item you have Equipped, you are +1 Health and +1 Sanity (max +5 each).", bonus: "+1 Corruption Resistance" },
  ],
  [
    { name: "Lord of War", description: "", bonus: "Melee To Hit 3+" },
    { name: "Fury Unleashed", description: "Once per Fight, you may spend any number of Fury to add +1 Damage each to one of your Combat Hits.", bonus: "+1 Max Fury" },
    { name: "Precise Strikes", description: "Your Melee To Hit rolls of 1 may be assigned to targets as though they were Hits, doing D3 Wounds each, ignoring Defense.", bonus: "+1 Strength" },
    { name: "Battle Formation", description: "You are +1 Combat for each other Hero or Ally adjacent to you (max +2).", bonus: "+1 Cunning" },
  ],
];
