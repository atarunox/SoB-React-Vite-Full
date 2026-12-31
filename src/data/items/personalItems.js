import { FEUDAL_PERSONAL } from './feudalGear.js';
import { STRIKE_PERSONAL } from '../strikeTeam.js';
import { TEAM_PERSONAL } from '../teamHeroes.js';
import { LEGEND_PERSONAL } from '../legendHeroes.js';
import { DEC28_PERSONAL } from './dec28Cards.js';
// Personal Item cards, read off the physical cards in May 2026.
// Every new Hero draws 1 at random. Some classes draw 2.
export const personalItems = [
  {
    "id": "personal_shackles",
    "name": "Shackles",
    "slot": "Misc",
    "tags": [
      "Personal"
    ],
    "effects": [
      "+1 Strength.",
      "Once per Adventure, cancel and Re-draw an Exploration Token."
    ],
    "mods": {
      "Strength": 1
    },
    "personal": true
  },
  {
    "id": "personal_personal_journal",
    "name": "Personal Journal",
    "slot": "Misc",
    "tags": [
      "Personal",
      "Book"
    ],
    "effects": [
      "+1 Spirit, +1 Lore.",
      "Gain 50 XP at the end of every Adventure."
    ],
    "mods": {
      "Spirit": 1,
      "Lore": 1
    },
    "personal": true
  },
  {
    "id": "personal_worn_eye_patch",
    "name": "Worn Eye Patch",
    "slot": "Misc",
    "tags": [
      "Personal"
    ],
    "effects": [
      "+1 Cunning.",
      "Once per Adventure, Recover Grit up to your Max Grit."
    ],
    "mods": {
      "Cunning": 1
    },
    "personal": true
  },
  {
    "id": "personal_locket",
    "name": "Locket",
    "slot": "Misc",
    "tags": [
      "Personal"
    ],
    "effects": [
      "+1 Spirit.",
      "Add +1 to all of your Catch Your Breath rolls."
    ],
    "mods": {
      "Spirit": 1
    },
    "personal": true
  },
  {
    "id": "personal_pocket_watch",
    "name": "Pocket Watch",
    "slot": "Misc",
    "tags": [
      "Personal",
      "Time"
    ],
    "effects": [
      "+1 Initiative."
    ],
    "mods": {
      "Initiative": 1
    },
    "personal": true
  },
  {
    "id": "personal_weathered_poncho",
    "name": "Weathered Poncho",
    "slot": "Shoulders",
    "tags": [
      "Personal",
      "Clothing"
    ],
    "effects": [
      "+4 Health.",
      "Ignore Weather effects."
    ],
    "personal": true
  },
  {
    "id": "personal_ace_of_spades",
    "name": "Ace of Spades",
    "slot": "Misc",
    "tags": [
      "Personal",
      "Charm"
    ],
    "effects": [
      "+1 Luck.",
      "You may roll one extra die for Scavenge tests."
    ],
    "mods": {
      "Luck": 1
    },
    "personal": true
  },
  {
    "id": "personal_cigarette",
    "name": "Cigarette",
    "slot": "Misc",
    "tags": [
      "Personal",
      "Fire"
    ],
    "effects": [
      "Recover 1 Grit any time you draw one or more Loot or Scavenge cards."
    ],
    "personal": true
  },
  {
    "id": "personal_ancient_coin",
    "name": "Ancient Coin",
    "slot": "Misc",
    "tags": [
      "Personal"
    ],
    "effects": [
      "+1 Lore.",
      "Once per Adventure, Fully Heal your Health."
    ],
    "mods": {
      "Lore": 1
    },
    "personal": true
  },
  {
    "id": "personal_adventure_boots",
    "name": "Adventure Boots",
    "slot": "Feet",
    "tags": [
      "Personal",
      "Clothing"
    ],
    "effects": [
      "+1 Agility, +1 Move."
    ],
    "mods": {
      "Agility": 1,
      "Move": 1
    },
    "personal": true
  },
  {
    "id": "personal_hand_mirror",
    "name": "Hand Mirror",
    "slot": "Misc",
    "tags": [
      "Personal",
      "Glass"
    ],
    "effects": [
      "+4 Sanity.",
      "'Voices in the Dark' now only does D3 Hits to you (instead of D6)."
    ],
    "personal": true
  },
  {
    "id": "personal_tribal_tattoos",
    "name": "Tribal Tattoos",
    "slot": "Misc",
    "tags": [
      "Jargono",
      "Personal",
      "Tattoo"
    ],
    "effects": [
      "+1 Strength.",
      "You always get Defense rolls, even against Hits that would normally ignore Defense."
    ],
    "mods": {
      "Strength": 1
    },
    "personal": true
  },
  {"id":"personal_roughskin_gloves","name":"Roughskin Gloves","slot":"Gloves","tags":["Personal","Clothing","Gloves"],"effects":["+1 Strength. Once per turn reroll one Melee To Hit die."],"mods":{"Strength":1},"personal":true},
  {"id":"personal_lucky_charm","name":"Lucky Charm","slot":"Misc","tags":["Personal","Charm"],"effects":["+1 Luck.","Once per Adventure, ignore all Damage from a single source."],"mods":{"Luck":1},"personal":true},
  {"id":"personal_travel_hat","name":"Travel Hat","slot":"Hat","tags":["Personal","Clothing","Hat"],"effects":["+1 Move. Gain Traveler. Roll an extra die on Skill tests while Traveling between Adventures."],"mods":{"Move":1},"personal":true},
  {"id":"personal_black_feather","name":"Black Feather","slot":"Misc","tags":["Personal","Tribal"],"effects":["+1 Spirit. Once per Adventure cancel a Darkness card."],"mods":{"Spirit":1},"personal":true},
  {"id":"personal_broken_arrowhead","name":"Broken Arrowhead","slot":"Misc","tags":["Personal","Tribal"],"effects":["+1 Luck. Heal 2 Wounds/Sanity in any combination whenever a Large or bigger Enemy is placed."],"mods":{"Luck":1},"personal":true},
  {"id":"personal_old_war_wound","name":"Old War Wound","slot":"Misc","tags":["Personal","Scar"],"effects":["+1 Strength. Once per Adventure remove all current Status Effect markers from yourself."],"mods":{"Strength":1},"personal":true},
  {"id":"personal_legacy_bullets","name":"Legacy Bullets","slot":"Ammo","tags":["Personal","Ammo","Revenge"],"effects":["Once per Adventure add a Peril Die Damage to one Gun Hit. If normally prohibited, you may use a Gun for a single Attack once per Adventure."],"personal":true},
  {"id":"personal_fathers_pistol","name":"Father’s Pistol","slot":"Misc","tags":["Personal","Gun","Pistol"],"effects":["Free Attack once per Adventure regardless of class restrictions. Range 6, Shots 1, D8 To Hit, +2 Damage."],"personal":true},
  {"id":"personal_gold_medal","name":"Gold Medal","slot":"Misc","tags":["Personal"],"effects":["+1 Agility and +2 Corruption Resistance."],"mods":{"Agility":1,"Max Corruption":2},"personal":true},
  {"id":"personal_membership_ring","name":"Membership Ring","slot":"Ring","tags":["Personal","Ring"],"effects":["+1 Cunning. Once per Adventure discard and redraw a just-drawn Threat."],"mods":{"Cunning":1},"personal":true},
  {"id":"personal_weathered_newspaper","name":"Weathered Newspaper","slot":"Misc","tags":["Personal","Paper","News"],"effects":["+1 Lore. When the Posse moves onto Blood Spatter or Growing Dread on the Depth Track you may recover a Grit."],"mods":{"Lore":1},"personal":true},
  {"id":"personal_old_wanted_poster","name":"Old Wanted Poster","slot":"Misc","tags":["Personal","Poster"],"effects":["+1 Max Ability Tokens for classes using them. Otherwise +2 Max Grit."],"personal":true},
  {"id":"personal_heritage_locket","name":"Heritage Locket","slot":"Misc","tags":["Personal"],"effects":["+1 Combat."],"mods":{"Combat":1},"personal":true},
  {"id":"personal_faded_photograph","name":"Faded Photograph","slot":"Misc","tags":["Personal","Photo"],"effects":["At each Fight start recover a Grit on D6 3+."],"personal":true},
  {"id":"personal_silver_harmonica","name":"Silver Harmonica","slot":"Misc","tags":["Personal","Music"],"effects":["Spirit Armor 6+, +2 Sanity."],"mods":{"Spirit Armor":"6+","Sanity":2},"personal":true},
  {"id":"personal_letter_from_the_president","name":"Letter from the President","slot":"Misc","tags":["Personal"],"effects":["+1 Max Grit. Once per Adventure or during following Travel/Town Stay force one Chart reroll for anyone or the group."],"mods":{"Grit":1},"personal":true},
  {"id":"personal_blood_stained_book","name":"Blood Stained Book","slot":"Book","tags":["Personal","Book"],"effects":["+2 Health. Once per Adventure force a Hold Back the Darkness reroll."],"mods":{"Health":2},"personal":true},
  {"id":"personal_relic_stone","name":"Relic Stone","slot":"Misc","tags":["Personal","Jargono"],"effects":["+1 Lore. Once per turn reroll one Willpower die."],"mods":{"Lore":1},"personal":true},
  {"id":"personal_heritage_charm","name":"Heritage Charm","slot":"Charm","tags":["Personal","Jargono","Charm"],"effects":["+1 Luck and +1 Spirit. Once per turn when you pass a Skill test may heal D3 Wounds/Sanity in any combination."],"mods":{"Luck":1,"Spirit":1},"personal":true},
  {"id":"personal_raptor_tooth_necklace","name":"Raptor Tooth Necklace","slot":"Necklace","tags":["Personal","Jargono"],"effects":["+1 Cunning. Once per turn one Hit may ignore the target’s Tough, Endurance or Armor."],"mods":{"Cunning":1},"personal":true},
  {"id":"personal_serpent_skin_loin_cloth","name":"Serpent Skin Loin Cloth","slot":"Belt","tags":["Personal","Jargono","Clothing","Belt"],"effects":["+1 Agility. Once per turn reroll one Defense or Armor die."],"mods":{"Agility":1},"personal":true},
  ...DEC28_PERSONAL,
  ...FEUDAL_PERSONAL,
  ...LEGEND_PERSONAL,
  ...TEAM_PERSONAL,
  ...STRIKE_PERSONAL,
];
