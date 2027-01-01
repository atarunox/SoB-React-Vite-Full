// Read off the printed chart in Bryan's Temple of Shadows book (1 January 2027). Columns: Warfare, Defender, Loyalty, Veteran.
export default [
  [
    {"name": "Rifle Butt", "description": "While you have any two-handed Gun equipped, you are +2 Combat.", "bonus": "+1 Initiative"},
    {"name": "Team Defense", "description": "Every other Hero adjacent to you may Re-roll one of their Defense rolls per turn. If this Re-rolled Defense is successful, you gain 5 XP."},
    {"name": "Stand Firm", "description": "Once per Adventure, cancel a Darkness card. Gain 10 XP."},
    {"name": "Survivor", "description": "Once per turn, add +1 to all of your Armor rolls just made."},
  ],
  [
    {"name": "Double Shot (Rifle)", "description": "Once per turn, when you kill an Enemy with a Rifle, you gain +1 Shot with that Rifle."},
    {"name": "Armed to the Teeth", "description": "For each Gun and Hand Weapon you are carrying, gain +2 Health (max +10).", "bonus": "+1 Strength"},
    {"name": "See it Through", "description": "Whenever a Growing Dread card is drawn, Recover a Grit.", "bonus": "+1 Spirit"},
    {"name": "Deflect", "description": "Once per turn, you may force an adjacent Enemy to Re-roll one of its To Hit rolls against you."},
  ],
  [
    {"name": "Banzai!", "description": "Once per Fight, use 1 Grit to gain +D6 Move, ignore Escape tests, and all of your Combat Hits are +2 Damage until the end of the turn.", "bonus": "+1 Initiative"},
    {"name": "Sacrifice", "description": "Once per turn, take D6 Wounds, ignoring Defense, to prevent all Damage that another Hero within 2 spaces would take from a single source. Gain 20 XP."},
    {"name": "Revenge", "description": "Whenever another Hero or Ally is KO'd, Recover a Grit and you are +1 Combat/Shot (choose) during your next Activation.", "bonus": "+1 Max Grit"},
    {"name": "Tough as Nails", "description": "Increase the Armor value by 1 of any Armor you have equipped. Armor 5+ becomes Armor 4+ (max Armor 3+)."},
  ],
  [
    {"name": "Expert Gunner", "description": "You may use the D8 when rolling to hit for all of your Ranged To Hit rolls.", "bonus": "+1 Initiative"},
    {"name": "Never Say Die", "description": "Once per Adventure, at the start of a turn, you may automatically Recover from being KO'd, as long as there are no Enemies adjacent to you. Roll to Heal as normal, but do not roll for Injury or Madness."},
    {"name": "Nobody Left Behind", "description": "Use 2 Grit to Recover another KO'd Hero adjacent to you, even if there are Enemies on the same Map Tile. Gain 25 XP and that Hero may roll 3 dice for Injury/Madness, discarding the lowest die."},
    {"name": "Last Man Standing", "description": "", "bonus": "Defense 3+"},
  ],
];
