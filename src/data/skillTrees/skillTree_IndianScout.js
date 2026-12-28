// Read off the printed Upgrade Chart in Bryan's scans. Columns: Tracking, Stealth, Warrior, Tribal.
export default [
  [
    { name: "“This Way”", description: "Once per turn, use 1 Grit to discard and re-draw a Map card just drawn." },
    { name: "Pass Through", description: "You may now roll 2 dice for Escape tests and choose which roll to use.", bonus: "+1 Agility" },
    { name: "Battle Scout", description: "Once per Adventure, give all other Heroes +2 Initiative until the end of the turn. You may Recover 1 Grit." },
    { name: "Voices of the Ancestors", description: "You may take 4 Sanity Damage, ignoring Willpower, to Recover a Grit.", bonus: "+1 Lore" },
  ],
  [
    { name: "Know Your Prey", description: "Once per turn, you may Re-roll a Damage roll for one of your Hits." },
    { name: "Moves in the Shadows", description: "You are now Defense 3+ during the first turn of a Fight." },
    { name: "Warrior's Spirit", description: "You may now Activate before Enemies at your Initiative level.", bonus: "+1 Spirit" },
    { name: "Guardian Spirit", description: "Once per Adventure, you may cancel a Growing Dread or Darkness card on the D6 roll of 3+." },
  ],
  [
    { name: "Eye for Detail", description: "When you successfully Scavenge, you may draw one extra card, then choose one to discard.", bonus: "+1 Cunning" },
    { name: "Duck and Roll", description: "Use 2 Grit to ignore all damage just done to you by a single source.", bonus: "+1 Max Grit" },
    { name: "Warrior's Heart", description: "", bonus: "Spirit Armor 5+" },
    { name: "Cleansing Ritual", description: "Use 2 Grit to remove a Corruption Point from yourself or an adjacent Hero.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "“I Smell Death Here!”", description: "Once per turn, use 1 Grit to discard and re-draw a Threat card just drawn. Gain 25 XP." },
    { name: "Shadow Strike", description: "Once per Adventure, transfer 2D6 Wounds from yourself to an adjacent Enemy, ignoring Defense." },
    { name: "Counting Trophies", description: "Once per Adventure, you may Heal Sanity Damage equal to the number of Enemies you have killed during this Mission. This may be Healed from any mix of Heroes." },
    { name: "Vengeful Spirits", description: "Once per Fight, use 2 Grit to do one automatic Hit to every Enemy on your Map Tile. Heal 1 Sanity Damage for each Hit done." },
  ],
];
