// Read off the printed Upgrade Chart in Bryan's scans. Columns: Devotion, Wrath, Fanatic, Occult Studies.
export default [
  [
    { name: "Belief", description: "New Blessing Sermon." },
    { name: "Revelation", description: "New Judgement Sermon." },
    { name: "Zealot", description: "Once per turn, you may take 3 Wounds, ignoring Defense, to add +D6 Damage to one of your Hits.", bonus: "+1 Max Grit" },
    { name: "Ancient Writing", description: "You are +1 Faith while in an Other World.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Chosen", description: "Once per turn, you may Re-roll a single Defense roll." },
    { name: "Holy Strike", description: "Once per turn, you may Re-roll one of your To Hit rolls." },
    { name: "Martyr", description: "Once per turn, you may take 1 Corruption Point, ignoring Willpower, to Heal D6 Health/Sanity (any mix) from yourself or another Hero on your Map Tile.", bonus: "+1 Max Grit" },
    { name: "Tools of the Damned", description: "All of your Attacks are +1 Damage against Demon Enemies.", bonus: "+1 Lore" },
  ],
  [
    { name: "Conviction", description: "New Blessing Sermon.", bonus: "+1 Faith" },
    { name: "Vengeance", description: "New Judgement Sermon.", bonus: "+1 Combat" },
    { name: "Salvation", description: "Use 2 Grit to remove a Corruption Point from yourself." },
    { name: "Stories of the Void", description: "All of your Attacks are +1 Damage against Void Enemies.", bonus: "+1 Lore" },
  ],
  [
    { name: "Divine Protection", description: "", bonus: "Defense 4+" },
    { name: "Frothing Rage", description: "Whenever you kill an adjacent Enemy, before assigning any more Hits, you may Move up to 2 spaces in any direction, ignoring Escape tests." },
    { name: "Holy Revolution", description: "Any time you kill a Demon, every Hero on your Map Tile may Heal 1 Wound or Sanity Damage." },
    { name: "Forbidden Knowledge", description: "New Sermon. You may now hold 5 more Corruption Points before getting a Mutation.", bonus: "+5 Corruption Resistance" },
  ],
];
