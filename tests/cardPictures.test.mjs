import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardPicture, picturedCards } from '../src/data/items/cardPictures.js';
import * as gear from '../src/data/items/gearCards.js';
import * as mine from '../src/data/items/mineArtifacts.js';
import * as other from '../src/data/items/otherWorldArtifacts.js';
import { STARTING_CARDS, startingGearFor } from '../src/data/items/startingGear.js';
import * as dec28 from '../src/data/items/dec28Cards.js';
import { personalItems } from '../src/data/items/personalItems.js';
import { ONE_SHOT_CARDS } from '../src/data/oneShot.js';
import wastelandWorkshopArmor from '../src/data/townLocations/BlastedWastesTown/WastelandWorkshop/wastelandWorkshopArmor.js';
import { cardIdOf, newItem } from '../src/utils/items.js';

const lists = (m) => Object.values(m).flatMap((v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v).flat() : [])).filter((c) => c?.id);
test('every picture belongs to a card in the app, and its file is there', () => {
  const ids = new Set([gear, mine, other, dec28].flatMap(lists).concat(STARTING_CARDS, personalItems, wastelandWorkshopArmor, ONE_SHOT_CARDS).map((c) => c.id));
  assert.ok(picturedCards.length > 300);
  for (const id of picturedCards) { assert.ok(ids.has(id), id); assert.ok(existsSync('public' + cardPicture(id)), id); }
});
test('a copy a Hero owns keeps its picture, and an unknown card has none', () => {
  const pistol = newItem(startingGearFor({ heroClass: 'Gunslinger' }).cards[0]);
  assert.match(cardPicture(cardIdOf(pistol)), /pistol/);
  assert.equal(cardPicture('nope'), null);
  // The Gear card and the Personal Item share a name, not a picture.
  assert.equal(cardPicture('lucky_charm'), null);
  assert.ok(cardPicture('personal_lucky_charm'));
});
