// What each Temple Idol sells (idol = the D6 rolled for the Temple this Town Stay).
// Heroes may only use the entries of the Idol that is here.
import { templeIdols } from './templeIdols.js';

const idolItems = [
  {
    "id": "temple_doomsday_hood",
    "name": "Doomsday Hood",
    "type": "gear",
    "cost": {
      "gold": 500
    },
    "weight": 1,
    "slot": "Hat",
    "tags": [
      "Gear",
      "Clothing",
      "Hat",
      "Face",
      "Holy"
    ],
    "effects": [
      "Uses your Hat and Face slots.",
      "This hood allows you to be an unknown witness to the chaos of the universe.",
      "Spirit Armor 5+.",
      "Any time a Depth Event is rolled when Holding Back the Darkness, you take D6 Horror Hits."
    ],
    "idol": 1,
    "mods": {
      "Spirit Armor": "5+"
    }
  },
  {
    "id": "temple_armageddon_charm",
    "name": "Armageddon Charm",
    "type": "gear",
    "cost": {
      "gold": 100
    },
    "weight": 1,
    "slot": "Charm",
    "tags": [
      "Gear",
      "Charm"
    ],
    "limit": "1",
    "effects": [
      "From this necklace hangs a launch key for the Warhead.",
      "Any time you Fail a Mission (without Fleeing), gain 50 XP and draw a Loot card."
    ],
    "idol": 1
  },
  {
    "id": "temple_krakens_nectar",
    "name": "The Kraken's Nectar",
    "type": "gear",
    "cost": {
      "gold": 250
    },
    "slot": "Consumable",
    "tags": [
      "Gear",
      "Nectar",
      "Tokens"
    ],
    "effects": [
      "Gain 1 Nectar Token."
    ],
    "idol": 2,
    "grantsToken": {
      "type": "Nectar",
      "amount": 1
    }
  },
  {
    "id": "temple_soulless_eye_amulet",
    "name": "Soulless Eye Amulet",
    "type": "Artifact",
    "cost": {
      "gold": 800
    },
    "weight": 1,
    "slot": "Charm",
    "tags": [
      "Artifact",
      "Charm"
    ],
    "effects": [
      "This amulet holds the eye of a lesser Sand Kraken.",
      "+2 Sanity.",
      "Discard to cancel a Madness."
    ],
    "idol": 2
  },
  {
    "id": "temple_chiton_blade",
    "name": "Chiton Blade",
    "type": "gear",
    "cost": {
      "gold": 1250
    },
    "weight": 1,
    "slot": "Hand Weapon",
    "tags": [
      "Gear",
      "Hand Weapon",
      "Blade"
    ],
    "upgradeSlots": 1,
    "effects": [
      "+1 Combat.",
      "+1 Damage against Beast Enemies."
    ],
    "idol": 2,
    "mods": {
      "Combat": 1
    }
  },
  {
    "id": "temple_scarra_mask",
    "name": "Scarra Mask",
    "type": "gear",
    "cost": {
      "gold": 650
    },
    "weight": 1,
    "slot": "Face",
    "tags": [
      "Gear",
      "Clothing",
      "Face"
    ],
    "effects": [
      "+1 Spirit.",
      "You may ignore the first 3 Unwanted Attention markers you get while in Town."
    ],
    "idol": 3,
    "mods": {
      "Spirit": 1
    }
  },
  {
    "id": "temple_warp_coolant_injection",
    "name": "Warp Coolant Injection",
    "type": "Service",
    "cost": {
      "gold": 250
    },
    "tags": [
      "Boost",
      "Service"
    ],
    "limit": "1 Injection at a time",
    "effects": [
      "Withdrawn from the sacred coolant reservoir of the holy Warp Core.",
      "You immediately gain D3 Corruption Points, ignoring Willpower.",
      "For the next 2 Adventures, you are +2 Max Grit."
    ],
    "idol": 3,
    "category": "Service"
  },
  {
    "id": "temple_necklace_star_gods",
    "name": "Necklace of the Star Gods",
    "type": "gear",
    "darkStone": true,
    "cost": {
      "gold": 1200
    },
    "slot": "Charm",
    "tags": [
      "Gear",
      "Charm",
      "Tech"
    ],
    "limit": "1",
    "effects": [
      "You are +1 Damage against Ancient and Alien Enemies."
    ],
    "idol": 3
  },
  {
    "id": "temple_oath_of_warden",
    "name": "Take the Oath of the Warden",
    "type": "Service",
    "tags": [
      "Oath",
      "Law",
      "Service"
    ],
    "requirement": "Must have No Corruption or Mutations to acquire.",
    "effects": [
      "Vowing to be a protector of the weak and suffering, you stand proud as a guardian of justice.",
      "You gain +1 Damage on all of your Attacks against Outlaw Enemies.",
      "Also, while in the Blasted Wastes, you gain Keyword Law and Holy.",
      "This bonus is lost if you ever have Keyword Outlaw or do anything by choice to take one or more Corruption Hits."
    ],
    "idol": 4,
    "category": "Service"
  },
  {
    "id": "temple_mechanical_prosthetic",
    "name": "Mechanical Prosthetic",
    "type": "gear",
    "cost": {
      "gold": 500,
      "tech": 3
    },
    "slot": "Medical",
    "tags": [
      "Gear",
      "Medical",
      "Tech"
    ],
    "upgradeSlots": 2,
    "limit": "2 (for different Injuries/Mutations)",
    "effects": [
      "With gears, servos, and pistons in place, you feel good as new...better even!",
      "Choose 1 Injury or Mutation you currently have to be suppressed. While you have this Item equipped, it is as though you do not have that Injury or Mutation in any way."
    ],
    "idol": 4
  },
  {
    "id": "temple_help_polish_bones",
    "name": "Help Polish the Bones",
    "type": "Service",
    "tags": [
      "Service"
    ],
    "limit": "Once per Town Stay",
    "effects": [
      "Helping to prepare and polish a batch of new bones for the Temple walls, you sort through the piles of dead, donated to the cause.",
      "Take D6 Horror Hits, but you may also draw a Wasteland Loot card, pulled from the bodies (no extra for World card)."
    ],
    "idol": 5,
    "category": "Service"
  },
  {
    "id": "temple_relic_alien_martyr",
    "name": "Relic of an Alien Martyr",
    "type": "Artifact",
    "cost": {
      "gold": 600
    },
    "weight": 1,
    "slot": "Charm",
    "tags": [
      "Artifact",
      "Charm"
    ],
    "limit": "1",
    "effects": [
      "Once per Adventure, use at the start of a turn to let every Hero immediately Heal D6 Wounds (if KO'd by Wounds, they may immediately Recover, rolling for Injury as normal)."
    ],
    "idol": 5
  },
  {
    "id": "temple_skull_mask",
    "name": "Skull Mask",
    "type": "gear",
    "cost": {
      "gold": 450
    },
    "weight": 1,
    "slot": "Face",
    "tags": [
      "Gear",
      "Clothing",
      "Face"
    ],
    "effects": [
      "You take 1 less Horror Hit from each Enemy with the Fear or Terror abilities (no effect on Unspeakable Terror)."
    ],
    "idol": 5
  },
  {
    "id": "temple_controlled_mutation",
    "name": "Controlled Mutation",
    "type": "Service",
    "tags": [
      "Service"
    ],
    "limit": "Once per Town Stay",
    "effects": [
      "With the help of the followers, you harness the power of the Gate, dipping parts of your body into the event horizon to affect a twisting change.",
      "Take 2D6 Corruption Hits. You may choose to have any number of these ignore Willpower.",
      "For each Mutation gained from this, you may roll 3 times on the chart and choose which Mutation to keep (ignoring the others rolled)."
    ],
    "idol": 6,
    "category": "Service"
  },
  {
    "id": "temple_talisman_of_void",
    "name": "Talisman of the Void",
    "type": "gear",
    "darkStone": true,
    "cost": {
      "gold": 100
    },
    "slot": "Charm",
    "tags": [
      "Gear",
      "Charm",
      "Void"
    ],
    "limit": "1",
    "effects": [
      "Discard the Talisman of the Void any time a World card would be drawn to instead choose the World card."
    ],
    "idol": 6
  }
];

const blessings = Object.entries(templeIdols).map(([idol, { blessing }]) => ({
  ...blessing, idol: Number(idol), type: 'Service', category: 'Service', tags: [...blessing.tags, 'Service'] }));

// Shown until someone has rolled for the Idol.
const reveal = { id: 'temple_reveal_idol', name: 'See which Idol they worship', idol: 0, type: 'Service', category: 'Service', tags: ['Service'],
  effects: ['The first Hero to visit the Temple during a Town Stay rolls a D6 for its Idol. Each Idol has its own Blessing, items and services.'] };

export const templeEntries = [reveal, ...blessings, ...idolItems];

/** Entries for the Idol that is here. With no Idol yet: only the roll. */
export const forIdol = (entries, idol) => entries.filter((e) => e?.idol === undefined || e.idol === (Number(idol) || 0));

export default templeEntries;
