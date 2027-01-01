import { RULES_CARDS } from '../data/rulesCards.js';
import { officialEnemies } from '../data/enemyCards/officialEnemies.js';
import { CLASSIC_HEROES } from '../data/classicHeroes.js';
import { FORTRESS_HEROES } from '../data/fortressHeroes.js';
import { ADVENTURE_HEROES } from '../data/adventureHeroes.js';

const basics = {
  Fear:'At the start of your activation, take the listed number of Horror Hits from each adjacent source. Roll Willpower against each Hit.',
  Terror:'At the start of your activation, take the listed number of Horror Hits from each source on the same Map Tile. Roll Willpower against each Hit.',
  'Unspeakable Terror':'As Terror, but sources on adjacent Map Tiles also count. Roll Willpower against each Horror Hit.',
  Nightmarish:'Each Hit also causes Horror Hits. Check the Enemy ability for the amount and roll Willpower separately.',
  Endurance:'The number in parentheses is the most Wounds this Enemy can take from one Hit. Excess damage is lost.',
  Tough:'Immune to Critical Hits. A Critical Hit still counts as a normal Hit.',
  Regeneration:'Heal the listed number of Wounds at the start of the Enemy’s turn.',
  'Critical Hit':'Normally ignores Enemy Defense. Check for Tough or a special Critical Hit rule. Armor still applies unless the attack says otherwise.',
  'Horror Hit':'Roll Willpower for each Hit. Unsaved damage goes against Sanity. Check for Spirit Armor.',
  'Corruption Hit':'Roll Willpower for each Hit. Each failed save normally adds one Corruption point.',
  Willpower:'Meet or beat this number to save against a Horror Hit or Corruption Hit.',
  Defense:'Heroes roll this save against physical Hits. For Enemies, subtract Defense from each Hit’s damage unless the attack bypasses it.',
  Cover:'When the listed condition applies, roll Cover for each incoming Hit. Each success cancels that Hit before damage.',
  'Growing Dread':'Keep these cards face down until instructed to reveal them. Resolve their effects when revealed.',
  Darkness:'Track the Darkness marker against the Hero Party on the Depth Track. Use the current stage target for Hold Back the Darkness.',
  'Hold Back the Darkness':'Roll 2D6 against the displayed target. Check doubles for a Depth Event and follow the Mission rules for moving Darkness.',
  Armor:'After Defense, roll the listed Armor save against each Wound to prevent it.',
  'Spirit Armor':'Roll this save for each Sanity damage remaining after Willpower.',
  Initiative:'Higher values act earlier in the round. Check for bonuses that only apply in the first round.',
  Elite:'Check the rolled Elite abilities for this Enemy group. Only the rolled entries apply.',
  Brutal:'Use the tougher side of the Enemy sheet, including its changed stats and abilities.',
  Grit:'Spend it for abilities or to re-roll dice. A die can’t be re-rolled more than once.',
  'Dark Stone':'A resource used for purchases and upgrades. Check your carried pieces and items when rolling for Corruption.',
  'Peril Die':'Roll the special die for the quantity shown on the card. Its six faces are 3, 3, 4, 4, 5 and 6.',
  Scavenge:'Search your Map Tile for supplies. Check its Scavenged markers before attempting another search.',
  Ambush:'Check the card for placement and first-round Initiative instructions before starting the fight.',
};

const key = s => s.toLowerCase().trim();
export function makeGlossary(extra = []) {
  const entries = new Map();
  function entry(name) {
    const id = key(name);
    if (!entries.has(id)) entries.set(id,{name, text:[], heroes:[], enemies:[], aliases:[]});
    return entries.get(id);
  }
  for (const [name,text] of Object.entries(basics)) {
    const rule = entry(name);
    rule.text.push(text);
    if (name.endsWith(' Hit')) rule.aliases.push(name+'s');
    if (name==='Peril Die') rule.aliases.push('Peril Dice');
    if (name==='Scavenge') rule.aliases.push('Scavenged','Scavenging');
  }
  for (const {name,text} of RULES_CARDS) {
    const rule = entry(name);
    rule.text.push(...text);
    const short = name.replace(/ \(.+\)$/,'').replace(/ (markers?|tokens?)$/i,'');
    if (short !== name) rule.aliases.push(short);
  }
  for (const [name,hero] of Object.entries({...CLASSIC_HEROES,...FORTRESS_HEROES,...ADVENTURE_HEROES})) {
    for (const tag of hero.keywords || []) entry(tag).heroes.push(name);
  }
  for (const enemy of officialEnemies) {
    for (const tag of enemy.keywords || []) {
      const rule = entry(tag);
      if (rule.enemies.length < 4 && !rule.enemies.includes(enemy.name)) rule.enemies.push(enemy.name);
    }
  }
  for (const tag of ['Science','Occult','Mutant',...extra]) if (typeof tag==='string' && tag.trim()) entry(tag);
  return [...entries.values()].sort((a,b)=>a.name.localeCompare(b.name));
}

export function onScreen(entries,text) {
  const words = ' '+key(text).replace(/[^a-z0-9]+/g,' ')+' ';
  return entries.filter(rule=>[rule.name,...rule.aliases].some(term=>
    words.includes(' '+key(term).replace(/[^a-z0-9]+/g,' ')+' ')));
}
