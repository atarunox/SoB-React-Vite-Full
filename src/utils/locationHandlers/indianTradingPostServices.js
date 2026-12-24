// src/utils/locationHandlers/indianTradingPostServices.js
// Tribal Medicine Man services, following the printed Indian Trading Post card.
//
// Both take { hero, io, posseApi } where
//   io.roll(n, sides, label) -> number[]
//   io.promptChoice(title, options) -> chosen index, or -1 if cancelled
//   posseApi.updateHero(id, fn)  // fn receives the latest hero
// and return { used, log }. `used` is false when nothing happened, so the
// caller does not spend the once-per-visit limit.

export const SPIRIT_GUIDES = {
  1: ['Beaver', 'Do not discard a Side Bag Token just used.'],
  2: ['Wolf', 'Roll 5 extra dice for a Scavenge test.'],
  3: ['Eagle', 'Discard and re-draw a Threat or Darkness card.'],
  4: ['Mouse', 'Reveal 2 extra Exploration Tokens and choose which to use.'],
  5: ['Crow', 'All Heroes are +3 Initiative in the first turn of an Ambush.'],
  6: ['Snake', 'Gain one additional Starting Upgrade for your Hero Class for one turn (do not gain or change Starting Gear from it).'],
};
const AILMENTS = [['madness', 'Madness'], ['curses', 'Curse'], ['mutations', 'Mutation']];
const ailmentName = (a) => (typeof a === 'string' ? a : a?.name || a?.title || 'Unnamed');
const idOf = (h) => h?.id || h?.localId;
const rollOne = async (io, sides, label) => {
  const r = await io.roll(1, sides, label);
  return Number(Array.isArray(r) ? r[0] : r) || 1;
};

export async function performSpiritCleansing({ hero, io, posseApi }) {
  const options = AILMENTS.flatMap(([field, kind]) =>
    (Array.isArray(hero[field]) ? hero[field] : []).map((a, index) => ({
      field, index, name: ailmentName(a), label: `${kind}: ${ailmentName(a)}`,
    }))
  );
  if (!options.length) return { used: false, log: ['This Hero has no Madness, Curse or Mutation to remove.'] };

  const pick = await io.promptChoice('Spirit Cleansing: what do you want removed?', [...options, { label: 'Cancel' }]);
  if (pick < 0 || pick >= options.length) return { used: false, log: ['Cancelled. Nothing was paid.'] };
  const chosen = options[pick];

  const cost = await rollOne(io, 6, 'Spirit Cleansing: cost in Dark Stone (D6)');
  const have = Number(hero.darkStone) || 0;
  if (have < cost) {
    return { used: true, log: [`The cost is ${cost} Dark Stone and you only have ${have}. The Medicine Man cannot help you this visit.`] };
  }
  const id = idOf(hero);
  posseApi.updateHero(id, (h) => ({ darkStone: Math.max(0, (Number(h.darkStone) || 0) - cost) }));
  const log = [`Paid ${cost} Dark Stone to remove ${chosen.name}.`];

  const r = await rollOne(io, 6, 'Spirit Cleansing: result (D6)');
  if (r === 1) {
    const count = await rollOne(io, 3, 'Possessed: D3 new Mutations');
    posseApi.updateHero(id, (h) => ({
      mutations: [
        ...(Array.isArray(h.mutations) ? h.mutations : []),
        ...Array.from({ length: count }, () => ({
          name: 'Mutation \u2014 Roll Needed',
          description: 'Gained from a failed Spirit Cleansing. Roll on the Mutation chart.',
          source: 'Spirit Cleansing',
        })),
      ],
    }));
    log.push(`Rolled 1, Possessed! Not Healed. Gain ${count} new Mutation${count === 1 ? '' : 's'} (roll each on the Mutation chart).`);
  } else if (r <= 3) {
    log.push(`Rolled ${r}, Failed. ${chosen.name} is not Healed.`);
  } else {
    posseApi.updateHero(id, (h) => ({
      [chosen.field]: (h[chosen.field] || []).filter((_, i) => i !== chosen.index),
      ...(r === 6
        ? { maxSanity: (Number(h.maxSanity) || 10) + 1, currentSanity: (Number(h.currentSanity) || 0) + 1 }
        : {}),
    }));
    log.push(r === 6
      ? `Rolled 6, Spirit Guide. ${chosen.name} is fully Healed and you gain +1 Sanity.`
      : `Rolled ${r}, Success. ${chosen.name} is fully Healed.`);
  }
  return { used: true, log };
}

export async function performVisionQuest({ hero, spirit, io, posseApi }) {
  const id = idOf(hero);
  const log = [];
  let guide = Number(hero.flags?.spiritGuide?.value) || 0;
  if (!SPIRIT_GUIDES[guide]) {
    guide = await rollOne(io, 6, 'Spirit Guide (D6, no Grit re-rolls)');
    posseApi.updateHero(id, (h) => ({
      flags: { ...(h.flags || {}), spiritGuide: { value: guide, name: SPIRIT_GUIDES[guide][0], grantedAt: Date.now() } },
    }));
    log.push(`Your Spirit Guide is the ${SPIRIT_GUIDES[guide][0]}. It will always be your guide.`);
  }
  const [name, bonus] = SPIRIT_GUIDES[guide];

  const n = Math.max(1, Number(spirit) || 1);
  const rolls = await io.roll(n, 6, `Vision Quest: Spirit 5+ (${n}d6)`);
  const passed = rolls.some((r) => r >= 5);
  log.push(`Spirit 5+ rolled ${rolls.join(', ')}: ${passed ? 'passed' : 'failed'}.`);
  if (passed) {
    posseApi.updateHero(id, (h) => ({
      xp: (Number(h.xp) || 0) + 25,
      conditions: [
        ...(Array.isArray(h.conditions) ? h.conditions : []),
        {
          id: `vision_quest_${Date.now()}`, type: 'buff', name: `Vision Quest (${name})`,
          description: `Use once during the next Adventure: ${bonus}`,
          active: true, removable: true, effects: {},
          duration: { type: 'adventure', until: 'end' }, source: 'indianTradingPost',
        },
      ],
    }));
    log.push(`Gain 25 XP. Use once during the next Adventure (${name}): ${bonus}`);
  }
  return { used: true, log };
}

// ==========================================================
// =================== SHOP DATA HELPERS ====================
// ==========================================================

/** UI data for the Medicine Man tab */
export const medicineManServices = [
  {
    id: 'spirit_cleansing',
    name: 'Spirit Cleansing',
    type: 'service',
    cost: { darkStone: 'D6' },
    limit: 'oncePerVisit',
    description: 'Choose Madness, Curse, or Mutation. Pay D6 Dark Stone, roll 1d6 for the outcome.',
    rules: { text: [
      'Cost: D6 Dark Stone. Limit once per Visit.',
      'Choose one Madness, Curse, or Mutation to remove and roll a D6:',
      '1 Possessed! \u2014 not Healed; immediately gain D3 new Mutations. 2-3 Failed \u2014 not Healed. 4-5 Success \u2014 fully Healed. 6 Spirit Guide \u2014 fully Healed and +1 Max Sanity as you bond with your Spirit Guide.',
    ] },
    requirement: 'Available to any visitor.',
    resultTable: {
      1: 'Not healed; gain D3 Mutations as you are possessed bya corrupted Spirit.',
      2: 'Not healed.',
      3: 'Not healed.',
      4: 'Healed.',
      5: 'Healed.',
      6: 'Healed; also gain +1 Max Sanity as you bond with your Spirit Guide.',
    },
  },
  {
    id: 'vision_quest',
    name: 'Vision Quest',
    type: 'service',
    cost: { gold: 0 },
    limit: 'oncePerVisit',
    description: 'Spirit 5+ test. If you lack a Spirit Guide, roll to gain one. On success of the Spirit Test, to obtain the listed Bonus to use Once during the next Adventure.',
    rules: { text: [
      'Free. Limit once per Visit.',
      'If you do not know your Spirit Guide yet, roll on the chart to determine it (one per Hero, permanent; Grit may not re-roll it).',
      'Pass a Spirit 5+ test to gain 25 XP and your Spirit Guide\u2019s bonus to Use Once during the next Adventure.',
      'Spirit Guides (D6): 1 Beaver, 2 Wolf, 3 Eagle, 4 Mouse, 5 Crow, 6 Snake \u2014 each grants a different once-per-Adventure bonus.',
    ] },
    requirement: 'Pass Spirit 5+.',
    resultTable: {
      1: 'Beaver: Do not Discard a Sidebag Token just used.',
	  2: 'Wolf: Roll 5 Extra Dice for a Scavenge Test.', 
      3: 'Eagle: Discard and Re-draw a Threat or Darkness card.',
      4: 'Mouse: Reveal 2 extra Exploration Toeksn and choose which to use.',
      5: 'Crow: All Heroes are +3 Initiative in the first turn of an Ambush',
      6: 'Snake: Gain one additional Starting Upgrade for your Hero Class for one turn. (do not gain/change Starting Gear from it.',
    },
  },
];

/** Optional aura list (leave empty if you don’t have them yet) */
export const medManAuras = [];
