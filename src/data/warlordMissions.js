// The Missions in the Warlord pledge booklet, read off Bryan's scans of 30 December 2026. Same format as missions.js, which
// passes in its shared rules. home: the World it starts in. threatsFrom: the World whose Threats are used everywhere.
import { NORSE, VALLEY } from '../utils/settingNames.js';
const TANK = 'The app has no sheet for the MkIIs Scout Tank yet. Use your own, with its Tank Weapons of War cards (Main, Support and Sponson) and a Trederran Faction card for extra challenge.';

export const warlordMissions = ({ NO_GATES, DREAD, p, act }) => ({
  [VALLEY]: [
    { name: 'Hail to the King', page: 59, home: VALLEY, epicWith: 'Serpent King', setup: 'Starts in the Swamps of Jargono. All Heroes start on the Entrance Map Tile. Without Jargono, start in any World.',
      goal: 'Find the Serpent King and stop his invasion before it begins.',
      rules: [['Shadows of War', 'On every Clue Icon roll a D6 and trigger the matching Depth Event.'], ['Twisting Pathways', 'Each Passage Map Tile placed moves the Hero Party marker 1 extra space forward.'],
        ['Optional: Legendary King', 'Draw a Legendary Serpent King card at the start. He is the one you will fight, and his Serpentmen Tribe is used for the whole Adventure.']],
      steps: [['The Fourth Exploration Token', 'It is always the Objective Room. Ignore Attacks, Encounters, Doors and Gates on it. There are no exits. Reveal all Growing Dread cards in the stack, then fight the Serpent King and 1 Threat. Defeat all Enemies to win.']],
      onClue: 'Roll a D6 and trigger the matching Depth Event.',
      win: [p('Each Hero rolls a D6.'), act('Rolled 1-4', 'Draw a Gear card.'), act('Rolled 5 or 6', 'Draw an Artifact card.')],
      lose: [p('Each Hero rolls a D6. On 1-4 they discard an Item they are carrying (not a Side Bag Token). On 5 or 6 they lose 1 Sanity permanently.'), act('Rolled 5 or 6', 'Lose 1 Sanity permanently.')] },
    { name: 'Jargono Unleashed', page: 59, clues: 3, threatsFrom: VALLEY, setup: 'Starts in a Random World, or pick one. All Heroes start on the Entrance Map Tile.', goal: 'Find and collapse 3 Serpentmen Gates.',
      rules: [['Armies of Jargono', 'Use the Jargono OtherWorld Threat deck instead of the normal ones. The app does this.'], ['No Gate Movement', 'Nobody may Look Through or move through a Gate, except Enemies coming in.']],
      steps: [['Finding a Gate', 'Each Clue Icon adds a Gate End Cap to a Random exit (any Gate Icon on the Token is a normal Door). Roll a D6: on 1 or 2, Attack! Draw a Threat card, on top of the Token.'],
        ['Enemies Coming Through', 'At the start of each turn with a Gate on the board roll a D8 (no Grit). On 1-3 draw a Threat one Level lower and put it behind the Gate (1-2 Heroes: a Low Threat, only on 1 or 2). They move in on their Activation. For each model that cannot, every Hero next to the Gate takes 2 Wounds, ignoring Defense. Models still off the board cannot Attack or be Attacked.'],
        ['Collapsing the Gate', 'A Hero who ends their move on its Map Tile may make a 6+ test with any Skill. Each 6+ is a Sanity marker and 10 XP. With markers equal to the number of Heroes +3, swap the Gate for a normal End Cap.'],
        ['The Third Gate', 'Reveal all Growing Dread cards in the stack. Instead of the D6 roll, fight an Epic Threat with a Jargono Icon. Collapse the Gate and defeat all Enemies to win.']],
      onClue: 'A Serpentmen Gate. Roll a D6: on 1 or 2, Attack!', win: ['Each Hero gains 2D6 x $100.'], lose: [p('All Serpentmen Enemies are +1 Damage on their Attacks for the rest of your Campaign.')] }],
  'Trederran Scout Tank': [
    { name: 'Steel Beast', page: 61, setup: 'Standard set up. All Heroes start on the Entrance Map Tile.', goal: 'Hunt down the Scout Tank and destroy it.',
      rules: [['Spreading Terror', 'Whenever a Darkness or Growing Dread card is drawn, every Hero takes 3 Horror Hits.'], ['Wake of Destruction', 'On every Clue Icon discard the top card of the Map Deck. Then roll a D6 for each card in the Map discard piles (no Grit). Each 1 or 2 adds a Growing Dread card to the stack.']],
      steps: [['The Third Exploration Token', 'The Tank bursts through a wall. Ignore Attacks, Encounters, Doors and Gates on this Token. There is one Random exit, for the extra Map Tile of Heavy Rumble. Reveal all Growing Dread cards in the stack, then fight an Epic Threat that includes the MkIIs Scout Tank. ' + TANK]],
      onClue: 'Discard the top Map card, then roll a D6 for each discarded Map card. Each 1 or 2 is a Growing Dread card.',
      win: ['Each Hero gains 25 XP.', p('Each Hero chooses one:'), act('Dark Stone', 'Gain D6 Dark Stone.'), act('Or Gold', 'Gain D6 x $100.')], lose: [p('During the next Adventure, each Hero is -1 Max Grit and the Heroes may not cancel Darkness cards.')] },
    { name: 'Intercept', page: 61, clues: 2, setup: 'All Heroes start on the Entrance Map Tile. Away from it, build the Tank Path: 6 Map Tiles in a row, each joined to the farthest exit of the last, numbered 1 to 6. The Hero Party marker does not move for them. Put the Tank half on the board at the Entrance of Tile 1, and face down Exploration Tokens on Tiles 2, 4 and 6. The farthest exit of Tile 6 is the Tank Path Exit.',
      goal: 'Reach the Tank Path and destroy the Tank before it leaves.',
      rules: [NO_GATES, DREAD, ['Treads of Progress', 'At its Initiative each turn the Tank moves 2 spaces toward the Exit. Once the paths meet, every failed Hold Back the Darkness roll also moves it D8 spaces. If any part leaves the board, the Mission fails.'], ['The Tank', 'It does not use Heavy Rumble here. ' + TANK]],
      steps: [['Locating the Tank Path', 'The Second Clue Icon (or the last Token or Map card). Ignore Doors and Gates: this Tile has 1 exit. Roll a D6 and join it to a Random open exit of that Tank Path Tile. Roll again if it has none. Not the Entrance or the Exit.'],
        ['Tokens on the Path', 'At the end of a turn with a Hero on Tile 2, 4 or 6, reveal its Token, even in a Fight. Ignore its Doors and Gates.'], ['Stopping the Tank', 'Now it rolls Move Orders and Attacks as normal. On Hold (1-2) it keeps moving toward the Exit. Destroy it to win.']],
      onFail: 'If the paths have met, the Tank moves D8 spaces toward the Exit.', win: ['Each Hero gains +1 Sanity.', 'Each Hero draws a Loot card.'],
      lose: [p('At the start of the next Adventure add D6 Growing Dread cards to the stack. Heroes may not Flee that Mission while any are in it.')] }],
  'Gates of Valhalla': [
    { name: 'Gates of the Underworld', page: 49, clues: 3, home: NORSE, setup: 'Standard set up. All Heroes start on the Entrance Map Tile. You may start it in any World.', goal: 'Follow 3 Clues to the Underworld Gate and close it.',
      rules: [['No Gates', 'Every Gate is a normal Door, except the Objective.'], ['Wrath and Ruin', 'When the Hero Party marker moves onto a Blood Spatter space, draw a Darkness card. Onto a Growing Dread space, add a Growing Dread card to the stack.'],
        ['Depths of Darkness', 'When the Darkness marker moves onto either of those, trigger Depth Event 5 instead of the normal effect.'],
        ['Army of the Underworld', 'Whenever you would draw a Threat card and there are no Feljeagors on the board, fight Feljeagor Slayers (Low 1, Medium 2, High 3) and a Threat one Level lower. At Low roll a D6: 1-3 a Low Threat, 4-6 no Threat card. Use your own Feljeagor sheet: it is not in the app yet.']],
      steps: [['The First and Second Clues', 'Double the Encounters on the Token. If there are none, roll a D6 (no Grit): 1-2 a Growing Dread card, 3-4 a Darkness card, 5-6 each Hero takes D6 Horror Hits.'],
        ['The Underworld Gate', 'The Third Clue. Ignore Doors and Gates on the Token. Put a Gate End Cap on one Random exit. Nobody may pass it. Reveal all Growing Dread cards in the stack and play the rest of the Token.'],
        ['Closing it', 'A Hero who ends their move next to the Gate may give up their Attack for a Strength 6+ test. Each 6+ is 10 XP and a Wound marker on the Gate. With as many markers as Heroes, you win.']],
      clueCard: [p('No Encounters on the Token? Roll a D6 (no Grit).'), act('1-2', 'Draw a Growing Dread card.'), act('3-4', 'Draw a Darkness card.'), act('5-6: each Hero', 'Take D6 Horror Hits.')],
      win: ['Each Hero draws 2 Loot cards.'], lose: [p('During the next Adventure, all Heroes are -5 Sanity (minimum of 1).')] }],
});
