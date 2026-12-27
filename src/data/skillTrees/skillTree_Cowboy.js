// Read off the printed Upgrade Chart in Bryan's scans. Columns: On the Range, Thrill-Seeker, Fisticuffs, Show-Off.
const tree = [
  [
    { name: "Living off the Land", description: "You gain double XP from Scavenge cards and may roll one extra die when Scavenging. Also, for each Scavenge card drawn, Heal 1 Wound or Sanity." },
    { name: "Living on the Edge", description: "While you are at half or less of either your Health or Sanity, your Rough Rider ability triggers on 3+ instead (or 2+ if both)." },
    { name: "Take a Swing", description: "Once per turn, use 1 Grit to make a Melee Attack using your Basic Combat (no Items), in addition to your normal Ranged Attack." },
    { name: "Fancy Roping", description: "Any time you Rope an Enemy with the Lasso, gain 10 XP, and Recover a Grit on the D6 roll of 4+.", bonus: "+1 Initiative" },
  ],
  [
    { name: "Frontier Rivals", description: "You are now +1 Damage on all Attacks vs Tribal, Outlaw, or Beast Enemies, and gain +25 XP for each you kill.", bonus: "+1 Max Grit" },
    { name: "Brash Heroics", description: "Once per Fight, use 1 Grit to do D6 Wounds, ignoring Defense, to both yourself and one adjacent Enemy.", bonus: "+3 Health" },
    { name: "Bar Fight Vet", description: "", bonus: "+1 Combat and +1 Strength and +1 Move" },
    { name: "Fast Return", description: "You may now use the Lasso up to twice per Fight, but only one Enemy may be Roped at a time.", bonus: "+1 Agility" },
  ],
  [
    { name: "Close Companion", description: "While you have a Transport Animal (it must be named), you are Willpower 3+." },
    { name: "The Deadlier the Better", description: "", bonus: "+1 Max Grit and +1 Strength" },
    { name: "Sucker Punch", description: "Once per turn, use 1 Grit to use your Strength value (instead of rolling) as Damage for a Combat Hit.", bonus: "+1 Max Grit" },
    { name: "Shake it Off", description: "At the end of any turn while KO'd, use 2 Grit to Recover without rolling for Injury/Madness. Heal 2D6 (any mix) as normal.", bonus: "+1 Strength" },
  ],
  [
    { name: "Wilderness Mastered", description: "While you have 4 or more Clothing Items Equipped (including a Hat), you are Defense 3+." },
    { name: "“Who Wants to Live Forever?”", description: "You gain +2 Shots with a one-handed Gun or +2 Combat (you choose), during your Activation, for every Horror Hit you took from Fear, Terror, or Unspeakable Terror this turn (max +3)." },
    { name: "Pale Rider", description: "You may now use your Rough Rider ability to Recover Grit as long as you only have 0 or 1 Grit at the start of the turn, and it may be used even while KO'd." },
    { name: "“Giddy-Up!”", description: "Once per Fight, use 1 Grit to Mount an adjacent, Large or bigger Enemy (sharing its full base). While Mounted, you may not be targeted by that Enemy and the Enemy is -1 Defense. At the end of each turn, pass a Strength 6+ test (gaining 25 XP) or dismount to an adjacent, empty space." },
  ],
];
export default tree;
