// What the cards print that the decks do not record.
// TARGET: the icon beside a skill test (one Hero, every Hero, or a random Hero).
// RULES: the printed wording, line by line, where a deck's short text loses
// something the app needs to carry the card out (see utils/cardPlan.js).
//   'text'                 done when the card is applied
//   { plain }              shown to the players, never applied
//   { action, text }       a button: each player decides for their own Hero
//   { choices }            the card's own options, each with its own lines
//   { repeat }             another random Hero tries until one passes
const ONE = 'One Hero', EACH = 'Each Hero', RANDOM = 'Random Hero';

export const ENCOUNTER_TARGET = {
  'Caverns of Cynder': {
    'Dark Reflection': RANDOM, 'Feast of the Damned': EACH, 'Cascade of Skulls': EACH, 'Shadow Sentry': RANDOM, 'Beli’al’s Command': RANDOM,
    'Liquid Dark Stone': EACH, 'Chains of Forever': EACH, 'Echoes of Agony': EACH, 'Ancient Text': ONE, 'Lake of Fire': ONE,
    'Dripping Magma': EACH, 'Invisible Hell Hounds': EACH, 'Rusty Cages': ONE, 'Chained Spirit': RANDOM, 'Burning Souls': EACH,
  },
  Jargono: {
    'Arrows From Above': EACH, 'Creeper Vines': EACH, 'Glow Moths': EACH, 'Decayed Traveler': RANDOM, 'Swampy Nest': EACH, 'Lost Civilizations': ONE,
    'Ripples on the Surface': EACH, 'Dying Native': ONE, 'Voodoo Curse': RANDOM, 'Poisoned Darts': EACH, 'Carnivorous Brain Flies': EACH,
    'Movement in the Water': RANDOM, 'We’re Being Watched!': EACH, 'Gruesome Totems': ONE, 'Ruins of the Past': EACH, 'Primitive Altar': ONE, 'Bog Spider': RANDOM,
  },
};

export const ENCOUNTER_RULES = {
  'Caverns of Cynder': {
    'Stepping Stones': [{ plain: 'Place a Lava Space marker in every other space, starting in the back left corner. Any Hero there must roll to avoid the Lava.' },
      'Roll a D6. On 1-2 Attack! Draw a Threat card.', 'On 5-6 one Random Hero may draw a Loot card.'],
    'Dark Reflection': ['Random Hero: Strength 6+. If passed, gain 25 XP. Take D3 Wounds, ignoring Defense.',
      'If failed, move the Hero Posse marker 1 space forward on the Depth Track. Roll once on the Madness table.',
      { plain: 'One Random exit becomes a Gate. Draw a World card and place a Map Tile for it, with no Exploration Token. All its other exits are open. Place the Hero there.', when: { hero: 'fail' } }],
    'Feast of the Damned': ['Each Hero: Spirit 5+. If passed, gain 20 XP and heal D6 Sanity Damage.', 'If failed, heal all Wounds. Take 1 Corruption Hit for every Wound healed this way. Roll once on the Madness table.'],
    'Cascade of Skulls': ['Each Hero: Agility 5+.', 'For each Hero that failed the test, every Hero takes D6 Hits.', 'If at least one Hero failed the test, every Hero takes D6 Sanity Damage, ignoring Willpower.', 'If no Heroes failed the test, every Hero may draw a Loot card.'],
    'Shadow Sentry': ['Random Hero: Lore 6+. If passed, gain 25 XP. Move the Darkness 1 space back.', 
      'If failed, each Hero must make a Spirit 6+ test. If passed, recover a Grit. If failed, take D6 Wounds, ignoring Defense. Either way, for every 1 or 2 rolled during the test, take 1 Corruption Point, ignoring Willpower.'],
    'Lava Waterfalls': [{ plain: 'This Map Tile may be Scavenged up to 5 times. For every 6 rolled while Scavenging, draw 2 Scavenge cards instead of 1.' }],
    'Flame Geysers': [{ plain: 'Any model that ends its move here rolls 2D6. On doubles it takes that number of Wounds, ignoring Defense (double 5s is 5 Wounds).' }],
    'Venting Steam': ['At the start of each turn, every Hero on this Map Tile must make a Luck 4+ test. If failed, take D3 Wounds, ignoring Defense.', { plain: 'This Map Tile may be Scavenged up to 3 times.' }],
    'Ancient Text': ['One Hero: Lore 6+. If passed, gain 25 XP.', { plain: 'A Clue Icon is added to the next Exploration Token revealed.', when: { hero: 'pass' } },
      { plain: 'Draw an extra Encounter for each 1 rolled.', when: { hero: 'fail', rolled: [1, 1] } }, 'If no 1s were rolled, Attack! Draw a Threat card.'],
    'Stone Sentry': ['Any time a Hero starts their Activation here, they must make a Spirit 5+ test. If successful, gain 20 XP. If failed, take D3 Burning Markers.', { plain: 'A Hero that passes does not test here again.' }],
    'Dripping Magma': ['Each Hero: Agility 5+. If successful, gain 10 XP. If failed, take D3 Wounds, ignoring Defense.', 'Any Hero ending their move on this Map Tile must make an Agility 5+ test. If successful, gain 10 XP. If failed, take D3 Wounds, ignoring Defense.'],
    'Invisible Hell Hounds': ['Each Hero: Spirit 6+. If successful, gain 20 XP.', 'If failed, take 2 Wounds for each Corruption Point you currently have, ignoring Defense. Take 3 Wounds for each Mutation you have, ignoring Defense.'],
    'Sign of the Shadow King': ['At the start of each turn, while there is at least one Hero here, one Hero must make a Lore 5+ test. If successful, a Random Hero recovers a Grit. If failed, place a Hellfire marker on each printed Lava space. Each Bounces twice, then does 1 Hit with 2D6 Damage to any model there.'],
    'Rusty Cages': { choices: [
      { label: 'Open the Cages to Set Them Free', rules: ['One Hero: Cunning 6+. If successful, gain 25 XP and remove 1 Corruption Point. If failed, take D3 Burning Markers. If successful, a Random Hero must make a Luck 5+ test. If successful, all Heroes may draw a Loot card. If failed, draw D3 Growing Dread cards.'] },
      { label: 'Ignore the Wretched Moaning', rules: ['All Heroes take D3 Corruption Hits.'] }] },
    'Treasures of Greed': [{ action: 'Pick up treasure', text: 'Spirit 6+. If successful, draw a Loot card. For every 1 rolled during the test, take 1 Corruption Point, ignoring Willpower.' },
      { plain: 'Each Hero may try up to three times. For any Artifact found, draw a World card (including Cynder) to see which deck it comes from.' }],
    'Chained Spirit': ['Random Hero: Spirit 5+. If successful, gain 20 XP.', { plain: '+2 Initiative during the next Fight.', when: { hero: 'pass' } }, 'If failed, take D6 Corruption Hits.',
      { action: 'Outwit the spirit (one Hero)', text: 'Cunning 6+. If passed, gain 50 XP and draw an Artifact. If failed, lose D3 Sanity permanently.' }],
    'Burning Souls': [{ action: 'Heroes within 2 spaces of Lava', text: 'Spirit 6+. If passed, gain 20 XP and recover a Grit. If failed, take D6 Hits and D6 Horror Hits that do 2 Damage each.' }],
  },
  Jargono: {
    'Arrows From Above': ['Each Hero: Agility 5+. If successful, gain 15 XP. If failed, take D6 Hits that do 2 Damage each. If any of these Hits wound you, gain a Poison marker.'],
    Boneyard: [{ plain: 'This Map Tile may be Scavenged up to 5 times. When successfully Scavenging here, a Hero may draw one extra Scavenge card, then choose one to discard.' }, { plain: 'While any Heroes are on this Map Tile, Hold Back the Darkness is -1 to the roll.' }],
    'Brutal Warning': [{ plain: 'All exits are cursed. For the rest of this Adventure in Jargono, Heroes beyond this point are -1 on Willpower rolls, but each Loot and Scavenge card they draw is worth +10 XP.' }],
    'Glow Moths': ['Each Hero: Spirit 5+. If successful, gain 20 XP and heal D6 Sanity Damage.', { plain: 'You immediately hear Voices in the Dark.', when: { hero: 'fail' } }],
    'Man-Eater Worms': ['Each Hero: Lore 5+ or Agility 6+. If successful, gain 25 XP and draw a Loot card. If failed, roll once on the Injury Chart.', { plain: 'Re-roll doubles on this Injury roll.', when: { hero: 'fail' } }],
    'Suffocating Humidity': [{ plain: 'While in Jargono, a Hero that would Recover a Grit rolls a D6. On 1 or 2 it is not Recovered.' }, { plain: 'To use a Tech Item during a turn, first pass a Luck 6+ test. With two copies in play, Grit fails on 1-3 and Tech may not be used.' }],
    'Visage of the Serpent God': [{ action: 'Pry a gemstone free', text: 'Strength 6+. If successful, gain D6 x $200. For each 1 rolled, you are -1 Max Grit until the end of this Adventure.' },
      { action: 'Look away', text: 'Lore 4+. If successful, heal D6 Sanity Damage. If failed, take Hits equal to the current position of the Darkness on the Depth Track.' }],
    'Verdant Spring': [{ action: 'Drink: Heal', text: 'Agility 5+. Then heal 2D6 Health/Sanity (any mix). If at least one 6+ was rolled, roll a D6 for each Mutation, Curse and Injury you have. On 6 it is removed. If failed, gain Keyword Youth until the next Adventure: no Dual Wielding Guns, and Heal 1 Wound or Sanity at the start of each turn.' },
      { action: 'Drink: Recover Grit', text: 'Agility 5+. Then recover 1 Grit. If at least one 6+ was rolled, roll a D6 for each Mutation, Curse and Injury you have. On 6 it is removed. If failed, gain Keyword Youth until the next Adventure: no Dual Wielding Guns, and Heal 1 Wound or Sanity at the start of each turn.' },
      { plain: 'Drinking is an Explore action at the end of a Move, not during a Fight. A Hero already with Keyword Youth that falls in is out until the next Adventure.' }],
    'Spined Glow Vines': ['Any Hero ending their Move on this Map Tile must make a Lore 5+ test. For each 6 rolled, draw a Scavenge card. If failed, take Peril Die Hits.'],
    'Bubbling Bog': [{ plain: 'This Map Tile may be Scavenged up to 5 times. Nothing Here gives no XP but lets the Hero draw a Loot card. Any other Scavenge card counts as 2 copies.' }],
    'Tribal Border': [{ plain: 'Draw a Serpentmen Tribe card. It replaces the one in play (re-draw if it is the same).' }, 'Roll a D6. On 1-2 Attack! Peril Die Serpentmen Warriors.'],
    'Sticky Eggs': [{ action: 'Smash the Eggs', text: 'Strength 4+. For every 4+ rolled, gain 25 XP. For every 1 rolled, take D3 Corruption Points, ignoring Willpower. If at least one 6+ was rolled, you may cancel a Growing Dread card in the stack for each 6+.' },
      { action: 'Stay Clear', text: 'Draw a Growing Dread card.' }],
    'Ripples on the Surface': [{ plain: 'Draw an Epic Threat with an XL or larger Enemy (re-draw until it has one).' }, 'Each Hero: Agility 5+.', 'If any Hero fails this test, Ambush Attack! Use the Epic Threat, targeting only the Heroes that failed.', 'If no Heroes failed the test, all Heroes may recover a Grit.'],
    'Voodoo Curse': ['Random Hero: Spirit 6+. If successful, gain 25 XP.', { plain: 'Keep this card. Your Defense and Willpower are 5+ (unless already worse) until you are KO’d, the Adventure ends, or the Posse enters a new stage of the Depth Track.', when: { hero: 'fail' } }],
    'Poisoned Darts': ['Each Hero: Agility 4+. If successful, gain 10 XP. If failed, take D8 - your Luck Poison markers.'],
    'Carnivorous Brain Flies': ['Each Hero: Cunning 4+.', 'For every 4+ rolled, gain 10 XP.', 'For each die that did not roll a 4+, take 2 Wounds, ignoring Defense.'],
    'Creeper Vines': ['Each Hero: Agility 4+. If successful, gain 10 XP.', 'If at least one 6+ was rolled, take 3 Horror Hits and draw a Loot card.', 'If failed, take Peril Die Wounds, ignoring Defense.', { plain: 'Discard 1 Item, Side Bag Token or Dark Stone.', when: { hero: 'fail' } }],
    'Overgrown Path': [{ plain: 'For each exit, draw Map Cards until you find a passage and attach it, moving the Hero Posse marker for each. Put a Brambles marker in every space of those passages.' },
      { action: 'Cut through Brambles', text: 'Strength or Lore 5+. For each 5+ rolled, gain 10 XP. For each 5+ rolled, remove one Brambles marker next to you.' }],
    'Ruins of the Past': ['Each Hero: Lore 6+. For each 6+ rolled, gain 40 XP.', 'If failed, lose 1 Grit.', 'Random Hero: Luck 5+. If failed, Attack! Draw a Threat card.'],
    'Primitive Altar': { choices: [
      { label: 'Ransack the altar for valuables', rules: ['One Hero: Spirit 5+. If successful, gain 25 XP and draw a Loot card. If failed, draw D3 Growing Dread cards.'] },
      { label: 'Ignore it and move on', rules: ['No Effect.'] }] },
    'Bog Spider': [{ repeat: 'Random Hero: Agility 6+. If successful, gain 50 XP. If failed, take 2 Hits that do 3 Damage each.' }],
  },
  'Targa Plateau': {
    'Steep Ledge': ['Any Hero ending their Move on this Map Tile must make a Strength 4+ test. If failed, discard a Token from your Side Bag. For every 1 rolled, take 2 Sanity Damage, ignoring Willpower.'],
    'Cold Intelligence': [{ plain: 'Every Hero not on this Map Tile is teleported to any space of it.' }, { action: 'Try the test (one Hero at a time)', text: 'Cunning 6+. For every 6+ rolled, gain 25 XP. For every 1 rolled, take Peril Die Horror Hits.' },
      { plain: 'Place a marker for every 6+. When there are as many as the Hero Posse Level +2, the doors unseal. Until then another Hero must try. Every Hero tries before anyone tries again.' }],
    'Ancient Pylon': [{ action: 'Try to shut it down (one Hero)', text: 'Lore 5+ or Agility 6+. If successful, gain 50 XP. If failed, take D6 Hits that do 3 Damage each.' },
      { plain: 'All forward exits are blocked until a Hero passes. Each Hero may try the test in place of their movement each turn.' }],
    'Cryo Tubes': [{ action: 'Open a tube (one Hero at a time)', text: 'Lore 5+ or Cunning 6+. If successful, gain 50 XP and roll a D6. 1 Ambush Attack! Draw a LOW Threat card. It starts targeting this Hero. 2-4 Dead Humanoid - Nothing. 5-6 Dreadful Experiment - Gain D3 Tonic Tokens.' }],
    'Freezing Chill': [{ plain: 'At the end of each Hero’s Move (not in a Fight), add the spaces they moved and their Clothing Items. If the total is less than 5, they are chilled.' },
      { action: 'Chilled: take Wounds', text: 'Take D3 Wounds, ignoring Defense.' }, { action: 'Chilled: take Sanity Damage', text: 'Take D3 Sanity Damage, ignoring Willpower.' }],
    'Gurgling in the Dark': ['Any time a Hero ends their Move on this Map Tile, they must make a Willpower test.',
      { action: 'Failed: add Growing Dread', text: 'Draw a Growing Dread card.' }, { action: 'Failed: Darkness moves', text: 'Move the Darkness 1 space forward on the Depth Track.' }, { action: 'Failed: take Sanity Damage', text: 'Take D6 Sanity Damage, ignoring Willpower.' }],
  },
  'Derelict Ship': {
    'Cold Storage': ['One Hero: Lore & Cunning 6+. If successful, gain 30 XP.', 'If only 1 Success (6+) was rolled, Ambush Attack! 1 Necronaut with Double both Health and Combat, targeting the Hero that made the test.', 'If 2 or more Successes (6+) were rolled, all Heroes gain 20 XP.'],
    'Trust No One': ['Every Hero immediately takes 3 Horror Hits.', { plain: 'Heroes may not Scavenge until after the next Fight. Any Hero with one or more Wounds or Sanity Damage draws a Scavenge card and holds it without looking.' },
      { action: 'Ended a move beside a card holder', text: 'Take 3 Horror Hits.' }, { action: 'Spend 2 Grit to discard your card', text: 'Lose 2 Grit.' },
      { plain: 'At the start of the next Fight, reveal and discard the held cards. For each that is not a Nothing Here, add a Growing Dread card to the stack.' }],
    'The Darkness Outside': ['Each Hero: Agility 5+. If successful, gain 25 XP.', { plain: 'Roll a D6 for each Item with a Weight icon you carry. On 1 it is discarded, and the Darkness moves 1 space forward.', when: { hero: 'fail' } }],
  },
  Mines: {
    Rockslide: ['Agility 5+. If passed, gain 20 XP. If failed, take D8 Hits.', 'Then Strength 5+. If passed, draw a Loot card.'],
    'The Red Spectre': ['Spirit 6+. If successful, take D8 Horror Hits. If failed, take D6 Burning Markers.', { plain: 'You get a personal Revive Token for the rest of this Adventure. Only you can use it.', when: { hero: 'pass' } }],
    'Falling Darkness': ['Spirit 5+. If successful, gain 20 XP.', { plain: 'You may re-roll Hold Back the Darkness once.', when: { hero: 'pass' } }, { plain: 'The Lantern only lights its own Map Tile.', when: { hero: 'fail' } }, { plain: 'Roll dice equal to the Darkness position. Draw a Darkness card for each 1.' }],
    'Pestilence Flies': [{ plain: 'Heroes cannot use Grit while this is in play. Take 3 Corruption Hits. Roll for Loot or Ambush Attack. (Check the printed card.)' }],
    'Ghost Fire': [{ plain: 'Place this next to a Doorway.' }, 'Any Hero passing through must pass a Spirit 5+ test or take 3 Horror Hits that do 2 Sanity Damage each.'],
    'Acid Drips': ['Any time a Hero starts their Activation here, they must make an Agility 5+ test. If failed, take D3 Wounds, ignoring Defense.', { plain: 'Re-draw Nothing Here when Scavenging.' }],
    "Bandits' Lair": [{ action: 'Break open a crate', text: 'Take 1 Corruption Hit. Then Strength 4+. If passed, gain 10 XP. For free, take a Whiskey or Bandages Token, or Dynamite with at least one 6.' }],
    'The Chain of Mephistopheles': [{ plain: 'Choose one Random Exit to be the Iron Doors and place an End Cap there. Heroes with 1 or more Corruption Points must pull the chain.' },
      { action: 'Pull the chain', text: 'Strength 6+. For every 6+ rolled, draw a Loot card. For every 1 or 2 rolled, take 1 Corruption Hit.' },
      { plain: 'Add a Sanity marker to the doors for every 6+. When there are twice as many as Heroes, place a Gate on that exit. If not, all pulling Heroes repeat.' }],
    'Buried Loot': [{ plain: 'This Map Tile may be Scavenged up to 5 times. Scavenge cards drawn here (except Nothing Here) give +$100 each. For each Nothing Here, roll a D6. If it is less than the number of Scavenged markers here, Ambush Attack! Hungry Dead (or Tentacles).' }],
    "I'm Sooooo Thirsty!": [{ plain: 'One Random Hero must choose: discard 1 Whiskey Token, or take the Sanity Damage.' }, { action: 'No Whiskey', text: 'Take D6+2 Sanity Damage, ignoring Willpower.' }],
  },
  'Blasted Wastes': {
    'The Suffering of Marn': ['Each Hero: Spirit 4+. For every 4+ rolled, gain 10 XP. If failed, take D3 Corruption Points, ignoring Willpower.', { action: 'Donate a Side Bag Token or Item', text: 'Remove 1 Corruption Point and recover D3 Grit. Discard the Token or Item.' }],
    "It's All I Have!": { choices: [
      { label: 'Give Him Supplies', rules: [{ plain: 'Each Hero may give 1 Side Bag Token or Item. Discard it, then take one of these.' }, { action: 'Gave something: remove Corruption', text: 'Remove D3 Corruption Points.' }, { action: 'Gave something: Recover Grit', text: 'Recover 1 Grit.' }] },
      { label: 'Knock Him Down', rules: [{ action: 'Knock him down (one Hero)', text: 'Take 3 Corruption Hits. Draw an Artifact card.' }] }] },
    'Barter Town Sign Post': ['One Hero: Cunning 5+. If successful, gain 20 XP.', { plain: 'At the end of this Adventure, the Heroes may visit a Wasteland Barter Town, even if it does not end in the Blasted Wastes.', when: { hero: 'pass' } }],
    'Caustic Geyser': ['Random Hero: Agility 5+. If successful, gain 15 XP. If failed, gain D3 Bleeding Markers.', { plain: 'Roll a D6 for each Clothing Item. On 1 it is destroyed.', when: { hero: 'fail' } }],
    'Fresh Salvage': [{ plain: 'This Map Tile may be Scavenged an extra 4 times. Any Nothing Here found allows the Hero to draw a Loot card.' }],
    'Shifting Time': [{ plain: 'Advance the Sun Track one position.' }, 'Each Hero: Spirit 5+. If successful, heal D6 Health/Sanity (any mix).'],
    'Streak in the Sky': [{ plain: 'Advance the Sun Track one position.' }, { action: 'It is now Dusk or Dawn', text: 'Recover a Grit.' }],
    'Heat Lightning': ['Any time the Hold Back the Darkness roll is failed, a Random Hero must make a Luck 5+ test. If failed, take D6 Wounds, ignoring Defense and Armor.', { plain: 'Only a Hero that is not on an Interior Map Tile. By Day it is D8 Wounds.' },
      { plain: 'When the Hero Posse marker moves into a new stage on the Depth Track, roll a D6. Discard on 4+.' }],
  },
  Darkness: {
    '“Do you hear that?”': ['Add a Growing Dread card to the stack.', 'Every Hero takes 1 Horror Hit for each Growing Dread card in the stack. These Horror Hits do 2 Sanity Damage.', 'Every Hero discards 1 Grit.'],
    'Shifty Eyes': [{ plain: 'Select 1 Random Ally (Basic or Advanced) and roll a D6. On 1 or 2 he betrays you and runs off: add a Growing Dread card.' }, { action: 'No Allies, or he ran off', text: 'Draw a Growing Dread card.' }, { plain: 'With no Allies, add D3 Growing Dread cards instead of 1.' }],
    'Cold Death': ['Every Hero takes 1 Wound, ignoring Defense, for each Wound they currently have.', 'Every Hero takes 1 Sanity Damage, ignoring Willpower, for each Sanity Damage they currently have.'],
    'Growling in the Dark': [{ action: 'Heroes not on the Lantern’s Map Tile', text: 'Take D6 Horror Hits.' }, { plain: 'A Hero of Level 5 or higher takes 2D6 instead.' }],
  },
  'Growing Dread': {
    'Threshold of the Abyss': ['Each Hero takes 1 Wound, ignoring Defense, for each space the Darkness has passed.'],
  },
  'The Canyons': {
    'Outlaw Trail': [{ plain: 'All Outlaw or Undead Enemies are +1 Combat and +1 Shot. Nothing Here lets the Hero draw a Loot card on a D6 roll of 3+. Hideous Discovery also sets off a Dynamite centered on the Hero. Discard this card when the next Clue Icon is revealed.' }],
    'Man-Eater Cactus': [{ plain: 'Any time a Hero enters a space of this Map Tile, they must make an Escape 3+ test. If failed, their move ends.' }, { action: 'Failed to Escape', text: 'Take D6 Hits.' }],
  },
};

/** The printed wording by card name. Decks saved before this existed find it too. */
export const RULES_BY_NAME = Object.assign({}, ...Object.values(ENCOUNTER_RULES));
export const TARGET_BY_NAME = Object.assign({}, ...Object.values(ENCOUNTER_TARGET));

/** Cards with their printed test icon added. A card's own target wins. */
export const withTargets = (world, deck) => deck.map((card) => {
  const target = card.target || ENCOUNTER_TARGET[world]?.[card.name];
  return target ? { ...card, target } : card;
});
