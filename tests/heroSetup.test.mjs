import test from 'node:test';
import assert from 'node:assert/strict';
import { capGains, permanentSkill } from '../src/utils/skillCap.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { healPatch, healingSources, parseHeal, rollAmount } from '../src/utils/healing.js';
import { addPersonal, drawPersonal, personalDeck, typedPersonal } from '../src/data/items/personalDecks.js';
import { grantStartingGear, startingGearFor } from '../src/data/items/startingGear.js';
import { HERO_CLASS_CARDS } from '../src/data/heroClassCards.js';

const stats = { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 6, Luck: 5 };
test('a full Skill sends the gain to another one', () => {
  assert.deepEqual(capGains({ stats }, { Lore: 1, Health: 3 }), { effects: { Health: 3 }, ready: false,
    over: [{ stat: 'Lore', extra: 1, options: ['Agility', 'Cunning', 'Spirit', 'Strength', 'Luck'] }] });
  assert.deepEqual(capGains({ stats }, { Lore: 1, Luck: 1 }, { Lore: 'Luck' }).ready, false, 'Luck is filled by the same reward');
  const ok = capGains({ stats }, { Lore: 1 }, { Lore: 'Luck' });
  assert.deepEqual([ok.effects, ok.ready], [{ Luck: 1 }, true]);
  assert.deepEqual(capGains({ stats }, { Luck: 2 }, { Luck: 'Agility' }).effects, { Luck: 1, Agility: 1 });
  assert.deepEqual(capGains({ stats }, { Spirit: 1 }).over, []);
  const full = Object.fromEntries(Object.keys(stats).map((k) => [k, 6]));
  assert.deepEqual([capGains({ stats: full }, { Lore: 1 }).effects, capGains({ stats: full }, { Lore: 1 }).ready], [{}, true]);
});
test('swapped Upgrades count once, and worn gear stops at 6', () => {
  const hero = { stats, upgradeTree: [{ name: 'x', bonus: '+1 Lore', applied: true, gained: { Luck: 1 } }], gear: { Misc: { name: 'Ring', id: 'r', mods: { Lore: 2, Strength: 1 } } } };
  assert.deepEqual([permanentSkill(hero, 'Lore'), permanentSkill(hero, 'Luck')], [6, 6]);
  const now = calculateCurrentStats(hero).stats;
  assert.deepEqual([now.Lore, now.Luck, now.Strength], [6, 6, 4]);
});
test('heal text is read, and other text is left to the player', () => {
  assert.deepEqual(parseHeal('Discard to Heal D6 Wounds and D6 Sanity Damage.'), { Health: 'D6', Sanity: 'D6' });
  assert.deepEqual(parseHeal('Discard to Heal D6 Health/Sanity (any mix), or to Recover 1 Ability Token.'), { mix: 'D6' });
  assert.deepEqual(parseHeal('Spend 1 Grit to heal 3 Wounds or 3 Sanity from yourself'), { mix: '3' });
  assert.deepEqual(parseHeal('Discard to Heal Peril Die Wounds.'), { Health: 'Peril Die' });
  assert.deepEqual(parseHeal('Discard to Heal D3+1 Wounds.'), { Health: 'D3+1' });
  assert.equal(parseHeal('Once per Adventure, Fully Heal your Health.'), null);
  assert.equal(rollAmount('2D6', () => 4), 8);
  assert.equal(rollAmount('D3+1', () => 2), 3);
});
test('healing lists tokens, gear, class card, Upgrades and pays for each', () => {
  const hero = { currentHealth: 3, maxHealth: 10, currentSanity: 9, maxSanity: 10, currentGrit: 1,
    sidebags: { capacity: 6, items: [{ id: 'd', name: 'Dynamite', qty: 1 }, { id: 'b', name: 'Bandages', qty: 2 }] },
    gear: { Misc: { id: 'g', name: 'Charm', effects: ['Heal 2 Wounds/Sanity in any combination.'] }, Coat: { id: 'c', name: 'Cursed', effects: ['You may not Heal.'] } },
    inventory: [{ id: 'i', name: 'Tin', effects: ['Heal D3 Sanity.'] }],
    selectedClassCard: { name: 'Home Remedies', description: 'Spend 1 Grit to heal D6 Wounds from yourself or another adjacent Hero.' },
    upgradeTree: [{ name: 'Tough', description: 'Heal 1 Wound each turn.' }] };
  const list = healingSources(hero);
  assert.deepEqual(list.map((s) => s.name), ['Bandages', 'Charm', 'Tin', 'Home Remedies', 'Tough']);
  const used = healPatch(hero, list[0], { health: 20 });
  assert.deepEqual([used.currentHealth, used.currentSanity, used.sidebags.items[1].qty], [10, 9, 1]);
  assert.equal(healPatch({ ...hero, sidebags: { items: [{ name: 'Dynamite' }] } }, list[0], { health: 1 }), null);
  assert.equal(healPatch(hero, list[3], { health: 2 }).currentGrit, 0);
  assert.equal(healPatch({ ...hero, currentGrit: 0 }, list[3], { health: 2 }), null);
});
test('Personal Items come from the right deck and are worn', () => {
  assert.equal(personalDeck('Drifter').count, 2);
  assert.equal(personalDeck('Trederran Veteran').cards.length, 12);
  assert.ok(drawPersonal('TrederranVeteran').tags.includes('Trederra'));
  assert.ok(personalDeck('Jargono Native').cards.some((c) => c.name === 'Relic Stone'));
  assert.ok(!personalDeck('Gunslinger').cards.some((c) => c.tags.includes('Jargono')));
  const cards = personalDeck('Drifter').cards.filter((c) => ['Shackles', 'Locket', 'Travel Hat'].includes(c.name));
  const got = addPersonal({ gear: {}, inventory: [] }, cards);
  assert.deepEqual([Object.values(got.gear).map((i) => i.name).sort(), got.inventory], [['Locket', 'Shackles', 'Travel Hat'], []]);
  assert.ok(typedPersonal('Dog Tags').needsCard);
});
test('ability cards change the starting gear', () => {
  const pick = (cls, id) => HERO_CLASS_CARDS[cls].classCards.find((c) => c.id === id);
  const names = (heroClass, card) => startingGearFor({ heroClass, selectedClassCard: card }).cards.map((c) => c.name).sort();
  assert.deepEqual(names('Jargono Native', pick('Jargono Native', 'pit_fighter')), ['Dark Stone Blade', 'Tribal Shield']);
  assert.deepEqual(names('Jargono Native', pick('Jargono Native', 'treetop_hunter')), ['Dark Stone Blade', 'Jargono Bow']);
  const bandit = { heroClass: 'Bandida', selectedClassCard: pick('Bandido', 'explosives_expert') };
  assert.deepEqual(grantStartingGear(bandit).sidebags.items.map((t) => [t.name, t.qty]), [['Dynamite', 2]]);
});
