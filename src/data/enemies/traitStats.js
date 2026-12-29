// The numbers printed on the Trait and Pack cards: bonus XP for each kill, Bounty,
// and changes that always apply. Anything that depends on the board stays as text.
//   xp, bounty ($ to the killer), bountyLarge ($ to every Hero instead, if Large or bigger), xpNote
//   health / combat / defense / damage / shots / move / initiative   added
//   double: 2 | 3    base Health times this ("all": every Health point)
//   set: { ... }     replaces a stat. [normal, brutal] picks by side.
//   keywords, ambush
const both = (normal, brutal) => [normal, brutal];

export const TRAIT_STATS = {
  Harbinger: {
    'Lashing Tail': { double: 2 }, 'Screeching Roar': { double: 2, xp: 5 }, 'Blistering Touch': { double: 2, xp: 5 },
    'Blasphemous Name': { double: 3, xp: 5 }, 'Bringer of Armageddon': { double: 2, keywords: ['Cynder', 'Ancient'] },
  },
  HellBats: { 'Spits Burning Bile': { xp: 5 } },
  'Hungry Dead': { 'Grave Weapons': { xp: 5, combat: 1 }, Unstoppable: { xp: 5, health: 1 }, 'Clawing Horde': { xp: 5, health: 1 } },
  Goliath: {
    'From Beyond the Stars': { double: 2, xp: 5, keywords: ['Ancient', 'Alien'] }, 'Feeds on Memories': { double: 2, xp: 5 }, 'Unstoppable Mass': { double: 2, xp: 5 },
    'Hulking Alien Form': { double: 3, xp: 5, keywords: ['Alien'] }, 'Plunging Tentacle Arms': { double: 2, xp: 5 },
  },
  Slashers: { 'Soulless Black Eyes': { health: 2 }, 'Serrated Claws': { health: 2, xp: 5 }, 'Void Parasites': { keywords: ['Void'] } },
  Stranglers: { 'Feasting on Flesh': { double: 2, doubleCombat: true, xp: 10 }, 'Void Flurry': { double: 2, xp: 5 }, Lunging: { initiative: 2 }, 'Into the Jaws': { initiative: 1 }, 'Ceiling Scurry': { initiative: 2 } },
  'Order of the Crimson Hand': {
    'Acolytes of the Black': { xp: 10 }, 'Relic Raiders': { xpNote: '+5 for each Artifact they have now' }, Infiltration: { xp: 5, ambush: true },
    'New Recruits': { double: 2, set: { rangedToHit: '5+', meleeDamage: 2 } },
  },
  'Void Spiders': {
    'Spitting Venom': { xp: 10 }, 'Razor Sharp Jaws': { xp: 5 }, 'Feeding Frenzy': { xp: 5 },
    'Indestructible Carapace': { set: { defense: 4 }, move: -2, initiative: -1 },
  },
  'Feral Vampires': { 'Soul Siphoning': { xp: 5 }, 'Blood Frenzied': { xp: 10 }, 'Chilling Touch': { xp: 5 }, 'Wall Scurrying': { move: 2, combat: -1, ambush: true } },
  'Werewolf Feral Kin': { 'Runic Charms': { xp: 10, defense: 2 }, Leaping: { xp: 5 }, 'Pack Hunters': { xp: 5 } },
  'The Lost Army': { 'Burning Hatred': { xp: 5 }, Pillagers: { xp: 5 }, 'Battle Hardened': { xp: 10, health: 2 }, Sappers: { initiative: -1, health: 1 } },
  'Hellfire Succubi': { 'Belian Coven': { xp: 5 }, Charred: { xp: 5 }, 'Pit Dwellers': { xp: 10 }, 'Born of Flesh': { set: { meleeToHit: '4+' } } },
  'Night Terrors': { 'Terror from the Shadows': { ambush: true }, 'Rocky Skin': { health: 3 } },
  Tentacles: { 'Bursting Mass': { ambush: true }, 'Acid Ichor': { initiative: 2 } },
  Serpentmen: {
    'Diamond Scale Tribe': { xp: 5, combat: 1 }, 'Striking Shadow Tribe': { ambush: true, move: 2, initiative: 1 },
    'King Moccasin Tribe': { xp: 10, health: 2, initiative: -1 }, 'Ghost Snake Tribe': { xp: 10 }, 'Bloodbane Tribe': { meleeDamage: 1 },
  },
  Bandits: {
    'Brimstone Devils': { xp: 20, bounty: 50, health: 2, keywords: ['Demon'] }, 'Fallen Angels': { xp: 10, bounty: 25, damage: 1, defense: 1, health: -1 },
    "El Tejon's Desperados": { xp: 15, bounty: 35, double: 'all', ambush: true }, 'The Hitchcock Gang': { xp: 10, bounty: 20, move: 1, initiative: 1 },
    Deathdealers: { xp: 10, bounty: 40, set: { rangedToHit: '3+', range: 12, shots: both(2, 3), rangedDamage: 4 } },
  },
  'Undead Outlaws': {
    'The Lost Marshals': { xp: 10, xpNote: '+5 more for a Law Hero', set: { range: 5, shots: 1, rangedDamage: 5 } },
    'The McMillan Boys': { xp: 15, health: 2, move: 2, combat: 1, set: { shots: both(2, 3) } }, "Tuco Vaca's Border Raiders": { xp: 5 },
    'The Rooker Gang': { xp: 10, move: 2, initiative: 2 }, 'The Trailblazer Gang': { xp: 5, move: 2, set: { health: both(3, 5) } },
  },
  Werewolves: {
    Moonrunners: { xp: 5, keywords: ['Tribal', 'Magik'] }, 'The Scratched Badges': { xp: 5, keywords: ['Law', 'Traveler'] }, 'Children of the Moon': { xp: 5, keywords: ['Frontier'] },
    'The Henshaw Gang': { bounty: 50, keywords: ['Outlaw'], set: { meleeToHit: '4+' } }, 'Brothers of the Wolf': { keywords: ['Tribal'] },
  },
};

const OTHER = {
  Corrupted: { xp: 5, xpNote: '+10 for a Holy Hero', health: 2, initiative: 2, keywords: ['Possessed'] },
  'On the Run': { bounty: 25, bountyLarge: 100, initiative: 1, move: 2, keywords: ['Outlaw'] },
};

/** Fills in what the first pass over the cards left out. */
export function completeTraits(traits, packs, others) {
  // Headed "Strangler Trait" with Strangler art. Its text says Slashers, a misprint.
  const flesh = traits.Slashers.cards.findIndex((c) => c.name === 'Feasting on Flesh');
  if (flesh >= 0) {
    const [card] = traits.Slashers.cards.splice(flesh, 1);
    traits.Stranglers = { cards: [{ ...card, text: card.text.replace(/Slashers/g, 'Stranglers') }] };
  }
  // Scanned 28 December 2026, with the same misprint.
  (traits.Stranglers ||= { cards: [] }).cards.push(
    { name: 'Void Flurry', text: 'Stranglers now have double their base Health.\n\nWhen making a Melee Attack, a Strangler uses its full Combat against every adjacent Hero.' },
    { name: 'Lunging', text: 'Stranglers are now +2 Initiative and may move through other models.\n\nThey only move the shortest distance to reach their target. If one moves at least 2 spaces, it is +1 Damage on its Combat Hits this turn.' },
    { name: 'Into the Jaws', text: 'Stranglers are now +1 Initiative.\n\nAny time a Hero adjacent to one or more Stranglers rolls a 1 on a To Hit roll, that Hero gains a Bleeding marker.' },
    { name: 'Ceiling Scurry', text: 'Stranglers are now +2 Initiative and may move through other models.\n\nThey also gain Endurance equal to the number of spaces they are away from the Attacker.' },
  );
  traits.HellBats.cards.push({ name: 'Charged Wings', text: 'HellBat Melee To Hit rolls of 6+ now also send out an electric shock, making every Hero adjacent to that HellBat also gain a Stunned marker.\n\nIf a Hero affected already has a Stunned marker, instead they take 1 Wound, ignoring Defense and Armor.' });
  packs.Serpentmen.cards.push({ name: 'Ghost Snake Tribe', text: 'Fear (1)\nEndurance (3) - Cannot take more than 3 Wounds from any single Hit.\nRegeneration (1) - Heals 1 Wound at the start of each turn.' });
  packs.Serpentmen.cards.find((c) => c.name === 'Yellow Tail Tribe').copies = 3;
  for (const [deck, { cards }] of [...Object.entries(traits), ...Object.entries(packs)])
    for (const card of cards) finish(card, TRAIT_STATS[deck]?.[card.name]);
  for (const card of others) finish(card, OTHER[card.name.replace(/ \(.*/, '')]);
}
function finish(card, stats) {
  delete card.xp;
  if (stats) card.stats = stats;
}

/** "XP +5 · Bounty $25", as printed at the foot of the card. */
export const traitReward = ({ stats = {} }) => [stats.xp && `XP +${stats.xp}`, stats.xpNote, stats.bounty && `Bounty $${stats.bounty} each`, stats.bountyLarge && `$${stats.bountyLarge} to every Hero if Large or bigger`].filter(Boolean).join(' · ');
