// Read off the printed Upgrade Chart in Bryan's scans (31 December 2026). Columns: Warfare, Hunting, Prowess, Animal Spirit.
export default [
  [
    { name: "Overpower", description: "While your Strength value is higher than an Attacking Enemy's Defense value, you take 1 less Damage from that Enemy's Combat Hits (minimum 1)." },
    { name: "Jungle Hunter", description: "Your Attacks are +1 Damage against Beast and Serpentmen Enemies. During the first turn of an Ambush, you are +2 Initiative." },
    { name: "Prepared", description: "Gain 1 free Bandages or Tonic at the start of each Adventure. During the first turn of an Ambush, you are +1 Initiative.", bonus: "+2 Side Bag Token Capacity" },
    { name: "Animal Call", description: "Any time you roll a natural 8 on any D8, you may Recover a Grit.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Shield Swipe", description: "While you have a Shield equipped, you are +1 Combat." },
    { name: "Tracking the Beast", description: "You may add +1 to any Endurance value Enemies have during your Attacks.", bonus: "+1 Cunning" },
    { name: "Aztec War Party", description: "All Aztec Heroes are +2 Health and +2 Sanity. All Jaguar Warrior Heroes (including Eagle Warriors) may use their Chimalli Round Shield twice each Turn." },
    { name: "Diving Attack", description: "Once per Fight, choose one Enemy you just ended your Move adjacent to. Until the end of the turn, you are +1 on any To Hit rolls you assign to that model." },
  ],
  [
    { name: "Aztec Fury", description: "Once per Turn, use 1 Grit to add +D6 Damage to one of your Combat Hits. This Hit may ignore any Endurance ability of the target.", bonus: "+1 Strength" },
    { name: "Big Hunt", description: "You are +1 Combat for each adjacent Large Enemy, +2 Combat for each adjacent XL Enemy, and +3 Combat for each adjacent XXL or bigger Enemy." },
    { name: "Darting Move", description: "Whenever you have a Move of 6 or higher, until the end of the Turn, all Enemies need to roll 1 higher than normal To Hit you (max 6+ needed)." },
    { name: "Bare Your Teeth", description: "Once per Fight, when you kill an Enemy, cancel a Darkness or Growing Dread card on the D6 roll of 4+.", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Pouncing Leap", description: "At any time during your Activation, use 1 Grit to immediately move a number of spaces up to your Strength, ignoring all models, Barriers, and Pits during this move.", bonus: "+1 Combat" },
    { name: "Elite Training", description: "You may now use Grit and abilities to Re-roll your To Hit rolls, even if already Re-rolled.", bonus: "Melee To Hit 3+" },
    { name: "Expert Aim", description: "Your Ranged Critical Hits ignore Armor.", bonus: "Ranged To Hit 3+" },
    { name: "Swooping Cuts", description: "Free Attack (Once per Fight): During your move, whenever you move diagonally between two Enemies, do D6 Wounds to each of them, ignoring Defense (limit once per model for this Attack)." },
  ],
];
