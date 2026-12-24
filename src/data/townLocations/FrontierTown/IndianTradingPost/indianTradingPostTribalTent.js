// Indian Trading Post — Tribal Tent (Tribal or Scout Heroes Only).
// keywords:['restricted:tribalorscout'] drives the shop gate in TownTab (canUseTribalTent).
const R = ['restricted:tribalorscout'];
export default [
  // ---- Bows (all: +1 Initiative while equipped; Critical Hits on 5 or 6) ----
  {
    id: 'itp_indian_bow', name: 'Indian Bow', type: 'Gear', slot: 'Bow',
    cost: { gold: 400 }, upgradeSlots: 2, tags: ['Gear', 'Bow', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Range 8, Shots 1.', '+1 Initiative while equipped. Critical Hits on 5 or 6.'],
  },
  {
    id: 'itp_scouts_bow', name: "Scout's Bow", type: 'Gear', slot: 'Bow',
    cost: { gold: 1200 }, upgradeSlots: 2, tags: ['Gear', 'Bow', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Range 5, Shots 2.', '+1 Initiative while equipped. Critical Hits on 5 or 6.'],
  },
  {
    id: 'itp_long_bow', name: 'Long Bow', type: 'Gear', slot: 'Bow',
    cost: { gold: 2400 }, upgradeSlots: 2, tags: ['Gear', 'Bow', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Range 10, Shots 1. Critical Hit on 4, 5, or 6.', '+1 Initiative while equipped.'],
  },
  {
    id: 'itp_war_bow', name: 'War Bow', type: 'Gear', slot: 'Bow',
    cost: { gold: 3800 }, upgradeSlots: 2, tags: ['Gear', 'Bow', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Range 8, Shots 3.', '+1 Initiative while equipped. Critical Hits on 5 or 6.'],
  },
  {
    id: 'itp_spirit_bow', name: 'Spirit Bow', type: 'Gear', slot: 'Bow',
    cost: { gold: 5400 }, upgradeSlots: 2, tags: ['Gear', 'Bow', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Range 10, Shots equal to your Spirit.', '+1 Initiative while equipped. Critical Hits on 5 or 6.'],
  },
  // ---- Tribal Arrows (Ammo; discard up to 1 per Bow Hit for an extra effect; carry up to 12) ----
  {
    id: 'itp_arrow_dark_stone', name: 'Dark Stone Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 25 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard per Bow Hit: +D3 Damage.'],
  },
  {
    id: 'itp_arrow_hunting', name: 'Hunting Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 25 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard per Bow Hit: +3 Damage to a Beast Enemy.'],
  },
  {
    id: 'itp_arrow_spirit', name: 'Spirit Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 25 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard per Bow Hit: +3 Damage to a Void Enemy.'],
  },
  {
    id: 'itp_arrow_blessed', name: 'Blessed Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 25 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard per Bow Hit: +3 Damage to a Demon Enemy.'],
  },
  {
    id: 'itp_arrow_eagle_feather', name: 'Eagle Feather Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 50 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard on a Critical Hit: gain +2 Shots with the Bow.'],
  },
  {
    id: 'itp_arrow_blood', name: 'Blood Arrow', type: 'Gear', slot: 'Ammo',
    cost: { gold: 100 }, upgradeSlots: 0, tags: ['Gear', 'Ammo', 'Tribal', 'Arrow'], keywords: R,
    restrictions: ['Tribal or Scout Only'], effects: ['Discard per Bow Hit: this Hit ignores Cover and Tough.'],
  },
  // ---- Tribal Tent gear ----
  {
    id: 'itp_snake_skin_belt', name: 'Snake Skin Belt', type: 'Gear', slot: 'Belt',
    cost: { gold: 650 }, upgradeSlots: 2, tags: ['Gear', 'Clothing', 'Belt'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Once per Adventure, transfer a single Enemy Hit you have just taken onto another model adjacent to you.'],
  },
  {
    id: 'itp_cavalry_jacket', name: 'Cavalry Jacket', type: 'Gear', slot: 'Coat',
    cost: { gold: 2750 }, upgradeSlots: 1, tags: ['Gear', 'Clothing', 'Coat'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['You may now Recover a Grit on a Move roll of 6.'],
  },
  {
    id: 'itp_scout_bag', name: 'Scout Bag', type: 'Gear', slot: 'Container',
    cost: { gold: 2000 }, upgradeSlots: 0, tags: ['Gear', 'Container'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Carry an extra 2 Weight of Items in the Scout Bag. Items may not be Equipped while carried in the Scout Bag.'],
  },
  {
    id: 'itp_medicine_bag', name: 'Medicine Bag', type: 'Gear', slot: 'Medical',
    cost: { gold: 3200 }, upgradeSlots: 0, tags: ['Gear', 'Medical', 'Tribal'], keywords: R,
    restrictions: ['Tribal or Scout Only'],
    effects: ['Once per Adventure, Heal 3D6 Health/Sanity (any mix) spread between yourself and any other adjacent Heroes.'],
  },
];
