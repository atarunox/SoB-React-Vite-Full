import test from 'node:test';
import assert from 'node:assert/strict';
import { alreadyHas, deckEntries, giveAll, readStack, ungiveAll, bagOf, belongings, gift, givePatch, itemCatalog, returnPatch, searchItems, takePatch, ungivePatch } from '../src/utils/itemCatalog.js';
import { equipItem } from '../src/utils/items.js';

const shops = [{ name: 'General Store', items: [
  { id: 'a', name: 'Cowboy Hat', slot: 'Hat', category: 'Hat', effects: ['+1 Agility'] },
  { id: 'b', name: 'Whiskey', category: 'TokenPurchase', grantsToken: { type: 'Whiskey', qty: 1 } },
  { id: 'c', name: 'Alien Bandages', type: 'Gear', category: 'Gear', grantsToken: 'Bandages' },
  { id: 'd', name: 'Surgery', type: 'Medical', category: 'Service' }] }];
const list = itemCatalog({ shops });
const find = (name, kind) => list.find((e) => e.name === name && (!kind || e.kind === kind));

test('the list has every kind of card, and only things a Hero can hold', () => {
  assert.ok(find('Cowboy Hat', 'Town item') && find('Whiskey', 'Side Bag Token') && find('Book of the Mad King', 'Artifact'));
  assert.ok(!find('Surgery') && !list.some((e) => /^OtherWorld Artifact/.test(e.name)));
  assert.ok(!list.some((e) => e.from === 'Hexcrawl') && itemCatalog({ hexcrawl: true }).some((e) => e.from === 'Hexcrawl'));
  assert.equal(new Set(list.map((e) => e.key)).size, list.length);
  assert.ok(list.every((e) => e.name && e.kind && e.from));
  const scanned = itemCatalog({ scanned: { gear: [{ name: 'Quillon Rope', effects: ['Rope'] }] } });
  assert.equal(searchItems(scanned, 'quillon')[0].from, 'Scanned');
});

test('search finds names first, then Worlds and card text, whatever the punctuation', () => {
  assert.equal(searchItems(list, 'pistol')[0].name, 'Pistol');
  assert.equal(searchItems(list, 'RING OF TARKUL')[0].name, "Ring of Tar'Kul");
  assert.ok(searchItems(list, 'targa').length > 10);
  assert.ok(searchItems(list, 'mad king book').some((e) => e.name === 'Book of the Mad King'));
  assert.ok(searchItems(list, '', 'Artifact').every((e) => e.kind === 'Artifact'));
  assert.equal(searchItems(list, 'zzz').length, 0);
});

test('a given item is a copy of its own, and undo finds it even once worn', () => {
  const hero = { inventory: [], gear: {}, gold: 5 }, pistol = find('Pistol', 'Gear');
  const [a, b] = [gift(pistol), gift(pistol)];
  assert.notEqual(a.item.id, b.item.id);
  let h = { ...hero, ...givePatch(hero, a) }; h = { ...h, ...givePatch(h, b) };
  assert.equal(h.inventory.length, 2);
  assert.equal(givePatch(h, a), null);
  h = { ...h, ...equipItem(h, 'Main Hand', a.item.id) };
  h = { ...h, ...ungivePatch(h, a) };
  assert.deepEqual([h.inventory.map((i) => i.id), h.gear['Main Hand'].name], [[b.item.id], 'Empty Slot']);
  assert.equal(ungivePatch(h, a), null);
});

test('worn, Two-Handed and carried items can be taken and put back', () => {
  const rifle = { id: 'r::1', name: 'Rifle', slot: 'Gun', twoHanded: true }, hat = { id: 'h::1', name: 'Hat', slot: 'Hat' };
  let h = { inventory: [rifle, hat], gear: {} };
  h = { ...h, ...equipItem(h, 'Main Hand', 'r::1') };
  const worn = belongings(h).find((x) => x.name === 'Rifle');
  assert.deepEqual([worn.where, belongings(h).length], ['Main Hand', 2]);
  const off = { ...h, ...takePatch(h, worn) };
  assert.deepEqual([off.gear['Main Hand'].name, off.gear['Off Hand'].name, off.inventory.length], ['Empty Slot', 'Empty Slot', 1]);
  assert.deepEqual(({ ...off, ...returnPatch(off, worn) }).gear['Off Hand'].id, 'r::1');
  // The hand has something else in it by now.
  const busy = { ...off, gear: { ...off.gear, 'Off Hand': { id: 'k::1', name: 'Knife' } } }, back = { ...busy, ...returnPatch(busy, worn) };
  assert.deepEqual([back.gear['Off Hand'].name, back.inventory.map((i) => i.name)], ['Knife', ['Hat', 'Rifle']]);
  // Changed since the DM looked at it.
  assert.equal(takePatch({ ...h, inventory: [{ ...hat, upgrades: [{ name: 'x' }] }] }, { item: hat }), null);
});

test('tokens go in the Side Bag and come out of it, old saves too', () => {
  const hatchets = gift(find('Throwing Hatchets')), bandages = gift(find('Bandages', 'Gear'));
  assert.deepEqual([hatchets.token, bandages.token], [{ type: 'Hatchet', amount: 2 }, { type: 'Bandages', amount: 2 }]);
  let h = { sideBag: { Bandages: 1 } };
  h = { ...h, ...givePatch(h, bandages) };
  assert.deepEqual([h.sideBag, bagOf(h).items.map((t) => [t.name, t.qty])], [null, [['Bandages', 3]]]);
  const x = belongings(h)[0];
  h = { ...h, ...takePatch(h, x) };
  assert.equal(bagOf(h).items[0].qty, 2);
  h = { ...h, ...ungivePatch(h, bandages) };
  assert.deepEqual([bagOf(h).items, belongings(h), takePatch(h, x)], [[], [], null]);
});

test('a scanned stack is read by name, given in one go, and undone in one go', () => {
  const rows = readStack('Jade Coin\n2x Pistol; bugle\n\nLucky Charm (Personal Item)\nNot A Card', list);
  assert.deepEqual(rows.map((r) => [r.name, r.options[0]?.name]), [['Jade Coin', 'Jade Coin'], ['Pistol', 'Pistol'], ['Pistol', 'Pistol'], ['bugle', 'Bugle'], ['Lucky Charm', 'Lucky Charm'], ['Not A Card', undefined]]);
  assert.ok(rows[4].options.every((e) => e.kind === 'Personal Item'));
  const hero = { inventory: [], gear: {}, gold: 5 }, gifts = rows.slice(0, 5).map((r) => gift(r.options[0]));
  const after = { ...hero, ...giveAll(hero, gifts) };
  assert.deepEqual([after.inventory.length, after.gold], [5, 5]);
  assert.deepEqual(alreadyHas({ ...hero, inventory: after.inventory.filter((_, i) => i !== 2) }, rows), [true, true, false, true, true, false]);
  assert.deepEqual({ ...after, ...ungiveAll(after, gifts) }.inventory, []);
});
test('Spells in the stack go to the deck of a Hero who can cast them', () => {
  const shaman = { heroClass: 'DarkStoneShaman', stats: {}, inventory: [], gear: {} };
  const [wolf, coin] = readStack('Wolf Form; Jade Coin', [...deckEntries(shaman), ...list]), gifts = [wolf, coin].map((r) => gift(r.options[0]));
  assert.deepEqual([wolf.options[0].kind, deckEntries({ heroClass: 'Outlaw' })], ['Hero deck', []]);
  const after = { ...shaman, ...giveAll(shaman, gifts) };
  assert.deepEqual([after.deckCards[0].id, after.deckCards[0].from, after.inventory.length], ['wolf-form', 'start:0', 1]);
  assert.deepEqual([alreadyHas(after, [wolf, coin]), { ...after, ...ungiveAll(after, gifts) }.deckCards], [[true, true], []]);
});
