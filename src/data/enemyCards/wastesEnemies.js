// Made-up placeholder enemies (commit 69c361e) were removed. Printed sheets are in officialEnemies.js.
export const wastesEnemies = [
  {
    "name": "Void Hounds",
    "keywords": [
      "Void",
      "Beast"
    ],
    "initiative": 6,
    "Size": "Medium",
    "health": 7,
    "defense": 4,
    "move": 7,
    "escape": "3+",
    "xp": 30,
    "melee": {
      "toHit": "4+",
      "damage": 4
    },
    "ranged": null,
    "abilities": [
      "Phase Strike – May move through models and terrain during their Move.",
      "Void Growl – At the start of the fight, all Heroes take 2 Horror Hits. Heroes that fail their Willpower check take an additional 1 Sanity Damage.",
      "Pack Hunt – Gains +1 Damage for each other Void Hound adjacent to the same target.",
      "Dimensional Flicker – Each time this enemy would take a Wound from a Ranged Attack, roll a D6: on 6, the Wound is negated."
    ],
    "eliteChart": [
      "Howling Madness – All Heroes Hit take +2 Sanity Damage; Heroes within 2 spaces must pass Willpower 5+ or become Stunned.",
      "Shadow Dash – May make a free Move at the end of the Enemy Phase; this Move ignores all terrain.",
      "Dark Fangs – To Hit rolls of 6 cause an additional Wound that ignores Armor and Defense.",
      "Warp Pulse – Gains Armor 5+; Ranged Attacks against this enemy suffer -1 To Hit.",
      "Alpha Stalker – Re-roll all failed To Hit rolls each turn; +2 Health.",
      "Void Rift – When this enemy is killed, all Heroes within 3 spaces take D3 Corruption Hits."
    ]
  }
];
