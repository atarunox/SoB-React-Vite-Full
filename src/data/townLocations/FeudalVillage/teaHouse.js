// Feudal Village: Tea House. From Bryan's scan of 29 December 2026.
import { ev, svc, tab, token } from './build.js';
const CEREMONY = 'Limit One Tea Ceremony per Town Stay', TEA = 'Limit One Specialty Tea per Town Stay';
const ceremony = (id, name, cost, text, rest) => svc('tea_' + id, name, cost, CEREMONY, text, { group: 'ceremony', boost: true, ...rest });
const drink = (id, name, cost, text, rest) => svc('tea_' + id, name, cost, TEA, text, { group: 'tea', ...rest });
export const teaHouse = {
  id: 'teaHouse', name: 'Tea House', description: 'Tea Ceremonies, specialty teas, Emblems, and performances.',
  events: [
    ev(2, 'Poisoned', 'The world begins to spin. A shady character slips out the back door.', "Take 2D6 Wounds, ignoring Defense and Armor. If you are KO'd by this, you are killed. This ends your Location Visit."),
    ev(3, 'Fire!', 'A drunken patron falls into an open flame and sets the Tea House ablaze!', 'Either run (your Location Visit ends and the Tea House is destroyed), or make a Strength 6+ test. If passed, gain 25 XP. If failed, roll once on the Injury Chart, and the Tea House is destroyed.'),
    ev(4, 'Blood Ink', 'Only you seem to see the writing drip blood with every stroke.', 'Take D6 Horror Hits, and you may not Create an Emblem today.'),
    ev(5, 'Flickering Light', 'The lanterns begin to flicker and hiss.', 'Immediately move the Darkness marker 1 space forward on the Town Event Track.'),
    ev([6, 8], 'Hot Steam and Flower Petals', 'The smell of hot tea and fresh flowers fills the crisp air.'),
    ev(9, 'Relaxing Evening', 'You let the terrors of the world melt away.', 'You may either fully Heal your Sanity or Recover 1 Grit.'),
    ev(10, 'Blessed Ceremony', 'The owner recognizes you as a Hero and honors you.', 'Choose one Tea Ceremony to gain for free. You must still observe any restrictions.'),
    ev(11, 'Tea Celebration', 'The Dragon Festival is tonight!', 'All prices at the Tea House are half off (rounding up to the nearest $5) for today only.'),
    ev(12, 'Imperial Scribe', 'A scribe of the Imperial Court grants you an Imperial Emblem.', 'Gain an Imperial Emblem on one Item for free (1 Upgrade Slot): Once per Adventure, Re-roll one of the dice for a Hold Back the Darkness roll.'),
  ],
  tabs: [
    tab('ceremonies', 'Tea Ceremonies', [
      ceremony('fallen_samurai', 'Honor the Fallen Samurai', 150, 'During the next Adventure, at the end of each turn in which you did NOT spend any Fury, gain 1 Fury Token.', { only: ['Samurai'] }),
      ceremony('holding_death', 'Holding Death off Another Day', 50, 'During the next Adventure, once per turn you may Re-roll a single die on any Chart roll you make.', { only: ['Outlaw'] }),
      ceremony('center_mind', 'Center your Mind', 100, 'During the next Adventure, any time you would gain a Corruption Point, roll a D6. On 4+, cancel it.', { only: ['Holy'] }),
      ceremony('good_fight', 'To Fight the Good Fight', 50, 'During the next Adventure, choose one Fight. At the start of each turn during that Fight, Recover a Grit on the D6 roll of 3+.', { only: ['Soldier'] }),
      ceremony('purity', 'Ceremony of Purity', 150, 'Roll a D6 for each Corruption Point you currently have. For each 5 or 6, remove 1 Corruption Point.', { boost: false }),
      ceremony('good_fortune', 'Ceremony of Good Fortune', 200, 'During the next Adventure, whenever you draw one or more Loot cards, you may draw one extra and choose one to discard.'),
    ]),
    tab('teas', 'Specialty Tea and Performance', [
      drink('green', 'Green Tea', 25, 'Immediately Heal D6 Health/Sanity (any mix).'),
      drink('blood', 'Blood Tea', 300, 'Once during the next Adventure, roll a D6 and gain that many Ability Tokens for your Hero Class. This may take you above your max until the end of the turn.', { boost: true, only: ['Magik', 'Holy'] }),
      drink('void', 'Void Tea', { darkStone: 2 }, 'During the next Adventure, all of your Combat Hits are +1 Damage each. Whenever the Darkness moves onto a Blood Spatter space, you take 1 Corruption Hit.', { boost: true }),
      drink('dragon', 'Dragon Tea', 250, 'Start the next Adventure with Max Grit. Whenever the Darkness enters a new Stage of the Depth Track, you gain a Bleeding marker.', { boost: true }),
      svc('create_emblem', 'Create an Emblem', { darkStone: 4 }, 'Limit Once per Town Stay', ['Choose any Item and make a Lore 6+ test. If passed, gain 20 XP and attach an Emblem to it (limit 1 Emblem per Item, and 1 of each Emblem per Hero). If failed, take D3 Corruption Hits and get back D3+1 of the Dark Stone.',
        'War Emblem (1 slot): Once per Adventure, Re-roll one of your To Hit rolls, even if already Re-rolled.', 'Peace Emblem (1 slot): Once per Adventure, Re-roll one of your Defense rolls, even if already Re-rolled.', 'Death Emblem (2 slots): Once per Adventure, when you kill an Enemy, Heal D8 Wounds.'], { only: ['Magik', 'Performer'] }),
      svc('performance', 'Give Performance', 'Free', 'Limit Once per Town Stay', 'Agility 4+ or Strength 4+ (your choice). For each 4+ rolled, gain Gold: $25 in a Small Village, $50 in a Medium one, $100 in a Large one.', { only: ['Performer'] }),
    ]),
    tab('tokens', 'Purchase Items', [token('th_potion', 'Potion', 50, 'Mystic Potion'), token('th_tea', 'Tea', 150, "Traveler's Tea"), token('th_herbs', 'Exotic Herbs', 200), token('th_oil', 'Lantern Oil', 200, 'Refined Lantern Oil')]),
  ],
};
