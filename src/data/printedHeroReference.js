import { ADVENTURE_HEROES } from './adventureHeroes.js';
import { FORTRESS_HEROES } from './fortressHeroes.js';
import { HERO_DECKS } from './heroDecks.js';
import { HERO_CLASS_CARDS } from './heroClassCards.js';
import { otherWorldThreats } from './enemies/otherWorldThreats.js';
import { printedArtifacts } from './items/printedArtifacts.js';
import { personalItems } from './items/personalItems.js';
import { printedStarters } from './items/startingGear.js';

const TOKEN = { tricks: 'Fortune', blessing: 'Faith', judgement: 'Faith' };
const deckRows = (deck) => HERO_DECKS[deck].cards.map((c) => [c.name, [[c.cast && c.cast + '+', c.cost + ' ' + TOKEN[deck], c.xp && c.xp + ' XP', c.danger && 'Dangerous'].filter(Boolean).join(' · ') + '.', c.text].join(' ')]);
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
  group('Gambler · Gambling Tricks', deckRows('tricks')),
  group('Preacher · Judgements', deckRows('judgement')),
  group('Preacher · Blessings', deckRows('blessing')),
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
