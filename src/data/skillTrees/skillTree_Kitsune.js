// Read off the printed chart in Bryan's Temple of Shadows book (1 January 2027). Columns: Watcher, Guardian, Fighter, Deceiver.
export default [
  [
    {"name": "Foretell", "description": "Whenever one or more Threat cards are drawn, every Hero on your Map Tile may Recover a Grit on the D6 roll of 5+ each."},
    {"name": "Nature's Touch", "description": "Once per turn, use 1 Grit to Heal D3 Wounds from each Hero on your Map Tile."},
    {"name": "Animal Reflexes", "description": "You are +2 Initiative during the first turn of any Ambush Attack.", "bonus": "+1 Initiative"},
    {"name": "Shift", "description": "Once per turn, when an Enemy rolls a natural 1 To Hit against you, you may cause that roll to instead Hit another Enemy adjacent to you, ignoring Defense."},
  ],
  [
    {"name": "In Time of Need", "description": "Whenever a Darkness card is drawn, every Hero on your Map Tile may Heal D3 Wounds/Sanity (any mix)."},
    {"name": "Resistance", "description": "", "bonus": "Spirit Armor 5+ and +2 Corruption Resistance"},
    {"name": "Battle Spirit", "description": "", "bonus": "+1 Combat and +1 Strength"},
    {"name": "Manipulate", "description": "Once per Adventure / Travel / Town Stay, use 1 Grit to force any chart roll to be Re-rolled.", "bonus": "+1 Cunning"},
  ],
  [
    {"name": "Force of Good", "description": "Whenever the Hero Party marker moves onto a Growing Dread or Blood Spatter space of the Depth Track, Recover a Grit.", "bonus": "+1 Max Grit"},
    {"name": "Furry Protector", "description": "You may use your Grit to Re-roll any number of dice for another Hero's Defense rolls just made. When using Grit to Re-roll Defense rolls, add +1 to the dice."},
    {"name": "Flurry of Blows", "description": "When using Grit to Re-roll your To Hit rolls, add +1 to the rolls."},
    {"name": "Obscure", "description": "Once per turn, when a card is drawn, use 1 Grit to place that card on the bottom of the deck and draw again. Gain 10 XP."},
  ],
  [
    {"name": "Interfere", "description": "Use 2 Grit to cancel a Darkness or Growing Dread card. Gain 20 XP.", "bonus": "+1 Max Grit"},
    {"name": "Defining Moment", "description": "Once per Adventure, Ready all of your other Once per Items and Abilities currently exhausted (does not Ready Defining Moment)."},
    {"name": "Mythic Warrior", "description": "", "bonus": "Melee To Hit 3+"},
    {"name": "Blur", "description": "Once per Fight, use 2 Grit at the end of your Activation to immediately Activate again.", "bonus": "+1 Max Grit"},
  ],
];
