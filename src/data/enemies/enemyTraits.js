import { completeTraits } from './traitStats.js';
import { FEUDAL_GANGS, FORTRESS_TRAITS } from './fortressCards.js';
// Enemy Trait cards, read off the physical cards in May 2026.
// When an Enemy group appears, roll a D6: on 1-3 (4+ for some) it gets one Random Trait.
// Pack decks are drawn on 4-6 instead. Look them up with traitDeckFor().
// XP, Bounty and number changes are in traitStats.js. Proofread against the December 2026 scans.
export const ENEMY_TRAITS = {
  "Harbinger": {
    "cards": [
      {
        "name": "Lashing Tail",
        "text": "The Harbinger has double its base Health.\n\nAt the start of its Activation each turn, the Harbinger does 1 Hit to a Random Hero within 3 spaces, lashing out with its tail! This Hit does 2D6 Damage."
      },
      {
        "name": "Screeching Roar",
        "text": "The Harbinger has double its base Health.\n\nEach time the Hold Back the Darkness roll is failed, the Harbinger roars, giving all Enemies +2 Damage on their Attacks and all Heroes -2 Damage on their Attacks, until the end of the turn."
      },
      {
        "name": "Blistering Touch",
        "text": "The Harbinger has double its base Health.\n\nHarbinger To Hit rolls of 6+ also add D3 Burning markers to the target.\n\nAny Hero that starts their Activation adjacent to the Harbinger must pass an Agility 5+ test or take 3 Hits that do 2 Damage each."
      },
      {
        "name": "Blasphemous Name",
        "text": "The Harbinger has triple its base Health.\n\nThe Harbinger gains Combat equal to its Target's current Spirit Skill, and prioritizes Targets that are Keyword Holy."
      },
      {
        "name": "Bringer of Armageddon",
        "text": "The Harbinger has double its base Health, and gains Keywords Cynder and Ancient.\n\nSpellcaster - At the start of its Activation each turn, casts a Spell from the Shadow Magik deck (or the Default Spell on the back of the Shadow Magik Reference card)."
      }
    ]
  },
  "HellBats": {
    "cards": [
      {
        "name": "Human Faces",
        "text": "Any Hero starting their Activation adjacent to one or more HellBats takes 1 Corruption Hit as the Human Faces speak to you in dark whispers."
      },
      {
        "name": "Spits Burning Bile",
        "text": "HellBats gain the Assault Special Rule as well as the following Ranged Attack using Ranged To Hit 5+.\n\nBurning Bile - Ranged Attack: Range 3, Shots 1, Damage *\n*A Hero that fails their Defense roll against this Hit gains a Bleeding marker."
      },
      {
        "name": "Flooding Swarm",
        "text": "At the end of each Fight round, if there are any Enemies still on the board, add D3+1 Ambushing HellBats to the Fight (or Peril Die if 5 or 6 Heroes).\n\nAny HellBat models that cannot be placed each do 2 Horror Hits to every Hero (instead of gaining Elite abilities)."
      },
      {
        "name": "Corpse Nesting",
        "text": "These HellBats come into play with D3 Corpse Pile Enemies.\n\nWhenever these Corpse Piles successfully roll to Spawn a Hungry Dead, instead it Spawns D3 HellBats.\n\nIf one or more HellBats cannot be placed for this, move the Darkness forward 1 space on the Depth Track instead."
      }
    ]
  },
  "Hungry Dead": {
    "cards": [
      {
        "name": "Grave Weapons",
        "text": "Hungry Dead are +1 Combat and their Melee To Hit rolls of 6+ now do double the normal Damage."
      },
      {
        "name": "Zombie Plague",
        "text": "Hungry Dead Melee To Hit rolls of 6+ now add a Bleeding marker to the Hero, in addition to the normal Damage, if not defended.\n\nAny Hero that has 1 or more Bleeding markers at the end of the Fight must roll a D6 for each. On the roll of 1 or 2, that Hero gains a Zombie Bite card."
      },
      {
        "name": "Corrupting Gore",
        "text": "Any time a Hero kills an adjacent Hungry Dead model, that Hero is splattered with disease-ridden gore, taking 1 Corruption Hit."
      },
      {
        "name": "Unstoppable",
        "text": "Hungry Dead are +1 Health and Tough (Immune to Critical Hits).\n\nIn addition, Corpse Piles have double their normal Health.\n\nXP bonus applies to both Corpse Piles and Hungry Dead."
      },
      {
        "name": "Clawing Horde",
        "text": "Hungry Dead are +1 Health.\n\nHungry Dead are +1 Combat for every other Undead model adjacent to the target."
      }
    ]
  },
  "Goliath": {
    "cards": [
      {
        "name": "From Beyond the Stars",
        "text": "The Goliath has double its base Health, and gains Keywords Ancient and Alien.\n\nAny time the Goliath does 6 or more Wounds to a Hero during its Activation, that Hero must discard an Item, Side Bag Token, or Dark Stone, consumed by the rampaging creature! It then Heals D6 Wounds (or Peril Die Wounds if it was a Dark Stone or had a Dark Stone Icon).",
        "xp": "+5"
      },
      {
        "name": "Feeds on Memories",
        "text": "The Goliath has double its base Health.\n\nGains extra Combat with its Flailing Tentacles, against each Hero within range, equal to that Hero's current Lore Skill."
      },
      {
        "name": "Unstoppable Mass",
        "text": "The Goliath has double its base Health.\n\nChanges Targets each turn and prioritizes Targets by who has the highest current Health.\n\nEndurance (3) - This Enemy cannot take more than 3 Wounds from any single Hit (extra Damage is wasted)."
      },
      {
        "name": "Hulking Alien Form",
        "text": "The Goliath has triple its base Health, and is Keyword Alien.\n\nGains extra Combat with its Flailing Tentacles, against each Hero within range, equal to the total number of Heroes in the Hero Posse."
      },
      {
        "name": "Plunging Tentacle Arms",
        "text": "The Goliath has double its base Health.\n\nAt the start of each turn (after the first turn of the Fight), if there are no Tentacle Enemies on the board, place 2 Tentacles as an Ambush. These Tentacles represent the arms of the Goliath bursting through the ground to reach the Heroes!\n\nWhen a Tentacle is killed, remove it and collect XP as normal, but also add Wound markers to the Goliath equal to the Tentacle's base Health.\n\nWhenever the Goliath moves, remove all Tentacles from the board, discarding any Wound markers they had on them. If the Goliath is killed, remove all Tentacles as well."
      }
    ]
  },
  "Slashers": {
    "cards": [
      {
        "name": "Feasting on Flesh",
        "text": "Slashers have double their base Health and double their base Combat."
      },
      {
        "name": "Soulless Black Eyes",
        "text": "Horror Hits caused by Slashers now do 2 Sanity Damage each. Slashers are +2 Health."
      },
      {
        "name": "Feeding Mandibles",
        "text": "Whenever a Hero takes one or more Wounds from Slasher Combat Hits, they must also discard 1 Dark Stone or take an extra D3 Wounds, ignoring Defense and Armor."
      },
      {
        "name": "Serrated Claws",
        "text": "Slashers are +2 Health.\n\nSlasher Combat Hits now use the D8 for Damage and ignore Armor."
      },
      {
        "name": "Void Parasites",
        "text": "Slashers gain Keyword Void.\n\nWhen a Slasher is killed by a Hero, leave it in place on the board. At the end of that Hero's Activation, that Slasher immediately Activates outside of the normal Initiative order, Re-targeting, moving, and Attacking using double its normal Combat value as it unleashes a final fury in death. It is then removed from play."
      },
      {
        "name": "Enraged by Light",
        "text": "While on the same Map Tile as the Hero with the Light Source, Slashers are +2 Combat.\n\nAt the start of its Activation, if a Slasher is within 2 spaces of the Hero with the Light Source, it will change to target that Hero."
      }
    ]
  },
  "Order of the Crimson Hand": {
    "cards": [
      {
        "name": "Acolytes of the Black",
        "text": "Any turn in which the Hold Back the Darkness roll is failed, the Crimson Hand get an extra Activation (Move, Attack, etc.) at Initiative 8, as well as at their normal Initiative level."
      },
      {
        "name": "Ritual Mutation",
        "text": "Roll once on the Mutation Chart (normally only for Heroes), and apply the result to all Crimson Hand models.\n\nIgnore any reference to Sanity and Corruption. If Chest Portal is rolled, it is only triggered once for the whole Enemy Group, when 11 or 12 is rolled to Hold Back the Darkness."
      },
      {
        "name": "Relic Raiders",
        "text": "Any time a Hero takes 5 or more Wounds from Crimson Hand Combat Hits during the turn, roll a D6. On the roll of 1 or 2, the Crimson Hand steal the Hero's highest Gold value Artifact (discard, and transfer to the Crimson Hand). This immediately counts as an extra Artifact for their Sacred Artifact ability.",
        "xp": "+5 Per Artifact currently in their possession"
      },
      {
        "name": "New Recruits",
        "text": "Crimson Hand lose the Sacred Artifact Ability, are reduced to Range To Hit 5+, and are only Damage 2 for Melee Attacks.\n\nThey are, however, Double their base Health, and gain +2 Damage for each Wound instead, for their Zealot Ability."
      },
      {
        "name": "Infiltration",
        "text": "Always attacks from Ambush.\n\nIn the first turn of a Fight, gains +1 Shot with their Cult Rifles for each Hero in the Posse that has Cunning 2 or lower.",
        "xp": "+5"
      }
    ]
  },
  "Void Spiders": {
    "cards": [
      {
        "name": "Spitting Venom",
        "text": "Burning Venom - Void Spiders use the Standard Ability Assault and are Ranged To Hit 4+.\n\nRanged Attack: Range 2, Shots 1, Damage D6, Ignores Armor."
      },
      {
        "name": "Razor Sharp Jaws",
        "text": "Void Spider To Hit rolls of 6+ now cause a Bleeding marker in addition to the normal Damage."
      },
      {
        "name": "Feeding Frenzy",
        "text": "Void Spider Combat Hits are +1 Damage for each other Void Spider adjacent to the Target."
      },
      {
        "name": "Indestructible Carapace",
        "text": "Defense 4+\n-2 Move\n-1 Initiative"
      },
      {
        "name": "Egg Layers",
        "text": "Void Spider To Hit rolls of 6+ now also cause 1 Corruption Hit.\n\nInfected by Egg Sacks - Until the end of the Adventure, any time a Hero rolls on the Mutation Chart, that Hero also takes 2D6 Wounds, ignoring Defense and Armor, and triggers an Ambush Attack! Void Spiders, as they burst out of the unsuspecting host!"
      }
    ]
  },
  "Feral Vampires": {
    "cards": [
      {
        "name": "Light Sensitive",
        "text": "Gains +2 Combat when attacking the Hero with the Lantern.\n-1 Defense while adjacent to the Hero with the Lantern.\nAt the start of the Vampire Activation each turn, roll a D6 for each Vampire within its Move distance and with a clear path to the Lantern Hero. On the roll of 5 or 6, that Vampire changes to target the Lantern Hero this turn."
      },
      {
        "name": "Chilling Touch",
        "text": "Any time a Hero takes 1 or more Wounds from a Vampire, they also take 2 Horror Hits that do 2 Sanity Damage each."
      },
      {
        "name": "Wall Scurrying",
        "text": "Always attacks from Ambush.\n\nMoves through other models and changes targets each turn.\n\nImmune to Critical Hits unless adjacent to the attacker.\n\n+2 Move, -1 Combat"
      },
      {
        "name": "Soul Siphoning",
        "text": "Gains +2 Combat when attacking any Holy or Traveler Hero (or +3 if both).\n\nAt the end of each turn, Heroes take 1 Horror Hit for each Wound currently on every Vampire Enemy adjacent to them."
      },
      {
        "name": "Blood Frenzied",
        "text": "Prioritizes targets by who has the most Wounds (highest to lowest).\n\nGains +1 Damage on Combat Hits for every 2 Wounds the target Hero had at the start of the Vampire's Activation. Vampire To Hit rolls of 6+ add a Bleeding marker to the target."
      }
    ]
  },
  "Werewolf Feral Kin": {
    "cards": [
      {
        "name": "Battle Lust",
        "text": "At the end of each turn, Heals Wounds equal to the number of Blood Spatter spaces the Darkness has passed on the Depth Track (including the current space).\n\nHero Critical Hits do +2 Damage against the Werewolf Feral Kin."
      },
      {
        "name": "The Smell of Fear",
        "text": "Prioritizes targets by who currently has the most Sanity Damage (highest to lowest).\n\nGains +1 Damage on Combat Hits for every 2 Sanity Damage the target Hero had at the start of the Werewolf Activation."
      },
      {
        "name": "Pack Hunters",
        "text": "When selecting targets, ignores whether or not the target already has a Werewolf Feral Kin targeting it (may double up, etc).\n\nGains +1 Combat and +1 Defense for each other adjacent Werewolf Feral Kin.",
        "xp": "+5"
      },
      {
        "name": "Leaping",
        "text": "Moves through other models.\n\nWhen moving to attack, only moves the shortest distance possible to reach the target.\n\nAfter moving at least 1 space to reach a target, gains +1 Damage on all of its Combat Hits for each unspent point of its move remaining.",
        "xp": "+5"
      },
      {
        "name": "Runic Charms",
        "text": "+2 Defense\n\nGains an additional +2 Defense and is Immune to Critical Hits from any Attack made using an Item that has one or more Holy icons.\n\nAlso, ignores all of the effects of any Sermon or Spell on the D6 roll of 5 or 6.",
        "xp": "+10"
      }
    ]
  },
  "The Lost Army": {
    "cards": [
      {
        "name": "Regimental Honors",
        "text": "One of the Lost Army models is upgraded to being the Lost Army Banner Bearer, gaining the modifiers listed on the Lost Army Banner Reference Card."
      },
      {
        "name": "Burning Hatred",
        "text": "At the start of their Activation, every Lost Army model in Formation will move 1 space forward toward the Hero with the Lantern as a Free Move. These models must still stay in Formation.\n\nAny Hero that starts their Activation on the same Map Tile with one or more Lost Army models takes 2 Horror Hits."
      },
      {
        "name": "Sappers",
        "text": "-1 Initiative, +1 Health\n\nIf any Explosive lands in the same or adjacent space to a Lost Army model, roll a D6. On the roll of 4+, they pick it up and throw it back! Target the original throwing model and roll the Ranged To Hit for the Lost Army soldier. If missed, Bounces as normal."
      },
      {
        "name": "Battle Hardened",
        "text": "+2 Health\n\nGains +1 Combat for each other Lost Army model adjacent (max +3)."
      },
      {
        "name": "Pillagers",
        "text": "If there is a Hero within their Move distance, will always move to Attack with Melee instead of firing its Hell Musket Volley.\n\nAny Hero that takes one or more Wounds from Combat Hits during the Lost Army's Activation must also discard $100, 1 Dark Stone, or 1 Side Bag Token."
      }
    ]
  },
  "Hellfire Succubi": {
    "cards": [
      {
        "name": "Magma Kiss",
        "text": "Hellfire Succubi To Hit rolls of 6+ add a Burning Marker to the Hero if the Defense roll is failed (in addition to the normal Damage)."
      },
      {
        "name": "Pit Dwellers",
        "text": "Prioritizes targets by who currently has the most Corruption Points (highest to lowest).\n\nGains +1 Damage on Combat Hits for every Corruption Point the target Hero has, and +2 Damage for each Mutation the target has."
      },
      {
        "name": "Charred",
        "text": "Heroes take 1 Wound/Sanity Damage (your Choice), ignoring Defense/Willpower, for every Hit they assign to an adjacent Hellfire Succubi.",
        "xp": "+5"
      },
      {
        "name": "Born of Flesh",
        "text": "The Hellfire Succubi lose their Hellfire Demons ability and are reduced to Melee To Hit 4+.\n\nHeroes are -1 on any To Hit rolls they assign to a Hellfire Succubi (if the roll would no longer Hit, it may not be assigned to them). Rolls of 6+ still count as a Critical Hit."
      },
      {
        "name": "Belian Coven",
        "text": "Hellfire Succubi gain Armor 5+ against all Damage done by a Holy or Magik Hero (including Sermons and Spells).\n\nAt the start of each turn, roll a D6. On the roll of 1, 2, or 3, draw a Shadow Magik Spell card to be cast by a Random Hellfire Succubi model.",
        "xp": "+5"
      }
    ]
  },
  "Shaman": {
    "cards": [
      {
        "name": "Hex Bag",
        "text": "All of the Shaman's Combat Hits are now considered to be Hex Hits (the Hero must use Willpower to prevent the Wounds, rather than Defense)."
      },
      {
        "name": "Juju Wand",
        "text": "All of the Shaman's Spells are now cast at Mastery level. If already at Mastery level, the Shaman casts an extra spell when casting instead."
      },
      {
        "name": "Ven'issa Rattle",
        "text": "The Shaman gains: Terror (2) - Any Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.\n\n(This replaces any Fear the Shaman may already have)."
      },
      {
        "name": "Tribal Voodoo Doll",
        "text": "At the start of each turn, select a Random Hero. That Hero is reduced to Defense and Willpower 5+ until the end of the turn (unless already worse)."
      },
      {
        "name": "Serpent Tribal Tattoos",
        "text": "The Shaman gains: Tough - Immune to Critical Hits.\n\n(This Juju Trinket may not be knocked away)."
      }
    ]
  },
  "The Ancient One": {
    "cards": [
      {
        "name": "Dreaded Return",
        "text": "As Old as Time Itself - The Ancient One has +3 Health for each Growing Dread card in the Stack or Discard pile."
      },
      {
        "name": "Cosmic Cleansing",
        "text": "Extermination Agenda - The Ancient One is +1 Combat for every 2 Heroes in the Posse.\n\nEnd of Mission:\nReward - +100 XP and all Heroes may remove one Mutation, Injury, Curse, or Parasite.\nFailure - Each Hero gains 1 Mutation that cannot be healed or removed in Town."
      },
      {
        "name": "Wrath of the Gods",
        "text": "What Price Wisdom - Heroes take +X Damage from the Ancient One's Combat Hits, where X is equal to their Hero Level.\n\nEnd of Mission:\nReward - All Heroes gain D3 Health, emboldened by their victory.\nFailure - Each Hero loses D3 Health permanently."
      },
      {
        "name": "Return What You Have Stolen",
        "text": "Treasures Beyond Time - During this Fight, all Heroes take an extra +1 Damage from the Ancient One's Combat Hits for each Artifact (from any World) they are currently carrying.\n\nEnd of Mission:\nReward - Each Hero may draw a Mine Artifact.\nFailure - Each Hero must discard their highest $ value Artifact."
      },
      {
        "name": "Ancient Enemies",
        "text": "The Doom of Mankind - While the Ancient One is in play, at the start of each turn, roll a D6. On the roll of 1, 2, or 3, draw a Darkness card."
      }
    ]
  },
  "Night Terrors": {
    "cards": [
      {
        "name": "Terror from the Shadows",
        "text": "Night Terrors always enter play from Ambush.\n\nEndurance (3) - May not take more than 3 Wounds from any single Hit. Extra Damage is wasted."
      },
      {
        "name": "Rocky Skin",
        "text": "Night Terrors have +3 Health and Tough (Immune to Critical Hits)."
      },
      {
        "name": "Death in the Dark",
        "text": "Night Terrors Re-Target each turn, and prioritize their target based on Heroes that are furthest from the Light Source.\n\nWhile NOT on the same Map Tile as the Heroes' Light Source, a Night Terror is +1 on all of its To Hit rolls."
      },
      {
        "name": "Stolen in the Night",
        "text": "When the Night Terrors are placed on the board, also put D3 KO'd Hero markers at the back of the Map Tile for each Night Terror. These markers represent Stolen Victims and may not be interacted with in any way.\n\nNight Terrors are +1 Health for each of these Stolen Victim markers in play, and +1 Combat for every 2 Stolen Victim markers in play.\n\nAt the end of the Fight, every Hero gains +10 XP for each Stolen Victim marker, and the markers are removed."
      },
      {
        "name": "Glowing Eyes",
        "text": "At the start of each turn, if there are one or more Night Terrors on the board, they shift reality, making nightmares manifest!\n\nThis turn, all models are Activated in reverse Initiative order, from lowest to highest (starting with Initiative 0, then 1, then 2, etc).\n\nAll Enemies with Defense 4 or less are considered to have Tough (Immune to Critical Hits) until they Activate each turn."
      }
    ]
  },
  "Tentacles": {
    "cards": [
      {
        "name": "Constricting Grip",
        "text": "At the start of a Hero's Activation, they take D3 Wounds, ignoring Defense and Armor, for each adjacent Tentacle that is targeting them."
      },
      {
        "name": "Bursting Mass",
        "text": "Tentacles always enter play from Ambush.\n\nAs long as one or more Tentacles is on the board, at the end of each turn, roll a D6. On the roll of 1 or 2, add that many new Tentacles into play.\n\nWhen new Tentacles are added like this, all Tentacles count as Ambushing in the following turn."
      },
      {
        "name": "Grinding Suckers",
        "text": "Whenever a Tentacle causes a Smash Hit on a Hero, that Hero also gains a Stunned marker at the end of the Attack."
      },
      {
        "name": "Pulling into the Void",
        "text": "Select a Random open Doorway or End Cap on the Map Tile where the Tentacles are placed (if none, select the closest one on an adjacent Map Tile) and place a Gate End Cap there. This Void Gate may not be entered or looked through as it leads directly into the Void.\n\nAt the end of each turn, every Tentacle adjacent to its target Hero moves D3 Spaces along the shortest path to the Void Gate, also dragging the Hero into each space that it leaves (if more than 1, use closest Tentacle to the Gate). If the Tentacle ever moves into the Void Gate (off the board), the Hero is KO'd by Sanity and left in one of the two Gate spaces. At the end of the Fight, remove the Void Gate."
      },
      {
        "name": "Acid Ichor",
        "text": "Tentacles have +2 Initiative.\n\nWhenever a Tentacle is killed, every Hero adjacent to it immediately gains a Bleeding marker."
      }
    ]
  }
};

export const PACK_TRAITS = {
  "Serpentmen": {
    "label": "Tribal Pack",
    "on": "4-6",
    "cards": [
      {
        "name": "Diamond Scale Tribe",
        "text": "Fierce Warriors - +1 Combat\nFormation - Immune to Critical Hits while adjacent to another Serpentmen model."
      },
      {
        "name": "Yellow Tail Tribe",
        "text": "No extra bonus."
      },
      {
        "name": "Striking Shadow Tribe",
        "text": "Stealth Strike - Always attacks from Ambush.\n\nFast Slither - +2 Move and +1 Initiative."
      },
      {
        "name": "King Moccasin Tribe",
        "text": "Heavy Scales - +2 Health but -1 Initiative.\n\nBrute Force - Serpentmen Melee To Hit rolls of 6 ignore Defense."
      },
      {
        "name": "Bloodbane Tribe",
        "text": "Vicious Attacks - Serpentmen Combat Hits are +1 Damage.\n\nDeadly Venom - While this Serpentmen Tribe card is in play, all Poison Markers do wounds on 1, 2, or 3 instead."
      }
    ]
  },
  "Bandits": {
    "label": "Infamous Bandit Gangs",
    "on": "4-6",
    "cards": [
      {
        "name": "Brimstone Devils",
        "text": "Demon Bullets - All Brimstone Devil Ranged To Hit rolls of 1 cause 1 Corruption Hit to the target.\n\nPossessed - +2 Health, immune to Critical Hits, never uses Cover, and they have the Keyword Demon."
      },
      {
        "name": "Fallen Angels",
        "text": "Dirty Fighting - All of their Hits are +1 Damage.\n\nWild Cards - Once per Attack, re-roll all missed To Hit rolls.\n\nHard Life - +1 Defense and -1 Health."
      },
      {
        "name": "El Tejon's Desperados",
        "text": "Tenacious - These Bandits have double normal Health.\n\nTrain Robbers - Always Attacks starting in Ambush."
      },
      {
        "name": "Deathdealers",
        "text": "Bandit Rifles - Bandit Pistols are replaced with Bandit Rifles.\nRange 12, Shots 2, Damage 4 (Brutal: Shots 3)\n\nSnipers - Ranged To Hit 3+. Any ability that would improve their To Hit instead gives them +1 Shot with their Bandit Rifles."
      },
      {
        "name": "The Hitchcock Gang",
        "text": "Hit Fast - +1 Move and +1 Initiative.\n\nDynamite - When about to make a Ranged Attack, roll a D6. On the roll of 5 or 6, throws Dynamite instead. Place a Dynamite Token in the Target's space and roll To Hit. This works like normal Dynamite in every way (for Bounce, etc)."
      }
    ]
  },
  "Undead Outlaws": {
    "label": "Infamous Undead Outlaws",
    "on": "4-6",
    "cards": [
      {
        "name": "The Lost Marshals",
        "text": "Rusty Shotguns - Twin Irons are replaced with Rusty Shotguns: Range 5, Shots 1, Damage 5. Uses the D8 To Hit.\n\nTarnished Tin - All Lost Marshals are +1 Shot for each Wound it currently has.",
        "xp": "+10 (+5 more if Law)"
      },
      {
        "name": "The McMillan Boys",
        "text": "Bloated Bodies - +2 Health\n\nBrain Hungry - +2 Move and +1 Combat. Shootout ability is replaced with Assault, but their Twin Irons are reduced to only Shots 2 (or Shots 3 if Brutal).",
        "xp": "+15"
      },
      {
        "name": "Tuco Vaca's Border Raiders",
        "text": "Dynamite - When about to make a Ranged Attack, roll a D6. On the roll of 5 or 6, throws Dynamite instead. Place a Dynamite Token in the Target's space and roll To Hit. This works like normal Dynamite in every way (for Bounce, etc).\n\nRaspy Cackling - Explosives (such as Dynamite) only reduce their Defense to 2, rather than fully ignoring it.",
        "xp": "+5"
      },
      {
        "name": "The Rooker Gang",
        "text": "Skeletal - +2 Move and +2 Initiative\n\nFear Bullets - All Rooker Gang Ranged To Hit rolls of 6+ also cause 3 Horror Hits that do 2 Sanity Damage each.",
        "xp": "+10"
      },
      {
        "name": "The Trailblazer Gang",
        "text": "Ethereal Spectres - +2 Move and may move through other models. Reduced to Health 3 (or Health 5 if Brutal), but may not take more than 1 Wound per Hit.\n\nTerrifying - Fear (2) is replaced with Terror (2). If combined with the Elite Chart Ruthless Outlaws ability, this becomes Unspeakable Terror (2).",
        "xp": "+5"
      }
    ]
  },
  "Werewolves": {
    "label": "Werewolf Tribal Pack",
    "on": "4-6",
    "cards": [
      {
        "name": "Moonrunners",
        "text": "Indian Shaman Initiates - Moonrunners have Keywords Tribal and Magik.\n\nRunic Magik - All Moonrunners have Endurance 4 (may not take more than 4 Wounds per Hit - extra Damage is wasted)."
      },
      {
        "name": "The Scratched Badges",
        "text": "Cursed Law Men - The Scratched Badges have Keywords Law and Traveler.\n\nTwisted Justice - The Scratched Badges Combat Hits are +2 Damage against any Outlaw Hero, as well as +1 Damage for each Corruption Point the target has."
      },
      {
        "name": "Children of the Moon",
        "text": "Settlers and Prospectors - Children of the Moon have Keyword Frontier.\n\nTerritorial - Children of the Moon Melee To Hit rolls of 6+ are +1 Damage for each Hero in the Hero Posse."
      },
      {
        "name": "The Henshaw Gang",
        "text": "Vicious Thieves - The Henshaw Gang have Keyword Outlaw.\n\nFighting Dirty - The Henshaw Gang only have a base Melee To Hit 4+, but each unsaved Hit also adds a Bleeding Marker to the Hero on the D6 roll of 1, 2, or 3."
      },
      {
        "name": "Brothers of the Wolf",
        "text": "Indian Braves - Brothers of the Wolf have Keyword Tribal.\n\nCollect Trophies - Any Hero KO'd by a Brothers of the Wolf Enemy must also discard an Item, Side Bag Token, or Dark Stone (taken as a trophy)."
      }
    ]
  }
};

/** Given by other cards, never drawn at random. */
export const OTHER_TRAITS = [
  {
    "name": "Corrupted (any Enemy that is not a Demon or Undead)",
    "text": "Enemy gains Keyword Possessed.\n\nUnholy - +2 Initiative and +2 Health. Does +1 Damage against Holy Heroes.\n\nTaint of Evil - Any time a Hero is Wounded by a Corrupted Enemy's Hit, they also take 1 Corruption Hit.",
    "xp": "+5 (or +10 for a Holy Hero)"
  },
  {
    "name": "On the Run (Warrants)",
    "text": "This Trait can be applied to any Enemy. They gain Keyword Outlaw.\nHard to Handle: +1 Initiative and +2 Move. Always has Cover 5+ (each Hit it would take is prevented on the D6 roll of 5+).\nBounty: These Enemies are worth $25 when killed, or $100 to all Heroes if Large size or bigger."
  }
];

/** One is drawn for every Fight with Wasteland Scavengers or Warlords, and goes on all of them. */
export const WARBANDS = [
  { name: 'Death Claw Raiders', text: 'No extra bonus.' },
  { name: 'Flesh Eaters', text: 'The Hunger - +1 Damage against any Hero with Strength 3+, or +2 against any Hero with Strength 5+.', stats: { xp: 5 } },
  { name: 'The Sons of Drakoth', text: 'Energy Weapons - Any Hero that takes 1 or more Wounds from their Ranged Attacks during a turn also gains a Stunned marker.\nTech Gear - When one is killed, the Hero who did the last Wound gains a Tech Token (D3 for a Warlord).', stats: { xp: 5 } },
  { name: 'Night Runners', text: 'Nocturnal - While it is Night, +1 Shot and +1 Initiative.', stats: { xp: 10, defense: 1, keywords: ['Mutant'] } },
  { name: 'The Kraken-Born', text: 'Fanatical - They lose Desert Raider. Each gains Combat equal to its Initiative that turn.\nEndurance (3) - Cannot take more than 3 Wounds from any single Hit.', stats: { xp: 15, keywords: ['Fanatic'] } },
];
const isWarband = (name) => /^(?:wasteland |scavenger )*(?:scavengers?|scavenger heav(?:y|ies)|warlord|heavy)$/i.test(name || '');

import { packTraits } from './missionPackThreats.js';
completeTraits(ENEMY_TRAITS, PACK_TRAITS, OTHER_TRAITS);
Object.assign(ENEMY_TRAITS, {'Monarchy Iron Swords':packTraits.monarchy,'Cobarri Headhunters':packTraits.cobarri,'Prometheon Defenders':packTraits.prometheon});
for (const [name, cards] of Object.entries(FORTRESS_TRAITS)) ENEMY_TRAITS[name] = { cards };
PACK_TRAITS['Feudal Bandits'] = { label: 'Infamous Gang', on: 'Infamous', cards: FEUDAL_GANGS };

const key = (name) => String(name || '').toLowerCase().replace(/^the /, '').replace(/[^a-z]/g, '').replace(/s$/, '');
const find = (decks, name) => Object.entries(decks).find(([k]) => key(k) === key(name))?.[1];
const PACK_FOR = { infamousfeudalbandit: 'Feudal Bandits', serpentmenwarrior: 'Serpentmen', infamousbandit: 'Bandits', infamousundeadoutlaw: 'Undead Outlaws', werewolfferalkin: 'Werewolves' };

// The New Rules card for their Traits prints 4+ for these three. Every other Trait deck is drawn on 1-3.
const HIGH = ['voidspider', 'harbinger', 'goliath', 'strangler', 'nightterror', 'tentacle'];
/** Decks for an Enemy: { trait, pack, always, high }. high: its Trait deck is drawn on 4+. trait: roll 1-3. pack: roll 4-6. always: "Infamous" groups draw a pack card without rolling. */
export function traitDeckFor(name) {
  if (isWarband(name)) return { trait: { cards: WARBANDS }, pack: null, always: false };
  const trait = find(ENEMY_TRAITS, /shaman/i.test(name) && /serpentmen/i.test(name) ? 'Shaman' : name) || null;
  const pack = PACK_TRAITS[PACK_FOR[key(name)]] || find(PACK_TRAITS, name) || null;
  return { trait, pack, ...(HIGH.includes(key(name)) ? { high: true } : {}), always: !!pack && /^infamous/i.test(name) };
}
