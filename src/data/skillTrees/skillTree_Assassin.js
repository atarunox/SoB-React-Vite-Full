// Read off the printed Upgrade Chart in Bryan's scans. Columns: Shadow, Acrobatics, Ninja, Trickery.
export default [
  [
    { name: "From the Shadows", description: "When assigning any Hit to a target on the other side of a Barrier from you, that Hit is +1 Damage.", bonus: "+1 Cunning" },
    { name: "Acrobatic Strike", description: "Once per turn, when you move through an Enemy's space, that Enemy takes 1 Wound, ignoring Defense, on the D6 roll of 4, 5, or 6.", bonus: "+1 Move" },
    { name: "Deadly Accuracy", description: "Once per Fight, when you roll a Critical Hit on a To Hit roll, you may turn one of your other normal Hits for that Attack into a Critical Hit as well." },
    { name: "Distraction", description: "Gain 2 Flash Powder Side Bag Tokens at the start of each Adventure.", bonus: "+2 Side Bag Capacity" },
  ],
  [
    { name: "Find the Weak Spot", description: "Once per turn, you may ignore the Tough or Endurance Abilities of an Enemy for a single Hit.", bonus: "+2 Health" },
    { name: "Wall Run", description: "You may roll 2 dice for Move each turn and choose which to use.", bonus: "+1 Move" },
    { name: "Clan Veteran", description: "You may now use your Ninja Clan's Ability a second time during each Adventure.", bonus: "+1 Spirit" },
    { name: "Mini-Bombs", description: "Gain 1 Bomb Side Bag Token at the start of each Adventure. Once per Fight, you may throw an Explosive (such as a Bomb) as a Free Attack." },
  ],
  [
    { name: "Shadow Dodge", description: "Once per turn, you may Bounce yourself once (like a Bomb) in place of a Defense roll, even after it was rolled or if Defense would be ignored. If moved to a different space, that Defense is successful. If not, take Damage as normal." },
    { name: "Dance of Death", description: "For every 4 spaces you moved (not counting the same space twice), gain +1 Combat on a Melee Attack this turn. When used, your Combat Hits must be assigned to targets not adjacent to you at the start of your Activation." },
    { name: "Light on Your Feet", description: "", bonus: "+1 Initiative and +1 Agility and +1 Move" },
    { name: "Chop Chop", description: "While you have 2 one-handed Hand Weapons or 1 two-handed Hand Weapon Equipped, you gain +1 Combat." },
  ],
  [
    { name: "Living Shadow", description: "Models with a lower Initiative than you are -1 on their To Hit rolls targeting you.", bonus: "+1 Initiative" },
    { name: "Move Like the Wind", description: "You always count as having a Cover 5+ save." },
    { name: "Deep Slice", description: "Once per turn, you may add a Bleeding Marker to a target that you assigned a Melee Critical Hit to.", bonus: "+1 Strength" },
    { name: "Only a Ninja Can Kill a Ninja", description: "You start every Adventure with a Revive Token, usable only by you. Gain 25 XP any time you use it.", bonus: "+1 Spirit" },
  ],
];
