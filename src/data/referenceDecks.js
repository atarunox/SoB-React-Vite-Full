import { ENEMY_TRAITS, PACK_TRAITS, OTHER_TRAITS } from './enemies/enemyTraits.js';
import { DEADMANS_SHOTS, SERPENT_MAGIK, SHADOW_MAGIK } from './enemies/spellDecks.js';
import { PACK_DECKS } from './enemies/packDecks.js';
import { RULES_CARDS } from './rulesCards.js';
import { traitReward } from './enemies/traitStats.js';
import { HEROIC_EFFORTS } from './heroicEfforts.js';
import { ALLY_CARDS, ALLY_SPECIALTIES } from './allies.js';
import { ONE_SHOT_CARDS, ONE_SHOT_LOOT, ONE_SHOT_SCAVENGE, priceText } from './oneShot.js';
import { BIG_SCORE_ENCOUNTERS, JUSTICE_ENCOUNTERS } from './adventureModes.js';
// Extra decks for the Reference Library, read off the physical cards in May 2026.
// Loaded only when the Reference Library is opened.
export const REFERENCE_DECKS = [
 // Promo cards that came with the Greek Champion. They are not shuffled into any Darkness deck.
 { category: 'Greek Champion: Darkness cards', entries: [
  { item: 'Shadow and Myth (x2)', description: 'Remains in Play. All Myth and Demon Enemies are +2 Health and +1 Damage on Attacks. All Enemies on the next Threat card drawn gain the Keyword Myth.', source: 'Darkness · Boost · Myth' },
  { item: 'Battles of Legend', description: 'The next Threat card drawn is one Threat Level higher than normal. If currently in a Fight, instead draw a Threat and add it to this Fight as an Ambush.', source: 'Darkness' },
  { item: "Hero's Hubris", description: 'Remains in Play. Whenever a Hero makes a To Hit, Defense or Willpower roll and does not roll any 6+, that Hero must use a Grit (if able) to Re-roll ALL of the dice.', source: 'Darkness · Insanity' },
 ] },
 {
  "category": "Enemy Traits: Harbinger",
  "entries": [
   {
    "item": "Lashing Tail",
    "description": "The Harbinger has double its base Health.\n\nAt the start of its Activation each turn, the Harbinger does 1 Hit to a Random Hero within 3 spaces, lashing out with its tail! This Hit does 2D6 Damage.",
    "source": "Trait card"
   },
   {
    "item": "Screeching Roar",
    "description": "The Harbinger has double its base Health.\n\nEach time the Hold Back the Darkness roll is failed, the Harbinger roars, giving all Enemies +2 Damage on their Attacks and all Heroes -2 Damage on their Attacks, until the end of the turn.",
    "source": "Trait card"
   },
   {
    "item": "Blistering Touch",
    "description": "The Harbinger has double its base Health.\n\nHarbinger To Hit rolls of 6+ also add D3 Burning markers to the target.\n\nAny Hero that starts their Activation adjacent to the Harbinger must pass an Agility 5+ test or take 3 Hits that do 2 Damage each.",
    "source": "Trait card"
   },
   {
    "item": "Blasphemous Name",
    "description": "The Harbinger has triple its base Health.\n\nThe Harbinger gains Combat equal to its Target's current Spirit Skill, and prioritizes Targets that are Keyword Holy.",
    "source": "Trait card"
   },
   {
    "item": "Bringer of Armageddon",
    "description": "The Harbinger has double its base Health, and gains Keywords Cynder and Ancient.\n\nSpellcaster - At the start of its Activation each turn, casts a Spell from the Shadow Magik deck (or the Default Spell on the back of the Shadow Magik Reference card).",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: HellBats",
  "entries": [
   {
    "item": "Human Faces",
    "description": "Any Hero starting their Activation adjacent to one or more HellBats takes 1 Corruption Hit as the Human Faces speak to you in dark whispers.",
    "source": "Trait card"
   },
   {
    "item": "Spits Burning Bile",
    "description": "HellBats gain the Assault Special Rule as well as the following Ranged Attack using Ranged To Hit 5+.\n\nBurning Bile - Ranged Attack: Range 3, Shots 1, Damage *\n*A Hero that fails their Defense roll against this Hit gains a Bleeding marker.",
    "source": "Trait card"
   },
   {
    "item": "Flooding Swarm",
    "description": "At the end of each Fight round, if there are any Enemies still on the board, add D3+1 Ambushing HellBats to the Fight.\n\nAny HellBat models that cannot be placed each do 2 Horror Hits to every Hero (instead of gaining Elite abilities).",
    "source": "Trait card"
   },
   {
    "item": "Corpse Nesting",
    "description": "These HellBats come into play with D3 Corpse Pile Enemies.\n\nWhenever these Corpse Piles successfully roll to Spawn a Hungry Dead, instead it Spawns D3 HellBats.\n\nIf one or more HellBats cannot be placed for this, move the Darkness forward 1 space on the Depth Track instead.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Hungry Dead",
  "entries": [
   {
    "item": "Grave Weapons",
    "description": "Hungry Dead are +1 Combat and their Melee To Hit rolls of 6+ now do double the normal Damage.",
    "source": "Trait card"
   },
   {
    "item": "Zombie Plague",
    "description": "Hungry Dead Melee To Hit rolls of 6+ now add a Bleeding marker to the Hero, in addition to the normal Damage, if not defended.\n\nAny Hero that has 1 or more Bleeding markers at the end of the Fight must roll a D6 for each. On the roll of 1 or 2, that Hero gains a Zombie Bite card.",
    "source": "Trait card"
   },
   {
    "item": "Corrupting Gore",
    "description": "Any time a Hero kills an adjacent Hungry Dead model, that Hero is splattered with disease-ridden gore, taking 1 Corruption Hit.",
    "source": "Trait card"
   },
   {
    "item": "Unstoppable",
    "description": "Hungry Dead are +1 Health and Tough (Immune to Critical Hits).\n\nIn addition, Corpse Piles have double their normal Health.\n\nXP bonus applies to both Corpse Piles and Hungry Dead.",
    "source": "Trait card"
   },
   {
    "item": "Clawing Horde",
    "description": "Hungry Dead are +1 Health.\n\nHungry Dead are +1 Combat for every other Undead model adjacent to the target.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Goliath",
  "entries": [
   {
    "item": "From Beyond the Stars",
    "description": "The Goliath has double its base Health, and gains Keywords Ancient and Alien.\n\nAny time the Goliath does 6 or more Wounds to a Hero during its Activation, that Hero must discard an Item, Side Bag Token, or Dark Stone, consumed by the rampaging creature! It then Heals D6 Wounds (or Promo Wounds if it was a Dark Stone or had a Dark Stone Icon).\nXP: +5",
    "source": "Trait card"
   },
   {
    "item": "Feeds on Memories",
    "description": "The Goliath has double its base Health.\n\nGains extra Combat with its Flailing Tentacles, against each Hero within range, equal to that Hero's current Lore Skill.",
    "source": "Trait card"
   },
   {
    "item": "Unstoppable Mass",
    "description": "The Goliath has double its base Health.\n\nChanges Targets each turn and prioritizes Targets by who has the highest current Health.\n\nEndurance (3) - This Enemy cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).",
    "source": "Trait card"
   },
   {
    "item": "Hulking Alien Form",
    "description": "The Goliath has triple its base Health, and is Keyword Alien.\n\nGains extra Combat with its Flailing Tentacles, against each Hero within range, equal to the total number of Heroes in the Hero Posse.",
    "source": "Trait card"
   },
   {
    "item": "Plunging Tentacle Arms",
    "description": "The Goliath has double its base Health.\n\nAt the start of each turn (after the first turn of the Fight), if there are no Tentacle Enemies on the board, place 2 Tentacles as an Ambush. These Tentacles represent the arms of the Goliath bursting through the ground to reach the Heroes!\n\nWhen a Tentacle is killed, remove it and collect XP as normal, but also add Wound markers to the Goliath equal to the Tentacle's base Health.\n\nWhenever the Goliath moves, remove all Tentacles from the board, discarding any Wound markers they had on them. If the Goliath is killed, remove all Tentacles as well.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Slashers",
  "entries": [
   {
    "item": "Feasting on Flesh",
    "description": "Slashers have double their base Health and double their base Combat.",
    "source": "Trait card"
   },
   {
    "item": "Soulless Black Eyes",
    "description": "Horror Hits caused by Slashers now do 2 Sanity Damage each. Slashers are +2 Health.",
    "source": "Trait card"
   },
   {
    "item": "Feeding Mandibles",
    "description": "Whenever a Hero takes one or more Wounds from Slasher Combat Hits, they must also discard 1 Dark Stone or take an extra D3 Wounds, ignoring Defense and Armor.",
    "source": "Trait card"
   },
   {
    "item": "Serrated Claws",
    "description": "Slasher Combat Hits now use the D8 for Damage and ignore Armor.",
    "source": "Trait card"
   },
   {
    "item": "Void Parasites",
    "description": "Slashers gain Keyword Void.\n\nWhen a Slasher is killed by a Hero, leave it in place on the board. At the end of that Hero's Activation, that Slasher immediately Activates outside of the normal Initiative order, Re-targeting, moving, and Attacking using double its normal Combat value as it unleashes a final fury in death. It is then removed from play.",
    "source": "Trait card"
   },
   {
    "item": "Enraged by Light",
    "description": "While on the same Map Tile as the Hero with the Light Source, Slashers are +2 Combat.\n\nAt the start of its Activation, if a Slasher is within 2 spaces of the Hero with the Light Source, it will change to target that Hero.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Order of the Crimson Hand",
  "entries": [
   {
    "item": "Acolytes of the Black",
    "description": "Any turn in which the Hold Back the Darkness roll is failed, the Crimson Hand get an extra Activation (Move, Attack, etc.) at Initiative 8, as well as at their normal Initiative level.",
    "source": "Trait card"
   },
   {
    "item": "Ritual Mutation",
    "description": "Roll once on the Mutation Chart (normally only for Heroes), and apply the result to all Crimson Hand models.\n\nIgnore any reference to Sanity and Corruption. If Chest Portal is rolled, it is only triggered once for the whole Enemy Group, when 11 or 12 is rolled to Hold Back the Darkness.",
    "source": "Trait card"
   },
   {
    "item": "Relic Raiders",
    "description": "Any time a Hero takes 5 or more Wounds from Crimson Hand Combat Hits during the turn, roll a D6. On the roll of 1 or 2, the Crimson Hand steal the Hero's highest Gold value Artifact (discard, and transfer to the Crimson Hand). This immediately counts as an extra Artifact for their Sacred Artifact ability.\nXP: +5 Per Artifact currently in their possession",
    "source": "Trait card"
   },
   {
    "item": "New Recruits",
    "description": "Crimson Hand lose the Sacred Artifact Ability, are reduced to Range To Hit 5+, and are only Damage 2 for Melee Attacks.\n\nThey are, however, Double their base Health, and gain +2 Damage for each Wound instead, for their Zealot Ability.",
    "source": "Trait card"
   },
   {
    "item": "Infiltration",
    "description": "Always attacks from Ambush.\n\nIn the first turn of a Fight, gains +1 Shot with their Cult Rifles for each Hero in the Posse that has Cunning 2 or lower.\nXP: +5",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Void Spiders",
  "entries": [
   {
    "item": "Spitting Venom",
    "description": "Burning Venom - Void Spiders use the Standard Ability Assault and are Ranged To Hit 4+.\n\nRanged Attack: Range 2, Shots 1, Damage D6, Ignores Armor.",
    "source": "Trait card"
   },
   {
    "item": "Razor Sharp Jaws",
    "description": "Void Spider To Hit rolls of 6+ now cause a Bleeding marker in addition to the normal Damage.",
    "source": "Trait card"
   },
   {
    "item": "Feeding Frenzy",
    "description": "Void Spider Combat Hits are +1 Damage for each other Void Spider adjacent to the Target.",
    "source": "Trait card"
   },
   {
    "item": "Indestructible Carapace",
    "description": "Defense 4+\n-2 Move\n-1 Initiative",
    "source": "Trait card"
   },
   {
    "item": "Egg Layers",
    "description": "Void Spider To Hit rolls of 6+ now also cause 1 Corruption Hit.\n\nInfected by Egg Sacks - Until the end of the Adventure, any time a Hero rolls on the Mutation Chart, that Hero also takes 2D6 Wounds, ignoring Defense and Armor, and triggers an Ambush Attack! Void Spiders, as they burst out of the unsuspecting host!",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Feral Vampires",
  "entries": [
   {
    "item": "Light Sensitive",
    "description": "Gains +2 Combat when attacking the Hero with the Lantern.\n-1 Defense while adjacent to the Hero with the Lantern.\nAt the start of the Vampire Activation each turn, roll a D6 for each Vampire within its Move distance and with a clear path to the Lantern Hero. On the roll of 5 or 6, that Vampire changes to target the Lantern Hero this turn.",
    "source": "Trait card"
   },
   {
    "item": "Chilling Touch",
    "description": "Any time a Hero takes 1 or more Wounds from a Vampire, they also take 2 Horror Hits that do 2 Sanity Damage each.",
    "source": "Trait card"
   },
   {
    "item": "Wall Scurrying",
    "description": "Always attacks from Ambush.\n\nMoves through other models and changes targets each turn.\n\nImmune to Critical Hits unless adjacent to the attacker.\n\n+2 Move, -1 Combat",
    "source": "Trait card"
   },
   {
    "item": "Soul Siphoning",
    "description": "Gains +2 Combat when attacking any Holy or Traveler Hero (or +3 if both).\n\nAt the end of each turn, Heroes take 1 Horror Hit for each Wound currently on every Vampire Enemy adjacent to them.",
    "source": "Trait card"
   },
   {
    "item": "Blood Frenzied",
    "description": "Prioritizes targets by who has the most Wounds (highest to lowest).\n\nGains +1 Damage on Combat Hits for every 2 Wounds the target Hero had at the start of the Vampire's Activation. Vampire To Hit rolls of 6+ add a Bleeding marker to the target.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Werewolf Feral Kin",
  "entries": [
   {
    "item": "Battle Lust",
    "description": "At the end of each turn, Heals Wounds equal to the number of Blood Spatter spaces the Darkness has passed on the Depth Track (including the current space).\n\nHero Critical Hits do +2 Damage against the Werewolf Feral Kin.",
    "source": "Trait card"
   },
   {
    "item": "The Smell of Fear",
    "description": "Prioritizes targets by who currently has the most Sanity Damage (highest to lowest).\n\nGains +1 Damage on Combat Hits for every 2 Sanity Damage the target Hero had at the start of the Werewolf Activation.",
    "source": "Trait card"
   },
   {
    "item": "Pack Hunters",
    "description": "When selecting targets, ignores whether or not the target already has a Werewolf Feral Kin targeting it (may double up, etc).\n\nGains +1 Combat and +1 Defense for each other adjacent Werewolf Feral Kin.\nXP: +5",
    "source": "Trait card"
   },
   {
    "item": "Leaping",
    "description": "Moves through other models.\n\nWhen moving to attack, only moves the shortest distance possible to reach the target.\n\nAfter moving at least 1 space to reach a target, gains +1 Damage on all of its Combat Hits for each unspent point of its move remaining.\nXP: +5",
    "source": "Trait card"
   },
   {
    "item": "Runic Charms",
    "description": "+2 Defense\n\nGains an additional +2 Defense and is Immune to Critical Hits from any Attack made using an Item that has one or more Holy icons.\n\nAlso, ignores all of the effects of any Sermon or Spell on the D6 roll of 5 or 6.\nXP: +10",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: The Lost Army",
  "entries": [
   {
    "item": "Regimental Honors",
    "description": "One of the Lost Army models is upgraded to being the Lost Army Banner Bearer, gaining the modifiers listed on the Lost Army Banner Reference Card.",
    "source": "Trait card"
   },
   {
    "item": "Burning Hatred",
    "description": "At the start of their Activation, every Lost Army model in Formation will move 1 space forward toward the Hero with the Lantern as a Free Move. These models must still stay in Formation.\n\nAny Hero that starts their Activation on the same Map Tile with one or more Lost Army models takes 2 Horror Hits.",
    "source": "Trait card"
   },
   {
    "item": "Sappers",
    "description": "-1 Initiative, +1 Health\n\nIf any Explosive lands in the same or adjacent space to a Lost Army model, roll a D6. On the roll of 4+, they pick it up and throw it back! Target the original throwing model and roll the Ranged To Hit for the Lost Army soldier. If missed, Bounces as normal.",
    "source": "Trait card"
   },
   {
    "item": "Battle Hardened",
    "description": "+2 Health\n\nGains +1 Combat for each other Lost Army model adjacent (max +3).",
    "source": "Trait card"
   },
   {
    "item": "Pillagers",
    "description": "If there is a Hero within their Move distance, will always move to Attack with Melee instead of firing its Hell Musket Volley.\n\nAny Hero that takes one or more Wounds from Combat Hits during the Lost Army's Activation must also discard $100, 1 Dark Stone, or 1 Side Bag Token.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Hellfire Succubi",
  "entries": [
   {
    "item": "Magma Kiss",
    "description": "Hellfire Succubi To Hit rolls of 6+ add a Burning Marker to the Hero if the Defense roll is failed (in addition to the normal Damage).",
    "source": "Trait card"
   },
   {
    "item": "Pit Dwellers",
    "description": "Prioritizes targets by who currently has the most Corruption Points (highest to lowest).\n\nGains +1 Damage on Combat Hits for every Corruption Point the target Hero has, and +2 Damage for each Mutation the target has.",
    "source": "Trait card"
   },
   {
    "item": "Charred",
    "description": "Heroes take 1 Wound/Sanity Damage (your Choice), ignoring Defense/Willpower, for every Hit they assign to an adjacent Hellfire Succubi.\nXP: +5",
    "source": "Trait card"
   },
   {
    "item": "Born of Flesh",
    "description": "The Hellfire Succubi lose their Hellfire Demons ability and are reduced to Melee To Hit 4+.\n\nHeroes are -1 on any To Hit rolls they assign to a Hellfire Succubi (if the roll would no longer Hit, it may not be assigned to them). Rolls of 6+ still count as a Critical Hit.",
    "source": "Trait card"
   },
   {
    "item": "Belian Coven",
    "description": "Hellfire Succubi gain Armor 5+ against all Damage done by a Holy or Magik Hero (including Sermons and Spells).\n\nAt the start of each turn, roll a D6. On the roll of 1, 2, or 3, draw a Shadow Magik Spell card to be cast by a Random Hellfire Succubi model.\nXP: +5",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Shaman",
  "entries": [
   {
    "item": "Hex Bag",
    "description": "All of the Shaman's Combat Hits are now considered to be Hex Hits (the Hero must use Willpower to prevent the Wounds, rather than Defense).",
    "source": "Trait card"
   },
   {
    "item": "Juju Wand",
    "description": "All of the Shaman's Spells are now cast at Mastery level. If already at Mastery level, the Shaman casts an extra spell when casting instead.",
    "source": "Trait card"
   },
   {
    "item": "Ven'issa Rattle",
    "description": "The Shaman gains: Terror (2) - Any Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.\n\n(This replaces any Fear the Shaman may already have).",
    "source": "Trait card"
   },
   {
    "item": "Tribal Voodoo Doll",
    "description": "At the start of each turn, select a Random Hero. That Hero is reduced to Defense and Willpower 5+ until the end of the turn (unless already worse).",
    "source": "Trait card"
   },
   {
    "item": "Serpent Tribal Tattoos",
    "description": "The Shaman gains: Tough - Immune to Critical Hits.\n\n(This Juju Trinket may not be knocked away).",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: The Ancient One",
  "entries": [
   {
    "item": "Dreaded Return",
    "description": "As Old as Time Itself - The Ancient One has +3 Health for each Growing Dread card in the Stack or Discard pile.",
    "source": "Trait card"
   },
   {
    "item": "Cosmic Cleansing",
    "description": "Extermination Agenda - The Ancient One is +1 Combat for every 2 Heroes in the Posse.\n\nEnd of Mission:\nReward - +100 XP and all Heroes may remove one Mutation, Injury, Curse, or Parasite.\nFailure - Each Hero gains 1 Mutation that cannot be healed or removed in Town.",
    "source": "Trait card"
   },
   {
    "item": "Wrath of the Gods",
    "description": "What Price Wisdom - Heroes take +X Damage from the Ancient One's Combat Hits, where X is equal to their Hero Level.\n\nEnd of Mission:\nReward - All Heroes gain D3 Health, emboldened by their victory.\nFailure - Each Hero loses D3 Health permanently.",
    "source": "Trait card"
   },
   {
    "item": "Return What You Have Stolen",
    "description": "Treasures Beyond Time - During this Fight, all Heroes take an extra +1 Damage from the Ancient One's Combat Hits for each Artifact (from any World) they are currently carrying.\n\nEnd of Mission:\nReward - Each Hero may draw a Mine Artifact.\nFailure - Each Hero must discard their highest $ value Artifact.",
    "source": "Trait card"
   },
   {
    "item": "Ancient Enemies",
    "description": "The Doom of Mankind - While the Ancient One is in play, at the start of each turn, roll a D6. On the roll of 1, 2, or 3, draw a Darkness card.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Night Terrors",
  "entries": [
   {
    "item": "Terror from the Shadows",
    "description": "Night Terrors always enter play from Ambush.\n\nEndurance (3) - May not take more than 3 Wounds from any single Hit. Extra Damage is wasted.",
    "source": "Trait card"
   },
   {
    "item": "Rocky Skin",
    "description": "Night Terrors have +3 Health and Tough (Immune to Critical Hits).",
    "source": "Trait card"
   },
   {
    "item": "Death in the Dark",
    "description": "Night Terrors Re-Target each turn, and prioritize their target based on Heroes that are furthest from the Light Source.\n\nWhile NOT on the same Map Tile as the Heroes' Light Source, a Night Terror is +1 on all of its To Hit rolls.",
    "source": "Trait card"
   },
   {
    "item": "Stolen in the Night",
    "description": "When the Night Terrors are placed on the board, also put D3 KO'd Hero markers at the back of the Map Tile for each Night Terror. These markers represent Stolen Victims and may not be interacted with in any way.\n\nNight Terrors are +1 Health for each of these Stolen Victim markers in play, and +1 Combat for every 2 Stolen Victim markers in play.\n\nAt the end of the Fight, every Hero gains +10 XP for each Stolen Victim marker, and the markers are removed.",
    "source": "Trait card"
   },
   {
    "item": "Glowing Eyes",
    "description": "At the start of each turn, if there are one or more Night Terrors on the board, they shift reality, making nightmares manifest!\n\nThis turn, all models are Activated in reverse Initiative order, from lowest to highest (starting with Initiative 0, then 1, then 2, etc).\n\nAll Enemies with Defense 4 or less are considered to have Tough (Immune to Critical Hits) until they Activate each turn.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Traits: Tentacles",
  "entries": [
   {
    "item": "Constricting Grip",
    "description": "At the start of a Hero's Activation, they take D3 Wounds, ignoring Defense and Armor, for each adjacent Tentacle that is targeting them.",
    "source": "Trait card"
   },
   {
    "item": "Bursting Mass",
    "description": "Tentacles always enter play from Ambush.\n\nAs long as one or more Tentacles is on the board, at the end of each turn, roll a D6. On the roll of 1 or 2, add that many new Tentacles into play.\n\nWhen new Tentacles are added like this, all Tentacles count as Ambushing in the following turn.",
    "source": "Trait card"
   },
   {
    "item": "Grinding Suckers",
    "description": "Whenever a Tentacle causes a Smash Hit on a Hero, that Hero also gains a Stunned marker at the end of the Attack.",
    "source": "Trait card"
   },
   {
    "item": "Pulling into the Void",
    "description": "Select a Random open Doorway or End Cap on the Map Tile where the Tentacles are placed (if none, select the closest one on an adjacent Map Tile) and place a Gate End Cap there. This Void Gate may not be entered or looked through as it leads directly into the Void.\n\nAt the end of each turn, every Tentacle adjacent to its target Hero moves D3 Spaces along the shortest path to the Void Gate, also dragging the Hero into each space that it leaves (if more than 1, use closest Tentacle to the Gate). If the Tentacle ever moves into the Void Gate (off the board), the Hero is KO'd by Sanity and left in one of the two Gate spaces. At the end of the Fight, remove the Void Gate.",
    "source": "Trait card"
   },
   {
    "item": "Acid Ichor",
    "description": "Tentacles have +2 Initiative.\n\nWhenever a Tentacle is killed, every Hero adjacent to it immediately gains a Bleeding marker.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Enemy Packs: Tribal Pack",
  "entries": [
   {
    "item": "Diamond Scale Tribe",
    "description": "Fierce Warriors - +1 Combat\nFormation - Immune to Critical Hits while adjacent to another Serpentmen model.",
    "source": "Serpentmen"
   },
   {
    "item": "Yellow Tail Tribe",
    "description": "No extra bonus.",
    "source": "Serpentmen"
   },
   {
    "item": "Striking Shadow Tribe",
    "description": "Stealth Strike - Always attacks from Ambush.\n\nFast Slither - +2 Move and +1 Initiative.",
    "source": "Serpentmen"
   },
   {
    "item": "King Moccasin Tribe",
    "description": "Heavy Scales - +2 Health but -1 Initiative.\n\nBrute Force - Serpentmen Melee To Hit rolls of 6 ignore Defense.\n\nXP: +10",
    "source": "Serpentmen"
   },
   {
    "item": "Bloodbane Tribe",
    "description": "Vicious Attacks - Serpentmen Combat Hits are +1 Damage.\n\nDeadly Venom - While this Serpentmen Tribe card is in play, all Poison Markers do wounds on 1, 2, or 3 instead.",
    "source": "Serpentmen"
   }
  ]
 },
 {
  "category": "Enemy Packs: Infamous Bandit Gangs",
  "entries": [
   {
    "item": "Brimstone Devils",
    "description": "Demon Bullets - All Brimstone Devil Ranged To Hit rolls of 1 cause 1 Corruption Hit to the target.\n\nPossessed - +2 Health, immune to Critical Hits, never uses Cower, and they have the Keyword Demon.",
    "source": "Bandits"
   },
   {
    "item": "Fallen Angels",
    "description": "Dirty Fighting - All of their Hits are +1 Damage.\n\nWild Cards - Once per Attack, re-roll all missed To Hit rolls.\n\nHard Life - +1 Defense and -1 Health.",
    "source": "Bandits"
   },
   {
    "item": "El Tejon's Desperados",
    "description": "Tenacious - These Bandits have double normal Health.\n\nTrain Robbers - Always Attacks starting in Ambush.",
    "source": "Bandits"
   },
   {
    "item": "Deathdealers",
    "description": "Bandit Rifles - Bandit Pistols are replaced with Bandit Rifles.\nRange 12, Shots 2, Damage 4 (Brutal: Shots 3)\n\nSnipers - Ranged To Hit 3+. Any ability that would improve their To Hit instead gives them +1 Shot with their Bandit Rifles.",
    "source": "Bandits"
   },
   {
    "item": "The Hitchcock Gang",
    "description": "Hit Fast - +1 Move and +1 Initiative.\n\nDynamite - When about to make a Ranged Attack, roll a D6. On the roll of 5 or 6, throws Dynamite instead. Place a Dynamite Token in the Target's space and roll To Hit. This works like normal Dynamite in every way (for Bounce, etc).",
    "source": "Bandits"
   }
  ]
 },
 {
  "category": "Enemy Packs: Infamous Undead Outlaws",
  "entries": [
   {
    "item": "The Lost Marshals",
    "description": "Rusty Shotguns - Twin Irons are replaced with Rusty Shotguns: Range 5, Shots 1, Damage 5. Uses the D8 To Hit.\n\nTarnished Tin - All Lost Marshals are +1 Shot for each Wound it currently has.\nXP: +10 (+5 more if Law)",
    "source": "Undead Outlaws"
   },
   {
    "item": "The McMillan Boys",
    "description": "Bloated Bodies - +2 Health\n\nBrain Hungry - +2 Move and +1 Combat. Shootout ability is replaced with Assault, but their Twin Irons are reduced to only Shots 2 (or Shots 3 if Brutal).\nXP: +15",
    "source": "Undead Outlaws"
   },
   {
    "item": "Tuco Vaca's Border Raiders",
    "description": "Dynamite - When about to make a Ranged Attack, roll a D6. On the roll of 5 or 6, throws Dynamite instead. Place a Dynamite Token in the Target's space and roll To Hit. This works like normal Dynamite in every way (for Bounce, etc).\n\nRaspy Cackling - Explosives (such as Dynamite) only reduce their Defense to 2, rather than fully ignoring it.\nXP: +5",
    "source": "Undead Outlaws"
   },
   {
    "item": "The Rooker Gang",
    "description": "Skeletal - +2 Move and +2 Initiative\n\nFear Bullets - All Rooker Gang Ranged To Hit rolls of 6+ also cause 3 Horror Hits that do 2 Sanity Damage each.\nXP: +10",
    "source": "Undead Outlaws"
   },
   {
    "item": "The Trailblazer Gang",
    "description": "Ethereal Spectres - +2 Move and may move through other models. Reduced to Health 3 (or Health 5 if Brutal), but may not take more than 1 Wound per Hit.\n\nTerrifying - Fear (2) is replaced with Terror (2). If combined with the Elite Chart Ruthless Outlaws ability, this becomes Unspeakable Terror (2).\nXP: +5",
    "source": "Undead Outlaws"
   }
  ]
 },
 {
  "category": "Enemy Packs: Werewolf Tribal Pack",
  "entries": [
   {
    "item": "Moonrunners",
    "description": "Indian Shaman Initiates - Moonrunners have Keywords Tribal and Magik.\n\nRunic Magik - All Moonrunners have Endurance 4 (may not take more than 4 Wounds per Hit - extra Damage is wasted).",
    "source": "Werewolves"
   },
   {
    "item": "The Scratched Badges",
    "description": "Cursed Law Men - The Scratched Badges have Keywords Law and Traveler.\n\nTwisted Justice - The Scratched Badges Combat Hits are +2 Damage against any Outlaw Hero, as well as +1 Damage for each Corruption Point the target has.",
    "source": "Werewolves"
   },
   {
    "item": "Children of the Moon",
    "description": "Settlers and Prospectors - Children of the Moon have Keyword Frontier.\n\nTerritorial - Children of the Moon Melee To Hit rolls of 6+ are +1 Damage for each Hero in the Hero Posse.",
    "source": "Werewolves"
   },
   {
    "item": "The Henshaw Gang",
    "description": "Vicious Thieves - The Henshaw Gang have Keyword Outlaw.\n\nFighting Dirty - The Henshaw Gang only have a base Melee To Hit 4+, but each unsaved Hit also adds a Bleeding Marker to the Hero on the D6 roll of 1, 2, or 3.\n\nBounty: $50 Each",
    "source": "Werewolves"
   },
   {
    "item": "Brothers of the Wolf",
    "description": "Indian Braves - Brothers of the Wolf have Keyword Tribal.\n\nCollect Trophies - Any Hero KO'd by a Brothers of the Wolf Enemy must also discard an Item, Side Bag Token, or Dark Stone (taken as a trophy).",
    "source": "Werewolves"
   }
  ]
 },
 {
  "category": "Enemy Traits: Special",
  "entries": [
   {
    "item": "Corrupted",
    "description": "Enemy gains Keyword Possessed.\n\nUnholy - +2 Initiative and +2 Health. Does +1 Damage against Holy Heroes.\n\nTaint of Evil - Any time a Hero is Wounded by a Corrupted Enemy's Hit, they also take 1 Corruption Hit.\nXP: +5 (or +10 for a Holy Hero)",
    "source": "Trait card"
   },
   {
    "item": "On the Run",
    "description": "This Trait can be applied to any Enemy. They gain Keyword Outlaw.\nHard to Handle: +1 Initiative and +2 Move. Always has Cover 5+ (each Hit it would take is prevented on the D6 roll of 5+).\nBounty: These Enemies are worth $25 when killed, or $100 to all Heroes if Large size or bigger.",
    "source": "Trait card"
   }
  ]
 },
 {
  "category": "Void Magik",
  "entries": [
   {
    "item": "Void Chant",
    "description": "Swaying back and forth, the sorcerer chants in a rhythmic tone of void speech, building in intensity and pitch towards something sinister!\nRemains in Play. Discard this card when the next non-Chant Void Spell is cast - that Spell is cast at 1 higher Spell Level than normal.\nIf the Spell would already be cast at max Spell Level, then an additional Spell is cast with it at its normal Spell Level.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Persecution",
    "description": "Level 1: Every Hero immediately takes 1 Wound for each Corruption Point they have and 2 Wounds for each Mutation they have, ignoring Defense.\nLevel 2: Every Hero also takes 3 Horror Hits.\nLevel 3: Instead, 2 Wounds for each Corruption Point and 3 for each Mutation. Every Hero also takes 3 Horror Hits.\nLevel 4: Instead, 2 Wounds for each Corruption Point and 3 for each Mutation. Every Hero also takes D6 Horror Hits.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Disintegration",
    "description": "Level 1: One Random Hero must instantly discard 1 Dark Stone, a Side Bag Token, or an Item of their choice.\nLevel 2: Instead, that Hero must choose all Side Bag Tokens or an Item.\nLevel 3: Instead, that Hero must choose an Item that has 1 Weight or a Dark Stone attached.\nLevel 4: Instead, that Hero must choose any Item.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Wave of Mutation",
    "description": "Level 1: Every Hero on a Map Tile with one or more Void Spellcasters immediately takes D3 Corruption Hits.\nLevel 2: D6 Corruption Hits instead.\nLevel 3: Peril Die Corruption Hits instead.\nLevel 4: D3 Corruption Points instead, ignoring Willpower.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Summoning Ritual",
    "description": "Level 1: Immediately add D3 Tentacles to the Fight as an Ambush. These new Enemies gain the Initiative bonus for Ambush, but do not Activate until next turn. This does NOT end the current turn.\nLevel 2: Add Peril Die Tentacles instead.\nLevel 3: Add 6 Tentacles instead.\nLevel 4: Add a Threat Card instead.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Regeneration Aura",
    "description": "Level 1: All Enemies immediately Heal 2 Wounds.\nLevel 2: Enemies Heal 3 Wounds instead.\nLevel 3: Enemies Heal 5 Wounds instead.\nLevel 4: Enemies Heal 5 Wounds instead, and all Enemies currently in play gain +2 to their Health.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Reading From the Book of Tarn",
    "description": "Level 1: Every Hero must instantly roll a D6 for each Grit they currently have, discarding it on the roll of 1 or 2 (Grit may not be used to Re-roll this).\nLevel 2: Also, draw a Growing Dread card and add it to the stack.\nLevel 3: Grit is now discarded on rolls of 1, 2, or 3 instead, and draw a Growing Dread card.\nLevel 4: Grit is now discarded on rolls of 1, 2, or 3 instead, and draw a Growing Dread card and a Darkness card.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Torment",
    "description": "Level 1: All Heroes immediately take D6 Horror Hits.\nLevel 2: D8 Horror Hits instead.\nLevel 3: One Random Hero takes 2D6 Horror Hits instead.\nLevel 4: All Heroes take 2D6 Horror Hits instead.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Shimmering Aura",
    "description": "Level 1: All Enemies are +1 Defense for the rest of this turn, and until the end of next turn.\nLevel 2: +2 Defense instead.\nLevel 3: +3 Defense instead.\nLevel 4: +4 Defense instead.",
    "source": "Void Spellcasters"
   },
   {
    "item": "Voice of Hate",
    "description": "Level 1: All Enemy Ranged and Melee Attacks are +1 Damage during their next Activation.\nLevel 2: +2 Damage instead.\nLevel 3: +3 Damage instead.\nLevel 4: +4 Damage instead.",
    "source": "Void Spellcasters"
   }
  ]
 },
 {
  "category": "Black Fang War Chants",
  "entries": [
   {
    "item": "The Hunter's Call",
    "description": "Immediately add D3-1 Black Fang Tribe to the Fight, in Ambush.\n\nFor every model that can't be added, move the Darkness 1 space forward on the Depth Track instead.",
    "source": "Black Fang War Shaman"
   },
   {
    "item": "Blood Rain",
    "description": "Select a Random Hero. That Hero, and every other Hero within 2 spaces of him, immediately takes 2D6 Horror Hits and are -1 on all of their To Hit rolls during their next Activation (To Hit rolls of 6+ still count as Critical Hits).",
    "source": "Black Fang War Shaman"
   },
   {
    "item": "Void Frenzy",
    "description": "All Black Fang Tribe are +1 Combat this turn, and their Melee Attacks are +1 Damage for each Dark Stone in the Pool at the start of their Attack (max +5).",
    "source": "Black Fang War Shaman"
   },
   {
    "item": "Celestial Lore",
    "description": "Every Hero must make a Lore 5+ test.\n\nIf successful, gain 25 XP.\n\nFor every die rolled that did not get a 5+, the Hero takes 3 Wounds (or Promo Wounds if Brutal), ignoring Defense.",
    "source": "Black Fang War Shaman"
   },
   {
    "item": "Dream Storm",
    "description": "Every Hero immediately takes D6 Horror Hits.\n\nThese Horror Hits each do Damage equal to the Hero's Spirit.",
    "source": "Black Fang War Shaman"
   },
   {
    "item": "Push'Qua's Wrath",
    "description": "Until the end of the turn, all Enemies are +3 Combat.",
    "source": "Black Fang War Shaman"
   }
  ]
 },
 {
  "category": "Wasteland Warbands",
  "entries": [
   {
    "item": "Death Claw Raiders",
    "description": "No extra bonus.",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Flesh Eaters",
    "description": "The Hunger: Wasteland Scavengers are +1 Damage against any Hero with Strength 3+, and +2 Damage against any Hero with Strength 5+.\nXP: +5",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "The Sons of Drakoth",
    "description": "Energy Weapons: Any Hero that takes 1 or more Wounds from Ranged Attacks by Wasteland Scavengers also gains a Stunned marker.\nTech Gear: When killed, the Hero who did the last Wound gains a Tech Token (or D3 if a Warlord).\nXP: +5",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Night Runners",
    "description": "Heavily Mutated: Wasteland Scavengers are +1 Defense and gain the Keyword Mutant.\nNocturnal: During Night Encounters, Wasteland Scavengers are +1 Shot (Ranged) and +1 Initiative.\nXP: +10",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "The Kraken-Born",
    "description": "Fanatical: Wasteland Scavengers gain the Keyword Fanatic and lose the Keyword Desert Raider. Each Scavenger gains additional Combat equal to their current Initiative value for that turn.\nEndurance (3): Wasteland Scavengers may not take more than 3 Wounds from a single Hit.\nXP: +15",
    "source": "Wasteland Scavengers"
   }
  ]
 },
 {
  "category": "Wasteland Warmasters",
  "entries": [
   {
    "item": "Ree'Jek of Marn",
    "description": "One of the Night Runners deadliest female warriors, Ree'Jek of Marn fights with twin blades made of polished bone. Though heavily mutated, she is known for her deadly speed.\nStats: XP +5\nLeads: Night Runners\nDeadly Speed: Ree'Jek may move through other models and is +2 Initiative.\nTwin Blades: Ree'Jek loses Tribal Shield, but instead is +2 Combat and immune to Critical Hits.\nSlash: Any time an adjacent Hero rolls a 1 on a To Hit roll, they immediately take 1 Combat Hit from Ree'Jek.",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Ko'Kon'Tar the Red Destroyer",
    "description": "Using the blood of his fallen enemies as war paint, Ko'Kon'Tar, The Red Destroyer, has united several of the Death Claw Raider tribes to form an army, sweeping across the desert.\nStats: Health per Hero +5, Combat +2, XP +10\nLeads: Death Claw Raiders\nUnstoppable: At the start of the Fight, place 3 Grit here. Any time Ko'Kon'Tar would take 5 or more Wounds from a single Hit (or if the Hit would kill him), remove 1 Grit to cancel all Damage from that Hit.",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Hy'ra'Jin the Bone King",
    "description": "Known for building his desert fortress out of the bones of his enemies, Hy'ra'Jin uses fear to confuse his prey before enslaving and feeding on them, over time.\nStats: Health per Hero +2, XP +5\nLeads: Flesh Eaters\nTerror (2): Heroes on the same Map Tile at the start of their Activation take 2 Horror Hits.\nFearmonger: Hy'ra'Jin gains +1 Combat for every Hero in the Posse that currently has 3 or more Sanity Damage.",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Tar'Rio Gant the Kraken's Chosen",
    "description": "Having had one of his arms eaten by the Kraken, Tar'Rio Gant was deemed 'chosen' by the god beast to lead his warband into battle. Wearing armor made of crude scrap arm, Sand Crab chiton and fitted with a crude scrap arm, he fanatically sends his foes back to the sand.\nStats: Combat +1, XP +5\nLeads: The Kraken-Born\nChiton Armor: Armor 5+. If Tar'Rio Gant would gain other Armor from a different source, his Chiton Armor is increased to 4+ instead.",
    "source": "Wasteland Scavengers"
   },
   {
    "item": "Celarrius Drakoth Betrayer of the Empire",
    "description": "Celarrius Drakoth was once a supreme general in the Vento Star Empire. After his failed attempt to overthrow the emperor, Drakoth and his followers were marooned on this planet as a death sentence. Rising to power once again, here in the wastes, his thirst for conquest grows.\nStats: Health per Hero +3, XP +10\nLeads: The Sons of Drakoth\nTough: Immune to Critical Hits.\nVento Blaster: Celarrius Drakoth loses Tribal Shield but gains Snap Fire and a Ranged Attack: Range 8, Shots 3, Damage D6.\nInspiring Leadership: All other Alien Enemies gain +3 Health.",
    "source": "Wasteland Scavengers"
   }
  ]
 },
 {
  "category": "Infamous Feudal Bandits",
  "entries": [
   {
    "item": "Nobuhara Slavers",
    "description": "The footmen of the Nobuhara Clan raid farms and villages, capturing slaves to work in the Dark Stone Mines of their Oni masters. Painted with blood-red war paint on their chests, or white Oni masks over their faces, these bandits strike fear as they descend on helpless villages, dragging people into their Oni cage carts.\nKeyword: Nobu: These Enemies gain the Keyword Nobu.\nTough: Immune to Critical Hits.\nRaiding Slavers: Feudal Bandits now have Fear (1) - any Hero starting their Activation adjacent takes 1 Horror Hit.\nBounty: $30 each\nXP: +5",
    "source": "Feudal Bandits"
   },
   {
    "item": "The Shogun's Enforcers",
    "description": "The Takobake Clan has countless loyal followers across their domain. In addition to their soldiers that march to war, the peasants and footmen of the Fallen Shogun are used to raid and subjugate neighboring villages. With Dark Stone charms sewn into their headbands, these thugs have been twisted by the power of the Void.\nKeyword: Takobake: These Enemies gain the Keyword Takobake.\nField Armor: Armor 6+.\nMutations: Feudal Bandits are +1 Combat and have Regeneration (2) - Heals 2 Wounds at the start of each turn.\nBounty: 1 Dark Stone each",
    "source": "Feudal Bandits"
   },
   {
    "item": "Men of the Dragon",
    "description": "With the return of the mighty Sho Riu, many sell swords and thugs have sworn their allegiance to the Dragon King. Adorned with Dragon Tattoos and the hideous scar of the Dragon's brand pressed into their flesh, these bandits have sold their humanity for the dark promise of power.\nKeyword: Dragon Army: These Enemies gain the Keyword Dragon Army.\nDragon Tattoos: +2 Health.\nBurning Blades: Heroes may not Re-roll their Defense rolls for Combat Hits from Feudal Bandits.\nBounty: $15 each\nXP: +10",
    "source": "Feudal Bandits"
   },
   {
    "item": "The Spider's Legion",
    "description": "The Spider Queens of the Jorogumo lure countless victims into their web of wretched darkness, draining their life force and corrupting their souls. These thralls have lost what humanity they once had and are now little more than puppets to gather riches for their masters, and spread the spider's insipid venom.\nKeywords: Myth, Undead, Arachnus: These Enemies gain Keywords Myth, Undead, and Arachnus.\nSpider Thralls: +1 Defense.\nVenom Blades: Whenever a Hero takes 1 or more Wounds from Feudal Bandit Combat Hits, they also gain 1 Poison marker.\nBounty: $25 each\nXP: +10",
    "source": "Feudal Bandits"
   },
   {
    "item": "Swords of Black Bay",
    "description": "The Swords of Black Bay are renowned smugglers and thugs that prey on the fishing towns and trade ports along the southern coastline. In these recent days of chaos and war, they have expanded their influence further inland, shaking down local farmers and hitting trade caravans on the roads.\nPirate Blades: +2 Initiative and Feudal Bandit Combat Hits ignore Armor.\nThieves: Whenever a Hero takes 1 or more Wounds from Feudal Bandit Combat Hits, they must also lose D6 × $25.\nBounty: $25 each\nXP: +5",
    "source": "Feudal Bandits"
   }
  ]
 },
 {
  "category": "Warrants",
  "entries": [
   {
    "item": "Stolen Goods",
    "description": "Whenever a Clue is found, each Law Hero confiscates (gains) D3 starting Side Bag Tokens and may Recover a Grit.\nDuring this Adventure, whenever the Darkness marker crosses into a new Stage of the Depth Track, draw a Growing Dread card and add it to the stack.",
    "source": "Needs a Law Hero"
   },
   {
    "item": "For Questioning",
    "description": "Whenever a Law Hero defeats an Enemy with a Combat Hit, they gain +10 XP and $25 as the enemy is arrested and bound up to take back for questioning or study.",
    "source": "Needs a Law Hero"
   },
   {
    "item": "Search and Seizure",
    "description": "Whenever a Law Hero successfully Scavenges a Map Tile, also place a Sanity marker here.\nOnce per Turn, a Law Hero may discard up to 3 markers here to gain +1 Combat each for an Attack.\nAt the end of the Adventure, every Law Hero gains $50 for each marker still here.\nDuring this Adventure, whenever the Darkness marker crosses into a new Stage of the Depth Track, draw a Darkness card.",
    "source": "Needs a Law Hero"
   },
   {
    "item": "Dead or Alive",
    "description": "All Attacks by and against Law Heroes are +1 Damage.\nAt the end of any Fight, every Law Hero that is not KO'd may draw an extra Loot card.",
    "source": "Needs a Law Hero"
   },
   {
    "item": "Wanted in 3 Worlds",
    "description": "Draw an Epic Threat (or a High Threat for 1-2 Heroes). One Enemy on that card with the highest Health (or any Legendary Enemy if there is one) becomes the Warrant Target. That Enemy gains Legendary and is +3 Damage on its Attacks.\nAlso draw a Mine Artifact and another Artifact from 2 different Random Worlds. The Enemy gets +2 Health for every $100 of the combined Gold value of these 3 Artifacts (rounding up).\nWhen defeated, the Warrant Target is worth a Bounty of Peril Die × $100 to each Hero. The 3 Artifacts may be distributed between the Heroes by whichever Hero landed the killing blow (no single Hero may take more than one of the Artifacts).\nThe first time an Epic Threat would be drawn during this Adventure, use this Epic Threat card instead of drawing (or High Threat if 1-2 Heroes).",
    "source": "Needs a Law Hero"
   }
  ]
 },
 {
  "category": "Warrants: Encounters",
  "entries": [
   {
    "item": "Taunting Message",
    "description": "Spirit 6+ test\nEach Law Hero makes a Spirit 6+ test. Success: Recover Grit to Max. Fail: advance the Darkness marker 1 space.\nIf there are no Law Heroes in the party, advance the Darkness marker D3 spaces instead.",
    "source": "Warrants"
   },
   {
    "item": "Rigged Trap",
    "description": "Cunning 6+ test\nEach Hero makes a Cunning 6+ test (roll 2 extra dice if you have the Law or Tribal keyword).\nSuccess: Gain 30 XP.\nFail: All Heroes take D6+2 Wounds ignoring Defense.",
    "source": "Warrants"
   },
   {
    "item": "Doubled Back",
    "description": "A number of Bandits equal to 2× the number of Heroes appear for a Shootout.\nEach Hero makes a Ranged Attack against the Bandits. Each Hit eliminates 1 Bandit (gain 10 XP per Bandit). Explosives eliminate D6 or D3 Bandits.\nIf all Bandits are eliminated: each Hero draws a Loot card.\nIf any Bandits remain: each Hero takes 2D6 minus their Cunning stat in Wounds, ignoring Defense.",
    "source": "Warrants"
   },
   {
    "item": "Dying Bandit",
    "description": "Cunning 5+ test\nMake a Cunning 5+ test.\nSuccess: Gain 20 XP. With 6+: this also counts as finding a Clue.",
    "source": "Warrants"
   }
  ]
 },
 {
  "category": "Big Score: Roles",
  "entries": [
   {
    "item": "The Lookout",
    "description": "At the start of an Attack, use 1 Grit to give all Heroes +2 Initiative until the end of the Turn and gain 1 Score Token (or 2 Score Tokens if an Ambush Attack).",
    "source": "Big Score"
   },
   {
    "item": "Smooth Talker",
    "description": "Whenever a Random Hero would need to be selected for a Skill test, you may choose to take that test yourself instead. Once per Turn, when you pass a Skill Test on an Encounter, gain 1 Score Token.",
    "source": "Big Score"
   },
   {
    "item": "Brawler",
    "description": "Once per Turn, when you kill an Enemy with a Melee Attack, gain 1 Score Token.",
    "source": "Big Score"
   },
   {
    "item": "Distraction",
    "description": "Once per Fight, at the start of an Enemy Group's Activation, use 1 Grit to cause all of those Enemies to only target you this Turn. Those Enemies may move through other models and are +3 Move this Turn. Gain 1 Score Token for each of those Enemies that makes an Attack against you this Turn (up to 3 Score).",
    "source": "Big Score"
   },
   {
    "item": "Sabotage",
    "description": "Once per Turn, when a card is about to be drawn from a Deck, use 1 Grit to draw 2 cards and choose which to use. As long as the 2 cards do not have the same card title, gain 1 Score Token. If the 2 cards do have the same card title, move the Darkness D3 spaces forward on the Depth Track.",
    "source": "Big Score"
   },
   {
    "item": "Triggerman",
    "description": "Once per Turn, when you kill an Enemy with a Ranged Attack, gain 1 Score Token.",
    "source": "Big Score"
   },
   {
    "item": "The Getaway",
    "description": "Once per Fight, use 1 Grit to gain 1 Score Token and let all Heroes on your Map Tile automatically pass Escape tests until the end of the Turn. Once per Adventure, you may Re-roll a Complication to gain 1 Score Token.",
    "source": "Big Score"
   },
   {
    "item": "The Brains",
    "description": "At the start of each Turn, roll a D6. On the roll of 5+ you may choose a Hero to Recover a Grit. Whenever a Clue is found, gain D3 Score Tokens.",
    "source": "Big Score"
   }
  ]
 },
 {
  "category": "Big Score: Complications",
  "entries": [
   {
    "item": "Recognized",
    "description": "Draw a Threat and add it as an Ambush Attack to this Room.",
    "source": "Big Score"
   },
   {
    "item": "\"They Moved the Loot!\"",
    "description": "Each Hero loses 1 Score Token. May trigger more than once.",
    "source": "Big Score"
   },
   {
    "item": "High Alert",
    "description": "All Enemies now gain a free Elite Ability.",
    "source": "Big Score"
   },
   {
    "item": "Hidden Traps",
    "description": "From now on, whenever a Hero rolls a 6+ for Movement, they trigger a Hidden Trap! Before moving, a Dynamite explodes in the Hero's space (D6 Damage, ignoring Defense, to models in the same and adjacent spaces).",
    "source": "Big Score"
   },
   {
    "item": "Uninvited Guests",
    "description": "All Heroes now roll one less die on all Skill Tests (minimum 1).",
    "source": "Big Score"
   },
   {
    "item": "Extra Guards",
    "description": "All Threat cards are now one Threat Level higher than normal.",
    "source": "Big Score"
   }
  ]
 },
 {
  "category": "Big Score: Encounters",
  "entries": [
   {
    "item": "Patrolling Sentry",
    "description": "\"Quiet, someone's coming!\" You hug the wall, keeping to the shadows, and hold your breath as a sentry guard walks into the room, looking around suspiciously.\nLuck 6+ test",
    "source": "Big Score"
   },
   {
    "item": "Reinforced Gate",
    "description": "A locked gate blocks your path forward. This wasn't supposed to be here. They must have increased their security around here to keep out intruders. If this changed, what else may be different?\nStrength 5+ test",
    "source": "Big Score"
   },
   {
    "item": "Sleeping Guard",
    "description": "Turning the corner, you skid to a halt. Across the room is a large, scruffy-looking ruffian, asleep in a chair. Clearly he is supposed to be on guard duty. Best not wake him as there are likely others nearby.\nAgility 5+ test",
    "source": "Big Score"
   },
   {
    "item": "Inside Job",
    "description": "Stepping out of the shadows, a rough-looking outlaw brandishes his shotgun. \"It's about time you showed up. I expect to be well-paid for my…cooperation.\" It would seem that the tip of having someone on the inside has paid off, if you're willing to pay up.",
    "source": "Big Score"
   },
   {
    "item": "Tripwire",
    "description": "You stop dead in your tracks as you feel a sharp tug against your leading leg. Looking down, you see a long wire stretched across the passage at shin height …a trip wire! Before you can say anything, you turn to see your companions walking right into the same trap!\nCunning 6+ test",
    "source": "Big Score"
   }
  ]
 },
 {
  "category": "Challenge Pack 1",
  "entries": [
   {
    "item": "Hell Swarm (Low)",
    "description": "D3 Hell Vermin and Peril Die HellBats",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Broken Pact (Low)",
    "description": "D3+1 Hellfire Succubi and Peril Die HellBats",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Tide of Vermin (Low)",
    "description": "1 Hell Vermin, Peril Die Scourge Rats, and 1 Rats Nest\nHell Nest - Any time the Rats Nest would spawn 3 or more Scourge Rats, it spawns 1 new Hell Vermin instead.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Legions of the Damned (Low)",
    "description": "1 Spectral Horde and Peril Die Hungry Dead\nPossessing Bodies - At the end of every turn, roll 2 dice for each Spectral Horde in play. For each roll of 5+, add 1 new Hungry Dead to an empty space adjacent to it.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Hell Swarm (Medium)",
    "description": "3 Hell Vermin and 6 HellBats",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Broken Pact (Medium)",
    "description": "Peril Die Hellfire Succubi and 6 HellBats",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Tide of Vermin (Medium)",
    "description": "D3 Hell Vermin, 6 Scourge Rats, and 1 Rats Nest\nHell Nest - Any time the Rats Nest would spawn 3 or more Scourge Rats, it spawns 1 new Hell Vermin instead.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Legions of the Damned (Medium)",
    "description": "D3 Spectral Horde and 2 Peril Dice Hungry Dead\nPossessing Bodies - At the end of every turn, roll 2 dice for each Spectral Horde in play. For each roll of 5+, add 1 new Hungry Dead to an empty space adjacent to it.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Hell Swarm (High)",
    "description": "3 Hell Vermin and 6 HellBats\nFrom Hell - These Enemies have +3 Health each.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Legions of the Damned (High)",
    "description": "3 Spectral Horde and Peril Die+6 Hungry Dead\nPossessing Bodies - At the end of every turn, roll 2 dice for each Spectral Horde in play. For each roll of 5+, add 1 new Hungry Dead to an empty space adjacent to it.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Broken Pact (High)",
    "description": "6 Hellfire Succubi and 6 HellBats\nDark Bargain - At the start of each turn, every Hero takes D3 Corruption Hits and may Recover a Grit on the D6 roll of 5+.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Tide of Vermin (High)",
    "description": "3 Hell Vermin, 2 Peril Dice Scourge Rats, and 1 Rats Nest\nHell Nest - Any time the Rats Nest would spawn 3 or more Scourge Rats, it spawns 1 new Hell Vermin instead.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Soul Crush",
    "description": "Each Hero takes a number of Hits equal to the current position of the Darkness marker on the Depth Track. These Hits do Damage equal to your Hero Level.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "In the Grip of Darkness",
    "description": "When drawn, each Hero must Exhaust D3 items they have with a 'Once per...' ability.\nWhile in play, Exhausted items may not be Readied.\nRemains in Play.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Piercing the Veil",
    "description": "Heroes may not make Armor rolls.\nEach time a Hero is KO'd, all Heroes are -2 Sanity until the end of the Adventure (to a minimum of 1).\nRemains in Play.",
    "source": "Challenge Pack 1"
   },
   {
    "item": "Bound by Darkness",
    "description": "This Trait can be applied to any Enemy. They gain Keyword Unholy.\nDark Power - +2 Initiative and +1 Combat/Shot.\nTainted Blood - For each Wound a Hero does to this Enemy (after Defense, Armor, etc), it does 1 basic Hit back to them (these Hits are +1 Damage if the Enemy has any Elite abilities, and an extra +2 Damage if the Enemy is Brutal).\nXP: +5",
    "source": "Challenge Pack 1"
   }
  ]
 },
 {
  "category": "Challenge Pack 2",
  "entries": [
   {
    "item": "Devouring Swarm (Low)",
    "description": "D3+1 Flesh Mites and 2 Peril Dice Void Spiders\nSwarm - These Enemies move through other models.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Devouring Swarm (Low)",
    "description": "Peril Die Flesh Mites and Peril Die+6 Void Spiders\nSwarm - These Enemies move through other models.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Armored Hunting Pack (Low)",
    "description": "D3 Slashers and 1 Sand Crab\nPack Hunters - While there are any Sand Crabs on the board, all Slashers have Armor 5+.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Armored Hunting Pack (Low)",
    "description": "3 Slashers and D3 Sand Crabs\nPack Hunters - While there are any Sand Crabs on the board, all Slashers have Armor 5+.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Void Tide (Low)",
    "description": "2 Peril Dice Void Spiders, 2 Peril Dice Void Swarms, and 1 Void Hive\nVoid Nest - Whenever a Void Hive rolls to spawn a Void Swarm, it makes an additional roll, spawning a Void Spider on a D6 roll of 5+.\nCaustic Bile - Void Spiders may make Melee Attacks up to 2 spaces away.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Void Tide (Low)",
    "description": "Peril Die+6 Void Spiders, 2 Peril Dice Void Swarms, and 1 Void Hive\nVoid Nest - Whenever a Void Hive rolls to spawn a Void Swarm, it makes an additional roll, spawning a Void Spider on a D6 roll of 5+.\nCaustic Bile - Void Spiders may make Melee Attacks up to 2 spaces away.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Bestial Eruption (Low)",
    "description": "1 Dark Stone Scorpion and 1 Sand Crab\nBursting From the Ground - This is an Ambush Attack.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Bestial Eruption (Low)",
    "description": "1 Dark Stone Scorpion and D3 Sand Crabs\nBursting From the Ground - This is an Ambush Attack.\nIf only 1 Sand Crab spawns, add 1 additional Dark Stone Scorpion to the Fight.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Devouring Swarm (High)",
    "description": "6 Flesh Mites and 12 Void Spiders\nSwarm - These Enemies move through other models.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Armored Hunting Pack (High)",
    "description": "3 Slashers and 3 Sand Crabs\nPack Hunters - While there are any Sand Crabs on the board, all Slashers have Armor 5+ and +2 Combat.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Void Tide (High)",
    "description": "Peril Die+6 Void Spiders, Peril Die+6 Void Swarms, and D3 Void Hives\nVoid Nest - Whenever a Void Hive rolls to spawn a Void Swarm, it makes an additional roll, spawning a Void Spider on a D6 roll of 5+.\nCaustic Bile - Void Spiders may make Melee Attacks up to 2 spaces away.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Bestial Eruption (High)",
    "description": "2 Dark Stone Scorpions and 3 Sand Crabs\nBursting From the Ground - This is an Ambush Attack.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "The Devil of Black Rock (Epic)",
    "description": "The Devil of Black Rock (Legendary)\nNamed Legendary enemy. Draw when indicated by a Threat card. See stat card for full rules.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Infected Scratch",
    "description": "One Random Hero that currently has at least 1 Wound has been infected! That Hero takes this card as an Injury.\nInfection - Any time you take a Wound (after Defense, Armor, etc.) it counts as 2 Wounds. If KO'd by Wounds, roll Injury using only a D8.\nOnce applied, this may no longer be canceled as a Darkness card, but persists beyond this Adventure and must be healed as an Injury.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Endless Waves",
    "description": "During the next Fight, whenever an XL or smaller Enemy is killed, roll a D6 (this roll may not be modified or Re-rolled). On a roll of 1 or 2, add a new Enemy of that type to the board using the same placement method as that Enemy Group.\nRemains in Play.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Unnatural Evolution",
    "description": "At the start of their Activation, every Hero takes 1 basic Hit for each Enemy adjacent to them (or 3 Hits for each Large size or bigger Enemy adjacent). These Hits do 2 Damage each.\nRemains in Play.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Ominous Chitters",
    "description": "A nightmarish chittering echoes through the darkness ahead. Stopping in your tracks, you listen intently to try and determine how far away the sound is. Before you can react, a much louder chitter responds; this one from the area you just left.\nEach Hero must choose one of their Skills to make a Skill 5+ test.\nSuccess: Gain 20 XP as you hold firm your resolve.\nFail: Take 2D6 Horror Hits.\nFor every 1 rolled during this test, take an extra D6 Horror Hits (even if the test is successful).",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Shredded Remains",
    "description": "A mangled heap of torn clothes and shredded flesh rests here, filled with writhing void maggots. As you lean in close to inspect the remains, you recognize the etched silver flask clutched in one bony hand. There can be no mistake, this is the body of your old friend and partner.\nSpirit 6+ test\nSpirit 6+ (No Grit).\nSuccess: You clench your jaw and swear vengeance. You are +1 Combat and +1 Shot for the rest of the Adventure.\nFail: You are -1 on all of your Willpower rolls for the rest of the Adventure.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Stalking in the Dark",
    "description": "Something is out there, moving through the shadows. You can feel it watching. It's as though you are being stalked by an unseen evil in the dark. It's only a matter of time now, before it strikes.\nCunning 6+ test\nCunning 6+.\nSuccess: Gain 25 XP as you keep an eye on the shadows in every room.\nFor each Hero that failed this test, draw a Growing Dread card and add it to the stack.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Splintered Bones",
    "description": "Shards and splinters of broken bone cover the ground, each stripped of flesh and ravaged with tooth and mandible marks, gnawed on by a ravenous beast. Whatever devoured these poor souls, it was clearly brutal in its feeding, crunching through armor, flesh, and bone with a terrifying hunger.\nLore 6+ test\nLore 6+.\nSuccess: Gain 15 XP as you inspect the bones.\nFor each Hero that failed this test, all Enemies are +1 Damage on their Attacks during the next Fight.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Fetid Lair",
    "description": "The ground and walls here are cracked, spilling a violet glow into the room as waves of void energy cascade out from each fissure, distorting the air. The smell of rot fills your nostrils as you pick your way through the broken remains that litter the floor. Evil lurks here.\nEach Hero must choose 3 different Skills and make the following tests in order: Skill 5+, Skill 6+, and Skill 6+ requiring at least 2 rolls of 6+ to succeed.\nFor each successful test: gain 15 XP and 1 starting Side Bag Token.\nFor each failed test: roll once on the Mutation chart.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Shredding",
    "description": "This Trait can be applied to all Beast Enemies during a Fight.\nBeast Combat Hits are +2 Damage each and ignore Armor.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Corrosive Ichor",
    "description": "This Trait can be applied to all Beast Enemies during a Fight.\nWhenever a Beast is killed (or takes at least 3 Wounds during an Attack), every Hero adjacent to it takes D6 Hits that do 2 Wounds each.\nXP: +5",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Unleashed",
    "description": "This Trait can be applied to all Beast Enemies during a Fight.\nBeasts gain +X Combat where X is the difference between its Initiative and the Target's Initiative (minimum +1). Example: Initiative 7 Beast vs. Initiative 4 Hero = +3 Combat.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Savage Ferocity",
    "description": "This Trait can be applied to all Beast Enemies during a Fight.\nBeasts gain +2 Initiative and all successful Melee To Hit rolls count as 2 Combat Hits each. To Hit rolls of 6+ count as 3 Combat Hits instead. Any ability triggered by a particular To Hit roll counts for all Combat Hits caused by that roll.",
    "source": "Challenge Pack 2"
   },
   {
    "item": "Unstoppable",
    "description": "This Trait can be applied to all Beast Enemies during a Fight.\nBeasts move through other models and ignore the first 3 Wounds they would take during each Hero's Attack.",
    "source": "Challenge Pack 2"
   }
  ]
 },
 {
  "category": "Spider Packs",
  "entries": [
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - Void Spiders and 2 Egg Sacks.",
    "source": "Void Spiders (Mines)"
   },
   {
    "item": "3 Peril Dice Void Spiders (Low)",
    "description": "3 Peril Dice Void Spiders",
    "source": "Void Spiders"
   },
   {
    "item": "3 Peril Dice+6 Void Spiders (Medium)",
    "description": "3 Peril Dice+6 Void Spiders",
    "source": "Void Spiders"
   },
   {
    "item": "2 Peril Dice+12 Void Spiders (High)",
    "description": "2 Peril Dice+12 Void Spiders",
    "source": "Void Spiders"
   },
   {
    "item": "Void Spiders and 2 Egg Sacks (Low)",
    "description": "2 Peril Dice Void Spiders and 2 Egg Sacks",
    "source": "Void Spiders"
   },
   {
    "item": "Void Spiders and D3+1 Egg Sacks (Medium)",
    "description": "3 Peril Dice Void Spiders and D3+1 Egg Sacks",
    "source": "Void Spiders"
   },
   {
    "item": "Void Spiders and D3+3 Egg Sacks (High)",
    "description": "4 Peril Dice Void Spiders and D3+3 Egg Sacks",
    "source": "Void Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Ancient Spiders and 2 Egg Sacks.",
    "source": "Ancient Spiders (Targa Plateau)"
   },
   {
    "item": "Ancient Spiders and Egg Sacks",
    "description": "1-2 Heroes: 2 Peril Dice Ancient Spiders and 1 Egg Sack\n3-4 Heroes: 3 Peril Dice and D3 Egg Sacks\n5-6 Heroes: 4 Peril Dice and D3+2 Egg Sacks",
    "source": "Ancient Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Bile Spiders and 2 Egg Sacks.",
    "source": "Bile Spiders (Belly of the Beast)"
   },
   {
    "item": "Bile Spiders and Egg Sacks",
    "description": "1-2 Heroes: Peril Die+3 Bile Spiders and 2 Egg Sacks\n3-4 Heroes: Peril Die+6 and D3+1 Egg Sacks\n5-6 Heroes: Peril Die+9 and D3+3 Egg Sacks",
    "source": "Bile Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Crab Spiders and 2 Egg Sacks.",
    "source": "Crab Spiders (Sunken City of Pharrox)"
   },
   {
    "item": "Crab Spiders",
    "description": "1-2 Heroes: Peril Die\n3-4 Heroes: 6\n5-6 Heroes: 2 Peril Dice\nA Crab Spider is a Void Spider with the following:\nDeep Sea Exoskeleton - Armor 4+.\nXP: +5",
    "source": "Crab Spiders"
   },
   {
    "item": "Crab Spiders and Egg Sacks",
    "description": "1-2 Heroes: 2 Peril Dice Crab Spiders and 2 Egg Sacks\n3-4 Heroes: 3 Peril Dice and D3+1 Egg Sacks\n5-6 Heroes: 4 Peril Dice and D3+3 Egg Sacks",
    "source": "Crab Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The trees and ground are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Nightshade Spiders and 2 Egg Sacks.",
    "source": "Nightshade Spiders (OtherWorld: Forest of the Dead)"
   },
   {
    "item": "Nightshade Spiders",
    "description": "1-2 Heroes: Peril Die\n3-4 Heroes: 6\n5-6 Heroes: 2 Peril Dice\nA Nightshade Spider is a Void Spider with the following:\nNightshade Toxin - Whenever a Hero rolls a 1 To Hit while adjacent to one or more Nightshade Spiders, they take D3 Wounds ignoring Defense and Armor.\nXP: +5",
    "source": "Nightshade Spiders"
   },
   {
    "item": "Nightshade Spiders and Egg Sacks",
    "description": "1-2 Heroes: Peril Die+3 Nightshade Spiders and 2 Egg Sacks\n3-4 Heroes: Peril Die+6 and D3+1 Egg Sacks\n5-6 Heroes: Peril Die+9 and D3+3 Egg Sacks",
    "source": "Nightshade Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Trench Spiders and 2 Egg Sacks.",
    "source": "Trench Spiders (Trederra)"
   },
   {
    "item": "Trench Spiders and Egg Sacks",
    "description": "1-2 Heroes: Peril Die+3 Trench Spiders and 2 Egg Sacks\n3-4 Heroes: Peril Die+6 and D3+1 Egg Sacks\n5-6 Heroes: Peril Die+9 and D3+3 Egg Sacks",
    "source": "Trench Spiders"
   },
   {
    "item": "Webbed Egg Sacks",
    "description": "The walls and floor are dotted with large, leathery egg sacks, covered in sticky webs. As you lean in close for a better look, the surface of the closest sack starts to deform and stretch; something is churning inside.\nCunning 6+ test\nSuccess: Gain 25 XP as you carefully step between the pulsing Egg Sacks.\nFail: Gain D3-1 Webbed markers as several of the egg sacks peel open with long spidery legs stretching out from within.\nThen... If half or more of the Heroes failed this test, Attack! - 2 Peril Dice Void Spiders and 2 Egg Sacks.",
    "source": "Spanish Spiders (Spanish Fort)"
   }
  ]
 },
 {
  "category": "Zombie Curse",
  "entries": [
   {
    "item": "Shambling Dead",
    "description": "Cunning AND Initiative are each reduced to Half (rounding up). Move is reduced by -2 (minimum 1).",
    "source": "Zombie Bite"
   },
   {
    "item": "Altered Form",
    "description": "Base Health is Doubled. Endurance (3) - no more than 3 Wounds from any single Hit. +2 Strength. Gains the Undead Keyword.",
    "source": "Zombie Bite"
   },
   {
    "item": "Rotting Body",
    "description": "At the start of each Adventure, roll D6 (no Grit). 1–2: Lose 1 Sanity permanently. 3: Lose 1 Health permanently. 4–6: No effect.",
    "source": "Zombie Bite"
   },
   {
    "item": "Zombie Hunger",
    "description": "Must make an Escape 3+ test to move away from other Heroes (roll once per turn for each Hero moved away from). If the test is failed, the Hero must move toward that Hero instead; the Hero takes 1 Hit that does a Bleeding marker instead of normal Damage.",
    "source": "Zombie Bite"
   }
  ]
 },
 {
  "category": "Wasteland Travel Hazards (D36)",
  "entries": [
   {
    "item": "11 Geldonian Crawler",
    "description": "Churning sand with its massive wheels, the gigantic rust crawler of the Geldonian Enclave belches black fumes from its exhaust ports. Sifting through the desert sands, it trundles slowly along, mining for spices and Life Water buried beneath the surface to sell to the highest bidder at the market ports of Cantarra Reach.\nMake a Lore 5+ test. If successful, cancel the next Travel Hazard without rolling for it. If failed, add an extra Travel Hazard to your journey.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "12 Ion Lightning",
    "description": "Lighting arcs down from the sky as ripples of intense heat rise from the burning dunes.\nEach Hero must roll a D6 for every Tech Token and Item they have. For each roll of 1, that Hero is struck by an electric discharge and must either discard a Tech Token or Item of their choice or roll once on the Injury Table.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "13 Alien Oasis",
    "description": "In the distance, you see a shimmering pool of cool water under a rocky overhang offering tempting shade.\nEach Hero may Recover 1 Grit and Heal D6 Wounds/Sanity Damage (any mix).",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "14 Dust River",
    "description": "A deep river of dust and sand flows through the canyon here, swept forward on a current of heated air.\nEach Hero must make a Luck 4+ test to ford the dust river without losing their footing. If failed, you are swept away and separated from the group! You are not affected by the remaining Travel Hazards rolled by the Posse. Instead, you must roll D3 more Travel Hazards that affect only you, as you continue traveling on your own to meet up with the rest of the group when you reach Town.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "15 Rock Mites",
    "description": "With a sickening chitter, a swarm of large, hard-shelled creatures scurry up from beneath the rocks to surround you!\nEach Hero must make a Strength 5+ test to overcome the Rock Mites. If successful, gain 15 XP and you escape to safety. If failed, they latch themselves onto you, and begin feeding! Take D6 Wounds, ignoring Defense, and make this test again until successful or KO'd.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "16 Dying Scavenger",
    "description": "Slumped against a chunk of wreckage, a dying scavenger tells you the location of his supply stash for the promise of a proper burial.\nYou may add 2 extra Travel Hazards to your journey to go out to the location of his stash on the way to Town. If you do, after completing the next 2 Travel Hazards, each Hero may choose one of the following to gain - Bandages, Whiskey, Spice, or D6 Scrap Tokens.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "21 Void Twister",
    "description": "A Void Twister sweeps across the desert landscape, creating a swirling storm of chaos all around you, and threatening to pull you off your feet!\nEvery Hero must make a Luck 5+ test. If successful, gain 10 XP and take 1 Corruption Hit. If failed, you are swept up in the twister and dashed on the jagged wreckage nearby! Take 2D6 Wounds, ignoring Defense and D3 Corruption Hits. Also, once you arrive in Town, 1 Random Building has been Destroyed by the Void Twister.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "22 Dark Stone Dust Storm",
    "description": "Without warning, a massive Dark Stone dust storm sweeps up over the dunes, engulfing you in its biting fury! Purple lightning arcs all around and it takes all of your strength to push through the abrasive onslaught and find shelter among some nearby wreckage.\nEvery Hero must make a Strength 5+ test to push their way through the storm. If successful, gain 20 XP and take D3 Corruption Hits. If failed, take D6 Hits and D6 Corruption Hits as you are battered by the Void-energized sandstorm.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "23 Dune Quake",
    "description": "The shifting sands open up into a gaping chasm before you as the ground all around trembles and collapses!\nEvery Hero must make an Agility 4+ test. If failed, you lose your footing and drop something into the chasm as you scramble away from the edge. You must discard 1 Item.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "24 Sinking Sand",
    "description": "Patches of sand here seem unstable, with no solid footing to be found. If you are not careful, you could find yourself pulled under in the sinking sand.\nEvery Hero may make a Cunning 5+ test. If successful, your keen eye spots something of value previously lost to the sinking sand - draw a Loot card. If failed, you stumble into an unstable patch and are pulled under! After a few moments, you claw your way back to the surface, but have lost something in the struggle. You must discard 1 Dark Stone, Tech, Scrap, Side Bag Token, or Item of your choice.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "25 Fire in the Sky",
    "description": "A blazing trail streaks across the sky in the distance as another ship is pulled down to the planet's surface!\nEvery Hero may make a Lore 5+ test. If successful, gain 10 XP and Recover a Grit.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "26 Valley of Bones",
    "description": "Crossing into a rocky valley, you discover that the cliff walls are lined with the bones of the dead, bleached white from years under the beating suns! Dark feelings of dread creep into your mind as you press forward.\nEvery Hero must make a Spirit 5+ test. If successful, gain 15 XP and you may heal D6 Sanity Damage. If failed, the angry spirits of the dead seem to close in all around you! Take 2D6 Horror Hits.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "31 Nest of Eggs",
    "description": "You've stumbled into a massive nest of large, reptilian looking eggs nestled into a rock formation. Chittering can be heard coming from a nearby cave.\nEach Hero must choose to either get out before you are noticed (make an Agility 4+ test) or grab an egg and run (make a Strength 6+ test)! If successful, gain 10 XP. If you grabbed an egg, take 1 Corruption Hit and you may sell the egg in Town for D6×$100. If failed, you are too slow and discovered in the nest! Ravaged by a massive Harkon Beast, take 3D6 Hits.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "32 Scavenger Trap",
    "description": "Stepping on a pressure plate beneath the sand, a series of junk bombs explode all around you!\nEach Hero takes D6 Wounds, ignoring Defense.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "33 Hive Town Raiders",
    "description": "Climbing a steep dune, you are nearly knocked over as two scrap wagons hurtle over the ridge, belching black smoke and showering you with sand as they spin circles around your posse!\nEach Hero is attacked by 4 Raiders from the Scrap Wagons. Make a Skill 4+ test (your choice of Skill) to overcome them. For each success, you defeat 1 Raider and gain 10 XP. For each Raider you do not defeat, discard one Side Bag Token, Dark Stone, or Item, stolen in the skirmish.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "34 Karn'uto Stampede",
    "description": "The ground shakes and the thunderous onslaught is deafening as a massive herd of wild Karn'uto stampede across the dunes around you!\nEach Hero must make a Strength 4+ test to keep their footing. If passed, gain 15 XP as you stare down the unruly herd. If failed, you are overrun and trampled! Roll once on the Injury chart, using 3D6 and discarding the lowest single die roll.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "35 Traitor's Road",
    "description": "Following a desert trail, you descend into a rocky valley. The cliff face here, on either side, is adorned with the hanging bodies of dead Scavengers, strung up to bake in the blistering sun. As you push forward, the bodies only grow in number.\nEach Hero must make a Spirit 6+ test. If successful, gain 25 XP. If failed, draw a Growing Dread card and immediately play it (ignore all references to Enemies, the Depth Track, and any other game elements that are only used during an Adventure - note that this means some cards may have no effect at all).",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "36 Nomad Merchant",
    "description": "Trekking through the desert wastes with a group of Karn'uto pack animals, a nomad merchant crosses your path and offers you the opportunity to view his wares. 'What are ya' buyin'?' he asks, in a raspy alien dialect.\nDraw 2 Blasted Wastes Artifact cards and 1 other Artifact card from a Random World. The Heroes may purchase any of these Artifacts for the listed value + D3×$100. If an Artifact has no listed value, treat its listed value as $0. Only one of each item is available, and if multiple Heroes want to purchase the same item, the Hero with the highest Lore gets first choice.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "41 Settlement Ruins",
    "description": "You come across the smoking ruins of a small settlement. It looks as though it was raided in the last few days. From the carnage here, there were no survivors.\nEach Hero loses 1 Grit. If you do not have a Grit to lose, instead take D3 Sanity Damage, ignoring Willpower.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "42 Mutant Warriors",
    "description": "Surrounded by a group of mutant scavengers, you have no choice but to give them what they want.\nEach Hero must discard D3 of the following (any mix) - Grit, Dark Stone, Scrap, Tech, or Side Bag Token, offered up to pay off the mutants.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "43 Polished Bones",
    "description": "The sand here is full of bones, bleached by the desert suns and polished to a sheen by the abrasive sand storms.\nEach Hero may draw a Scavenge card. Any Darkness or Growing Dread cards called for are drawn at the beginning of the next Adventure instead of immediately.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "44 Wrecked Scrap Wagons",
    "description": "You have stumbled onto the site of what must have been a high-speed skirmish between several Scrap Wagon mounted Warbands. Debris and bodies litter the area, still billowing oily black smoke and fumes.\nEach Hero can decide to pass it by without getting too close, or to sift through the aftermath to look for anything useful. If you search the wreckage, make a Luck 5+ test. If failed, lose 1 Health permanently, as you breathe in a lung full of toxic fumes that burn in your chest. If successful, roll a D6: 1–3 Salvage (pull Peril Die Tech Tokens from the wreckage), 4–5 Artifact (draw a Blasted Wastes Artifact card), 6 Survivor (find someone alive - gain +1 Max Grit).",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "45 Watchtower",
    "description": "A Rust Fort watchtower overlooks the valley ahead and you can see from the bodies strung up on posts surrounding it that they don't seem very friendly. You'll have to find another way around.\nThis adds an extra D3 Travel Hazards to your journey. If another Watchtower is rolled, instead every Hero loses all Grit they currently have as they sneak by undetected.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "46 Sleeping Under the Stars",
    "description": "As you drift off to sleep under the starry sky, your thoughts turn to the vastness of time and space, and all the horrors and wonders you have seen on your journeys.\nEach Hero may make a Lore 6+ test. For each 6+ rolled, gain +1 Health or +1 Sanity.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "51 Pit of Kar-Suul",
    "description": "A gaping pit stretches out before you in the desert floor, rings of teeth protruding from the rocky looking, circular rings that line its interior. Is this a natural formation of some sort, or a massive creature?!?\nEvery Hero must roll a D6 for each Corruption Point and Mutation they have. On the roll of 1 or 2, take an additional Corruption Point, ignoring Willpower.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "52 The Black Wall",
    "description": "Rising high up out of the desert dunes, this featureless black wall extends off as far as the eye can see in both directions. You'll have to go a different way.\nAdd one extra Travel Hazard to the journey for each Hero in the Posse. If The Black Wall is rolled a second time during the journey to Town, there is no way through, and the Heroes must proceed to the next Adventure without a Town visit.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "53 Fungus Farmers",
    "description": "You encounter a small group of Fungus Farmers on their way to a neighboring settlement to sell their wares.\nEach Hero may spend $50 to Heal D6 Health/Sanity (any mix). Also, when you arrive at the Barter Town that you are Traveling to, it automatically has a Mining Operation as one of its Locations.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "54 Buried Warden",
    "description": "Tripping over something hard, you look back to see a cascade of sand pouring away from the massive form of a Mk V Warden robot, rising up from under the dune! It's eyes flicker to life as it looks down at you with cold hate!\nEach Hero must choose to do one of the following:\n\nRun and Hide (Agility 5+ test): If successful, you take no damage as you hide and wait for the Warden to pass. If failed, take 2D6 Hits as you are blasted by the Warden's Pacifier Cannon.\n\nor\n\nOverpower as a Group (Strength 5+ test): If the total number of successes from Heroes making this test is equal to or greater than the total number of Heroes in the Posse, you overpower the Warden and shut it down - each Hero that made this test gains 25 XP. If failed, each Hero that made this test takes D6 Wounds, ignoring Defense.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "55 Hydro-Collector",
    "description": "You come across a tall, ramshackle machine, with large wind turbines rooted in a rocky outcropping. It seems to be pulling moisture from the air and condensing it into a reservoir inside. There's no sign of who built or maintains it though.\nEach Hero may take a refreshing drink from the collected water, Recovering 1 Grit. If you do, you also take 1 Corruption Point, ignoring Willpower, on the D6 roll of 1 (Grit may not be used for this roll).",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "56 Shimmering Mirage",
    "description": "The heat coming off the sand shimmers in the distance, and shapes of far off places and things begin to take form in the light. Is there really something there?\nChoose a number between 1 and 6, then roll 3 dice. For each die that rolled your chosen number, you may draw a Loot card (no extra Loot for the World effect). If none of the dice rolled your chosen number, you shake off the illusion and begin to realize just how dehydrated you really are! Take D6 Wounds and D6 Sanity Damage, ignoring Defense/Willpower and Armor.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "61 Acid River",
    "description": "The twin suns are low on the horizon as you pass through the rocky cliffs and sandy canyons. With night setting in, the boiling acid river at the base of the valley begins to churn and release toxic mist into the air, filling the region with a deadly fume.\nEvery Hero immediately takes 2 Hits that do 2 Wounds each. For the rest of this Traveling journey, every Hero takes 1 Hit that does 2 Wounds before each remaining Travel Hazard rolled.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "62 Void Hound Attack",
    "description": "A pack of vicious Void Hounds have been tracking your posse for days and have found the opportunity to strike!\nEach Hero must make a Cunning 5+ test to outwit the Hounds or a Strength 5+ test to overpower them. If passed, gain 25 XP. If failed, you are ravaged by the creatures! Roll a D6 for every Clothing Item you have (not including your Personal Item). On the roll of 1 or 2 it is torn apart and destroyed by the savage attack.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "63 Blinking Beacon",
    "description": "A blinking light buried in the sand draws your attention, and you hear a rumbling roar in the distance.\nYou must make a Cunning 5+ test to find and shut off the beacon before it attracts something terrible from beneath the sand. If successful, gain 20 XP. If failed, you're too late! A massive desert Burrower erupts beneath you, scattering the posse and attacking your mounts! Every Hero must roll a D6 for any Transport they have. On the roll of 1 or 2, it is devoured by the beast (discarded)!",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "64 Offering to the Great Kraken",
    "description": "On a rocky outcropping atop the cliff wall, an alien woman stands, tied to a rusty post; her tattered and flowing clothes blowing in the wind! She seems to be captive, placed as a sacrificial offering of some sort. In the distance, you hear a savage roar as the ground trembles!\nEach Hero must decide to push on (no effect) or climb the cliff to try and free the captive! If you climb the cliff, make an Agility 6+ test. If the total number of successes for all Heroes is 3 or more, you reach the captive and free her! Each Hero that made the test may draw 2 Loot cards (no extra for the World ability). If not, a nightmarishly massive Sand Kraken emerges and eats the captive, knocking the Heroes off the cliff! Each Hero that made the test must roll once on the Injury Table.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "65 Refugee Camp",
    "description": "Tattered tents and malnourished Karn'uto beasts fill the small valley as you pick your way through a refugee camp of survivors from a Barter Town overrun by raiders.\nEach Hero may discard any number of Side Bag or Tech Tokens to remove 1 Corruption Point each.",
    "source": "Blasted Wastes and The Canyons"
   },
   {
    "item": "66 Desert Traveler",
    "description": "Late at night, while the others are sleeping, a shadowy figure approaches your camp site. In a hushed whisper, he speaks to you from the shadows.\nYou may either wake the others (no further effect as he disappears into the night), or listen to what he has to say. Make a Spirit 6+ test. If successful, gain +1 Sanity. If failed, take D6 Corruption Points, ignoring Willpower.",
    "source": "Blasted Wastes and The Canyons"
   }
  ]
 },
 {
  "category": "Personal Items",
  "entries": [
   {
    "item": "Shackles",
    "description": "+1 Strength.\nOnce per Adventure, cancel and Re-draw an Exploration Token.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Personal Journal",
    "description": "+1 Spirit, +1 Lore.\nGain 50 XP at the end of every Adventure.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Worn Eye Patch",
    "description": "+1 Cunning.\nOnce per Adventure, Recover Grit up to your Max Grit.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Locket",
    "description": "+1 Spirit.\nAdd +1 to all of your Catch Your Breath rolls.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Pocket Watch",
    "description": "+1 Initiative.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Weathered Poncho",
    "description": "+4 Health.\nIgnore Weather effects.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Ace of Spades",
    "description": "+1 Luck.\nYou may roll one extra die for Scavenge tests.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Cigarette",
    "description": "Recover 1 Grit any time you draw one or more Loot or Scavenge cards.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Ancient Coin",
    "description": "+1 Lore.\nOnce per Adventure, Fully Heal your Health.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Adventure Boots",
    "description": "+1 Agility, +1 Move.",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Hand Mirror",
    "description": "+4 Sanity.\n'Voices in the Dark' now only does D3 Hits to you (instead of D6).",
    "source": "Every new Hero draws 1"
   },
   {
    "item": "Tribal Tattoos",
    "description": "+1 Strength.\nYou always get Defense rolls, even against Hits that would normally ignore Defense.",
    "source": "Every new Hero draws 1"
   }
  ]
 }
];

// Traits and pack Encounters come from the data the fight and Explore use, so
// the library always shows the same card.
const lineOf = (r) => (typeof r === 'string' ? r : r.plain || `${r.action}: ${r.text}`);
const packText = (c) => [c.flavor, ...(c.rules || []).map(lineOf), ...(c.choices || []).map((x) => `${x.label}: ${x.effects.join(' ')}`)].filter(Boolean).join('\n');
const live = [
  ...Object.entries(ENEMY_TRAITS).map(([name, d]) => ['Enemy Traits: ' + name, d.cards.map((c) => [c.name, [c.text, traitReward(c)], name])]),
  ...Object.entries(PACK_TRAITS).map(([name, d]) => ['Enemy Packs: ' + d.label, d.cards.map((c) => [c.name, [c.text, traitReward(c)], name])]),
  ['Enemy Traits: Special', OTHER_TRAITS.map((c) => [c.name, [c.text, traitReward(c)], 'Any Enemy'])],
  ['Big Score: Encounters', BIG_SCORE_ENCOUNTERS.map((c) => [c.name, [packText(c)], 'The Next Big Score'])],
  ['Heroic Efforts', HEROIC_EFFORTS.map((c) => [c.name, [c.when, c.text, c.copies > 1 ? `${c.copies} copies` : ''], 'Heroic Defenders'])],
  ['Ally Specialties', ALLY_SPECIALTIES.map((c) => [c.name, [...c.rules.map(([n, t]) => `${n}: ${t}`), `${c.cost < 0 ? '-' : '+'}$${Math.abs(c.cost)}`, c.needs ? `Requires a ${c.needs} Hero` : ''], ALLY_CARDS[c.card].name])],
  ['One Shot: Loot', ONE_SHOT_LOOT.map((c) => [c.name, [c.effect, '25 XP'], 'One Shot Card Set'])],
  ['One Shot: Scavenge', ONE_SHOT_SCAVENGE.filter((c) => c.id !== 'one_shot_scavenge_nothing_here_2').map((c) => [c.name, [c.flavor, c.effect], 'One Shot Card Set'])],
  ['One Shot: Bonus Upgrades', ONE_SHOT_CARDS.map((c) => [c.name, [c.effects.join(' '), priceText(c.price)], 'One Shot Card Set'])],
  ['Shadow Magik', SHADOW_MAGIK.map((c) => [c.name, [packText(c)], 'Hellfire Witch and other Cynder Spellcasters'])],
  ['Serpent Magik', SERPENT_MAGIK.map((c) => [c.name, [packText(c), 'Mastery: ' + c.mastery], 'Serpentmen Shaman'])],
  ["Deadman's Shots", DEADMANS_SHOTS.map((c) => [c.name, [packText(c)], 'The Undead Gunslinger'])],
  ...PACK_DECKS.map((d) => [d.name, d.cards.map((c) => [c.name, [packText(c), c.mastery ? 'Brutal: ' + c.mastery : ''], { codex: 'Targa Librarian', titan: 'Thunderforged Titan' }[d.id] || 'MkIIs Scout Tank'])]),
  ['Rules cards', RULES_CARDS.map((c) => [c.name, c.text, 'Rules'])],
  ['Justice Encounters', JUSTICE_ENCOUNTERS.map((c) => [c.name, [packText(c)], 'Long Arm of the Law'])],
];
for (const [category, cards] of live) {
  const entries = cards.map(([item, text, source]) => ({ item, description: text.filter(Boolean).join('\n'), source }));
  const old = REFERENCE_DECKS.find((d) => d.category === category);
  if (old) old.entries = entries; else REFERENCE_DECKS.push({ category, entries });
}
// Printed as Justice Encounters, not Warrants.
REFERENCE_DECKS.splice(REFERENCE_DECKS.findIndex((d) => d.category === 'Warrants: Encounters'), 1);
