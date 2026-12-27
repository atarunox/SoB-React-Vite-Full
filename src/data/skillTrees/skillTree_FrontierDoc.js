// Read off the printed Upgrade Chart in Bryan's scans. Columns: Healing, Science, Field Work, Research.
const tree = [
  [
    { name: "Triage", description: "Whenever you Heal Wounds from another Hero, Recover a Grit on the D6 roll of 4+.", bonus: "+1 Max Grit" },
    { name: "Ingenuity", description: "Once per turn, when you use the effects of a Side Bag Token, you may use 1 Grit to roll a D6. On the roll of 4+, do not discard the Side Bag Token." },
    { name: "Antidote", description: "Use 1 Grit to let every Hero on your Map Tile choose: discard all Poison markers, or discard 1 Corruption Point on the D6 roll of 4+.", bonus: "+1 Lore" },
    { name: "Dissection", description: "Once per turn, when you kill an Enemy with a Combat Hit, Recover a Grit on the D6 roll of 4+.", bonus: "+3 Sanity" },
  ],
  [
    { name: "Treatment", description: "You now gain 10 XP (instead of 5) for each Wound Healed from another Hero. Also, once per turn, you may remove 1 status effect marker (Burning, Poison, etc) from yourself or an adjacent Hero." },
    { name: "Chemistry", description: "Use 1 Grit and discard any 2 different Side Bag Tokens to create a Dynamite Token.", bonus: "+1 Max Grit" },
    { name: "Hold Them Down", description: "", bonus: "+1 Combat and +1 Strength" },
    { name: "Careful Study", description: "You are +1 on Defense rolls against Hits from Enemy Types you have encountered before (make note of Enemy Types encountered).", bonus: "+1 Agility" },
  ],
  [
    { name: "Dispassionate", description: "You are immune to the Enemy abilities Fear and Terror.", bonus: "+1 Combat" },
    { name: "Tinkerer", description: "Use 2 Grit to add the following Upgrade to an Item you are carrying: Gadget (requires 1 Upgrade Slot). The Item gains Keyword Tech and grants +1 Health (or +1 Damage if a Hand Weapon or Gun)." },
    { name: "Do No Harm", description: "There is no longer a penalty for a 1 result when using Field Surgery.", bonus: "+1 Luck" },
    { name: "Anatomy", description: "You get Critical Hits on To Hit rolls of 5+ against Enemy Types you have encountered before (make note of Enemy Types encountered).", bonus: "+1 Lore" },
  ],
  [
    { name: "Heal Thy Self", description: "You automatically Heal 2 Wounds at the start of every turn. You may also use Field Surgery on yourself now.", bonus: "+1 Strength" },
    { name: "Gadgeteer", description: "Once per Fight, you may add a number of Damage to one of your Hits equal to the number of Tech Items you currently carry (max +10).", bonus: "+1 Cunning" },
    { name: "Explorer", description: "While in an OtherWorld, you roll 1 extra die on all Skill tests and, at the start of your Activation each turn, you Recover a Grit on the D6 roll of 4+.", bonus: "+1 Max Grit" },
    { name: "Conclusions", description: "", bonus: "+1 Cunning and +1 Initiative and Defense 4+" },
  ],
];
export default tree;
