// Temple Blessings and the services that belong to one Idol.
import { ailments } from '../heroConditions.js';
import { appendPermanent, appendTemporary } from '../mergeConditions.js';
import { loadTownState, saveTownState } from '../townState.js';
import { templeIdols } from '../../data/townLocations/BlastedWastesTown/Temple/templeIdols.js';
import wastesLootDeck from '../../data/lootDecks/wastesLootDeck.js';

const num = (v) => Number(v) || 0;
const isTech = (it) => [it?.type, ...(it?.tags || [])].some((t) => String(t).toLowerCase() === 'tech');

/** Health from the Blessings that count something the Hero has now. */
function blessingHealth(hero, id) {
  if (id === 'temple_blessing_warp') return 2 * ailments(hero, ['mutation']).length;
  if (id !== 'temple_blessing_machine_ghosts') return 0;
  const items = new Map([...Object.values(hero.gear || {}), ...(hero.inventory || [])].filter(isTech).map((it) => [it.id || it.name, it]));
  const bag = (hero.sidebags?.items || []).filter((t) => /^tech$/i.test(t?.name || '')).reduce((a, t) => a + num(t.qty ?? 1), 0);
  return items.size + bag + num(hero.tech);
}

/** Hero change for a Blessing. It lasts for the next Adventure. */
export function grantBlessing(hero, blessing) {
  const health = blessingHealth(hero, blessing.id);
  const effects = { ...(blessing.id === 'temple_blessing_kraken' ? { Armor: '5+' } : {}), ...(health ? { Health: health } : {}) };
  return { conditions: appendTemporary(hero.conditions, { id: `${blessing.id}_${Date.now()}`, name: blessing.name, source: 'Temple', duration: 'nextAdventure',
    remind: true, effects, ...(health ? { pools: true } : {}), effectText: blessing.effects.join(' ') + (health ? ` (+${health} Health when you were blessed.)` : '') }) };
}

/** Draw one Wasteland Loot card. Scrap, Tech, Gold and Dark Stone are added; other cards are left for the player. */
async function wastelandLoot({ roll, gain }, log, random = Math.random) {
  const { name } = wastesLootDeck[Math.floor(random() * wastesLootDeck.length)];
  log.push('Wasteland Loot card: ' + name);
  const m = /Gain (D3|D6|\d+)(?: x (\d+))? (Scrap|Tech|Gold|Dark Stone)/.exec(name);
  if (!m) { log.push('Resolve this card yourself.'); return; }
  let n = Number(m[1]);
  if (!n) { const [d] = await roll(1, name); n = m[1] === 'D3' ? Math.ceil(d / 2) : d; }
  n *= Number(m[2] || 1);
  gain({ Scrap: 'scrap', Tech: 'tech', Gold: 'gold', 'Dark Stone': 'darkStone' }[m[3]], n);
  log.push(`Gain ${n} ${m[3]}.`);
}

/** Returns null when the service is not one of these. */
export async function performTempleService(id, ctx, tools) {
  const { hero, roll, gain, effect } = tools;
  const log = [];
  const stop = (...text) => ({ used: false, log: text });
  if (id === 'temple_reveal_idol') {
    const state = loadTownState() || {};
    if (templeIdols[state.templeIdol]) return stop(`This Temple worships ${templeIdols[state.templeIdol].name}.`);
    const [die] = await roll(1, 'Temple Idol (D6)');
    saveTownState({ ...(loadTownState() || {}), templeIdol: die });
    return { used: true, log: [`Rolled ${die}: ${templeIdols[die].name}.`, templeIdols[die].description] };
  }
  const blessing = Object.values(templeIdols).map((i) => i.blessing).find((b) => b.id === id);
  if (blessing) {
    const cost = blessing.cost.gold;
    if (num(hero().gold) < cost) return stop(`This costs $${cost}. You have $${num(hero().gold)}.`);
    ctx.updateHero((h) => ({ gold: num(h.gold) - cost, ...grantBlessing(h, blessing) }));
    return { used: true, log: [`Paid $${cost}. You have the ${blessing.name}.`, ...blessing.effects] };
  }
  switch (id) {
    case 'temple_warp_coolant_injection': {
      if (num(hero().gold) < 250) return stop(`This costs $250. You have $${num(hero().gold)}.`);
      if ((hero().conditions?.temporary || []).some((c) => c?.name === 'Warp Coolant Injection' && !c.removed)) return stop('You may only have 1 Injection at a time.');
      ctx.updateHero((h) => ({ gold: num(h.gold) - 250 }));
      const [die] = await roll(1, 'Warp Coolant: D3 Corruption Points (1-2 = 1, 3-4 = 2, 5-6 = 3)');
      log.push('Paid $250.');
      await effect(log, 'corruptionPoint', Math.ceil(die / 2));
      ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, { id: `warp_coolant_${Date.now()}`, name: 'Warp Coolant Injection', source: 'Temple', adventuresLeft: 2,
        remind: true, effects: { Grit: 2 }, effectText: 'For the next 2 Adventures, you are +2 Max Grit.' }) }));
      log.push('For the next 2 Adventures, you are +2 Max Grit.');
      return { used: true, log };
    }
    case 'temple_oath_of_warden':
      if (num(hero().currentCorruption) || ailments(hero(), ['mutation']).length) return stop('You must have no Corruption or Mutations to take the Oath.');
      if ((hero().conditions?.permanent || []).some((c) => c?.id === id && !c.removed)) return stop('You have already taken the Oath.');
      ctx.updateHero((h) => ({ conditions: appendPermanent(h.conditions, { id, name: 'Oath of the Warden', source: 'Temple',
        effectText: 'You gain +1 Damage on all of your Attacks against Outlaw Enemies. Also, while in the Blasted Wastes, you gain Keyword Law and Holy. This bonus is lost if you ever have Keyword Outlaw or do anything by choice to take one or more Corruption Hits.' }) }));
      return { used: true, log: ['You take the Oath of the Warden.', '+1 Damage on all of your Attacks against Outlaw Enemies. In the Blasted Wastes you also have Keyword Law and Holy.'] };
    case 'temple_help_polish_bones': {
      const [die] = await roll(1, 'Polish the Bones: D6 Horror Hits');
      await effect(log, 'horror', die);
      await wastelandLoot(tools, log);
      return { used: true, log };
    }
    case 'temple_controlled_mutation': {
      const dice = await roll(2, 'Controlled Mutation: 2D6 Corruption Hits');
      const hits = dice[0] + dice[1];
      const skip = Math.max(0, Math.min(hits, Math.floor(await ctx.promptNumber(`${hits} Corruption Hits. How many ignore Willpower? (0 to ${hits})`, { min: 0, max: hits, initial: 0 }))));
      log.push(`Rolled ${dice.join(' + ')} = ${hits} Corruption Hits.`);
      if (skip) await effect(log, 'corruptionPoint', skip);
      if (hits - skip) await effect(log, 'corruption', hits - skip);
      log.push('For each Mutation you gain from this, roll 3 times on the chart and choose which one to keep.');
      return { used: true, log };
    }
    default: return null;
  }
}
