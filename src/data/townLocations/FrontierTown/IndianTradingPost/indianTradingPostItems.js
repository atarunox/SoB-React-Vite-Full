// Indian Trading Post — Purchase Items & Dark Stone Paint Glyphs.
export default [
  {
    id: 'itp_indian_hatchet', name: 'Indian Hatchet', type: 'Gear', slot: 'Hand Weapon',
    cost: { gold: 750 }, upgradeSlots: 2, tags: ['Gear', 'Hand Weapon', 'Tribal'],
    restrictions: ['Tribal, Traveler, or Frontier Only'],
    effects: ['Your Combat Hits are +1 Damage.'],
  },
  {
    id: 'itp_feathered_hatchet', name: 'Feathered Hatchet', type: 'Gear', slot: 'Hand Weapon',
    cost: { gold: 2250 }, upgradeSlots: 1, tags: ['Gear', 'Hand Weapon', 'Tribal'],
    restrictions: ['Tribal, Traveler, or Frontier Only'],
    effects: ['+1 Combat and your Combat Hits are +1 Damage.'],
  },
  {
    id: 'itp_throwing_hatchet', name: 'Throwing Hatchet', type: 'Gear', slot: 'Hatchet',
    cost: { gold: 100 }, upgradeSlots: 0, tags: ['Gear', 'Tribal', 'Tokens'],
    effects: ['Gain 1 Hatchet Token.'],
  },
  {
    id: 'itp_glyph_of_the_buffalo', name: 'Glyph of the Buffalo', type: 'Gear', slot: 'Upgrade',
    cost: { gold: 200, darkStone: 2 }, upgradeSlots: 0, tags: ['Upgrade', 'Rune', 'Tribal'],
    restrictions: ['Requires open Upgrade Slot'],
    effects: ['Attach to any Item.', 'Once per Adventure, until the end of the turn, you may move through other models (not Large or bigger), displacing them into the space you just left, and automatically passing any Escape tests.'],
  },
  {
    id: 'itp_war_glyph', name: 'War Glyph', type: 'Gear', slot: 'Upgrade',
    cost: { gold: 500, darkStone: 5 }, upgradeSlots: 0, tags: ['Upgrade', 'Rune', 'Tribal'],
    restrictions: ['Requires 2 open Upgrade Slots', 'Limit 1'],
    effects: ['Attach to any Item. Limit 1.', 'Once per Adventure, gain +2 Combat until the end of the turn.'],
  },
  {
    id: 'itp_death_glyph', name: 'Death Glyph', type: 'Gear', slot: 'Upgrade',
    cost: { gold: 1000, darkStone: 6 }, upgradeSlots: 0, tags: ['Upgrade', 'Rune', 'Tribal'],
    restrictions: ['Requires open Upgrade Slot', 'Limit 1'],
    effects: ['Attach to any Item. Limit 1.', 'Once per Adventure/Town Stay, if you would be KO\u2019d or Killed, roll a D6 (may not re-roll with Grit). On a 4+, Heal up to 5 Health/Sanity (any mix) and avoid being KO\u2019d or Killed. If a 6 is rolled, also destroy the Item with this Upgrade.'],
  },
];
