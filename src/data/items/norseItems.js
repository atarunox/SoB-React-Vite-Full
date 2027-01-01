// The Norse Gear deck, and the Artifacts of the Norse Lands and The Library (the Norse Targa Plateau),
// read off Bryan's scans of 30 December 2026 (Gates of Valhalla). `copies` is how many were on the pages.
import { LIBRARY, NORSE } from '../../utils/settingNames.js';

const world = (name, prefix, label) => (id, title, slot, tags, value, effects, rest = {}) => ({
  id: prefix + id, name: title, world: name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects,
  tags: [...new Set([name, label, 'Artifact', ...tags])], ...rest,
});
const n = world(NORSE, 'nor_', 'Norse'), t = world(LIBRARY, 'lib_', 'Targa');
const gear = (id, name, slot, tags, value, effects, rest = {}) => ({
  id: 'ng_' + id, name, slot, tags: ['Gear', 'Norse', ...tags], effects, value, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], gearHome: NORSE, noDraw: true, ...rest,
});
const free = { weight: 0 }, two = { twoHanded: true }, ds = { darkStone: true }, blade = ['Hand Weapon', 'Blade'], hand = ['Hand Weapon'], twice = { copies: 2 };
const slots = (k, rest) => ({ upgradeSlots: k, ...rest });
const needs = (what) => ({ restrictions: [`Requires ${what} or higher to use`] });
const SHIELD = { restrictions: ['Limit 1 Shield'] }, AMMO = { ...free, restrictions: ['Limit 1 Ammo at a time'] }, SONG = { ...free, restrictions: ['Limit of 1 Song may be used per Turn'] };
const LEGEND = { legendary: true }, DISCARD = { ...free, restrictions: ['Discard this Card'] };
/** An Upgrade: what it costs, where it goes, and how many Upgrade Slots it needs. */
const up = (cost, need, to = 'any Item', attachTo = 'Any', rest = {}) => ({ line: [cost ? `Use ${cost} to Attach to ${to}.` : `Attach to ${to}.`, `Requires ${need} Upgrade Slot${need > 1 ? 's' : ''}.`],
  rest: { ...free, attachTo, ...(/Dark Stone/.test(cost) ? { isAttachment: true, restrictions: [`Attach to Item — costs ${cost}`] } : {}), ...rest } });
const upgrade = (make) => (id, name, tags, value, u, effects) => make(id, name, 'Upgrade', ['Upgrade', ...tags], value, [...u.line, ...effects], u.rest);
const nUp = upgrade(n), tUp = upgrade(t), gUp = upgrade(gear);
const ONE_SONG = 'Limit of 1 Song may be used per Turn.';

export const NORSE_ARTIFACTS = [
  // Norse Lands Artifacts #2 card supplement (15 cards), scanned 31 December 2026.
  n('hellborn_axe', 'Hellborn Axe', 'Hand Weapon', hand, 250, ['Your Combat Hits are +1 Damage for every Enemy adjacent to you.'], slots(2, twice)),
  n('song_of_death', 'Song of Death', 'None', ['Song'], 500, ["Once per Adventure, choose a KO'd Hero to immediately Recover. Roll for Healing and Injury/Madness as normal.", ONE_SONG], { ...SONG, ...twice }),
  n('andvaris_ring', "Andvari's Ring", 'None', ['Ring', 'Curse'], 0, ['+1 Combat', 'Endurance (2) - You may not take more than 2 Wounds from any Hit.', 'You are -2 on Injury/Madness chart rolls.', 'May not be sold, traded, or discarded. May be removed as a Curse.'], free),
  n('fenris_furs', 'Fenris Furs', 'Shoulders', ['Clothing', 'Shoulders'], 525, ['+2 Health', '+2 Sanity', 'Adjacent Enemies may not Heal Wounds.'], slots(1)),
  n('demon_helm', 'Demon Helm', 'Hat', ['Clothing', 'Hat'], 825, ['+1 Lore', 'Free Attack (Once per Fight): Use 1 Grit to choose a space within Range 3 to shout at. All models in and adjacent to that space are pushed back 1 space directly away (if able) and take 1 Hit that does D6 + your Hero Level Damage.'], slots(2)),
  nUp('mark_of_the_hellborn', 'Mark of the Hellborn', ['Mark'], 350, up('5 Dark Stone', 2, undefined, undefined, { darkStone: 2 }), ['Whenever you take 1 or more Wounds from a Hit, you may do 1 Wound to an adjacent Enemy, ignoring Defense.']),
  n('thunderforged_hammer', 'Thunderforged Hammer', 'Hand Weapon', [...hand, 'Thunderforged'], 725, ['Your Melee Critical Hits ignore Armor.', 'Once per Turn, use 1 Grit to add +D6 Damage to one of your Combat Hits. This Hit also ignores Endurance.'], slots(3, ds)),
  n('thunderforged_helm', 'Thunderforged Helm', 'Hat', ['Clothing', 'Hat', 'Thunderforged'], 650, ['+1 Strength', 'Once per Turn, prevent up to 2 Wounds you are about to take.'], slots(2, { ...free, ...ds })),
  n('feljeagor_battle_axe', 'Feljeagor Battle Axe', 'Hand Weapon', [...hand, 'Thunderforged'], 800, ['Your Melee Attacks use the D8 To Hit.', 'Whenever you kill an Enemy with a Combat Hit, gain 2 more Combat for this Attack.'], slots(3, { ...two, ...ds })),
  n('thunderforged_plate', 'Thunderforged Plate', 'Torso', ['Clothing', 'Torso', 'Thunderforged'], 1100, ['+1 Strength', '+2 Health', 'Armor 5+'], slots(2, { ...free, darkStone: 3 })),
  n('underworld_shield', 'Underworld Shield', 'Main Hand', ['Shield', 'Thunderforged'], 650, ['+1 Strength', 'Any Armor you have is 1 better. If you have none, you gain Armor 6+.'], slots(1, { ...SHIELD, ...free, darkStone: 2 })),
  n('boots_of_battle', 'Boots of Battle', 'Feet', ['Clothing', 'Boots'], 475, ['Add 1 to all of your Escape tests.', 'At the start of each Turn of a Fight, gain D3 Rage.'], slots(1)),
  n('song_of_the_unknown', 'Song of the Unknown', 'None', ['Song'], 400, ['Once per Turn, when an Exploration Token is revealed on your Map Tile, Recover a Grit.', ONE_SONG], SONG),
  n('oath_shield', 'Oath Shield', 'Main Hand', ['Shield'], 500, ['Once per Turn, prevent up to 3 Wounds/Sanity (any mix) you are about to take.'], slots(2, SHIELD)),
  n('song_of_battle', 'Song of Battle', 'None', ['Song'], 600, ['Once per Fight, use 1 Grit to give all Heroes +1 Combat and +1 Shot on Ranged Attacks, until the end of the turn.', ONE_SONG], { ...SONG, ...twice }),
  n('fenris_axe', 'Fenris Axe', 'Hand Weapon', hand, 550, ['+1 Agility', 'Once per Fight, gain 2 more Combat until the end of the turn.'], slots(3, twice)),
  n('cape_of_exploration', 'Cape of Exploration', 'Shoulders', ['Clothing', 'Shoulders'], 250, ['When an Exploration Token is revealed, if you are on the same Map Tile, gain 15 XP and you may Recover a Grit on the D6 roll of 4+.'], slots(1)),
  n('amulet_of_mjolnir', 'Amulet of Mjolnir', 'None', ['Relic', 'Myth'], 800, ["Once per Adventure, use 1 Grit to choose an Enemy model to unleash Thor's wrath upon. That model immediately takes a number of basic Hits equal to the current position of the Darkness marker on the Depth Track. You may gain XP for these Hits."]),
  n('sword_of_asgard', 'Sword of Asgard', 'Hand Weapon', [...blade, 'Myth'], 750, ['+1 Max Grit', 'Your Combat Hits assigned to Myth and Thunderforged Enemies count as 2 Hits each (if a Critical Hit, counts as 2 Critical Hits).'], slots(2, ds)),
  n('beomars_ring', "Beomar's Ring", 'None', ['Ring'], 675, ['While the Hero Party marker is in the top Stage of the Depth Track, you have 2 more Move. While it is in the middle Stage, you may roll 1 extra die on all Skill tests. And while it is in the bottom Stage, you have 1 more Combat.']),
  nUp('rune_of_the_trickster', 'Rune of the Trickster', ['Rune'], 250, up('', 1), ['Once per Adventure, when a card is drawn from any deck, you may shuffle it back into the deck and force a new draw. If the same card is drawn again for this re-draw, this Upgrade and the Item it is attached to are destroyed (discard both).']),
  n('baldurs_ring', "Baldur's Ring", 'None', ['Ring', 'Myth'], 525, ['+1 Lore', '+1 Move']),
  n('dragon_helm', 'Dragon Helm', 'Hat', ['Clothing', 'Hat'], 725, ['+3 Health', '+2 Max Rage'], slots(2)),
  n('song_of_rage', 'Song of Rage', 'None', ['Song'], 350, ['Once per Fight, every Hero on your Map Tile gains 1 Rage for each Threat card in all discard piles.', ONE_SONG], SONG),
  nUp('hell_bear_claw', 'Hell Bear Claw', [], 450, up('1 Grit', 2), ['+2 Max Rage']),
  n('grendel_cloak', 'Grendel Cloak', 'Shoulders', ['Clothing', 'Shoulders', 'Magik'], 800, ['At the start of any turn, use 1 Grit and take D6 Corruption Hits to become invisible. Until the end of the turn: your Combat Hits do 1 more Damage and ignore Armor, Enemies will not target you unless they are Keyword Magik (if already targeting you, they will Re-target), you may move through other models, and you automatically pass all Escape tests.'], { ...ds, darkStoneIcons: 2 }),
  n('sigurds_armor', "Sigurd's Armor", 'Torso', ['Clothing', 'Torso'], 1100, ['+2 Health', 'Armor 4+', "If you are KO'd by Wounds, discard this Artifact on the D6 roll of 1, 2, or 3."], slots(2, { ...ds, weight: 2 })),
  n('song_of_valhalla', 'Song of Valhalla', 'None', ['Song'], 650, ['+1 Spirit', "Whenever a Hero on your Map Tile Recovers from being KO'd (including yourself), instead of rolling to Heal, automatically Heal the max amount possible by the roll.", 'This Song may be used in addition to another Song during a Turn.'], free),
  n('blade_of_beowulf', 'Blade of Beowulf', 'Hand Weapon', [...blade, 'Magik', 'Legendary'], 900, ['+1 Combat', 'You gain Keyword Magik.', 'Your Combat Hits are +1 Damage for each of the following Keywords the target has: Beast, Myth, Magik, and Demon.'], slots(1, { ...ds, darkStoneIcons: 2, ...LEGEND })),
  n('horn_of_heimdall', 'Horn of Heimdall', 'None', ['Horn'], 450, ['Free Attack (Once per Adventure): Blow the horn to immediately do 1 Wound, ignoring Defense and Armor, to every Enemy within 2 spaces of you.']),
  n('axe_of_beomar', 'Axe of Beomar', 'Hand Weapon', hand, 600, ['Your Melee Attacks use the D8 To Hit.', 'Once per Fight, use 3 Rage to gain 2 more Combat until the end of the turn.'], slots(2, two)),
  n('runic_blade', 'Runic Blade', 'Hand Weapon', ['Runic', ...blade], 425, ['+1 Combat', 'Once per Combat Hit, you may use 1 Dark Stone to add 2 Damage to that Hit.'], slots(1, { ...ds, ...twice })),
  n('odin_stone', 'Odin Stone', 'None', ['Runic', 'Charm'], 300, ['Once per Adventure, cancel and Re-roll a Hold Back the Darkness roll.']),
  n('cape_of_freya', 'Cape of Freya', 'Shoulders', ['Clothing', 'Shoulders'], 550, ['+1 Lore', 'Once per turn, you may spend 3 Movement to Heal 1 Wound, or 5 Movement to Heal 2 Wounds.']),
  n('rune_stones', 'Rune Stones', 'None', ['Runic'], 150, ['Discard to cancel a Darkness or Growing Dread card on the D6 roll of 3+.'], twice),
  n('bow_of_grimni', 'Bow of Grimni', 'Gun', ['Runic', 'Bow'], 650, ['Range 10, Shots 1.', 'Critical Hit on 5 or 6.', 'Whenever you assign a Critical Hit from this Bow to a target, every other Enemy adjacent to the target also takes a Critical Hit from the Bow.'], slots(2, { ...two, ...ds })),
  n('song_of_ragnarok', 'Song of Ragnarok', 'None', ['Song'], 850, ['Once per Adventure, each Hero may take any amount of Sanity Damage (ignoring Willpower). For every 3 Sanity Damage taken, they Recover 1 Grit.', ONE_SONG], { ...SONG, ...twice }),
  n('ice_arrows', 'Ice Arrows', 'Consumable', ['Ammo', 'Ice', 'Magik'], 250, ['Discard to use. Until the end of the Adventure, all of your Ranged Hits with a Bow ignore Armor and do 1 more Damage (or 3 more against a Cynder Enemy). Frozen Enemies are immune to this bonus.'], { ...AMMO, ...ds, ...twice }),
  n('nidhogg_ring', 'Nidhogg Ring', 'None', ['Ring'], 450, ['Once per Adventure and Once per Camp Stay, Recover a Grit.']),
  n('troll_blood', 'Troll Blood', 'Consumable', ['Blood', 'Tonic'], 250, ['Discard to Fully Heal and Recover a Grit.'], free),
  n('ancient_norse_sword', 'Ancient Norse Sword', 'Hand Weapon', [...blade, 'Ancient'], 525, ['+1 Combat', 'Once per turn, use 1 Dark Stone to add 1 to one of your Melee To Hit rolls.']),
  n('helm_of_muspelheim', 'Helm of Muspelheim', 'Hat', ['Clothing', 'Hat', 'Cynder'], 600, ['+2 Health', 'Once per Fight, when you kill an Enemy, remove a Corruption Point.'], ds),
  nUp('rune_of_thunder', 'Rune of Thunder', ['Rune'], 300, up('2 Dark Stone', 1, 'any Hand Weapon, Gun, or Bow', ['Hand Weapon', 'Gun', 'Bow']), ['Hits using this weapon are +1 Damage.']),
  n('surtrs_crown', "Surtr's Crown", 'Hat', ['Cynder', 'Clothing', 'Hat', 'Legendary'], 950, ['All of your Attacks are +1 Damage.', 'You are immune to Burning markers.', 'Whenever you kill an Enemy, take 1 Corruption Hit.'], LEGEND),
  n('odinsword', 'Odinsword', 'Hand Weapon', [...blade, 'Magik', 'Legendary'], 0, ['+2 Combat', 'Your Combat Hits are +2 Damage and ignore Armor and Endurance.', 'Once equipped, may not be unequipped unless discarded.',
    'While equipped, apply the Ragnarok Adventure card to every Mission you play. At the end of every Adventure, lose 2 Sanity permanently or discard this Item. You may only choose to discard this Item at the end of an Adventure.'], { ...two, ...LEGEND }),
  n('dragon_sword', 'Dragon Sword', 'Hand Weapon', blade, 825, ['+1 Combat', 'Your Combat Hits do double the Damage rolled against XL or larger Enemies.', 'Your Combat Hits treat Enemies with Endurance as if their Endurance value was 2 higher.'], slots(3, ds)),
  nUp('mark_of_the_worlds_end', "Mark of the World's End", [], 400, up('3 Dark Stone', 1), ['+1 Max Grit', '+2 Max Rage', 'You may now use Rage Tokens, even if you previously could not.', 'If the Darkness escapes, discard this Upgrade. If you Flee from a Mission, discard this Upgrade and the Item it is attached to.']),
];

export const LIBRARY_ARTIFACTS = [
  // Prometheon Defenders Mission Pack, scanned 31 December 2026.
  t('powered_gauntlet', 'Powered Gauntlet', 'Gloves', ['Clothing', 'Gloves'], 850, ['+1 Strength', 'Your Combat Hits are +1 Damage.', 'While equipped in a hand, you may spend 2 Dark Stone to turn a Combat Hit into a Critical Hit.'], { ...free, darkStone: 2, upgradeSlots: 2 }),
  t('arno_scanner', 'Arno Scanner', 'None', ['Tech'], 550, ['Once per Adventure, use 1 Dark Stone to discard and Re-draw a Darkness or Encounter card, or 2 Dark Stone to discard and Re-draw an Exploration Token just revealed.'], free),
  t('teko_phase_blade', "Te'ko Phase Blade", 'None', ['Blade'], 450, ['Free Attack (Once per Turn): Use 1 Dark Stone to choose an adjacent Enemy and roll one Melee To Hit roll. If Hit, does Damage to the target equal to your Agility, ignoring Defense and Armor.'], { ...free, ...ds }),
  t('staff_of_primus_kedoon', "Staff of Primus Ke'Doon", 'Gun', ['Gun', 'Staff', 'Ancient'], 1200, ['Requires Strength 3 or higher to use.', 'Range 12', 'Shots 2', 'Ranged Attack uses the D8 To Hit and for Damage. When you assign a Ranged Hit to a Target, all other Models adjacent to it also take 1 basic Hit.', 'While equipped, you may Re-roll 1 failed Defense roll per Turn (even if already Re-rolled).'], { ...two, ...ds, weight: 2, upgradeSlots: 2 }),
  t('prometheon_fire_crystal', 'Prometheon Fire Crystal', 'Consumable', ['Archive', 'Time'], 500, ["Discard to immediately stop the game, rewind time, and entirely restart the current Hero's or Enemy Group's Activation. Everything goes back to the way it was at the start of it, and all of its rolls, movement, targeting and Damage are undone."], { ...free, ...twice }),
  t('helios_orb', 'Helios Orb', 'Consumable', ['Tech', 'Light'], 300, ['Discard to cancel a Hold Back the Darkness roll just rolled. It now counts as automatically passing.'], { ...free, ...twice }),
  t('taze_malice', 'Taze Malice', 'None', ['Tech'], 600, ['Free Attack (Once per Turn): Use 1 Dark Stone when an Enemy ends its move adjacent to you to do D3 Wounds to it, ignoring Defense. A Medium Size or smaller Enemy wounded by this is also moved back 1 space directly away from you, if able, on the D6 roll of 3+.'], ds),
  t('archive_interface', 'Archive Interface', 'Consumable', ['Tech', 'Archive'], 200, ['Discard to remove D3 Archive markers from the Depth Track. For each marker removed in this way, gain 10 XP.'], { ...free, ...twice }),
  t('blast_shield', 'Blast Shield', 'Main Hand', ['Shield'], 650, ['Armor 5+', 'Once per turn, when you prevent 1 or more Wounds with this Armor, do an equal number of Wounds to an adjacent Enemy, ignoring Defense, and if that Enemy is Large Size or smaller, push it back D3 spaces directly away.'], { ...SHIELD, ...ds }),
  t('key_fragment', 'Key Fragment', 'Consumable', ['Key'], 225, ['Discard to Recover a Grit, and until the end of the Turn, all Heroes roll 2 extra dice on any Skill tests they take.'], free),
  t('prometheus_staff', 'Prometheus Staff', 'Gun', ['Gun', 'Staff', 'Ancient'], 850, ['Range 10, Shots 1.', 'Ranged Attack uses the D8 To Hit and for Damage. When you assign a Ranged Hit to a Target, all other Models adjacent to it also take 1 basic Hit.', 'While equipped, you have 1 more Combat and do 1 more Damage on your Combat Hits.'], slots(3, { ...two, weight: 2, ...needs('Lore 3') })),
  t('data_recovery_crystals', 'Data Recovery Crystals', 'Consumable', ['Archive'], 225, ['Discard while in the Targa Plateau to remove D3 Archive markers from the Depth Track, or to roll a D6 and remove 1 Library Knowledge from your Campaign Log on the D6 roll of 5+.'], free),
  t('centurion_power_sword', 'Centurion Power Sword', 'Hand Weapon', blade, 550, ['+1 Combat', 'Your Melee Critical Hits ignore Armor and do 1 more Damage.'], slots(1, ds)),
  t('micro_fusion_disruptor', 'Micro Fusion Disruptor', 'None', ['Gun', 'Pistol', 'Dark Stone'], 425, ['Free Attack (Once per Fight): Range 3. Roll once To Hit. If successful, the target takes D6 Wounds, ignoring Defense, Armor, and all abilities that would prevent or limit Damage.'], ds),
  t('archive_disc', 'Archive Disc', 'Consumable', ['Archive'], 200, ['Discard to cancel all the effects of a Keyword Archive Encounter, or to force a Targa Enemy to Re-roll all of its To Hit rolls just rolled.'], { ...free, ...twice }),
  t('time_crystal', 'Time Crystal', 'Consumable', ['Time'], 500, ['Discard to do one of the following.', 'Cancel ALL dice already rolled during an Attack made by a Hero or targeting a Hero. This includes To Hit rolls, Damage and Defense rolls, Armor rolls, etc, and includes all Enemies from a single group targeting that Hero. Restart the Attack from the beginning (you may choose to do this up until another model Activates).', 'Or Re-roll all dice just rolled on a Chart roll or Hold Back the Darkness roll.'], { ...free, ...twice }),
  tUp('charged_relay', 'Charged Relay', ['Archive'], 425, up('3 Dark Stone', 1, 'any Item', 'Any', ds), ['Once per Turn, when an Archive marker is added to the Depth Track, Recover a Grit.', 'While attached to a Hand Weapon, Gun, or Bow, that Item does 1 more Damage. While attached to any other Item, gain 2 Health.']),
  t('index_uplink', 'Index Uplink', 'None', ['Tech', 'Archive'], 550, ['Once per Turn, add D3 Archive markers to the Depth Track (even if not in Targa) to roll 2 extra dice on a Skill test.', 'Note, this may still add Library Knowledge to the Library for every 5 Archive markers on the Depth Track at the end of the Adventure.'], ds),
  t('shadow_globe', 'Shadow Globe', 'None', ['Void'], 450, ['Once per Adventure, use 1 Dark Stone to cancel a Depth Event just rolled (as well as any additional effects of rolling a Depth Event).', 'You may use 3 Dark Stone to Ready this Item.'], ds),
  t('archive_crystals', 'Archive Crystals', 'Consumable', ['Archive'], 100, ['Discard when an Encounter or Map card is drawn to immediately draw 2 additional cards. Choose 1 to use, then place 1 back on top of the Deck and 1 on the bottom of the Deck.'], free),
  t('dark_wave_gun', 'Dark Wave Gun', 'Gun', ['Gun', 'Pistol', 'Dark Stone'], 750, ['Range 8.', 'Use 2 Dark Stone to fire. Roll once To Hit, using the D8 (no Critical Hits). If Hit, the target and each adjacent model takes Peril Die Wounds, ignoring Defense and Armor.'], ds),
  t('time_core', 'Time Core', 'Consumable', ['Tech', 'Time'], 350, ['Discard to generate a burst of time. Roll a D3 and move both the Hero Party and Darkness markers on the Depth Track up to that many spaces to either the left or to the right (choose one direction for both markers to move). Ignore any special spaces the Darkness moves onto.'], free),
  t('plasma_lantern', 'Plasma Lantern', 'Light Source', ['Light Source', 'Tech'], 750, ['Whenever a Depth Event is rolled, every Hero may Recover a Grit on the D6 roll of 5+ each.'], { ...free, restrictions: ['Limit one Light Source in the Hero Party'] }),
  t('broken_drone', 'Broken Drone', 'None', ['Archive', 'Tech'], 450, ['You roll 1 extra die on all Skill tests while in an OtherWorld.']),
  t('star_beam_projector', 'Star Beam Projector', 'Gun', ['Gun', 'Rifle'], 450, ['Range 14, Shots 1.', 'Uses the D8 To Hit.', 'When a Hit is assigned, every model adjacent to the target also takes 1 basic Hit.'], slots(2, two)),
  t('cryo_injector', 'Cryo Injector', 'Consumable', ['Tech'], 275, ['Discard at any time to make a single adjacent Enemy that is XL Size or smaller lose its next Activation. May not be used on a Robot or Frozen Enemy.'], free),
  t('mind_link', 'Mind Link', 'None', ['Tech'], 300, ['Once per Turn, you may give or receive 1 Grit to/from another Hero on your Map Tile.'], free),
  t('rift_gun', 'Rift Gun', 'Gun', ['Gun', 'Shotgun'], 800, ['Range 6, Shots 1.', 'Uses the D8 To Hit.', 'Instead of rolling for Damage, draw a Random World card. That Hit does Damage equal to the number of words in the full name of the World printed on the card. This Damage ignores Defense, Armor, and Endurance.'], slots(2, { ...two, ...ds })),
  tUp('yeti_tooth', 'Yeti Tooth', [], 650, up('', 2), ['Once per Turn, you may cancel up to 2 Sanity Damage you are about to take.']),
  t('targa_finger_laser', 'Targa Finger Laser', 'None', ['Tech'], 875, ['Free Attack (Once per Turn): Range 3, Shots 1. Damage +1. Ignores Armor.'], { ...ds, ...needs('Cunning 4') }),
  t('centurion_head_helmet', 'Centurion Head Helmet', 'Hat', ['Clothing', 'Hat'], 650, ['+1 Lore', '+2 Health'], slots(3)),
  tUp('dark_stone_imprint', 'Dark Stone Imprint', [], 425, up('2 Dark Stone', 2, 'any Item', 'Any', { ...ds, darkStoneIcons: 2 }), ['You gain 1 Health for every Dark Stone Icon on Items you have equipped (including Upgrades).']),
];

export const NORSE_GEAR = [
  gear('golden_mead_bowl', 'Golden Mead Bowl', 'None', [], 350, ['Once per Adventure, either Heal 2D6 Wounds or gain D6 Ability Tokens.'], { restrictions: ['Norse Only'] }),
  gear('norse_travelers_pants', "Norse Traveler's Pants", 'Pants', ['Clothing', 'Pants'], 275, ['+1 Move', 'Once per Adventure, cancel a Depth Event or Darkness card as it is played, on the D6 roll of 3+.'], twice),
  gear('longboat_shield', 'Longboat Shield', 'Main Hand', ['Shield'], 450, ["Your Combat Hits do 1 more Damage.", "You take 1 less Damage from every Enemy Hit (to a minimum of 1). If this prevents 4 or more Damage during a single Enemy Group's Activation, discard this Item on the D6 roll of 1 or 2."], slots(2, { ...SHIELD, ...twice })),
  { ...gUp('dragon_rune', 'Dragon Rune', ['Rune'], 425, up('4 Dark Stone', 1), ['Your Attacks do 1 more Damage against all Myth and Beast Enemies.', 'You are also immune to the Fear and Terror abilities of all Myth and Beast Enemies.']), copies: 2 },
  gear('song_of_the_north', 'Song of the North', 'None', ['Song'], 400, ['Once per Adventure, every Norse Hero may Heal 2 Wounds and gain 2 Rage.', ONE_SONG], SONG),
  gear('saga_stone', 'Saga Stone', 'None', ['Charm'], 350, ["Discard this Item when a Hero is about to be KO'd to immediately give that Hero a Revive Token. If used on another Hero, you gain 50 XP."], ds),
  gear('hunting_axe', 'Hunting Axe', 'Hand Weapon', hand, 400, ['+1 Combat', 'Your Combat Hits do 1 more Damage against Beast Enemies.', 'Whenever you collect one or more Pelts, you may Heal 2 Sanity Damage.'], slots(2)),
  gUp('shield_straps', 'Shield Straps', [], 225, up('2 Dark Stone', 1, 'any Shield', ['Shield']), ['Once per Turn, prevent 1 Sanity Damage you are about to take.']),
  gear('viking_pants', 'Viking Pants', 'Pants', ['Clothing', 'Pants'], 250, ['+1 Move', '+1 Max Rage', 'You do not need to lose Rage at the end of a Fight.'], slots(1)),
  gear('iron_helm', 'Iron Helm', 'Hat', ['Clothing', 'Hat'], 350, ['+2 Sanity', '+1 Corruption Resistance'], slots(2)),
  gUp('iron_wood', 'Iron Wood', [], 225, up('3 Dark Stone', 1, 'any Shield', ['Shield']), ['+2 Health', '+1 Corruption Resistance']),
  gear('hunting_boots', 'Hunting Boots', 'Feet', ['Clothing', 'Boots'], 150, ['+1 Move', 'Whenever you collect 1 or more Pelts, gain 10 XP.'], slots(1)),
  gear('raiders_belt', "Raider's Belt", 'Belt', ['Clothing', 'Belt'], 100, ['Whenever you draw a Nothing Here Scavenge card, gain $20.'], slots(1, free)),
  gear('warriors_shield', "Warrior's Shield", 'Main Hand', ['Shield'], 750, ['Once per Turn, you may Re-roll any number of your failed Defense rolls just rolled.'], slots(3, SHIELD)),
  gear('warriors_blade', "Warrior's Blade", 'Hand Weapon', blade, 600, ['+1 Combat', 'While you have a Shield equipped, once per Turn, you may Re-roll any number of your Melee To Hit rolls just rolled.'], slots(3)),
  gUp('troll_tooth', 'Troll Tooth', [], 325, up('2 Grit', 1), ['Whenever doubles are rolled for Hold Back the Darkness, a Camp Daily Event, or when rolling for the Dark of Night in Camp, Recover a Grit.']),
  gear('oathbreakers_axe', "Oathbreaker's Axe", 'Hand Weapon', ['Hand Weapon', 'Cursed'], 500, ['+2 Combat', 'Once per Turn, take 1 Corruption Point, ignoring Willpower, to Re-roll any number of your To Hit rolls just rolled (even if already Re-rolled).'], { ...two, ...ds, darkStoneIcons: 2 }),
  gUp('runic_charm', 'Runic Charm', ['Runic', 'Charm'], 200, up('2 Dark Stone', 1), ['Once per Adventure, use 3 Rage to cancel a Darkness or Growing Dread card.']),
  gear('animal_hides', 'Animal Hides', 'None', ['Supplies', 'Camp'], 100, ['Discard to add D6 x $100 toward a Camp Upgrade at the Viking Camp.']),
  gear('wrapped_leggings', 'Wrapped Leggings', 'Pants', ['Clothing', 'Pants'], 300, ['+1 Move', '+1 Initiative']),
  gear('seafaring_talisman', 'Seafaring Talisman', 'None', ['Charm'], 300, ['Whenever you roll a natural 6+ for move, gain 1 Rage.', 'Discard at any time to gain Rage up to your Max Rage.']),
  gear('leather_bracers', 'Leather Bracers', 'Misc', ['Clothing', 'Arms'], 125, ['Once per Turn, prevent a Wound you are about to take on the D6 roll of 3+.'], free),
  gUp('raven_feather', 'Raven Feather', [], 150, up('2 Dark Stone', 1), ['Enemy To Hit rolls of 6+ do 1 less Damage than normal to you.']),
  gear('fire_arrows', 'Fire Arrows', 'Consumable', ['Ammo', 'Fire'], 200, ['Discard to use. Until the end of the Adventure, any Enemy that you assign one or more Bow Hits to during your Attack takes an extra D3 Wounds, ignoring Defense.'], AMMO),
  gear('throwing_axes', 'Throwing Axes', 'Consumable', ['Throwing Axe', 'Tokens'], 0, ['Gain 2 Throwing Axe Side Bag Tokens'], { ...DISCARD, ...twice }),
  gear('warriors_spear', "Warrior's Spear", 'Hand Weapon', ['Hand Weapon', 'Spear'], 300, ['+1 Damage', 'You may assign your Combat Hits to models up to 2 spaces away (even if there are Enemies adjacent to you).'], slots(1)),
  gear('fur_cloak', 'Fur Cloak', 'Shoulders', ['Clothing', 'Shoulders'], 250, ['+2 Health'], slots(2)),
  gear('chain_helm', 'Chain Helm', 'Hat', ['Clothing', 'Hat'], 325, ['Armor 6+', '+1 Health', '+1 Sanity'], slots(2)),
  gear('mead_jug', 'Mead Jug', 'Consumable', [], 50, ['Discard to Heal D6 Wounds/Sanity (any mix). If a 1, 2, or 3 is rolled for the amount Healed, also gain that many Rage Tokens.'], { ...free, ...twice }),
  gear('supply_cart', 'Supply Cart', 'Consumable', ['Cart', 'Tokens'], 0, ['Choose one to gain: 2 Ale Tokens, 2 Bandages Tokens, or 1 Tonic Token.'], { ...DISCARD, ...twice }),
  gear('throwing_spear', 'Throwing Spear', 'None', ['Spear'], 100, ['Discard to use as a Ranged Free Attack: Range 8, Shots 1. Uses the D8 To Hit. On a Critical Hit, does double the Damage rolled.'], twice),
  gear('forge_hammer', 'Forge Hammer', 'None', ['Hand Weapon', 'Forge'], 500, ['Free Attack (Once per Adventure): Do D3 Wounds, ignoring Defense, to an adjacent model.', 'It costs you 1 fewer Dark Stone to Attach any Upgrade to an Item.', 'All Upgrades in Camp/Town cost you 2 fewer Dark Stone to purchase.']),
];
