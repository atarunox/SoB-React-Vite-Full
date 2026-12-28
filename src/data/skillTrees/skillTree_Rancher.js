// Read off the printed Upgrade Chart in Bryan's scans. Columns: Marksmanship, Frontier Survival, Toughness, Smithing.
export default [
  [
    { name: "Iron Concentration", description: "Once per turn, you may Re-roll a single Damage roll for one of your Gun Hits." },
    { name: "Dressed for Adventure", description: "You gain +2 Health for each Clothing Item you wear. Clothing Items do not count weight against your Carrying Limit." },
    { name: "Ready for Action", description: "You may now carry twice as many Tokens in your Side Bag." },
    { name: "Void Enhancement", description: "Once per turn, you may use a Dark Stone to add +D6 Damage to one of your Hits.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Rapid Reload", description: "You get +1 Shot with any two-handed Gun." },
    { name: "Life Goes On", description: "You are now +1 Initiative for each Mutation you currently have (max +3).", bonus: "+1 Max Grit" },
    { name: "Is That All You've Got?", description: "", bonus: "Willpower 3+" },
    { name: "Forge Works", description: "While at the Blacksmith in Town, you may pay $500 less for any Upgrades purchased at the Dark Stone Forge.", bonus: "+1 Strength" },
  ],
  [
    { name: "Sharpshooter", description: "Any time you kill an Enemy with a Gun, you may immediately do D6 Damage to another Enemy in one of the three spaces behind it." },
    { name: "“I've Seen Worse!”", description: "Use 2 Grit while KO'd to Heal D6+2 Wounds/Sanity (any mix) and place your model back on the board." },
    { name: "Fisticuffs", description: "Once per Fight, you may add +1 Damage to all of your Combat Hits." },
    { name: "Refinement", description: "You may use 12 Dark Stone to fill an Upgrade Slot on a Gun or Hand Weapon. That Item is now +1 Damage and has a Dark Stone icon." },
  ],
  [
    { name: "Deadly Shot", description: "Your Critical Hits with a Gun are +3 Damage." },
    { name: "Up Close and Personal", description: "", bonus: "Melee To Hit 3+" },
    { name: "Shrug it Off", description: "", bonus: "Defense 3+ and +1 Max Grit" },
    { name: "Dark Stone Trap", description: "Use 2 Grit to drop a Dark Stone in an adjacent space during your Move. As an Attack, detonate it, doing 2D6 Damage to all models in the same and adjacent spaces." },
  ],
];
