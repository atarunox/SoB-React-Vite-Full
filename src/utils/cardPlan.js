// Reads the printed text of a card into steps the app can carry out, so one
// button does what the card says. Anything the app cannot do safely (draw a Loot
// card, choose an Item to lose, a rule that waits for something) stays a note:
// a wrong guess here would change a hero's saved values.
//
// A plan is { asks, steps, triggers, choices }.
//   steps:    { test } | { die } | { who, when, times, do } | { when, note }
//   triggers: the same, for text such as "Any Hero ending their Move here..."
import { RULES_BY_NAME, TARGET_BY_NAME } from '../data/encounters/encounterRules.js';

const STAT = '(Agility|Cunning|Spirit|Strength|Lore|Luck|Initiative)';
const NUM = '(?:\\d*D\\d+(?:[+-]\\d+)?|Peril Di(?:e|ce)|\\d+|an?|one)';
const amountOf = (t) => (/^(an?|one)$/i.test(t) ? '1' : /peril/i.test(t) ? 'Peril' : t.toUpperCase());

const clean = (s) => String(s).replace(/[’‘]/g, "'").replace(/[–]/g, '-').replace(/…/g, '...').replace(/×/g, 'x')
  .replace(/(\d)XP\b/g, '$1 XP').replace(/\bPeril die\b/gi, 'Peril Die')
  .replace(/roll (?:a )?D6(?: now)?(?:,|:|\.)? on\b/gi, 'roll a D6. On').replace(/(^|[.!] )(?:On )?D6 (?=\d-\d)/g, '$1Roll a D6. On ').replace(/\b(draws?) Loot\b(?! card)/gi, '$1 a Loot card')
  .replace(/\s+/g, ' ').trim();
const sentences = (s) => clean(s).replace(/\b(KO)'d\./g, "$1'd;").replace(/\((?:min|max)\. /g, '(min ')
  .split(/(?<=[!?]|[^.]\.|\.\.\.)["”']?\s+(?=[A-Z0-9"“'(-])/).map((x) => x.trim()).filter(Boolean)
  .reduce((out, x) => { // "Attack! Draw a Threat" and "Attack! - 2 Auto Turrets" are one instruction.
    if (out.length && /\b(attack|ambush)!$/i.test(out.at(-1))) out[out.length - 1] += ' ' + x; else out.push(x);
    return out;
  }, []).map((x) => x.replace(/'d;/g, "'d."));

const LATER = /\b((?:any|each|every) ?time|whenever|at the (start|end) of|each turn|while (in|on|this|active|there)\b|next (time|fight|clue|depth|attack|town|threat|exploration|ambush|adventure|ambush)|for the (rest|remainder)|for the next|until (the|next)|from now on|during the (first|next|current)|at (each )?turn start|^start of|any hero (passing|entering|ending)|ending (their|its|movement|a move|move)|ends? (its |their |a )?mov|(starting|starts) (an|their|its) activation|when (starting|a|an|the|any|drawn|you|placing|defeated|recovering)\b|the first time|as long as|with two copies|if multiple copies|before the)/i;
const RULE = /\b(roll|draw|place|put|discard|gain|lose|take|tokens?|markers?|may|must|cards?|permanent|wounds?|sanity|hits?|damage|corruption|willpower|KO'd|status|trap|dynamite|doors?|gate|spaces?|attack|move|choose|exit|immune|cancel|look at|cost|reveal|trigger|add|heal|recover|test|grit|XP|enemies)\b|[+-]\d|\bD\d+\b/i;
const LEFTOVER = /\b(discard|draw|place|put|choose|roll|permanent|instead|unless|cancel|look at|trigger|teleport|items?|tokens?|re-?roll|max|initiative|artifact|loot|move the|injury|madness|mutation chart|bounce|reveal|attach|shuffle|gain XP|spirit armor)\b|[+-]\d/i;

/* ---- conditions at the front of a sentence ---- */
const TESTED = '(?: (?:this|the|that|their)(?: \\w+)? tests?)?';
const CONDITIONS = [
  [new RegExp(`^if failed and any (\\d)s were rolled(?: (?:for|on) the test)?`, 'i'), (m) => ({ hero: 'fail', rolled: [+m[1], +m[1]] })],
  [new RegExp(`^if (?:at least one|any) hero(?:es)? (?:in the posse )?fail(?:s|ed)?${TESTED}`, 'i'), () => ({ posse: 'anyFail' })],
  [/^if (?:anyone fails|failed by any hero)/i, () => ({ posse: 'anyFail' })],
  [new RegExp(`^if (?:at least one|any) hero(?:es)? pass(?:ed|es)?${TESTED}`, 'i'), () => ({ posse: 'anyPass' })],
  [new RegExp(`^if failed and your ${STAT} is (\\d) or (higher|lower)`, 'i'), (m) => ({ hero: 'fail', stat: m[1], ...(m[3] === 'higher' ? { min: +m[2] } : { max: +m[2] }) })],
  [new RegExp(`^if (?:no hero(?:es)?|nobody) fail(?:s|ed)?${TESTED}`, 'i'), () => ({ posse: 'noFail' })],
  [new RegExp(`^if (?:all heroes failed|no hero(?:es)? pass(?:ed|es))${TESTED}`, 'i'), () => ({ posse: 'allFail' })],
  [new RegExp(`^if (?:more than half(?: of)?(?: the)? heroes(?: in the posse)? fail(?:ed)?|fewer than half(?: the heroes)? pass)${TESTED}`, 'i'), () => ({ posse: 'mostFail' })],
  [new RegExp(`^if half or more(?: of)?(?: the)? heroes fail(?:ed)?${TESTED}`, 'i'), () => ({ posse: 'halfFail' })],
  [new RegExp(`^if more than half(?: of)?(?: the)? heroes pass(?:ed)?${TESTED}`, 'i'), () => ({ posse: 'mostPass' })],
  [/^if the total number of successes is (\d) or more/i, (m) => ({ posse: 'sum', at: +m[1] })],
  [/^if the total number of successes is less than (\d)/i, (m) => ({ posse: 'sum', under: +m[1] })],
  [/^if the total is less than the number of heroes in the posse/i, () => ({ posse: 'notTotal' })],
  [/^if you have a grit/i, () => ({ grit: true })],
  [/^if you have no grit/i, () => ({ grit: false })],
  [/^if the heroes collectively roll[^,]*,(?: the test is successful!?)?/i, () => ({ posse: 'total' })],
  [/^if (?:at least one|any|the hero rolled at least one|you rolled at least one) (\d)(\+)?s?(?: |(?=,)) ?(?:(?:was|is|were) )?(?:rolled)?/i, (m) => ({ hero: 'any', rolled: [+m[1], m[2] ? 6 : +m[1]] })],
  [/^if no (\d)s were rolled/i, (m) => ({ hero: 'fail', none: [+m[1], +m[1]] })],
  [/^if (?:wounded|any of these hits wound you)/i, () => ({ hero: 'any', wounded: true })],
  [/^if (\d) (?:is |was )?rolled/i, (m) => ({ hero: 'any', rolled: [+m[1], +m[1]] })],
  [/^if only 1 success(?: \(6\+\))? was rolled/i, () => ({ successes: [1, 1] })],
  [/^if 2 or more successes(?: \(6\+\))? were rolled/i, () => ({ successes: [2, 99] })],
  [new RegExp(`^(?:if )?(?:successful|passed|you pass|the ${STAT} test is (?:passed|successful))\\b|^pass(?=\\b)`, 'i'), () => ({ hero: 'pass' })],
  [new RegExp(`^(?:if )?(?:failed|you fail|not(?=,)|the ${STAT} test is failed)|^(?:on )?fail(?:ure)?(?=\\b)`, 'i'), () => ({ hero: 'fail' })],
  [/^on (?:the |a )?(?:D6 )?(?:roll of )?(\d)(?:, (\d),)?(?: ?(?:-|or) ?(\d)|(\+))?/i, (m) => ({ die: [+m[1], m[4] ? 6 : +(m[3] || m[1])] })],
];

/* ---- "for each..." ---- */
const SUCCESSES = { dice: 'success' };
const TIMES = [
  [/,? ?\bon (?:the|a) D6 roll of (\d)\+(?: each)?/i, (m) => ({ chance: [+m[1], 6] })],
  [/,? ?\bon (?:the|a) D6 roll of (\d) or (\d)/i, (m) => ({ chance: [+m[1], +m[2]] })],
  [/,? ?\bon (?:the|a) D6 roll of (\d)(?!\+)/i, (m) => ({ chance: [+m[1], +m[1]] })],
  [/\bfor each 1 or 2 rolled on a D6 for each Corruption Point and Mutation (?:you|they) have/i, () => ({ of: 'corruptRolls' })],
  [/\bfor each 1 or 2 rolled on a D6 for each Corruption Point (?:you|they) have/i, () => ({ of: 'corruptionRolls' })],
  [/\bfor (?:each|every) failed save\b/i, () => ({ fails: 1 })],
  [/\b(?:per|for (?:each|every)) wound healed(?: this way)?/i, () => ({ of: 'healed' })],
  [/\bfor (?:each|every) willpower save failed/i, () => ({ of: 'unsaved' })],
  [/\bfor (?:each|every)(?: (\d))? dark stone they are carrying(?: \(including dark stone items\))?/i, (m) => ({ of: 'darkStone', ...(m[1] ? { per: +m[1] } : {}) })],
  [/\bfor (?:each|every)(?: (\d))? sanity damage taken from these horror hits/i, (m) => ({ of: 'sanityLost', ...(m[1] ? { per: +m[1] } : {}) })],
  [/\bfor (?:each|every) wound they (?:currently )?have/i, () => ({ of: 'wounds' })],
  [/\bfor (?:each|every) sanity damage they (?:currently )?have/i, () => ({ of: 'sanityDamage' })],
  [/\bfor (?:each|every) growing dread card in the stack/i, () => ({ of: 'dread' })],
  [/\bfor (?:each|every) space the darkness has passed/i, () => ({ of: 'passed' })],
  [/\bfor (?:each|every) Archive marker(?: on the Depth Track)?/i, () => ({ of: 'archive' })],
  [/\bfor (?:each|every) \$(\d+) they currently have(?: \(rounding up\))?/i, (m) => ({ of: 'gold', per: +m[1] })],
  [/\bper failed test\b|\bfor (?:each|every) hero that fail(?:s|ed)(?: (?:this|the) test)?/i, () => ({ fails: 1 })],
  [/\bfor every (\d) heroes that failed(?: this test)?/i, (m) => ({ fails: +m[1] })],
  [/\b(?:for (?:each|every)|per) (\d)\+(?: rolled| a hero rolls?)?(?: on the test)?/i, (m) => ({ dice: [+m[1], 6] })],
  [/\b(?:for (?:each|every)|per) (?:roll of )?(\d)(?: or |-)(\d)(?: (?:rolled|a hero rolls?|the hero rolled))?(?: (?:on|for|during) (?:the|this|that)(?: \w+)? test)?/i, (m) => ({ dice: [+m[1], +m[2]] })],
  [/\bfor (?:each|every) (\d) that a hero rolls while making this test/i, (m) => ({ dice: [+m[1], +m[1]] })],
  [/\b(?:for (?:each|every)|per) (?:roll of )?(\d)(?!\+)(?: (?:rolled|a hero rolls?|the hero rolled))?(?: (?:on|for|during) (?:the|this|that)(?: \w+)? test)?/i, (m) => ({ dice: [+m[1], +m[1]] })],
  [/\bfor (?:each|every) (?:roll|die) (?:less than|that (?:did|does) not roll a|below) (\d)\+?|\bper die below (\d)/i, (m) => ({ dice: [1, +(m[1] || m[2]) - 1] })],
  [/\b(?:for (?:each|every)|per) (?:success(?:ful (?:result|test))?)(?: rolled)?/i, () => SUCCESSES],
  [/\bfor (?:each|every) mutation (?:they|you|he) (?:currently )?ha(?:ve|s)/i, () => ({ of: 'mutations' })],
  [/\bfor each foe defeated/i, () => ({ of: 'beaten' })],
  [/\bfor each foe not defeated/i, () => ({ of: 'unbeaten' })],
  [/\bfor (?:each|every) grit (?:they|you|he) (?:currently )?ha(?:ve|s)/i, () => ({ of: 'grit' })],
  [/\bfor (?:each|every) corruption point (?:they|you|he) (?:currently )?ha(?:ve|s)/i, () => ({ of: 'corruption' })],
];

/* ---- things that happen to a hero or the board ---- */
const NOUNS = [
  ['growingDread', 'Growing Dread(?: cards?)?'],
  ['horror', 'Horror Hits?'], ['corruption', 'Corruption Hits?'], ['corruptionPoint', 'Corruption(?: Points?)?(?! Resistance)'],
  ['hits', '(?:Ranged Attack )?Hits?'],
  ['mix', '(?:Wounds?|Health) ?/ ?Sanity(?: Damage)?|(?:Wounds?|Health) (?:or|and) Sanity(?: Damage)?'],
  ['wounds', '(?:Wounds?|Health)(?! ?/)'], ['sanity', 'Sanity(?: Damage)?'], ['grit', 'Grit'], ['darkStone', '(?:liquid )?Dark Stone(?: Shards?)?'],
  ['marker', '(Bleeding|Potent Poison|Poison|Burning|Stunned|Webbed|Corroded|Death Mark) (?:Markers?|Tokens?)'],
  ['draw', '((?:(?:Derelict Ship|Targa|Mine|Blasted Wastes) )?(?:Loot|Scavenge|Artifact|Gear|Darkness))s?(?: cards?)?'],
  ['tokens', '((?:Tech|Tonic) Tokens?)'], ['unwanted', 'Unwanted Attention(?: markers?)?'],
];
const MARKER = { bleeding: 'bleeding', poison: 'poison', 'potent poison': 'potentPoison', burning: 'fire', stunned: 'stunned', webbed: 'web', corroded: 'corroded', 'death mark': 'deathMark' };
const VERB = /\b(takes?|taking|suffers?|gains?|gaining|gets?|collects?|heals?|healing|recovers?|removes?|loses?|losing|discards?|draws?|adds?|causes?|inflicts?|doing|does|do|deals?|for|spends?|costs?|pays?|cancels?)\b/i;
const UP = /^(gain|get|collect|recover|heal)/i, DOWN = /^(lose|losing|discard|remove)/i;

function kindFor(noun, verb, name) {
  const up = UP.test(verb), down = DOWN.test(verb);
  switch (noun) {
    case 'growingDread': return /^(draw|add)/i.test(verb) ? { kind: 'growingDread' } : null;
    case 'horror': case 'corruption': case 'hits': return /^(cost|spend|pay|cancel|remove|for)/i.test(verb) ? null : { kind: noun };
    case 'corruptionPoint': return down ? { kind: 'removeCorruption' } : /^(take|gain|cause)/i.test(verb) ? { kind: 'corruptionPoint' } : null;
    case 'wounds': return /^(heal|recover)/i.test(verb) ? { kind: 'heal' } : /^(take|taking|suffer|lose|inflict)/i.test(verb) ? { kind: 'wounds' } : null;
    case 'sanity': return /^(heal|recover|gain)/i.test(verb) ? { kind: 'healSanity' } : /^(take|taking|suffer|lose)/i.test(verb) ? { kind: 'sanity' } : null;
    case 'mix': return /^(heal|recover)/i.test(verb) ? { kind: 'healMix' } : null;
    case 'grit': return up ? { kind: 'grit' } : down ? { kind: 'loseGrit' } : null;
    case 'darkStone': return up ? { kind: 'darkStone' } : down ? { kind: 'loseDarkStone' } : null;
    case 'marker': return /^(take|gain|get)/i.test(verb) ? { kind: 'marker', marker: MARKER[name.toLowerCase()] } : null;
    case 'draw': return !/^draw/i.test(verb) ? null : /^darkness/i.test(name) ? { kind: 'darknessCard' } : { kind: 'draw', deck: name };
    case 'unwanted': return up ? { kind: 'unwantedAttention' } : null;
    case 'tokens': return up ? { kind: 'draw', deck: name.replace(/s$/, ''), gain: true } : null;
    default: return null;
  }
}

/** Effects in one clause: [{ kind, amount, ... }], and the text that is left. */
export function readEffects(clause) {
  const found = [];
  let rest = clause;
  const cut = (m) => { rest = rest.replace(m, ' ~ '); };
  let m;
  // XP and Gold.
  if ((m = rest.match(new RegExp(`(?:gains?|for|are worth)?\\s*(${NUM}|${STAT}) x \\$?(\\d+) ?(XP)?`, 'i'))) && (m[4] || m[0].includes('$'))) {
    const stat = m[2] && m[2][0].toUpperCase() + m[2].slice(1).toLowerCase();
    const lose = /(discard|lose|pay)[^.]*$/i.test(clause.slice(0, m.index + 1));
    found.push({ kind: m[4] ? 'xp' : lose ? 'loseGold' : 'gold', ...(stat ? { stat } : { amount: amountOf(m[1]) }), x: +m[3], at: m.index }); cut(m[0]);
  }
  for (const xp of rest.matchAll(/(?:\bgains?|\band|,|\bfor|\baward[^.]*?)?\s*(?:an additional )?\b(\d+) XP\b/gi)) { found.push({ kind: 'xp', amount: xp[1], at: xp.index }); rest = rest.replace(xp[0], ' gain ~ '); }
  if ((m = rest.match(/\bgains? \+(\d+|D\d+) (Health|Sanity)\b/i))) { found.push({ kind: 'up' + m[2][0].toUpperCase() + m[2].slice(1).toLowerCase(), amount: m[1], at: m.index }); cut(m[0]); }
  if ((m = rest.match(/\b(?:lose|pay) \$(\d+)/i))) { found.push({ kind: 'loseGold', amount: m[1], at: m.index }); cut(m[0]); }
  if ((m = rest.match(/\b(gains?|collects?) \$(\d+)/i))) { found.push({ kind: 'gold', amount: m[2], at: m.index }); cut(m[0]); }
  // "2D6 - their Strength Wounds"
  let minus = null;
  if ((m = rest.match(new RegExp(`(D\\d+|\\d+D\\d+) (?:-|minus) (?:their |your )?${STAT}`, 'i')))) { minus = m[2]; rest = rest.replace(m[0], m[1]); }
  if ((m = rest.match(/\btake Wounds equal to your Hero Level, ignoring Defense and Armor/i))) {
    found.push({ kind:'wounds', of:'level', noArmor:true, at:m.index }); cut(m[0]);
  }
  if ((m = rest.match(/\b(?:takes?|gains?) (?:a number of )?(?:(Horror|Corruption) )?Hits equal to (?:(?:your|their) (current Sanity|Hero Level)|the current position of the (Darkness)(?: marker)? on the Depth Track)(, that do Damage equal to (?:your|their) Hero Level)?/i))) {
    found.push({ kind: m[1] ? m[1].toLowerCase() : 'hits', of: m[3] ? 'darkness' : /level/i.test(m[2]) ? 'level' : 'sanity', ...(m[4] ? { eachOf: 'level' } : {}), at: m.index }); cut(m[0]);
  }
  for (const e of found) if (e.of && e.kind === 'horror') { const d = rest.match(/,? that do (\d) Sanity Damage each/i); if (d) { e.each = d[1]; cut(d[0]); } }
  // Damage of each Hit, taken out before its own numbers are read as effects.
  let each = null, eachSanity = null;
  const D = '(D?\\d+D?\\d*)';
  const eachAt = (re) => { const e = rest.match(re); if (e) rest = rest.replace(e[0], ' '); return e; };
  if ((m = eachAt(new RegExp(`(?:that do|for|, doing|doing) ${D} Wounds and ${D} Sanity Damage each,? ?(?:respectively)?`, 'i')))) { each = m[1]; eachSanity = m[2]; }
  else if ((m = eachAt(new RegExp(`,? ?(?:that (?:do|does)|with each doing|each doing|doing|for|\\() ?${D} (Sanity )?(?:Damage|Wounds)(?: each)?\\)?`, 'i')))) each = eachSanity = m[1];
  const level = /Hits? that do(?:es)? (?:Sanity )?Damage equal to (?:their|your) Hero Level/i.test(rest);
  if (level) rest = rest.replace(/ that do(?:es)? (?:Sanity )?Damage equal to (?:their|your) Hero Level/i, '');

  // Everything else: a verb, then "N things".
  for (const [noun, pattern] of NOUNS) {
    const re = new RegExp(`(?:\\bup to )?\\b(${NUM})\\+? (?:extra |more |of the )?(?:${pattern})(?![a-z])`, 'gi');
    for (const hit of [...rest.matchAll(re)]) {
      const before = rest.slice(0, hit.index);
      const verb = [...before.matchAll(new RegExp(VERB.source, 'gi'))].at(-1)?.[1] || '';
      const what = kindFor(noun, verb, hit[2] || '');
      if (!what) continue;
      const own = { ...what, amount: amountOf(hit[1]), at: hit.index };
      if (own.kind === 'hits' && each) own.each = each;
      if (own.kind === 'horror' && eachSanity) own.each = eachSanity;
      if (['hits', 'horror'].includes(own.kind) && level) own.eachOf = 'level';
      if (own.kind === 'hits' && /, ignoring Armor/i.test(rest)) own.noArmor = true;
      if (minus && ['wounds', 'marker'].includes(own.kind)) own.minus = minus;
      if (own.kind === 'wounds' && /ignoring Defense(?:\/\w+)? (?:and|or) Armor|no Defense or Armor/i.test(rest)) own.noArmor = true;
      if (['wounds', 'sanity'].includes(own.kind) && /permanent/i.test(rest)) own.kind = own.kind === 'sanity' ? 'permSanity' : 'permHealth';
      found.push(own);
      rest = rest.slice(0, hit.index) + '~'.padEnd(hit[0].length) + rest.slice(hit.index + hit[0].length);
    }
  }
  if ((m = rest.match(/\b(recovers?|discards?|loses?) all (?:of )?(?:their |your )?Grit\b/i))) { found.push({ kind: /^r/i.test(m[1]) ? 'grit' : 'loseGrit', amount: '20', at: m.index }); cut(m[0]); }
  if ((m = rest.match(/\b(?:recovers?|gives?[^.]*?) (?:a|1) Grit/i))) { found.push({ kind: 'grit', amount: '1', at: m.index }); cut(m[0]); }
  if (/^heals? all wounds/i.test(rest)) { found.push({ kind: 'heal', amount: '999', at: 0 }); cut(/heals? all wounds/i); }
  if ((m = rest.match(/\brolls? (?:once )?on (?:the )?(Injury|Madness|Mutation)(?: (?:table|chart))?/i))) { found.push({ kind: 'chart', chart: m[1], amount: '1', at: m.index }); cut(m[0]); }
  if (/^heals? all sanity/i.test(rest)) { found.push({ kind: 'healSanity', amount: '999', at: 0 }); cut(/heals? all sanity/i); }
  // The Depth Track.
  if ((m = rest.match(/\bswap the positions of the Hero Party marker and the Darkness marker(?: on the Depth Track)?/i))) { found.push({ kind: 'swap', amount: '1', at: m.index }); cut(m[0]); }
  if ((m = rest.match(/\b(adds?|removes?) (an|\d|D3) Archive markers?(?: (?:to|from) the Depth Track)?/i))) { found.push({ kind: 'archive', amount: amountOf(m[2]), ...(/^r/i.test(m[1]) ? { back: true } : {}), at: m.index }); cut(m[0]); }
  if ((m = rest.match(/\bmoves? (?:the )?(Darkness|Hero (?:Posse|Party))(?: marker)? (?:up to )?(\d|D3(?:\+\d)?|D6) (?:steps?|spaces?) (forward|back(?:ward)?)/i))
    || (m = rest.match(/\b(Darkness)(?: marker)?(?: immediately)? moves? (\d|D3(?:\+\d)?|D6) (?:steps?|spaces?) (forward|back(?:ward)?)/i))) {
    found.push({ kind: /dark/i.test(m[1]) ? 'darkness' : 'depth', amount: m[2].toUpperCase(), ...(/back/i.test(m[3]) ? { back: true } : {}), at: m.index }); cut(m[0]);
  } else if ((m = rest.match(/\bmove Darkness back (\d)/i))) { found.push({ kind: 'darkness', amount: m[1], back: true, at: m.index }); cut(m[0]); }
  // "2 Wounds, ignoring Defense" is fully read once the number is.
  rest = rest.replace(/,? ?\(?(?:while )?(?:ignoring|with no|no|without) (?:Defense|Willpower)(?:\/Willpower)?(?: (?:and|or) (?:Spirit )?Armor)?(?: saves?)?\)?/gi, ' ')
    .replace(/on the Depth Track|to the (?:top of the )?stack|and add (?:it|them)|\(any mix\)/gi, ' ');
  return { effects: found.sort((a, b) => a.at - b.at).map(({ at, ...e }) => e), rest };
}

const FIRST = '(?:takes?|rolls?|discards?|draws?|loses?|pays?|recovers?|removes?|moves?|heals?|gains?|spends?|adds?|fight|(?:every|each) hero)';
const OR = new RegExp(`,? or (?=${FIRST}\\b)`, 'i');
const VERB_FIRST = new RegExp(`^${FIRST}\\b`, 'i');
const BOARD = new Set(['darknessCard', 'growingDread', 'darkness', 'depth', 'archive', 'swap', 'attack']);
const COST = new Set(['hits', 'horror', 'corruption', 'corruptionPoint', 'wounds', 'sanity', 'permSanity', 'permHealth', 'loseGrit', 'loseDarkStone', 'loseGold', 'marker', 'growingDread', 'chart']);
const SUBJECT = [
  [/\b(?:a|gives a) random hero\b|\(random hero\)/i, 'random'],
  [/\bany hero that passes\b/i, 'same'],
  [/\bevery other hero\b/i, 'others'],
  [/\bany number of heroes\b|^any heroes\b/i, 'some'],
  [/\beach hero that made the test\b|\ball pulling heroes\b/i, 'same'],
  [/^(?:one|1|a|another) random hero\b|^random hero\b|\b(?:one|a) random hero (?:also |must |may |gains |takes )/i, 'random'],
  [/\b(?:every|each|all)(?: the)? heroe?s?\b(?! that (?:fail|failed))/i, 'each'],
  [/^(?:any )?one hero\b|^any hero\b|^a hero\b/i, 'one'],
];

/** Steps for a list of { text, when } lines. `asks` collects what only the players know. */
function read(lines, { asks, who: startWho, thenWho = null, later = true, key }) {
  const steps = [], waits = [], triggers = [];
  let testNo = 0, main = null, from = null, waiting = null, orNext = false, sameNext = false, group = startWho || 'each', last = null, before = null, unknown = false;
  const put = (step) => { steps.push({ ...step, ...(from ? { from } : {}) }); return steps.at(-1); };
  const note = (text, when) => put({
    note: text.replace(/^(?:- |[,;: ~])+/, '').replace(/^Gain \d+ XP(?: as [^.,]*)?,? (?:and|but) (?=\w)/i, '').replace(/^./, (c) => c.toUpperCase()), ...(when ? { when } : {}),
  });
  /** `when` for something that happens to the whole Posse: did anyone pass, or fail? */
  const posseWide = (when) => (when?.hero && !when.die ? { posse: when.rolled ? 'any' : when.hero === 'pass' ? 'anyPass' : when.hero === 'fail' ? 'anyFail' : 'any', ...(when.rolled ? { rolled: when.rolled } : {}) } : when);

  function addTest(test, { who, when, label }) {
    const id = `${key}#${testNo++}`;
    if (!who) asks.push({ id, type: 'target', label });
    if (who === 'one' || who === 'some') asks.push({ id, type: who === 'one' ? 'hero' : 'heroes', label });
    if (who === 'random') asks.push({ id, type: 'hero', label, random: true }); // The DM may name the Hero instead.
    const cond = who === 'same' ? when : posseWide(when);
    put({ test, who: who || 'ask', id, ...(cond ? { when: cond } : {}) });
    from = id; group = 'same';
    return id;
  }

  function effect(text, when, subject, shown, soft = false) {
    if (/^these (?:horror )?hits do/i.test(text) && last) { const d = text.match(/do (\d)/)?.[1]; if (d) { last.do.each = d; return; } }
    const cap = text.match(/^limit (\d+)/i);
    if (cap && last) { last.max = +cap[1]; return; }
    if (unknown) { note(shown, when); return; }
    // An Attack: from the Threat deck, or by the printed Enemies.
    const atk = text.match(/\b(?:(ambush )?attack|(ambush))(?:!|\s+-|\s+—|\s+with|$)[\s—-]*(.*)$/i) || (/\bdraw a threat\b/i.test(text) ? [text, '', '', 'Draw a Threat'] : null);
    if (atk && !/\binstead of\b|\bcounts as\b|\bautomatically an\b/i.test(text)) {
      const named = atk[3] && !/^(?:draw a threat(?: card)?\.?|you are attacked by an otherworld threat[^.]*\.?|\W*)$/i.test(atk[3]);
      const count = text.slice(0, text.indexOf(atk[0])).match(/^for (?:each|every) (\d)(\+)? rolled/i); // "For each 1 rolled, Ambush Attack! D3 Hungry Dead"
      put({ who: group, ...(count ? { times: { dice: [+count[1], count[2] ? 6 : +count[1]] } } : {}), do: { kind: 'attack', ...(named ? { enemies: text.slice(text.indexOf(atk[0])).trim() } : { ambush: !!(atk[1] || atk[2]) }) }, ...(when ? { when } : {}) });
      const lead = text.slice(0, text.indexOf(atk[0]));
      if (lead && readEffects(lead).effects.length) effect(lead, when, subject, lead, soft);
      return;
    }
    // "Gain 25 XP and each Hero may draw a Scavenge card": the XP is only for the Hero that passed.
    const split = subject === 'each' && text.match(/^(.*?)(?:,? and|, but|;) (?=(?:each|every|all)(?: the)? heroe?s?\b)/i);
    if (split && readEffects(split[1]).effects.length) {
      effect(split[1], when, null, split[1], soft);
      effect(text.slice(split[0].length), when, 'each', text.slice(split[0].length), soft);
      return;
    }
    // "Recover a Grit or remove a Corruption Point": the player picks when it happens.
    const lead = text.match(/^(.*?\b(?:may|must)\b(?: either)?(?: choose:?)?\s+|either )/i)?.[0] || '';
    const options = text.slice(lead.length).split(OR);
    if (options.length > 1 && VERB_FIRST.test(options[0]) && !/\bunless\b|\bfor (?:each|every)\b/i.test(text) && !/\b(enemies|enemy|ally|allies)\b/i.test(text)) {
      const parts = options.map((o) => ({ label: o.replace(/[.,;\s]+$/, '').replace(/^./, (c) => c.toUpperCase()), steps: read([{ text: o }], { asks: [], who: 'chosen', later: false, key: key + '|' }).steps }));
      if (parts.some((o) => o.steps.some((x) => x.do && x.do.kind !== 'draw'))) {
        if (/\bmay\b/i.test(lead)) parts.push({ label: 'Neither', steps: [] });
        // "...or Every Hero takes 2 Corruption Hits" is one decision for everyone.
        const who = parts.some((o) => o.steps.some((x) => x.who === 'each')) ? 'posse' : subject || group;
        const cond = who === 'same' ? when : from ? posseWide(when) : when;
        put({ who, either: parts, ...(cond ? { when: cond } : {}) });
        return;
      }
    }
    let t = text, times = null;
    for (const [re, make] of TIMES) { const k = t.match(re); if (k) { times = make(k); t = t.replace(k[0], ' '); break; } }
    const { effects, rest } = readEffects(t);
    const may = t.search(/\bmay\b/i);
    const unread = !effects.length || /\bmay (?:spend|use \d+ Grit|pay|give up|discard(?! (?:up to )?\S+ Corruption))\b/i.test(text) || /\bdraw and play a Growing Dread|\bNothing Here\b/i.test(text)
      || /\b(for (each|every)|per|equal to|times|plus an extra)\b/i.test(rest) || (times?.dice && !from)
      || (may >= 0 && readEffects(t.slice(may)).effects.some((e) => COST.has(e.kind)))
      || / or (?!higher|more|less)/i.test(rest) || /\b(unless|if|instead|that does so)\b/i.test(rest)
      || /\b(enemies|enemy|models|allies|ally)\b/i.test(text.replace(/\bfrom (?:one of )?(?:these |\w+ )*enemies/i, ''));
    if (unread) { if (RULE.test(text)) note(shown, when); return; }
    const who = subject || group;
    for (const e of effects) {
      const cond = soft && times?.dice ? null : who === 'same' ? when : from ? posseWide(when) : when;
      const step = put({ who, do: e, ...(cond ? { when: cond } : {}), ...(times ? { times } : {}) });
      if (['hits', 'horror', 'corruption'].includes(e.kind)) last = step;
    }
    const left = rest.replace(/\b(?:draws?|adds?|gains?|discards?|loses?|removes?|takes?)\b(?=[^.~]{0,12}~)/gi, '').replace(/\b(as|taken|pulled|found|discovered|scattered|to see) .*$/i, '');
    if (LEFTOVER.test(left)) note(shown, when);
  }

  for (const line of lines) {
    // Waiting text runs on only when the next line clearly continues it.
    if (waiting && (JSON.stringify(line.when) !== before || !line.text
      || !(/:$/.test(waiting.text.at(-1)) || /^(if|also, if|either way|- |or\b|heroes that|on the roll|once an|(agility|cunning|spirit|strength|lore|luck) \d)/i.test(line.text.trim())))) waiting = null;
    before = JSON.stringify(line.when);
    unknown = false;
    if (line.plain) { note(line.plain, line.when); continue; }
    if (line.action) { // Something each player decides for their own Hero.
      const own = [];
      const inner = read([{ text: line.text }], { asks: own, who: 'some', later: false, key: `${key}!${line.action}` });
      if (line.plus) for (const s of inner.steps) if (s.test) s.test = { ...s.test, plus: line.plus };
      triggers.push({ label: line.action, text: line.text, steps: inner.steps, ...(line.when ? { when: line.when, from: main } : {}), asks: [{ id: 'some', type: 'heroes', label: 'Which Heroes?', none: true }, ...own.filter((a) => a.random || !['hero', 'heroes'].includes(a.type))] });
      continue;
    }
    if (line.repeat) {
      const inner = read([{ text: line.repeat }], { asks, who: line.each || line.single ? 'chosen' : 'random', later: false, key: `${key}~` });
      put({ repeat: inner.steps, ...(line.single ? { single:true } : {}), ...(line.each ? { each: true } : {}), ...(line.when ? { when: line.when } : {}) });
      continue;
    }
    if (line.test) { // A structured test: the icon says who takes it.
      const id = addTest(line.test, { who: line.who || (main ? null : startWho), when: line.when, label: `${line.test.stats.join(' and ')} ${line.test.target}+` });
      if (!line.when) main = id;
      continue;
    }
    if (line.die) { put({ die: true, ...(line.when ? { when: line.when } : {}) }); continue; }
    if (line.main && main) { from = main; group = 'same'; } // Back to the card's own test after one inside its results.
    let when = line.when || null, soft = false;
    const queue = sentences(line.text);
    while (queue.length) {
      const original = queue.shift();
      let s = original.replace(/^(?:[-•—,;:.]?\s+|[•—,;:.])+/, '').replace(/^- /, '');
      let m;
      if (/^or\.?$/i.test(s)) { orNext = true; continue; }
      if (/^the same hero must then make the following:?$/i.test(s)) { sameNext = true; continue; }
      if (/^(no effect|choose:?|nothing happens)/i.test(s)) continue;
      // A numbered row: "1-2 Awakening - ..."
      if ((m = s.match(/^(\d)(?:-(\d))?\s+(?=['"“A-Z+-])(?!xp)/i)) && /^\d(-\d)?\s+['"“A-Z+-]/.test(s) && !/^\d+ (success|hero|wound|grit|XP)/i.test(s)) {
        when = { die: [+m[1], +(m[2] || m[1])] }; waiting = null; soft = false;
        s = s.slice(m[0].length);
        const title = s.match(/^['"“]?[A-Z][^.!]{1,45}?['"”!?]* ?(?: - | — |: )/);
        if (title && !/attack/i.test(title[0])) s = s.slice(title[0].length);
        if (!s) continue;
      }
      const shown = s;
      const fresh = /^(?:also,? )?(roll a D6|every hero immediately|all heroes immediately|each hero immediately|attack!)/i.test(s);
      if (waiting && !fresh && !LATER.test(s)) { waiting.text.push(shown); continue; }
      if ((m = s.match(/^(then|either way|afterward|also|otherwise|and)\b[\s,.:—…-]*/i))) {
        const word = m[1].toLowerCase();
        s = s.slice(m[0].length); if (!s) continue;
        if (word === 'otherwise') {
          if (when?.posse === 'anyFail') when = { posse: 'noFail' };
          else if (when?.hero === 'fail') when = { hero: 'pass' };
          else if (when?.hero === 'pass') when = { hero: 'fail' };
          else if (unknown) { note(shown, when); continue; }
        } else if (word !== 'also' && word !== 'and') { when = line.when || null; soft = false; if (!line.when) unknown = false; }
        else if (/^roll a D6/i.test(s)) when = null;
      }
      for (let again = true; again;) {
        again = false;
        for (const [re, make] of CONDITIONS) {
          if (!(m = s.match(re))) continue;
          const next = make(m);
          when = next.die && when && !when.die ? { ...when, ...next } : next;
          soft = false; unknown = false; again = true;
          s = s.slice(m[0].length).replace(/^(?:[\s,:;]+|[-—] |then |also |and )+/i, '');
          break;
        }
      }
      if (!s) continue;
      // A rule that waits for something. It may still start with something that happens now.
      if (/^for (?:each|every) (?:\d|roll|die|success)/i.test(s) && !soft && !when?.die) when = line.when || null; // A new count over the same dice.
      const wait = later && !fresh && s.match(LATER);
      if (wait) {
        const head = /^(gain|take|heal|recover|lose)\b/i.test(s) && s.slice(0, wait.index).replace(/,? (?:and|but)(?: you(?: are| get)?)?[^,]*$/i, '');
        if (head && readEffects(head).effects.length) { effect(head, when, null, head, soft); note(shown, when); continue; }
        waits.push(waiting = { text: [shown], when, from });
        continue;
      }
      if (fresh) waiting = null;
      if (/^if\b/i.test(s)) { unknown = true; note(shown, when); continue; }
      if (/\broll a D6[.:]?$/i.test(s)) {
        const head = s.replace(/,? ?(?:and )?(?:also )?roll a D6[.:]?$/i, '');
        if (/\bfor (each|every)\b/i.test(head)) { unknown = true; note(shown, when); continue; }
        if (head) effect(head, when, SUBJECT.find(([re]) => re.test(head))?.[1] || null, head, soft);
        put({ die: true, ...(when ? { when } : {}) });
        continue;
      }
      // A save that is not a skill.
      if ((m = s.match(/^(.*?)must (?:make|pass) a (?:single )?Willpower (?:save|test)\.?/i))) {
        addTest({ save: 'Willpower', stats: ['Willpower'] }, { who: SUBJECT.find(([re]) => re.test(m[1]))?.[1] || startWho || 'each', when, label: 'Willpower' });
        when = null; soft = false;
        continue;
      }
      // A skill test inside the sentence.
      m = s.match(new RegExp(`(?:\\b(?:must |may )?(?:then |immediately |also |either )*(?:make|pass|attempt|take|test|try|tests)s? )?(?:an? )?${STAT}(?: (&|and|or) ${STAT})? ([2-6])\\+(?: (?:skill )?tests?)?(?: (?:to|against) [^,.:]*)?`, 'i'));
      if (m && !unknown && !/\blava|hits to banish|this becomes\b/i.test(s)) {
        const head = s.slice(0, m.index).replace(/[\s,:(-]*(?:and|must|may|then)*[\s,:(-]*$/i, '');
        const colon = /^\s*[:.]?/.exec(s.slice(m.index + m[0].length))[0].includes(':');
        let after = s.slice(m.index + m[0].length).replace(/^[\s:,.)-]+/, '');
        if (orNext) { // "Lore 5+ or Agility 6+": the Hero uses the better one.
          orNext = false;
          const t = steps.findLast((x) => x.test);
          t.test.or = { stats: [m[1]], target: +m[4] };
          const asked = asks.find((a) => a.id === t.id);
          if (asked) asked.label += ` or ${m[1]} ${m[4]}+`;
          if (after) queue.unshift(after);
          continue;
        }
        const subject = SUBJECT.find(([re]) => re.test(head))?.[1];
        if (head && readEffects(head).effects.length) effect(head, when, subject, head, soft);
        const same = sameNext || /same hero/i.test(head) || (from && !subject && (/immediately|then/i.test(m[0]) || when?.hero));
        sameNext = false;
        addTest({ stats: [m[1], m[3]].filter(Boolean), best: m[2]?.toLowerCase() === 'or', target: +m[4] },
          { who: same ? 'same' : subject || (from ? thenWho : startWho), when, label: `${m[1]}${m[3] ? ` ${m[2] === 'or' ? 'or' : 'and'} ${m[3]}` : ''} ${m[4]}+` });
        when = null; soft = false;
        const alt = after.match(new RegExp(`^or (${STAT} [2-6]\\+)`, 'i'));
        if (alt) { queue.unshift('Or.', after.slice(3)); continue; }
        if (/^or /i.test(after)) after = 'If failed, ' + after.slice(3);
        else if (colon) { when = { hero: 'pass' }; soft = true; } // "Luck 5+: Draw a Loot card."
        if (after) queue.unshift(after[0].toUpperCase() + after.slice(1));
        continue;
      }
      effect(s, when, SUBJECT.find(([re]) => re.test(s))?.[1] || null, shown, soft);
    }
  }
  for (const w of waits) {
    const text = w.text.join(' ');
    from = w.from;
    if (/must encounter .* again/i.test(text) && main) { // The card's own test, for whoever it happened to.
      const id = (x) => (x ? x + '@' : x);
      const again = steps.filter((x) => !x.note).map((x) => ({ ...x, ...(x.id ? { id: id(x.id) } : {}), ...(x.from ? { from: id(x.from) } : {}), ...(x.id === main ? { who: 'one' } : {}) }));
      triggers.push({ text, steps: again, asks: [{ id: id(main), type: 'hero', label: 'Which Hero?' }] });
      continue;
    }
    const own = [];
    const plain = text.replace(/ ?\(unless [^)]*\)/gi, '').replace(/ unless on an? [^,.]*Map Tile/gi, '');
    const all = /\b(every|each|all) hero|\bheroes\b/i.test(w.text[0]) && !/^(any hero|the first time a hero|any ?time a hero)/i.test(w.text[0]);
    const inner = read([{ text: plain }], { asks: own, who: all ? 'each' : 'one', later: false, key: `${key}@${triggers.length}` });
    if (!inner.steps.some((x) => x.test || x.either || (x.do && x.do.kind !== 'draw'))) { note(text, w.when); continue; } // Only offer a button when the app can really do something.
    const onHero = (x) => x.either || (x.do && !BOARD.has(x.do.kind));
    const asked = own.some((a) => !a.random);
    if (!asked && inner.steps.some((x) => x.who === 'one' && onHero(x))) own.push({ id: 'hero', type: 'hero', label: 'Which Hero?' });
    else if (!asked && inner.steps.some((x) => x.who === 'each' && (onHero(x) || x.test))) own.push({ id: 'some', type: 'heroes', label: 'Which Heroes?' });
    askRandom(inner.steps, own);
    triggers.push({ text, steps: inner.steps, asks: own, ...(w.when ? { when: w.when, from: w.from } : {}) });
  }
  return { steps, triggers };
}

const TARGET = (t) => (!t ? null : /lantern/i.test(t) ? 'one' : /ending|each hero|all heroes|every/i.test(t) ? (/ending/i.test(t) ? 'one' : 'each') : /random/i.test(t) ? 'random' : /one|chosen/i.test(t) ? 'one' : null);
const parseTest = (t) => {
  const text = typeof t === 'string' ? t : `${t?.stat} ${t?.target}`;
  const m = text.match(new RegExp(`^${STAT}(?: (?:&|and) ${STAT})? ([2-6])\\+`, 'i'));
  return m && { stats: [m[1], m[2]].filter(Boolean), target: +m[3] };
};

/** Options the card itself offers. */
export function cardChoices(card) {
  const printed = RULES_BY_NAME[card?.name];
  if (printed?.choices) return printed.choices.map((c) => c.label);
  if (card?.rules || printed) return [];
  if (card?.choices?.length) return card.choices.map((c) => c.label);
  const text = String(card?.effect || '');
  return /^Choose:/i.test(text) ? [...text.matchAll(/^- ([^:\n(]+)/gm)].map((m) => m[1].trim()) : [];
}

/** "One Random Hero takes 6 Hits" has no test, but the DM may still name the Hero. */
function askRandom(steps, asks) {
  if (steps.some((s) => s.who === 'random' && (s.either || (s.do && !BOARD.has(s.do.kind))))) asks.push({ id: 'random', type: 'hero', label: 'Which Random Hero?', random: true });
}

const rule = (r) => (typeof r === 'string' ? { text: r } : r);

function body(c, { target, when = null, mentionsHeroes }) {
  const lines = [];
  if (!c) return lines;
  const test = c.test && parseTest(c.test);
  const effects = [c.effect, c.effectText, ...(Array.isArray(c.effects) ? c.effects : [])].filter((x) => typeof x === 'string');
  // Blasted Wastes cards repeat the test in their text.
  const inline = typeof c.test === 'string' && new RegExp(`${STAT} [2-6]\\+`).test(effects.join(' '));
  if (c.rules) return c.rules.map(rule);
  if (test && !inline) {
    lines.push({ test, who: target || mentionsHeroes, when });
    for (const t of [c.test.success].flat()) if (t) lines.push({ text: t, when: { hero: 'pass' }, main: true });
    for (const t of [c.test.fail].flat()) if (t) lines.push({ text: t, when: { hero: 'fail' }, main: true });
  } else if (c.test && !test && typeof c.test === 'object') {
    lines.push({ text: `${c.test.stat} ${c.test.target} test. ${[c.test.success, c.test.fail].flat().filter(Boolean).join('. ')}` });
  }
  for (const e of effects) for (const part of e.split('\n')) if (part.trim() && !/^(?:(?:one|each|random) hero makes the test$|roll a number of dice equal to your \w+ \(this is considered)/i.test(part.trim())) lines.push({ text: part, when });
  return lines;
}

/** What the app will do for a card. `choice` is the option taken, `die` a D6 already rolled for its table. */
export function planCard(card, { choice = null, die = null, targets = {} } = {}) {
  const empty = { asks: [], steps: [], triggers: [], choices: [] };
  if (!card) return empty;
  if (typeof card === 'string') card = { effect: card };
  const printed = !card.rules && RULES_BY_NAME[card.name];
  if (Array.isArray(printed)) card = { ...card, rules: printed };
  else if (printed) card = { name: card.name, target: card.target, choices: printed.choices };
  if (!card.target && TARGET_BY_NAME[card.name]) card = { ...card, target: TARGET_BY_NAME[card.name] };
  const choices = card.rules ? [] : cardChoices(card);
  if (choices.length && choice == null) return { ...empty, choices };
  const key = card.name || card.id || 'card';
  const branch = choices.length ? card.choices?.[choice] : null;
  const all = JSON.stringify([card.effects, card.effect, branch, card.test]);
  // "If more than half the Heroes fail" can only follow a test that every Hero took.
  const group = /(at least one|any|more than half|all|no|half or more|fewer than half)[^."]{0,18} hero(es)? (in the posse )?(fail|pass)|for every hero that fails|for every 2 heroes/i.test(all) ? 'each' : null;
  const own = (branch?.effects || []).join(' ').match(/\b(one|each|random) hero makes the test/i)?.[1];
  const target = TARGET(card.target);
  let lines;
  // Older pending cards also carry the printed retry as a separate action.
  // Resolve all attempts under the same encounter receipt.
  if (card.id === 'fortress_ittan_momen_attack' && card.rules?.[1]?.text)
    lines = [{repeat:card.rules[1].text, single:true}];
  else if (['forest_sinking_soil','belly_aggressive_immune_response'].includes(card.id) && typeof card.rules?.[0] === 'string') {
    lines = [{repeat:card.rules[0].replace(/^Each Hero: /,''), each:true}];
    if (card.id === 'forest_sinking_soil') lines.push({plain:'Heroes who passed get +2 Move during their next Activation.'}, {text:'Random Hero: Draw a Loot card.'});
  } else if (card.rules) lines = card.rules.map(rule);
  else {
    lines = [];
    if (choices.length && !branch) { // Choices written inside the text.
      const part = String(card.effect).split('\n').filter((l) => /^- /.test(l))[choice] || '';
      lines.push({ text: part.replace(/^- [^:(]+(?=[:(])/, '').replace(/^: ?/, '').replace(/^\((.*?)\):/, '$1:') });
    } else {
      lines.push(...body(card, { target, mentionsHeroes: group }));
      if (branch) lines.push(...body(branch, { target: own ? TARGET(own + ' hero') : target, mentionsHeroes: group }));
    }
    const follow = card.followUp;
    if (follow?.test) lines.push(...body({ test: follow.test }, { target: TARGET(follow.target) || target }));
    if (follow?.effects) for (const text of follow.effects) lines.push({ text });
    const table = card.rollTable?.dice === 'D6' ? card.rollTable.results : follow?.roll === 'D6' ? follow.table : null;
    if (table) {
      lines.push({ die: true, when: card.rollTable && card.test ? { posse: 'anyPass' } : null });
      for (const [range, row] of Object.entries(table)) {
        const [lo, hi = lo] = range.split(/[-–]/).map(Number);
        const when = { die: [lo, hi], ...(card.rollTable && card.test ? { posse: 'anyPass' } : {}) };
        lines.push(...(typeof row === 'string' ? [{ text: row, when }] : body(row, { target, when })));
      }
    }
    if (typeof card.notes === 'string') lines.push({ text: card.notes });
  }
  const asks = [];
  const plan = read(lines, { asks, who: target, thenWho: typeof card.test === 'string' ? 'same' : null, key });
  // Never leave a card with nothing to show.
  if (!plan.steps.length && !plan.triggers.length) for (const l of lines) if (l.text && !/^(no effect|nothing happens|some things)/i.test(l.text)) plan.steps.push({ note: l.text });
  // An answer given before for this card's icon.
  const open = [];
  for (const a of asks) {
    const known = a.type === 'target' && targets[a.id];
    if (!known) { open.push(a); continue; }
    for (const s of plan.steps) if (s.id === a.id) s.who = known;
    if (known === 'one' || known === 'random') open.push({ ...a, type: 'hero', ...(known === 'random' ? { random: true } : {}) });
  }
  if (plan.steps.some((s) => s.who === 'one' && s.do && !BOARD.has(s.do.kind))) { if (!open.some((a) => a.type === 'hero')) open.push({ id: 'hero', type: 'hero', label: 'Which Hero?' }); }
  askRandom(plan.steps, open);
  return { ...plan, asks: open, choices, given: die };
}
