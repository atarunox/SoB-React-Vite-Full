// Trait cards of the three 2025 Mission Packs, read off Bryan's scans of 31 December 2026. stats: see traitStats.js.
export const MISSION_PACK_TRAITS = {
  'Cobarri Headhunters': [
    { name: 'Trophy Collectors', text: 'When a Hero takes 5 or more Wounds from Cobarri Headhunter Melee Attacks in a Turn, that Hero must also discard an Item or Side Bag Token, stolen as a trophy.\nAt the end of the Fight, every Hero that is not KO\'d may take back anything stolen from them on the D6 roll of 4+ each.' },
    { name: 'Treetop Hunters', text: 'Blowguns - At the start of each of its Activations, makes a free Ranged Attack at a Random Hero within Range: Range 8, Shots 1, Damage D6. A Hero wounded by this also gains a Poison marker.', stats: { xp: 5 }, ranged: { range: 8, shots: 1, damage: 'D6' } },
    { name: 'Bladed Shields', text: 'Whenever an adjacent Hero assigns a Hit to a Cobarri Headhunter and it does no damage to them, that Hero takes 2 Wounds, ignoring Defense.' },
    { name: 'Ruthless Hiss', text: 'When rolling Defense against Cobarri Headhunter Attacks, Hero Defense rolls of 1 add +2 Damage to that Hit.' },
    { name: 'Cold Dead Eyes', text: 'Each Cobarri Headhunter has Fear (4) that only applies to the Hero it is currently targeting.\nFear (4) - A Hero starting their Activation adjacent takes 4 Horror Hits.' },
  ],
  'Prometheon Defenders': [
    { name: '4th Dimensional Tactics', text: 'When targeting a Hero that has already Activated this Turn, the target is -1 Defense.\nWhen targeting a Hero that has NOT Activated yet this Turn, if the target is Wounded by Prometheon Defenders this Activation, that Hero is -1 on their To Hit rolls this Turn.', stats: { xp: 5 } },
    { name: 'Archive Defenders', text: 'Prometheon Defender Attacks are +1 Damage for each Archive marker on the Depth Track.\nTheir To Hit rolls of 6+ also add an Archive marker to the Depth Track if the target is wounded by the Hit.' },
    { name: 'Dark Stone Eye', text: 'Stunning Dark Stone Radiation (1) - Any Hero that ends their Move adjacent to this Enemy takes 1 Corruption Hit. If the Willpower save for this is failed, also gain a Stunned marker.' },
    { name: 'Fusion Staff Cores', text: 'Burning Blast - The Prometheus Staff ability is now 2 Peril Die Damage.', stats: { set: { rangedDamage: '2 Peril' } } },
    { name: 'Ancient Guard', text: 'Just before this Enemy Group Activates each Turn, all Heroes adjacent to one or more Prometheon Defenders are immediately Bounced once (like a Bomb). If this would move the Hero into a space with an Enemy, that Hero gains a Bleeding marker.' },
  ],
  'Monarchy Iron Swords': [
    { name: 'Kharkadon Pistols', text: 'Kharkadon Pistol - At the start of its Activation, makes a free Ranged Attack at a Random Hero: Range 8, Shots 2, Damage D8.', ranged: { range: 8, shots: 2, damage: 'D8' } },
    { name: 'Heavy Nortook Furs', text: 'Endurance (3) - May not take more than 3 Wounds per Hit (any extra Damage is wasted).', stats: { xp: 5 } },
    { name: 'Warmongers', text: 'At the end of each Turn of the Fight, Heals 2 Wounds, and gains +1 Combat for the rest of the Fight.', stats: { xp: 5 } },
    { name: 'Aristocracy', text: 'Whenever you kill a Monarchy Iron Sword, draw a Loot card.\n+1 Initiative, and the Ironmark Blades ability now causes all Combat Hits to count as 2 Combat Hits each, while Melee To Hit rolls of 5+ now do +1 Damage and ignore Armor.', stats: { initiative: 1 } },
    { name: 'Cold Vengeance', text: 'Retribution (1) - Whenever an adjacent Hero assigns a Hit to this Enemy, it deals 1 basic Hit back to that Hero (1 Damage).' },
  ],
};
