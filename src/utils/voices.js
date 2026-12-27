// Voices in the Dark, rolled and saved for one Hero.
import { calculateCurrentStats } from './calculateStats.js';
import { resolveWillpowerPerHitThenSpiritArmorPerWound } from './combatResolution.js';

/** Roll "D6", "D3" or "2D6" Horror Hits. `roll(count, sides, label)` gives the dice. */
export async function rollVoices(spec, roll) {
  const [, count, sides] = /^(\d*)D(\d+)$/.exec(spec);
  const dice = [await roll(Number(count) || 1, Number(sides), 'Voices in the Dark')].flat();
  return dice.reduce((a, b) => a + b, 0);
}

/** Roll the Hits and the saves. Returns { patch, log } without saving anything. */
export async function hearVoices({ hero, hits, roll, confirm = () => false }) {
  const stats = calculateCurrentStats(hero).stats;
  const count = await rollVoices(hits, roll);
  const patch = {};
  const result = await resolveWillpowerPerHitThenSpiritArmorPerWound({
    hero, heroId: hero.id || hero.localId, hits: count, woundsPerHit: 1, getStat: (_, key) => stats[key],
    ui: { roll, reroll: roll, promptChoice: (message) => (confirm(message) ? 0 : 1) },
    updateHero: (_, change) => Object.assign(patch, change),
  });
  patch.currentSanity = Math.max(0, (patch.currentSanity ?? hero.currentSanity ?? hero.maxSanity ?? 10) - result.wounds);
  return { patch, log: [`Voices in the Dark: ${count} Horror Hit${count === 1 ? '' : 's'}.`, ...result.log] };
}
