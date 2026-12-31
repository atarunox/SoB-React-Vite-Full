// What to do with your hands: what you need on the table and the steps, for things the app can not do for you.
// `uses` finds the ones a card talks about. A card may also bring its own `table: { need, steps }`.
import { rulesFor } from './rulesCards.js';

const h = (name, uses, need, steps) => ({ name, uses, need, steps });
const RULE_NEEDS = { 'Template Attacks': ['The printed Template, or show the spaces with your hand.'] };
export const TABLE_HELP = [
  h('Dynamite and Bounces', /\bbounces?\b|\bbombs?\b|\bdynamite\b/i, ['The Token you throw, or a coin.', '1 D8 for the direction.', 'A D3 (a D6: 1-2 is 1, 3-4 is 2, 5-6 is 3).'],
    ['Put the Token in the space you aimed at.', 'If the To Hit roll missed, it Bounces. Roll how many times, usually D3.', 'For each Bounce roll the D8 and move it 1 space: 1 up-left, 2 up, 3 up-right, 4 right, 5 down-right, 6 down, 7 down-left, 8 left.', 'A Bounce into a wall does not move it.', 'It goes off in the space where it stops.']),
  h('Looking at the top cards of a deck', /\blook at (?:the )?(?:top|one card)/i, ['The deck the card names.', 'For a D3: a D6. 1-2 is 1, 3-4 is 2, 5-6 is 3.'],
    ['Take that many cards off the top. Only the Hero who did it looks, unless you all agree to share.', 'Do what the card says: put back, or discard. The next draw from that deck is the card on top.', 'If you draw that deck in the app: draw the same number of cards there without playing them. Play the one you kept the next time that deck is needed.']),
  h('A Threat one level higher', /threat (?:level|card)[^.]*\bhigher\b|1 Threat Level higher|one threat level higher/i, ['Nothing, just remember it until the next Threat card.'],
    ['Find the level you would normally draw: 1-2 Heroes Low, 3-4 Medium, 5-6 High.', 'Go up one: Low to Medium, Medium to High, High to Epic.', 'The DM picks that level when drawing the Threat in the app.']),
  h('Drawing an Enemy Trait', /\benemy trait card\b/i, ['Nothing if you use the app, or the printed Trait deck.'], ['In the Fight, the DM opens the Enemy group and its Trait cards.', 'Roll one there, or pick the card you drew by hand. The app changes the numbers.']),
  h('Your own printed deck', /\bfrom your [\w ']*deck\b|\bdraw a random world card\b/i, ['The printed deck.'], ['Shuffle it and draw the top card.', 'Read the story aloud, then do what it says.', 'If it changes Health, Sanity, XP or Gold, each player changes it on their own Hero page.']),
  h('Attacks on every Hero for a number of Hits', /hits equal to|hits that (?:each )?do (?:damage|wounds) equal to|horror hits equal to/i, ['A D6 for each Hit.'],
    ['Work out the number of Hits from the card.', 'Hits: roll one die for each against your Defense. Horror Hits and Corruption Hits: against your Willpower.', 'Every die that fails is one Hit you take. If you have Armor, roll it for each Wound. It does not help against Horror or Corruption Hits.', 'Take what is left off on your own Hero page.']),
  h('A Random Hero', /\brandom (?:adjacent )?hero(?:es)?\b/i, ['1 D6.'], ['Give each Hero a number from 1 up.', 'Roll the die. Roll again if the number has no Hero.']),
  h('The Peril Die', /\bperil di(?:e|ce)\b/i, ['The Peril Die, or a D6.'], ['It has the sides 3, 3, 4, 4, 5 and 6.', 'With a D6: a 1 counts as 3 and a 2 counts as 4. Everything else is what you see.']),
  h('Losing Items, Tokens or Dark Stone', /\bdiscard (?:a|an|1|d3|2)?[^.]*\b(?:side bag token|item|dark stone|clothing)/i, ['The Hero page of the player who loses it.'], ['The player chooses, unless the card says Random.', 'Take it off on that Hero page: Tokens in the Side Bag, Items in Gear, Dark Stone with the purple token.']),
  h('Exploration Tokens and End Caps', /\bexploration token\b|\bend caps?\b/i, ['The Exploration Tokens in a face-down stack.', 'The End Cap pieces, or anything that blocks a Doorway.'],
    ['An End Cap closes an exit: nobody can move or look through it.', 'To put a Token back, turn it face down and shuffle it into the stack.', 'On the Map tab, the DM can close or open the same exit so the picture matches.']),
  h('Markers in a space', /\bplace (?:an? |the |\w+ |d3 |d6 )*(?:markers?|tokens?|rubble)\b/i, ['The markers the card names. Coins or beads do just as well.'], ['Put them where the card says. For a Random space, number the spaces and roll.', 'Leave them until the card says they go.']),
  h('Rules that last', /\b(?:for|until) the (?:rest|end|remainder) of (?:the|this) adventure\b|\buntil the end of (?:the|your next) (?:turn|activation)\b/i, ['The card itself, or a note with the Hero’s name.'],
    ['Lay it in front of the Hero it belongs to, so nobody forgets.', 'The app does not add this one to the dice, so add it yourself each time you roll.', 'Take it away when the time is up.']),
  h('Printed Ally cards', /\bprinted ally card\b/i, ['The Ally’s printed sheet.', 'A model for an Advanced Ally, or a Token for a Basic one.', 'Coins or beads for its Wounds.'],
    ['Basic Ally: keep the Token. Discard it to use one of the effects printed on the sheet.', 'Advanced Ally: put the model next to its Hero. It moves and Attacks like a Hero, with the numbers on the sheet.', 'It gets no Critical Hits, Items, Grit, Loot or normal XP. It does not Explore or count for Skill tests.', 'When it has as many Wounds as Health, it is killed: take it off here too.']),
];
/** The help a text needs: its own first, then what it mentions. */
export function tableHelpFor(text, own = null) {
  const t = String(text || '');
  return [...(own ? [{ name: 'This card', ...own }] : []), ...TABLE_HELP.filter((x) => x.uses.test(t)),
    ...rulesFor(t).filter((r) => !/^Archive|Rival/.test(r.name)).map((r) => ({ name: r.name, need: RULE_NEEDS[r.name] || [], steps: r.text }))];
}

export const FILLET_HELP = {
  need: ['16 six-sided dice, in one pile.', 'A timer: the button here, a phone, or another player.', 'A table with room for one flat hand.'],
  steps: ['Pick your Bet: $25 to $200.', 'Lay one hand flat on the table, palm down, fingers spread. It may not move until the game is over.',
    'The gaps have numbers: 1 is outside your thumb, 2 between thumb and first finger, then 3, 4 and 5, and 6 is outside your little finger.',
    'Start the 30 seconds. With the other hand roll the dice ONE at a time, and put each die in the gap with its number before you roll the next.',
    'You win when all six gaps have a die before time runs out.',
    'You lose if time runs out, if one gap holds 4 dice, or if two gaps next to each other hold 3 dice each.',
    'The dice may never be Re-rolled or changed. Then tap the game here and say how it went.'],
  timer: 30,
};
