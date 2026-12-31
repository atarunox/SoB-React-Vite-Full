// Which Personal Items a new Hero draws, and how many.
import { personalItems } from './personalItems.js';
import { FORTRESS_HEROES } from '../fortressHeroes.js';
import { newItem, fitsSlot, isRealItem } from '../../utils/items.js';

const keyOf = (heroClass) => String(heroClass || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const jargono = (p) => (p.tags || []).includes('Jargono');
const trederra = (p) => (p.tags || []).includes('Trederra');

const tagged = (tag) => (p) => (p.tags || []).includes(tag);
const greek = tagged('Greek'), knight = tagged('Knight');
const norse = tagged('Norse'), spanish = tagged('Spanish'), aztec = tagged('Aztec');
const feudal = (p) => (p.tags || []).includes('Feudal');
const FEUDAL = new Set(Object.keys(FORTRESS_HEROES).map(keyOf));

/**
 * cards: the deck to draw from. An empty deck means the class has its own
 * printed cards and none have been entered, so the player types the name.
 */
export function personalDeck(heroClass) {
  const key = keyOf(heroClass);
  const count = key === 'drifter' ? 2 : 1;
  if (key.startsWith('trederran')) return { name: 'Trederran', own: true, count, cards: personalItems.filter(trederra) };
  if (key === 'jargononative') return { name: 'Jargono', own: true, count, cards: personalItems.filter(jargono) };
  if (key === 'greekchampion') return { name: 'Greek', own: true, count, cards: personalItems.filter(greek) };
  if (key === 'questingknight') return { name: 'Knight', own: true, count, cards: personalItems.filter(knight) };
  if (key.startsWith('viking')) return { name: 'Norse', own: true, count, cards: personalItems.filter(norse) };
  if (key.startsWith('conquistador')) return { name: 'Spanish', own: true, count, cards: personalItems.filter(spanish) };
  if (key === 'jaguarwarrior') return { name: 'Aztec', own: true, count, cards: personalItems.filter(aztec) };
  if (FEUDAL.has(key)) return { name: 'Forbidden Fortress', own: false, count, cards: personalItems.filter(feudal) };
  return { name: 'Personal Item', own: false, count, cards: personalItems.filter((p) => !feudal(p) && !jargono(p) && !trederra(p) && !greek(p) && !knight(p) && !norse(p) && !spanish(p) && !aztec(p)) };
}

export function drawPersonal(heroClass, taken = [], random = Math.random) {
  const pool = personalDeck(heroClass).cards.filter((c) => !taken.includes(c.id));
  return pool.length ? pool[Math.floor(random() * pool.length)] : null;
}

const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** A card typed by name: the real one when the app has it. */
export const typedPersonal = (name) => personalItems.find((p) => plain(p.name) === plain(name)) || ({
  id: 'personal_typed_' + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'), name: name.trim(), slot: 'Misc', tags: ['Personal'],
  personal: true, needsCard: true, effects: ['Card text not entered yet. Use the printed card.'],
});

const PLACES = ['Head', 'Torso', 'Coat', 'Shoulders', 'Face', 'Gloves', 'Hands', 'Feet', 'Belt', 'Necklace', 'Ring', 'Charm', 'Book', 'Ammo', 'Misc'];

/** Wear each card where it fits. Personal Items are always with the Hero, so spare slots will do. */
export function addPersonal(hero, cards) {
  const gear = { ...(hero?.gear || {}) };
  const inventory = [...(hero?.inventory || [])];
  const free = (slot) => !isRealItem(gear[slot]);
  for (const card of cards) {
    const item = newItem(card);
    const slot = PLACES.find((s) => fitsSlot(item, s) && free(s)) || ['Extra 1', 'Extra 2'].find(free);
    if (slot) gear[slot] = item; else inventory.push(item);
  }
  return { gear, inventory };
}
