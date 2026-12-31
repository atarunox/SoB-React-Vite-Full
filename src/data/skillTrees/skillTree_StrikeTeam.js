// The Trederran Upgrade Chart, shared by all four Strike Team Heroes. Columns: Recon, Black Ops, Ruthless, Nationalism.
export default [
  [
    { name: "Scouting", description: "Gain Keyword Scout. After any Map Tile is placed, you may make a 2 space Move, outside of the normal turn sequence.", bonus: "+2 Side Bag Token Capacity" },
    { name: "Fire Team", description: "Once per Fight, use 3 Strike to add +1 Shot to a Gun (unless Keyword Explosive). When triggered, all other Heroes with Fire Team may gain 1 Strike.", bonus: "+1 Max Strike" },
    { name: "Aggression", description: "Your Gun Hits and Combat Hits are +1 Damage when assigned to an unwounded Enemy.", bonus: "+1 Initiative" },
    { name: "Pride", description: "When you add a Team Ability to the Pool, you may always choose for it to be Common or from your Faction. Whenever a Team Ability is played and discarded, gain 1 Strike (or 2 if it matches your Faction)." },
  ],
  [
    { name: "Void Finder", description: "Whenever you collect 1 or more Dark Stone from Loot or Scavenge cards, every Hero on your Map Tile with Void Finder gains 1 Dark Stone.", bonus: "+1 Corruption Resistance" },
    { name: "Technical Skill", description: "For each 1 you roll during a Skill test, gain 5 XP and you may add it as a +1 to one of your other rolls on that test.", bonus: "+1 Max Strike" },
    { name: "Enhanced Explosives", description: "Once per turn, use 1 Dark Stone to add +1 Damage to your Attack using an Explosive.", bonus: "+1 Corruption Resistance" },
    { name: "United", description: "All Heroes in the Hero Party that are from your Faction are +2 Sanity.", bonus: "+1 Spirit and +1 Max Grit" },
  ],
  [
    { name: "Battlefield Veteran", description: "At the start of each turn, gain 1 Strike on the D6 roll of 3+.", bonus: "+1 Cunning" },
    { name: "Expert Training", description: "All of your abilities and Items that cost Strike to use cost you 1 less (minimum of 1).", bonus: "+3 Health" },
    { name: "Hardened Nerve", description: "Whenever you take 1 or more Sanity Damage, you may gain 1 Strike.", bonus: "Willpower 3+" },
    { name: "Stand Tall", description: "Once per Adventure, all Heroes that are from your Faction Recover 1 Grit.", bonus: "+1 Lore and +1 Combat and +1 Max Grit" },
  ],
  [
    { name: "Pathfinder", description: "When you draw a Map Card for Looking Through a Door, you may use 3 Strike to draw an extra card, then choose which to use. You may Scavenge Map Tiles up to 3 extra times each.", bonus: "+4 Max Strike" },
    { name: "Weapons Master", description: "All of your Gun and Hand Weapon Items have 1 extra Upgrade Slot (Weapons of War have 1 extra Tech Upgrade Slot).", bonus: "Ranged To Hit 3+" },
    { name: "Death Strike", description: "Use 3 Strike to make one of your Hits ignore a target's Armor and Endurance abilities. Once per turn, use 3 Strike to add +3 Damage to one of your Critical Hits." },
    { name: "Overwhelm", description: "Once per Fight, use 2 Grit to give all Heroes +1 Combat and +1 Shot with a Gun during their next Activation. At the start of each turn during a Fight, Recover 1 Grit." },
  ],
];
