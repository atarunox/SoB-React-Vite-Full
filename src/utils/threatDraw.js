import { allowsThreat } from './threatThemes.js';
import { threatArtId } from './threatArt.js';
import { TUNNELS } from './settingNames.js';
import { printedThreats } from '../data/enemies/printedThreats.js';
import { THREAT_DECKS } from '../data/enemies/threatDecks.js';
import { normalizeEnemyData } from './enemyUtils.js';
import { FORTRESS, SPANISH, deckWorlds, otherWorlds, themeOf } from './themes.js';
import { THREAT_LEADERS } from '../data/enemies/threatLeaders.js';

const pick = (array, random) => array[Math.floor(random() * array.length)];
const peril = [3, 3, 4, 4, 5, 6]; // diceHelpers.rollPeril
export function quantity(value, random = Math.random) {
  if (/^[1-9]\d*$/.test(value)) return Number(value);
  const either = /^(\d+)\|(\d+)$/.exec(value); // Rival Enemies: a D6 of 1-3 is the first number, 4-6 the second.
  if (either) return Number(either[random() < 0.5 ? 1 : 2]);
  const match = /^(\d*)\s*(D3|D6|D8|Peril(?: Die)?)(?:\+(\d+))?$/i.exec(value);
  if (!match) return null;
  let total = Number(match[3] || 0);
  for (let i = 0; i < Number(match[1] || 1); i++)
    total += /^P/i.test(match[2]) ? pick(peril, random) : 1 + Math.floor(random() * Number(match[2][1]));
  return total || null;
}

function inBand(line, heroes) {
  if (!line.heroes || line.heroes === 'all') return true;
  const [min, max] = line.heroes.split('-').map(Number);
  return heroes >= min && heroes <= max;
}

export { FORTRESS };
const OTHER_WORLDS = ['Blasted Wastes','Derelict Ship','Caverns of Cynder','Swamps of Jargono','Targa Plateau'];
/** Which standard decks are on the table: the Mines ones, or the Forbidden Fortress ones. `home` is where the Mission began. */
export const homeOf = (world, home) => home || themeOf(world);

const variants = {
  'Dune Stinger': 'Swamp Stingers', 'Desert Strangler': 'Stranglers',
  'Corrosive Tentacle': 'Tentacles', 'Void Runner': 'Ghost Warriors',
  'Bone Scorpion': 'Dark Stone Scorpion', 'Space Terror': 'Night Terrors',
  'Dark Strangler': 'Stranglers', 'Wasteland Giant': 'Magma Giant',
  'Bile Giant': 'Magma Giant', 'Elder Wasteland Terralisk': 'Wasteland Terralisk',
};
function sheetName(line, rules = '') {
  if (THREAT_LEADERS[line.name]) return THREAT_LEADERS[line.name].sheet;
  if (/^(?:Wasteland|Scavenger) War(?:master|lord)$/.test(line.name)) return 'Wasteland Warlord';
  if (line.sheet !== null) return line.sheet ?? line.name;
  const variant = line.name.replace(/s$/, '');
  if (rules.includes('A ' + variant + ' is a ') ||
      (variant === 'Elder Wasteland Terralisk' && rules.includes('Ancient Menace')))
    return variants[variant];
  // Typed before its sheet was scanned. It is found by name as soon as the sheet is in, and skipped until then.
  return { 'Shadow Lurker': 'Shadow Lurkers', 'Feral Vampire Lord': 'Vampire Lord' }[line.name] || line.name;
}

export function sheetStats(cards, world, sheet, brutal, heroes) {
  if (!sheet) return null;
  for (const deck of [cards[world], ...Object.values(cards)]) {
    const raw = deck?.find(e => e.name === sheet);
    if (!raw) continue;
    const stats = normalizeEnemyData(raw, brutal, Math.max(1, heroes));
    if (Number.isFinite(+stats.health) && +stats.health > 0 &&
        stats.defense != null && stats.defense !== '' &&
        (stats.combat != null || stats.melee?.toHit || stats.ranged?.toHit)) return stats;
  }
  return null;
}

// Each draw uses exactly one source. Scaled OtherWorld cards replace standard
// draws there, but an explicit Epic draw uses the world's Epic deck.
export const isRival = (card) => / Rival Enemies$/.test(card.name);
export function threatPool(world, level, start, deck) {
  const key = world?.replace(/^OtherWorld: /, '');
  const region = ({Jargono:'Swamps of Jargono', Cynder:'Caverns of Cynder', [TUNNELS]:'Trederra'})[key] || key;
  // Two printings of one World are one deck when the DM joined them.
  const joined = deckWorlds(region), local = printedThreats.filter(c => joined.includes(c.world) || (c.world === 'Swamps of Jargono' && joined.includes('Jargono')));
  const epic = local.filter(c => c.level === 'epic');
  const scaled = local.filter(c => c.level === null);
  const home = homeOf(region, start);
  const rivals = (at) => (at === SPANISH ? [] : printedThreats.filter(c => c.level === level && isRival(c)));
  if (level === 'epic' && epic.some(c => !c.partial)) return {world:region, cards:region === home ? [...epic, ...rivals(home)] : epic};
  if (scaled.some(c => !c.partial)) return {world:region, cards:scaled};
  if (region === 'Hexcrawl') return {world:region, cards:THREAT_DECKS.Hexcrawl[level] || []};
  const own = printedThreats.filter(c => c.world === home && c.level === level && allowsThreat(c,deck));
  // Rival Enemies are in every campaign's decks. They are saved with the Spanish Fort.
  // The explicit red-cross filter only draws the marked printings and DM additions.
  // The full Spanish Fort campaign, like other full decks, still includes Rivals.
  const cards = own.length && !(home==='Mines' && deck?.mode==='spanish') ? [...own, ...rivals(home)] : own;
  return {world:home, cards:[...cards, ...(level === 'epic' ? epic : scaled)]};
}

export function drawThreat(world, level, sheets, heroes, brutal, random = Math.random, initial, start, deck) {
  const home = homeOf(world, start);
  const size = Math.max(1, heroes);
  const standard = size <= 2 ? 'low' : size <= 4 ? 'medium' : 'high';
  const active = line => inBand(line, size);
  const seen = new Set();
  function draw(pool, elite = 0, depth = 0) {
    if (depth > 8) return null;
    const options = pool.cards.filter(c => !seen.has(c));
    while (options.length) {
      // A card your deck holds twice is twice as likely.
      let at = random() * options.reduce((n, c) => n + (c.copies || 1), 0), i = 0;
      while (i < options.length - 1 && (at -= options[i].copies || 1) >= 0) i++;
      const [card] = options.splice(i, 1);
      const lines = card.enemies.filter(active);
      if (card.enemies.length && !lines.length) continue;
      const enemies = lines.map(line => {
        const sheet = sheetName(line, card.rules);
        const count = quantity(line.quantity ?? line.count, random);
        if (!count || !sheetStats(sheets, pool.world, sheet, brutal, size)) return null;
        return {name:line.sheet === null || line.keepName ? line.name : sheet, sheet, count, elite:elite + (line.elite || 0) + (count === 1 ? line.ifOne || 0 : 0), ...(line.arena && (line.arena === true || count === 1) && {arena:true}), ...(line.wounds && {wounds:line.wounds}), ...(line.mod && {mod:line.mod}), ...(line.cards && {cards:line.cards}), ...(line.split && {split:line.split}),
          world:pool.world, rules:card.rules || '', source:card.name};
      });
      if (enemies.some(e => !e)) continue;
      const banner = lines.findIndex(l => /w\/ Banner Bearer/.test(l.name)); // One of the models is upgraded.
      if (banner >= 0) {
        enemies.push({ ...enemies[banner], name:'Lost Army Banner Bearer', count:1 });
        enemies[banner].count--;
      }
      const ownEnemies = enemies.slice();
      const extras = (card.extras || []).filter(active);
      if (card.rules?.startsWith('Draw a standard')) extras.push({name:'Threat Card',quantity:1});
      if (card.rules?.startsWith('Draw a World')) extras.push({name:'OtherWorld Threat Card',quantity:1});
      if (card.rules?.startsWith('Draw a Forest of the Dead')) extras.push({name:'Forest Threat Card',quantity:1});
      const names = [card.name], notes = [];
      // Keep the faces of successful draws in order, even a parent that only draws more cards.
      const draws = [{ name:card.name, world:pool.world, level:card.level || '', rules:card.rules || '', notes,
        ...(printedThreats.includes(card) && {art:threatArtId(card)}) }];
      const cursed = /Cursed Dead/.test(card.rules || '') && (/Rotting Bodies/.test(card.rules) ? 'rotting' : true);
      if (/Ghostly Host - Roll/.test(card.rules || '')) {
        const roll = quantity('D6', random), who = roll <= 3 ? 'Spectral Horde' : 'Goryu', count = quantity('D3', random);
        enemies.push({ ...enemies[0], name:who, sheet:who, count, cards:undefined });
        notes.push(`Ghostly Host roll: ${roll}, ${count} ${who}.`);
      }
      if (card.rules?.includes('War Shaman - Roll')) {
        const roll = quantity('D6', random);
        const faces = (/War Shaman - Roll a D6\. On (?:the roll of )?([\d, or]+)/.exec(card.rules)?.[1].match(/\d/g) || [1]).map(Number);
        const joins = faces.includes(roll);
        if (joins) enemies.push({ ...ownEnemies[0], name:'Black Fang War Shaman', count:1 });
        notes.push('War Shaman roll: ' + roll + (joins ? ' — a War Shaman joins them.' : ' — no War Shaman.'));
      }
      if (/Back Up - Roll a D6/.test(card.rules || '')) {
        const roll = quantity('D6', random);
        if (roll <= 2) ownEnemies[0].count++;
        notes.push('Back Up roll: ' + roll + (roll <= 2 ? ' — a second Harvester joins.' : ' — no back up.'));
      }
      const checkpoint = new Set(seen);
      seen.add(card);
      let valid = true;
      for (const extra of extras) {
        const n = quantity(extra.quantity, random);
        if (!n) { valid = false; break; }
        if (!/Threat Cards?$/.test(extra.name)) {
          notes.push(n + ' ' + extra.name);
          // Each Hideous Mutation goes on a model of its own, in the Scafford Gang before their Colonel.
          const gang = /^Hideous Mutation/.test(extra.name) && (ownEnemies.find(e => e.name === 'Scafford Gang') || ownEnemies[0]);
          if (gang) gang.mutants = n;
          continue;
        }
        const tier = /^Low/.test(extra.name) ? 'low' : /^Med/.test(extra.name) ? 'medium' : standard;
        const fromWorld = /^World/.test(extra.name) && pick(otherWorlds(home, OTHER_WORLDS), random);
        for (let i = 0; i < n; i++) {
          const region = /^OtherWorld/.test(extra.name) ? pick(otherWorlds(home, OTHER_WORLDS), random)
            : fromWorld || /^Forest/.test(extra.name) ? fromWorld || 'Forest of the Dead'
            : /^Cynder/.test(extra.name) ? 'Caverns of Cynder' : home;
          const child = draw(threatPool(region, tier, home, deck), elite + Number(/^Elite/.test(extra.name)), depth + 1);
          if (!child) { valid = false; break; }
          names.push(child.name);
          for (const e of child.enemies) e.drawIndex = (e.drawIndex || 0) + draws.length;
          draws.push(...child.draws);
          enemies.push(...(cursed ? child.enemies.map(e => ({...e, cursed})) : child.enemies));
        }
        if (!valid) break;
      }
      if (valid && enemies.length) {
        for (const e of ownEnemies) e.notes = notes;
        return {name:names.join(' + '), enemies, draws, effect:notes.join(', ')};
      }
      for (const c of seen) if (!checkpoint.has(c)) seen.delete(c);
    }
    return null;
  }
  return draw(initial || threatPool(world, level, home, deck));
}
