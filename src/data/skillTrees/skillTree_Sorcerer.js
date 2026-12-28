// Read off the printed Upgrade Chart in Bryan's scans. Columns: Elemental Mastery, Relic Guardian, Dragon Kin, Void Lore.
export default [
  [
    { name: "Conjuring", description: "New Elemental Magik Spell." },
    { name: "Arcane Wonder", description: "Start each Adventure with +2 Arcane Powder tokens in your Roku Demon Bag.", bonus: "+1 Lore" },
    { name: "Iron Skin", description: "You are immune to Bleeding and Burning markers.", bonus: "Armor 6+ and +1 Strength" },
    { name: "Counter Spell", description: "Once per turn, spend 2 Mana to fully cancel the effects of an Enemy Spell on the D6 roll of 4+.", bonus: "+1 Mana" },
  ],
  [
    { name: "Incantations", description: "New Elemental Magik Spell.", bonus: "+1 Mana" },
    { name: "Keeper of the Vault", description: "You gain +1 Health for each Artifact you carry (max +6).", bonus: "+1 Cunning" },
    { name: "Smell of Blood", description: "", bonus: "Melee To Hit 4+" },
    { name: "Ancient Rivalry", description: "Your Attacks are +1 Damage against Void Enemies. Once per turn, you may force an Enemy to Re-roll one of their To Hit rolls against you." },
  ],
  [
    { name: "Elemental Wrath", description: "Your Elemental Blast now only costs 1 Mana and is +1 Shot (or +2 if Hero Level 6 or higher).", bonus: "+1 Spirit" },
    { name: "Bound Demon", description: "Choose an Artifact to bind a Demon into. It may never be lost, sold, or discarded. At the start of each Adventure, draw a Random Spell from a chosen Element for it. Discard this Spell during the Adventure to cast it for free, without a Casting Roll." },
    { name: "Dragon Rage", description: "Once per turn, you may Re-roll one of your Damage rolls for a Combat Hit.", bonus: "+1 Initiative" },
    { name: "War Caster", description: "New Elemental Magik Spell.", bonus: "+1 Mana" },
  ],
  [
    { name: "Master of Magik", description: "Once per Adventure, Cast one of your Spells without paying Mana or making a Casting Roll. This may be used to cast the same Spell a second time in the same turn." },
    { name: "Vault of Kage", description: "At the start of each Adventure, draw an Artifact from a Random World to use for this Adventure. You may not trade or sell it and it has no weight. Discard it at the end of the Adventure." },
    { name: "Savage Ferocity", description: "You are +2 Combat for each open hand you currently have.", bonus: "+1 Strength" },
    { name: "Fifth Element", description: "You are +2 Health for each different Mutation you have. When rolling on the Mutation Chart, you may choose one of the dice to Re-roll." },
  ],
];
