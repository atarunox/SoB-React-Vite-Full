// Printed rows, left to right. The Upgrade screen transposes them into paths.
const skill=(name,description,bonus='')=>({name,description,bonus});
export const packTrees={
  GreekChampion:[
    [skill('Make Your Own Luck','On recovering Grit roll D6. Gain 1 Favor on 5+.','+1 Luck'),
      skill('Skilled Warrior','Once per turn reroll Damage for one Combat or Ranged Hit.'),
      skill('A Watchful Eye','Start each Adventure with D3 extra Favor.','+1 Max Favor'),
      skill('Hidden Support','A token with just one Door or Gate grants a starting Side Bag token. Divine Blood succeeds on 3+.')],
    [skill('Cunning Ruse','Once per turn spend 2 Grit to cancel Darkness or Growing Dread. When you spend a Revive, all Heroes recover a Grit.','+1 Max Grit'),
      skill('Shield Bash','With a Shield gain +1 Combat and use a D8 for one Melee To Hit roll per Attack.','+1 Strength'),
      skill('Vested Interest','Draw an extra Gift from your Patron each Adventure. Refill that slot normally.'),
      skill('Wanderlust','Gain Favor per Door or Gate on an Exploration Token and 10 extra XP for Looking Through Doors.')],
    [skill('Beholden to No One','Use the Favor reroll twice per turn. Discard a Gift at any time to recover a Grit.'),
      skill('Sword and Sandals','', '+1 Combat and +2 Initiative'),
      skill('Direct Influence','Once per Adventure play a Gift for free. Once per Adventure gain D6 Favor.','+2 Max Favor'),
      skill('Mythic Hunt','When an XL or bigger Enemy falls draw two Loot. +1 Damage against XL or bigger Enemies and +1 Shot with Bows.')],
    [skill('Legacy of Prometheus','Choose one carried Artifact per World. Ignore its weight and gain +1 Health and Sanity per chosen Artifact. You may change choices at any time.','+2 Cunning'),
      skill('Avatar of War','Gain +1 Combat for this Attack per Combat kill. Once per turn ignore Endurance on one Combat or Ranged Hit.'),
      skill('Champion of Olympus','Draw a second Patron with a separate Gift slot that refills normally.'),
      skill('War of Gods','Once per level designate a newly placed Large or bigger Enemy as your Nemesis champion. Add your Level to Combat and Shots and ten times that to Health. Defeat it for three extra Loot and discard your Nemesis until next level.')],
  ],
  QuestingKnight:[
    [skill('Shield Deflect','When Shield Cover prevents a Hit, deal 1 Wound ignoring Defense to an adjacent Enemy.'),
      skill('Selfless','Once per turn spend 1 Honor to take up to four unpreventable Wounds from another Hero on your tile. Gain 10 XP each.','+1 Honor'),
      skill('Pure of Heart','Prevent each Corruption Point on a D6 roll of 5+. Start each Adventure with an extra Grit.','+1 Max Grit'),
      skill("Arthur's Library",'Start new Quests with one marker.','+1 Lore')],
    [skill('Clash of Swords','For each missed Melee To Hit roll add 2 Damage to one Hit of this Attack.','+1 Move'),
      skill('Avenger','+1 Combat per six Wounds currently taken, maximum +3.','+3 Health'),
      skill('Devout','Gain Holy, or +1 Honor if already Holy. Once per turn spend 1 Honor for +3 Damage to one Hit against Undead or Demon.'),
      skill("Merlin's Magik","Start each Adventure with Merlin’s Powder. Once per Adventure heal 2D6 Wounds or Sanity split among Heroes on your tile.")],
    [skill('Tournament Champion','', 'Melee To Hit 3+'),
      skill('Nobility','Once per Fight after activating spend 3 Honor to activate again.'),
      skill('Crusader','After a kill move up to two spaces ignoring Escape and gain +1 Combat or Shot for this Attack, maximum +3.','+1 Max Grit'),
      skill('Gift From the Lady of the Lake','Give one Blade Hand Weapon a name. It becomes Personal with +1 Combat and Critical Hits on 5+.')],
    [skill('Slice Through','Melee rolls of 8+ triple Damage. A Combat kill may cause a free Hit on an Enemy adjacent to the target.'),
      skill('Coat of Arms','Draw two more Heraldry cards and keep one as a second Heraldry.','+2 Honor'),
      skill('Dark Stone Templar','You may use Tech and Guns. Gain one Combat or Shot per hand icon on Hand Weapons, Guns and Bows.','+2 Corruption Resistance'),
      skill('Knight of the Round Table','Gain D6 × $500 on completing a Quest.','+1 Combat and Willpower 3+')],
  ]
};
const chart=greek=>({
  2:greek?{name:'Hunter',description:'Choose an Enemy keyword. Gain 1 Favor each time you kill an Enemy with it.'}
    :{name:'Enemies of the Kingdom',description:'Choose an Enemy keyword. Each matching kill gives 10 extra XP and recovers 1 spent Honor.'},
  3:{bonus:'+1 Strength'},4:{bonus:'+1 Move'},
  5:{bonus:greek?'+1 Spirit or +1 Luck':'+1 Luck',extra:'+D6 Health'},
  6:{bonus:greek?'+1 Cunning or +1 Lore':'+1 Cunning or +1 Spirit',extra:'+D6 Sanity'},
  7:{bonus:'+Peril Die Health/Sanity (any mix)'},
  8:{bonus:greek?'+1 Lore or +1 Agility':'+1 Luck or +1 Agility',extra:'+D6 Sanity'},
  9:{bonus:'+2 Side Bag Token Capacity',extra:'+D6 Health'},
  10:{bonus:'+2 Corruption Resistance'},11:{bonus:'+1 Max Grit'},12:{bonus:greek?'+1 Max Favor':'+1 Honor'},
});
export const packCharts={GreekChampion:chart(true),QuestingKnight:chart(false)};
