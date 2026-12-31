// The Trederran Strike Team expansion, read off Bryan's scans of 30 December 2026. Rules are condensed.
const slug = (s) => s.toLowerCase().replace(/’|'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const hero = (skills, [ranged, melee], [health, defense], [sanity, willpower], strike, startingItems) => {
  const [Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative] = skills;
  return { stats: { Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative }, combat: 2, maxGrit: 2, toHit: { ranged, melee }, health, defense, sanity, willpower, special: 0, printedSheet: true,
    keywords: ['OtherWorld', 'Trederra', 'Alien', 'Soldier'], startingItems, abilities: [
      `Max Strike ${strike}.`,
      'Team Hero (Trederran): Starts with a Trederran Faction card of your choice. Also, draw 1 Trederran Team Ability card to add to the pool at the start of each Adventure.',
      'Strike Team: Whenever the Hold Back the Darkness roll is successful (not Depth Events), gain 1 Strike. You may spend any number each turn. 1 Strike: prevent 1 Wound/Sanity Damage. 1 Strike: gain +2 Move this turn. 2 Strike: roll an extra die on a Skill test. 2 Strike: Re-roll one of your To Hit rolls (even if already Re-rolled).'] };
};
export const STRIKE_HEROES = {
  'Trederran - Sergeant': hero([3, 3, 2, 2, 4, 1, 4], ['4+', '3+'], [11, '4+'], [11, '4+'], 4, ["Commander's Gas Mask", "Sergeant's Sabre", 'Mk 3 Trench Pistol']),
  'Trederran - Engineer': hero([3, 4, 1, 2, 2, 3, 5], ['4+', '5+'], [9, '4+'], [13, '4+'], 6, ['Stealth Hood', 'Arc Light Pistol', 'V-Wave Scanner']),
  'Trederran - Legionnaire': hero([3, 1, 2, 4, 3, 2, 3], ['4+', '4+'], [13, '4+'], [9, '4+'], 5, ['Strike Team Helmet', 'Pathfinder Harness', 'T-80 DS Carbine', 'Trederran Long Coat']),
  'Trederran - Specialist': hero([2, 2, 3, 3, 1, 4, 2], ['4+', '4+'], [9, '3+'], [11, '4+'], 4, ['Strike Team Helmet', 'T-16 Field Pistol']),
};

const up = (name, description, effects = {}) => ({ id: slug(name), name, description, effects });
const WAR = 'At the start of each Adventure, choose 1 Strike Team Weapon of War to bring along. ';
/** Same names as the Trederran Veteran's Factions, but these cards have their own rules (STRIKE_FACTIONS in factions.js). */
const faction = (name, description) => ({ id: 'strike_' + slug(name), name, description, effects: {} });
const factions = [
  faction('The Union', 'Supply Lines: Once per turn, spend 4 Strike to gain 1 Starting Side Bag Token of your choice. Higher Ideals: Whenever you would take a Corruption Point, prevent it on the D6 roll of 5+.'),
  faction('Shintaro Core', 'Ceremonial Strike Team Armor: Armor 5+. Overzealous: It costs you 2 Strike to prevent a Wound/Sanity Damage, instead of only 1. Brutal Weapons: All of your Shatter Grenades are Rad Grenades.'),
  faction('Kharkarus Konfederacy', 'Revolutionary: Whenever a Depth Event is rolled, gain Strike equal to the number of that Depth Event. Untested: You are -1 Max Strike. Fighting Resolve: The Hero Party gets 1 extra Revive Token that only Kharkarus Konfederacy Heroes can use (limit 1).'),
  faction('Royal Foundry', 'Radiation Contamination: -2 Corruption Resistance, but +1 Max Strike for each Mutation you currently have. Refined Technology: Once per Fight, use 1 Dark Stone to add +2 Damage to one of your Hits, or to gain 2 Strike.'),
  faction('Republic of Tar-Kon', 'Shock Trooper: All of your Attacks are +1 Damage. Elitist: You count as 1 Hero Level higher for the Hero Party Level at the start of each Adventure (Elite Abilities, Brutal side and so on).'),
  faction('Liberation Army', 'You gain Keyword Fanatic. Fanatical Strike: Once per Fight, add up to 2 Strike to one of your Gun Hits (or up to 3 to a Combat Hit). For each, take 1 Wound that cannot be prevented and add +2 Damage. Will to Fight: At the end of every successful Adventure, gain 1 Sanity. After a failed one, lose 2 Sanity permanently. Toxic Bombs: All of your Shatter Grenades are Toxic Charges.'),
];
export const STRIKE_CLASS_CARDS = {
  'Trederran - Sergeant': { factions, classCards: [
    up('Tactical Leadership', 'Tagging an Enemy: At the start of each turn during a Fight, you may use 1 Strike to mark an Enemy model. Until the end of the turn, Heroes are +1 Damage on all Attacks against it, and each Hero may Re-roll a single Defense or Willpower roll against a Hit or Horror Hit from it.'),
    up('Hack and Slash', '+1 Max Strike. Once per Fight, use 4 Strike to make a Melee Attack in addition to a Ranged Attack.', { 'Max Strike': 1 })] },
  'Trederran - Engineer': { factions, classCards: [
    up('Excavator', 'You may roll 1 extra die when Scavenging. Once per turn, when you successfully Scavenge, gain 1 Strike.'),
    up('Genius', 'When rolling any Skill test, you may Re-roll one of the dice (even if it has already been Re-rolled). Whenever a Clue is found, gain D3 Strike.')] },
  'Trederran - Legionnaire': { factions, classCards: [
    up('Demolitions', 'Free Attack (once per Fight): Throw an Explosive Side Bag Token (such as a Shatter Grenade). Once per turn, you may Re-roll a single Damage roll for an Explosive you have thrown.'),
    up('Black Ops', 'Once per turn, you may Re-roll one of your To Hit rolls. Whenever the Hero Party marker crosses into a new Stage of the Depth Track, draw a Trederran Team Ability card to add to the pool.')] },
  'Trederran - Specialist': { factions, classCards: [
    up('Heavy Hitter', WAR + '+1 Max Strike. Start every Adventure with Strike equal to your Max Strike.', { 'Max Strike': 1 }),
    up('Master at Arms', WAR + 'Use 1 Grit at the start of your Activation to swap to a different Strike Team Weapon of War.')] },
};

const gear = (name, slot, tags, value, upgradeSlots, effects, extra = {}) => ({ id: 'strike_' + slug(name), name, slot, tags: ['Gear', 'Trederra', ...tags], value, upgradeSlots, effects, starting: true, twoHanded: false, weight: 1, ...extra });
const war = (name, slot, tags, techSlots, effects, extra = {}) => ({ id: 'war_' + slug(name), name, slot, tags: ['Weapons of War', 'Trederra', ...tags], value: 0, techSlots, upgradeSlots: 0, effects: [...effects, 'Cannot be sold, traded or given away. Only 1 Weapon of War at a time.'], starting: true, twoHanded: false, weight: 1, ...extra });
export const WEAPONS_OF_WAR = [
  war('Piranha Chain Blade', 'Hand Weapon', ['Hand Weapon', 'Blade'], 2, ['+1 Combat', 'Your Combat Hits use the D8 for Damage and ignore Armor. Your Combat Critical Hits are also +1 Damage.', 'Kickback: Your missed Combat Hits Bounce once from your space, automatically Hitting any model in the new space instead.'], { twoHanded: true }),
  war('Mk 3 Grenade Launcher', 'Gun', ['Gun', 'Explosive'], 2, ['Range 15 (minimum 3). Choose a target space and a Shell, then roll once To Hit (no Critical Hits). A miss Bounces D3 spaces in a single Random direction.', 'Blast: All models in the same and adjacent spaces each take 1 Hit that does D8 Damage.', 'Piercing: Any model in the target space takes Peril Die Wounds, ignoring Defense and Armor.', 'Smoke: Place Smoke markers in the same and adjacent spaces. Moving in or out costs +1 Move, and they block Line of Sight. Models there may Attack and be Attacked, needing 1 higher To Hit (and to be Hit). At the start of each turn, discard each on the D6 roll of 1.'], { twoHanded: true, weight: 2 }),
  war('DSC-4 Light Machine Gun', 'Gun', ['Gun', 'Rifle'], 3, ['Range 12', 'Shots 3', 'Once per turn, use 2 Strike before rolling To Hit to fire a Burst: until the end of the turn, each Hit with this Gun counts as 2 Hits.'], { twoHanded: true, weight: 2 }),
  war('XR5 Comm Unit', 'Misc', ['Tech', 'Radio'], 4, ['Once per turn, use 2 Strike to cancel a Darkness or Growing Dread card on the D6 roll of 4+.'], { locked: true }),
  war('X-92 Shield Generator', 'Misc', ['Tech', 'Forcefield'], 4, ['Once per Fight, give all Heroes a Cover 4+ save until the end of the turn.', 'Use 2 Dark Stone to Ready this Item during a Fight, then roll a D6 (no Grit). On 1 or 2, it overloads and may not be used for the rest of this Adventure.'], { locked: true }),
  war('K-2 Dragon Firethrower', 'Gun', ['Tech', 'Fire'], 3, ['Starts with 4 Fuel Tokens. Discard a Fuel Token to fire.', 'Range 3 (Template): every model touched takes 1 automatic Hit. Rolls 2D6 for Damage and ignores Cover.'], { twoHanded: true, locked: true }),
];
export const STRIKE_GEAR = [
  gear("Commander's Gas Mask", 'Face', ['Clothing', 'Face'], 250, 0, ['+1 Corruption Resistance', 'At the start of each turn, choose a Trederran Hero to gain a Strike marker.'], { weight: 0 }),
  gear('Strike Team Helmet', 'Hat', ['Clothing', 'Face', 'Hat'], 350, 0, ['+2 Corruption Resistance', 'Whenever you kill an Enemy, gain 1 Strike.'], { weight: 0 }),
  gear('Stealth Hood', 'Hat', ['Clothing', 'Face', 'Hat'], 450, 0, ['+1 Corruption Resistance', 'You automatically pass Escape tests and may move through other models.', 'Enemies prioritize you last when selecting a target.'], { weight: 0 }),
  gear('Field Lamp', 'Light Source', ['Light Source', 'Tech'], 0, 0, ['Light Source.'], { weight: 0 }),
  gear('Pathfinder Harness', 'Torso', ['Clothing', 'Torso'], 500, 0, ['Start each Adventure with any 2 free Side Bag Tokens from: Whiskey, Bandages, Shatter.']),
  gear('T-80 DS Carbine', 'Gun', ['Gun', 'Shotgun'], 400, 2, ['Range 9', 'Shots 1', 'Uses the D8 for Damage.', 'Use 1 Strike to gain +1 Shot until the end of the turn (Limit +3).'], { twoHanded: true, darkStone: 1 }),
  gear('Trederran Long Coat', 'Coat', ['Clothing', 'Coat'], 350, 3, ['+3 Health']),
  gear("Sergeant's Sabre", 'Hand Weapon', ['Blade', 'Hand Weapon'], 250, 2, ['You may add +1 Damage to any of your Hits on adjacent Enemies (this includes your Hits from Ranged Attacks).']),
  gear('T-16 Field Pistol', 'Gun', ['Gun', 'Pistol', 'Light'], 125, 2, ['Range 4', 'Shots 2'], { weight: 0 }),
  gear('Arc Light Pistol', 'Gun', ['Gun', 'Pistol'], 300, 2, ['Range 8', 'Shots 1', 'Uses the Peril Die +1 for Damage.', 'Any Enemy wounded by this Gun gains a Stunned marker.']),
  gear('V-Wave Scanner', 'Misc', ['Tech', 'Void'], 300, 2, ['Once per turn, use 2 Strike to draw an Exploration Token and place it face up next to an unexplored Door/Gate on your Map Tile (limit 1 for each), and gain 10 XP. Use it for the next Room through there. If a Passage is drawn there first, put the Token on the bottom of the stack as a false reading.']),
  gear('Mk 3 Trench Pistol', 'Gun', ['Gun', 'Pistol'], 350, 2, ['Range 5', 'Shots 2', 'This Gun may not get Critical Hits.', 'Every Hit assigned to a target counts as 2 Hits (or 3 Hits if a 6+ To Hit).'], { darkStone: 1 }),
  ...WEAPONS_OF_WAR,
];

const own = (id, name, tags, effects, extra = {}) => ({ id: 'personal_' + id, name, slot: 'Misc', tags: ['Personal', 'Trederra', ...tags], personal: true, effects, value: 0, weight: 0, ...extra });
export const STRIKE_PERSONAL = [
  own('tarnished_key', 'Tarnished Key', ['Key'], ['+1 Lore', 'Once per turn, when a Growing Dread card is drawn, you may Recover a Grit and 1 Ability Token.']),
  own('tag_chain', 'Tag Chain', [], ['+3 Health', 'You may prevent any Status Effect marker you would gain on the D6 roll of 4+.'], { slot: 'Necklace' }),
  own('worn_ammo_bag', 'Worn Ammo Bag', [], ['Once per turn, you may Re-roll a single To Hit roll for a Ranged Attack.']),
  own('the_declaration_of_nations', 'The Declaration of Nations', ['Book'], ['+2 Corruption Resistance', '+1 Max Grit']),
  own('varn_critter', 'Varn Critter', ['Animal'], ['+1 Luck', 'Once per turn, you may Re-roll a single Defense roll. (You must name your pet.)']),
  own('fathers_combat_knife', "Father's Combat Knife", ['Blade'], ['+2 Sanity', 'Free Attack (once per Adventure): do D6 Wounds to an adjacent model, ignoring Defense and Armor.']),
];

const team = (id, name, text) => ({ id, name, text, discard: true, image: `/assets/images/heroCards/${id}.webp` });
const twice = (c) => [c, { ...c, id: c.id + '-2' }];
const ANY = 'Play at any time. ', TURN = 'Play at the start of a turn. ', HOLD = 'While you have this Team Ability: ';
const deck = (name, cards) => ({ name: 'Team Abilities: ' + name, one: `${name} Team Ability`, cards });
export const STRIKE_DECKS = {
  team: deck('Standard', [
    team('regroup', 'Regroup', 'Play at the end of any turn to choose one Trederran Hero to rally around. Immediately place all other Heroes in empty spaces adjacent to them (if possible). Each Hero may Heal Wounds/Sanity (any mix) equal to the chosen Trederran’s Lore.'),
    team('at-any-cost', 'At Any Cost', HOLD + 'whenever the Hero Party marker moves onto a Growing Dread space of the Depth Track, place D3 Grit here. Whenever it moves onto a Blood Spatter space, place D6 Strike here. Discard this card at any time to divide the Grit and Strike here between the Heroes. Once discarded, all Failure results for this Mission are doubled if it is failed.'),
    team('recon', 'Recon', TURN + 'Until the next time the Darkness marker moves onto a Blood Spatter or Growing Dread space, Trederran Heroes Recover Grit on Move rolls of 1 or 2, and whenever they Look Through a Door.'),
    team('take-cover', 'Take Cover', ANY + 'Prevent D6 Wounds that a single Hero is about to take, or allow all Heroes to Re-roll any Cover saves they have until the end of the turn.'),
    ...twice(team('trederran-special-forces', 'Trederran Special Forces', ANY + 'Every Trederran Hero gains D3 Strike.'))]),
  teamunion: deck('The Union', [
    team('war-effort', 'War Effort', TURN + 'Every Hero immediately gains 1 Starting Side Bag Token of their choice (or 2 if the Hero Party marker is in the center Stage or lower on the Depth Track).'),
    ...twice(team('the-stripes-and-strike', 'The Stripes and Strike', 'Play when an Enemy model is killed. All Heroes Recover 1 Strike and 1 Grit (or 2 Strike and 1 Grit for Union Heroes). Limit 1 The Stripes and Strike per turn.')),
    team('taking-the-initiative', 'Taking the Initiative', HOLD + 'all Union Heroes are +1 Initiative. Discard at the start of any turn to give all Heroes +2 Initiative and let them Activate before Enemies at their Initiative level, until the end of the turn.'),
    team('battle-lines', 'Battle Lines', ANY + 'Immediately make 3 Hold Back the Darkness rolls. If failed or a Depth Event, no effect. For each passed, move the Darkness marker back 1 space, ignoring any Blood Spatter or Growing Dread spaces moved over, and each Hero gains 1 Strike (as normal).')]),
  teamcore: deck('Shintaro Core', [
    team('birthright', 'Birthright', HOLD + 'all Shintaro Core Heroes gain +5 XP from Loot/Scavenge cards, while all other Heroes get -5 XP from them. Once per turn, when a Darkness or Growing Dread card is drawn, a Shintaro Core Hero may spend 2 Strike to cancel it on the D6 roll of 4+.'),
    ...twice(team('no-mercy', 'No Mercy', 'Play when an Enemy model is killed. All other Enemies within 2 spaces of it take D3 Wounds, ignoring Defense (no XP is gained for these).')),
    team('honor-in-victory', 'Honor in Victory', 'Play when the Mission is successfully completed. Every Hero gains +50 XP and may remove D3 Corruption.'),
    team('dragon-charge', 'Dragon Charge', ANY + 'Until the end of the turn, all Shintaro Core Heroes gain +1 Combat, +3 Move, and may move through other models, ignoring Escape tests.')]),
  teamfoundry: deck('Royal Foundry', [
    ...twice(team('dark-stone-wars', 'Dark Stone Wars', TURN + 'Until the end of the turn, every Hero may collect 1 Dark Stone whenever any Enemy is killed on their Map Tile (or D3 if the Enemy was Large or bigger).')),
    team('basilisk-launchers', 'Basilisk Launchers', ANY + 'During their next Activation, every Royal Foundry Hero gains a Free Attack (Explosive): place up to 3 of your Dark Stone in one space within Range 3 and Line of Sight. Each Bounces D3-1 times and explodes, doing 3 Wounds, ignoring Defense, to any models in the same and adjacent spaces.'),
    team('tainted-flesh', 'Tainted Flesh', ANY + 'Every Hero immediately gains Strike equal to the number of Mutations they have. A Hero with no Mutations (or that does not use Strike) may Recover a Grit instead.'),
    team('covering-fire', 'Covering Fire', ANY + 'All Heroes within Line of Sight to at least one other Royal Foundry Hero gain Cover 4+ until the end of the turn.')]),
  teamkonfederacy: deck('Kharkarus Konfederacy', [
    team('rise-up', 'Rise Up', TURN + 'Choose a Kharkarus Konfederacy Hero that is KO’d to immediately Recover, without rolling for Injury/Madness. That Hero also gains D3 Strike.'),
    ...twice(team('strength-in-numbers', 'Strength in Numbers', 'Play when a Hold Back the Darkness roll would be failed (not a Depth Event). Add the number of Heroes in the Hero Party to the result.')),
    team('revolution', 'Revolution', ANY + 'Until the end of the turn, all Trederran Allies are +2 Shots and +2 Combat. Or roll a D6 for each Darkness card that Remains in Play and each Growing Dread card in the stack: on 5+, discard it.'),
    team('the-elevated-man', 'The Elevated Man', ANY + 'Choose a Kharkarus Konfederacy Hero to add any one of their Skills to another Skill for one Skill test (they must describe how the extra Skill helps). Or, until the end of the turn, all Heroes may roll 1 extra die on Skill tests.')]),
  teamrepublic: deck('Republic of Tar-Kon', [
    team('team-ruthless', 'Ruthless', 'Play at any time on a Republic Hero. Until the end of the turn, that Hero may use 2 Strike to ignore a target’s Defense for one of their Hits. This may be done multiple times.'),
    ...twice(team('terror-troops', 'Terror Troops', ANY + 'All Republic Heroes may Re-roll their Damage rolls during their next Activation.')),
    team('sinister-discipline', 'Sinister Discipline', HOLD + 'once per turn, during their Activation, each Trederran Hero may move up to 2 Sanity Damage from themselves to this card. At the end of any turn, if there is 10 or more Sanity Damage here, discard this card.'),
    team('firing-squad', 'Firing Squad', ANY + 'Until the end of the turn, every Trederran Hero gains +1 Shot with a Gun for each other Trederran Hero within 2 spaces of them.')]),
  teamliberation: deck('Liberation Army', [
    team('for-shalzarri', 'For Shal’zarri!', TURN + 'Until the next time the Darkness marker moves into a new Stage of the Depth Track, whenever a Depth Event is rolled, every Trederran Hero gains 2 Strike.'),
    ...twice(team('cunning-ambush', 'Cunning Ambush', 'Play at the start of a Fight. Every Hero may immediately move D6 spaces, moving through other models and ignoring Escape tests. Until the end of the turn, all Heroes are +2 Initiative (or +3 if a Liberation Army Hero).')),
    team('warrior-of-the-swords', 'Warrior of the Swords', ANY + 'During their next Activation, whenever a Liberation Army Hero assigns 1 or more Hits to a target, that target takes 1 additional Hit of the same type (Limit 1 extra Hit per target, per Attack). If a Critical Hit was assigned, the additional Hit is also a Critical Hit.'),
    team('hit-and-run', 'Hit and Run', TURN + 'Until the next time the Darkness marker moves into a new Stage of the Depth Track (or onto the Darkness Start space), whenever a Hold Back the Darkness roll is passed, move the Darkness marker back 1 space, ignoring any Blood Spatter or Growing Dread space moved over.')]),
};
export const TEAM_DECK = { 'The Union': 'teamunion', 'Shintaro Core': 'teamcore', 'Royal Foundry': 'teamfoundry', 'Kharkarus Konfederacy': 'teamkonfederacy', 'Republic of Tar-Kon': 'teamrepublic', 'Liberation Army': 'teamliberation' };
export const isStrikeHero = (hero) => /^trederran-(sergeant|engineer|legionnaire|specialist)$/i.test(String(hero?.heroClass || '').replace(/\s+/g, ''));
