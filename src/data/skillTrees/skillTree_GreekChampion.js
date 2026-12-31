// Read off the printed Upgrade Chart in Bryan's scans. Columns: Hero of Mankind, Warfare, Favored, Mythic Quest.
export default [
  [
    { name: "Make Your Own Luck", description: "Whenever you Recover a Grit, roll a D6. On 5+, also gain 1 Favor.", bonus: "+1 Luck" },
    { name: "Skilled Warrior", description: "Once per turn, you may Re-roll the Damage roll on one of your Combat or Ranged Hits." },
    { name: "A Watchful Eye", description: "You start each Adventure with D3 extra Favor.", bonus: "+1 Max Favor" },
    { name: "Hidden Support", description: "Whenever an Exploration Token is found with only 1 Door/Gate icon, gain 1 Starting Side Bag Token. Divine Blood now gives you a Revive on the D6 roll of 3+." },
  ],
  [
    { name: "Cunning Ruse", description: "Once per turn, use 2 Grit to cancel a Growing Dread or Darkness card. Whenever you use a Revive Token, every Hero Recovers a Grit.", bonus: "+1 Max Grit" },
    { name: "Shield Bash", description: "While you have a Shield equipped, you are +1 Combat and may use the D8 for one of your Melee To Hit rolls each Attack.", bonus: "+1 Strength" },
    { name: "Vested Interest", description: "At the start of each Adventure, you may draw 1 extra Gift of the Gods card from your Patron. This extra Gift slot refills at the start of the turn, as normal." },
    { name: "Wanderlust", description: "Whenever an Exploration Token is found, gain Favor equal to the number of Door/Gate icons on it. You gain an extra +10 XP for Looking Through Doors." },
  ],
  [
    { name: "Beholden to No One", description: "You may now use the Re-roll ability of Favor up to twice per turn. You may discard a Gift of the Gods card at any time to Recover a Grit." },
    { name: "Sword and Sandals", description: "", bonus: "+1 Combat and +2 Initiative" },
    { name: "Direct Influence", description: "Once per Adventure, use one Gift of the Gods card without paying its Favor cost. Once per Adventure, gain D6 Favor.", bonus: "+2 Max Favor" },
    { name: "Mythic Hunt", description: "Immediately draw 2 Loot cards when an XL or larger Enemy is defeated. Your Attacks are +1 Damage against XL or larger Enemies. You are +1 Shot with any Bow." },
  ],
  [
    { name: "Legacy of Prometheus", description: "Choose one Artifact that you carry from each World to ignore its weight. Each gives +1 Health and +1 Sanity while you carry it. You may change which Artifacts these are at any time.", bonus: "+2 Cunning" },
    { name: "Avatar of War", description: "Whenever you kill an Enemy with a Combat Hit, gain +1 Combat for this Attack. Once per turn, ignore an Enemy's Endurance for 1 of your Combat or Ranged Hits." },
    { name: "Champion of Olympus", description: "Draw another Patron: Greek Gods card as an additional Patron. At the start of each Adventure, also draw a Gift of the Gods card from this Patron (this Gift slot refills as normal)." },
    { name: "War of Gods", description: "Once during each Hero Level, when a Large or bigger Enemy is placed on the board, you may declare it a Champion of your Divine Nemesis. It gains your Hero Level in Combat/Shots and 10 times your Hero Level in Health. If defeated, draw 3 extra Loot and discard your Divine Nemesis. Draw a new one the next time you Level Up." },
  ],
];
