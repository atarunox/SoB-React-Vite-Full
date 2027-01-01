// The plain stat boosts on Elite abilities ("+3 Health", "Melee To Hit is now 3+"), worked out
// each time the Fight asks. Nothing is written on the group, so a taken-off Elite leaves nothing behind.
// Anything with a condition, or about other Enemies, stays with the DM and is listed as such.
import { traitChange } from './enemyTraitCards.js';

const STAT = '(?:Health|Combat|Defense|Damage|Initiative|Move|Shots?|Armor)';
const FLAT = [
  [/^\+(\d+) Health per Hero$/i, (n) => ({ perHero: n })],
  [/^([+-]\d+) (Health|Combat|Defense|Initiative|Move)$/i, (n, key) => ({ [key.toLowerCase()]: n })],
  [/^([+-]\d+) Shots?(?: (?:with|on) (?:all |their |its )*Ranged Attacks?)?$/i, (n) => ({ shots: n })],
  [/^([+-]\d+) Damage(?: on (?:all |their |its |of )*Attacks)?$/i, (n) => ({ damage: n })],
  [/^([+-]\d+) Damage on (?:all |of |their |its )*(?:Combat|Melee) (?:Hits|Attacks)$/i, (n) => ({ meleeDamage: n })],
];
// Parts that are not a stat, and are read elsewhere or by the DM. They never carry a condition.
const ASIDE = /^(?:(?:is |are )?(?:now |increased to |reduced to |gains? |has |have )*(?:Tough|Endurance|Regeneration|Fear|Terror|Unspeakable Terror|Tenacious|Armor \d\+|Cover \d\+|Escape \d\+)(?: \(?\d+\)?)?|(?:gains? |and )*(?:the )?(?:Keyword \w+|\w+ Keyword)|(?:gains? )?Assault|ignores? Armor|always ignores? Armor|moves? through (?:other )?models)$/i;
const CONDITION = new RegExp(`^[+-]\\d+ ${STAT}|\\b(?:for each|while|when|against|vs)\\b`, 'i');
const WORD = (w) => w.toLowerCase().replace(/[’']s$|'$/g, '').replace(/ves$/, 'f').replace(/ies$/, 'y').replace(/men$/, 'man').replace(/s$/, '');

/** Is "Hell Vermin" (or "This Enemy", "It") the group itself? "All other Enemies" and named weapons are not. */
function isSelf(subject, name) {
  const rest = subject.replace(/^(?:All |The |A |An )+/i, '').trim();
  if (!rest || /^(?:This Enemy(?:[’']s)?|It|He|Its|Their)$/i.test(rest)) return true;
  if (/\bother\b|\bEnem|\bHero/i.test(rest)) return false;
  const mine = String(name || '').toLowerCase().split(/[^\p{L}\d'’.]+/u).map(WORD);
  return rest.split(/[^\p{L}\d'’.]+/u).filter((w) => !/^(?:of|the)$/i.test(w)).every((w) => mine.includes(WORD(w)));
}

const merge = (into, add) => {
  for (const [k, v] of Object.entries(add)) into[k] = k === 'set' ? { ...into.set, ...v } : Array.isArray(v) ? [...(into[k] || []), ...v] : (into[k] || 0) + v;
};

/** One sentence: { stats, left }. `left` when a number in it still needs the DM. */
function sentence(text, name) {
  let s = text.trim().replace(/\.$/, ''), m;
  const self = (subject) => isSelf(subject, name);
  if (!s) return { stats: {}, left: false };
  const number = /[+-]\d|\bnow\b.*\d|\bdo \d/.test(s);
  const none = { stats: {}, left: number };
  // "Hell Vermin Combat Hits are now +2 Damage each"
  if ((m = /^(.*?)\s*\b(Combat|Melee|Ranged) (?:Hits|Attacks) (?:are|do|deal|is)(?: both)?(?: now)? (?:Damage )?\+(\d+)(?: Damage)?(?: each)?(.*)$/i.exec(s)) && self(m[1])) {
    const add = { [/ranged/i.test(m[2]) ? 'rangedDamage' : 'meleeDamage']: Number(m[3]) };
    return !m[4] || /^ and (?:always )?ignores? (?:Shields and )?Armor$/i.test(m[4]) ? { stats: add, left: false } : none;
  }
  if ((m = /^(.*?)\s*\b(?:Hits deal|Attacks are|Attacks do)(?: now)? (?:\+(?=\d+ Damage)|Damage \+)(\d+)(?: Damage)?(?: each)?$/i.exec(s)) && self(m[1])) return { stats: { damage: Number(m[2]) }, left: false };
  if ((m = /^(.*?)\s*\bCombat Hits (?:are now Damage (\d+)|now do (\d+) Damage)(?: each)?$/i.exec(s)) && self(m[1])) return { stats: { set: { meleeDamage: Number(m[2] || m[3]) } }, left: false };
  if ((m = /^(.*?)\s*\bRanged Attack has \+(\d+) Shots?$/i.exec(s)) && self(m[1])) return { stats: { shots: Number(m[2]) }, left: false };
  // "Hell Vermin are +2 Move and ..."
  if (!/^[+-]\d/.test(s) && (m = /^(.*?)\s*\b(?:is|are|has|have|gains?|gets?)\b (?=(?:now |also |an? |extra |both )*(?:[+-]\d|Defense \d|Armor \d|Range|Melee|Fear|Terror|Tough|Escape|Endurance))/i.exec(s))) {
    if (!self(m[1])) return none;
    s = s.slice(m[0].length);
  }
  const stats = {};
  let more = false;
  for (const raw of s.split(/,\s*(?:and\s+)?|\s+and\s+(?=(?:is |are |has |now |gains? |\+|-|\d|Melee|Range|always|increased|reduced|moves?|ignores?|Tough|Fear|Regeneration|Keyword|its |their |an? |Heal|any|may|re-|uses|when))|\s*&\s*/i)) {
    const part = raw.trim().replace(/^(?:and |is |are |has |have |now |also |gains? |an? |extra )+(?=[+-]\d|Defense|Melee|Range)/i, '');
    const hit = FLAT.find(([re]) => re.test(part));
    if (hit) { const [, n, key] = hit[0].exec(part); merge(stats, hit[1](Number(n), key)); continue; }
    if ((m = /^(.*?)\s*\b(Melee|Ranged?|Range|Ranged and Melee|Melee and Ranged?|Melee To Hit and Ranged) To Hit (?:(?:is|are) )?(?:now |both )*(\d\+)(?: now)?$/i.exec(part)) && self(m[1])) {
      merge(stats, { set: { ...(/melee/i.test(m[2]) && { meleeToHit: m[3] }), ...(/rang/i.test(m[2]) && { rangedToHit: m[3] }) } }); continue;
    }
    if ((m = /^Defense (\d)$/i.exec(part))) { merge(stats, { set: { defense: Number(m[1]) } }); continue; }
    if ((m = /(?:Keyword (\w+)|the (\w+) Keyword|(\w+) Keyword)$/i.exec(part)) && ASIDE.test(part)) { merge(stats, { keywords: [m[1] || m[2] || m[3]] }); continue; }
    if (ASIDE.test(part)) continue;
    // One weapon of several: the DM adds it.
    if (/^[+-]\d+ (?:Shots?|Damage) with (?:the|their) /i.test(part) && !/\bfor each\b/i.test(part)) { more = true; continue; }
    // "+1 Defense and immune to Explosives": the boost stands, the rest is its own rule.
    if ((m = /^([+-]\d+ \w+(?: per Hero)?) and (?!.*\b(?:for each|while|when|against|vs|if)\b)(.*)$/i.exec(part))) {
      const first = FLAT.find(([re]) => re.test(m[1]));
      if (first) { const [, n, key] = first[0].exec(m[1]); merge(stats, first[1](Number(n), key)); more ||= /[+-]\d/.test(m[2]); continue; }
    }
    // A boost with a condition covers the whole list before it too: leave all of it.
    if (CONDITION.test(part)) return none;
    more ||= /[+-]\d+ (?!To Hit)/.test(s.slice(s.indexOf(raw)));
    break;
  }
  return { stats, left: more };
}

/** { stats, left }: what an Elite ability always adds, in the shape of a Trait card's `stats`. */
export function eliteBoost(ability, name = '') {
  const text = String(ability?.text ?? ability ?? '').replace(/^.*?\s+[–—-]\s+/, '')
    .replace(/\s*\((?:may be|if any|Immune|Heals)[^)]*\)/gi, '').replace(/\s*\(this may be[^)]*\)/gi, '').replace(/\s+This may be upgraded multiple times\.?/i, '');
  const stats = {};
  let left = false;
  for (const s of text.split(/(?<=[^.\s]{2})[.;]\s+(?=[A-Z+-])/)) {
    const one = sentence(s, name);
    merge(stats, one.stats); left ||= one.left;
  }
  return { stats, left };
}

/** "*The Croxin Beast gains +10 Health and +1 Initiative, for each Elite ability it has." */
function perElite(stats, name) {
  const out = {};
  for (const a of stats.abilities || []) {
    const m = /^\*?(.*?\bgains? .*?),? for each Elite ability (?:it|they|he) ha(?:s|ve)\.?$/i.exec(String(a?.text ?? a).trim());
    if (m) merge(out, sentence(m[1], name).stats);
  }
  return out;
}

const cache = new WeakMap();
/** { stats, done, check }: the group's stats with its Elite abilities, what was added, and what the DM still has to. */
export function eliteStats(group) {
  const list = group?.eliteAbilityList || [], printed = group?.modifiedStats || group?.baseStats || {};
  if (!list.length) return { stats: printed, done: [], check: [] };
  if (cache.has(group)) return cache.get(group);
  let stats = { ...printed };
  // "*While they have any Elite ability, Drowned Dead also gain Melee To Hit 4+."
  for (const a of printed.abilities || []) {
    const any = /^\*?While they have any Elite ability, (.*?) also (gains? .*)$/i.exec(String(a?.text ?? a).trim());
    if (any) stats = traitChange(stats, { name: '', text: '', stats: eliteBoost(`Elite – ${any[1]} ${any[2]}`, any[1]).stats }).stats;
  }
  const done = [], check = [], each = perElite(printed, `${group.name || ''} ${printed.name || ''}`);
  for (const a of list) {
    const { stats: add, left } = eliteBoost(a, `${group.name || ''} ${printed.name || ''}`);
    const { rangedDamage, ...rest } = add;
    // Every Elite ability is worth 5 XP more for the kill.
    const next = traitChange(stats, { name: '', text: '', stats: { ...rest, xp: 5 } });
    stats = Object.keys(each).length ? traitChange(next.stats, { name: '', text: '', stats: each }).stats : next.stats;
    // The Wardens' Stun Blaster is their one Ranged Attack.
    const blaster = /Stun Blasters are now (?:\+(\d) Shot|(\S+) Damage)/i.exec(String(a?.text ?? a));
    if (blaster && stats.ranged) {
      stats.ranged = { ...stats.ranged, ...(blaster[1] ? { shots: Number(stats.ranged.shots) + Number(blaster[1]) } : { damage: blaster[2] }) };
      next.done.push(blaster[1] ? `+${blaster[1]} Shot` : `Ranged Damage ${blaster[2]}`);
    }
    if (rangedDamage && /^(?:Peril|\d*D\d+)$/i.test(stats.ranged?.damage)) {
      stats.ranged = { ...stats.ranged, damage: `${stats.ranged.damage}+${rangedDamage}` };
      next.done.push(`+${rangedDamage} Ranged Damage`);
    } else if (rangedDamage) {
      if (Number.isFinite(Number(stats.ranged?.damage)) && stats.ranged?.damage !== '') { stats.ranged = { ...stats.ranged, damage: Number(stats.ranged.damage) + rangedDamage }; next.done.push(`+${rangedDamage} Ranged Damage`); }
      else next.todo.push(`+${rangedDamage} Ranged Damage`);
    }
    const title = String(a?.text ?? a).split(/\s+[–—-]\s+/)[0];
    const added = next.done.filter((d) => !/ XP$/.test(d));
    if (added.length) done.push({ title, text: added.join(', ') });
    const missing = next.todo.filter((d) => !/ XP$/.test(d));
    if ((left && !blaster) || missing.length) check.push({ title, text: missing.join(', ') });
  }
  if (Object.keys(each).length) { const d = traitChange(printed, { name: '', text: '', stats: each }).done; if (d.length) done.push({ title: 'for each Elite ability', text: d.join(', ') }); }
  const out = { stats, done, check };
  cache.set(group, out);
  return out;
}
export const liveStats = (group) => eliteStats(group).stats;
