// Read off the printed Upgrade Chart in Bryan's scans. Columns: Muscle, Discipline, Protector, Champion.
export default [
  [
    { name: "Smash", description: "Your Melee To Hit rolls of 6+ now do +1 Damage.", bonus: "+1 Strength" },
    { name: "Concentration", description: "Once per turn, you may Re-roll one of your To Hit rolls. You may not be moved by Enemy Attacks or Abilities." },
    { name: "Eruption", description: "At the end of your Move, use 1 Grit to do 1 Wound to every adjacent model, ignoring Defense and Armor.", bonus: "+1 Max Grit" },
    { name: "Body Slam", description: "When Pushing an Enemy, you may move it back D3 spaces instead of only 1, and do D3 Wounds to it, ignoring Defense." },
  ],
  [
    { name: "Throw", description: "Free Attack (once per turn): use 1 Grit to choose an adjacent model that is Large size or smaller and move it up to D6 spaces, ignoring other models, Escape tests, and Barriers." },
    { name: "Meditation", description: "You may give up your normal Move during your Activation to Heal D3 Health/Sanity (any mix).", bonus: "+1 Spirit" },
    { name: "Roaring Challenge", description: "Use 1 Grit at the start of an Enemy Group's Activation to force all of those Enemies to change targets to you this turn. They are -1 on their To Hit rolls until the end of the turn." },
    { name: "Sumo's Fury", description: "You now use the rules for Fury and have Max Fury 2. Use 2 Fury to add +1 Damage to one of your Combat Hits.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Solid Mass", description: "You may always use your Defense, even against Hits that would normally ignore Defense.", bonus: "+5 Health" },
    { name: "Competitive Focus", description: "You may Activate before Enemies at your Initiative level.", bonus: "+1 Initiative" },
    { name: "Body Block", description: "Use 1 Grit to give yourself, and every adjacent Hero, Cover 5+ until the end of the turn.", bonus: "+1 Max Grit" },
    { name: "Pin", description: "Use 3 Fury to prevent an adjacent Enemy model, that is Large size or smaller, from Activating this turn. You may not gain Fury until the start of your next Activation.", bonus: "+1 Max Fury" },
  ],
  [
    { name: "Squeeze", description: "When you assign 2 or more non-Critical Combat Hits to a target, you may add all of the Damage together as a single Hit." },
    { name: "Determination", description: "", bonus: "Melee To Hit 3+" },
    { name: "Giant", description: "", bonus: "Defense 3+" },
    { name: "Destroy", description: "Use 4 Fury to double your Combat, including Meaty Hands, until the end of the turn. You may not gain Fury until the start of your next Activation.", bonus: "+1 Max Fury" },
  ],
];
