import { ADVENTURE_HEROES } from './adventureHeroes.js';
import { FORTRESS_HEROES } from './fortressHeroes.js';
import { HERO_CLASS_CARDS } from './heroClassCards.js';
import { otherWorldThreats } from './enemies/otherWorldThreats.js';
import { printedArtifacts } from './items/printedArtifacts.js';
import { personalItems } from './items/personalItems.js';
import { printedStarters } from './items/startingGear.js';

const tricks = [
  ['Gambling Tricks', 'Start with Fortune’s Favor and one random Trick. Spend the indicated Fortune and pass any required test. Each Trick is usable once per turn.'],
  ['Fortune’s Favor', 'Starting Trick. Spend 1 Fortune to reroll a just-rolled die, even if rerolled before. May also force any single die on a Chart roll to be Re-rolled, except a Hero’s level-up chart or another Hero’s Chart roll against their wishes.'],
  ['Ace in the Hole', '10 XP. If empty spend 1 Fortune to store a rolled 6 and reroll that die. If occupied spend 1 Fortune and pass Luck 5+ to replace a just-rolled die with the stored 6, removing it.'],
  ['Tip the Scales', '10 XP. Spend 1 Fortune on one just-rolled die. Each Luck 5+ adds or subtracts 1, within the die’s natural range. Cannot target dice excluded from Grit.'],
  ['Double Down', 'Once per Fight spend 1 Fortune before rolling Damage for a Hit. Double the roll before modifiers. If this would not kill the target, deal no Damage.'],
  ['Counting Cards', '15 XP. After a draw from any deck spend 1 Fortune and pass Cunning 6+ to store that card face down and draw a replacement. Return the previously stored card D3 cards down in its original deck.'],
  ['Stack the Deck', '10 XP. Spend 1 Fortune on a deck with a discard pile. Pass Cunning 6+ to inspect the top three, discard one and return the others in either order.'],
  ['Bluff', '20 XP. Before an Enemy rolls its Attack against you, spend 1 Fortune. Luck 6+ cancels it. Failure gives each Hit against you +1 Damage.'],
  ['Cheat', '25 XP. Spend 2 Fortune and take 1 Corruption Hit. Select any number of just-rolled dice eligible for Grit. Each Cunning 6+ lets you set one selected die to any face as if rolled.'],
];
const judgements = [
  ['Cleansing Fire', '10+ · 2 Faith · 30 XP · Range 8. Only if you did not move. Place up to level +1 Hellfire markers in one continuous adjacent chain, one per space. Each deals 1 Hit for 2D6 Damage to anything there.'],
  ['Righteous Fury', '8+ · 1 Faith · 25 XP. One Hero including yourself adds 1 Damage to all Hits this turn. +2 at level 4, +3 at level 9.'],
  ['Smite', '9+ · 2 Faith · 10 XP · Range 12. One model takes D6 Wounds without Defense. D8 at level 3, D8+1 at level 5, D8+2 at level 9.'],
  ['Shockwave', '9+ · 2 Faith · 25 XP. Only if you did not move. Each Enemy within 2 spaces takes 1 Hit. Level 2 gives 2 Hits. At level 4 affect the entire tile. At levels 6 and 8 add 1 and 2 Damage respectively.'],
  ['Weaken', '7+ · 1 Faith · 20 XP · Range 6. One Enemy gets -2 Defense until turn end, only -1 if immune to Critical Hits. Choose 2 at level 3, -3 Defense at level 6, choose 3 at level 9.'],
];
const blessings = [
  ['Holy Speed', '7+ · 2 Faith · 15 XP · Range 8. Give one Hero +3 Initiative this turn. +4 at level 4, +5 at level 8.'],
  ['Shield of Light', '9+ · 1 Faith · 20 XP. Give any Hero Armor 5+ and Spirit Armor 5+ this turn. Both 4+ at level 5. Limit 1 Shield per Hero.'],
  ['Intervention', '10+ · 2 Faith · 50 XP. Cancel Darkness or spend an extra Faith to cancel Growing Dread instead.'],
  ['Faith Healing', 'Starting Sermon · 5+ · 10 XP. Heal 1 Wound per Faith spent from yourself or an adjacent Hero. At level 5 heal 2 per Faith.'],
  ['Cure', '9+ · 1 Faith · 20 XP · Range 6. One Hero may remove Poison and heal 2 Sanity. Heal 3, 4 or 5 Sanity at levels 3, 5 or 9 respectively.'],
  ['Revitalize', '6+ · 2 Faith · 10 XP · Range 8. Heal Wounds split among Heroes in range including yourself. Count each number reached starting at 6, so 10 heals 5.'],
];
const group = (category, rows) => ({category,entries:rows.map(([item,description,source])=>({item,description,source}))});
const items = cards => cards.map(c=>[c.name,c.effects.join(' '),c.world || c.tags?.join(' · ')]);
const classes = ['Bandido','Gambler','Gunslinger','Indian Scout','Jargono Native','Law Man','Outlaw','Preacher','Rancher','Saloon Girl','US Marshal',...Object.keys(FORTRESS_HEROES)];
export const printedReference = [
  group('Starting abilities', classes.flatMap(key=>HERO_CLASS_CARDS[key].classCards.map(c=>
    [c.name,[c.description,...(c.startingItems || [])].join(' · '),key]))),
  group('Adventure Heroes', Object.entries(ADVENTURE_HEROES).map(([name, h]) =>
    [name, [...h.abilities, 'Starts with ' + h.startingItems.join(', ') + '.'].join('\n'), h.keywords.join(' · ')])),
  group('Forbidden Fortress Heroes', Object.entries(FORTRESS_HEROES).map(([name, h]) =>
    [name, [...h.abilities, 'Starts with ' + h.startingItems.join(', ') + '.'].join('\n'), h.keywords.join(' · ')])),
  group('Gunslinger', [['Six Shooter', 'Load 6 Dead Eye Shot tokens at game start. Each is one use per game.']]),
  group('Gambler · Gambling Tricks', tricks),
  group('Preacher · Judgements', judgements),
  group('Preacher · Blessings', blessings),
  group('Starting gear', items(printedStarters)),
  group('Personal items', items(personalItems)),
  group('Cynder, Jargono and Targa Artifacts', items(printedArtifacts)),
  group('Cynder and Jargono Threats', otherWorldThreats.map(c=>[c.name,[
    ...c.enemies.map(e=>e.heroes+' Heroes · '+e.quantity+' '+e.name),
    ...(c.extras || []).map(e=>e.heroes+' Heroes · add '+e.quantity+' '+e.name),
    c.rules,
    c.enemies.some(e=>!e.sheet) ? 'Enemy sheet missing. Resolve manually.' : '',
  ].filter(Boolean).join('\n'),c.world])),
];
