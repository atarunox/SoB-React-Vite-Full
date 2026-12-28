// Read off the printed Upgrade Chart in Bryan's scans. Columns: Yamabushi, Defender, Martial Arts, Mythic Lore.
export default [
  [
    { name: "Trained from Birth", description: "Once per turn, use 1 Grit to add +2 Damage to one of your Combat Hits (or +3 against a Demon Enemy)." },
    { name: "Guardian Shield", description: "Once per Adventure, you may Ready your Sacred Bell.", bonus: "+1 Max Grit" },
    { name: "Quickness", description: "At the start of any turn, you may spend Ki to increase your Initiative this turn by +1 for every 2 Ki spent.", bonus: "+1 Move" },
    { name: "Do Not Fear", description: "Myth and Demon Enemies do 1 less Damage to you on all of their Hits (minimum 1). You are immune to the Enemy Ability Fear." },
  ],
  [
    { name: "Ki Block", description: "Once per turn, spend Ki equal to the Damage you or another adjacent Hero just took from a single Hit to prevent that Damage.", bonus: "+1 Max Ki" },
    { name: "One with the Light", description: "Any time you gain 1 or more Ki Tokens, you may remove 1 Wound or 1 Sanity Damage from yourself (Ki may not be spent to increase this)." },
    { name: "Speed Lines", description: "You are +1 Damage against all Enemies with a lower Initiative than you.", bonus: "+1 Agility" },
    { name: "Between Worlds", description: "While in an OtherWorld, you roll 1 extra die on all Skill tests.", bonus: "+1 Lore" },
  ],
  [
    { name: "Warrior Monk", description: "", bonus: "Defense 3+ and +1 Max Grit" },
    { name: "Protector", description: "Once per turn, you may spend 6 Ki to Re-roll one of the dice on a Hold Back the Darkness roll.", bonus: "+1 Max Ki" },
    { name: "Patience", description: "Once per turn, spend 5 Ki to Recover a Grit. You may use Grit to Re-roll your To Hit rolls, even if they have already been Re-rolled." },
    { name: "Knows No Terror", description: "All of your Attacks are +1 Damage against Undead and Demon Enemies. You are immune to the Enemy Abilities Terror and Unspeakable Terror." },
  ],
  [
    { name: "Ki Blast", description: "Once per Fight, spend any number of Ki to create a Ki Blast with a Range equal to half the number of Ki spent (rounding down). Every Enemy within Range takes D6 Wounds, ignoring Defense." },
    { name: "Defier of Darkness", description: "Whenever a Growing Dread or Darkness card is drawn, you may cancel it on the D6 roll of 5 or 6. If canceled, gain 10 XP." },
    { name: "The Last Straw", description: "Once per Adventure, un-Equip any number of Clothing Items to gain +1 Combat each (max +6) until the end of the turn. You may not Equip Clothing Items for the rest of the current Fight." },
    { name: "Hero of the Dragon War", description: "While in a Fight with an XL Enemy or larger, every Hero on your Map Tile Recovers a Grit on the D6 roll of 4+ each, at the start of every turn.", bonus: "+1 Combat" },
  ],
];
