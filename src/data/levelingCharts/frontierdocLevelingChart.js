// Read off the printed chart in Bryan's scans.
const frontierDocLevelingChart = {
  2: { name: "Doc's Specialty", description: "Choose another Hero Class. From now on, any time you Heal Wounds from a Hero of that Class, Heal an extra +1 Wound and +1 Sanity Damage from them." },
  3: { bonus: "+1 Initiative" },
  4: { bonus: "+1 Strength" },
  5: { bonus: "+1 Move", extra: "+D8 Sanity" },
  6: { bonus: "+1 Luck or +1 Spirit", extra: "+D6 Health" },
  // Printed as "+2D6 Health/Sanity (any mix)".
  7: { bonus: "+D6 Health/Sanity (any mix)", extra: "+D6 Health/Sanity (any mix)" },
  8: { bonus: "+1 Lore or +1 Agility", extra: "+D6 Sanity" },
  9: { bonus: "+2 Side Bag Token Capacity", extra: "+D8 Health" },
  10: { bonus: "+1 Grit" },
  11: { name: "Dark Stone Resistance", description: "You can now hold 2 more Corruption Points before getting a Mutation." },
  12: { name: "Explorer's Notes", description: "Choose an OtherWorld. From now on, any time you collect XP in that world, collect an extra +5 XP." },
};

export default frontierDocLevelingChart;
