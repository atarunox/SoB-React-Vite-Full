// Enemy abilities as data, read from the printed text so scanned cards and
// rolled Elite abilities work too. Defenses (Armor, Tough, Cover) are in
// enemyDefense.js. Nothing here rolls dice or changes a Hero.
//
// enemyMechanics({ abilities, brutal, mechanics }) returns:
//   regeneration   { amount, at, fewHeroes? (1-2 Heroes), manyHeroes? (5-6),
//                    stoppedBySilver? } or null
//   horror         [{ hits, sanity, range, when, test? }]   automatic Horror Hits
//                    range: 'adjacent' | 'tile' | 'tileOrNext' | 'all' | spaces
//                    when: 'heroStart' | 'enemyStart' | 'enemyPhase' | 'turnStart' | 'arrival' | 'fight' (once)
//   horrorSanity   Sanity Damage each Horror Hit does (default 1)
//   toHitDie       { melee, ranged }                 6 or 8
//   rolls          [{ on, attack, ...effects }]      To Hit rolls of `on` or more
//   onHit          [{ attack, needsWound, oncePerTurn, ...effects }]
//   ignores        [{ attack, ignores[] }]           every Hit, not just some rolls
//   onDeath        [{ text }]
//   reinforcements [{ name, dice, on, text }]        rolled at the end of each turn
// Effects: ignores[], damage, damageDice, damageDie, double, hits, heroDefense,
//   corruptionHits, horrorHits, asHorror, heal, extraWounds { count, ignores[] },
//   evenIfBlocked (applies even when Defense stops the Hit), gang (whose rolls),
//   marker { type, count }, test { stat, target } (the Hero avoids the marker).
// When two entries match a roll and both give `hits`, use the higher (an Elite
// ability raises the printed one).
// `alsoRead: true` means the text says more than the fields do, so show it.
// Values can be numbers or dice such as 'D3'. Every entry keeps its `text`.
// A card's own `mechanics` object wins over anything read here.

const MARKERS = { burning: 'fire', bleeding: 'bleeding', poison: 'poison', 'potent poison': 'potentPoison',
  snare: 'snare', webbed: 'web', corroded: 'corroded', 'void venom': 'voidVenom', stunned: 'stunned' };
const MARKER = /(potent poison|void venom|burning|bleeding|poison|snare|webbed|corroded|stunned)\s+(?:markers?|tokens?)/i;
const value = (v) => (v == null ? undefined : /^peril/i.test(v) ? 'Peril' : /^d/i.test(v) ? v.toUpperCase() : Number(v));

// "2 Horror Hits (Brutal: 3)" → the side in play.
const forSide = (text, brutal) => text
  .replace(/([\w+]+(?: or \d)?)(\s*[A-Za-z ]{0,14}?)\s*\(Brutal:\s*([^)]+)\)/gi, (_, normal, between, hard) => (brutal ? hard : normal) + between);

function marker(text) {
  const m = text.match(MARKER);
  if (!m) return undefined;
  const count = text.match(/\b(D\d+|\d)\s+(?:potent poison|void venom|burning|bleeding|poison|snare|webbed|corroded|stunned)\s+markers?/i)?.[1];
  return { type: MARKERS[m[1].toLowerCase()], count: value(count) ?? 1 };
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== false && !(Array.isArray(v) && !v.length)));

function rollEffect(full, label) {
  const text = full.replace(/^\*?[^.–:]{0,60}?(?: – |: )/, '');
  const at = text.search(/to[- ]hit rolls? of/i);
  if (at < 0 || /^Feeds on Darkness\b/i.test(full)) return null; // enemyAttack.js darkDamage works that one out
  // Rolls a Hero makes and results on a chart are not this.
  if (/hero (?:ranged )?attacks|only be hit by|a hero rolls|that attacks this enemy|1\) /i.test(text)) return null;
  const on = Number(text.slice(at).match(/of (\d)/i)?.[1]);
  if (!on || on === 1) return null;

  const start = text.lastIndexOf('. ', at) + 1;
  const stop = text.indexOf('. ', at);
  let main = text.slice(start, stop < 0 ? undefined : stop);
  const rest = (text.slice(0, start) + (stop < 0 ? '' : text.slice(stop + 1))).replace(/ranged attack:.*?damage [\w]+\*?/i, '').replace(/[.*\s]/g, '');
  const attack = /melee to|combat to/i.test(text) ? 'melee' : /ranged to|ranged attack:/i.test(text) ? 'ranged' : 'any';

  let extraWounds;
  main = main.replace(/an additional wound(?: that ignores| ignoring) (defense and armor|defense|armor)/i, (_, what) => {
    extraWounds = { count: 1, ignores: what.toLowerCase().split(' and ') };
    return '';
  });
  const aside = main.match(/\(([^)]*)\)/)?.[1];
  const perEach = /for each|further d6|dynamite|swallowed|grabbed|attaches|burrows|pushes|test/i.test(main);
  const core = main.replace(/\([^)]*\)/g, (m) => (/horror hits/i.test(m) ? m : ''));
  const ignores = core.match(/ignor\w+ (?:a |the )?(?:target(?:'s)? ?|hero's )?(defense\/willpower|defense and armor|defense|armor)/i)?.[1]
    ?? core.match(/ignore (armor) on/i)?.[1];
  const effect = clean({
    ignores: /dynamite/i.test(main) ? [] : ignores?.toLowerCase().split(/\/| and /).filter((w) => w !== 'willpower') ?? [],
    double: /double (?:the )?damage/i.test(core),
    damage: /for each/i.test(core) ? undefined : value(core.match(/\+(\d+) damage/i)?.[1]),
    damageDice: value(core.match(/\+(D\d+) damage/i)?.[1]),
    damageDie: /peril die for damage/i.test(core) ? 'Peril' : undefined,
    hits: /other hero/i.test(core) ? undefined : value(core.match(/(?:count as|cause|do) (\d|D\d+|Peril Die) hits(?: each)?/i)?.[1]),
    heroDefense: /-1 (?:to the target hero's )?defense/i.test(core) ? -1 : undefined,
    corruptionHits: value(core.match(/(\d|D\d+|Peril Die) corruption hits?/i)?.[1]),
    horrorHits: value(core.match(/(\d|D\d+|Peril Die) horror hits?/i)?.[1]),
    asHorror: /horror hits instead of normal/i.test(core),
    heal: value(core.match(/heals? (\d|D\d+|Peril Die) wounds?/i)?.[1]),
    marker: /bitten/i.test(core) ? undefined : marker(core),
    needsWound: /takes? (?:1 or more|any) wounds/i.test(core),
    extraWounds,
  });
  const evenIfBlocked = /even if defended/i.test(main);
  const gang = main.match(/^\s*(.*? gang) to[- ]hit rolls/i)?.[1];
  const alsoRead = !Object.keys(effect).length || !!rest || perEach || (!!aside && !/horror hits|status effect/i.test(aside))
    || /as well as|other hero|heroes adjacent|instead of normal damage|if an ally/i.test(main) || !!gang;
  return clean({ on, attack, ...effect, evenIfBlocked, gang, alsoRead, text: label });
}

function hitEffect(text, label) {
  if (/to[- ]hit rolls? of/i.test(text)) return null;
  if (/3 or more hits/i.test(text)) return null;
  const attack = /ranged attack:|ranged hit/i.test(text) ? 'ranged' : /combat hits?|melee attacks?/i.test(text) ? 'melee' : 'any';
  const needsWound = /(?:1|one) or more wounds from|hit that (?:causes a wound|does 1 or more wounds)|wounded by (?:an?|this) |takes damage from/i.test(text);
  // "...during the turn also gains": one marker however many Hits did it.
  const oncePerTurn = /during the turn/i.test(text);
  const horror = text.match(/for (?:every|each) hit done by .*?takes? (\d|D\d+|Peril Die) horror hits?/i)
    ?? text.match(/(?:every|each) combat hit(?: caused by [\w' ]+?)? also causes (\d|D\d+|Peril Die) horror hits?/i)
    ?? (needsWound ? text.match(/takes? (\d|D\d+|Peril Die) horror hits?/i) : null);
  if (horror) return clean({ attack, needsWound, horrorHits: value(horror[1]), alsoRead: /ignore/i.test(text), text: label });
  const corruption = needsWound && text.match(/during (?:the|a) turn also takes? (\d|D\d+|Peril Die) corruption hits?/i);
  if (corruption) return clean({ attack, needsWound, corruptionHits: value(corruption[1]), text: label });
  const hits = /(?:each|every) hit causes|(?:^|[.–:] ?)hits cause|heroes hit by/i.test(text);
  if (!marker(text) || !(needsWound || hits)) return null;
  const test = text.match(/must pass an? (\w+) (\d)\+ test or/i);
  return clean({ attack, needsWound, oncePerTurn, marker: marker(text),
    test: test ? { stat: test[1], target: Number(test[2]) } : undefined, text: label });
}

const HORROR_WHEN = [
  ['fight', /once per fight/i], ['arrival', /the turn in which .* appear/i], ['turnStart', /at the start of each turn/i],
  ['enemyPhase', /start of the enemy phase/i], ['enemyStart', /start of (?:its|this enemy's) activation/i],
  ['heroStart', /hero(?:es)? (?:starting|beginning) (?:their|its) activation|at (?:the )?start of their activation|hero starting on the same/i],
];
const range = (text) => {
  const spaces = text.match(/within (\d+) spaces/i);
  if (spaces) return Number(spaces[1]);
  if (/same or adjacent map tile/i.test(text)) return 'tileOrNext';
  if (/same map tile/i.test(text)) return 'tile';
  return /adjacent/i.test(text) ? 'adjacent' : 'all';
};
function horrorEffect(text, label, brutal) {
  if (/result|roll a d6|bitten|to[- ]hit/i.test(text) || /^occult tome/i.test(text)) return [];
  const when = HORROR_WHEN.find(([, re]) => re.test(text))?.[0];
  if (!when) return [];
  const found = [...text.replace(/this is in addition to .*/i, '').matchAll(/takes? (\d|D\d+|Peril Die)( more)? horror hits?/gi)];
  const test = text.match(/must pass an? (\w+) (\d)\+ test,? or/i);
  const sentence = text.split(/\. /).find((t) => /horror hit/i.test(t)) ?? text;
  return found.map((m, i) => {
    // Each part keeps its own reach: "...same Map Tile takes 1 and, if adjacent, takes 2 more".
    const part = found.length > 1 ? text.slice(i ? found[i - 1].index + found[i - 1][0].length : 0, m.index) : sentence;
    const sanity = text.match(/(D\d|\d)(?:\/(D\d))? sanity(?: damage)? each/i);
    return clean({ hits: value(m[1]), sanity: value(brutal && sanity?.[2] || sanity?.[1]) ?? 1, range: range(part), when,
      test: test ? { stat: test[1], target: Number(test[2]) } : undefined, text: label });
  });
}

// Elite upgrades: "Hungry Dead are now Fear (2)", "increased to Unspeakable Terror (4)",
// "Fear increases to (5)". The last level named is the new one.
const LEVEL_RANGE = { fear: 'adjacent', terror: 'tile', 'unspeakable terror': 'tileOrNext', 'unspeakable horror': 'tileOrNext' };
function horrorUpgrade(text) {
  const raise = text.match(/\b(?:fear|terror) increases to \((\d)\)/i);
  if (raise) return { hits: Number(raise[1]) };
  const m = text.match(/(?:\bnow(?: has| have)?|\bgains?|\bhas|\bhave|increased to|replaced with:?|^[^–]{1,40}–) (unspeakable terror|unspeakable horror|terror|fear) \((\d)\)/i);
  return m && { hits: Number(m[2]), range: LEVEL_RANGE[m[1].toLowerCase()] };
}

function regenerationOf(text) {
  if (/^regeneration \(H\)/i.test(text)) return { amount: 'Heroes', at: 'turnStart', text };
  if (/won't stay dead|that model heals|for every|lava space|result|to[- ]hit|for each/i.test(text)) return null;
  // Scanned cards may only say "Regeneration (2)".
  const short = text.match(/^regeneration \(?(\d+|D\d+)\)?\s*$/i);
  if (short) return { amount: value(short[1]), at: 'turnStart', text };
  const m = text.match(/(?:at the )?(start|end) of (each|every|its|their)( enemy)? (turn|phase|activation).*?heals (D\d+|\d) wounds?/i)
    ?? text.match(/heals (D\d+|\d) wounds? at the (start|end) of (each|every|its|their)( enemy)? (turn|phase|activation)/i)
    ?? text.match(/heals (D\d+|\d) wounds?(?: instead of D?\d)? at (start|end) of (each |every )?(enemy )(phase)/i);
  if (!m) return null;
  const [amount, edge, enemy] = /^(D|\d)/i.test(m[1]) ? [m[1], m[2], m[4]] : [m[5], m[1], m[3]];
  return clean({ amount: value(amount), at: (enemy ? 'enemyTurn' : 'turn') + (edge.toLowerCase() === 'end' ? 'End' : 'Start'),
    fewHeroes: value(text.match(/or (D3|\d) if only 1 or 2 heroes/i)?.[1]), manyHeroes: value(text.match(/or (D\d+|\d) wounds if 5 or 6 heroes/i)?.[1]), stoppedBySilver: /silver weapons ignore/i.test(text), text });
}

// "This Enemy's Combat Hits ignore Armor." Nothing about a roll, a death or an aura.
function alwaysIgnores(text, label) {
  if (/to[- ]hit rolls? of|on rolls of|critical hits ignore|is rolled to hit|chomp/i.test(text)) return null;
  const m = text.match(/\b(combat hits?|melee hits?|ranged hits?|ranged attacks?|all hits|hits|attacks|burst cannons)\b(?:(?!wounds?)[^.]){0,45}?\bignore (defense and armor|defense|armor)\b/i)
    ?? text.match(/(ranged attack):.*?\bignores (defense and armor|defense|armor)\b/i)
    ?? text.match(/^[^–:]{0,40}– \+\d combat (and) ignores (armor)\b/i);
  if (!m) return null;
  const attack = /combat|melee/i.test(m[1]) ? 'melee' : /ranged|cannon/i.test(m[1]) ? 'ranged' : 'any';
  return { attack, ignores: m[2].toLowerCase().split(' and '), text: label };
}

function reinforcement(text, label) {
  const m = text.match(/at the end of each (?:turn|fight round), roll (\d dice|a D6 twice|a D6).*?roll of (\d)\+, place 1 new ([A-Z][\w' ]+?) adjacent/i)
    ?? text.match(/at the end of each (?:turn|fight round), roll (a D6 twice|a D6) for .*?rolls? of (\d)\+, place 1 new ([A-Z][\w' ]+?) adjacent/i);
  if (!m) return null;
  return { name: m[3], dice: /twice/i.test(m[1]) ? 2 : /dice/i.test(m[1]) ? Number(m[1][0]) : 1, on: Number(m[2]), text: label };
}

export function enemyMechanics(enemy = {}) {
  const out = { regeneration: null, horror: [], horrorSanity: 1, toHitDie: { melee: 6, ranged: 6 }, rolls: [], onHit: [], ignores: [], onDeath: [], reinforcements: [] };
  for (const raw of enemy.abilities || []) {
    const label = String(raw?.text ?? raw);
    if (/^\[Infamous .* Only\]/i.test(label) && !/infamous/i.test(enemy.name || '')) continue;
    const text = forSide(label, !!enemy.brutal).replace(/’/g, "'")
      .replace(/(ignore defense on) rolls of/i, '$1 To Hit rolls of');

    const regen = regenerationOf(text);
    if (regen) out.regeneration = { ...regen, text: label };
    const horror = horrorEffect(text, label, !!enemy.brutal);
    // Elite: "Terror (2) is replaced with: Unspeakable Terror (2)".
    if (horror.length && /is rem?placed with/i.test(text)) out.horror = out.horror.filter((h) => h.when !== 'heroStart');
    out.horror.push(...horror);
    const upgrade = !horror.length && horrorUpgrade(text);
    if (upgrade) {
      const old = out.horror.filter((h) => h.when === 'heroStart');
      const same = old.find((h) => h.range === upgrade.range) ?? old[0];
      if (same || upgrade.range) out.horror = [...out.horror.filter((h) => h.when !== 'heroStart' || (old.length > 1 && h !== same)),
        { sanity: 1, when: 'heroStart', ...same, ...upgrade, text: label }];
    }
    const sanity = text.match(/horror hits (?:now )?(?:do|cause) (\d) (?:sanity )?damage each/i);
    if (sanity) out.horrorSanity = Number(sanity[1]);
    if (/uses the D8 (?:for its )?to hit|rolls D8 for his attacks/i.test(text)) {
      if (!/ranged attack:/i.test(text)) out.toHitDie.melee = 8;
      out.toHitDie.ranged = 8;
    }
    const roll = rollEffect(text, label);
    if (roll) out.rolls.push(roll);
    const hit = hitEffect(text, label);
    if (hit) out.onHit.push(hit);
    // "Venom Strike Hits now do D3 Poison markers instead."
    const stronger = text.match(/\bnow (?:do|causes?) (D3(?:\+1)?) (poison|potent poison) markers/i);
    if (stronger) {
      const type = /potent/i.test(stronger[2]) ? 'potentPoison' : 'poison';
      for (const list of [out.rolls, out.onHit]) list.forEach((e, i) => {
        if (e.marker?.type === type) list[i] = { ...e, marker: { ...e.marker, count: stronger[1] } };
      });
    }
    // Healing from the damage it does. How much depends on the save, so the DM applies it.
    if (/heals?\b.*wound/i.test(text) && /combat hits, it heals|wounding combat hit|(?:each|every) (?:ranged hit heals|successful hit heals|wound (?:caused|dealt))|wound he deals|life drain now heals/i.test(text))
      out.onHit.push({ attack: /combat/i.test(text) ? 'melee' : /ranged/i.test(text) ? 'ranged' : 'any', alsoRead: true, text: label });
    const always = alwaysIgnores(text, label);
    if (always) out.ignores.push(always);
    if (/\bwhen (?:an? |this |a bog )?[\w' ]*(?:killed|destroyed|dies)\b|\bon death\b/i.test(text)) out.onDeath.push({ text: label });
    const more = reinforcement(text, label);
    if (more) out.reinforcements.push(more);
  }
  return { ...out, ...enemy.mechanics };
}

/** Mechanics of a group in the fight: its current stats plus its Elite abilities. */
export function groupMechanics(group) {
  const stats = group?.modifiedStats ?? group?.baseStats ?? {};
  return enemyMechanics({ ...stats, name: group?.name ?? stats.name,
    abilities: [...[].concat(stats.abilities ?? group?.baseStats?.abilities ?? []), ...(group?.eliteAbilityList ?? [])] });
}

const REACH = { adjacent: ['Fear', 'adjacent'], tile: ['Terror', 'on the same Map Tile'],
  tileOrNext: ['Unspeakable Terror', 'on the same or an adjacent Map Tile'], all: ['Horror', 'anywhere'] };

/** Horror Hits a Hero takes for starting an Activation near this group. */
export function activationHorror(group) {
  const m = groupMechanics(group);
  return m.horror.filter((h) => h.when === 'heroStart').map((h) => {
    const [name, where] = REACH[h.range] ?? ['Horror', `within ${h.range} spaces`];
    const sanity = h.sanity === 1 ? m.horrorSanity : h.sanity;
    return { ...h, sanity, name: `${name} (${h.hits})`, where };
  });
}
