// What each Location Event in the Feudal Village does, worded for cardPlan.js.
//   rules: read by the card engine for the visiting Hero (or every Hero here with `all`).
//   flags: last for the Day.  leave: the visit ends.  closed: the Location is gone for the Town Stay
//   ('pass' or 'fail' limits leave and closed to that result, 'D6' closes it on a roll of 1 or 2).
//   pick: the Hero chooses one of these first.  next: a reminder for the next Adventure.
const p = (plain, hero) => (hero ? { plain, when: { hero } } : { plain });
const NOTE = (name, text, extra) => ({ name, text, ...extra });

export const FEUDAL_EVENT_RULES = {
  villageCamp: {
    2: { pick: [{ label: 'Lose 2D6 Dark Stone', rules: ['Lose 2D6 Dark Stone.'] }, { label: 'Lose one Item', note: 'Discard one of your Items on the Gear screen.' }] },
    3: { pick: [{ label: 'Play the Honor Duel', leave: true, note: 'Play the Solo Village Adventure: Honor Duel. It is in the Mission list.' }, { label: 'Flee Town', flee: true }] },
    4: { pick: [{ label: 'Pay D6 x $20 and Recover 1 Grit', rules: ['Lose D6 x $20.', 'Recover 1 Grit.'], next: NOTE('An Interesting Future', 'You may draw 3 Epic Threat cards and choose 1. The next time an Epic Threat that is not Mission Specific would be drawn, use it instead (Limit 1 for the Hero Party).') }, { label: 'Walk on' }] },
    9: { pick: [{ label: 'Play (Luck 4+)', rules: ['Luck 4+. For every 4+ rolled, gain $25. For every 1 rolled, lose $50.'] }, { label: 'No thanks' }] },
    11: { flags: { tentMod: 1 } }, 12: { gear: true },
  },
  villageMarket: {
    2: { pick: [{ label: 'Back out and run', leave: true }, { label: 'Stand your ground', rules: ['Spirit 6+. If passed, gain 25 XP. If passed, gain D6 x $50.', p('Discard an Artifact of your choice.', 'fail')], leave: 'fail' }] },
    3: { all: true, rules: ['Lore 5+ or Strength 6+. If failed, roll once on the Injury Chart.'], closed: true },
    4: { pick: [{ label: 'Pay D6 x $100', rules: ['Lose D6 x $100.'] }, { label: 'Pay D6 Dark Stone', rules: ['Lose D6 Dark Stone.'] }, { label: 'Fight them off', initiative: { dice: 2, need: 'atMost', win: ['Gain 50 XP.'], lose: ['Take 2D6 Wounds, ignoring Defense.'] } }] },
    5: { flags: { priceAdd: 50 } }, 9: { flags: { priceAdd: -50, priceMin: 25 } },
    10: { tokens: { Potion: 1 }, flags: { windsOfMagik: true } }, 11: { flags: { troupe: true } }, 12: { sale: 'half' },
  },
  swordsmith: {
    2: { rules: ['Strength 5+ or Agility 5+. If failed, lose D6 Health permanently.'], closed: true },
    3: { rules: ['Strength 5+. If passed, gain $100.', p('A Random building in Town is destroyed. Any Heroes there must pass Agility 4+ or roll once on the Injury Chart.', 'fail')], destroyRandom: 'fail' },
    4: { flags: { priceAdd: 100 } }, 9: { flags: { priceAdd: -50, priceMin: 10 } }, 11: { sale: 'fortressStone' },
    12: { note: 'Choose one of your Items with an empty Upgrade slot. The DM can give it the Unique Forging Rune with Give Item.', give: 'fv_unique_forging' },
  },
  houseOfHealing: {
    2: { stay: { noMedical: true } }, 3: { all: true, rules: ['Strength 5+. If passed, gain 20 XP. If failed, take D6 Wounds, ignoring Defense.'], flags: { shutToday: true }, leave: true },
    4: { flags: { surgeryMod: -1, surgeryFloor: 0, lettingFour: 'wounds' } }, 9: { flags: { surgeryMod: 1, lettingFour: 'corruption' } }, 11: { give: 'fv_specimen_jar' }, 12: { protector: true },
  },
  tavern: {
    2: { assassin: true }, 3: { pick: [{ label: 'Calm things down (Cunning 6+)', rules: ['Cunning 6+. If failed, roll once on the Injury Chart.', p('Add +1 to that Injury roll.', 'fail')], leave: 'fail' }, { label: 'Escape (Agility 4+)', rules: ['Agility 4+. If failed, roll once on the Injury Chart.', p('Add +1 to that Injury roll.', 'fail')], leave: true }] },
    4: { rules: ['Strength 5+. If failed, take D6 Wounds, ignoring Defense.'] }, 5: { next: NOTE('Dark Tidings', 'Start this Adventure with one less Grit than normal.') },
    7: { pick: [{ label: 'Pay $10 to Recover 1 Grit', cost: 10, rules: ['Recover 1 Grit.'] }, { label: 'No thanks' }] }, 8: { rules: ['Lore 5+. For every 5+ rolled, gain 10 XP.'] },
    10: { flags: { mighty: true } }, 11: { next: NOTE('A Drinking Song', 'Start this Adventure with Max Grit.') }, 12: { tokens: { Sake: 2 }, flags: { doubleGambling: true } },
  },
  shrine: {
    2: { rules: ['Strength 6+.', p('Choose one Artifact you are carrying and discard it.', 'fail')], artifact: 'pass', closed: true },
    3: { possession: true }, 4: { stay: { ritualStone: 1 } }, 9: { freeGroup: 'aura' },
    11: { next: NOTE('Protective Shield', 'Once during this Adventure, you may cancel one Darkness or Growing Dread card for free.') }, 12: { rules: ['Gain +D3 Sanity.'] },
  },
  guardHouse: {
    2: { note: 'At the start of each Day in Town, each Hero must pass Agility 5+ or Cunning 5+, or leave Town immediately or pay D6 x $50.', stay: { madWithPower: true } },
    3: { rules: ['Strength 5+. If passed, gain 20 XP. If failed, lose D6 Dark Stone.'], closed: true }, 4: { hazardMod: -1 }, 5: { flags: { stoneEach: 10 } },
    6: { rules: ['Lose 1 Grit.'] }, 7: { sale: '2D6x100' }, 8: { rules: ['Recover 1 Grit.'], fullHeal: true }, 9: { flags: { stoneEach: 50 } }, 10: { skipTownEvent: true },
    11: { next: NOTE('War Stories', 'Once during this Adventure, you may Re-roll a Damage roll for one of your Hits.') }, 12: { recognition: true },
  },
  teaHouse: {
    2: { poison: true, leave: true },
    3: { pick: [{ label: 'Run', leave: true, closed: true }, { label: 'Help put it out (Strength 6+)', rules: ['Strength 6+. If passed, gain 25 XP. If failed, roll once on the Injury Chart.'], closed: 'fail' }] },
    4: { rules: ['Take D6 Horror Hits.'], flags: { noEmblem: true } }, 5: { track: 1 },
    9: { pick: [{ label: 'Fully Heal your Sanity', fullHeal: 'Sanity' }, { label: 'Recover 1 Grit', rules: ['Recover 1 Grit.'] }] }, 10: { freeGroup: 'ceremony' }, 11: { flags: { half: true } }, 12: { emblem: true },
  },
  samuraiLord: {
    2: { all: true, rules: ['Strength 5+. If passed, gain 25 XP. If failed, take D8 Wounds, ignoring Defense.'], leave: true, closed: 'D6' },
    3: { corrupted: true }, 4: { all: true, gritOr: ['Take D6 Corruption Hits.'] }, 5: { flags: { audienceDice: -1 } },
    9: { flags: { veteranSamurai: true } }, 10: { flags: { escalating: true } }, 11: { all: true, rules: ['Recover 1 Grit.'], flags: { warAidDice: 2 } }, 12: { yamabushi: true },
  },
  gamblingParlor: {
    2: { rules: ['Cunning 5+ or Lore 6+. If failed, roll once on the Injury Chart.', p('Roll that Injury with a single D6 instead of 2D6.', 'fail')] },
    3: { pick: [{ label: 'Escape (Luck 4+)', rules: ['Luck 4+. If passed, gain 1 Unwanted Attention marker. If failed, roll once on the Injury Chart.'], leave: 'pass' }, { label: 'Draw your weapon', initiative: { dice: 1, need: 'under', win: ['Gain D6 x $50.'], lose: ['Roll once on the Injury Chart.'] } }] },
    4: { flags: { noRerolls: true } }, 9: { flags: { onARoll: true } }, 11: { all: true, freeToken: true }, 12: { pachinkoPrize: true },
  },
  sacredGarden: {
    2: { rules: ['Lore 6+. If failed, roll once on the Madness Chart.', p('Roll that Madness twice and use the lower of the two results.', 'fail')], next: NOTE('Visions of a Fiery End', 'You may begin this Adventure with Max Grit.', { on: 'pass' }) },
    3: { flags: { voidCorruption: true } }, 4: { all: true, rules: ['Lore 5+. If failed, take 2D6 Wounds, ignoring Defense.'] }, 5: { track: 1 },
    9: { flags: { meditationDice: 2 } }, 10: { flags: { stoneLess: true } }, 11: { flags: { shadowsCall: true } }, 12: { once: NOTE('Wisdom of the Ages', 'Your Attacks are +1 Damage against Dragon Army Enemies.') },
  },
  brotherhoodTemple: {
    2: { rules: ['Agility 6+. If passed, gain 25 XP. If failed, gain D6 x 10 XP. If failed, roll once on the Madness Chart.'], flee: 'fail' },
    3: { tengu: true }, 4: { flags: { noTraining: true } }, 5: { rules: ['Lore 5+.'], flagsOn: 'fail', flags: { priceAdd: 100 } },
    9: { boost: 'fv_sharpen_blades' }, 10: { rules: ['Spirit 5+.'], next: NOTE('Battle Ceremony', "The first time you would be KO'd during this Adventure, you are reduced to 1 Health or Sanity instead (whichever would have KO'd you).", { on: 'pass' }) },
    11: { stay: { veteranMaster: true } }, 12: { kitsune: true },
  },
  westernTradingPost: {
    2: { all: true, rules: ['Cunning 5+. If passed, gain 20 XP.'], levelWounds: 'fail', leave: true, closed: true }, 3: { stallion: true },
    4: { all: true, rules: ['Spirit 5+. If passed, gain 10 XP. If passed, recover 1 Grit.', p('You must buy Conversion if you are able. If not, you leave and your Location Visit ends.', 'fail')] },
    5: { flags: { priceAdd: 100 } }, 9: { flags: { priceAdd: -50, priceMin: 25 } }, 10: { tokens: { Wine: 'D3' } }, 11: { rules: ['Recover 1 Grit.'], skipTownEvent: true }, 12: { sale: 'spoils' },
  },
};
