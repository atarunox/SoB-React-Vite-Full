// Read off the printed Upgrade Chart in Bryan's scans. Columns: Warfare, Chivalry, Piety, Camelot.
export default [
  [
    { name: "Shield Deflect", description: "Whenever your Shield's Cover save prevents an Enemy's Hit, you may do 1 Wound, ignoring Defense, to an adjacent Enemy." },
    { name: "Selfless", description: "Once per turn, use 1 Honor to transfer up to 4 Wounds from another Hero on your Map Tile to yourself. These may not be prevented. Gain 10 XP for each.", bonus: "+1 Honor" },
    { name: "Pure of Heart", description: "Whenever you would take a Corruption Point, prevent it on the D6 roll of 5+. Start each Adventure with 1 extra Grit.", bonus: "+1 Max Grit" },
    { name: "Arthur's Library", description: "Whenever you draw a new Quest, it comes into play with 1 Quest marker on it.", bonus: "+1 Lore" },
  ],
  [
    { name: "Clash of Swords", description: "For each of your missed Melee To Hit rolls on an Attack, you may add +2 Damage to one of your Hits.", bonus: "+1 Move" },
    { name: "Avenger", description: "You are +1 Combat for every 6 Wounds you have currently taken (max +3).", bonus: "+3 Health" },
    { name: "Devout", description: "You gain Keyword Holy. If you already are Holy, you gain +1 Honor. Once per turn, spend 1 Honor to add +3 Damage to one of your Hits against an Undead or Demon Enemy." },
    { name: "Merlin's Magik", description: "At the start of each Adventure, gain 1 Merlin's Powder Side Bag Token. Once per Adventure, Heal a total of 2D6 Wounds/Sanity (any mix) from Heroes on your Map Tile." },
  ],
  [
    { name: "Tournament Champion", description: "", bonus: "Melee To Hit 3+" },
    { name: "Nobility", description: "Once per Fight, at the end of your Activation, use 3 Honor to Activate again." },
    { name: "Crusader", description: "Whenever you kill an Enemy, you may move up to 2 spaces, ignoring Escape tests, and gain +1 Combat/Shot for this Attack (Limit +3).", bonus: "+1 Max Grit" },
    { name: "Gift From the Lady of the Lake", description: "Choose a Blade Hand Weapon you are carrying to become a Personal Item (you must name it). It gains +1 Combat and Critical Hits on 5+." },
  ],
  [
    { name: "Slice Through", description: "Your Melee To Hit rolls of 8+ triple the Damage roll. When you kill an Enemy with a Combat Hit, you may cause a free Combat Hit on an Enemy adjacent to that target." },
    { name: "Coat of Arms", description: "Draw 2 extra Heraldry cards and choose one to take on as a second Heraldry.", bonus: "+2 Honor" },
    { name: "Dark Stone Templar", description: "You may now use Tech and Guns. Your Hand Weapons and Guns/Bows are +1 Combat or +1 Shot for each Dark Stone icon they have.", bonus: "+2 Corruption Resistance" },
    { name: "Knight of the Round Table", description: "When you complete a Quest, gain D6 x $500.", bonus: "+1 Combat and Willpower 3+" },
  ],
];
