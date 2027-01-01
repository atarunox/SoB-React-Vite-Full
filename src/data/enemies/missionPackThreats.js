// Threat cards of the three 2025 Mission Packs, read off Bryan's scans of 31 December 2026.
// The Cobarri ones are in the Spanish Fort decks and the Valley, the Prometheon ones in the Norse decks and The Library,
// and the Monarchy ones in the Mines decks and Trederra. "=" : every line of the card gets the same Trait.
import { LIBRARY, NORSE, SPANISH, VALLEY } from '../../utils/settingNames.js';
const pack = (name, leader, trait, home, other, few, note = '') => {
  const sheet = name, line = (quantity, more) => ({ heroes: 'all', name, quantity, sheet, cards: [trait], ...more });
  const scale = (more) => [['1-2', few], ['3-4', 'Peril'], ['5-6', '6']].map(([heroes, quantity]) => ({ heroes, name, quantity, sheet, ...more }));
  return [
    { name: `${few} ${name}`, world: home, level: 'low', rules: note, copies: 2, enemies: [line(few)] },
    { name: `Peril Die ${name}`, world: home, level: 'medium', rules: '', copies: 2, enemies: [line('Peril')] },
    { name: `6 ${name}`, world: home, level: 'high', rules: '', copies: 2, enemies: [line('6')] },
    { name, world: other, level: null, rules: note && `With 1-2 Heroes: ${note}`, copies: 3, enemies: scale() },
    { name: `1 ${leader} and Peril Die ${name}`, world: other, level: 'epic', rules: '', copies: 1, enemies: [{ heroes: 'all', name: leader, quantity: '1', sheet, keepName: true, cards: ['=' + trait] }, line('Peril', { cards: ['=' + trait] })] },
    { special: true, world: other, level: 'epic', copies: 1, enemies: scale({ cards: [trait, trait] }) },
  ];
};
const finish = (cards, name, rules, more = {}) => cards.map(({ special, ...c }) => (special ? { ...c, name, rules } : c.level && c.level !== 'epic' ? { ...c, ...more } : c));
const TWO = 'Enemy Traits - 2 Trait cards (ignoring the normal limit of 1).';
export const missionPackThreats = [
  ...finish(pack('Cobarri Headhunters', 'Cobarri Huntmaster', 'cobarri', SPANISH, VALLEY, 'D3+1'), '6 Cobarri Asp Guard', `${TWO} Spits Venom - At the start of the Fight, all Heroes must pass an Agility 5+ test or gain D3 Poison markers.`),
  ...finish(pack('Prometheon Defenders', 'Defender Primus', 'prometheon', NORSE, LIBRARY, 'D3', 'Depleted Cores - -4 Health each.'), "The Archive's Finest", `${TWO} These Enemies have double their base Health.`),
  // Trederra has no full Threat deck in the app, so its cards are shuffled in with the Mines cards.
  ...finish(pack('Monarchy Iron Swords', 'Monarchy Guard Captain', 'monarchy', 'Mines', 'Trederra', 'D3+1'), 'Monarchy Royal Guard', TWO, { copies: 1 }).map((c) => (c.world === 'Trederra' ? { ...c, partial: true } : c)),
];
