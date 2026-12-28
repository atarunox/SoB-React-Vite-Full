// Read off the printed Upgrade Chart in Bryan's scans. Columns: Leadership, Determination, Justice, Law and Order.
export default [
  [
    { name: "Motivate", description: "Use 1 Grit to give all other Heroes +1 Initiative and +1 Move until the end of the turn. Gain 30 XP." },
    { name: "Man of Action", description: "You may roll 2 dice for Move each turn and choose which to use." },
    { name: "Cold Stare", description: "You may now Activate before Enemies at your Initiative level.", bonus: "+1 Max Grit" },
    { name: "Fair Warning", description: "You do +2 Damage on any Hits to an Enemy with a higher Initiative.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Reassure", description: "Once per turn, use 1 Grit to prevent D6 Wounds or Sanity Damage that another Hero would take. Gain 10 XP." },
    { name: "Standing Your Ground", description: "At the start of a turn, you may reduce your Initiative to 1. If you do, you are Defense 3+ this turn." },
    { name: "Relentless", description: "", bonus: "+1 Cunning and +1 Initiative" },
    { name: "Long Arm of the Law", description: "", bonus: "+1 Combat and +1 Strength and +1 Max Grit" },
  ],
  [
    { name: "Teamwork", description: "Use 2 Grit to add your Skill value to another Hero's Skill for a single test. If the test is successful, gain 25 XP." },
    { name: "Temper", description: "Once per turn, use 2 Grit to add a Peril Die of Damage to one of your Hits, or 2 Peril Dice if you are at less than half Health." },
    { name: "Cool Head", description: "When using Laying Down the Law, you may now Re-roll any number of your To Hit rolls." },
    { name: "Learning to Live With It", description: "Any time you kill an Enemy, Heal 2 Sanity Damage." },
  ],
  [
    { name: "Battle Plan", description: "Any time you roll a 1 for Move, all Heroes on your Map Tile may Recover 1 Grit. Gain 15 XP for each Grit Recovered." },
    { name: "Never Gives Up", description: "While KO'd, at the start of each turn, roll a D6. On the roll of 5 or 6, Heal D6 Wounds/Sanity (any mix) and place your model back on the board." },
    { name: "Justice Never Sleeps", description: "", bonus: "+1 Initiative and +1 Max Grit" },
    { name: "Judge, Jury and Executioner", description: "Use 1 Grit to make all of your Attacks get Critical Hits on rolls of 5 or 6 until the end of the turn." },
  ],
];
