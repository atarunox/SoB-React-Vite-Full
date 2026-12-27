// Read off the printed chart in Bryan's scans.
const gamblerLevelingChart = {
  2: {
    name: "Of Many Talents",
    description: "At the start of each Adventure, choose one of the following Keywords to have until the end of that Adventure/Town Stay: Traveler, Frontier, Outlaw, Soldier, Strange."
  },
  3: { bonus: "+1 Cunning" },
  4: { bonus: "+1 Initiative" },
  5: { bonus: "+1 Strength", extra: "+D6 Health/Sanity (any mix)" },
  6: { bonus: "+1 Move or +1 Spirit", extra: "+D6 Health" },
  7: { bonus: "+D6 Health and +D6 Sanity" },
  8: { bonus: "+1 Move or +1 Lore", extra: "+D6 Sanity" },
  9: { bonus: "+2 Side Bag Token Capacity", extra: "+D6 Health" },
  10: { bonus: "+1 Grit" },
  11: { bonus: "+1 Luck" },
  12: {
    name: "Dark Stone Resistance",
    description: "You can now hold 2 more Corruption Points before getting a Mutation."
  }
};

export default gamblerLevelingChart;
