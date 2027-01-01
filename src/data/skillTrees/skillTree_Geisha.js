// Read off the printed chart in Bryan's Temple of Shadows book (1 January 2027). Columns: Graceful, Beauty, Theater, Ruthless.
export default [
  [
    {"name": "Twirl", "description": "While you have a Parasol equipped, you may Re-roll one of your Melee To Hit rolls each turn.", "bonus": "+1 Agility"},
    {"name": "Smile", "description": "When using Reassuring Touch, you may now Heal all adjacent Heroes.", "bonus": "+2 Health"},
    {"name": "Misdirect", "description": "Once per turn, use 1 Grit to Re-roll any number of Enemy To Hit rolls just rolled against a single Hero on your Map Tile.", "bonus": "+1 Cunning"},
    {"name": "Crush", "description": "Adjacent Enemies may not Heal Wounds. At the end of your Activation, you may remove 1 adjacent Corpse Token from the board. Gain 10 XP."},
  ],
  [
    {"name": "Awareness", "description": "Once per turn, use 1 Grit to cancel the effects of a single Scavenge card just drawn. Gain 10 XP. You may also roll an extra die for Scavenging."},
    {"name": "Unassuming", "description": "When rolling on a Town Location Event Chart, you may roll 3D6 and discard the lowest single die.", "bonus": "+1 Cunning"},
    {"name": "Pyrotechnics", "description": "Once per Fight, use 1 Grit to immediately gain and throw a Bomb Token as a Free Attack."},
    {"name": "Deep Slice", "description": "When using your Hidden Dagger, it does D3 Wounds instead of only 1."},
  ],
  [
    {"name": "Dance", "description": "You automatically pass all Escape tests and may move through other models.", "bonus": "+1 Agility"},
    {"name": "Humble Bow", "description": "At the start of each turn, during a Fight, Recover a Grit on the D6 roll of 4+.", "bonus": "+1 Max Grit"},
    {"name": "Fast Hands", "description": "You may now make up to 2 Free Attacks per turn. These are still limited by their Once per restrictions.", "bonus": "+1 Initiative"},
    {"name": "Sabotage", "description": "Once per Fight, at the start of a turn, use 1 Grit to choose a single Enemy model that is Large size or smaller. Select one Ability on its Enemy Record Sheet. Until the end of the turn, that model loses the chosen Ability."},
  ],
  [
    {"name": "Flashing Steel", "description": "Gain +1 Combat for each one-handed Item you have equipped (or +2 for a Parasol)."},
    {"name": "Stunning Beauty", "description": "All Enemies adjacent to you are -1 Defense.", "bonus": "+1 Strength"},
    {"name": "Elegant Performance", "description": "Any Enemy targeting you is -1 Combat/Shot (minimum of 1).", "bonus": "+1 Combat"},
    {"name": "Eviscerate", "description": "Free Attack (Once per Turn): Use 2 Grit to do D6 Wounds, ignoring Defense, to each Enemy adjacent to you.", "bonus": "+1 Max Grit"},
  ],
];
