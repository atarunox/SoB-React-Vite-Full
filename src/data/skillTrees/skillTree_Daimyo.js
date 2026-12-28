// Read off the printed Upgrade Chart in Bryan's scans. Columns: Art of War, Command, Followers, Samurai Lord.
export default [
  [
    { name: "First Blood", description: "Whenever you do Damage to a previously unwounded Enemy, gain +5 XP.", bonus: "+1 Initiative" },
    { name: "Survey the Field", description: "At the start of every Fight, Recover 1 Grit." },
    { name: "Inspiring Figure", description: "All Allies in the Hero Party are +1 Health and +1 Sanity.", bonus: "+1 Lore" },
    { name: "Battle Plan", description: "New Samurai Battle Tactic.", bonus: "+1 Luck" },
  ],
  [
    { name: "Know Thy Enemy", description: "At the start of each turn during a Fight, roll a D6. You may choose all Enemies with Initiative above the roll, or below it, to be -1 Defense until the end of the turn." },
    { name: "Standing Army", description: "All Allies only cost you half price to Hire (rounding up to the nearest $5). Once per Travel, you may force one Travel Hazard to be Re-rolled." },
    { name: "Training Drills", description: "Once per turn, you may Re-roll an Ally's roll on the Exploration Chart when using their 'Check it Out' Ability." },
    { name: "Tribute", description: "At the start of each Town Stay, you gain $50 x your Hero Level.", bonus: "+1 Max Fury" },
  ],
  [
    { name: "Battle Charge", description: "Once per Fight, use 4 Fury to give all Heroes and Allies on your Map Tile +1 Combat during their next Activation. You may not gain any more Fury until the end of the turn." },
    { name: "Ruthless Volley", description: "You, and all Allies in the Hero Party, may add +1 Shot to any Gun or Bow used." },
    { name: "Direction", description: "You may use your Grit on dice rolled by any Ally in the Hero Party, as though you had rolled the dice." },
    { name: "Veteran", description: "New Samurai Battle Tactic.", bonus: "+1 Initiative" },
  ],
  [
    { name: "Unmatched", description: "Choose 2 of the following: Defense 3+, Willpower 3+, Ranged To Hit 3+, Melee To Hit 3+. The app does not change these numbers for you." },
    { name: "Supply Chain", description: "At the start of every Fight, gain 1 of the following Side Bag Tokens for free: Bandages, Sake, Fire Sake, or Bomb." },
    { name: "Legendary Leader", description: "Armored Ashigaru in the Hero Party are now Defense 3+ and Willpower 3+.", bonus: "+1 Combat" },
    { name: "Battlemaster", description: "At the start of each Adventure, draw 2 new Samurai Battle Tactics, for use only during this Adventure. Discard them at the end of the Adventure.", bonus: "+1 Max Fury" },
  ],
];
