// Town Traits Chart — D36 (D6x10+D6), 36 entries.
// From the Shadows of Brimstone Hexcrawl expansion (Expanded Charts v1.0).
// When entering a Town for the first time, roll twice (once with Frontier Town);
// do not roll for subsequent visits. `id` is the D36 roll (11–66).
export const townTraitsChart = [
  { id: 11, name: 'Dry', effect: 'Heroes may not purchase alcoholic Side Bag Tokens here, but may try to sell them at the Campsite for 2x the price. When selling, roll D6; on a 1-2 the sale is discovered and the Heroes end their Town Stay and cannot enter this Town for a week.' },
  { id: 12, name: 'Dark Secret', effect: 'Every time the Posse enters for a Town Stay, a Random Hero makes a Cunning 6+ test. If three successes are made on a single roll, the secret is discovered and this Town is Destroyed.' },
  { id: 13, name: 'No Stones Allowed!', effect: '[Reroll if the Town is the Mining Town type] You may not buy or sell any Dark Stone, Gear with the Dark Stone symbol, or any Dark Stone Upgrades while in this Town.' },
  { id: 14, name: 'Dark Stone Infused', effect: 'Each Hero takes 1 Corruption Hit for each day they stay here during a Town Visit.' },
  { id: 15, name: 'Shortages', effect: '[Reroll if the Town is the Mining or Rail Town type] Side Bag Tokens may not be bought here but may be sold for twice the listed price. Whenever a Hero wants to buy a Purchase Item, roll a D6; on a 1-3 that Item is not in stock.' },
  { id: 16, name: 'Obligation', effect: 'A Random Hero has a financial obligation here (family, lover, property, etc.) and must pay D3x$50 whenever visiting this Town or else gain 1 Corruption point with no Willpower save.' },
  { id: 21, name: 'Degenerate', effect: "[Reroll if the Town has keyword 'Law' or trait 'Law-Abiding'] Any Female Hero that visits a Town Location without a Male Hero makes a Strength 4+ test. If failed, she takes Hits (1 Damage) and rolls on the Injury Chart if she suffers more than three Wounds." },
  { id: 22, name: 'Bad Water', effect: 'At the start of each day, every Hero makes a Strength 4+ test. If failed they are at -1 Health until the end of your next Mission.' },
  { id: 23, name: 'Inbred', effect: 'You may only Purchase Items in this Town. All other Services, Rituals, or actions are unavailable (too complicated for the folks here).' },
  { id: 24, name: 'Xenophobic', effect: "[Reroll if the Town has keyword 'Mutant' or is the Mutant Town type] Heroes with any Mutations roll twice for Location Events and take the lesser result. This Town never includes the Mutant Quarter." },
  { id: 25, name: 'Unstable Gate', effect: "[Reroll if the Town has the 'Peaceful' trait] Whenever the Posse enters, All Heroes make a Luck 4+ roll. If failed, Attack! — draw a Threat at the Posse's Threat level. If that fight is failed or Escaped, Destroy one Town Location." },
  { id: 26, name: 'Foreigners', effect: 'Whenever a Hero would visit a Town Location, go to a Random Town Location instead.' },
  { id: 31, name: 'Heathens', effect: "[Reroll if the Town has 'Religious Cult', keyword 'Holy', or is the Plague Town type] Heroes with keyword 'Holy' roll twice for Location Events and take the lesser result. Replace the Church with another Location if set up in this Town." },
  { id: 32, name: 'Cannibals!', effect: 'Whenever the Posse enters, Attack! — roll a Human Threat at the Posse\u2019s level. If all Heroes are KO\u2019d, all Heroes roll on the Injury Chart three times. The Heroes may not stay at this Town (not even the Camp Site).' },
  { id: 33, name: 'Religious Cult', effect: "[Reroll if the Town has the 'Heathens' trait] Heroes without keyword 'Holy' roll twice for Location Events and take the lesser result. There must always be a Church here; replace another Location with it if Destroyed." },
  { id: 34, name: 'Boring', effect: 'Remove any other Town Traits/Types/Keywords from this Town and do not roll for any other Traits.' },
  { id: 35, name: 'Bartering', effect: 'Gold may not be used to Purchase Items. Items traded directly for Items or Services are worth their listed sell value; no change is given if overpaid.' },
  { id: 36, name: 'Corrupt', effect: "[Reroll if the Town has keyword 'Law'] Each Hero must pay a $25 bribe for each day they stay in Town or else end their Town Visit immediately." },
  { id: 41, name: 'Thieving', effect: "[Reroll if the Town has 'Law-Abiding' trait or keyword 'Law'] On entering, each Hero makes an Agility 4+ roll. If failed, that Hero loses D3x$50 worth of Gold, Gear, or Side Bag Tokens (your choice)." },
  { id: 42, name: 'Slavers', effect: 'Whenever you visit Town Locations, take D6 Corruption Hits. A Hero may free slaves from a Location with a Strength 6+ test: Destroy the Location, gain 50XP, and end the Posse\u2019s Town Stay (no return for a week).' },
  { id: 43, name: 'Amazonian', effect: 'Male Heroes roll twice for Location Events and take the lesser result.' },
  { id: 44, name: 'Peaceful', effect: "[Reroll if the Town has keyword 'Outlaw', the 'Unstable Gate' trait, or is the Outlaw Town type] No weapons permitted: Heroes have no access to weapons in Town (fists only in Combat) and may not buy or sell Weapons, Ammunition, or Weapon Upgrades." },
  { id: 45, name: 'Addicted', effect: 'Each Hero makes an Agility 4+ roll each day they stay in Town. If failed, the Hero loses an Alcohol or Herb Side Bag Token (their choice).' },
  { id: 46, name: 'Nightmares', effect: 'Each Hero takes 3 Horror Hits every day they stay in Town. Sanity Damage from this cannot be Healed until after you finish another Mission.' },
  { id: 51, name: 'Artifact Decay', effect: 'Each Hero carrying Artifacts rolls a D8 on entering. On a 1, add a Corruption token to an Artifact; with 3 tokens that Artifact is Destroyed.' },
  { id: 52, name: 'Bad Luck', effect: 'At the beginning of each day in Town, All Heroes make a Luck 5+ roll. If failed, move the Darkness marker two spaces on the Town Event Tracker instead of one.' },
  { id: 53, name: 'Black Market', effect: 'Heroes may visit any Town Location whether or not it officially exists here. Black Market Locations cost $50 more for Purchase Items/Services. A Destroyed Location is replaced by a Black Market Location; if all are Destroyed, the Town is Destroyed.' },
  { id: 54, name: 'Jovial', effect: 'When rolling on the Town Event chart, roll twice and take the higher of the two rolls.' },
  { id: 55, name: 'Constructive', effect: 'On entering, if any Town Locations have been Destroyed, the Posse rolls D8. On an 8, add a new Town Location. Not rolled again until another Mission is completed.' },
  { id: 56, name: 'Cattle Yard', effect: 'Instead of visiting a Location, a Hero may make an Agility or Strength Skill test for the day: each 2-5 earns $25, each 6 earns $100; a 1 earns nothing and the Hero suffers an accident (roll on the Injury Chart).' },
  { id: 61, name: 'Law-Abiding', effect: "[Reroll if an Outlaw Town, or has 'Degenerate'/'Thieving' trait or keyword 'Outlaw'] Heroes with keyword 'Outlaw' roll twice for Location Events and take the lesser result. This Town never includes the Smuggler\u2019s Den." },
  { id: 62, name: 'Fancy House', effect: "Every night, each Hero rolls a D8. On 1-2 a Male Hero loses $50 and gains keyword 'Rash' (-3 Health; removed with a Surgery attempt at the Doc\u2019s). On an 8, that Hero loses $100 and may remove one Madness. Female Heroes rolling 7-8 may gain $100." },
  { id: 63, name: 'Unstable Economy', effect: 'Choose different Town Locations each time you come for a Town Stay (Keyword/Town Type Locations are the only constants, following all restrictions).' },
  { id: 64, name: 'Dimensional Paradox', effect: 'Pick a second, different Keyword or Town Type. On entering, roll a D6: even = 1st Keyword/Type, odd = 2nd. Locations stay the same and may conflict with the rules\u2026 it\u2019s a paradox.' },
  { id: 65, name: 'Well-Defended', effect: 'This Town has Armor 5+. Whenever a Town Location or the Town itself would be Destroyed, roll a D6; on a 5+ it is not Destroyed.' },
  { id: 66, name: 'Unique Location', effect: 'Choose one of the Town\u2019s Locations at Random. You may purchase Advanced Gear & Services from this Location in this Town.' },
];

export default townTraitsChart;
