// The Feudal Village's Camp Site Hazard Chart and Town Event Chart, in the shape of townHazards.js.
// Most results are worded like the Frontier ones, so their buttons are shared.
import { CAMP_HAZARDS, TOWN_EVENTS } from './townHazards.js';
import { VILLAGE_CAMP_HAZARDS, VILLAGE_TOWN_EVENTS } from '../townLocations/FeudalVillage/expanded.js';
const plain = (t) => ({ plain: t });
const FLAVOR = { 'Dragon Attack!': 'A massive Elemental Dragon sweeps down on the village!', '“The End is Near!”': 'The people are stocking up on supplies and weapons!' };
const own = {
  'Hired Cutthroat': ['One Hero: Luck 6+. If successful, gain 100 XP.', { plain: 'Take D6 x your Hero Level Wounds, ignoring Defense and Armor. If this reduces you to 0 Health, you are killed.', when: { hero: 'fail' } }],
  'Dragon Attack!': ['Each Hero: Agility 5+ or Cunning 5+.', { plain: 'Every Hero that failed is killed.', when: { posse: 'anyFail' } }, plain('The Feudal Village is destroyed and the Town Stay is over.')],
};
const village = (t) => (typeof t === 'string' ? t.replace(/Frontier Town/g, 'Feudal Village') : t.plain ? { ...t, plain: village(t.plain) } : t);
const join = (list, frontier) => list.map((e, i) => {
  const same = frontier.find((f) => f.name.replace(/\W/g, '') === e.name.replace(/\W/g, '')) || (/End is/.test(e.name) ? frontier.find((f) => /End is/.test(f.name)) : null);
  return { ...(same || {}), flavor: FLAVOR[e.name] || '', from: i === 0 ? -9 : e.from, to: i === list.length - 1 ? 99 : e.to, name: e.name, effect: e.text, rules: own[e.name] || (same?.rules || []).map(village) };
});
export const FEUDAL_HAZARDS = join(VILLAGE_CAMP_HAZARDS, CAMP_HAZARDS);
export const FEUDAL_EVENTS = join(VILLAGE_TOWN_EVENTS, TOWN_EVENTS);
