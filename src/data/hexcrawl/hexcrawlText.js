// Full rules text for the fan-made Hexcrawl expansion (Graeme Henson), from the
// Encounters Book and Adventure Book. Loaded only when the Hexcrawl screen opens.
// hexcrawlTables.js holds the titles and rolls these: same order, same numbers.
// parts: [{ label?, text }]   go: follow-up entries ("Go to 43a") found in followUps.
export const wilderness = [
 {
  "flavor": "An abandoned farming village, complete with overgrown cornfields that are turning into a swamp, sits a ways off the path. The silence about the place is eerie and unsettling.",
  "parts": [
   {
    "text": "Choose: Investigate the village (Go to 43a) or Ride around the village (Go to 09a)."
   }
  ],
  "go": [
   "43a",
   "09a"
  ]
 },
 {
  "flavor": "While traveling, one of the Heroes accidentally knocks over a small stone idol left in the middle of their path. The stone idol breaks apart and a black gas escapes into the air. Nothing else seems to happen and the Heroes continue on their way.",
  "parts": [
   {
    "label": "Test",
    "text": "Spirit 5+"
   },
   {
    "label": "Failed",
    "text": "A random Hero gains the keyword 'Cursed'. While 'Cursed' is in effect the Hero will roll for Movement/Grit twice each time and take the lower of the two rolls. In addition, they cannot recover any more Grit, even if they roll a 1 on their movement die. To remove the 'Cursed' status, the Hero will need to pay D6x$50 at a Frontier Town Church location."
   }
  ]
 },
 {
  "flavor": "The Heroes are in the path of a flooding river and need to escape!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+ or Luck 4+"
   },
   {
    "label": "Failed",
    "text": "Each Hero that fails this test takes D6 Wounds and, if at least one Hero fails this roll, the Posse stops all overland movement for the day as they recover their comrades and supplies."
   }
  ]
 },
 {
  "flavor": "The Heroes come across a dying man with a small fortune who has asked them to deliver his money to his wife and kids.",
  "parts": [
   {
    "text": "Choose: Accept the dying man's task (Go to 56a) or Pocket the gold (Go to 48a)."
   }
  ],
  "go": [
   "56a",
   "48a"
  ]
 },
 {
  "flavor": "The Posse happens upon a bare piece of plains, with a large stone set in the middle. The still legible inscription tells of a great battle here long ago. Ghosts are said to haunt this place at night.",
  "parts": [
   {
    "text": "Choose: Stay the night (Go to 60a) or Keep riding (Go to 07a)."
   }
  ],
  "go": [
   "60a",
   "07a"
  ]
 },
 {
  "flavor": "A merchant is stopped with his cart of wares and has a broken wheel in the rut. He pleads with the Heroes to help him to the next town.",
  "parts": [
   {
    "text": "Choose: Help the Merchant (Go to 64a) or Refuse the offer (Go to 13a)."
   }
  ],
  "go": [
   "64a",
   "13a"
  ]
 },
 {
  "flavor": "Before you sits a field of nodding sunflowers. The blossoms conceal the body of a dead traveler.",
  "parts": [
   {
    "text": "Choose: Give the body a proper burial (Go to 01a) or Leave the body be (Go to 41a)."
   }
  ],
  "go": [
   "01a",
   "41a"
  ]
 },
 {
  "flavor": "In the middle of an open field, a pair of giant stones stand a few feet apart, creating what looks to be a gateway.",
  "parts": [
   {
    "text": "Choose: Investigate the stones (Go to 72a) or Ride around the stones (Go to 31a)."
   }
  ],
  "go": [
   "72a",
   "31a"
  ]
 },
 {
  "flavor": "You see a hollow which has become a small lake because of a creek and a small mudslide. Trees trunks are partially submerged and have lake algae upon them. The squirrels in the area are quite bold, as they are immune to most of their predators.",
  "parts": [
   {
    "label": "Test",
    "text": "Luck 4+"
   },
   {
    "label": "Failed",
    "text": "Each Hero that fails looks down to notice that you've lost D6x$50 of your gold because of a hole that was chewed into your saddlebag by some forest critter. You were apparently paying too much attention to the scenery to notice."
   }
  ]
 },
 {
  "flavor": "Beyond the next hill, you catch sight of a stone gate that marks the entrance to an underground cavern.",
  "parts": [
   {
    "text": "Choose: Enter the underground cavern (Go to 90a) or Move past the entrance (Go to 60a)."
   }
  ],
  "go": [
   "90a",
   "60a"
  ]
 },
 {
  "flavor": "Before you sits a huge column of rock, with an equally huge arch at the top, supporting an enormous bell, which is operated by machinery inside the column. As the Posse gets near the column, the bell tolls with the sound audible for miles around. One of the Heroes hears the tolling reverberating in their head for hours afterwards.",
  "parts": [
   {
    "label": "Test",
    "text": "Spirit 6+"
   },
   {
    "label": "Failed",
    "text": "This Hero must roll once on the Madness Chart. This Madness will last until after the Heroes complete their next Adventure."
   }
  ]
 },
 {
  "flavor": "A giant carved head lays on its side not far from the path. Its features are almost human, but hint of a race more alien than man. The plain mouth ends in a fang on either side and the cold eyes show nothing but contempt for the world.",
  "parts": [
   {
    "text": "Choose: Investigate the carved head further (Go to 11a) or Ignore the head and keep on moving (Go to 98a)."
   }
  ],
  "go": [
   "11a",
   "98a"
  ]
 },
 {
  "flavor": "The corpse of a horse and its rider lies off to the side of the road, dressed in strange, exotic garbs. The body appears to have been laying out for some weeks now and the bones have been picked clean. Around the shoulder of the rider sits a saddlebag, filled with a stash of items.",
  "parts": [
   {
    "text": "Choose: Loot the saddlebag (Go to 28a) or Leave the corpse be and continue on (Go to 08a)."
   }
  ],
  "go": [
   "28a",
   "08a"
  ]
 },
 {
  "flavor": "While traveling this path, you spy potholes in the roadway and lots of them. The path before you goes through more difficult terrain than normal. Something has been disturbing the earth and made the way harder to pass.",
  "parts": [
   {
    "text": "The rest of today and tomorrow's travel will cost 3 Move points per hex, as if the Posse were traveling over Tough terrain, no matter what terrain appears on the map."
   }
  ]
 },
 {
  "flavor": "As the group turns a corner, a hive of tall vertical tube-like insects appears just off the road. The reddish wasp-like insects have never been seen in these parts. Before you can move away, the insects begin to swarm!",
  "parts": [
   {
    "label": "Test",
    "text": "Luck 5+ or Agility 4+"
   },
   {
    "label": "Failed",
    "text": "Any Heroes carrying Dark Stone must make this roll, all others are immune. The insects are attracted to magical energy and will swarm about those that fail their roll. The insects will sting the Hero and do D6 Wounds to the unfortunates who get caught. Make an additional Luck 3+ roll to see if the Hero loses D3 Dark Stone."
   }
  ]
 },
 {
  "flavor": "A lone figure walks along the path ahead of you at a slow, awkward pace, as if they were disabled. As you approach from behind, the figure does not respond to your greetings. You ride up beside the figure and to your horror you discover that the figure appears to be dead. An eyeless socket is pouring out maggots, while the other stares aimlessly forward as it moves towards some unknown destination.",
  "parts": [
   {
    "text": "Choose: Attack the zombie (Go to 12a) or Follow the zombie (Go to 49a)."
   }
  ],
  "go": [
   "12a",
   "49a"
  ]
 },
 {
  "flavor": "The Posse is traveling along when you spy a gallows-tree, with a dead man, stripped of his clothing, hanging from its branches.",
  "parts": [
   {
    "text": "Choose: Cut the dead man down (Go to 29a) or Continue on your way (Go to 54a)."
   }
  ],
  "go": [
   "29a",
   "54a"
  ]
 },
 {
  "flavor": "A horde of rats is following the Posse. They keep their distance from the Heroes, but they are definitely acting with intelligence and following exactly behind the Posse's trail.",
  "parts": [
   {
    "text": "Choose: Attack the rats (Go to 37a) or Keep your distance from the rats and continue on (Go to 24a)."
   }
  ],
  "go": [
   "37a",
   "24a"
  ]
 },
 {
  "flavor": "The telltale sound of a rattle and a hiss lets a Hero know that a rattlesnake has somehow gotten mixed in with their belongings!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+"
   },
   {
    "label": "Passed",
    "text": "The snake is removed without incident."
   },
   {
    "label": "Failed",
    "text": "The character receives D6 Hits. To get rid of the snake without rolling, the Hero can simply dump the snake out at the cost of 1 Side Bag Token that falls into a deep hole."
   }
  ]
 },
 {
  "flavor": "The sky begins to darken and off in the distance, what at first appeared to be a dust storm, is instead a twister, heading directly towards the Heroes!",
  "parts": [
   {
    "text": "Each Hero may choose an action: Buckle down (Go to 85a) or Attempt to outrun the twister (Go to 27a). After this encounter is resolved, roll a D6 to determine the twister's path, starting from the eastern edge of the hex for '1' and moving clockwise. The twister moves D6 hexes in that direction. If the twister moves through a Town, D6 buildings are Destroyed in that Town."
   }
  ],
  "go": [
   "85a",
   "27a"
  ]
 },
 {
  "flavor": "While riding through, the Posse comes across a patch of land with an unusual landmark that has quite a storied history, though the Heroes have to think on it to even remember the story.",
  "parts": [
   {
    "label": "Test",
    "text": "Lore 3+"
   },
   {
    "label": "Passed",
    "text": "Each Hero that is successful gains 25 XP if they can make up a short story about this location (a few sentences at least). The first player creates the landmark and gives a description, while other players must add on to the story. Players have a minute to come up with a story or they forfeit the XP. After all players have told their story, players vote on the best story, with the storyteller receiving an additional 50 XP for each other player in the group. If unable to vote on a single tale, no one receives the bonus XP. Solo players simply gain 25 XP for this encounter."
   }
  ]
 },
 {
  "flavor": "While riding along, you spy an old tome lying in the middle of an open field. The dusty book seems well worn and bears a strange yellow symbol on its cover.",
  "parts": [
   {
    "text": "A random Hero chooses: Read through the tome (Go to 88a) or Toss the book away (Go to 17a)."
   }
  ],
  "go": [
   "88a",
   "17a"
  ]
 },
 {
  "flavor": "A little ways off the path sits an abandoned shack, derelict in the sun.",
  "parts": [
   {
    "text": "Choose: Investigate the shack (Go to 87a) or Keep on riding (Go to 18a)."
   }
  ],
  "go": [
   "87a",
   "18a"
  ]
 },
 {
  "flavor": "A child approaches you to say he was sent to get word out that there's a drought in his home town and if someone don't do something about it soon, they reckon the whole town is gonna up and leave.",
  "parts": [
   {
    "text": "The Town nearest to the party is suffering from a drought. The only way to fix it is to venture into the nearest Active Mine, find 3 Clue icons representing the source of the water problems, and face an Epic level threat at the end. Failure to complete the scenario will result in the Town disappearing off the map for good. The Posse has 5 days to complete this scenario before the townsfolk leave. Each Hero chooses: Pass on by (Go to 93a) or Search through the massacre (Go to 83a)."
   }
  ],
  "go": [
   "93a",
   "83a"
  ]
 },
 {
  "flavor": "The smoking ruins of a wagon train lie scattered about, amongst body parts and bones that have been picked clean. This is clearly the work of some supernatural creatures and not of some mere wild animals.",
  "parts": [
   {
    "text": "Each Hero chooses: Pass on by (Go to 93a) or Search through the massacre (Go to 83a)."
   }
  ],
  "go": [
   "93a",
   "83a"
  ]
 },
 {
  "flavor": "Riding along, off the path not far from a small outcropping of rocks, you see six makeshift graves with unmarked and weathered crosses.",
  "parts": [
   {
    "text": "Choose: Investigate the area (Go to 15a) or Keep moving (Go to 06a)."
   }
  ],
  "go": [
   "15a",
   "06a"
  ]
 },
 {
  "flavor": "A Drifter, his clothes threadbare, a battered hat pulled down over his eyes, passes by. Upon noticing the Posse, he quickly changes direction away from you...",
  "parts": [
   {
    "text": "Choose: Pursue the Drifter (Go to 44a) or Leave the Drifter be and keep moving (Go to 75a)."
   }
  ],
  "go": [
   "44a",
   "75a"
  ]
 },
 {
  "flavor": "A small store trading post sits on the side of the road here in the middle of nowhere. It's an odd but welcome relief to a traveler.",
  "parts": [
   {
    "text": "The Heroes may buy items & gear here as if at a Frontier Town General Store (no Location events). The owner is shrewd and the price to buy items are twice what they are normally. If the Heroes pay with gold, The Heroes may get items at half price if they give up Gear for the amount listed on the Gear card (no charge given for overage)."
   }
  ]
 },
 {
  "flavor": "The Posse comes across a small settlement where everyone is dead. Dozens of bodies lie all around in various states of decay.",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 5+"
   },
   {
    "label": "Passed",
    "text": "Each Hero that succeeds gains 50 XP. The bodies here look to be completely drained of blood. The weird thing is that none of them have bite marks on them, just hundreds of tiny little holes."
   },
   {
    "label": "Failed",
    "text": "Those that fail take D3 Horror Hits."
   }
  ]
 },
 {
  "flavor": "Before you sits a finely carved wooden bridge that goes over a small creek. One could cross the creek without it, so it's probably just for show.",
  "parts": [
   {
    "text": "Choose: Cross over the bridge (Go to 04a) or Cross over without the bridge (Go to 88a)."
   }
  ],
  "go": [
   "04a",
   "88a"
  ]
 },
 {
  "flavor": "A mysterious fog swells over the region and persists, obfuscating your way. There's no telling which direction you might head if you keep moving.",
  "parts": [
   {
    "text": "Roll XD6 ('X' being the number of Move points the Posse has left for the day). For each D6 rolled, move the party in the direction indicated by the die (starting from the eastern side of the hex, go clockwise 1–6 around the hex). Each move only costs 1 Move point when moved in this way. The next day, move as normal."
   }
  ]
 },
 {
  "flavor": "The Posse makes its way through some canyons, only to be inundated by a freak storm that causes a flash flood to sweep down upon you!",
  "parts": [
   {
    "label": "Test",
    "text": "Luck 4+"
   },
   {
    "label": "Failed",
    "text": "Roll D6 for each item in your Side Bag. Lose an item for each 1, 2, or 3 that is rolled."
   }
  ]
 },
 {
  "flavor": "A few hundred head of cattle are heading straight for the Posse!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+ or Luck 6+"
   },
   {
    "label": "Failed",
    "text": "A Hero loses either: half their gold (rounded down), 1 Gear, or D6 tokens in their Side Bag (player choice)."
   }
  ]
 },
 {
  "flavor": "Up ahead a large explosion suddenly fills the skies with a light that makes the horses back and throw, causing the Posse to lose their bearings and go temporarily blind. The resulting cloud from the explosion rises miles into the heavens.",
  "parts": [
   {
    "text": "Choose: Start moving in the other direction (Go to 23a) or Go investigate the crater (Go to 81a)."
   }
  ],
  "go": [
   "23a",
   "81a"
  ]
 },
 {
  "flavor": "Professor Xavier Love and his wagon full of elixirs are traveling to the next town, but he'll gladly sell his wares to the Posse if they are willing.",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 5+"
   },
   {
    "label": "Passed",
    "text": "The Hero sees that Prof. Xavier is a con man and will have none of his business."
   },
   {
    "label": "Failed",
    "text": "The Hero buys up Prof. Xavier's mystery elixir. Lose D6x$25 and roll another D6. On a roll of 6, the elixir is actually legit. Gain a Tonic Side Bag Token."
   }
  ]
 },
 {
  "flavor": "The Posse gets caught up in a freak snow storm! The Posse can hear the wailing of a woman and in the midst of the blizzard stands a naked woman, beckoning the party forth with the promise of her warm body.",
  "parts": [
   {
    "label": "Test",
    "text": "Spirit 5+"
   },
   {
    "label": "Failed",
    "text": "The Hero will continue on their mad pursuit of the frosty woman. Roll D6 and the Hero loses that many Grit before giving up."
   }
  ]
 },
 {
  "flavor": "The Posse comes across a frog and a snake, both locked in a vicious duel to the death against each other. So naturally, the group begins placing bets on the fight.",
  "parts": [
   {
    "text": "Each Hero may bid $60 on a number 1-6, then the Posse rolls a single D6. If a Hero's number is rolled, they get all the other Heroes' money that was bid. If two or more Heroes bid on the same number, they must split the earnings equally. If no Hero bids or if no one bids, everyone keeps their money."
   }
  ]
 },
 {
  "flavor": "A bridge that linked both sides of this canyon has been destroyed by some explosives, the charred bones of some creatures lie scattered at the bottom of the canyon. Whether they are human or monster is hard to tell from this distance. It will take some time to find a way around.",
  "parts": [
   {
    "text": "The group stops moving for the day and for the next day travels as if traveling over Tough terrain, no matter what terrain they are actually on."
   }
  ]
 },
 {
  "flavor": "The Posse spies a relatively recent sign, pointing the way to a town. Curiously, it's not on any maps or established trade routes.",
  "parts": [
   {
    "text": "Choose: Continue on your way (Go to 66a) or Follow the sign (Go to 95a)."
   }
  ],
  "go": [
   "66a",
   "95a"
  ]
 },
 {
  "flavor": "Three Indians lay dead along the path, they appear to have been attacked and killed, though whether the attacker(s) was human or otherwise is impossible to tell. As the group draws nearer, an Indian child comes over a nearby hill and sees the Posse and dead Indian bodies. The child assumes the Posse to be the killers and runs away.",
  "parts": [
   {
    "text": "Choose: Leave the child be and continue on your way (Go to 46a) or Chase after the child (Go to 68a)."
   }
  ],
  "go": [
   "46a",
   "68a"
  ]
 },
 {
  "flavor": "Two Miners leading three donkeys laden with a myriad of tools and packs come running up, gasping for breath. They've been run off their claim and need help with some creatures in a nearby mine.",
  "parts": [
   {
    "text": "If the Heroes decide to help, they immediately enter a For A Few Dark Stone More Adventure (Basic Mission 1). The Heroes pick up double the reward they would normally get. Otherwise, the Heroes continue on their way."
   }
  ]
 },
 {
  "flavor": "A carpet of spongy red moss covers the path for 30 yards. Unfortunately there's no good way around it and the Posse will need to ride back a ways to find another way across if they don't want to ride over it.",
  "parts": [
   {
    "text": "Choose: Ride over the moss (Go to 75a) or Find another way around (Go to 39a)."
   }
  ],
  "go": [
   "75a",
   "39a"
  ]
 },
 {
  "flavor": "A dead horse lies on the side of the road. The flies are heavy over the decomposing body.",
  "parts": [
   {
    "text": "Choose: Flog the deceased equine (Go to 58a) or Leave it be (Go to 45a)."
   }
  ],
  "go": [
   "58a",
   "45a"
  ]
 },
 {
  "flavor": "A tall, strange mirror looks to have been built into the side of a patch of enormous rocks. The mirror has a perfectly unmarred surface.",
  "parts": [
   {
    "text": "As a random Hero stares into the mirror, their reflection suddenly comes alive and begins warning them of a future danger. This Hero receives an extra Revive token that only they may use the next time they are knocked out in battle."
   }
  ]
 },
 {
  "flavor": "Reeds in a nearby pool clatter together in a mystic harmony and when the wind blows across them, an eerie chorus seems to sing. Each Hero hears something different emanating from the pool, some a horrible, alien melody, others a cheerful, inspiring piece of natural music.",
  "parts": [
   {
    "text": "Each Hero rolls D6. The Hero with the lowest roll takes D6 Horror Hits, ignoring Willpower. The Hero with the highest roll removes D6 Corruption. In cases of ties for highest or lowest, all relevant players are affected by the result. If all Heroes get the same result (or if only one Hero), no one is affected."
   }
  ]
 },
 {
  "flavor": "A bounty hunter is looking for one of the Heroes. He suspects the group may know something, but doesn't seem to know he's talking to the person he's looking for.",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 4+ or D3x$100"
   },
   {
    "label": "Failed",
    "text": "The bounty hunter will appear the next time that Hero is KO'd to apprehend them. The next time that Hero is KO'd, they are removed from the map and can be recovered if the rest of the group travels to the nearest Town and pays D3x$200 in fines/bribes or passes a Cunning 5+ roll."
   }
  ]
 },
 {
  "flavor": "A blinding flash is seen above as a streak of light blazes down from the constellations to earth, a tremor rumbles below the Posse's feet and then an almighty bang that they feel in their stomachs as much as they hear in their ears. After a few moments a reddish glow permeates the entire area, then slowly fades.",
  "parts": [
   {
    "text": "The meteor seems to brought with it some strange otherworldly energy. Each Hero has gained one random Mutation (no matter how much Corruption they currently have) and each gains the keyword 'Mutant'."
   }
  ]
 },
 {
  "flavor": "Off in the distance a bog can be seen. There are strange lights dancing around it...",
  "parts": [
   {
    "text": "Choose: Move along (Go to 36a) or Investigate the bog and the lights (Go to 65a)."
   }
  ],
  "go": [
   "36a",
   "65a"
  ]
 },
 {
  "flavor": "The group comes across a raiding party of Indians, in the midst of attacking a wagon train full of settlers. There isn't much time to act, but it doesn't seem as though either the Indians or the Settlers have noticed the Posse yet.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 32a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 91a. If no one in the group has either of the above keywords associated with them, Go to 76a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "32a",
   "91a",
   "76a"
  ]
 },
 {
  "flavor": "An 'unofficial' toll station and roadblock lies ahead. Members of the Scafford Gang have gone into business for themselves. They'll try to con the party out of a few gold coins, plus a toll for the animals of course...",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 4+"
   },
   {
    "label": "Passed",
    "text": "The Posse gets into a shootout with the Scafford Gang, who realizes they've been outsmarted. Each Hero takes D6 Hits in the blaze of bullets."
   },
   {
    "label": "Failed",
    "text": "The group collectively loses D6x$100 between themselves."
   }
  ]
 },
 {
  "flavor": "A natural spring bubbles quietly, bringing water and the stink of some strange chemical to the surface. The soil around is colored from brown to red to yellow and even white.",
  "parts": [
   {
    "text": "Strangely enough and against all rational thought, the natural spring is in fact a natural fountain of tonic water! Each member of the group may add a Tonic Token to their Side Bag."
   }
  ]
 },
 {
  "flavor": "A series of small, grass-covered 'hills' surrounds the road. Hundreds of years ago, this was a primitive village with earthen structures, but they have long since eroded away.",
  "parts": [
   {
    "text": "There is an entryway into a church of some sort beneath one of the taller mounds. While the abandoned church itself has nothing of use, there appears to be a passageway that leads to some crypts beneath the area. If the party enters, Go to 14a. If not, the party continues on without incident."
   }
  ],
  "go": [
   "14a"
  ]
 },
 {
  "flavor": "A series of trees drop very spiny seeds to the ground. Only the most durable shoes can keep the spines from stabbing through.",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 4+"
   },
   {
    "label": "Failed",
    "text": "Each Hero takes 1 Wound. In addition, if a Hero rolls a 1, they lose any Boots they may be wearing."
   }
  ]
 },
 {
  "flavor": "The Scafford Gang has robbed some innocent travelers of all their belongings, including their horses! These people might not make it back to civilization alive unless the Posse does something about it!",
  "parts": [
   {
    "text": "Each Hero that gives $100 to these victims gains 50 XP, these are kindly folk and won't accept any more than that. If the Posse escorts these people to the nearest town or settlement, they gain 50 XP each. Otherwise, anyone who refuses to help takes D3 Corruption Hits."
   }
  ]
 },
 {
  "flavor": "An old rope bridge spans a ravine. It looks like it may hold, then again it may not...",
  "parts": [
   {
    "text": "After half the Posse has crossed the old rope bridge (randomly choose, rounded down), the bridge will collapse, sending the other half of the group tumbling down into the bottom of a ravine (those that fall take D8 Hits). The only way out of the ravine appears to be a series of caves that twist through the area (Go to 21a)."
   }
  ],
  "go": [
   "21a"
  ]
 },
 {
  "flavor": "It looks like some miscellaneous items dropped off the back of a wagon traveling the road.",
  "parts": [
   {
    "text": "Each Hero finds a random item (roll D6): 1–2 Bandage or Whiskey Side Bag Token (choose one); 3 Herbs or Tonic Side Bag Token (choose one); 4 Dynamite; 5 Flask; 6 1 Gear Card."
   }
  ]
 },
 {
  "flavor": "A hideous looking totem shrine carved out of wood stands solemnly off the path. Oddly enough, it appears to represent an octopus and is decorated with some shells & dried seaweed. The nearest ocean must be many hundreds of miles away from here.",
  "parts": [
   {
    "text": "Choose: Knock over the totem shrine (Go to 70a) or Make an offering to the shrine (Go to 97a) or Keep on moving (Go to 78a)."
   }
  ],
  "go": [
   "70a",
   "97a",
   "78a"
  ]
 },
 {
  "flavor": "An Indian Brave rides atop a dark mare and a white woman sits the saddle behind him. The man affixes the Posse with a deadly stare, while the woman seems to have an expressionless gaze as the horse trots on past the group.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 50a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 05a. If no one in the group has either of the above keywords associated with them, Go to 71a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "50a",
   "05a",
   "71a"
  ]
 },
 {
  "flavor": "What appears to be gold sparkles in a nearby stream. As the group approaches, they spy a gold coin! The Hero in the lead bends down to pick it up and spies another down the way...",
  "parts": [
   {
    "text": "The Posse comes across a breadcrumb trail of gold that leads to a rotting corpse and a bag of gold hidden in some bushes. The body has been here for some time and whatever done him in is hopefully long gone... The group finds D6x$50 in gold!"
   }
  ]
 },
 {
  "flavor": "You come across what looks like an old, abandoned mining camp. Not much of value was left behind at the camp itself, however at a nearby outcropping of rock you discover a number of sticks of dynamite stuffed into various crevices.",
  "parts": [
   {
    "text": "Each Hero declares whether they are searching for dynamite or not. Those that are searching make a Scavenge roll to attempt to salvage some usable dynamite. For every 5 or 6 rolled, that Hero gains a Dynamite Token. If any Hero rolls a 1, a piece of Dynamite ignites, creating a giant explosion: Every Hero that opted to search takes D6 Wound."
   }
  ]
 },
 {
  "flavor": "An ancient set of foundations. A fort or some other structure once stood here, but the walls have fallen into ruin. There is an open well that still works at the back of the ruins. The water of the well tastes strangely metallic.",
  "parts": [
   {
    "text": "Choose: Investigate the well (Go to 14a) or Search the rest of the ruins (Go to 26a) or Move away from the ruins (Go to 47a)."
   }
  ],
  "go": [
   "14a",
   "26a",
   "47a"
  ]
 },
 {
  "flavor": "The Posse comes across a group of religious fanatics with a fire & brimstone preacher giving an impassioned sermon to his flock. He warns them against the evils of science and the mutant abominations roaming the land that signal the end of times.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Science' or 'Mutant', Go to 22a. If anyone in the Posse has the keyword 'Holy' and there is no one in the group with the keywords 'Science' or 'Mutant', Go to 02a. If no one in the group has any of the above keywords associated with them, Go to 51a."
   }
  ],
  "go": [
   "22a",
   "02a",
   "51a"
  ]
 },
 {
  "flavor": "A desperate merchant looking to sell off the last of his merchandise rides up to the group in his run-down wagon. He's had it with this area and is moving on.",
  "parts": [
   {
    "text": "Each Hero may purchase 1 Gear item for half the normal cost (rounded up) as if they were at a Frontier Outpost (do not roll on Location Event chart)."
   }
  ]
 },
 {
  "flavor": "A stranger approaches the Posse with a strange halting gait. It is an Undead Gunslinger, who challenges one of the party to a drinking duel: else he'll shoot you dead on the spot! In life his name was Stanton Creed and he was hung for killing a man to steal his drink. Now he's cursed to roam the Earth, only able to finally die when he loses in a duel.",
  "parts": [
   {
    "text": "Choose a random Hero, that Hero is drinking against the Undead Gunslinger. Make a series of Strength 5+ rolls. If the Hero passes 3 checks in a row, he wins the contest and gains 50 XP, the Undead Gunslinger has been drunk under the table. If the Hero fails 3 checks in a row, he has been out-drunk. The Hero loses D6 Max Health for the next 3 days and loses all Grit. Make as many rolls as need be until the Hero gets three successes or three fails in a row."
   }
  ]
 },
 {
  "flavor": "As the group rides along, they see thick black plumes of smoke rising in the distance. As they approach, they see that it is a farmer's house badly damaged and on fire. Frantic screams from inside the inferno can be heard pleading for help!",
  "parts": [
   {
    "text": "Each Hero Chooses: Turn Away (Go to 92a) or Brave the Fire (Go to 62a)."
   }
  ],
  "go": [
   "92a",
   "62a"
  ]
 },
 {
  "flavor": "One of the group's horse throws a shoe. The Hero must walk the horse back to town or risk having a lame horse.",
  "parts": [
   {
    "text": "A random Hero's horse loses a horse shoe or any horse shoe upgrade item they may have had. The group travels as if traveling by foot. It will only cost $50 at the nearest Town with a Blacksmith to get a new horse shoe fitted to the horse."
   }
  ]
 },
 {
  "flavor": "While traveling along this path, you come across a dark stranger who introduces himself as John Moulton. His silver tongue pulls you in and grips your attention, but before you know it, he offers you an outlandish deal...",
  "parts": [
   {
    "text": "This result may NOT be re-rolled or canceled in any way. A random Hero must choose: Take the deal, gain D8x100 XP, a random Mine Artifact, or D8x$100 (Go to 53a) or Refuse the deal (Go to 99a)."
   }
  ],
  "go": [
   "53a",
   "99a"
  ]
 },
 {
  "flavor": "A man on horseback is leading four horses with assorted brands on their flanks. He's careful not to make eye contact with the group as he passes by.",
  "parts": [
   {
    "text": "Choose: Investigate (Go to 52a) or Continue on your way (Go to 82a)."
   }
  ],
  "go": [
   "52a",
   "82a"
  ]
 },
 {
  "flavor": "Before you sits the foundations of a burned-out manor-sized home. It has been decades since anyone lived here and the wilderness is quietly but surely reclaiming this space. A sound you desperately want to believe is the wind howling emanates from the charred husk of this once proud home.",
  "parts": [
   {
    "text": "Choose: Mosey on along (Go to 42a) or Search the area (Go to 61a)."
   }
  ],
  "go": [
   "42a",
   "61a"
  ]
 },
 {
  "flavor": "A pack of savage otherworldly hounds has been on the Posse's scent for days, but has just now caught up with you at a critical moment!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+ or Strength 5+"
   },
   {
    "label": "Passed",
    "text": "Gain 25 XP."
   },
   {
    "label": "Failed",
    "text": "The Hero is pulled from their saddle and mauled. Roll a D6 for every Clothing Item that Hero carries (not including your Personal Item). On a roll of 1 or 2, that item is torn apart and Destroyed."
   }
  ]
 },
 {
  "flavor": "The Posse travels through a particularly dusty ravine that throws off all sorts of bad feelings in your head. Before the group can react, Indian arrows strike all around! A group of them Black Fang Indians jump down around your group, lookin' to steal whatever Dark Stone you have on you!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+ or Lore 5+"
   },
   {
    "label": "Passed",
    "text": "Gain 25 XP and you are able to get away from the attackers and regroup with the rest of your party."
   },
   {
    "label": "Failed",
    "text": "You are knocked unconscious and them Black Fangers root around in your belongings, taking D3 Dark Stone, or one item with a Dark Stone icon. You also lose all Grit."
   }
  ]
 },
 {
  "flavor": "A lone Indian Brave is being corralled by a group of young Ranchers. His face, beaten and bloody, looks to you for help, but his body looks to have lost a lot of blood through various wounds, he doesn't seem to be in too good a shape. The Ranchers pay you no mind and continue their abuse.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 80a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 67a. If no one in the group has either of the above keywords associated with them, Go to 35a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "80a",
   "67a",
   "35a"
  ]
 },
 {
  "flavor": "A mangy group of bandidos has come across the Posse and doesn't look too hospitable. They swarm around the group, their intentions all too clear.",
  "parts": [
   {
    "text": "If there are any Heroes with the 'Outlaw' keyword and none with 'Law', Go to 80a. If there are any Heroes with the 'Law' keyword or none with 'Outlaw', Go to 96a."
   }
  ],
  "go": [
   "80a",
   "96a"
  ]
 },
 {
  "flavor": "As the Posse rides along, you come across a wandering Indian in a full headdress, painted face, and a bone staff, probably a shaman or medicine man. The Shaman is hollering and dancing about as if in some kind of trance and doesn't appear to be aware of anything around him. Nearby a knapsack containing the Shaman's supplies lies behind a tree, apparently unwatched by the Shaman.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 59a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 29a. If no one in the group has either of the above keywords associated with them, Go to 33a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "59a",
   "29a",
   "33a"
  ]
 },
 {
  "flavor": "The Posse has been passing through a particularly dry patch of barren wasteland. The group comes across the first water source it has seen for miles, but the area is home to the bones of many a dead creature and man that came before you. Not the best of signs.",
  "parts": [
   {
    "text": "Desperate for water, the group drinks from the watering hole, only to find something horribly wrong with the water! Each Hero loses 1 Grit. If you are unable to lose Grit, take D3 Wounds instead, ignoring Defense."
   }
  ]
 },
 {
  "flavor": "A curious box lies on the road, it has intricate carvings and details all about the sides of it and appears to have interlocking pieces. It may be a puzzle box of some sort.",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 6+"
   },
   {
    "label": "Passed",
    "text": "Gain 50 XP and roll a D6 to determine what is revealed in the box (Go to 84a)."
   },
   {
    "label": "Failed",
    "text": "The box is locked to them for good, though other Heroes may try. If the roll is failed, nothing happens."
   },
   {
    "text": "The puzzle box can also be sold for D6x$50 if you choose not to investigate it."
   }
  ],
  "go": [
   "84a"
  ]
 },
 {
  "flavor": "A Posse member gets a dull, throbbing headache and suddenly begins lashing out and speaking in tongues! Some foul demon or ancient terror is trying to break through into this world and will shatter the mind of the poor victim.",
  "parts": [
   {
    "text": "A random Hero suffers the permanent loss of D3 Sanity points. They must now roll once on the Madness Chart due to the terrifying visions they have endured."
   }
  ]
 },
 {
  "flavor": "As the Posse rides past an outcrop of rocks, the Heroes realize that there is something familiar about this path they're traveling down. The Posse has passed by it perhaps three or four times now, are the Heroes traveling in circles?",
  "parts": [
   {
    "text": "The group has gotten itself lost. Roll D6 and counting 1 as east and going clockwise 1-6 around the hex, move the group D3 hexes in that direction (ignore terrain move point costs) and then end movement for the day."
   }
  ]
 },
 {
  "flavor": "The night prior, the Heroes dreams were filled with dark, horrific scenes of death and destruction. Perhaps they were a warning of some future calamity or of impending doom. Whatever the case, the Heroes are nearly driven mad by the experience.",
  "parts": [
   {
    "label": "Test",
    "text": "Spirit 6+"
   },
   {
    "label": "Passed",
    "text": "Each Hero that passed gains 25 XP and +3 to any one combat-related roll or skill test during their next Adventure."
   },
   {
    "label": "Failed",
    "text": "That Hero takes D6 Sanity damage, ignoring Willpower, as the grisly visions take a toll on their very psyche."
   }
  ]
 },
 {
  "flavor": "A huge bonfire is ablaze, in the shape of a large man. Around the base of the bonfire is a group of figures clothed in dark cloaks emblazoned with a red left hand, chanting some unknown hymn.",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+"
   },
   {
    "label": "Failed",
    "text": "As the chanting reaches a maddening crescendo, the bonfire man comes to life! The flaming giant hurls balls of fire at the group, causing a raging inferno to ignite all around you! Each member of the Posse that fails the Agility test takes D8 Hits of fire damage."
   }
  ]
 },
 {
  "flavor": "The Posse comes upon a religious hermit who will offer to heal any wounded in the Posse. He will also break bread with them and spend the day telling them stories.",
  "parts": [
   {
    "text": "Each Hero is healed any combination of D6 Corruption/Wounds/Sanity (your choice) by the kindly man. After he is finished with his work, he thanks the Posse for their time and bids farewell. If anyone in the Posse has the keyword 'Paleface', Go to 77a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 63a. If no one in the group has either of the above keywords associated with them, Go to 34a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "77a",
   "63a",
   "34a"
  ]
 },
 {
  "flavor": "A group of Indian Braves are rapidly approaching the group, weapons drawn, but they aren't immediately attacking you. Still, you can never be too careful and you begin to unholster your weapons.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 77a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 63a. If no one in the group has either of the above keywords associated with them, Go to 34a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "77a",
   "63a",
   "34a"
  ]
 },
 {
  "flavor": "The Posse moves slowly through this region as it appears some storm clouds are approaching. However, as the clouds grow near, the group looks up in horror to see that the cloud is actually a massive swarm of otherworldly creatures! Large groups of the creatures swoop down on the party, attracted by some unknown force.",
  "parts": [
   {
    "text": "Each Hero rolls a D6 for each Dark Stone they carry (including items with the Dark Stone icon and Items with Dark Stone Upgrades attached). On a roll of 1, that Dark Stone shard/item is stolen away by the nightmare creatures and carried away into the swarm."
   }
  ]
 },
 {
  "flavor": "The rocky desert area you're in is mostly dry and barren, but seemingly out of place in this environment is a vibrant patch of bright red flowers. As the Posse stops to investigate, they notice a strong, sickly-sweet aroma and start to get sleepy. The flowers release a toxic gas that incapacitates and will cause unnatural and horrible nightmares for any who fall asleep.",
  "parts": [
   {
    "label": "Test",
    "text": "Strength 6+"
   },
   {
    "label": "Passed",
    "text": "Gain 50 XP."
   },
   {
    "label": "Failed",
    "text": "Any Hero that fails the test must immediately pass a Spirit 4+ test or take D6 Sanity damage with no Willpower saves from the horrible dreams produced by the flowers' powerful narcotic effects."
   }
  ]
 },
 {
  "flavor": "The hills surrounding the valley you are passing through appear to undulate and move, as if alive! As you travel a little further, you find the earth opens up before you, exposing an unholy maw that threatens to devour the entire Posse!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+"
   },
   {
    "label": "Passed",
    "text": "Gain 25 XP and the Hero has escaped."
   },
   {
    "label": "Failed",
    "text": "Any Cart or Horse you were riding falls into the maw and is lost, you are now traveling on foot. You lose 1 Sanity permanently from the terrifying ordeal."
   }
  ]
 },
 {
  "flavor": "The Heroes happen upon some Scafford Gang bandits, armed with rifles, in the middle of robbing four travelers in a stagecoach. From your position you can ambush the whole group relatively easily.",
  "parts": [
   {
    "text": "If there are any Heroes with the 'Outlaw' keyword and none with 'Law', Go to 69a. If there are any Heroes with the 'Law' keyword or none with 'Outlaw', Go to 25a."
   }
  ],
  "go": [
   "69a",
   "25a"
  ]
 },
 {
  "flavor": "The Heroes come across a deep arroyo, its sandstone cliffs layered in sunset pastels and honeycombed with small holes. As the Heroes make their way through this area, the holes around them suddenly start bursting forth with hundreds and hundreds of dark stone scorpions!",
  "parts": [
   {
    "label": "Test",
    "text": "Agility 5+ or Luck 5+"
   },
   {
    "label": "Passed",
    "text": "Gain 20 XP and the Hero has escaped the scorpions without being harmed."
   },
   {
    "label": "Failed",
    "text": "Any Hero that fails this test is stung by the scorpions and afflicted with a horrible poison. If not treated at a Doc's Office within 5 days ($100 treatment), the Hero will permanently lose D6 Health."
   }
  ]
 },
 {
  "flavor": "Draped in rags, a group of Indians walk along the path, barely able to hold themselves up. They look to have been stricken with some strange malady, leaving a trail of snot, mucus, and vomit.",
  "parts": [
   {
    "text": "Each Hero Chooses: Attempt to help (Go to 79a) or Keep your distance (Go to 03a)."
   }
  ],
  "go": [
   "79a",
   "03a"
  ]
 },
 {
  "flavor": "Pilgrims dressed in tattered rags with sores on their feet are on their way to a holy site and ask the Posse for food and alms. They are the sorriest, saddest lot you've ever come across and the stink from their unwashed bodies is almost overpowering.",
  "parts": [
   {
    "text": "If there are any Heroes with the 'Holy' keyword in the group, Go to 10a. Otherwise, Go to 38a."
   }
  ],
  "go": [
   "10a",
   "38a"
  ]
 },
 {
  "flavor": "You see a horrible portent of things to come and the future does not look good for your group. Perhaps a death or a horrible evil, this is definitely a most terrible vision of your future.",
  "parts": [
   {
    "text": "Add a Growing Dread card to the stack at the start of the next Adventure."
   }
  ]
 },
 {
  "flavor": "An odd crystalline growth protrudes from the ground off in the distance.",
  "parts": [
   {
    "text": "The group has discovered a patch of Dark Stone, sitting out amongst the wilderness. While the discovery is potentially bad news for the world, the group is happy to help themselves to the precious substance. Each Hero receives 1 Dark Stone."
   }
  ]
 },
 {
  "flavor": "The group rounds the corner to find a fella swinging violently from a crude gallows. A crowd of ne'er-do-wells gathered beneath him scatter at the sight of the Posse. Clearly this isn't an official hanging. The group only has seconds to act!",
  "parts": [
   {
    "text": "All Heroes who can, make a Ranged attack at -1 To Hit. If any Heroes hit with their Ranged weapon, the Hanged man is free and the group gains 50 XP. Otherwise he dies swinging on the rope. The man thanks you for saving his life, but seems more angry than anything. It seems he was expecting someone named 'Blondie' to shoot him down, but he's apparently nowhere to be found."
   }
  ]
 },
 {
  "flavor": "An old ring is sticking out of the dirt, glinting from the sunshine in a shallow river bed.",
  "parts": [
   {
    "text": "A Random Hero can claim the ring if they like. The Ring is an artifact that may be used Once per Adventure to ignore an Exploration Token uncovered by that Hero after it is revealed and draw a new one. This effect causes D8 Corruption Hits each time it is used. The Ring is worth D6x$100."
   }
  ]
 },
 {
  "flavor": "A woman is heading to a town to be reunited with her long lost love and needs an escort. She asks the group if they can assist her.",
  "parts": [
   {
    "text": "If the Posse agrees to escort the woman, they must travel to the town that her lover lives in. Roll D20 and consult the Town chart. If the group goes to a Mine while the woman travels with them, she will be also be killed if the Darkness escapes and/or the mission is failed. Upon arrival at the Town, Go to 94a. Otherwise, if the group refuses to help, you continue on and each Hero takes 1 Corruption Hit for the guilt they feel."
   }
  ],
  "go": [
   "94a"
  ]
 },
 {
  "flavor": "A big blue box sits in the middle of nowhere. It reads 'Police Box' along the side, but there doesn't appear to be anyone around.",
  "parts": [
   {
    "text": "Gain 25 XP. The Posse finds the door to this mysterious blue box to be locked and no amount of force can get the darn thing open. Then without the warning, the door swings open and a curly-haired stranger with a long, colored scarf peaks his head out and yells back into the box, 'Romana, this isn't Gallifrey! I say, where the bloody blazes are we?' He takes one look at the group with its assorted weaponry and says, 'Well, not here for long I should hope. Let me go get you a jelly baby.' and closes the door behind him. The blue box makes a strange sound and simply fades from existence."
   }
  ]
 },
 {
  "flavor": "A small copse of trees that grows in a perfect circle lies before you. In the center of the circle lies a plaque with an inscription that simply lists what appears to be a random collection of numbers.",
  "parts": [
   {
    "label": "Test",
    "text": "Cunning 6+"
   },
   {
    "label": "Passed",
    "text": "The group deciphers the numbers and reveals the location of something on their map. Roll D20 and consult the Town chart. The location they've deciphered lies one hex to the northeast of the Town rolled. When that location is reached, Go to 37a."
   },
   {
    "text": "Stop all movement for the day. The group has a grand battle with some tall, slender inhuman monsters. The Posse manages to find cover, but unfortunately as soon as you turn away, you forget the entire experience."
   }
  ],
  "go": [
   "37a"
  ]
 },
 {
  "flavor": "It is eerily quiet... Too quiet.",
  "parts": [
   {
    "text": "Stop all movement for the day. The group has a grand battle with some tall, slender inhuman monsters. The Posse manages to find cover, but unfortunately as soon as you turn away, you forget the entire experience. Wait... why are your weapons drawn? Some Heroes in the group have random marks on their faces as if they've been counting something. Hmmm. Odd. Also, two days have inexplicably passed by."
   }
  ]
 },
 {
  "flavor": "Just off the beaten path sits a bronze statue of some unidentified man. There is no plaque or explanation of who the figure is or why a statue has been made of him, but there are some bleached bones at the foot of the statue. The figure itself shows a smiling, bearded man beckoning to a small openable chest at his feet. The chest is empty.",
  "parts": [
   {
    "text": "For every $100 that a Hero places in the chest, roll D6: 1 Take D8 Wounds, the Hero is wracked with a horrible pain; 2-3 Gain D6 Dark Stone, the money appears to have been magically transmuted; 4-5 The $100 that the Hero placed in the box has transformed into D6+1x$100!; 6 Gain a random Mine Artifact card."
   }
  ]
 },
 {
  "flavor": "The Posse stumbles upon an ancient burial mound, this mound doesn't seem to match any known Indian tribes' practices and looks older than dirt. There is a stone tablet written in an unknown language that seems to give some kind of warning, but the death's head skull that is carved into it has three eye sockets instead of two.",
  "parts": [
   {
    "text": "Choose: Enter the burial mound (Go to 40a) or Continue on your way (Go to 16a)."
   }
  ],
  "go": [
   "40a",
   "16a"
  ]
 },
 {
  "flavor": "A group of friendly Indians have set up a temporary trading post nearby with various items and bits of gear for sale arranged inside a circle of tipis. A sentry eyes your group as you make your approach.",
  "parts": [
   {
    "text": "If anyone in the Posse has the keyword 'Paleface', Go to 35a. If anyone in the Posse has the keyword 'Kemosabe' or 'Tribal', Go to 84a. If no one in the group has either of the above keywords associated with them, Go to 19a. In cases of conflict, choose between either of the first two decisions."
   }
  ],
  "go": [
   "35a",
   "84a",
   "19a"
  ]
 }
];
export const terrain = {
 "desert": [
  {
   "flavor": "Bones litter the area, bleached white bones of all descriptions. Some are human, but most are from species you couldn't even begin to imagine.",
   "parts": [
    {
     "label": "Test",
     "text": "Lore 6+"
    },
    {
     "label": "Passed",
     "text": "You have identified a rare and valuable set of intact skeletal remains that fetch top dollar in certain archaeological circles. The Posse gains D3x$100 at the next Town when a passing Archaeologist buys the bones off of you."
    }
   ]
  },
  {
   "flavor": "Some black magic has tainted the Posse's water. The horses are stumbling and the group struggles forward, to a shimmering line of blue in the distance.",
   "parts": [
    {
     "text": "Every day each Hero loses D6 from their Max Health until the Posse travels to a hex containing water or an undestroyed Town. As soon as the Heroes have traveled to a safe hex, their Max Health is restored, though their current Health remains at the lowered level until they are Healed."
    }
   ]
  },
  {
   "flavor": "You suddenly have a vision of a great field of stars. A patch of the stars appears to be moving in a great chaotic dance when suddenly one of them shoots out of the pack towards you and blinds you.",
   "parts": [
    {
     "text": "Until the end of the next Adventure, a Random Hero is blinded by some bizarre astronomical vision. That Hero is -2 to all Range To Hit rolls and will Hit another Hero in Line of Sight for each 1 or less rolled on Range To Hit rolls."
    }
   ]
  },
  {
   "flavor": "A caravan of riders on camel-back wearing exotic robes are traveling across this barren landscape, casting fearful glances at the heavily armed and dangerous-looking Posse. These strange travelers don't seem to speak any language you've ever heard of.",
   "parts": [
    {
     "label": "Test",
     "text": "Lore 5+ or Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "You manage to start up a basic dialogue with these travelers using hand gestures. They are traders from a distant land that have somehow ended up here in this desert. They offer to sell you some strange trinkets in exchange for some gold and information about this area. Draw 3 Mine Artifact cards, you may Purchase each Artifact for double the Sell value listed on the card."
    },
    {
     "label": "Failed",
     "text": "Neither group can make out the other and the caravan rides on without incident."
    }
   ]
  },
  {
   "flavor": "The markings are obvious enough - heat shrunken heads on stakes. Before you lies sacred Indian lands, and the way around is without water.",
   "parts": [
    {
     "text": "If the Posse moves again this day, each non-Tribal Hero in the Posse becomes Cursed and is -1 Max Grit until they can have an Exorcism of Madness Ritual performed at a Church. The Exorcism is performed as usual but removes this Curse instead of removing any Madness. Any Hero with the keyword 'Kemosabe' loses that keyword, while any Heroes without the keyword 'Tribal' or 'Kemosabe' gains the keyword 'Paleface'."
    }
   ]
  },
  {
   "flavor": "Ahead of you, something is traveling through the sand at an incredible speed. You only have moments to act before it reaches the Posse's position!",
   "parts": [
    {
     "text": "Each Hero rolls their Agility and adds up the dice rolled. The Hero with the lowest resulting number takes D6 Hits and rolls another D6. On a roll of 1, they have lost their horse as well. If more than one Hero is tied for lowest, they each make these rolls separately."
    }
   ]
  },
  {
   "flavor": "Long before you see them, you hear the steady throb of the drums. On a low rock outcropping, an Apache shaman and a dozen acolytes are swaying in trance as they dance around a post. Talon's are skewered into their chests, as they lean backwards, held above the ground by their tearing skin and taunt leather cords.",
   "parts": [
    {
     "text": "The Shaman is performing a ritual to drive back the Darkness, and it affects all who have been touched by it, including the Heroes! Any Heroes carrying Dark Stone may either drop the Dark Stone they are carrying (it shatters and is lost) or they must roll for Corruption for each Dark Stone, item with a Dark Stone symbol, or Dark Stone Upgrade that they carry."
    }
   ]
  },
  {
   "flavor": "The Posse rides down yet another decline, and up another rim. This is all they have been doing for hours, or has it been days? The sands themselves seem to be shifting all around you, as if something is rearranging the landscape around you to confound your efforts.",
   "parts": [
    {
     "text": "Stop all movement for the day. D3 days have passed before the Posse is able to get its bearings again."
    }
   ]
  },
  {
   "flavor": "This desert steppe is bitter cold. Pure white snow blows across sandy dunes in an odd contrast and the Posse is caught up in a terrible snowstorm. As quickly as it comes, the snowstorm dies down, but all around you see an ancient city that definitely wasn't there before...",
   "parts": [
    {
     "text": "The Posse immediately begins an Overland Mission [Targa:5]. Re-roll if you do not own City of the Ancients. Upon completing the Mission, the Posse returns to this same Overland map hex."
    }
   ]
  },
  {
   "flavor": "A large pale snake with spines running all down its back slithers through the sand. Suddenly it rears up, a cloud of dust forms around it as it twists and flails creating a whirlwind. The whirling Sand Snake moves towards the Posse...",
   "parts": [
    {
     "text": "Every Hero gains 15 XP and takes D6 Wounds with no Defense as they try to fend off the vicious Sand Snake. Until the end of their next Adventure, each Hero that carries a Gun is unable to use that Gun as it has become clogged with sand."
    }
   ]
  },
  {
   "flavor": "A few dust devils blow around here and there, but otherwise, it's pretty boring out here in the middle of the desert.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "Scattered about in the middle of this desert area are some crates, with no tracks or any other indication of how they got there. It seems downright weird that they'd be out here.",
   "parts": [
    {
     "label": "Choose",
     "text": "Start opening the crates"
    },
    {
     "label": "Test",
     "text": "Strength 6+"
    },
    {
     "label": "Passed",
     "text": "For each 6+ rolled, gain 10 XP and draw a Loot card. For each 1 rolled, Ambush! - D3 Tentacles are placed Ambushing the Posse!"
    },
    {
     "label": "Choose",
     "text": "Ignore them and move on. Each Hero takes 3 Horror Hits doing 2 Sanity Damage each as the desert around you seems to take on a sinister character to it and the sun beats down especially hard on you, causing some hallucinations."
    }
   ]
  },
  {
   "flavor": "There is a crack in the fabric of reality here that threatens any who would look upon it!",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 5+"
    },
    {
     "label": "Passed",
     "text": "Gain 15 XP and you may recover 1 Grit."
    },
    {
     "label": "Failed",
     "text": "You lose D6 Sanity ignoring Willpower. If the Posse ends their movement for the day on this hex, they must perform this encounter again."
    }
   ]
  },
  {
   "flavor": "The lines of experience mimic the cracks in the arid earth, as you stare into the Indians face. He has the drop on the Posse as he stares down the iron of his rifle.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 6+"
    },
    {
     "label": "Passed",
     "text": "If at least one Hero is successful, the Indian Tracker tells you what lies for you further on. You may reveal an Exploration Token for an adjacent hex without triggering its result until you Move onto that hex (it triggers automatically without a Search action). Otherwise the Posse Moves to a random hex and each Hero takes D6 Hits as the Indian chases you away."
    },
    {
     "label": "Failed",
     "text": "The Posse Moves to a random hex and each Hero takes D6 Hits as the Indian chases you away."
    }
   ]
  },
  {
   "flavor": "In the distance the Posse hears a low droning sound. Off to the north they can see a cloud of dust fast approaching. With a scream, the horses begin to panic as the droning becomes a loud roar...",
   "parts": [
    {
     "text": "In the ensuing chaos, the Posse becomes separated. Each Hero in the Posse rolls on the Random Hex Diagram and moves their Hero to that hex."
    }
   ]
  },
  {
   "flavor": "Strong winds here have blasted some sand dunes away, revealing what appears to be an entrance to a sprawling structure underneath. A pair of horse heads carved into a relief here is the only clue you have as to who once dwelt here.",
   "parts": [
    {
     "text": "The Posse may immediately begin an Exploration Mission [Basic:2], otherwise, nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "The circling vultures that have been mocking the Posse for days seem to have found something more interesting in the distance. Kicking aside the damnable vermin, a man half stripped of his flesh is sprawled. A letter is clutched in his bony fist. Cracking the fingers, the party reads the dead-man's letter and immediately regret it as his tale of madness and depravity unnerves even the strongest among you.",
   "parts": [
    {
     "text": "Each Hero immediately takes Horror Hits, with each doing 2 Sanity Damage. Each Hero that takes 4 or more Sanity Damage as a result rolls once on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "You make your way over the top of a particularly large dune and see below you an almost perfectly formed, smooth cone-shaped hole in the sand, almost 100 feet across. At the bottom of this feature, something shiny catches your eye.",
   "parts": [
    {
     "text": "A Random Hero may repeatedly roll 5D6 to see if they're able to retrieve something from the bottom. Once started, they may not stop until all dice are either 1's or 6's. Whenever a 1 or 6 is rolled, set that die aside. If you get three 1's, then take D6 Wounds from a giant sand lion that erupts from the bottom of the pit. If you get three 6's, then you may draw a Mine Artifact card."
    }
   ]
  },
  {
   "flavor": "A small leaning building no bigger than an outhouse with an inferiority complex stands out on the desert like a palm tree on the moon. The building is a saloon that promises the best quality whiskey in these parts.",
   "parts": [
    {
     "text": "You may buy Purchase Items or Entertainment Services from here as if you were at a Saloon Town Location (do not roll for Location Events). However, this Saloon is too small and out of the way and has no Saloon Girl Troupe."
    }
   ]
  },
  {
   "flavor": "An Indian returning from a vision quest is recovering from taking peyote. He tells you of some things that he saw while he walked, though even he's not sure if what he saw was real or not.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "forest": [
  {
   "flavor": "You catch sight of a trail of blood. It starts as a trickle at first, but gradually begins to fill out until eventually you find a pool of it, along with a pile of bodies. Some savage beasts tore these people limb from limb and feasted upon their entrails. You don't know what kind of creature could do such a thing, but that howl you just heard off in the distance sounded more than wolf. The howls are getting closer.",
   "parts": [
    {
     "text": "Each Hero makes a series of D6 rolls, as many as it takes until at least one Hero rolls a 6. If a Hero rolls a '6' during this time, that Hero gains 15 XP, recovers 1 Grit, and may stop rolling. The first Hero to roll a '1' takes D8 Horror Hits and everyone stops rolling at that point. If no one rolls a '1', then the encounter is over."
    }
   ]
  },
  {
   "flavor": "With a muffled crash, a tree falls in the distance causing a cloud of squawking birds to fill the air. Something massive is making it's way towards the Posse!",
   "parts": [
    {
     "text": "If the Posse does not move at least 2 hexes away within the same day, they are ambushed by a single XL Enemy in a fight on an Overland battlemap. This XL Enemy has +D8 Health, does +2 extra damage, and has 2 Epic abilities no matter the level of the Posse. Each Hero draws two Loot cards if the Monster is defeated."
    }
   ]
  },
  {
   "flavor": "A small company of US cavalrymen have ridden into this area in search of Outlaws. Knowing the danger around these parts, they offer to let you ride along with them for the remainder of their mission here.",
   "parts": [
    {
     "text": "For the remainder of this day, you may ignore any 'Attack' or 'Ambush' results you get when performing an Overland 'Search' action. However, any Clue Icons or Encounters that trigger a Fight are unaffected."
    }
   ]
  },
  {
   "flavor": "The forest around you is filled with interesting karst caves and clay tunnels. In some places, the ground is very ready to collapse and dump the heroes into the wet clay pits below.",
   "parts": [
    {
     "text": "For the rest of the day, the Posse rolls a D6 whenever they enter a hex. On a roll of 1, the Posse falls into one of the pits and must go directly into an Escape Mission [Basic:5] to exit the caves. If any Heroes in the Posse have the keyword 'Scout', they may avoid this Mission if they want."
    }
   ]
  },
  {
   "flavor": "While wading through undergrowth the Posse stumbles across a family of bears at play. It all happens so fast. The cubs look at you - eyes wide. The horses smell the bears and ready for running for their lives. The mother bear rears up on two legs, roars, and gives chase.",
   "parts": [
    {
     "text": "The Posse must immediately move in some direction using the Random Hex Diagram (does not count against Overland movement for the day) or else a Random Hero loses their Horse. If the Random Hero does not have a Horse to lose, they roll on the Injury Chart instead."
    }
   ]
  },
  {
   "flavor": "As you pass through this wooded area, you can hear the sounds of small, laughing children all about you. Some are singing what sounds to be a nursery rhyme in a language that you've never heard before. While it starts off low, it gradually begins to overpower your senses.",
   "parts": [
    {
     "text": "Each Hero in the group takes 1 Sanity Damage, ignoring Willpower. For the rest of the day, each Hero suffers an additional 1 Sanity Damage each time you enter a Forest hex."
    }
   ]
  },
  {
   "flavor": "You walk through the forest, marveling at the age and size of some of the trees in this part of the forest, when underfoot you hear faint cries of horror from men, women, and children. You look below upon the devastated ruins of a miniature town. As you raise your boot, you see to your horror stains of red and tiny humanoids clinging for dear life onto the soles of your boot, some falling many inches to their death. Some brave souls mount a counterattack against your monstrous incursion into their small town, but to no avail, your destruction of their once peaceful way of life is utter and complete.",
   "parts": [
    {
     "text": "To right this most terrible wrong, you may stop movement for the day and spend the next D3+1 days in this area helping to rebuild this tiny Town that you so mercilessly trampled over. If you spend the time, lose D6x$25 helping to rebuild, but recover 1 Grit. If you decide not to help, gain D3 points of Corruption (no Willpower save) and along with another D3 Corruption Hits."
    }
   ]
  },
  {
   "flavor": "A blinding flash and the ancient forest is transformed for a moment into a land of black and white lines. High on a hillock howl a pack of dire wolves, each rivaling a horse in size. They appear to be hungry.",
   "parts": [
    {
     "text": "Each Hero makes three rounds of Attacks (Melee or Ranged). If a Hero does not do at least 5 Damage between all of their Attacks (Wolves have Defense 0), their Mount is Killed."
    }
   ]
  },
  {
   "flavor": "A burning tree stands apart from the other trees, the flame never wavering or dying. As you approach the tree, a voice older and angrier than anything you've ever heard before booms out from all around you. The ancient tree accuses you of trespassing and demands a sacrifice from you.",
   "parts": [
    {
     "text": "Each Hero must sacrifice 1 Dark Stone or an item with a Dark Stone icon. Any Hero that fails to make an offering to the Flame-Leaf gains a Curse 'Fire-blood'. Whenever a Hero with 'Fire-blood' takes a Wound from any source, they also take 1 Sanity damage with no Willpower save and are -1 Initiative per Wound. This Curse can be removed at a Church Town Location using the Exorcism of Madness ritual. The Exorcism is performed as usual but removes this Curse instead of removing any Madness from the Hero."
    }
   ]
  },
  {
   "flavor": "Beneath a thick canopy of trees in the middle of the forest, you find a ramshackle log cabin run by a pair of brothers. One is crippled from the waist down, the other is blind. Despite their handicaps, they have a wide range of useful things for sale.",
   "parts": [
    {
     "text": "You may buy Purchase Items from here as if you were at a Frontier Outpost Town Location (do not roll for Location Events)."
    }
   ]
  },
  {
   "flavor": "This part of the forest is filled with petrified trees, though some craftsman appears to have gone through and carved hideously deformed faces on each and every one of these trees. The workmanship is amazing as it appears as though those horrible stone faces are following you no matter where you walk. You might never live to know how that was accomplished.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "Hanging children is beneath contempt, but words escape you when it comes to hanging babies. Upon closer inspection though, it appears to be a tree covered in children's dolls hanging from every branch. Bones of some small animals and even some bigger ones liner the base of the tree. There doesn't seem to be a wind in the air, but those hanging dolls are moving as if there was...",
   "parts": [
    {
     "text": "The Hero with the most Dark Stone and/or items with Dark Stone symbols is attacked! That Hero must roll D6 Escape tests (Escape 3+). For each Escape test that they fail, that Hero takes 1 Sanity Damage with no Willpower save."
    }
   ]
  },
  {
   "flavor": "Before you can react, you all find yourselves caught in a series of spiderwebs. The more you struggle, the more it seems to attract the Void Spiders that have made their home here!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+"
    },
    {
     "label": "Passed",
     "text": "Any Heroes that successfully pass this test may go back to help another Hero that failed their Agility test (that Hero may reroll their test, each Hero may only be helped once), but the Hero that is going back must immediately roll another Agility 4+ test. Those that fail this test must roll once on the Injury Chart."
    },
    {
     "label": "Failed",
     "text": "Must roll once on the Injury Chart."
    }
   ]
  },
  {
   "flavor": "A group of brawny men are busy cutting down trees in this part of the forest. They don't pay you much mind as the work they're doing looks strenuous enough. As you're about to leave this area, horrible cries erupt from deep in the woods where a group of lumberjacks had been walking to. The Heroes find a grisly scene of carnage as body parts and blood are splashed about in equal measure. Something butchered these men with little remorse.",
   "parts": [
    {
     "text": "The next time an Exploration Token is flipped while in this hex or any adjacent Forest hexes, draw an additional Threat card with 2 Epic abilities and begin an Overland battle in addition to whatever else is on the Exploration Token."
    }
   ]
  },
  {
   "flavor": "You fall victim to some sort of trap and a group of Hunters pop out. They were trying to catch some vicious wolves that have been raiding the area. There is a bounty on every wolf tongue - which can also be used to pay taxes.",
   "parts": [
    {
     "text": "The Posse loses half their Move Points (rounded down) for the day as they get themselves sorted out and the Hunters insist on paying you back with drinks for your trouble."
    }
   ]
  },
  {
   "flavor": "Some Outlaws have just robbed a Frontier Outpost bank and are carrying money in assorted bills and coins as they make their way back to their hideout.",
   "parts": [
    {
     "text": "If you choose to rob the Outlaws, begin an Overland battle against a group of Outlaws with 1 Elite ability. If you successfully defeat the Outlaws, gain D3 x$100 from the Outlaws' ill gotten gains. Otherwise, the Outlaws continue on their way and make off with the loot."
    }
   ]
  },
  {
   "flavor": "As you start to search the area, the Posse finds a set of massive gates, overgrown with moss, vines, and bushes. This appears to be the site of an ancient complex that once stood here. While any other structures that once stood above ground have been worn away, you find an entrance that leads you down below into the bowels of the earth.",
   "parts": [
    {
     "text": "If you decide to explore underground, stop all movement for the day and immediately begin an Exploration Mission [Basic:2]. Standard Rules, Rewards, & Failure conditions apply."
    }
   ]
  },
  {
   "flavor": "A little ways off the path, an abandoned campsite can be seen. The tents are in tatters, flapping in the wind, the packs and crates ransacked. No sign of the occupants, dead or alive...",
   "parts": [
    {
     "text": "Each Hero may make a Scavenge roll to determine if anything is found. If any of the Heroes roll a 1 or if no Heroes succeed on the Scavenge roll, then none of the Heroes find anything of value."
    }
   ]
  },
  {
   "flavor": "You think you may have read about them in school books when you were a child, but overhead you catch sight of some monkeys, swinging from branch to branch. For a time you're struck by how adorable they look, until you realize that the entire Posse is surrounded by them. Their eyes glow red and one monkey, twice the size of the others, stands up on its hind legs and bares his teeth at you.",
   "parts": [
    {
     "text": "If the Posse decides to stand their ground, each Hero takes D8 Hits from the swarms of monkeys attacking them. If the Posse decides to flee, each Hero makes an Agility 5+ test. If failed, that Hero loses a Random Gear Item in the confusion of their escape."
    }
   ]
  },
  {
   "flavor": "A friendly Indian Shaman is out collecting herbs and hails your Posse. He advises you of what he's seen just a few miles away on his way here.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "mine": [
  {
   "flavor": "This Mine appears to be leaking some sort of dark black, oily substance. The stuff seems to be toxic to plants and animals, so it might be best if you shut it off at its source.",
   "parts": [
    {
     "text": "The Heroes may immediately go on an Exploration Mission [Basic:2] to find the source of the leak in the Mine and fix the problem. When the Heroes find their first Dead End Room and have defeated any Enemies there, they have found the source of the leak here and can fix it. If the Mission is failed or not taken, the dark black substance continues to leak out and poisons the local water supply. A shop owner is killed and his business falls into ruin. Destroy 1 Random Building from the nearest Town. If successful, each Hero gains 30 XP and finds D3 Dark Stone nearby."
    }
   ]
  },
  {
   "flavor": "As you poke around the area, the ground beneath you suddenly gives way! You all fall down into a cavern beneath the ground, with no clear way to crawl back out. You appear to be in the middle of a network of caves, maybe one of them leads back up to the surface?",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 5+"
    },
    {
     "label": "Failed",
     "text": "Any Heroes that fail take D6 Wounds (no Defense save). You must immediately begin an Escape Mission [Basic:5] in this Mine to get out. All normal conditions apply."
    }
   ]
  },
  {
   "flavor": "You cautiously poke around near the entrance of the Mine, your gaze at full attention on the Mine entrance lest something pour forth and catch you unawares. As you walk along, suddenly your foot gets stuck. You quickly look down to see a skeletal hand wrapped firmly around your ankle!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+"
    },
    {
     "label": "Passed",
     "text": "Gain 20 XP."
    },
    {
     "label": "Failed",
     "text": "Each Hero that fails this roll takes D6 Horror Hits as they try to fight to get their feet free of these skeletal hands."
    }
   ]
  },
  {
   "flavor": "There's a terrible stench emanating from this Mine, worse than the smell of the dead. It's as if a demon were using this Mine as his own personal pit latrine.",
   "parts": [
    {
     "label": "Test",
     "text": "Strength 5+"
    },
    {
     "label": "Failed",
     "text": "Those that fail are -1 Defense until the end of your next Adventure."
    }
   ]
  },
  {
   "flavor": "As you search around the Mine entrance, one of the Hero's legs becomes trapped in some sort of mechanical contraption. The Trap must be a way for some foul monster to catch themselves some food!",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 6+"
    },
    {
     "label": "Passed",
     "text": "Gain 30 XP and the trapped Hero is freed."
    },
    {
     "label": "Failed",
     "text": "That Hero takes D3 Hits. Each Hero may attempt the test. If all Heroes are unsuccessful, Ambush! - Draw a Threat. The trapped Hero will be unable to move during this Fight. After the Fight, if the Posse is victorious, the trap releases and the Hero may move freely again."
    },
    {
     "text": "A Random Hero becomes trapped and takes D3 Hits."
    }
   ]
  },
  {
   "flavor": "Terrible things burst forth from the Mine entrance and have you surrounded!",
   "parts": [
    {
     "text": "Ambush! - Draw a Threat card."
    }
   ]
  },
  {
   "flavor": "A pale, nude woman looks teasingly out from the Mine entrance, a lantern in one hand and nothing but her other hand to cover the rest of her body. She beckons you closer to come feel her warmth.",
   "parts": [
    {
     "text": "All Male Heroes: Spirit 5+ test. Those that fail run headlong after the Woman, unmindful of the dangers and disappear into the Mines after the Woman. They appear minutes later, frenzied and half-mad, each rolls once on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "A beautiful woman in a tattered dress with tears streaming down her face cries out to you from the Mine entrance. Something unseen behind her pulls her back in.",
   "parts": [
    {
     "text": "The Heroes may immediately go on a Search Party Mission [Basic:4] to attempt to rescue the woman. If the Posse chooses not to, they suffer D6 Corruption Points (ignoring Willpower), as their cowardice weighs heavily on their souls. Each Hero's reward for rescuing the woman is $100 and +1 Sanity."
    }
   ]
  },
  {
   "flavor": "You've just about searched the area and are headed out when you turn back around and where there was nothing a second ago you now spy a group of spectral figures all staring out at you. They look to have once been miners, their spirits now stare coldly out at the living through empty sockets. Their sense of hatred towards the not-dead is palpable and you feel their cold icy gaze stabbing you in your brain.",
   "parts": [
    {
     "text": "Each Hero must immediately spend 1 Grit or take D8 Horror Hits."
    }
   ]
  },
  {
   "flavor": "You call out into the Mine and hear your own echoes somehow distorted. Your own voice reverberates back to you and echoes within your skull. It's become changed and alien, despite being your own. Try as you might to distract yourself from the sound, you can't shake it and it begins overwhelming you.",
   "parts": [
    {
     "text": "Each Hero in the Posse takes D6 Horror Hits. If more than half the Posse takes Sanity Damage from this, the Posse is routed and you flee in terror. Move the Posse 1 hex using the Random Hex Diagram (does not count against your movement for the day)."
    }
   ]
  },
  {
   "flavor": "You call out into the Mine and hear only echoes. Your mind wants to fill in the gulf with the roars of terrible monsters or the moans of the hungry dead, but there is nothing but silence. It's unsettling, but peaceful. In another time you wouldn't have thought anything of it. You relax your grip on your pistol just a little bit, it seems all clear for now.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "A crude, handwritten sign has been nailed to one of the beams along the entrance to the Mine. In a dark, brownish script it reads: \"here men die.\" The rough letters look to have been written by an animal, but what animal knows their letters?",
   "parts": [
    {
     "text": "The next time you start a Mission, add a Growing Dread card to the stack immediately."
    }
   ]
  },
  {
   "flavor": "A swarm of large, iridescent beetles pours out of the mouth of the Mine. Their mandibles produce a slight spark, which appears as a crackling light coming from this swarm. They fly right through the Posse, getting into every nook and cranny and crevice. Some of the little buggers seem to have even developed a taste for some of the supplies you're carrying with you.",
   "parts": [
    {
     "label": "Test",
     "text": "Luck 4+"
    },
    {
     "label": "Failed",
     "text": "Those that fail the test must discard a Random Side Bag Token. If the Token discarded is Dynamite, roll a D8. If a 1 is rolled, the Dynamite is ignited by the beetles sparking mandibles. All Heroes take D6 Wounds (no Defense)."
    }
   ]
  },
  {
   "flavor": "From the opening that leads down into the Mine you hear somebody whistling a queer melody, yet it somehow seems to fill your hearts full of courage.",
   "parts": [
    {
     "text": "Each Hero recovers 1 Grit."
    }
   ]
  },
  {
   "flavor": "An elderly prospector wanders out of the Mine with a thirsty look in his eye and the strong smell of urine, booze, and vomit emanating from his unwashed body. He asks if you might spare him a drink.",
   "parts": [
    {
     "text": "If the Posse gives up an alcoholic Side Bag Token, the old coot warms up to you and tells the Posse a riveting story about his younger days of glory when he was adventurin', before he took that damn arrow in his knee. Each Hero gains 20 XP and recovers 1 Grit."
    }
   ]
  },
  {
   "flavor": "Amongst some clumps of grass just outside the Mine entrance, you spy something shiny!",
   "parts": [
    {
     "text": "You discover some nuggets of gold that somebody dropped here, most likely pulled up from the Mine long ago before Dark Stone was discovered. The Posse finds gold scattered about the area totaling D3 x$50, to be split equally among the Posse."
    }
   ]
  },
  {
   "flavor": "Another group of Adventurers bursts out of the Mine, kissing the ground in front of you and looking at the Sun like a long lost family member. They try to go through their tale, but adrenaline is still coursing through their veins and they can barely construct any sentences that make any sense to you. Maybe if you could calm them down somehow you might get something worthwhile out of them.",
   "parts": [
    {
     "text": "If the Posse makes Camp at least one hex away from this Mine today, you camp down with the Adventurers for the night. Each Hero gains 30 XP. If at least one Hero gives up an alcoholic or herbal Side Bag Token, the Posse gains an additional Revive token as well for use on their next Mission."
    }
   ]
  },
  {
   "flavor": "Some enterprising miners have set up shop outside this Mine. Despite the dangers in these Mines, they occasionally make trips down into the Mines to pull up whatever treasures they can find and are ready to make a deal.",
   "parts": [
    {
     "label": "1-4",
     "text": "Dark Stone - price is D3 x$25 each"
    },
    {
     "label": "5",
     "text": "Draw a Gear card - price is the listed value on the card."
    },
    {
     "label": "6",
     "text": "Draw a Mine Artifact card - price is twice the listed value on the card."
    }
   ]
  },
  {
   "flavor": "Someone seems to have left a mine cart out here on a track. On top are a bunch of piled up rocks. There's a big boulder on top that's pretty heavy, but just underneath you think you might see some Dark Stone!",
   "parts": [
    {
     "label": "Test",
     "text": "Strength 5+"
    },
    {
     "label": "Passed",
     "text": "Each Hero gains 25 XP and 1 Dark Stone after the boulder is moved."
    },
    {
     "label": "Failed",
     "text": "If any Heroes fail this test, the boulder comes crashing down and a Random Hero rolls once on the Injury Chart. Regardless, each Hero gains 25 XP and 1 Dark Stone after the boulder is moved."
    }
   ]
  },
  {
   "flavor": "As you poke around the entrance to the Mine, you see a scrap of paper fluttering behind a hidden alcove. You move the rock out of the way and uncover what looks to be an old map. Some old prospector must've drawn this map years ago and hid it here.",
   "parts": [
    {
     "text": "The next time you enter this Mine on any Mission, you gain the Old Map Gear item."
    }
   ]
  }
 ],
 "mountain": [
  {
   "flavor": "A lonely mountain pass is guarded by a horde of Enemies, denying all passage.",
   "parts": [
    {
     "text": "Unless the Posse fights a High level threat, you must stop all movement for the day as you search for another way around this group."
    }
   ]
  },
  {
   "flavor": "A few pebbles bounce by at first, without anyone paying attention, but when the mountain's face begins to slide, all bets are off.",
   "parts": [
    {
     "text": "Roll 2D6. Collectively, the Heroes must take that many Hits, but may decide how those Hits are distributed amongst the Heroes. You have one minute to decide or all Heroes each take that many Hits."
    }
   ]
  },
  {
   "flavor": "The ground about you begins to rumble as you realize that you appear to be on a dormant volcano that has once again become active and is about to start spewing lava!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 5+"
    },
    {
     "label": "Failed",
     "text": "Any Hero that fails has lost any Boots they were wearing, unless the Boots provided some kind of resistance or immunity to Fire effects."
    }
   ]
  },
  {
   "flavor": "If it weren't for the time of season the little log cabin would never be seen by the Posse. This would probably have been for the best, for there now stands before you a man with a sawed-off shotgun, accompanied by wolves and a great bear.",
   "parts": [
    {
     "text": "If the Posse collectively has more Corruption points than the # of Heroes x 2, then the Mountain man and his animal allies attack you! Each Hero takes D6 Hits and rolls a D6. On a roll of 1, that Hero has lost 1 Dark Stone, an item with a Dark Stone icon, or an item with a Dark Stone Upgrade attached (your choice)."
    }
   ]
  },
  {
   "flavor": "A recent landslide has exposed a fossil. The fossil does not appear to be like any creature you've ever seen before, living or dead. Surely a learned fellow would be interested in having a look at this thing.",
   "parts": [
    {
     "text": "Each Hero that can may take one Fossil item. Each Fossil may be sold at a Doc's Office for D6x$50."
    }
   ]
  },
  {
   "flavor": "The Posse travels through a wet mist of low cloud formations feeling miserable. They are drawn out of their black thoughts when the mountain peaks begin to sing a sort of song. It's almost as if the mountain tops are resonating with some sort of cosmic harmony.",
   "parts": [
    {
     "text": "Each Hero is Healed to Full Health & Sanity."
    }
   ]
  },
  {
   "flavor": "As you search along a particularly steep side of a rocky area, you see what appears to be a small freshly dug hole, hastily covered with a flat rock. As you uncover the hole, something emerges!",
   "parts": [
    {
     "text": "Each Hero gains 25 XP. Roll a D6:"
    },
    {
     "label": "1",
     "text": "A giant spider jumps out from the hole as you rip off the covering and attacks. Each Hero takes D3 Wounds (no Defense) before you're able to kill the thing."
    },
    {
     "label": "2-5",
     "text": "An odor of death & decay hits you full force as you lift the covering. You find mutilated bodies, fresh kills for some creature that thankfully isn't around. Each Hero takes D3 Horror Hits as they realize the cuts are actually intricate carvings of some demonic symbols."
    },
    {
     "label": "6",
     "text": "A frightened Prospector arises from the hole. He had been hiding from a swarm of monsters and gives the Heroes what he thinks attracted the monsters in the first place. Each Hero receives 1 Dark Stone and recovers 1 Grit."
    }
   ]
  },
  {
   "flavor": "One of the Posse members needs a private moment with nature. An unfortunate back-step and they are reaching for their drawers as they slide down a flue. None of this is as surprising as the rattle-snake nest they've fallen on.",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 5+"
    },
    {
     "label": "Passed",
     "text": "Gain 20 XP and you are unharmed."
    },
    {
     "label": "Failed",
     "text": "You have become Poisoned! Gain D6 Poison markers. For each of these Poison markers that you have, roll a D6 once per day. On a 1 or 2, take 1 Wound, ignoring Defense. On a 6, you may discard a Poison marker."
    }
   ]
  },
  {
   "flavor": "A tribe of crazed mountain giants have taken up cannibalism and are hunting the Posse! They're planning on getting fat off the meat of your carcasses tonight.",
   "parts": [
    {
     "text": "Each Hero in the Posse takes D8 Wounds. This damage can be completely avoided if any one Hero gives up their Horse to be killed to throw the mountain giants off of the Posse's trail."
    }
   ]
  },
  {
   "flavor": "Looking up through thickening clouds, someone glimpses a huge nest. An enormous winged shape leaps from the edge of the nest.",
   "parts": [
    {
     "text": "The Thunderbird attacks the Posse! A Random Hero takes D6 Hits. For the rest of the day, every time the Posse moves into a hex with mountain terrain, a Random Hero in the Posse takes an additional D6 Hits."
    }
   ]
  },
  {
   "flavor": "The smell of smoke hangs in the air and all around you the hillsides are aflame with an unnatural glow! Lavamen are walking the landscape destroying all they find. The unnatural flames of the Lavamen burn those tainted by corruption.",
   "parts": [
    {
     "text": "Each Hero takes 1 Wound (no Defense) for each point of Corruption they have. Any Hero that takes damage from this also gains 15 XP."
    }
   ]
  },
  {
   "flavor": "A warning grunt turns the Posse's head towards the lip of a cliff-top. A hairy head appears. Another head follows and another. Giant, hairy, beast-like men stare down in silence. One points with intent at you. Then suddenly, rolling logs and boulders come crashing down the mountainside towards the Posse!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 5+ or Strength 4+ (together)"
    },
    {
     "label": "Passed",
     "text": "Any Hero that is successful in the Agility test or if the Posse passes the Strength test, they each gain 20 XP and recover 1 Grit."
    },
    {
     "label": "Failed",
     "text": "If any Heroes fail the individual Agility test, they take D6 Hits. If any one Hero in the group fails the Strength 4+ test, then all Heroes in the Posse takes D3 Wounds (no Defense)."
    }
   ]
  },
  {
   "flavor": "What appeared to the Posse as a semblance of man-made structures can no longer be reasoned to be anything but. An opening along a cliff side seems to be covered in gold. Inside an enormous cavern of gold, rank-upon-rank of man-sized urns vanish into the dusty distance.",
   "parts": [
    {
     "text": "If you decide to look inside the urns, gain 25 XP and roll D6:"
    },
    {
     "label": "1",
     "text": "Seepage — While looking through the urns, one of the urns seems to have been seeping its contents for who knows how long. A random Hero accidentally touches the substance and gets an odd, tingly feeling. That Hero gains a Random Mutation regardless of how much Corruption they currently have and Corruption is not removed because of this."
    },
    {
     "label": "2-5",
     "text": "Trinkets and Bobbles — Most of what you find crumbles to dust in your hands, but you come across a few small things that might fetch a good price. Each Hero gains D3x$25."
    },
    {
     "label": "6",
     "text": "Something Interesting — a Random Hero draws a Loot card!"
    }
   ]
  },
  {
   "flavor": "Some old blood cult lurked in the cave that can be seen above this mountain path. When they departed (or where driven out), their gruesome rack of skulls and the pylons they built from stacked human thigh bones were left untouched, grim sentinels along either side of the traverse.",
   "parts": [
    {
     "text": "Each Hero gains 25 XP and takes D6 Horror Hits. The macabre display has the Posse on edge throughout the entire trip. For the rest of this day and the next, any Attack results from Exploration Tokens become Ambush Attacks instead."
    }
   ]
  },
  {
   "flavor": "Making your way around a particularly difficult ridge, the Posse is forced to go single file, inching along at a slow pace. The way before you opens up to reveal a small cavern where the wind blows with monstrous strength. The opening is too small to enter, so you'll have to go around, but it's going to be treacherous.",
   "parts": [
    {
     "text": "Decide on the order of Heroes in the line and, one at a time, each Hero makes an Agility 4+ test. If a Hero fails this initial test, the Heroes before or after them may attempt an Agility 4+ test to rescue them, otherwise they fall. If any 1s are rolled on this rescue roll, that Hero also falls and again, the Heroes before and after them may attempt an Agility 4+ test to rescue them. All Heroes that fall down the ridge take D6 Wounds (no Defense). Any Heroes that do not fall gain 20 XP and recovers 1 Grit."
    }
   ]
  },
  {
   "flavor": "A mountain with a massive staircase cut into the side leads up towards the tallest peak in this area. There you find what appears to be some sort of weird mechanical device in the center of a raised platform.",
   "parts": [
    {
     "label": "Test",
     "text": "Lore 6+"
    },
    {
     "label": "Passed",
     "text": "A single Hero may attempt to figure out the inner workings of the device and get it working again. The rock around the peak shudders and suddenly the Heroes are flying! This platform may transport the Heroes to any hex on the map in a single day (do not roll for Wilderness Encounters and does not count against movement), but falls to pieces after the Heroes land."
    },
    {
     "label": "Failed",
     "text": "If they are unsuccessful, the mountain shudders around them and the rock staircase the party took up is destroyed in a massive upheaval. The Posse will need to spend 5 MP to climb back down the mountain from the peak."
    }
   ]
  },
  {
   "flavor": "Lightning bolts burst against mountain peaks. One bolt strikes directly in front of the Posse, blinding you for a moment, but it leaves something behind. A crackling orb of pure white hovers in front of you, bolts of energy shooting out.",
   "parts": [
    {
     "text": "Any Heroes that are carrying Dark Stone, items with a Dark Stone icon, or items with a Dark Stone Upgrade attached take D3 Horror Hits. If any Sanity Damage is taken, that Hero gains the 'Fused With Item' Mutation, but must fuse with an item with a Dark Stone Icon or that has a Dark Stone Upgrade. Continue to roll for Corruption on that item."
    }
   ]
  },
  {
   "flavor": "You come across a well-built cabin up in a remote part of the mountains, a hunting lodge way up here! The owner has a variety of wares for sale here.",
   "parts": [
    {
     "text": "You may buy Purchase Items from here as if you were at a General Store Town Location (do not roll for Location Events)."
    }
   ]
  },
  {
   "flavor": "The Posse stumbles across a tunnel out in the middle of nowhere. As you travel down into this cave, you find something you weren't quite expecting...",
   "parts": [
    {
     "text": "Roll a D6:"
    },
    {
     "label": "1-2",
     "text": "Ambush! — Ambush by a High level threat in the middle of a suitably large Mine Map Tile Room with one exit connected to the Mine Entrance Map Tile."
    },
    {
     "label": "3-5",
     "text": "Junk Pile — Each Hero may attempt a Scavenge roll to see if they find anything of value."
    },
    {
     "label": "6",
     "text": "Thriving Tunnel City — You come across a hidden mining community. Treat this as a Town Visit. Don't roll for Town Set Up, but each Hero may visit any one Town Location they want to. After that, the Heroes are led out of the tunnel city and may never visit again."
    }
   ]
  },
  {
   "flavor": "A mountain hermit who knows the area passes by and strikes up a conversation with you. He knows the area pretty well and tells you what he can about it.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "plains": [
  {
   "flavor": "Something you ate awhile ago isn't agreeing so well with your stomach and you ain't defecated correctly in a number of days. Maybe you should get a doctor to fix you up or somethin'?",
   "parts": [
    {
     "text": "A Random Hero has contracted an intestinal disease and isn't doing so well. You have one week (7 days) to consume 1 Tonic and 1 Herb Side Bag Token. If you do not, then your Hero is Dead. You have died of Dysentery."
    }
   ]
  },
  {
   "flavor": "A member of the Posse crumples over in pain, the remains of last night's dinner spilling forth from their mouth. Curiously, nobody else in the group seems to have been affected by the food.",
   "parts": [
    {
     "text": "You're stomach is pretty tore up from whatever the hell you was eatin'. Until the end of the next Mission, you can't consume any edible Side Bag Tokens as you're like to just puke it back up anyways. It'll be hard enough just holding your food down as it is."
    }
   ]
  },
  {
   "flavor": "Scattered across the terrain are various weapons and ancient bones from some battle fought along these plains long ago.",
   "parts": [
    {
     "text": "Each Hero may attempt a Scavenge roll."
    }
   ]
  },
  {
   "flavor": "In the midst of your search, you come across a great chasm in the earth, approximately 100 ft in diameter. It doesn't sound as if there's any bottom to this pit, as rocks thrown in never seem to land. As you approach the edge the massive hole and stare into the abyss, you feel as if something is stirring within.",
   "parts": [
    {
     "text": "A swarm of HellBats comes flying up from the depths of the pit, blotting out the sun with their massive numbers. They don't attack, instead simply hovering over the group, creating a feeling of dread and despair. Until the start of your next Mission, the group is unable to Heal any Wounds or Sanity due to the constant terror imposed by the dreaded swarm."
    }
   ]
  },
  {
   "flavor": "A massive wildfire races across the prairie — a tsunami wave of burning grass turning everything in its path to cinder.",
   "parts": [
    {
     "text": "The Posse is pushed 1 hex in a random direction on the overland hex map (use the Random Hex Diagram) and all Move points are used up for the rest of the day as the Posse takes cover from the wildfire."
    }
   ]
  },
  {
   "flavor": "As you travel along, one of your horses suddenly cries out in pain just as something begins to burst out from the horse's side. Fist-sized insects begin to swarm out as if they've been eating their way out of the horse's belly.",
   "parts": [
    {
     "text": "A Random Hero must use 2 Bandage or 1 Herb Side Bag Token or else their mount will die from the parasitic insects that have chewed open the Mount from the inside-out."
    }
   ]
  },
  {
   "flavor": "A trail boss rides lead in front of a hundred head of cattle. He slows at the sight of the Posse and reaches for his gun, thinking your heavily armed Posse to be cattle rustlers.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "You're able to defuse the situation and continue on your way."
    },
    {
     "label": "Failed",
     "text": "If any Heroes roll a 1, then things get out of hand over a misunderstanding and shots start flying! The cattle get spooked and there's a stampede, throwing everything into disarray. Each Hero takes D6 Hits and for each Wound they suffer roll a D6. On a 1 or 2, that Hero loses a Random Side Bag Token."
    }
   ]
  },
  {
   "flavor": "The plains are scorched bare. No plant life grows in the area, as if a great fire had burned all life to a cinder. As you search around a little more, you find what appears to be an immense blackened crater, at the center of which lies a pulsating mass of flesh, horrible to behold, and very much alive!",
   "parts": [
    {
     "text": "The thing launches a brutal psychic attack against the party. Each Hero takes D6 Horror Hits, with each undefended Horror Hit inflicting D3 Sanity Damage. Any Hero that does not take any Sanity Damage may attempt an attack against the Embryo to test its powerful mental assault, rolling for either a standard Ranged or Melee attack (no free attacks; Defense 2). The Heroes may repeatedly attack the Embryo as many times as they like, however each attempt brings another attack of D6 Horror Hits (D3 Sanity Damage) each time. When the creature has taken 10 Wounds, it is destroyed and each member of the Posse gains 20 XP and recovers 1 Grit. Otherwise, if the creature does not attack the party, they may leave, but are moved 1 random hex away (does not count against your overland movement for the day)."
    }
   ]
  },
  {
   "flavor": "Singing cowpunchers are busy keeping their herd from stampeding. A bull breaks and runs past the Posse. Someone recognizes the brand, or what the brand ought to be if it hadn't been altered. Looks like these are some damn Cattle Rustlers!",
   "parts": [
    {
     "text": "If the group raises a ruckus about it, begin an overland combat against a Human Enemy Threat at the Posse's current level. Otherwise if the group chooses to avoid combat, each Hero that does not have the keyword 'Outlaw' takes D3 Corruption Hits knowing that they're letting some no-good cattle rustlers off the hook."
    }
   ]
  },
  {
   "flavor": "A platoon of Mexican cavalry are riding towards your Posse. You don't know what these hombres would be doing this far north of the border. You reckon that nothing good can possibly come from this chance meeting.",
   "parts": [
    {
     "text": "If any members of the Posse have the keyword 'Outlaw', the Mexican cavalry are here to question them for some prior trouble those 'Heroes' were involved in awhile back south of the border.\n\nOutlaw Heroes: Cunning 5+ — Any Outlaw Heroes must make this Skill Test to convince the Mexicans to look elsewhere or be forced to pay 25% of all their Gold in bribes to get the Mexican army off their back.\n\nOtherwise, if no Heroes have the keyword 'Outlaw', the platoon passes by without incident."
    }
   ]
  },
  {
   "flavor": "A meadow of flowers that, a few minutes after being disturbed, sends off a puff of black pollen into the air. Looking at it from a distance it looks like a shadow that stood up and then slowly bent back into the brush. Though you have an uneasy feeling as if you're being watched, nothing seems to come of it.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "A group of traveling performers hail your Posse and strike up a conversation. They're on their way to the next Town and stop for some gossip and directions, though a small crowd of country folk begin to form up for a performance.",
   "parts": [
    {
     "text": "You may perform any actions or buy any Purchase Items from the troupe as if you were at a Saloon (including Saloon Girl Only options). Do not roll for Location Events. Limits are still in effect, this counts as a Visit."
    }
   ]
  },
  {
   "flavor": "Some disgusting, blackish, oily substance is spilling out from the earth and forming a pool. It's likely evil trying to escape out from somewhere deep in the pits of hell. It's best to blow this thing to kingdom come.",
   "parts": [
    {
     "text": "Each Hero may use a Dynamite Side Bag Token to attempt to seal the seepage. Each Hero that is using Dynamite in this way makes a Range attack and then rolls for damage. If more than 10 points of damage are done, then the tainted substance is sealed up and each Hero gains 15 XP and recovers 1 Grit. If any 1s are rolled for the Range attack, then the Dynamite accidentally creates a fissure that extends into the nearest Town's water supply. A Random Building in that Town is Destroyed from townsfolk driven insane by the fouled water."
    }
   ]
  },
  {
   "flavor": "The Posse stops to stretch their legs. A little sod house stands a ways off. Standing before the home's entrance, a haggard woman holds the hand of a little girl. The girl's grin chills the toughest of souls. In a voice much older than the small girl that stands before you, the girl demands that you take her on a journey. An uncontrollable urge compels you to oblige...",
   "parts": [
    {
     "text": "The girl demands to be taken to a Town out of your way. Each Hero must make a Willpower save at a -1. If all Heroes fail their Willpower save, roll D20 on the Town Chart. The Posse must then begin traveling towards that Town using the most direct route possible (do not roll for Wilderness Encounters as usual). Upon reaching the town, the girl vanishes and a Random Building in Town is Destroyed. Otherwise, if any Heroes succeed against the girl's psychic onslaught, she lets out a horrific scream that burns your mind. Each Hero gains 15 XP and takes D6 Sanity Damage (no Willpower save)."
    }
   ]
  },
  {
   "flavor": "A herd of horses has escaped from some ranch and now run wild & free.",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 6+"
    },
    {
     "label": "Passed",
     "text": "Roll a D8: 1-4 = Gain a Basic Horse, 5-6 = Gain either a Cavalry, Fast, or Indian Horse, 7 = Gain a Spitfire Horse, 8 = Gain a Mustang"
    },
    {
     "text": "Each Hero may attempt to capture a Horse from this herd."
    }
   ]
  },
  {
   "flavor": "The wind blows briskly in this area and seems to carry a sad song. You search all about you but cannot find the source of these melancholy words. As you stop to listen again, you begin to make out the mournful bellied of the wind.",
   "parts": [
    {
     "text": "Each Hero in the group takes 3 Horror Hits. For each Sanity Damage that a Hero takes, they are also -1 to all their Willpower rolls until the end of their next Mission."
    }
   ]
  },
  {
   "flavor": "Young Indian braves dare each other to jump from buffalo to buffalo. They see you approach and challenge the Posse to a game.",
   "parts": [
    {
     "text": "Agility 1-6+: A single Hero may attempt the challenge against the young Indian Braves by making a series of Agility skill tests. The Hero begins with an Agility 1+ test, then an Agility 2+, 3+, 4+, 5+, and 6+ tests until they have completed all of the tests. If the Hero is able to complete all the tests then they gain 15 XP. A non-Tribal Hero that successfully completes this gains the keyword 'Kemosabe'."
    }
   ]
  },
  {
   "flavor": "Some Ranchers are bringing their cattle across the plains towards their homestead. As they begin to pass by, an unearthly howl erupts from nearby; the cattle begin to stampede. The monstrous howling draws nearer!",
   "parts": [
    {
     "text": "Each Hero may choose to take either D6 Hits or D6 Horror Hits. If a Hero suffers any Wounds as a result, roll on the Injury Chart. If a Hero suffers any Sanity Damage, roll on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "A White Buffalo can be seen approaching the party from a distance. As it nears, you feel a sense of warmth and friendliness from the great beast that you can't quite place. It seems to be leading the Posse towards something.",
   "parts": [
    {
     "text": "If the Posse follows after the White Buffalo, you move D3 hexes in a single random direction (use the Random Hex diagram). The Heroes must spend Move points in order to get to that location within a day or two. If you make it in time, then each Hero gains any 2 Side Bag Tokens of their choice that they could normally buy from any Town Location."
    }
   ]
  },
  {
   "flavor": "A Land Surveyor lets you in on some things he's seen while he's been out here.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "railroad": [
  {
   "flavor": "A great white leviathan of a buffalo snorts and lowers its head towards a passing train it mistakes for another great buffalo.",
   "parts": [
    {
     "text": "With a tumultuous crash the Great White Buffalo rams into the train, sending its cars scattering off to the side of the railway. Until the End of your next Adventure, all train travel along this section of railway is impossible until the mess can be cleaned up."
    }
   ]
  },
  {
   "flavor": "Someone must've made a bet at a train station, as you can see a locomotive speeding down the track, going neck and neck against an Indian Brave on horseback. The Train Engineer is giving the train all she has and only God knows if man or machine will win out in this race.",
   "parts": [
    {
     "text": "Each Hero may place odds on the outcome of this race. Everyone that wants to, secretly bets with a hidden die, even = the Train, odd = the Indian Brave. Then a D6 is rolled and the outcome determined. Each losing bidder pays $25 to every other winning bidder. If the Train won, those winning Heroes also gain a Bandage or Whiskey Side Bag Token (choose one), while if the Indian Brave wins, those winning Heroes Recover 1 Grit."
    }
   ]
  },
  {
   "flavor": "Smoke billows can be seen up ahead and Indian Braves on horseback throwing torches are riding around. They're destroying the railway where it has gone over sacred Indian territory!",
   "parts": [
    {
     "text": "If you decide to stop the Indians from attacking, each Hero takes D6 Hits and every non-Tribal Hero loses the keyword 'Kemosabe' if they have it, while every Hero that does not have the keyword 'Kemosabe' gains the keyword 'Paleface'. If you do not stop the Indians, this section of the railway is permanently Destroyed. You may not travel by train down this railway to any towns that would be reached via this section of the railway."
    }
   ]
  },
  {
   "flavor": "Ahead of you, the Posse spies a passenger train stopped on the tracks, a group on horseback with guns drawn can be seen in front of the train and the engineer is standing beside the engine with bands in his hands. It's a Train Robbery!",
   "parts": [
    {
     "text": "Each Hero that can makes a Range attack against the train robbers to chase them away. If less than half of the Heroes Hit with their attacks, the train robbers put up a fight and each Hero in the Posse takes Wounds with no Defense. In addition, for each 1 that a Hero rolls, that Hero has accidentally shot an innocent bystander and takes 1 Corruption Point with no save."
    }
   ]
  },
  {
   "flavor": "The whistle of an oncoming train can be heard rushing down the tracks. Yet the train you can see appears to be some faint apparition, a spectral train of the dead. The train comes to a stop in front of the Posse, an ethereal conductor beckons you to board the train.",
   "parts": [
    {
     "text": "The Posse may travel on this Phantom Train if they'd like to any hex on the map, but each Hero takes D8 Horror Hits and if they suffer 3 or more Sanity Damage as a result, roll once on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "Some foul fiend has left a fair maiden tied up to a railway line. What devilry! You have only seconds to act before a speeding locomotive bears down upon this buxom damsel in distress.",
   "parts": [
    {
     "text": "Each Hero may attempt to free the tied-up maiden, however, only one Hero may be successful. Each Hero that is attempting makes an Agility 3+ test and counts the number of their successes. All Heroes that are tied for number of successes are disqualified. The player with the most successes that isn't disqualified (not tied and must have 1 or more successes) has rescued the fair maiden. If no one is successful, the fair maiden is cut in twain and all Heroes take D3 Corruption Hits (no Willpower save). Whoever saves the maiden recovers 1 Grit and may Heal D6 Wounds/Sanity (any mix) at the end of the day."
    }
   ]
  },
  {
   "flavor": "A horde of Tentacles have sprung forth from the ground and are literally holding up a small train off the tracks!",
   "parts": [
    {
     "text": "Each Hero makes an Attack (Melee or Ranged). If collectively the Heroes are able to do at least 2 x # of Heroes worth of Damage (ex. three Heroes need to do at least 6 Wounds), then they have freed the train from the tentacles before serious damage is done. If successful, the Heroes each gain a reward of D6x$25. If failed, then the train along with a huge section of the railway is Destroyed. Until the end of your next Adventure, you may not travel by train down this railway to any towns that would be reached via this section of the railway."
    }
   ]
  },
  {
   "flavor": "Some hooligans have chained a farmer's cow to the tracks. The farmer is busy trying to free the animal from the tracks, but a speeding locomotive is on a collision course with both man and cow unless you can act fast!",
   "parts": [
    {
     "text": "Without discussing their choice, each Hero secretly chooses a direction to pull the cow off the tracks using a hidden die (even = right, odd = left). Everyone reveals their choice at the same time. Whichever group wins, the cow is pulled in their direction off the tracks and each Hero on that side gains 20 XP. Whichever Heroes were on the other side barely escape the oncoming train and take Wounds for their effort. If tied, the cow is torn apart by the train and the Heroes collectively lose $50 paying back the farmer for his lost cow (each Hero loses $50 if a decision cannot be reached)."
    }
   ]
  },
  {
   "flavor": "A freight train has derailed off the tracks, spilling its contents all over the area. A load of Dark Stone that was being transported also spilled out, drawing out some things that were best kept in the shadows...",
   "parts": [
    {
     "text": "Each Hero may make a Scavenge roll to grab some Dark Stone for themselves. For each roll of 5 or 6, gain 1 Dark Stone without ill effect. On a roll of 2, 3, 4 a Hero gains 1 Dark Stone, but also gains 1 Corruption Point with no save. If any Heroes roll a 1, Ambush — Draw a High Threat card."
    }
   ]
  },
  {
   "flavor": "The train engineer has passed out over the side of the railing. The Posse can see from where they're at that the train is out of control. There's not much time to act!",
   "parts": [
    {
     "label": "Test",
     "text": "Luck 6+ or Agility 5+"
    },
    {
     "label": "Passed",
     "text": "Then each Hero gains 20 XP and the train is brought to a stop without incident. If no Heroes are successful, then the train is only brought to a stop when it crashes into the nearest Town. 1 Random Building in that Town is Destroyed."
    }
   ]
  },
  {
   "flavor": "A Bone train is currently stopped in the middle of the tracks for repairs. Workers are busy collecting buffalo bones and packing them back into the train.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "Beside the tracks are some vagrants, pulled up around some barrels playing Craps. They offer to let you roll some dice if you don't mind losing the shirt off your backs.",
   "parts": [
    {
     "text": "Each Hero may gamble if they want and places a bet of $50 or $100, roll 2D6. A 7 or 11 automatically wins the game for the Hero, while 2, 3, or double-sixes automatically fails. Any other result becomes the target number and the Hero will roll again. The Hero must hit the target number, but if they roll a 7 this time, they fail. Any Hero that is successful gains twice whatever amount they originally bet. Any Hero that fails instead loses twice their initial bet."
    }
   ]
  },
  {
   "flavor": "The Posse comes across a train that has stopped along the tracks for some minor repairs. The engineer and the conductor appear to be busy and aren't paying attention to their cars, if you were quick about it you could hop a ride to the next town!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+"
    },
    {
     "label": "Passed",
     "text": "If the group is successful, then the Posse is immediately transported to any one Town on the Rail Line."
    },
    {
     "label": "Failed",
     "text": "Any Hero that is unsuccessful takes D6 Wounds with no Defense getting injured in the process of boarding the train."
    }
   ]
  },
  {
   "flavor": "Before you is a group of foreign railway workers repairing a section of the track. None seem to speak any English, but they're motioning to you to come see something they've discovered just down the track. The workers have uncovered an ancient tablet with series of alien glyphs carved into it.",
   "parts": [
    {
     "label": "Test",
     "text": "Lore 6+"
    },
    {
     "label": "Passed",
     "text": "Gain 25 XP and all Heroes may draw a Loot card as the inscription gives instructions to open a hidden cache over the next hill."
    },
    {
     "label": "Failed",
     "text": "You miss this, and the Heroes fail to disarm the booby trap that blows up the Loot and does Wounds to all Heroes, ignoring Defense."
    }
   ]
  },
  {
   "flavor": "A fancy passenger train is lazily making its way down the track towards you. You bet there's rich folk eatin' in a fancy dining car, drinking coffee and smoking big cigars. It's a wonder people like that still live and play in a place like Brimstone.",
   "parts": [
    {
     "text": "If there are no Heroes with the keyword 'Law' in the Posse and at least one 'Outlaw' Hero, you may attempt a Train Hold Up. Each Hero may attempt an Agility 4+ test. For each 4+ rolled, that Hero gains D3x$50. If any 1s are rolled, there is a confrontation and that hero takes D6 Hits. If more than half the Posse fails this roll, then something gets mucked up, some people die, and each Hero takes D6 Corruption Hits at the needless slaughter of those innocents."
    }
   ]
  },
  {
   "flavor": "A passenger train is passing by the Posse when suddenly, gunfire is heard from one of the train cars. Glass explodes and a man jumps from out of the train car with shackles hanging from his hands. A Lawman leaking blood stumbles out of train attempting a pursuit after him, but he's in no shape to continue.",
   "parts": [
    {
     "text": "The Posse may either Heal the Lawman, while the Prisoner escapes, catch the Prisoner while the Lawman bleeds to death, or attempt both.\n\nTo Heal the Lawman — Lore 4+: If successful, all Heroes gain 20 XP for helping out the Lawman. If failed, then all Heroes take D3 Corruption points with no Willpower save.\n\nTo Catch the Prisoner — Agility 4+: If successful, all Heroes gain $100 from the Prisoner's bounty. If failed, then all Heroes take D3 Corruption Points with no Willpower save.\n\nTo Attempt Both — Lore 6+ & Agility 6+ (only two different Heroes may attempt this option): If successful, all Heroes gain 30 XP and $150. If failed, then all Heroes take Corruption Points with no Willpower save."
    }
   ]
  },
  {
   "flavor": "A fiery train comes screaming down the track, fire and brimstone spewing forth from its chimney. The souls of the damned seem to be powering this 'Hell Train' in place of coal, their anguished cries can be heard for miles and miles around.",
   "parts": [
    {
     "text": "Each Hero takes Horror Hits at the sight and sound of the Hell Train passing by! Pray that you never find yourselves aboard that cursed locomotive, on its way to deliver it's load of sinners to Heck."
    }
   ]
  },
  {
   "flavor": "This rail line has become imbued with some strange energies that crackle and spark. Any living thing that goes near it is struck by a powerful energy streak!",
   "parts": [
    {
     "text": "Until the end of the next Adventure, every time the Posse enters a hex on this section of railway (all railway hexes connecting two towns together) then all Heroes in the Posse immediately take D6 Wounds with no Defense from being struck by the powerful energies permeating the railroad tracks."
    }
   ]
  },
  {
   "flavor": "You walk along the train tracks, keeping an eye out for anything out of the ordinary. All of a sudden, just behind where the Posse was just walking, the railway explodes! Maybe somebody has it in for you guys...",
   "parts": [
    {
     "text": "This section of the railway has been Destroyed. Until the end of your next Adventure, you may not travel by train down this railway to any Towns that would be reached via this section of the railway."
    }
   ]
  },
  {
   "flavor": "A Rail Inspector is walking the line and stops to chat with your group. He's spent some time in the area and saw something no more than a day ago that he thinks you need to watch out for.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "river": [
  {
   "flavor": "As you ride beside the river, you see someone clinging for dear life onto a branch as they go speeding past the Posse downstream. You only have seconds to act!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+ or Strength 5+"
    },
    {
     "label": "Passed",
     "text": "The poor stranger is pulled up from the river and thanks you profusely. Whomever successfully pulls the stranger up gains D6x$25 and recovers 1 Grit."
    },
    {
     "label": "Failed",
     "text": "If no one rescues the stranger, then each Hero takes D3 Corruption Hits. If a Hero fails and is in the process, they get caught up in the river themselves and will need to be rescued by another Hero who will need to make the same roll (same condition applies to all Heroes who attempt this). Heroes may either attempt to rescue the stranger or another Hero, but not both. Those that aren't rescued will be carried away by the current for a few miles before you're able to clamber to safety. Any who are not rescued take D6 Hits, lose D3 Random Side Bag Tokens, and roll a D6. On a 1, a Random Gear or Artifact must also be discarded."
    }
   ]
  },
  {
   "flavor": "A small ferry travels the river up and downstream. If you want to, you can call to the owner of the boat to book passage.",
   "parts": [
    {
     "text": "For $15 a passenger (Hero or their mounts), you may travel to any hex along this river. Travel takes 1 day no matter the distance and you do not roll for Wilderness Encounters."
    }
   ]
  },
  {
   "flavor": "Something is moving beneath the water, every so often you catch sight of a scaled form just breaking the surface. There's a palpable sense of dread in the Posse when you think about what might happen if you were to try to cross that river.",
   "parts": [
    {
     "text": "If the Posse crosses this river at any point during this day or the next, you will be attacked by a savage river monster, its hunger for flesh and Dark Stone brought alive by your passing! Each Hero will take Hits and rolls a D6. On a 1, that Hero has lost their Horse or Cart Transport. Otherwise, if the Posse does not cross the river, nothing happens."
    }
   ]
  },
  {
   "flavor": "A group of singing church-goers is on their way to the river for some baptisms. They invite your Posse to walk with them to the river and join in their fellowship.",
   "parts": [
    {
     "text": "Each Hero may have a 'Conversion' performed on them for free. This is the exact same as the Service of the same name that can be purchased at a Church Town Location."
    }
   ]
  },
  {
   "flavor": "The Posse comes across an old boat run aground. The boat still seems to be in good shape, you could take it for a quick jaunt down the river if you wanted to.",
   "parts": [
    {
     "text": "The Posse may travel in this boat to any hex along the river for a cost of 1 Move point. After that, the boat springs a leak and is no longer able to be used."
    }
   ]
  },
  {
   "flavor": "As you search along the banks of this river, you come across a grizzled, old Prospector, panning for gold. Just as you pass by he jumps up in exclamation, he's struck it rich! He dances about wildly, but then slows when he notices your Posse draw near. The Prospector has suddenly grown suspicious of your Posse.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "The Prospector gives the Posse D6x$50 to buy your silence about the location of the gold deposit."
    },
    {
     "label": "Failed",
     "text": "The Prospector whips out his pickaxe and chases you varmints away for trespassin' on his property! Each Hero takes D3 Hits and the Posse is pushed out of this hex into a random adjacent hex (use the random hex diagram), this does not count against Movement for the day."
    }
   ]
  },
  {
   "flavor": "The bridge crossing this part of the river is an elaborate stone affair, with some complex artistic reliefs carved into the arched sides and supports.",
   "parts": [
    {
     "label": "Test",
     "text": "Lore 5+ Cunning 4+, then Agility 4+"
    },
    {
     "text": "The first Hero to complete both tests draws a Loot card. To determine who may take the tests first, roll a D6 and add it to their Initiative, highest number goes first. Each Hero may only attempt these tests once."
    },
    {
     "label": "Passed",
     "text": "For each 5+ that a Hero rolls, they gain 20 XP. If the Posse collectively rolls more successes than there are Heroes in the group, they discover a puzzle woven into the artistic reliefs on the bridge."
    }
   ]
  },
  {
   "flavor": "A thick fog has enveloped the area, obscuring your vision. You can barely see five feet in front of you and you end up getting lost.",
   "parts": [
    {
     "text": "Roll D3. The Posse moves that many hexes in random directions. For each hex moved, roll a D6 and consult the Random Hex Diagram for which direction to move. Ignore Terrain movement costs when moving the Posse in this way."
    }
   ]
  },
  {
   "flavor": "Before you stands a weird half-goat, half-man beast, a Nightmare Ram! The beast carries a lantern and stares intently at you with cruel eyes as it guards what looks to be a riverside garden of some sort.",
   "parts": [
    {
     "text": "The weird beast charges at the party, out of fear or malice you cannot say. Each Hero in the party takes Hits and the thing wades out into the river and escapes. If nobody in the party takes any Wounds from the assault, the Nightmare Ram also drops his antique Lantern, carved of bone! This Lantern can be used to make separate Hold Back the Darkness rolls (make two sets of rolls, only move the Darkness marker if both rolls fail). This Lantern will last until the end of your next Mission, at which point it crumbles apart."
    }
   ]
  },
  {
   "flavor": "A group of lawmen and some outlaws have gotten themselves into a shootout, the outlaws seem to have the upper-hand as the lawmen are pinned down and can't retreat with the river at their backs.",
   "parts": [
    {
     "text": "You may choose to help either the Outlaws or the Lawmen. If you assist the Lawmen, the Outlaws are killed and each Hero in the Posse gains 50 XP. If you assist the Outlaws, the Lawmen are killed and each Hero in the Posse gains D3x$50. If there are any Heroes with the keyword 'Law' in the Posse, you must help the Lawmen."
    }
   ]
  },
  {
   "flavor": "You see a figure clad in a dark cloak atop a ferry, their face obscured from view. The figure stretches out a bony hand, and in a gravelly voice the figure makes the Heroes an offer to forestall their own demise.",
   "parts": [
    {
     "text": "Any Heroes may pay the Ferryman with 1 Dark Stone to gain 1 personal Revive Token. This Revive Token may only be used by the Hero that paid the toll and may not be transferred to any other Heroes. Each Hero may only buy one Revive Token."
    }
   ]
  },
  {
   "flavor": "You stop by the river to get yourself a drink, as you bend down and cup your hands for some water, you see something strange. At first it appears to be a statue beneath the water, but it begins to swim towards you at a rapid pace. A stone figure reaches through the water at you and is trying to pull you under!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+"
    },
    {
     "label": "Passed",
     "text": "If the Hero successfully dodges the attack, they gain 25 XP."
    },
    {
     "label": "Failed",
     "text": "This Hero is dragged into the water and becomes infected with 'Greyscale', an illness that slowly turns a Hero to living stone! Each week (7 days) after becoming infected, you get -1 to Initiative, +1 to your Defense rolls, and roll once on the Madness Chart. After 4 full weeks, the Hero will die and their body permanently changes into a statue. The only cure for Greyscale is to be bitten by a Void Enemy. After receiving 1 Wound from a Void Enemy, the effects of the disease are removed at the end of the Mission (or next Mission if not currently on one)."
    }
   ]
  },
  {
   "flavor": "Dangerous flash flooding upriver has surprised your group. The rush for high ground is on and it's everyone for themselves!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 4+"
    },
    {
     "label": "Failed",
     "text": "Any Heroes that fail lose a Random Gear item from their inventory. Each Hero may make a Combat roll (deals no damage) to swap one of their die results with another Hero's (each Hero may swap once)."
    }
   ]
  },
  {
   "flavor": "A tribe of Serpent men have taken up residence on this part of the river. Though their features appear misshapen and horrible to behold, they're not immediately attacking you. They seem to have the same level of disgust and trepidation towards you as you do of them.",
   "parts": [
    {
     "text": "Each Hero takes D3 Horror Hits. If anybody takes any Sanity damage from their initial scare, a fight breaks out and each Hero takes D6 Hits. If nobody in the Posse takes any Sanity damage from this, they see past the serpent mens' frightening exterior and begin a dialogue with them. Heroes may buy Purchase Items from these Serpent men as if they were at a Jargono Swamp Village (see Klutz's Jargono Swamp Village on BoardGameGeek.com for more info)."
    }
   ]
  },
  {
   "flavor": "Heavy rains have raised the waters higher than normal and the entire area has become flooded. Crossing the river will be impossible.",
   "parts": [
    {
     "text": "The Posse immediately moves 1 hex away from any River terrain (does not cost movement). For the rest of the day, you are unable to move onto any hexes with River terrain."
    }
   ]
  },
  {
   "flavor": "A corpse, bloated and rotting floats along the river. The body appears to be quite old and from where you are there's no way to tell the cause of death.",
   "parts": [
    {
     "text": "If the Posse decides to pull the body ashore, roll a D6:"
    },
    {
     "label": "1-2",
     "text": "Hungry Dead — As you pull the body up, it comes alive and begins to attack the Posse. A Random Hero takes D6 Wounds before you're able to kill the foul thing."
    },
    {
     "label": "3-5",
     "text": "A few coins — You rifle through the corpse's pockets and a random Hero finds D3x$10. Take D3 Corruption Hits for looting the dead."
    },
    {
     "label": "6",
     "text": "Something — Whether the fellah died for it or not, you can't tell, but a Random Hero finds something. Draw a Loot card. They also take D3 Corruption Hits for looting a corpse."
    }
   ]
  },
  {
   "flavor": "An army of soldiers have erected a series of temporary bridges in this area to bring horses and equipment across the river.",
   "parts": [
    {
     "text": "For the next day, the Posse may cross this river as if it were Easy terrain. After today, the temporary bridges will be taken down and travel across the river will be treated as Tough terrain as normal."
    }
   ]
  },
  {
   "flavor": "Sitting beside the river, an elderly woman dressed in patched gypsy clothing is washing some clothing, singing a song in a language you can only guess is European. Nearby you see an immaculately painted vardo and a horse grazing. The woman beckons you over and without introducing herself begins a story.",
   "parts": [
    {
     "text": "The woman weaves a tale of death & destruction, of tragic heroes & loves lost, of monsters slain and wrongs righted. When she has finished her story, she turns to a Random Hero and says that the tale she has just told, was their own future. That Hero gains a personal Revive Token. That Token may be used by them and not transferred to any other Heroes."
    }
   ]
  },
  {
   "flavor": "Inexplicably, the surface of the river here has frozen over, though the temperature certainly doesn't warrant that behavior.",
   "parts": [
    {
     "text": "For the next day, the Posse may cross any river hexes as if they were Easy terrain, however, roll a D6 anytime you cross over the river. On a 1, the ice breaks and each Hero suffers D6 Hits from falling into the river. Roll an additional D6, on a 1, Heroes' Horse is lost."
    }
   ]
  },
  {
   "flavor": "A local woman is collecting some water from the river. She stops to talk to you for a bit and reveals some interesting details about the area.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "road": [
  {
   "flavor": "A Doctor on his way to cover his rounds for folks out in the wilderness, slowly rides towards the Posse, his journey taking him in the opposite direction. He notices the state of the group and asks if there's anything he can do to help.",
   "parts": [
    {
     "text": "You may pay for Medical Attention actions from this Doctor as if you were at a Doc's Office (do not roll for Location Events)."
    }
   ]
  },
  {
   "flavor": "The blowing sheets of rain wet your bones through and through. This freak storm came out of nowhere, but it's been unrelenting and there doesn't seem to be any cover that the Posse can see. The road is becoming flooded and you don't think you'll be able to travel very easily while this downpour continues.",
   "parts": [
    {
     "text": "For the rest of the day, treat all Roads and Railroad tracks as Tough terrain instead of Easy terrain."
    }
   ]
  },
  {
   "flavor": "The Posse comes across a small wagon train looking to make a settlement. Having heard rumors about free land for anyone that will settle it, they have packed up all their belongings and starting a new life on the frontier.",
   "parts": [
    {
     "text": "The Settlers ask you for an escort. If the Posse travels with them, at a pace of 4 MP per day to one of the edges of the map, each Hero gains 20 XP and $50."
    }
   ]
  },
  {
   "flavor": "The Posse barely manages to take up defensive positions within a circle of homesteading wagons after coming across a pack of Stranglers. The homesteaders here have been massacred, but you don't seem to be alone. A group of Indian Braves have also ended up here and are helping to hold back the fiends.",
   "parts": [
    {
     "label": "Test",
     "text": "Strength 5+ or Agility 5+"
    },
    {
     "text": "For each 6 rolled, an Indian Brave is spared. If successful, then the Posse and the Indians have managed to hold back the Stranglers until help arrives and drive the Stranglers off, each Hero gains 30 XP. If at least 3+ Indian Braves are spared, then these Indians recount your bravery in the face of overwhelming numbers and each Hero that doesn't have the keyword 'Tribal' or 'Paleface' gains the keyword 'Kemosabe'. If a Hero has the keyword 'Paleface', then they lose that keyword instead. If the Posse fails, then each Hero takes D8 Wounds before they're able to escape, leaving the Indian Braves to their deaths. Each Hero that does not have the keyword 'Tribal' or 'Kemosabe' gains the keyword 'Paleface'. If a Hero has the keyword 'Kemosabe', then they lose that keyword instead."
    }
   ]
  },
  {
   "flavor": "A stage coach has thrown a wheel and one of the passengers has suffered a severe wound to the head. If the Posse can lend aid they will be most appreciative.",
   "parts": [
    {
     "text": "Any Heroes that wants to may give up a Bandage or any other Wound-Healing Side Bag Tokens, then chooses from the following rewards: $50, a Whiskey Side Bag Token, or recover 1 Grit. Each Hero may only donate a single Side Bag Token for a reward. If nobody donates anything, each Hero in the Posse takes D3 Corruption Hits."
    }
   ]
  },
  {
   "flavor": "The Posse come upon a Pony Express rider whose swollen leg is corrupt with gangrene. The tip of a broken arrow can be seen. He asks the Posse to deliver the mail that he carries in his place.",
   "parts": [
    {
     "text": "Roll on the Town Chart. If the Posse travels to that Town and delivers the mail within 3 days, each Hero in the Posse gains 20 XP and $50 each."
    }
   ]
  },
  {
   "flavor": "Bloodied bodies hang from the windows and drape the stage coach reins. The horses are exhausted with fright and bring the stage to a halt in front of the Posse. Something doesn't seem right about the situation.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "Each Hero that passes this test uncovers the mystery and immediately takes D8 Horror Hits at the sudden realization of what happened on that stage coach. Any Hero that rolls a 1, also rolls on the Madness Chart and gains a Madness. The details of the stage coach mystery are so horrific as to be beyond human understanding, let alone the written word."
    }
   ]
  },
  {
   "flavor": "A US Marshal, tired and dusty, is approaching from the opposite direction. He has a gunshot wound and is demanding help from you in the name of the US Government.",
   "parts": [
    {
     "text": "Stop all movement for the day. If there are any 'Law' Heroes in the group, the Posse must collectively give up 3 Bandages or other Wound-Healing Side Bag Tokens to Heal the US Marshal. Otherwise, it is optional. If they don't have enough or don't give, then Heroes with the keyword 'Law' take D6 Corruption Points, ignoring Willpower, as they watch him die. All other Heroes without the keyword 'Law' or 'Outlaw' instead take D3 Corruption Points with no Willpower save. 'Outlaw' Heroes are unaffected (but must still give up Side Bag Tokens if 'Law' Heroes are present). If the US Marshal is Healed, then each Hero that participated gains 20 XP and recovers 1 Grit for helping to nurse him back to health."
    }
   ]
  },
  {
   "flavor": "The man bows with an exaggerated sweep. His ragged dirty gang members only scowl. He kindly asks that you relieve yourself of material burdens, for others have greater need of it, and they won't be much use to you if you were to die.",
   "parts": [
    {
     "text": "Ambush — Roll for a Human Threat at the Posse's level."
    }
   ]
  },
  {
   "flavor": "A stage coach flanked by well-armed men all around it proceeds cautiously down the road. The men seem to be expecting trouble and one wrong move could provoke an altercation, especially with how heavily armed your group is.",
   "parts": [
    {
     "text": "All the players gather in a circle looking at each other. In unison, all players count from 1 to 30. The first player to blink during this time has caused some kind of misunderstanding. Their Hero gets shot and immediately takes Wounds, all other Heroes take Hits in the resulting shootout. All Heroes gain 10 XP. If all players manage to not blink, the stage coach passes by without incident and all Heroes instead gain 20 XP."
    }
   ]
  },
  {
   "flavor": "A man dressed in a bloody coat meanders past you on the road, mumbling under his breath. You watch as he stumbles past and seems to disappear into the air. What did you just see?",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "A one horse buggy pulls along side the Posse, and a black clad preacher asks if he might accompany you until the next town. He has heard rumors that a town is without a Preacher and he seeks to bring them the Word.",
   "parts": [
    {
     "text": "Until you enter the next Town, the Preacher counts as a member of the Posse with the keyword 'Holy'. The Preacher will also grant 1 Random Hero a temporary Aura of Endurance during any overland Fights that occur while he travels with you. This Aura only lasts the duration of the Fight and the Preacher himself does not participate in Fights."
    }
   ]
  },
  {
   "flavor": "At this crossroads, a statue of eerie and unsettling aspect has been erected. It resembles a robed death, a bent crone, and some kind of snaky tentacle creature, all rolled into one hunched form. Someone has left for this strange waygod an offering of a raw haunch of deer, dry and odorous and pecked by birds but new enough to be untouched by wolves or other creatures.",
   "parts": [
    {
     "text": "Any Heroes may give up Side Bag Tokens as an offering to the statue, then roll 2D6 once on the table. For each additional Token offered beyond the first, add +1 to the roll. Otherwise, nothing happens if no offering is made."
    },
    {
     "label": "1-4",
     "text": "The hunched form was apparently angered by your meager gift as leeches begin to rain from the sky all around you. Each Hero suffers Wounds, ignoring Defense, and each Hero rolls a D6, on a 1 or 2, that Hero's horse has been bled to death by the leeches."
    },
    {
     "label": "5-10",
     "text": "The curious figure takes no notice of your meager offering. Consider his apathy to be a blessing."
    },
    {
     "label": "11-12+",
     "text": "The strange waygod appears to have been most pleased by your offering. Each Hero that contributed something may choose to have any one Mutation, Madness or Injury permanently Healed."
    }
   ]
  },
  {
   "flavor": "A cadre of cowboys are gathered around a makeshift camp, resting, talking, playing songs, and they invite you to sit awhile with them and pass the time. The sight of so many friendly faces almost makes you forget about the trials and tribulations you've seen out on the road.",
   "parts": [
    {
     "text": "Stop all movement for the day as you settle in with the cowboys. Each Hero may choose one activity to perform and rolls a Skill Test: Sing a song (Spirit), Tell a Story (Lore), Play a Game of Cards (Luck), Drink some Whiskey (Strength), Tell some off-color Jokes (Cunning), Play the Knife game (Agility). For each 6 rolled, gain 20 XP. For each 1 rolled, take 1 Hit (D3 Damage) as either your chosen activity takes a turn for the worst or somebody takes offense and gives you a punch in the face."
    }
   ]
  },
  {
   "flavor": "The road here is lined with rows of burned out houses, with corpses stacked high. Their spines have been broken and they've been stacked neatly.",
   "parts": [
    {
     "text": "Each Hero takes Horror Hits as you recoil at the terrible efficiency of the scene around you. Something went through a lot of trouble to horribly mutilate these corpses, yet neatly stack them along the roadside."
    }
   ]
  },
  {
   "flavor": "Something off in the distance is approaching the Posse at a tremendous speed, so much so that it's kicking up a storm of dust all around it.",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 6+"
    },
    {
     "label": "Passed",
     "text": "Those that succeed at their Agility test gain 20 XP, but otherwise suffer no ill effects apart from a new-found healthy paranoia of high-speed objects."
    },
    {
     "label": "Failed",
     "text": "That Hero gains 10 XP and is thrown from their horse and suffers Wounds with no defense and rolls a D6. On a result of 1 or 2, their Transport item is Killed or Destroyed by the speeding thing."
    }
   ]
  },
  {
   "flavor": "A masked figure is riding hell-bent for leather towards you. As they come to a stop in front of you, they take off their bandanna to reveal an attractive face. One of the Heroes catches their eye and they ride up next to them, their tasty intentions made blatantly obvious with their flirtations.",
   "parts": [
    {
     "text": "The Hero with the highest Initiative is approached by this ravishing Rider (choose one at random if tied for highest). For each Corruption Point on the Hero, they must make a Willpower save. If more than half of their saves are successful, they have no Corruption, they resist the Rider's charms and the Rider simply leaves with a kiss. Otherwise, if not, the Rider leaves with a kiss and D3x$50 that they picked from your pocket while you were distracted!"
    }
   ]
  },
  {
   "flavor": "A bruised and bleeding man is reaching for a bottle of some greenish, glowing liquid, but he can't quite reach it and doesn't have the strength to get it to it. He whispers some desperate, unintelligible words to you, asking for a drink.",
   "parts": [
    {
     "text": "A Random Hero may decide to assist the dying man to take a drink of the greenish liquid before he dies. If the Hero decides not to help him drink the liquid, the man collapses and dies with his last dying wish unfulfilled. That Hero takes D3 Corruption Hits for denying a man his last wish. If the Hero helps him, the man drinks and then mutates into some bizarre gooey substance and slinks away, leaving $100, but each Hero takes D6 Horror Hits at the sight of all this."
    }
   ]
  },
  {
   "flavor": "A group of caravan traders has stopped by the side of the road. They nod politely as you approach, sitting in a circle and smoking a hookah.",
   "parts": [
    {
     "text": "Those Heroes that want to may stop and smoke with the caravanners. Each Hero that smokes up rolls a D6. If the number rolled is less than the total number of Madnesses that a Hero has, they may remove one of those Madnesses. Otherwise if it is equal to or greater than the number of Madnesses they currently have, roll on the Madness Chart instead."
    }
   ]
  },
  {
   "flavor": "A cavalry officer and some troops are returning from a sortie with a pack of Void things. They saw something else and tell you what you can expect to find.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "swamp": [
  {
   "flavor": "Off in the distance you spy a group of floating lights. Many a man has lost his life to the deceptive guidance of these dancing lights.",
   "parts": [
    {
     "text": "Until you leave this swamp, all of your Overland Movement is random (roll on the Random Hex Diagram each time you move while on any Swamp hexes) until you leave this swamp area."
    }
   ]
  },
  {
   "flavor": "A swarm of BogBats native to Jargono suddenly catches sight of the Posse and swoops down on your position!",
   "parts": [
    {
     "text": "Each Hero must roll a D6 for every Dark Stone they are carrying (including Items with a Dark Stone Icon and Items with Dark Stone Upgrades on them). On a roll of 1 or 2, that Item is snatched away from them by a BogBat (discarded)."
    }
   ]
  },
  {
   "flavor": "Raised welts cover every inch of your exposed skin. The bites from these dang flies burn and make your skin feel aflame. You can barely concentrate from the itching.",
   "parts": [
    {
     "text": "In the next Overland battle that the Heroes have in the swamps, they are -1 to one of their highest Defense rolls each turn."
    }
   ]
  },
  {
   "flavor": "A mysterious rain of flesh-eating amphibians that live for a few minutes as they try to devour any living thing they come in contact with.",
   "parts": [
    {
     "text": "Any Heroes that do NOT have any Hat or Coat Gear take D6 Wounds, ignoring Defense, as the rain of slimy Necrotoads falls all about them and then dies. Movement out of this hex will cost 1 extra Move point as the squishy things will make the going a bit rougher for a few miles until the Posse can get clear of the darn things."
    }
   ]
  },
  {
   "flavor": "You come across a small community of Mutants living in this swampland. They've retreated from the communities of 'normal' men out of fear of persecution and look at you with guarded eyes.",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 6+ or Cunning 6+"
    },
    {
     "label": "Passed",
     "text": "If any Heroes are successful the group may stop and rest for a day with the Mutant enclave. Each Hero may roll a D6 to see if a single Injury is healed by a Mutant Healer with miraculous powers: On a 1 or 2, the Injury becomes permanent instead. On a 3 or 4, the Injury is not healed and the Hero gains a random Mutation. On a 5 or 6, the Injury is Healed."
    },
    {
     "label": "Failed",
     "text": "Otherwise, no effect. Each Hero moves on."
    }
   ]
  },
  {
   "flavor": "In the middle of your search through these humid, disgusting swamps, arrows are unleashed by invisible assailants! The tiny arrows seem to be tipped with some foul dark brown substance; poison!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 5+"
    },
    {
     "label": "Passed",
     "text": "Gain 20 XP and you are unharmed."
    },
    {
     "label": "Failed",
     "text": "You have become Poisoned! Gain D6 Poison markers. For each of these Poison markers that you have, roll a D6 at the start of each day. On a 1, 2, or 3, take 2 Wounds, ignoring Defense. On a 6, you may discard a Poison marker."
    }
   ]
  },
  {
   "flavor": "An old hag of a woman, white haired, wrinkled face, and a mean look in her eye, stands hunched over in the middle of the swamp. She stares intently at the group as they travel through the swamp, her look seeming to curse the very ground you walk upon.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "Gain 5 XP for each 5+ rolled as you're able to engage the old hag in a battle of wits and confound her with riddles."
    },
    {
     "label": "Failed",
     "text": "Any Hero that fails the test takes D6 Horror Hits. Then... Spirit 5+: If failed, the Witch has cursed you. Roll once on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "The brambles open upon a stone pathway of half-sunken stones. A most welcome relief for the Posse from the constant sucking of the swamp. Whatever stone structure the party walks upon is enormous. The mossy staircase takes them above the canopy exposing a vista that covers many miles.",
   "parts": [
    {
     "text": "The Posse may immediately begin a Temple of Dread Mission [Jargono:6]. The difficulty of this Mission is one level higher than the Posse level, but the reward for this Mission is D6 x$100 instead in addition to rolling D6 on the Reward Chart. Failure to complete this Mission also results in the Posse drawing D3 Growing Dread cards that will be applied at the beginning of the next Mission! Otherwise, if the Posse doesn't enter, nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "On a small island in the middle of the swamp sits a hut. You see sparks flying around on the far side of the hut. As you walk around the outside of the dwelling, you catch sight of a giant of man wearing a leather apron. He pounds tirelessly away at an anvil, each blow exploding in a blast of red hot sparks.",
   "parts": [
    {
     "text": "You may buy Purchase Items from here as if you were at a Blacksmith (do not roll for Location Events)."
    }
   ]
  },
  {
   "flavor": "Off on the horizon is a dark, almost purple, storm cloud. Lightning strikes the ground a few miles away, but otherwise, it's just another day in the swamp.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "Every now and then you catch sight of a pair of glowing jade eyes on the prowl. They remain off in the shadows and disappear anytime you try to investigate, but always they appear again... waiting... hunting.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 4+"
    },
    {
     "label": "Passed",
     "text": "Each Hero that is successful gains 15 XP, you have outsmarted the Jaguar."
    },
    {
     "label": "Failed",
     "text": "Each Hero that is unsuccessful takes either D8 Wounds with no Defense, or rolls once on the Injury Chart (must choose before rolling for Damage)."
    }
   ]
  },
  {
   "flavor": "A knot of giant toads sits before you, just as ugly when they're big as they would be small and normal. The heads on these toads though, appear to be misshapen, almost human-like in their appearance. Before you can react, they begin to swarm around you!",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 6+ or Luck 5+"
    },
    {
     "label": "Passed",
     "text": "Gain 15 XP and you are unharmed."
    },
    {
     "label": "Failed",
     "text": "You have become Poisoned! Gain D8 Poison markers. For each of these Poison markers that you have, roll a D6 at the start of each day. On a 1, 2, or 3, take 1 Wound, ignoring Defense. On a 6, you may discard a Poison marker."
    }
   ]
  },
  {
   "flavor": "As you make your way slowly through the muck and the mire, you see ahead of you a fountain of flame rising from a small island in the swamp. About it dances a group of what appear to be children at first, but upon closer inspection seem to be small, dwarven humanoids.",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 5+"
    },
    {
     "label": "Passed",
     "text": "Each Hero that is successful gains 25 XP."
    },
    {
     "label": "Failed",
     "text": "For each Hero that fails this test, they instead add a Growing Dread card to the stack. This stack will apply to the next Mission the Posse begins."
    }
   ]
  },
  {
   "flavor": "Puffs of little clouds are released from the tops of iridescent mushrooms. Their pungency clogs the lungs, and clots the mind with hallucinations.",
   "parts": [
    {
     "text": "For the rest of the time the Posse is in this Swamp, any Fights that the Posse gets into are automatically treated as Ambushes."
    }
   ]
  },
  {
   "flavor": "You seem to have caught a group of cultists in the middle of a blasphemous ritual, the carcasses of small animals littered about and cult members in various states of undress. However, the sight upon the crude altar they have erected in the center of their gathering is downright sickening.",
   "parts": [
    {
     "text": "Each Hero takes 2 Horror Hits. Instead of taking Sanity Damage however, gain a Madness for each Horror Hit that you fail your Willpower roll against."
    }
   ]
  },
  {
   "flavor": "An enormous toad the size of an ox leaps in front of the Posse. It blinks an eye. It blinks another eye. The Great Toad lulls the mind to sleep, as its great gullet opens wide.",
   "parts": [
    {
     "text": "The Heroes with the weakest Willpower rating (highest #+) all take D6 Horror Hits. Those Heroes that lose at least 3 Sanity as a result become thralls of the Great Toad and suffer an additional D3 Corruption Points with no Willpower save before they're eventually able to recover their senses and get away."
    }
   ]
  },
  {
   "flavor": "A great writhing mass of entangled serpents erupts beneath the Heroes as they walk through the swamp.",
   "parts": [
    {
     "text": "Each Hero takes D6 Hits. For each Wound suffered as a result, a Hero gains 1 Poison marker. For each of these Poison markers that you have, roll a D6 at the start of each day. On a 1, 2, or 3, take 1 Wound, ignoring Defense. On a 6, you may discard a Poison marker."
    }
   ]
  },
  {
   "flavor": "On a particularly large island in the middle of this swampland, you spy a straw-thatched hut. About the hut lie many skulls and cracked bones, the sound of strange, rhythmic music permeates the air. A lone figure in front of the dwelling sits cross-legged, seemingly in a trance. His face is painted bone-white, as if to resemble a smiling skull.",
   "parts": [
    {
     "text": "The Dreamer of Fates asks if you would know your future. If so, each Hero that would know rolls a D8 on the following table:"
    },
    {
     "label": "1",
     "text": "Death — The next Wound or Sanity damage you suffer will cause you to be KO'd, no matter how much Health or Sanity you have."
    },
    {
     "label": "2",
     "text": "The Devil — The next point of Corruption you take will cause you to gain a Mutation, no matter how much Corruption you actually have."
    },
    {
     "label": "3",
     "text": "The Tower — Until the end of your next Adventure, you cannot get Critical Hits, no matter what you roll."
    },
    {
     "label": "4",
     "text": "The Fool — Until the end of your next Adventure, gain -5 XP anytime you would gain XP."
    },
    {
     "label": "5",
     "text": "The World — After today, the next day of overland movement occurs without incident, do not roll for any Wilderness Encounters (still roll for Terrain Encounters when necessary)."
    },
    {
     "label": "6",
     "text": "Justice — Until the end of the next Adventure, for every Wound that you take, the source of that Wound takes a Hit (roll a D6 for Damage)."
    },
    {
     "label": "7",
     "text": "The Sun — Until the end of your next Adventure, gain +5 XP anytime you would gain XP."
    },
    {
     "label": "8",
     "text": "Strength — Until the end of your next Adventure, do +1 Damage for all attacks."
    }
   ]
  },
  {
   "flavor": "The floating marshlands deceive hoof and foot alike. The rot and muck of the quagmire hungers for sustenance. One wrong step and whatever you're on is sure to sink into a dark pit without any hope of getting out.",
   "parts": [
    {
     "label": "Test",
     "text": "Agility 3+"
    },
    {
     "label": "Failed",
     "text": "Any Heroes traveling on a Horse or Cart loses their Horse or Cart Transport item and are now walking on Foot."
    }
   ]
  },
  {
   "flavor": "A disheveled and dirty looking fellow walks through the swamp towards you, unmindful of the mud he's walking through. He wipes his hand on the one corner of clean fabric he still has on and shakes your hand. He takes a swig of some liquid and tells you a crazy story about something he saw just a while back.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "town": [
  {
   "flavor": "Some kind of fireball comes streaking down from the sky and into town. A loud explosion can be heard followed by the screams of townsfolk.",
   "parts": [
    {
     "text": "A Random Town Location is Destroyed in this Town."
    }
   ]
  },
  {
   "flavor": "The people around here seem to regard you with suspicion, though there's something not quite right about the people of this town. You swear you saw some forked tongues among the townsfolk, but you're just not sure.",
   "parts": [
    {
     "text": "Any Heroes with Corruption gain a discount on any Services or Purchase Items they buy while in Town. To determine the discount, multiply the number of Corruption Points on a Hero by $10 (minimum price is $25 for any Services or Purchase Items). This discount is only available for this Town visit as the sinister-looking townsfolk are driven out not too long after this."
    }
   ]
  },
  {
   "flavor": "The well in town seems to have become home to some nasty other worldly creatures that are attackin' any locals that try for water. Seems somebody disturbed somethin' below the town that was better left to sleep.",
   "parts": [
    {
     "text": "The Heroes may immediately begin a Seal the Void Gate Mission [Basic:3] to save the Town (Mission occurs beneath the Town itself). If the Heroes fail to complete that Mission on this Town hex within 10 days, the Town will be Destroyed as no residents care to stick around a Town without a water source."
    }
   ]
  },
  {
   "flavor": "Walking down a street, gunfire erupts from a local establishment and a couple of outlaws come streaming out of the place. They fire a few shots into the air and run for some horses waiting nearby. It's a holdup!",
   "parts": [
    {
     "text": "If you attempt to stop the Outlaws, each Hero makes a series of three Attacks (Melee or Ranged). If at least half of each Heroes' Attacks hit (against Defense 1), then the Posse manages to recover the money from the Outlaws and return it to the shopkeeper and each Hero gains 20 XP. If the Heroes fail to stop the robbery and has to close shop, One Random Location in this Town is Destroyed."
    }
   ]
  },
  {
   "flavor": "The sky begins to darken and up in the sky you see a total eclipse, however, there's an odd, evil purple glow that you've never seen in an eclipse before.",
   "parts": [
    {
     "text": "There is an evil presence in this Town. On your next Town visit here you have a -1 to any Town Event Chart rolls."
    }
   ]
  },
  {
   "flavor": "While walking down the main alleyway in down, the noon bell tolls ominously. A familiar man, tall dark fellow sticks out through some batwing doors. You've heard tales of this bastard and know that you've got to kill this sumbitch now, or else plenty other innocents are gonna get hurt.",
   "parts": [
    {
     "text": "A Random Hero rolls 3D6 for the Bastard and 3D6 for themselves. Whoever rolls the most 6s between them, guns the other one down. If tied, neither is hit and the Bastard makes a getaway. If the Hero is gunned down, they take D6 Wounds (no Defense) and roll once on the Injury Chart. If the Bastard is gunned down, the Hero gains D3x$50 XP and draws a Loot card. Alternatively, you may resolve this Encounter using the High Noon (Solo) Mission [Frontier:6]."
    }
   ]
  },
  {
   "flavor": "You catch sight of a shady man talking to a town official. You see an exchange on money as both look around to see if anybody is watching. The town official meets you eye-to-eye, then quickly collects his things and vacates the area.",
   "parts": [
    {
     "text": "Someone is trying their darndest to give you a hard time while in this Town. The next time you visit this Town, everyone in the Posse has a -1 modifier to their Camp Site Hazard, Town Event, and Location Event rolls."
    }
   ]
  },
  {
   "flavor": "A company of US Cavalry is here in town, passing through on their way out on a mission. They've stopped here to restock on some supplies and question some of the locals.",
   "parts": [
    {
     "text": "If there are any Heroes with the keyword 'Outlaw' in the group, each 'Outlaw' Hero must roll a D6. On a 6, that Hero is recognized by someone from the Cavalry. Unless the Posse moves at least 2 hexes away by the end of day, those Heroes that are affected must pay $100 or take D8 Wounds in the ensuing shootout. If you are in a Town Visit when this happens, immediately end your Town Visit."
    }
   ]
  },
  {
   "flavor": "A group of scandalously under-dressed saloon girls go walking by, beckoning you to partake in their 'comforting presence'.",
   "parts": [
    {
     "text": "Each Hero that wants to may pay D6x$50 and then rolls a D6. On any roll above a 1, that Hero may remove an Injury. If a Hero rolls a 1, they roll on the Injury Chart as they are beaten and robbed instead."
    }
   ]
  },
  {
   "flavor": "A clearly drunk and obese businessman stumbles past the Posse. He tips his hat, excuses himself and then begins to vomit uncontrollably into a horse trough. He ends by passing out in a disgusting heap. An almost overflowing coin purse can be seen hanging from his belt, the glint of its contents seems to beckon you.",
   "parts": [
    {
     "text": "The Posse may take the coin purse and gains D3x$100 (altogether, not each Hero), but each Hero takes D3 Corruption Hits if they do take the coin purse."
    }
   ]
  },
  {
   "flavor": "Oddly enough, everything seems quite peaceful and serene in town today. Despite all the danger out in the area nowadays, everything feels right in the world for this one brief moment in time.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "A vaudeville troupe is putting on a show for the townsfolk, who are hootin' and hollering like never before. It's a welcome distraction from the troubles on the road.",
   "parts": [
    {
     "text": "While the Heroes are in Town, Heroes staying at the Camp each day may purchase/access any of the Services or Items they could from the Saloon, in addition to whatever Services or Items are found at any actual Location they are visiting."
    }
   ]
  },
  {
   "flavor": "While rooting around behind a building, you accidentally knock over an oil lantern. It ignites a nearby pile of hay, sending a nearby building up in flame!",
   "parts": [
    {
     "text": "A Random Town Location is Destroyed in this Town."
    }
   ]
  },
  {
   "flavor": "A drunk looking fellah stumbles out of the bar, looks right at you and doesn't seem to like what he sees. He challenges you to some fisticuffs!",
   "parts": [
    {
     "text": "A Random Hero gets into a fight with a rowdy Drunk. Two D6 are rolled for the Drunk, while the Hero rolls their Combat die. Both fighters dice are rolled in parallel until a 6 is rolled. The first fighter to roll a 6 knocks the other one out. Each 6 rolled cancels out one of the other fighter's 6 results if rolled at the same time. If the Hero is knocked out, they lose D3x$100. If they knock out the Drunk, they recover 1 Grit and gain 1 Whiskey Side Bag Token."
    }
   ]
  },
  {
   "flavor": "In your search, you find that something is stalking you through the alleyways in town. Just as you turn around the corner, you catch sight of your stalker. A small Orphan boy has been following you. He asks for your protection because he's on the run from a group of Outlaws who want him dead for something he's seen or done.",
   "parts": [
    {
     "text": "If you refuse, each Hero takes Corruption Hits for refusing to help an Orphan. If you take him on, he becomes an Ally controlled by one Hero during their Activation. He can use whatever Weapons the Posse gives him that he is able to wield.\n\nThe Orphan's stats: Keyword: Youth, May not Dual Wield Guns, Health 6 (4+ Defense), Sanity 6 (4+ Willpower), Combat 1, Range/Melee To Hit: 4+.\n\nIf he dies while traveling with the Posse, each Hero permanently loses 1 Sanity. Only one Orphan may travel with the Posse at a time. The Posse may dismiss the Orphan at any time, but each Hero takes D6 Corruption Points with no Willpower Save unless each Hero gives up $100 to the Orphan."
    }
   ]
  },
  {
   "flavor": "A desperate-looking man comes running and takes cover behind a nearby barrel. With a pleading look, he motions for you to be quiet as a Lawman can be seen rushing past your Posse.",
   "parts": [
    {
     "text": "The Posse's reaction depends on the makeup of the group. If there are more Heroes with the keyword 'Outlaw' than 'Law' then they keep the man's position a secret and get a nice bribe out of the deal, each Outlaw Hero gains $50. If there are more with the keyword 'Law' than 'Outlaw', then they give up the desperate man to the Lawman and each Law Hero gains 20 XP. If there are an equal number of either Hero, then the Posse may choose which reward they get (all Heroes get the same reward)."
    }
   ]
  },
  {
   "flavor": "A local official walks up to you smiling enthusiastically at the sight of your Posse. He shakes your hand and offers whatever he can do to help your group out after all the stories he's heard about you.",
   "parts": [
    {
     "text": "Once during the next Town visit in this Town, each Hero may add +1 to any one die result."
    }
   ]
  },
  {
   "flavor": "A horde of orphan kids begin to swarm around your Posse. You shew them away to get some space, but a quick check of your pockets reveals that they've already gotten what they came for.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "Any Heroes that pass this test gain 20 XP."
    },
    {
     "label": "Failed",
     "text": "Each Hero that fails this test loses D3x$50 from their pockets."
    }
   ]
  },
  {
   "flavor": "The Town is packed full of people from far and wide. They're here for some kind of local festival and it looks like you're gonna have a tough time getting any service while all this celebratin' is going on.",
   "parts": [
    {
     "text": "When visiting locations in this Town, each Location may only be visited by one Hero per day until the end of the Heroes' next Adventure."
    }
   ]
  },
  {
   "flavor": "You come across a businessman who is traveling into Town. He's come here hoping to setup shop in Town.",
   "parts": [
    {
     "text": "If this Town is missing any Town Locations, you may add any one Town Location back into this Town."
    }
   ]
  }
 ],
 "townRuins": [
  {
   "flavor": "His eyes spit the flames of damnation. The Preacher's long robes are sewn from the burnt flesh of sinners who have fallen beneath his black book. Behind him flock his congregation of black flames that beseech the Posse to join them.",
   "parts": [
    {
     "text": "Each Hero takes 1 Wound for each point of Corruption they have, while those without any Corruption gain 1 free Blessed Aura (player choice, automatically applied) that lasts until the end of the next Adventure."
    }
   ]
  },
  {
   "flavor": "Amongst the wreckage and the carnage, a lone figure clothed in white approaches the Posse, her feet never seeming to touch the ground. A woman with pale features and sad vengeance in her eyes beckons to approach her. She tells you a sad tale of list, murder, and conspiracy. The spirit tells you where you can find the final resting place of her damnable husband's dark secret, buried deep in a mine. She implores you to return it here so that she may finally be free of this mortal plane.",
   "parts": [
    {
     "text": "The next time the Posse finds a Clue Icon while down in the Mines, the Heroes may uncover a Cursed Artifact item instead of applying that Clue Icon towards the Mission. This Cursed Artifact has 1 Weight Icon and has 1 Dark Stone Icon. The Hero who carries this Cursed Artifact is -1 to any Willpower rolls while carrying this item. If the Cursed Artifact is brought back to these same Town Ruins the Heroes may give the item to the spirit to destroy it. Upon successful completing this task, each of the Heroes recovers 1 Grit and gains 30 XP."
    }
   ]
  },
  {
   "flavor": "The streets silently fill with the mangled corpses of children subjected to every terror. Their faces carry a dim remembrance of innocence, but their eyes can not conceal the horror of their ends.",
   "parts": [
    {
     "text": "The Heroes are so affected by this horrible sight that they are -1 to all Willpower rolls until the end of their next Adventure."
    }
   ]
  },
  {
   "flavor": "A fine black soot drifts in lazy puffs, like fat snowflakes, this would almost be an idyllic holiday scene, were it not for scenes of carnage and destruction all about you. You arrive at the town square and discover a massive pit of magma, belching out ash, slowly devouring the town from below.",
   "parts": [
    {
     "text": "The ground beneath the group is unstable and begins to give way as magma swallows up the town! Each Hero must make 2 out of 3 Agility and/or Luck 4+ tests or else their current Transport is Destroyed. Also, move the Posse 1 hex away using the Random Hex Diagram. The hex where the town once stood is now permanently uninhabitable and untraversable for the remainder of the campaign."
    }
   ]
  },
  {
   "flavor": "As you make your way down a wide alleyway, you hear a faint sound coming from somewhere nearby... It sounds like a survivor!",
   "parts": [
    {
     "text": "Each Hero makes a Scavenge roll. If collectively the Heroes roll as many 6s as there are Heroes in the Posse, a Survivor is found! If the Survivor is found, each Hero recovers 1 Grit."
    }
   ]
  },
  {
   "flavor": "A ghoul before you doesn't seem to know that he is dead. He also doesn't seem to know he doesn't have a head. Regardless, he seems to be trying to hand you a whiskey.",
   "parts": [
    {
     "text": "Each Hero takes D6 Horror Hits. Any Heroes that don't take any Sanity damage from this gain a Whiskey Side Bag Token."
    }
   ]
  },
  {
   "flavor": "The scenes about you are almost too much to handle, while you can never seem to find any bodies, spatters of blood punctuate the burned remains of a once thriving town. The stench of death and the constant buzzing of flies is perhaps the worst of it, threatening to drive you mad and send you running as fast as your legs will take you.",
   "parts": [
    {
     "text": "Each Hero takes 3 Horror Hits. Any Hero that does not pass at least 2 out of those 3 Horror Hits must then roll on the Madness Chart (Sanity damage is also applied as normal)."
    }
   ]
  },
  {
   "flavor": "Outside of town the Posse contemplates what manner of beast dug up the cemetery's graves and removed the crosses.",
   "parts": [
    {
     "text": "If there are any Heroes in the Posse with the keyword 'Holy', they must work to restore those graves that were desecrated. This will require 3 days of work at this cemetery to fully restore all the desecrated graves, however, for each 1 Grit that is spent by a Hero, that time can be reduced by 1 day (minimum 1 day). If the Posse leaves early or does not restore any of the graves, any Heroes with the keyword 'Holy' are -1 Faith token for their next Adventure per day not spent restoring the cemetery (max -3 Faith). If the Posse fully restores the cemetery, any Heroes with the keyword 'Holy' are +1 Faith and any other Heroes gain a free Blessed Aura of their choice (both benefits last until the end of their next Adventure)."
    }
   ]
  },
  {
   "flavor": "A dark shape moves amongst the shadows, watching you from the empty shells of buildings.",
   "parts": [
    {
     "text": "A Random Hero has been targeted by a Dream Hound! The thing will stalk the Hero while they sleep and always linger at the edge of their vision no matter where they go! While the Dream Hound stalks them, the Hero will be at -2 Initiative and they are -1 to all of their Willpower rolls until the end of the next Adventure. The Dream Hound can only be banished by traveling to an Other World and using up an Occult Scroll Side Bag Token and making a Spirit 5+ test as their sole action during their Activation to seal the infernal beast on that plane of existence. This Sealing action does not count towards Sealing a Mine and may only be attempted once per Adventure or day. The Heroes may travel to an Other World and use an Occult Scroll during the course of a regular Mission or when traveling via an Other World Overland map."
    }
   ]
  },
  {
   "flavor": "Behind the Town and down a little hill runs an oily stream of water. A gathering of hunger and soul worn individuals have collected around a Preacher. Holding his Bible high he thunders the sin of man, and with a flick of his wrist ignites an inferno. There's no time to save any of the townsfolk, you'll have a hard enough time saving yourself!",
   "parts": [
    {
     "text": "Each Hero rolls their Agility dice and adds together the results, then subtracts from this the number of current weight icons the Hero is currently carrying. The Hero with the lowest resulting number takes D8 Hits from the Fire (if tied, all affected Heroes take these Hits)."
    }
   ]
  },
  {
   "flavor": "You walk along desolated streets, the only sound the deathly howl of the wind.",
   "parts": [
    {
     "text": "Nothing eventful happens."
    }
   ]
  },
  {
   "flavor": "A banquet that would make a king blush is laid out in the center of Town. The food's aroma causes the Posse to swallow hard, and smack lips. Something is seriously wrong here, for the flies are thicker than a bucket of spit, but they won't come within ten feet of the feast.",
   "parts": [
    {
     "text": "Any members of the Posse that want to may feed on the food that has been laid out and those that do Heal all Wounds and Sanity Damage. In addition, one Random Hero rolls a D6:"
    },
    {
     "label": "1",
     "text": "Roll once on the Injury and Madness Charts, you have gained one from each!"
    },
    {
     "label": "2-4",
     "text": "Take D6 Corruption Hits"
    },
    {
     "label": "5-6",
     "text": "Heal a random Injury or Madness"
    }
   ]
  },
  {
   "flavor": "A spirit from the former Town approaches the Posse and has a message they need delivered to a loved one in another Town.",
   "parts": [
    {
     "text": "Roll a D20 on the Town Chart. The next time the Heroes enter that Town, they gain 30 XP each. No effect if that Town is Destroyed."
    }
   ]
  },
  {
   "flavor": "Though you had heard about the terrible fate that met this Town, you expected more savagery and desolation. Instead, you find the Town fully intact, it's just that there are no people anywhere. Everything remains untouched, almost as if the people simply vanished without a trace.",
   "parts": [
    {
     "text": "Within a week, word reaches the rest of the region that the Town is safe to return to and it fills back up with opportunists and freeloaders, however the Town seems off for some reason, as if something dark has taken hold. These Town Ruins are converted back into a regular Town (standard Town Set Up), but add the Town Trait 'Unstable Gate' to this Town."
    }
   ]
  },
  {
   "flavor": "Someone or something has animated the bodies of the dead townsfolk here. There seems to be an Occultist come to town who is orchestrating these bodies for some evil purpose.",
   "parts": [
    {
     "text": "Immediately begin a Seal the Void Gate Mission [Basic:3] in some caverns beneath this Town. The final Fight will be an Epic Level Threat comprised of an Occultist Villain, 4 Corpse Piles, & D3 Hungry Dead. If the Heroes are successful, the Town is cleared of this menace and eventually after a week life returns to the Town. Transform these Town Ruins back into a regular Town (standard Town Set Up). If the Mission is failed, then streams of the Hungry Dead march forth and manage to Destroy a Random Building in EACH Town within 6 hexes."
    }
   ]
  },
  {
   "flavor": "This desolate town is filled with not only the carcasses of its former inhabitants, but also a horde of crows that are feasting upon those same corpses. As you walk through the empty streets, the crows stop to watch you. They show no fear at your passing and exude an air of malevolence at your passing. They have tasted the flesh of man and found that it was good.",
   "parts": [
    {
     "text": "Some of the crows follow after your party. The next time your Posse is involved in a Fight on the Overland map, each Hero takes an additional Wound each time they take any Wounds during that Fight. The crows fly away after that and the effect is ended."
    }
   ]
  },
  {
   "flavor": "The tallest structure in the area is a church bell tower. When this town was still active, it rang to summon the townsfolk to service. Presently it has become a refuge for survivors looking to escape the hoard of Hungry Dead that have surrounded the old husk of a Church.",
   "parts": [
    {
     "text": "Attack! - Overland Fight against 12 Hungry Dead and 1 Corpse Pile (draw a High Level Threat if you do not own Swamps of Death)."
    }
   ]
  },
  {
   "flavor": "The saloon glows with such an intensity and strobed lights stream from the building. Within the blinding light, six silhouetted figures move out of the saloon. Six low brimmed cowboys stand absolutely motionless facing the Posse. Together as one, they lift their heads and the guns in their hands.",
   "parts": [
    {
     "text": "Distribute 6 Hits amongst the Posse (minimum 1 Hit per Hero) within one minute or every Hero in the Posse takes 6 Hits instead. Each Hit a Hero fails to defend against does an amount of damage to a Hero equal to the amount of Corruption Points that Hero has (minimum 1)."
    }
   ]
  },
  {
   "flavor": "As you search through the wreckage of this decimated settlement, you begin to find survivors. Curiously though, only the children seemed to have been spared death in this place, and of these, they all have milky white eyes, no pupil or iris is visible. A following of these orphans begins to congregate around the Posse.",
   "parts": [
    {
     "text": "If the Posse chooses to escort these children back to another town, they slow the party down with their odd, halting steps. No matter what terrain they travel over, Posse movement is treated as going over Tough terrain until they reach the next Town where they can get these children with caregivers. If the Posse goes into a Mine, these children will be killed if that adventure is failed in any way. If this happens or if the party decides to abandon the children, every member of the Posse gains D8 Corruption Points (do not roll for Willpower)."
    }
   ]
  },
  {
   "flavor": "The spirit of a dead farmer appears before you and tells you his story before he died. You sit and listen to his tale and learn about his life, his family, and his home. As a reward for your time and letting him tell one last soul about who he was, he tells you of something he has seen just outside of town.",
   "parts": [
    {
     "text": "Select an adjacent hex and flip over an Exploration Token. If you Search that specific hex on this day, draw the face-up Exploration Token. Otherwise draw from the next face-down Exploration Token for any other hexes that you Search this day. Reshuffle all the Exploration Tokens at the end of the day."
    }
   ]
  }
 ],
 "growingDread": [
  {
   "flavor": "A Dandy dressed to the nines, with a smokestack hat leaning in a devil-may-care-attitude approaches the party. A glint of red is hinted in the eyes of the stranger, as he puffs on a far cigar. The rising smoke wreaths his tall hat in the uncanny shape of a halo.",
   "parts": [
    {
     "label": "Test",
     "text": "Cunning 5+"
    },
    {
     "label": "Passed",
     "text": "The Cunning Hero is a whirling dervish of lies, deceit, and trickery."
    },
    {
     "label": "Failed",
     "text": "Each Hero that fails the Cunning test loses D6x$50 to the Dandy (or as much money as they have), who talks them into investing in a wild scheme that, upon second thought, makes you realize you're never going to see your money ever again."
    }
   ]
  },
  {
   "flavor": "The unrestrained laughter of pure madness reverberates in great pounding waves that echoes, echoes, echoes, echoes, echoes... The mind is drawn into the laughter and laughs and laughs and laughs.",
   "parts": [
    {
     "text": "Each Hero rolls once on the Madness Chart."
    }
   ]
  },
  {
   "flavor": "A wall of black fills space like a cathedral's tapestry. It stretches around the Posse - a black veil without substance. A thousand eyes simultaneously snap open and fixate on you!",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 6+"
    },
    {
     "label": "Failed",
     "text": "That Hero has gained the 'Demon Host' Curse! Any time that Hero becomes KO'd in a Fight, a Demon appears on or as close to the KO'd Heroes space as possible and attacks! The Demon disappears if the KO'd Hero is revived during that Fight. The Demon will reappear anytime the Hero is KO'd, even if the Demon is ever killed."
    },
    {
     "text": "Roll a 2D6 once to determine which Demon you have become a Host to: 2 = Harbinger, 3 = Goliath, 4-10 = Night Terror, 11 = Strangler, 12 = HellBat. This Curse can be removed at a Church Town Location using the Exorcism of Madness ritual. The Exorcism is performed as usual but removes this Curse instead of removing any Madness."
    }
   ]
  },
  {
   "flavor": "While you are focused on your search, you fail to notice the horde of monsters that are now bearing down on your position!",
   "parts": [
    {
     "text": "Ambush! - Draw a High Level Threat."
    }
   ]
  },
  {
   "flavor": "Though it's the middle of the day, the sky begins to darken all around as if it were suddenly the dead of night. A man dressed in an Undertaker's garb with round glasses and a top hat wanders into view. He smiles at your Posse, but the sight of his yellow-stained teeth sends chills down your spine.",
   "parts": [
    {
     "text": "If the Posse carried with them any Heroes who were killed that they wanted to resurrect, those Heroes are now permanently Dead and cannot be resurrected."
    }
   ]
  },
  {
   "flavor": "The Posse hears the sobbing of a woman, issuing from an unnatural blur in the shape of a large egg. The egg burns up in an inferno, revealing what at first appears to be a nude woman with red-ashen skin and two great horns sprouting from her head, but as you get closer you see that it is in fact the most beautiful woman you've ever seen.",
   "parts": [
    {
     "text": "A Random Hero has been seduced and becomes the Woman's Lover, she will travel with the Posse until she is removed. Their nightly bouts of lust sap that Heroes' endurance and they are -D6 to their Max Health while the Woman travels with the Posse. The rest of the Posse is at -1 Initiative while the Woman travels with the group from the lack of sleep they get while the Lovers are engaged. The only way the Woman can be removed from the group is if the Posse fails a Mission, in which case the Woman can be seen joining with the encroaching Darkness. She will Destroy an additional Random Town Location on top of any other damage that occurs from failing the Mission (ignore this if the Town is outright Destroyed)."
    }
   ]
  },
  {
   "flavor": "Suddenly without warning, horrible grasping tentacles spring up from the ground, your horses jump and buck, sending the Posse flying in all directions. You're in for a hard landing.",
   "parts": [
    {
     "text": "Each Hero rolls once on the Injury Chart, if any Hero rolls doubles, their Horse has also died as well."
    }
   ]
  },
  {
   "flavor": "The earth upon which the Posse strides flickers between what is and a world made from crawling flies. The strobing effect quickens and slows to an unknown rhythm. When the Lord of Flies is revealed, a great crawling mass can be seen approaching the party. Each shimmer between here and there brings the crawling horror closer and closer.",
   "parts": [
    {
     "text": "A Random Hero has become the Avatar of the Lord of Flies. While they are the Avatar, they are -D6 to their Max Health. Whenever another Hero becomes KO'd (may not target the last Hero to have the role of Avatar unless in a two-person Posse), this Hero may, as an action in place of their Attack, feast upon the KO'd Heroes' soul. This does not kill the Hero, but instead transfers the status of Avatar of the Lord of Flies to that Hero. The original Hero gains back their lost Max Health and also steals an additional D6 Max Health from the new Avatar (they lose an equal amount to their Max Health). This Avatar status is removed from all Heroes if this result is ever rolled up again (and all Max Health goes back to normal)."
    }
   ]
  },
  {
   "flavor": "A black obelisk shifts in space. The weight of remembrance oscillates within its anguish. A black needle appears on the horizon puncturing the gathering clouds. It waivers and dances a slow slapping undulation that licks the earth bare.",
   "parts": [
    {
     "text": "A Black Obelisk has appeared over the nearest Mine. That Mine has now become 'Blighted'. When in that Mine, the Heroes take a number of Horror Hits equal to the number of spaces down the Depth Track the Darkness marker has moved from the Darkness Start each time the Darkness marker ends up on or passes a blood splatter space."
    }
   ]
  },
  {
   "flavor": "First the sky and earth ceases to be. Then the blackness of nothing is devoured. Then that which is you fades...",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 5+"
    },
    {
     "label": "Failed",
     "text": "Until the end of the next Adventure you must use a new Level 1 Hero in place of this Hero. At the end of the Adventure, that Hero regains their memories and you go back to being the previous Hero. You keep any XP, gold, or items the other Hero had accumulated."
    }
   ]
  },
  {
   "flavor": "The earth heaves upward as the heavens tear into two. A black pupil blackens the blue of the skies and stares down upon Brimstone and the surrounding region. A wave of evil washes over the land in all directions.",
   "parts": [
    {
     "text": "Roll three times on the D20 Town Chart. Each Town rolled loses a Random Town Location (a Town loses multiple Locations if rolled multiple times)."
    }
   ]
  },
  {
   "flavor": "The area about you shimmers with a crackling energy that makes your hair stand on end! As you turn to run, your movements suddenly slow to a trickle, as if time itself had stopped moving. This seems to last for an eternity, but gradually things begin to pick up speed up again. As your eyes again focus on the world around you, you find yourself on an alien world!",
   "parts": [
    {
     "text": "A Gate has opened around the Posse and transported you to a Random Other World! Begin a Mission on the Other World Entrance Map Tile, any Gates found automatically lead back to Earth and the Overland map. No other special rules apply."
    }
   ]
  },
  {
   "flavor": "A stranger in a dark coat and a red right hand approaches. His charming gaze and smooth way with words belie a frightening presence. He makes you an offer you're not sure if you should turn down or not...",
   "parts": [
    {
     "text": "If John Moulton was previously encountered and a Hero made a Deal, that Hero is Dead. Otherwise, a Random Hero may make a Deal with the Bastard, John Moulton. They gain the 'Devil's Mark' Curse. This Hero automatically gains 1 level and gains an Unholy power. If this result or John Moulton is ever rolled again, John Moulton comes to collect on the bargain and this Hero is Dead."
    },
    {
     "label": "1",
     "text": "Unholy Fear - Whenever an Enemy would target you, roll D6. On a 1 or 2, that Enemy targets another available Hero, unless no other Heroes are in range or are targetable (ignore how many Enemies are targeting other Heroes when this happens). Whenever other Heroes start their Activation adjacent to you, they take 1 Horror Hit."
    },
    {
     "label": "2",
     "text": "Vampirism - Whenever you kill an adjacent Enemy, you must either Heal 1 Wound, Heal 1 Sanity, or Recover 1 Grit, but you always take 1 Corruption Hit when you Heal or Recover Grit in this way."
    },
    {
     "label": "3",
     "text": "Souls of the Damned - You recover 1 Grit whenever another Hero becomes KO'd and that KO'd Hero makes one extra roll on the Injury/Madness Chart when recovering (only when they would normally roll on the Injury/Madness Chart)."
    },
    {
     "label": "4",
     "text": "Cruel Fist - You roll D8s for Melee Combat and Melee Damage if you have no Weapon equipped in either of your Hands. Critical on rolls of 6, 7 or 8. For each Wound you do to an Enemy in this way, every other Hero within Line of Sight to you takes 1 Horror Hit."
    },
    {
     "label": "5",
     "text": "Serenade of Pain - Once per Fight, you may use the Serenade of Pain. Roll a D6 for every model on the same Map Tile as you. On a 1, that model loses its next turn and all Hits against it ignore Defense ('Tough' Enemies are immune) until the end of the next turn."
    },
    {
     "label": "6",
     "text": "Evil Thrall - Once per Adventure, on a Melee attack that would have killed an Enemy with less Max Health than your Hero, you may claim that Enemy as a Thrall instead of killing it. That Enemy model stays at their current health, but now activates during your turn (ignore the Enemy's Initiative). You may only have one Thrall at a time and if that Thrall leaves your Heroes' line of sight, you lose control of it and it is gone. Take D3 Corruption Hits whenever you use this ability."
    }
   ]
  },
  {
   "flavor": "You come across a tortuously deformed primitive idol. It appears to have been carved from obsidian, yet there's a faint unnatural purple glow to it. When you are all within arm's length of the despicable carving, it suddenly glows bright and begins to speak words in a long-dead language. As you clutch at your eyes, you can feel the alien words burning themselves into your psyche, a supernatural sickness on your mind.",
   "parts": [
    {
     "label": "Test",
     "text": "Spirit 5+"
    },
    {
     "label": "Passed",
     "text": "Each Hero that is successful gains 20 XP and nothing else happens."
    },
    {
     "label": "Failed",
     "text": "If a Hero fails, they gain the 'Phobia' Madness. In a Fight, Heroes with Phobia may not target Enemies that match their specific Phobia and may not be adjacent to those Enemies if able to Move or Escape. This 'Phobia' may be removed like any other Madness."
    },
    {
     "text": "Roll D6 to determine Phobia type: 1-2 = 'Undead' Enemies, 3-4 = 'Beast' Enemies, 5 = 'Void' Enemies, 6 = 'Demon' Enemies."
    }
   ]
  },
  {
   "flavor": "The air about you fills with arrow-headed wasps that open in two. The wasps are bobbing beaks that pierce the veil between dimensions. Flickering tongues sway in synchronicity, humming tones beyond the range of human hearing. Still, you feel their song reverberate within your skull, as an evil feeling rolls in your heart.",
   "parts": [
    {
     "text": "For each point of Corruption that a Hero has roll a D6. On a roll of 1 that Corruption point is removed, but the Hero gains a random Mutation from the Mutation Chart. Heroes will not die from rolling multiple times on the same Mutation when Mutations are gained in this way (ignore the roll, though they will die in the future if they roll on these same Mutations again)."
    }
   ]
  },
  {
   "flavor": "A murmuring fly has gained the attention of the Posse. It flies as if it is writing words of great importance. A swirling pool of blank ink rises into a great thundering column, and flickers with black lightning. The pool lifts, and a young boy with honey eyes and radiant skin extends his hands towards the Posse.",
   "parts": [
    {
     "text": "The Posse carries with them an Antichrist child, he will not leave the Posse. This child will Destroy the next Town or Settlement the Heroes enter into (the child is consumed in the destruction of that Town). If the Heroes decide to kill the child instead, they each take D3 Corruption Points (ignores Willpower)."
    }
   ]
  },
  {
   "flavor": "As you travel along, a bolt of pale bluish energy suddenly erupts from the heavens, right into the middle of the Posse! When you look up, you find that one your group has become fully encased in a crystalline growth, they appear frozen in place.",
   "parts": [
    {
     "text": "A Random Hero has become trapped in a crystal solid. While encased they may not move or activate and must be carried by another Hero everywhere. Each Overland movement costs 1 extra Move point and each movement in the mines also costs 1 extra Move for that Hero. Trapped Heroes are immune to any Wounds, Sanity Loss, Injuries, Madness or loss of Items/Gear/Side Bag Tokens, but also do not gain anything (XP, Loot, etc) from Fights or Encounters. The only way to remove this condition from a Hero is to make a visit to a Doc's Office or Blacksmith. If removed at the Blacksmith, you also gain D6x$100 from the Blacksmith as he is able to make use of the crystal for other projects."
    }
   ]
  },
  {
   "flavor": "Burning pellets of fiery hail scorch the skin and burn holes through clothing. You look around for any kind of cover from the fire that rains down all around you.",
   "parts": [
    {
     "text": "Each Hero rolls a D6 for each Clothing item they have. On a roll of 1, that Clothing item is Destroyed unless it is resistant to Fire or grants immunity to Fire."
    }
   ]
  },
  {
   "flavor": "A great leviathan flies above the Posse, like a giant monstrous whale. It seems to swallow clouds whole and suddenly begins to plummet towards the Heroes! The leviathan opens wide its maw and crashes into the land all around the Heroes, swallowing them whole!",
   "parts": [
    {
     "text": "If the Heroes were searching in the same hex as a Town when getting this result, that Town is Destroyed! Regardless, the Heroes must immediately begin an Escape Mission [Basic:5] while inside the belly of the beast (use standard Mine map tiles, same Setup/Objective/Reward/Failure rules apply). When the Heroes have completed the mission, whether successful or not, they emerge D6 hexes away (use the Random Hex Diagram for which direction to move). If the Heroes fail the mission, they also take D8 Wounds and the nearest Town loses a Random Building, in addition to the conditions listed in the Escape Mission description."
    }
   ]
  },
  {
   "flavor": "You see a plume of dark, black smoke rising off in the distance. You know in your heart that that can't possibly be a good sign.",
   "parts": [
    {
     "text": "Roll a D6. If there is a Town within that many hexes from your current position, D3 Random Buildings are Destroyed within that Town. Choose one if there is more than one Town in that area."
    }
   ]
  }
 ]
};
export const jobs = [
 {
  "parts": [
   {
    "text": "A real scum of a bandido has taken to terrorizing the citizenry, holding up decent folk and robbing from merchants. Find him and bring him in to face justice. The Posse must locate 2 Clue Icons on Mountain hexes. The Bandido is an Epic Human Threat (Brutal Bandido +1 Threat roll). May be brought in dead or alive."
   },
   {
    "label": "Reward",
    "text": "Alive: Each Hero gains 35 XP, $100 and a Loot card. Dead: Each Hero gains 25 XP and the Posse gains D3x$50."
   },
   {
    "label": "Failure",
    "text": "If unable to kill or apprehend, he goes on a rampage and 1 Random Location from the Originating Town is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A prospector has an old map but doesn't have the courage to follow it. Optional side Job — may be completed at any point in the future during the next Mine entered. Heroes may go on an optional side mission to find the map's treasure."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 25 XP. Upon locating the Clue Icon, the Heroes find an ancient chest. Roll D8 for contents: 1=Trap (D6 Wounds), 2-7=D3x$50, 8=Mine Artifact."
   },
   {
    "label": "Failure",
    "text": "If the Posse gives up on the Job or loses the map, the Job is over."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A grizzly murder in a Town has left the community in shock. Heroes must enter the Town and conduct an investigation by performing Cunning 5+ tests in at least half of the Locations in that Town to find the killer. Fight 1 Brutal Human Enemy in the streets if investigation is unsuccessful."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 40 XP and D3x$50. The local Sheriff buys the Posse a round of drinks (each Hero gains an alcoholic Side Bag Token)."
   },
   {
    "label": "Failure",
    "text": "The killer escapes and A Random Location in Town closes for good (Destroyed)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of settlers is holed up in an old abandoned Mine, fending off attacks from Blackfangers. Heroes must enter the Mine and complete a Search Party Mission [Basic:4], except there are 4 settlers to find (each Clue Icon = 1 settler). Posse may exit at any time; unfound settlers are lost."
   },
   {
    "label": "Reward",
    "text": "For each Settler successfully rescued, each Hero gains 30 XP and D3x$50."
   },
   {
    "label": "Failure",
    "text": "For each Settler not rescued, each Hero takes D3 Corruption Points, ignoring Willpower."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A ghostly locomotive has been spotted moving up and down the tracks. Heroes must Search Rail hexes between two Towns to collect a total of 3 Clue Icons. After the 1st Clue Icon, the spectral train begins targeting Heroes, causing D6 Horror Hits every time any Rail hex is entered; D8 after the 2nd Clue Icon. Upon finding the 3rd, the spectral train is exorcised."
   },
   {
    "label": "Reward",
    "text": "When the train is finally banished, each Hero gains 30 XP and D3x$50."
   },
   {
    "label": "Failure",
    "text": "Unable to banish the haunted locomotive, half the Locations (rounded down) in the Originating Town are Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Horrible things are streaming forth from the once dormant Arzhakov's Gate. Place a Strangler figure on Arzhakov's Gate. Each day add another Strangler figure to a random adjacent hex. If a Strangler figure is ever placed on a Town, remove all Stranglers and the Job is failed."
   },
   {
    "label": "Reward",
    "text": "If the Posse defeats the Strangler outbreak, each Hero gains 35 XP and D6x$50."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to contain the Strangler outbreak, they overrun the nearest Town and it is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's word that something has started stirring at one of the old Fallen Forts — possibly a prison camp. Heroes must Search the Fallen Forts. If a Gate icon is pulled, the rumor is true and the group must immediately fight an Epic level Human Threat to free people being held there."
   },
   {
    "label": "Reward",
    "text": "For selflessly coming to the aid of these people, each Hero in the Posse receives 35 XP and gains 1 extra Revive Token."
   },
   {
    "label": "Failure",
    "text": "Each Hero in the Posse takes D6 Corruption Hits, knowing that those people are probably out there still suffering."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A train has derailed, spilling precious cargo all over the place. Heroes must Search Rail hexes until they find the fallen freight train, collect the cargo, then transport it to its final destination. Roll a Random Town on the rail line to determine the intended final destination."
   },
   {
    "label": "Reward",
    "text": "If the cargo is successfully delivered on time, each Hero gains 30 XP and is rewarded with D3x$50 for a finder's fee."
   },
   {
    "label": "Failure",
    "text": "The precious, perishable goods are no use to anyone. No Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "The local graveyard has a problem with bodies wandering. Begin a battle on a Terrain or Town battlemap against D6 Hungry Dead. If the group wants to avoid re-killing townsfolk, they may attempt to convince each Hungry Dead to get back into their graves via Cunning 5+ or Spirit 5+ roll per attempt."
   },
   {
    "label": "Reward",
    "text": "For each Hungry Dead successfully convinced to return to their grave, the Heroes each gain 5 XP. For each re-killed Hungry Dead, the Posse may gain $25."
   },
   {
    "label": "Failure",
    "text": "Heroes will be banned from entering that Town again if more than $250 is looted from the dead or if they re-kill more than half the Hungry Dead."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Blackfang Indian War party is on the rampage across the region, pillaging, raping, and destroying everywhere they go. Place a token on the Random Mine. Each day before Heroes move, this token moves two spaces in a random direction. If it ever reaches a Town, that Town is Destroyed. Heroes need to intercept it."
   },
   {
    "label": "Reward",
    "text": "For successfully putting down the Blackfang Indian War party, each Hero receives 30 XP and D3 worth of Dark Stone, in addition to whatever Loot they find off the Indians."
   },
   {
    "label": "Failure",
    "text": "If the Blackfang token reaches a Town, that Town is Destroyed and remove the Blackfang token from the board. Each Hero in the Posse takes D3 Corruption Points (ignores Willpower)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some loggers in a forest are coming up against trouble and have requested help dealing with the injuns infesting their woods. Heroes must Search through Forest hexes until they find the Indians, then attempt to negotiate or attack to remove them."
   },
   {
    "label": "Reward",
    "text": "If the Posse finds a way to peacefully resolve the situation, each Hero gains 50 XP and may Heal 1 Injury, Mutation, or Madness from a grateful Indian Medicine Man."
   },
   {
    "label": "Failure",
    "text": "The argument takes a turn for the worst and tensions around the area run high. Permanent Effect if the Posse has Heroes with both 'Tribal' and 'Frontier' keywords."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A local gunslinger named Men or something has called together the meanest, strongest witches from all around the region to compete in a Gunfighting competition. After arriving in Town, each member of the Posse may bet on how many Shooting rolls they can succeed at consecutively without failing. Roll D8 to determine the best Challenger."
   },
   {
    "label": "Reward",
    "text": "If one of the Heroes is the winner of the competition, they gain 50 XP and take home D3x$100. Other Heroes that participated each gain 35 XP."
   },
   {
    "label": "Failure",
    "text": "Whoever has the lowest number of successes in the competition is struck by a stray bullet and suffers the Permanent loss of D3 Health."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's a bandit on the loose with a price on his head running around the area. Heroes must generate a Clue Site to Search. When a Clue icon is found, generate another Clue Site D6 hexes away and keep searching until the Bandit is found (requires 3 Clue Sites total). Upon finding the Bandit, immediately begin an Overland battle. May be brought dead or alive."
   },
   {
    "label": "Reward",
    "text": "Alive: Each Hero gains 50 XP and $150 and also draws a Loot card. Dead: Each Hero gains 35 XP and the Posse gains D3x$50."
   },
   {
    "label": "Failure",
    "text": "The Bandit escapes and the Permanent loss is the Bandit follows the Posse and steals a Random Hero's Horse."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of settlers was crossing over a river when a flash flooding occurred that washed the entire group all over the place. Heroes must Search River hexes to find survivors or casualties. For each Clue Icon/Survivor located, roll D6: 1-2=Gain 15 XP (only corpse), 3-5=Gain $50 and 20 XP, 6=Gain $100 and 25 XP."
   },
   {
    "label": "Reward",
    "text": "There is no set Reward for successfully completing this Job."
   },
   {
    "label": "Failure",
    "text": "If you find no bodies, each Hero takes D6 Corruption Hits from the pain of knowing failure."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Ranchers are complainin' about their cattle being stolen off in the night or being mutilated in strange ways and there's been a rush of strange sightings in the night sky. Heroes must Search any clear (Medium terrain) hexes to investigate. Whenever a Clue Icon is found: Lore 5+ test — if passed, the Heroes found some Clue. Must investigate 3 Clue Icons to complete the Job."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 25 XP. If the Heroes give the Hermit D3 Herb Side Bag Tokens, each Hero gains an additional 50 XP as well."
   },
   {
    "label": "Failure",
    "text": "The Heroes never are able to figure out what's going on with their cattle."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "It's back-breaking work, but somebody has to get it done — help out the local cemetery by digging graves in town and maybe unburden the dead of their unneeded belongings. Any Hero may spend their day digging graves. Those that do may not visit any other Town Locations that day. Heroes perform a series of eight D8 rolls — on a 1, that Hero suffers from an accident and rolls once on the Injury Chart."
   },
   {
    "label": "Reward",
    "text": "For each 4+ rolled earn 15 XP & $25. For each 7+ rolled earn an additional 20 XP & $100, but take a point of Corruption (ignores Willpower) for looting a valuable piece of jewelry."
   },
   {
    "label": "Failure",
    "text": "There is no cost to failing. One way or another, you'll wind up at the bottom of a grave eventually."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Town is holding its election for a new Mayor and one of the candidates is vying for support. If the Posse helps him out they may be able to gain some influence with the higher ups in Town. Heroes must travel around the area surrounding the Town and try to generate support, convincing voters via Cunning 6+, Lore 5+, Strength 5+, or bribery. Must sway 6 hexes."
   },
   {
    "label": "Reward",
    "text": "The candidate sails to an easy victory and becomes the new Mayor of this Town. Each Hero gains 35 XP & $150 and the Posse may immediately swap one of the Town Locations in this Town for any other Location."
   },
   {
    "label": "Failure",
    "text": "The election didn't go as planned. The new Mayor is trying to clean house and rid the Town of corruption and sees the Posse as part of the problem. For the rest of the campaign, the Posse may not stop in this Town again."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A cult seeks to awaken something that is better left sleeping — they're only missing a single item located deep in a long-forgotten Mine tunnel. Heroes must stop the Cultists before they steal the artifact from a Town or, failing that, pursue them deep into the bowels of a mine where they have opened a Gate to summon an Ancient One."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 25 XP as well as D6x$50 for their efforts in safeguarding humanity from yet another threat."
   },
   {
    "label": "Failure",
    "text": "An Ancient One emerges from the gate and lays waste to the surrounding region. All Towns within 2 hexes of the Mine are Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's a poker tournament going on in another Town that's looking for entrants. The stakes are high and the competition is fierce. Heroes must each pay an entrance fee of $100 to join. Each player rolls 5D6 and adds the numbers together to get their score. Roll 6D6 and add numbers together for the competition. Highest amount wins."
   },
   {
    "label": "Reward",
    "text": "If a Hero wins the Poker Tournament, they gain back triple the sum of the entrance fees paid by all the Heroes to enter the Tournament."
   },
   {
    "label": "Failure",
    "text": "The Heroes lose any money they paid for the entrance fee."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A fugitive broke out of a local jail cell and is on the run. Can you track him down before he loses his tail for good? Heroes must Search hexes within 2 hexes of this Town. Upon the first Gate Icon found, they have found the Fugitive. Fight: single Brutal Human Outlaw Villain at the Posse's Threat level. May be brought dead or alive."
   },
   {
    "label": "Reward",
    "text": "Alive: Each Hero gains 50 XP and D3x$50 and also draws a Loot card. Dead: Each Hero gains 30 XP and the Posse gains D3x$50."
   },
   {
    "label": "Failure",
    "text": "The Heroes fail to stop the Fugitive from escaping, he gets away and immediately starts a wave of bank robberies. One Random Town is especially hard hit and two Town Locations become Closed as a result (Destroyed)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A man is set to hang real soon in another Town. Evidence has come to light that could free this man, but if you don't get there in time, he'll hang for sure. The Posse will need to get to the other Town in time to provide the evidence to the local Sheriff. Must pass a Cunning 4+ test, otherwise the Sheriff won't believe the evidence is real."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 50 XP and D3x$50 as a reward for freeing the man."
   },
   {
    "label": "Failure",
    "text": "The innocent man hangs for a crime he didn't commit, just another casualty of life. Each Hero takes D3 Corruption Hits."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A gang of child outlaws is holding up travelers. Heroes need to first find where these child criminals have gotten off to by Searching road hexes. Upon finding the 3rd Clue Icon, they have found the outlaw children. Immediately Ambushed! May use Capture action on the child bandits instead of killing them."
   },
   {
    "label": "Reward",
    "text": "For taking care of the underage thugs, each Hero receives 50 XP and $100."
   },
   {
    "label": "Failure",
    "text": "You were unable to take out the pint-sized predators and so they continue their reign of terror unopposed and eventually form a massive network of orphan thieves and pickpockets. Each Hero loses D6x$50 from orphan pickpockets."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A treasure hunting agency is offering top dollar for any artifacts that adventurers can recover from Other Worlds. Optional side Job that may be completed at any point in the future. While in any Other World, sell Artifacts from a random Other World at twice their listed value. Each time an Artifact is sold, roll D6 — on a 5 or 6, Acquisitions Incorporated has found what they're looking for and close up shop."
   },
   {
    "label": "Reward",
    "text": "There is no set Reward result for this Job."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A doomsday cult has sprung up since the destruction of Brimstone and aims to bring about the inevitable end of the world. They're tracking down an ancient text in hopes of finding a way to summoning the Darkness across the entire planet. Heroes must travel to various Mines looking for the one that holds the ancient Tome. If they reach the Mine before the first Time Limit, go on an Exploration Mission [Basic:2] to find it. If after the first Time Limit, the Cult has made it there first and Heroes must go on a Seal the Void Gate Mission [Basic:3] instead."
   },
   {
    "label": "Reward",
    "text": "If the Posse is successful in finding the Tome before the Cult, they each draw a Mine Artifact card and gain 35 XP. If the Posse doesn't get to the Tome in time and has to go on a Seal the Void Gate Mission, the Heroes instead gain 25 XP and gain D6x$50."
   },
   {
    "label": "Failure",
    "text": "If the Heroes are unsuccessful in stopping the Cult, their Void Gate becomes rapidly unstable and begins shifting around the entire region before it eventually burns itself out. 3 Random Towns across the Map are Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A husband or wife suspects that their spouse has been cheating on them and wants you to track their movements through Town. Heroes need to watch the spouse's movements over the course of the Job's time limit. One Hero per day must dedicate their time to following the spouse and won't be able to visit any Town Locations or take any other actions for that day. Must pass Agility 4+ test each day to evade detection. If you fail this Agility test 2 days in a row, the Job is failed."
   },
   {
    "label": "Reward",
    "text": "For each day you successfully follow the spouse, each Hero gains 20 XP and $20."
   },
   {
    "label": "Failure",
    "text": "The spouse catches wind of your investigation and hires some thugs to ambush your group. Though you're able to fend them off, each Hero takes D8 Hits in the process."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An old Indian Burial Ground is said to hold powerful artifacts, but is also protected by menacing spirits meant to ward off treasure seekers. As soon as Heroes enter the Shull Party Massacre hex, a Gate opens: Ambush — Draw a High Threat. After the Fight, Heroes may explore around the area to try to find the Artifacts via Exploration Mission [Basic:2]. Additional D3 Hungry Dead are added to each Fight during this Mission."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully finish the Mission, they come across a cache of valuable Artifacts. Each Hero gains 25 XP and any non-Tribal Hero may draw a Mine Artifact card."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Mission, vengeful spirits escape the tunnels and lay waste to Towns in the area. The nearest four Towns each have 1 Random Building Destroyed by the vengeful spirits. In addition, until the Posse gets back into Town, each Hero in the Posse will need to roll for Wilderness Encounters at the beginning of the day, rather than rolling for the Posse as if whole."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An outbreak of Hungry Dead is beginning to spread through an area. If it's not contained, it could overrun the whole region! Place a Hungry Dead figure on the Originating Mine. At the beginning of each day, add another Hungry Dead figure to a random adjacent hex where a Hungry Dead was placed the previous day. If a Hungry Dead figure is ever placed on a Town, that Town is Destroyed."
   },
   {
    "label": "Reward",
    "text": "If the Posse defeats the Hungry Dead menace, each Hero gains 30 XP and D6x$50."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to contain the Hungry Dead menace, they overrun the nearest Town and it is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A caravan of religious settlers is traversing through the area and is requesting protection from any decent, God-fearing folk that can lend a hand. The group will need to meet up with the Settlers on one edge of the HexCrawl overland map and will then need to escort the Settlers to the other end of the map. While traveling with the Settlers, draw an Exploration Token at the end of each day."
   },
   {
    "label": "Reward",
    "text": "The Settlers thank you for your service in helping them across this dangerous region. The Posse gains a number of Loot cards equal to the amount of Heroes in the Posse."
   },
   {
    "label": "Failure",
    "text": "The Settlers are dispersed for a better way of life — any Heroes with the keyword 'Holy' are at -2 Faith until the end of their next successful Mission."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An Occultist is searching for artifacts of power and has requested the aid of the Posse to hunt down one of these artifacts. He joins along with the party for fear that some ancient rune magic may be disturbed and release a foul curse on the countryside. An Occultist joins the Posse as an ally. Go on a Seal the Void Gate Mission [Basic:3]. When the Posse gets to the Objective Room, the Occultist needs to spend 3 turns adjacent to the Void Gate to complete his research. Hero must then make a separate Hold Back the Darkness roll."
   },
   {
    "label": "Reward",
    "text": "If the Occultist survives until the end of the Job, each Hero gains 50 XP and D3x$100."
   },
   {
    "label": "Failure",
    "text": "If the Occultist is killed or the Posse fails the Job in any other way, then the Void Gate becomes unstable and a series of Void Twisters spill forth from the Gate and wreak havoc on the countryside. D3 of the nearest Towns are Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A woman was supposed to get married, but uncharacteristically left at the last minute. The groom and the Bride's family fear something sinister. The Posse will need to go into the Town and investigate the runaway Bride. Once per day, each Hero may attempt a Cunning 6+ test to look for Clues as to the Bride's intentions/whereabouts. Each attempt discovers a single Clue. The Posse must find 5 Clues in this way before the mystery is solved."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 25 XP and D6x$10. If the Posse is also successful in convincing the Bride to come back with them, each Hero gains an additional 15 XP and $100."
   },
   {
    "label": "Failure",
    "text": "If the Posse fails to locate the Bride in time, the groom moves on with his life and finds the newest love of his life in a local Saloon Girl. After 3 months, the Saloon Girl leaves the groom for more exciting pastures. Heart-broken, the groom rides out into the wilderness and puts a gun to his head."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Someone has led a band of outlaws right to the Town and now you've been Ambushed! Ambush — Epic Human Threat. The Heroes need to either kill all the Enemies or all need to Escape to complete the Job."
   },
   {
    "label": "Reward",
    "text": "If all the Enemies are killed, each Hero gains 25 XP and D3x$25. If all the Heroes successfully Escape, each Hero gains 15 XP."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to defeat all the Enemies or Escape, then whoever didn't escape rolls on the Injury Chart and that Hero loses 1 permanent Health."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A herd of cattle has gone missing and a local Rancher suspects cattle rustlers have stolen his cattle and are taking his cattle to parts unknown. Heroes need to Search any clear (Medium terrain) hexes to find clues as to the location of the Ranger's herd. As soon as the first Clue Icon is found, they have found the herd and must engage the Cattle Rustlers if they want to recover the cattle. Attack — Human Threat level."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully fight off the Cattle Rustlers and recover the cattle, they each gain 30 XP and D3x$100. However, for each cattle that is killed from a stray shot, they get $25 less from their total reward."
   },
   {
    "label": "Failure",
    "text": "If the Cattle Rustlers manage to get away with the cattle, the Heroes' reputation is damaged and they lose any choice of Jobs they can get whenever they consult the Jobs Board — whatever number is rolled is the Job they must take."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A fellah has gone and pissed off the wrong people, now it's up to the Posse to go make this fella see the error in his ways... permanently. [Not available if Law Heroes in Posse] When visiting a Town Location for the day, Heroes can draw an Exploration Token — ignore all icons except for Clue Icons. When a Clue Icon is drawn, any Heroes present at that Town Location can attempt to eliminate the Fellah by making an attack (other than your normal Combat rating or Ranged shots on an equipped gun). If at least 5 damage is done to the Fellah, he is killed."
   },
   {
    "label": "Reward",
    "text": "If the 'Heroes' are successful in eliminating the Fellah, they each gain 25 XP and D3x$50."
   },
   {
    "label": "Failure",
    "text": "If the Posse is unsuccessful in eliminating the Fellah, your employers hire a mercenary to come after you. The next time the Heroes face off against an Epic Threat, a sniper takes a few shots at the Posse and you all take D6 Wounds (no defense) from his bullets."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An expedition has not been heard from for some weeks and the sponsors are getting nervous that either something happened to them or that they've been cheated out of their money. They'd like the Posse to look into the matter and figure out what's going on. Heroes need to go to the Mine and perform a Search action on the Mine entrance hex. If a Clue Icon is found, the Heroes enter the Mine and complete a Search Party Mission [Basic:4]."
   },
   {
    "label": "Reward",
    "text": "If the Posse enters the Mine and completes the Search Party Mission, each Hero gains 50 XP and may draw an Artifact card. For each missing archaeologist that is found alive, the Heroes also gain $50."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Job, each Hero takes D6 Corruption Points, ignoring Willpower, as the loss of all those brave men weighs heavily on their souls."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Workers throughout the Town have gone on strike to protest foul working conditions. The Town's businessmen think they've been quite equitable and want you to put a stop in these rabble rousers. The Posse may either try to peacefully evict the strikers or they may violently eject them. The Posse will need to visit each Town Location to deal with all the strikers. Heroes may not purchase Goods or Services while in this Town while the strike is going on."
   },
   {
    "label": "Reward",
    "text": "Each Hero in the Posse gains 30 XP and $5 for each Town Location that is peacefully resolved. For each Town Location where strikers are forcefully evicted, each Hero gains 5 XP and $50, but gains 1 Corruption (no Willpower save)."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to find some resolution to this mass strike before the end of the week, local business leaders call in the Pinkertons to break up the strikes. The Pinkertons brutally put down the strikers, injuring many and killing a few. All but 1 Town Location here is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A scientist playing with the forces of God tinkered with the building blocks of life and has now created a creature with the potential to destroy an entire Town. The Creature begins D3 hexes in a random direction away from a random Town and will slowly move 1 hex towards the Town each day. Roll a D6 on arrival at the Town to determine what the Creature does. If the Heroes reach the Creature before it reaches the Town: Attack — one XL or larger-sized Monster."
   },
   {
    "label": "Reward",
    "text": "When the Job is complete, each Hero receives 30 XP. If the Heroes kill the Creature, they each gain an additional $50 from the grateful townsfolk."
   },
   {
    "label": "Failure",
    "text": "If the Job is failed before the Creature enters the Town, then the Creature goes on a frenzied killstreak, Destroying 2 Random Town Locations in the nearest Town."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "The corpse of some alien entities have been discovered by an archaeological expedition and they're requesting help hauling it back into Town. When the Posse reaches the Site, they must travel with the Archaeologists into the nearest Town so they can transport the things they found back. The Posse may travel one hex maximum per day with the Archaeologists. At the beginning of each day, a Random Hero makes a Luck 3+ test; if ever failed while transporting everyone, the alien entities come alive: Attack — Draw a Threat card."
   },
   {
    "label": "Reward",
    "text": "If the Posse reaches the Town without the alien entities coming to life, each Hero gains 30 XP and D3x$50."
   },
   {
    "label": "Failure",
    "text": "If the Posse fails to get to the Archaeologists and get them back to Town in time, then whatever those things were that they recovered come back to life during the night and slaughter the Archaeologists in their sleep. Each Hero takes D3 Corruption Points."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An important official in this town is being held hostage by a group of crazy cultists. The Posse needs to act quickly or he's a goner for sure. From the Originating Town, the Posse must head to the Mine and begin a Search Party Mission [Basic:4] in order to rescue the official. Instead of drawing Threat Cards, the Heroes should roll on the Human Threat Tables. All other rules for this Mission are the same, except the Reward/Failure results."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully bring back the Official alive, they are rewarded with 35 XP and each Hero gains their choice of D3X$100 or they may draw a Mine Artifact card."
   },
   {
    "label": "Failure",
    "text": "If the Official is recovered dead, then the Job is failed. He has his widow personally holds your Posse responsible for the Official's death. She uses her influence in the Originating Town to get everyone in the Posse banned from entering that Town."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of travelers from a far off land have gotten themselves a bit lost in this area and need someone to escort them out and away from Brimstone so they can continue on their way. You'll need to find them first, then bring them back to safety. When the Posse reaches the Mine, they must move with this group of Travelers to the nearest edge of the map at 4 MP per day while traveling with this group."
   },
   {
    "label": "Reward",
    "text": "If the Posse successfully escorts the Travelers, each Hero gains 30 XP and each Hero may either get $300 or may draw a Gear card."
   },
   {
    "label": "Failure",
    "text": "If the Posse fails to get the Travelers to the nearest edge of the map in time, then the Travelers lose hope and disperse on their own. There is no other Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An amateur diabolist summoned up some things from another dimension. Luckily, he got himself killed, but now these things are roaming the countryside preying on innocent folk. Place a Monster token on the Mine. At the beginning of each day, that token moves 3 hexes in a random direction. If it passes over a Town, that Town is Destroyed. As soon as the Heroes enter a hex with the Monster token: Attack — Draw an Epic Threat card."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully put down these Monsters, they gain 30 XP and D3x$100 from the local Marshal who was afraid these fiends would do some real damage before being put down."
   },
   {
    "label": "Failure",
    "text": "You have failed to defeat the Monster; it has made its way across the countryside and settled on a Town to feast upon the locals. It toys with them at first, doing things to people that would drive you insane. Destroy the Town."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some folks is wanting to settle down in this area, though why they'd want to live anywhere near Brimstone is beyond you. You just gotta find them a proper place to get started. Heroes must Search for a suitable site for the Settlers to inhabit. Any Medium Terrain hex or Destroyed Town hex where a Clue Icon is found without an Attack or Growing Dread result is suitable."
   },
   {
    "label": "Reward",
    "text": "If the Posse successfully finds a suitable location for the Settlers, they may build a new Town in that hex or rebuild an old Town that was previously Destroyed. Perform a new Town Setup for this new location. In addition, each Hero gains 20 XP."
   },
   {
    "label": "Failure",
    "text": "If the Heroes are unsuccessful in finding a site for the Settlers in time, they start to realize what a bad area they're in and move on to find safer, greener pastures. Otherwise, there are no other Failure results."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some Ranchers are bringing in a herd of cattle back into Town to sell and need some assistance. The Posse will need to head out to the Town and join up with the Ranchers and help bring them to another Town on the Map, one hex at a time. The cattle drive moves at a top speed of 3 MP per day. At the end of each day when traveling with the cattle drive, each Hero makes either a Strength 5+, Cunning 5+, Agility 5+, or Luck 5+ Skill Test."
   },
   {
    "label": "Reward",
    "text": "The Heroes gain 5 XP and $10 for each hex that the group travels from the Originating Town to the destination Town. For each cattle that is lost during the trip, lower this amount by $1 per hex."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A small child has fallen deathly ill and if the Posse can't return in time with a life-saving medicine, the child will surely perish. It's a race against the clock. The Heroes must travel to the other Town and pick up the Medical Supplies that are needed to heal the Child. If the Heroes do not get back into the Originating Town before the Time Limit is up, the Job is failed."
   },
   {
    "label": "Reward",
    "text": "If the Posse is able to get the Medical Supplies and get back to the Originating Town in time to save the Child, each Hero gains 40 XP and D&x$100 from the Child's grateful parents."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to get back to the Originating Town to deliver the medicine in time, the Child has died and each Hero takes D6 Corruption Points (no Willpower save)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of card sharks has been traveling from town to town, swindling honest gamblers out of their hard-earned money. It's time the Posse pulled a fast one over on them. Heroes will need to travel to any Towns on the Map with either a Gambling Hall or Saloon Town Location. While at that location, at least one Hero will need to make a Gambling Skill test by passing a Cunning 5+ roll. If successful, the Heroes have gathered a Clue on the Cheaters. Each Town only has 1 Clue. The Posse has finally found those damn cheats — Attack! Roll a Human Threat at the Posse's level."
   },
   {
    "label": "Reward",
    "text": "The Heroes have successfully dealt with those damn dirty cheats. Each Hero in the Posse gains 30 XP and as you search their things you find their ill-gotten fortunes. The Posse finds a total of D3x$100, to be split amongst themselves."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to stop the Cheats, their reign of gambling terror continues unabated. A Random Town Location closes down in the Originating Town due to heavy losses sustained from gambling debts (Destroyed)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's nothing exciting about this job, just tough, back-breaking labor hauling stuff out of a Mine. It's not Dark Stone mining at least, but not as lucrative either. The Group will need to travel to this Mine and get to workin' to get paid. They'll need to make a Search roll on the Mine hex each day that they plan to work. They'll only be able to Search the Mine hex a total of 10 times for this Job before they need to head back for their reward."
   },
   {
    "label": "Reward",
    "text": "For each Clue Icon the Posse comes across on this Job, they come across a successful haul from the Mine and gain $50 and 10 XP per Hero."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some travelers have gone missing on their way into Town and their family would like you all to look into it and find out what happened to them. Heroes need to Search Road and Town hexes and anything else between the two Towns to find out what happened to those Travelers. After finding the 2nd Clue Icon, the Heroes have found the bloody, tattered remains of the Travelers. Additionally, Heroes may stop in any Towns along the way and if they're able to pass two Cunning 5+ tests, they find out that the Travelers were being followed by some unsavory sorts."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 30 XP. If the Heroes also track down those 'unsavory sorts' and recover the Travelers' belongings, the Heroes also gain an additional $100 and may gain +1 Health or Sanity."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to find any information as to the whereabouts of the Travelers, the Heroes take D3 Corruption Hits from the pain of knowing failure."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An earthquake is rumored to have unearthed an ancient buried city made of gold. A few groups of prospectors have gone to stake a claim, but none have returned. Heroes must Search Mountain hexes until they find a Gate Icon and find the entrance to the ancient city. Each Hero may investigate one aspect of the city and can perform one Skill Test before the time limit: Archaeology (Lore 5+), Treasure-hunting (Luck 5+), Monster-killing (Agility or Strength 4+)."
   },
   {
    "label": "Reward",
    "text": "Archaeology (Lore 5+): For each 5 or 6 rolled, gain 50 XP. Treasure-hunting (Luck 5+): For each 5 or 6 rolled, gain D3x$50. Monster-killing (Agility or Strength 4+): For each 4, 5, or 6 rolled, gain 25 XP and $25."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job, but if the Heroes are in the hex with the Lost City when the time limit ends, each Hero must make an Agility 6+ test or take D6 Wounds (no defense) and rolls once on the Injury Chart."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Town's Sheriff has reportedly been taking advantage of his position and is behaving like a crime lord. Some folks would like this Sheriff out of his position, but they'd prefer to avoid any unpleasantness. The Posse will need to try to build a case against the Sheriff by collecting evidence against him in the Town during a Town Visit. Each day Heroes may attempt to Search for evidence at a Town Location. If the Posse finds two Clue Icons without getting either an Attack or Ambush result, they have found the evidence without bloodshed."
   },
   {
    "label": "Reward",
    "text": "If the Heroes peacefully eject the Sheriff from his position without bloodshed, each Hero gains 40 XP and $100. If the Heroes have ejected the Sheriff and his gang, the Posse instead gains 25 XP and $50."
   },
   {
    "label": "Failure",
    "text": "If the Posse fails to stop the Sheriff, he strengthens his grip on the Town and turns the citizens against you. You're no longer welcome in the Town and will not be able to stop in the Town for Town Visits anymore."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A local gambler has come up a bit short on his winnings and has skipped town to avoid his unscrupulous creditors. He should be found and made an example of. [Not available if Law Heroes in Posse] To find the Gambler, the Posse will need to look in Towns with a Saloon or Gambling Hall. A Hero may make a Cunning 5+ test to see if they find any Clues about the Gambler. When the first Clue Icon is found in this way, the Gambler is found. Heroes may take up to 4 points of Corruption (max of 4) to deal with him their own way."
   },
   {
    "label": "Reward",
    "text": "For each point of Corruption that the Posse takes, they each earn $100. Alternatively, the Posse may let the Gambler go and earn 25 XP, but the Job is failed."
   },
   {
    "label": "Failure",
    "text": "The Heroes each lose $100, somebody went through and picked your bags and left a Queen of Hearts playing card for you to grumble over."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A stagecoach making a routine run from one town to another has gone missing. Friends and family of the passengers are understandably upset and want answers. Heroes will need to Search Road hexes to find the missing stagecoach. Upon finding 1 Clue Icon, Cunning 5+ test: if passed, each Hero gains 20 XP and finds evidence that the stage coach was attacked and its passengers were taken off by some Bandits. Heroes must go on a Search Party Mission [Basic:4] to recover the passengers."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully complete the Mission, each Hero gains 50 XP. Also, for each missing passenger that is recovered alive, they each gain $100 and may remove 1 Corruption."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Mission, each Hero takes D6 Corruption Points, ignoring Willpower, at the thought of all those people dead."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A local artist has gone seemingly insane and rants of seeing creatures from another era. He speaks of a long-forgotten race of beings beneath the Earth that have been plotting their return to the surface to end mankind's reign. The Posse must travel to the Mine in question and first go on an Exploration Mission [Basic:2] to determine if there's any merit to the Artist's visions. If a Growing Dread Exploration Token result is pulled at any point during this Mission, the Heroes will need to go on a follow-up Mission in that same Mine and perform a Blow the Mine Mission [Basic:6] to seal the tunnel into the lost world below."
   },
   {
    "label": "Reward",
    "text": "If the Posse goes on the Exploration Mission and no Growing Dread result is pulled, each Hero gains 30 XP and D3x$50. If the Heroes end up having to go on a Blow the Mine Mission, they each gain 50 XP and $450 for their trouble."
   },
   {
    "label": "Failure",
    "text": "If the Posse is unsuccessful, this menacing race rises up from beneath the Earth and engages in a brutal raid on nearby Towns, Destroying the 3 Nearest Towns before that cruel race of ancient beings once again mysteriously returns to their subterranean abode."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Someone in Town is needing a rather important package delivered quickly and they're willing to pay you money for this service. The Heroes simply need to travel from the Originating Town to another Random Town. As soon as they arrive there, they have dropped off the package with their contact and get their reward. At the end of each day of travel while delivering the package, the Posse rolls a single D8 — on a 7, the package has been stolen by somebody and the Job is failed."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully deliver the package on time, each Hero gains 30 XP and the Posse collectively gains D3x$100."
   },
   {
    "label": "Failure",
    "text": "If the Posse is unsuccessful in delivering the package on time, their contact gets pissed off at them and demands payment for the bungled shipment. The Posse collectively loses D3x$100."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Most folks thought it was a meteorite, but off in the mountains some locals are saying they've seen the smoldering remains of a giant sky ship that fell to earth. Heroes will need to enter the Mine and Search Mountain hexes to see if they can find any indication of whatever it was people think fell to earth. If a Gate Icon is found during any of these Searches, the Posse has found the fiery remains of the sky ship, however whatever strange device powers this ship is in danger of reaching critical mass and will explode at the end of the Time Limit."
   },
   {
    "label": "Reward",
    "text": "There is not set Reward for this Job."
   },
   {
    "label": "Failure",
    "text": "There is no set Failure result for this Job, apart from being in the same or adjacent hex to the crash site if the Heroes find the location of the sky ship."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Moaning spirits have grabbed a young rancher who strayed a bit too far from the group. The Heroes will need to enter the Mine and go on a Search Party Mission [Basic:4] to try to recover the young Rancher. All the rules are the same except that all Hold Back the Darkness rolls are at -1 during this Mission."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully rescue the young Rancher, they each gain 50 XP and each Hero may draw a Gear card."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Mission, each Hero takes D3 Corruption Points, ignoring Willpower, as the weight of the young Rancher's fate weighs heavily on their conscience."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of foolish investors is looking to dig out a new Mine for some Dark Stone. You'll need to do some prospecting for them to find a suitable site to build the Mine. The Heroes may travel through Mountain hexes looking for a suitable site for a Mine to be built. First the Heroes will need to perform a Search action on a Mountain hex. If a Clue Icon is discovered, they have found a cave entrance, but will still need to go on an Exploration Mission [Basic:2] inside the cave to see if it's suitable for Mining."
   },
   {
    "label": "Reward",
    "text": "If the Posse finds a suitable Mine, they each gain 50 XP and $300. In addition, a new Mine is added to the hex that the Heroes found the cave at. From now on when rolling for a random Mine, this new Mine will be assigned #3 when rolling with a D20 for a Random Mine."
   },
   {
    "label": "Failure",
    "text": "There is no set Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A businessman is engaged in a most profitable venture selling the extract of venomous serpents, but needs some initial start-up contributions to get his business off the ground. Investors who get in quickly can expect enormous returns! If the Heroes take on this Job, they lend the Merchant 5X (can be any amount). After the Merchant takes their money, he thanks them and promptly disappears. After this, Heroes may take on other Jobs. At the end of the Time Limit, the Posse makes a Group Luck 6+ roll."
   },
   {
    "label": "Reward",
    "text": "If all the Heroes are successful, the next time they enter the Originating Town, they are met by the Merchant. He gives each Hero 5 x the original Gold they lent to him."
   },
   {
    "label": "Failure",
    "text": "Otherwise, you never hear anything from the Merchant ever again and he's likely skipped Towns and moved on from the area."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Void Twister is making its way through the region, destroying anything in its path. Place a Void Twister token on the Random Mine. At the start of each day, the Void Twister will travel 5 hexes in a random direction. If the Void Twister hits the edge of the Map, it finishes out its movement going back the way it came. If it passes over a Town, it will Destroy 2 Random Town Locations. If the Void Twister ends its turn directly on a Town hex, that Town is Destroyed."
   },
   {
    "label": "Reward",
    "text": "For each Town that the Posse is able to warn about the Void Twister, each Hero gains 5 XP and $25 from the grateful townsfolk."
   },
   {
    "label": "Failure",
    "text": "There is no set Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A vicious group of Indian raiders has been ruthlessly coming into Town, stealing, raping, and pillaging to their heart's content. The townsfolk are fed up and want an end to these incursions. When the Heroes get to Town, they immediately get Ambushed by a High Human Threat's worth of Enemies (all have the keyword 'Tribal'). May use Capture action on the Indians instead of killing them."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are successful in driving off the Indian raiders, they each gain 30 XP and D3x$50 from the grateful townsfolk. If none of the Indians are killed during the Fight, the Heroes have earned the respect of the local Indian populace. Each non-Tribal Hero that has the keyword 'Paleface' loses that keyword and also gains the keyword 'Kemosabe'."
   },
   {
    "label": "Failure",
    "text": "If the Heroes are unsuccessful in driving out the Indian Raiding party before the week is up, the Indians go on one last massive raid, pillaging and burning as much as they can find. This Town has 3 Random Locations Destroyed before the Indians leave Town and the area for better pickings."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "The dead have started to rise in Town, but aren't exactly causing any trouble with the locals, apart from body parts falling off and scaring the children and womenfolk with their rotting flesh. The Heroes may try to coax the walking dead back into the ground, but they aren't being particularly threatening to anybody. Heroes will need to visit each Town Location and attempt a Cunning 5+ test to try to talk them back into their graves. Each Hero may make the attempt, but if two Heroes fail this test in a row, the dead at that Town Location refuse all attempts at logic and won't go back to their graves."
   },
   {
    "label": "Reward",
    "text": "For each Town Location that the Heroes successfully clear, each Hero gains 10 XP and $25. If all the Town Locations are successfully cleared, each Hero may buy one Purchase Item or Service from anywhere in that Town at a 25% discount."
   },
   {
    "label": "Failure",
    "text": "For each Town Location that the Heroes fail to clear out of the walking dead, that Town Location Closes Down (Destroyed) due to the lack of customers willing to buy stuff with corpses hanging around there."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Rail workers in the region have gone on strike, shutting down all the railway lines. It's starting to affect business and the Rail Line company isn't liking it. The Heroes may not travel by Rail lines while this Job is active. Heroes will need to travel to the Town and attempt to negotiate with the Rail workers via Cunning 5+ tests over a few days — one Hero may only take this test per day. Beginning at $90, for each success the price of Train Tickets will reduce by $10."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully negotiate with the Rail workers and come to a peaceful resolution, each Hero gains 50 XP and $25. The Rail Line company gives you one free Train ticket and the price the Heroes negotiate down becomes the permanent price of all Train Tickets."
   },
   {
    "label": "Failure",
    "text": "Strikebreakers enter the region and forcefully deal with the leaders and end the strike. One of the strike leaders gets away and blows up all the railroads into the Town. All Railroad hexes into this Town are considered permanently Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An old decrepit structure was recently uncovered and inside it appears to be a vast library filled with old, rotting scrolls. A professor from out east is asking to get his hands on anything valuable. The Heroes will need to travel to this Ancient Library to recover what scrolls they can from the Library. Go on an Exploration Mission [Basic:2] and in addition to the normal rules, each time Heroes find a Clue Icon they also find a Scroll Side Bag Token."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully bring back any Scrolls from the Ancient Library, the Posse gains $200 per Scroll. Note that Scroll Side Bag Tokens bought from the Campsite cannot be used to complete this Job."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some Government folks are wanting an accounting of the people still left in the region around Brimstone. Pretty boring, but they pay in cash. The Posse needs to travel to Towns around the Map and do a Search at each Town to count the number of folks there. Each Town on the Map may only be Searched once as part of this Job."
   },
   {
    "label": "Reward",
    "text": "For each Town that the Heroes Search, each Hero gains 5 XP and $5."
   },
   {
    "label": "Failure",
    "text": "There is no Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Writer from a big fancy newspaper out east is reporting on the events around Brimstone and wants to tag along with the party for his story. A Writer from a big fancy newspaper joins the Posse as an ally (Move 4, Health 6, Def 6+, Sanity 4, Will 5+). Any Wounds or Sanity damage that affects the Heroes during Encounters, also affects the Writer. If the Writer is KO'd at any point, he dies and the Job is failed."
   },
   {
    "label": "Reward",
    "text": "For each Job or Mission that the Heroes go on with the Writer that he survives, they will each receive an extra 30 XP and $75 at the end of the Adventure."
   },
   {
    "label": "Failure",
    "text": "If the Writer dies while traveling with the Heroes, they each take D6 Corruption Hits from the guilt of letting one of their traveling companions die."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A rich landowner has been having some ghastly visits at his estate and has requested the help of anybody that can exorcise these troublesome spirits. The Posse will need to travel to the Landowner's secluded estate and attempt an exorcism. This exorcism can be attempted once per day per Hero by using a single D8 to attempt an Exorcism 8+ test. Bonuses: Holy keyword Hero = +2, Scroll Side Bag Token = +1, Rosary Side Bag Token = +2."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are successful in expelling the spirits from the Landowner's estate, each Hero gains 20 XP and D6x$50 from the grateful Landowner."
   },
   {
    "label": "Failure",
    "text": "If the Heroes are unsuccessful in exorcising the spirits from the Landowner's estate in time, he takes it upon himself and is failed to malevolent spirits. Each Hero in the Posse takes D3 Corruption Hits."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A vagrant colony of mutants has constructed a particularly devastating Plague that is rendering them hairless and in some cases eating away at their skin or causing insanity. The Mutants have gathered together at this Town. Whenever Heroes enter this Location to deal with the Mutants, roll D8 — on a 1, they need to make a Luck 4+ test or they have contracted the Plague. In order to help save the Mutants, Heroes need to get in enough medical supplies (equal to 2x the Town Size). Holy Heroes or any other Heroes with healing abilities may also spend time with the Mutants, but must roll D6 and will contract the Plague on a 1 or 2."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully bring the Plague under control in this Town before it gets a chance to spread, they are hailed as miracle workers. Each Hero gains 50 XP. The Posse as a whole is compensated with twice the amount it cost them to buy supplies."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to control the outbreak, the Plague spreads beyond just the Mutants and starts to infect the regular Human populace and proves to be even more virulent within Humans. Half the Town Locations (rounded up) in this Town are Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some Indians folk are living on some property that's just going to waste beneath their feet. It's a damn shame and some wealthy investors are looking to develop that property into something real nice 'n' pure. The Posse will need to attempt to negotiate with either the wealthy Investors or the Indian tribe to try to find some kind of peaceful resolution. To Negotiate with the Indians, Heroes need two out of three Solo Spirit 5+ tests ('Tribal'/'Kemosabe' Heroes get +1 on these rolls). To Negotiate with the Investors, Heroes must make two out of three Solo Cunning 5+ tests ('Frontier' Heroes get +1 on these rolls)."
   },
   {
    "label": "Reward",
    "text": "If the Posse peacefully negotiates with the Indians, each Hero gains 25 XP and $100. If successfully beats the Indian warriors, each Hero gains 50 XP and $300. In either case, non-Tribal Heroes lose the 'Kemosabe' keyword and gain the 'Paleface' keyword."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to come to some kind of settlement to this dispute, the wealthy investors hire a group of armed thugs to go through and violently evict them from the land. Each Hero with the keyword 'Tribal' or 'Kemosabe' takes D3 Corruption Points with no Willpower save."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "That evil summabitch John Moulton needs to get himself killed and you been itchin' to be the one to do it. He's been spotted in another Town and if you get there quick you might be able to catch him. If the Heroes make it to the Town in time, they find that the Devil himself and immediately begin a Fight. Use a Brutal Preacher with D3 Elite abilities to represent John Moulton. He is alone. If the Human form of John Moulton is defeated, replace his model with a Brutal Monster with the keyword 'Demon' that is at least XL in size with D6 Elite abilities."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 333 XP. Then John Moulton appears again in a puff of smoke. He offers you a deal — each Hero that wants to may look through any Gear or Artifact decks available and choose a card to keep."
   },
   {
    "label": "Failure",
    "text": "If the Heroes don't make it to the Town in time, there is no Failure result. If the Heroes fight John Moulton and are defeated, he is unimpressed with your attempt. As punishment for your misguided attempt to stop him from delivering his gifts, he erases your memories. Each Hero loses all accumulated XP and is knocked back a single level to whatever their previous level was. In addition, choose a Random Hero. That Hero is Dead."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "The Marshal in this town has his hands full dealing with a gang of some outlaws and needs some help. [Not available if Outlaw Heroes in Posse or if the Town has the keyword 'Outlaw'] The Posse will need to take on a gang of bandits in this Town. If you have the Frontier Town expansion, start a Shootout in the Streets Mission [Frontier:1]. Otherwise, begin a Fight on a Large Terrain battlemap against a Low Human Threat. Each Enemy killed moves the Posse tracker one space forward on the Depth track. Whenever the Posse tracker moves from one stage to the next (steps 10 & 5), all Enemies immediately get a free attack."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 50 XP and $100."
   },
   {
    "label": "Failure",
    "text": "Each Hero is beaten up pretty badly by the gang of outlaws and the Marshal is killed in the gunfight. Each Hero loses D6x$50 and rolls on the Injury Chart. This Town's type or keyword changes to 'Outlaw'."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A commonly traveled road between two settlements has somehow become 'unhinged' from reality. Travelers say something is off, as if they went to another place. Local officials are hoping that someone can help figure it out. The Posse must perform a Search action on Road hexes until they come across a Clue Icon. When they find the Gate Icon, they have stumbled across a portal and are immediately transported to a Random Other World. The Heroes must now begin an Escape Mission [Basic:5], starting off at the Other World Entrance Map Tile."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 50 XP and may draw an Artifact card from whatever Other World they were in."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Job before even entering the portal, Destroy a Random Town. If the Heroes fail the Escape Mission while on the Job, each Hero must discard one Gear or Artifact card with a value of at least $300."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's an old so-and-so from way back who's been sayin' some pretty nasty things about your mother all over town. Everyone knows your mother in lots of ways, it's true, but that's not right. You need to call that dog out and make him pay for them words. If you have the Frontier Town expansion, you can start a High Noon Duel (Solo) Mission [Frontier:6]. Otherwise, start the Hero on a Medium Terrain battlemap 5 spaces away from a Random Human Threat level — there is variable initiative. The Hero and Enemy both roll D6 and add that to their initiative at the start of each turn. The fight lasts until one of the combatants is KO'd."
   },
   {
    "label": "Reward",
    "text": "Congratulations, your momma's name won't be besmirched again anytime soon. The Hero that completed this Job gains 25 XP x their Hero level."
   },
   {
    "label": "Failure",
    "text": "The Hero that starts this Job rolls on the Injury Chart and starts their next Job or Mission with no Grit."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of adventurers went down into a Mine to find some Dark Stone, but haven't been seen in quite some time. You should probably go in after them and see what you can find of their crew. Heroes must enter into the Mine and go on a Search Party Mission [Basic:4]. Each Clue Icon represents one of the Adventurers they've gone in to find. Any Adventurers that are still alive will travel with the Posse in the Mines as Allies until the end of the Mission. The Heroes need to find a total of 4 Adventurers."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully complete the Job, they gain 60 XP. For each Adventurer that the Heroes rescue alive out of the Mine, each Hero gains $50. For every two Adventurers that are rescued alive, each Hero may gain either +1 Health, +1 Sanity, remove D3 Corruption, or draw a Gear card."
   },
   {
    "label": "Failure",
    "text": "For each Adventurer that is not rescued, each Hero suffers D3 Corruption Hits, as the guilt of their failure to rescue their comrades stings their pride."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A horrific apparition has been seen with a flaming skull atop a pitch black mare. He runs any folks off the road he finds. The Posse will first need to Search Road hexes until they find a Clue Icon, at which point they've found the ghostly apparition. To exorcise the ghost from the road, the Heroes will need to perform a All Heroes Spirit 4+ test (1 MP per attempt). For each 1 that is rolled by anybody taking the test, all Heroes in the group take 1 Horror Hit."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are able to banish the spirit they each gain 20 XP and D3x$50 for their efforts."
   },
   {
    "label": "Failure",
    "text": "The next time the Heroes enter a Mine on a Job or Mission, add a Growing Dread card to the stack at the start of the Adventure."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A dimensional portal has appeared out of nowhere, but nothing seems to be coming out. Maybe the Posse should poke around and see what's on the other side. When the Heroes arrive at the site where the portal is, they enter and immediately begin an Escape Mission [Basic:5], but starting in a Random Other World at the Entrance Map Tile. The portal has closed behind them as they arrive. They will need to leave until they first find a Gate (this Gate will always lead back to the Mines), and then finish out an Escape Mission."
   },
   {
    "label": "Reward",
    "text": "While scrounging around in that Other World, each Hero draws an Artifact card from that Other World, in addition to the normal rewards for an Escape Mission."
   },
   {
    "label": "Failure",
    "text": "If the Job is failed, then the portal becomes wildly unstable and spews out a Void Twister. The twister goes on to wreak havoc in the Nearest Town, Destroying one Random Location before petering out."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Somebody doesn't want a train to make it to its final destination; it's up to you and your Posse to see to it the train carries across an accident. [Not available if Law Heroes in Posse] The Heroes will need to travel to a Railroad hex and use up three Dynamite Side Bag Tokens to blow the tracks. After placing, Heroes need to make a Cunning 3+ roll. If any 1's are rolled, the explosives still go off and destroy the tracks, but the 'Heroes' are also caught in the explosion and each takes D6 Wounds."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully blow the track and derail the train, each Hero gains 50 XP and D3+x$100. In addition, the Posse will not be able to ride on the rail line at all for the next 7 days."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to finish the Job, they have made somebody very angry. The next time the Heroes go out on a Mission, add a Growing Dread card to the stack at the beginning of the Mission."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An old outlaw is not long for this world and on the verge of death, but he's settling some old vendettas before he goes. It's a race against time to get some folks out of harm's way before he gets revenge. At the beginning of the Job, the Posse has 5 days to get to the first Town. Each time a person is saved or killed, the Heroes should roll a D6 — if rolled under the number that have already been saved or killed so far, then that was the last person with a hit contract on them and the Job is complete."
   },
   {
    "label": "Reward",
    "text": "For each person that Heroes successfully save from their hit contract, they gain 15 XP and $25 from the grateful would-be victim."
   },
   {
    "label": "Failure",
    "text": "For each person that gets killed as a result of their hit contract, the Heroes suffer D3 Corruption Points, ignoring Willpower. If the Heroes quit the Job early, it is assumed that the rest of the people on the hit list are killed off (max 6 people on the list)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A gang of outlaws has been causing all sorts of ruckus around the area and people are getting fed up with it. The local Marshal has put up a bounty for this particular group of louts. Heroes will need to travel to the Mine hex and begin the hunt for the gang at that hex and all surrounding hexes using the Search action. When the Heroes come across their first Clue Icon, they have found the gang of outlaws. Attack — Roll for a High Human Threat at the Posse's level. May use Capture action instead of killing."
   },
   {
    "label": "Reward",
    "text": "For each Villain that is brought back alive, each Hero gains 15 XP and $25, while each Lucky, Thug or Bandit that is brought in each Hero gains 5 XP and $15. For each Villain that is killed off, each Hero gains 5 XP and $10, while each Lackey, Thug or Bandit that is killed off nets each Hero 5 XP and $5."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Job, then some other group of real Heroes is able to kill and capture the gang of outlaws before you. You're out the reward money."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "There's a local farmer looking for some strong backs to do an honest day's work. It's hard work, but it's a free roof over your head and some decent meals to eat. The Posse will need to travel to the location of the farm and put in at least a days work out in the field. Each day any Heroes may give up their movement for the day to work the fields and make a Strength 3+ test. For every 3+ rolled, the Hero who passed makes $15. For every 1 rolled on the first day, the Hero takes D3 Wounds from a farming accident."
   },
   {
    "label": "Reward",
    "text": "There is no set Reward result for this Job."
   },
   {
    "label": "Failure",
    "text": "There is no set Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Attempt to sell some wares across the region. Work on commission for all of the stuff that you sell. Whatever you don't manage to sell, you lose that much money in unsold inventory. The Posse gains 10 Scavenge tokens (each worth $50). The Heroes may attempt to sell one of these Scavenge tokens at a Town Location by making a Cunning 4+ Test. For each success rolled, the Heroes sell the Scavenge token for $50 (two successes = $50, three successes = $75, etc.)."
   },
   {
    "label": "Reward",
    "text": "There is no set Reward result for this Job."
   },
   {
    "label": "Failure",
    "text": "Any Scavenge tokens that are not sold by the end of the Time Limit are removed from the Posse's inventory! Each Scavenge token is worth $50 and that is deducted from the Posse's gold for each Scavenge token removed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A damn-fool scientist is wanting to travel with the group and take samples of some of the things the Posse comes across. The Scientist joins the Posse as an ally and will travel with the group as an extra model (No Combat, Move 4, Health 8 Def 5+, Sanity 10, Cunning 5). While in any Other World, the Scientist may give up his move to collect a sample or gain some new scientific insight. Cunning 5+ test to determine success — may do this up to 3 times per Adventure/Mission/Job per Other World Map Tile."
   },
   {
    "label": "Reward",
    "text": "At the end of each Adventure, Mission, or Job that the Scientist has traveled with on the Posse, the Posse gains D3x$100 for each success the Scientist had while collecting samples."
   },
   {
    "label": "Failure",
    "text": "If the Scientist is killed while on a Mission with the Heroes, then each Hero takes D3 Corruption Points, ignoring Willpower, for letting the squirrelly little guy get killed while under their protection."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A train robber is wanting a group to dock him up for a lucrative heist. He has all the angles worked out. No casualties and you'll be long gone before anybody figures out what's going on. [Not available if Law Heroes in Posse] Before setting out, the Posse will need at least 1 Dynamite Side Bag Token. The Posse will need to perform the Search action on Railroad hexes until they find the designated meeting spot. Then the Posse must follow the precise instructions as laid out by the Train Robber: 1) Blow the Dynamite on the tracks (Cunning 3+), 2) Enter the train and take out the guards (All Heroes Agility 3+ then All Heroes Strength 4+), 3) Get the safe open (Cunning 5+ or Dynamite Cunning 3+, but each 1 rolled loses the Posse $100)."
   },
   {
    "label": "Reward",
    "text": "If the Posse is successful in pulling off the Train Heist, their share of the loot comes to D3x$100 for the Posse, split however they please. In addition, each Hero gains 30 XP."
   },
   {
    "label": "Failure",
    "text": "Each Hero now gains the status 'Wanted' until the end of their next Adventure. Each Hero gains the keyword 'Outlaw'. At the end of each day in Town, roll a number of dice equal to your Hero level. For each 6 rolled, gain 10 XP and you may choose to either pay a $50 bribe to stay or you must immediately end your Town Stay."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A caravan of insane religious fanatics is making their way through the region, lead by their mysterious King in Yellow. All those they come into contact with are driven mad. Place the King in Yellow token at the Mine hex. At the beginning of each day, the King in Yellow token will move one hex towards the nearest Town. If the King in Yellow token enters the Town hex, the townsfolk are driven raving mad and the Town Type is changed to Town Ruins. To stop the King in Yellow, the Posse needs to enter the same hex as the King in Yellow token and engage in a Fight on a Terrain battlemap. All Enemies in this Fight have the ability 'Fear (2)'. Roll an Epic Human Threat and randomly choose one of the Villains to be the King in Yellow."
   },
   {
    "label": "Reward",
    "text": "If the King in Yellow and his degenerate retinue are defeated, each Hero gains 50 XP and may each draw an Artifact card from a random Other World."
   },
   {
    "label": "Failure",
    "text": "If the King in Yellow makes his way through more than half the un-Destroyed Towns on the Map, then the campaign is failed as the region descends into madness and an unstoppable wave of religious maniacs sweeps through the area and on to the rest of the world."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A merchant traveling from Town to Town is in need of some protection with some of the higher end wares he's carrying. The Merchant joins the Posse as an ally (No Combat, Move 4, Health 5 Det 4+, Sanity 5 Will 5+). Any Wounds or Sanity damage that affects the Heroes during Encounters, also affects the Merchant. The Posse will need to travel from Town to Town with the Merchant. At the end of each day of travel the Posse Should draw an Exploration Token and follow through with any Encounters or Attacks, but ignore any other Clue/Gate/Door Icons."
   },
   {
    "label": "Reward",
    "text": "For each Town that the Posse visits with the Merchant, each Hero gains 15 XP and $50."
   },
   {
    "label": "Failure",
    "text": "If the Merchant is killed off, the Heroes lose out on any Reward they may have gained and in addition, each Hero takes D3 Corruption Points for allowing him to die on their watch."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A strong concoction known as 'the Demon Drink' is making its way around the region and getting the locals piss drunk. People want some peace and quiet to return to the town. The Heroes need to come into Town and bust some sense into some of these locals, but ain't nobody wants to get killed. You just need to apply a little persuasive pressure to get these drunkards sober up. Ambush — Medium Human Threat. These locals are drunk and won't use any Ranged attacks. If any Guns are used or any of the Human Enemies are killed, this Job is failed and it turns into a bloodbath. May use Capture action on the Drunkards instead of killing them."
   },
   {
    "label": "Reward",
    "text": "If the Heroes manage to knock some sense into these folks without shots being fired or folks getting killed, each Hero earns 50 XP and $75 from some happy locals that can finally get a quiet night's sleep."
   },
   {
    "label": "Failure",
    "text": "Things in Town spiral out of control and some folks that was just looking to have a good time end up with their blood and entrails spilling out into the streets. Each Hero takes D6 Corruption Hits."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A shop owner from another town has placed a special order and needs you to take the stuff from here and bring it there, then come back here with a receipt. Oh, and, and they need it quick, so get going. Starting from the Originating Town, Heroes travel to a Random Town and drop off an item and then travel back to the Originating Town to get their reward. The reward is determined by the number of days it takes to reach the other Town and the number of hexes from one Town to the other (shortest distance possible)."
   },
   {
    "label": "Reward",
    "text": "1 day: $20 per hex, 2 days: $15 per hex, 3 days: $10 per hex, 4 days: $5 per hex, 5+ days: $1 per hex."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to deliver the package on time, the Originating Town won't care to hire the Heroes anymore and will permanently increase their prices on all Purchase Items and Services by $25 for all Heroes during their Town Stays."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "While the Posse is looking around for jobs, a gang of bandits shows up in Town and is holding up local businesses. The Posse has moments to react before the bandits make off with whatever valuables they can. The Posse should immediately begin a Fight using the Town or a Terrain battlemap against a High Human Threat one level higher than the Heroes. This Fight will last until the bandits decide to clear off. Starting the Depth track from the Darkness Start space, move the Darkness marker forward once each time a bandit is killed. When the Darkness marker reaches the end of the track, the Fight is over and the rest of the bandits flee."
   },
   {
    "label": "Reward",
    "text": "If the Heroes manage to kill of more than half of the bandits (rounded up), they keep any of the bandits from making off with their earnings and each Hero in the Posse gains 25 XP and $50."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to kill more than half of the bandits before the Fight is over, the bandits make off with their earnings, crippling the economy of this Town. Half the Town Locations here are Closed (Destroyed)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "An infamous outlaw who was hanged is apparently not quite as dead as people thought. The local Sheriff is wanting him brought back for another hanging. The Heroes will need to travel to the Mine and hunt down the Undead Outlaw. They start on the Mine Entrance Map Tile, and all basic rules apply. For this Mission, Heroes roll on the Human Threat Charts instead of drawing cards. When the Heroes have found the 2nd Clue Icon, they have found the Undead Outlaw. Ignore all other results on the Exploration Token and roll on the Epic Human Threat chart and add an additional Brutal Outlaw to the Fight."
   },
   {
    "label": "Reward",
    "text": "If the Posse is successful in killing the Undead Outlaw (again), each Hero gains 30 XP and $100."
   },
   {
    "label": "Failure",
    "text": "If the Posse fails to take out the Undead Outlaw, he goes on a crime spree in the Mine and shoots up the place pretty good. 1 Random Town Location in that Town is Destroyed from a fire that gets started."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A demonic cult has kidnapped a farmer's daughter and plan to use her as a sacrifice to call forth an evil entity. The farmer is wanting the Posse to find her and bring her back home safe and sound. The Posse will need to travel to the Cult's underground lair (the Mine) in an attempt to rescue the Girl from certain death. The Mission will begin as a Search Party Mission [Basic:4] and will obey all the same rules as if the Heroes were rescuing the Farmer's Daughter. However, do not draw Threat cards and instead roll on the Human Threat charts whenever Threats are called for. Each of the Humans here is aided by dark magicks and each point of Damage that they do does and additional 1 Horror Hit to the Heroes."
   },
   {
    "label": "Reward",
    "text": "If the Heroes successfully complete the Mission, each Hero gains 75 XP. If the Farmer's Daughter was brought back alive, they also may either remove up to 3 Corruption or gain +1 Sanity."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail the Mission, each Hero takes D3 Corruption Points, ignoring Willpower, and whatever it was that these Cultists summoned escapes from the Mine and Destroys 2 Town Locations from the nearest Town before it is brought down."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A gang of hooligans has been harassing travelers on the road and it's time somebody put a stop to their hijinks. A local lawman wants to catch whoever it is by sending a carriage through the area as a trap. [Not available if Outlaw Heroes in Posse] The Heroes will need to travel to a Road hex and perform a Search action. When they find their first Clue Icon, they have found the perfect spot to set up these stage coaches. Begin a Fight on a Large Terrain battlemap against a Medium Human Threat. Each turn, add another Low Human Threat to the edge of the map. For each Enemy killed, move the Posse tracker one space forward on the Depth track."
   },
   {
    "label": "Reward",
    "text": "Each Hero gains 50 XP and $150."
   },
   {
    "label": "Failure",
    "text": "Each Hero is beaten up by the gang of outlaws and they lilt some gold off you while you're knocked out. Each Hero loses D3x$50 and rolls on the Injury Chart."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A group of bandits is holed up with some hostages. They've been cornered by some Marshals, but the Marshals are afraid to escalate things by going in through the front door if it might get the hostages killed. The Posse will need to travel to the Mine and begin a Search Party Mission [Basic:4]. All rules will be the same except that the Heroes should only roll on the Human Threat Chart instead of drawing Threat cards. If anybody in the Posse uses Guns before the Objective Room is reached, the bandits will be alerted and will automatically kill the Hostages. Heroes must make All Heroes Agility 4+ test each time those are drawn as they stealthily avoid an Enemy patrol."
   },
   {
    "label": "Reward",
    "text": "If the Posse is successful in completing the Mission, each Hero gains 50 XP. If all the Hostages are alive at the end of the Mission, each Hero also gains D3x$100 and gains +1 Max Grit."
   },
   {
    "label": "Failure",
    "text": "If the Hostages are killed, each Hero takes D6 Corruption Points, ignoring Willpower, as the loss of so many innocents weighs heavily on their souls."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A rich businessman is wanting to go hunting for some exotic beasts and needs an escort. The Posse can go to any Forest hexes and perform Search actions to generate Fights. The Posse may draw a Threat card on Clue Icon results in addition to the normal Ambush or Attack results. The Posse should keep track of how many different types of Enemies they fight. The Posse may engage in as many different fights as they'd like."
   },
   {
    "label": "Reward",
    "text": "For each different and unique type of Enemy that the Heroes fight, they each gain an additional 10 XP and $25, on top of whatever else they gain from the fights themselves."
   },
   {
    "label": "Failure",
    "text": "There is no set Failure result for this Job."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Somebody has taken a member of a random Hero's family hostage and is threatening to kill them in 10 days unless a ransom is paid. Choose a Random Hero — that Hero has had a relative kidnapped. To pay the ransom and immediately complete the Job, the Posse may pay D3x$1000 (the Job will be completed with no Reward or Failure results). If instead the Posse wants to try to rescue the hostage, they may travel to the Mine and go on a Search Party Mission [Basic:4]. Roll Enemies on the Human Threat charts instead of drawing Threat cards for Monster Enemies."
   },
   {
    "label": "Reward",
    "text": "If successful, each Hero gains 30 XP and the Hero whose family member was kidnapped gains an additional 20 XP on top of that."
   },
   {
    "label": "Failure",
    "text": "If the Job is failed, then the family member is killed and the Hero who lost the family member takes D6 Corruption (no Willpower save) and also rolls once on the Madness Chart."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A killer stalks the Town and each night leaves the mangled corpse of another Lady of the Night in the middle of the town square. Despite constant patrols, no one has caught sight of this foul fiend. Each day the Heroes spend in this Town, they need to investigate what Clues they can find. At the end of each day, draw an Exploration Token. If a Clue Icon is revealed, a number of Heroes may devote their next day in Town to investigating that Clue. Each Hero investigating must make a Cunning 5+ test and if at least half the Heroes succeed, the Heroes have tracked down a lead. Must successfully track down 3 leads to find the Killer."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are successful in stopping the Killer, each of the Heroes is rewarded with 50 XP and D3x$50. The Hero that strikes the killing blow gets an additional $100 and gains a bonus Revive token usable only by them."
   },
   {
    "label": "Failure",
    "text": "The Heroes fail to stop the killer, as the beast slips away. Some folks get scared and close up shop, heading out to safer pastures. 2 Random Locations in this Town are now Closed (Destroyed)."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Some kind of artifact has been stolen by a group of bandits and there's no telling what it's done to them. The group must travel to the Mine and begin a Hive of Scum & Villainy Mission [HexCrawl:6] to find the artifact. However, the artifact is warping the criminal gang and each Human Enemy there also has the additional 'Terror (1)': A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit."
   },
   {
    "label": "Reward",
    "text": "If successful, each Hero gains 50 XP and the Posse finds one Random Mine Artifact. The Posse may sell it back to the science folks for twice its listed value."
   },
   {
    "label": "Failure",
    "text": "If the artifact is not recovered from the gang, then they go on a rampage. The nearest Town is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A Gate to an Other World has opened up in the middle of a Town. It could destroy the Town if the group doesn't close the gate in time. Immediately Destroy one Random Town Location in this Town. The Heroes must travel to the Town and engage in a fight against an Epic Level threat. Begin the Fight on a Town or terrain battlemap and place a Gate tile on the opposite, middle side of the board. This Gate is considered adjacent to the edge of the battlemap. To close the Gate, the Heroes need to defeat all Enemies on the board. While in this fight, make a Hold Back the Darkness roll each turn — each time this roll is failed, draw a Low Threat card and add those Enemies around the Gate."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are successful in defeating the Enemies and closing the Gate, the Town is saved and the people sing your praises for saving them. Prices in Town are permanently $25 less for the Heroes (minimum $25). Each Hero gains 30 XP."
   },
   {
    "label": "Failure",
    "text": "If the Heroes are unsuccessful in closing the Gate, the entire Town itself is Destroyed."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Two gangs are vying for control of this Town. You can decide between them or try to pit the two gangs against each other. It's a delicate balancing act. On a large Overland battlemap or Town battlemap, place two sets of High Level Human Threats at either end of the battlemap and the Heroes in the center. The Posse must make an All Heroes Cunning 5+ test to see how well they can play the two gangs against each other. For each success, remove one Enemy from both of the gangs. After the test is finished, if there are any Enemies left, the Enemies fight whoever is left. All Enemies will attack the Heroes, having realized their deception."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are successful in finishing off the two rival gangs, choose a new Type or Keyword for the Town if it was 'Outlaw' before. The citizens here are grateful for your help and reward the Heroes with $300. Each Hero also gains 50 XP."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to finish off all the gangs, they proceed to go on a rampage. They Destroy two Random Locations in the ensuing conflict. The Town keyword is changed to Outlaw and the Town type is changed to Outlaw Town."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "Word is that a fiendish engine has been terrorizing the rail line, swallowing trains and causing a general ruckus. Track the damn thing down and end its reign on the rails. Heroes need to ride a train on the rail line to encounter the Hell Train and exorcise it from the tracks. Each time Heroes ride the rail line, draw an Exploration Token but ignore all results from the Tokens apart from Clue Icons. When the Clue Icon is found, they have found the Hell Train and have a chance at trying to exorcise the foul engine. To defeat the Hell Train: perform an exorcism by making three consecutive All Heroes Spirit 5+ tests or by tossing dynamite into the Hell Train."
   },
   {
    "label": "Reward",
    "text": "For clearing the tracks of the Hell Train the Posse gains 35 XP and a wealthy railroad baron rewards the Posse generously with a lifetime of free travel on the rail line."
   },
   {
    "label": "Failure",
    "text": "The Posse has failed to stop the Hell Train and it continues its hauntings. Heroes may not travel by Rail Line by train for the rest of the campaign."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A saloon girl has run off to join a harem for a traveling magician. Her friends and family think she may have been brainwashed or worse. You'll need to find the Caravan first and talk the girl into coming back home. The Posse will need to travel along the roads around Brimstone to find the magician's caravan. Heroes must Search road hexes until they have found 2 Gate icons. To convince the Saloon Girl, make an All Heroes Cunning 5+ test. If this attempt fails, Heroes may either Fail the Job or try to kidnap the Saloon Girl by force via All Heroes Agility 5+ & single Solo Strength 4+ test."
   },
   {
    "label": "Reward",
    "text": "You've brought the girl back to her friends and family, whether she wanted to or not. Each Hero gains 30 XP and $100."
   },
   {
    "label": "Failure",
    "text": "You have failed to bring back the Saloon Girl, each Hero in the Posse takes D6 Corruption Hits for the guilt they feel."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A newly budged Sheriff is going to need some help keeping order in Town and asks for the Posse to assist in taking down the bandits that created his job opening in the first place. The Posse will need to hunt down the Bandits around the Town. To hunt the Bandits, Heroes need to Search for 2 Clue Icons in the surrounding hexes around the Town. Upon finding the second Clue Icon, ignore whatever other results you find on that Exploration Token and immediately begin a Fight against a High Human Threat using a Terrain battlemap."
   },
   {
    "label": "Reward",
    "text": "If the Bandits are found and defeated, each Hero receives 30 XP and $100 for helping the Sheriff bring law and order back to the Town and the surrounding area."
   },
   {
    "label": "Failure",
    "text": "Since you weren't able to get rid of them bandits, they've decided to hold early elections and have voted the new Sheriff out of office and into an early retirement. That Town descends into anarchy and has now become an Outlaw Town."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A legendary fountain is said to exist with mystical healing properties that can heal an incurable disease from a dying man. The Heroes must go into the Mine and successfully complete an Exploration Mission [Basic:2] to finish this Job. All rules are the same as for a normal Mission (ignore the regular failure results), except that the Heroes must make it through to at least the 10 space on the Depth Track when they encounter the Dead End Showdown for the Fountain to be encountered. Upon finding the Fountain and eliminating the last Enemy, the Heroes must still make it back to the Originating Town in time to give the dying man the miraculous healing water."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 25 XP and $300 for saving the dying man's life."
   },
   {
    "label": "Failure",
    "text": "If the Heroes don't make it back in time to save the dying man, each Hero suffers D8 Corruption Hits from the knowledge that they failed to save his life."
   }
  ]
 },
 {
  "parts": [
   {
    "text": "A refugee of Brimstone comes to you looking for help. They had an old family heirloom that they weren't able to take with them when they fled town. They don't have much, but it'd mean the world to them if you could get it. The Posse will need to travel to the ruins of the former Town of Brimstone and begin Searching the hexes there until they come across an Exploration Token with a Clue Icon. At that point the Heroes have found the family heirloom in the wreckage that is Brimstone. All Encounters that occur while searching Brimstone are with Monsters (no Humans) and Threat cards are drawn one level higher than the Posse's level."
   },
   {
    "label": "Reward",
    "text": "If the Heroes are able to successfully complete the Job and return the heirloom to the townsfolk, each Hero gains 50 XP and may gain their choice of either +1 Sanity or +1 Health."
   },
   {
    "label": "Failure",
    "text": "If the Heroes fail to recover the heirloom, then the townsfolk who hired them get tired of waiting and go out in search of the heirloom themselves. In no time at all they're savagely ripped apart by the things that infest those town ruins and die horrible deaths. Each Hero in the Posse takes D3+1 Corruption Points, ignoring Willpower, for backing out on the deal."
   }
  ]
 }
];
export const missions = [
 {
  "name": "Hive of Scum & Villainy",
  "flavor": "While sitting in an old saloon, a disheveled and drunken prospector saddles up next to you and demands that you buy him a drink. He mentions he just came back from the biggest lode of Dark Stone that anyone has seen since Brimstone was around. Unfortunately it seems to have gotten somebody else's attention and you see a member of another Gang scurry out of the bar faster than a prairie fire with a tail wind. You buy the drunkard a beer and hurry out to get to the Mine before that other crew gets their filthy hands on that Dark Stone! By the time you get to the Mine, you find fresh tracks leading in to the entrance. You rush in, hoping to beat them to that sweet, sweet Dark Stone!",
  "parts": [
   {
    "label": "Setup",
    "text": "The Mission uses the standard setup and all Heroes start on the Mine Entrance Map Tile as normal."
   },
   {
    "label": "Length",
    "text": "Small Deposit: Find 2 Clue Icons. Medium Deposit: Find 3 Clue Icons. Large Deposit: Find 4 Clue Icons"
   },
   {
    "label": "The Competition",
    "text": "The Darkness marker not only measures the progress of the Darkness in this Mine, but also tracks the progress of the other Gang as they make their way through the Mine searching for the Dark Stone deposit. When the Darkness marker and the Hero marker meet, the two groups come upon each other for the final battle. Even after the two markers meet, you should continue to make Hold Back the Darkness rolls. If the Darkness marker moves onto the space occupied by the Hero marker as a result of a failed HBtD roll or some other means, then the last battle is considered an Ambush and you follow the special Ambush rules for Human Enemies."
   },
   {
    "label": "Mixed Enemies",
    "text": "Whenever an Attack result is drawn, look at whether the Exploration Token has any Door or Gate Icons. If it has Door Icons, roll on the appropriate Human Threat Chart; if there are any Gate Icons, draw a Threat card as normal."
   },
   {
    "label": "Final Battle",
    "text": "When the final Clue Icon is found or when the Hero marker and the Darkness marker meet, the Heroes have either found the Dark Stone deposit and the other Gang is in the Objective Room or the Gang has ambushed the Posse. Reveal all Growing Dread cards and begin a fight one Threat Level above their normal Threat Level from the Human Threat Level Tables."
   },
   {
    "label": "Objective",
    "text": "Choose Mission Length (Small/Medium/Large Deposit) before the Mission begins."
   },
   {
    "label": "Objective",
    "text": "Find the required number of Clue Icons to reach the Dark Stone deposit before the rival gang does."
   },
   {
    "label": "Objective",
    "text": "When the final Clue Icon is found or Hero and Darkness markers meet: final battle begins at one Threat Level above normal (Human Threat Chart)."
   },
   {
    "label": "Objective",
    "text": "Defeat all Enemies to successfully complete the Mission."
   },
   {
    "label": "Reward",
    "text": "For each Clue Icon found, each Hero receives 20 XP and D3 Dark Stone (up to the Mission Length maximum). For each required Clue Icon NOT found before the Final Battle, each Hero's reward is reduced by -10 XP and -1 Dark Stone (minimum 0 on both)."
   },
   {
    "label": "Failure",
    "text": "The other Gang gets all that Dark Stone and unloads it in the nearest Town. That much Dark Stone in one place causes an explosion that has Destroyed D3 Random Buildings and reduced the price of Dark Stone in Town by 50% (rounded down) if you try to sell any."
   }
  ]
 },
 {
  "name": "Missing Expedition",
  "flavor": "A team of archaeologists from some damn-fool university has ventured deep into a Mine in search of tools and artifacts from some long-forgotten era. The team first passed through town weeks ago and nobody has heard a peep out of them since then. A Professor from the university has asked that someone stop by the Mine and do some investigating to see what the team has been up to during that time. Ordinarily you wouldn't be bothering yourself with such folks, but when they started talking about a reward, you just couldn't help but accept their generous offer.",
  "parts": [
   {
    "label": "Setup",
    "text": "This Mission starts with the Mine Entrance Map Tile leading directly to a Crossroad Map Tile. All Heroes start on the Mine Entrance Map Tile as normal."
   },
   {
    "label": "Abyssal Energy Token",
    "text": "Use a Dark Stone Token or some other marker to represent the Abyssal Energy Token. It begins a number of spaces from the Dark Gate equal to the number of spaces moved by the Darkness marker on the Depth Track and will move forwards 1 space towards the Mine Entrance Map Tile at the start of every turn. If a Hero is ever the same number of spaces to the Mine Entrance Map Tile as the Abyssal Energy Token, that Hero takes D8 Sanity Damage (ignoring Willpower)."
   },
   {
    "label": "Mixed Enemies",
    "text": "Whenever an Attack is called for (Ambush or regular Attack), roll a D6. On a 1, 2, or 3, draw a Threat card as normal. On a 4, 5, or 6, roll on the appropriate Human Threat Chart. Any Humans encountered have been changed by the power emanating from this Mine into mindless drones. Each time a Hero takes one or more Wounds from a Human Enemy's Attack, that Hero also takes 1 Corruption Hit (this is 1 Corruption Hit for the whole Enemy Attack, not per Hit)."
   },
   {
    "label": "Puzzle Doors",
    "text": "When Looking Through the Doorway during this Mission, the next Map Tile will not be automatically revealed. Instead, Heroes will need to solve a puzzle to open vault doors between Map Tiles. One Hero must be at the open puzzle connection and another Hero must be positioned at the puzzle connection for the entryway to their current tile. During their Activations, both Heroes must successfully make a Cunning 4+ test on the same turn to reveal the next Map Tile. Do not remove Map Tiles once they have been placed as the Heroes will need to retrace their steps."
   },
   {
    "label": "Multiple Heroes Required",
    "text": "This Mission requires that multiple Heroes go out on the Mission. A solo Hero may play this Mission, however a Human ally will need to be added to the group. This can be any of the official allies or an Archaeologist may be added (Move 4, Cunning 3, Health 10 Def 5+, Sanity 10 Will 3+, no Combat actions). If the Archaeologist is KO'd before the Objective Room is discovered, the Mission is KO'd."
   },
   {
    "label": "Objective",
    "text": "Search the Mine to find and collect 5 Lost Journal Pages. Every Clue Icon found represents D3 Lost Journal Pages in that Room."
   },
   {
    "label": "Objective",
    "text": "Once all Encounters/Attacks are resolved, those Lost Journal Pages are collected."
   },
   {
    "label": "Objective",
    "text": "When the 5th Journal Page set is discovered: Ignore Attacks/Encounters on the final token; Objective Room has only one exit — a Dark Gate (a Gate End Cap). Heroes may not move through the Dark Gate."
   },
   {
    "label": "Objective",
    "text": "Place the Abyssal Energy Token a number of spaces from the Dark Gate equal to the number of spaces moved by the Darkness marker."
   },
   {
    "label": "Objective",
    "text": "Reveal all Growing Dread cards, then face an Epic Threat. Heroes need not kill every Enemy — they must escape back to the Mine Entrance Starting Area."
   },
   {
    "label": "Objective",
    "text": "Mission fails if any Heroes do not escape before the Abyssal Energy Token reaches the Mine Entrance Starting Area."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 25 XP and may draw a card from the Mine Artifact deck."
   },
   {
    "label": "Failure",
    "text": "The Darkness that was unleashed by the expedition escapes the Mine and drives all nearby Towns insane. The nearest 3 Towns to the Mine are Destroyed. If not playing with the HexCrawl Overland map, the Heroes may not visit a Frontier Town, but instead must proceed directly on to the next Adventure."
   }
  ]
 },
 {
  "name": "Hostages",
  "flavor": "A gang of robbers went on a crime spree and have holed themselves up in their hideout, but they've taken some pretty important hostages on their way in there and someone needs to go in and rescue them innocents. Being that you're the toughest sumsabitches in the area, you've been elected for that prestigious honor and most important job. Don't mess it up.",
  "parts": [
   {
    "label": "Setup",
    "text": "This Mission uses the standard set up and all Heroes start on the Mine Entrance Map Tile as normal."
   },
   {
    "label": "Length",
    "text": "Short: 5 Hostages taken. Medium: 7 Hostages taken. Long: 9 Hostages taken"
   },
   {
    "label": "Deadly Countdown",
    "text": "The Depth Track operates a little differently. The Posse still makes HBtD rolls each turn, but whenever the Darkness marker passes or lands on a blood spatter space, it signifies that one of the Hostages has been killed — you do NOT draw a Darkness card."
   },
   {
    "label": "Hostages",
    "text": "Whenever the Heroes come across a Clue Icon, ignore its normal result and instead roll a Human Threat at the Posse's level. Also place D3+1 Hostage Tokens or Models with the Enemies (or as many Hostages as are left in the Mission), placed last and in front of the Enemies when possible. Any Gun shots or Melee attacks by Heroes that are missed with a roll of '1' when the target is within 1 space of the Hostage, will Hit a Hostage instead. Hostages have Health 5, Defense 0."
   },
   {
    "label": "Immediate Dread",
    "text": "Growing Dread cards are revealed immediately when drawn rather than being placed on the stack."
   },
   {
    "label": "Human Enemies",
    "text": "Heroes will mostly encounter Human Enemies. Whenever directed to draw a Threat card, instead roll on the Human Threat Chart based on number of Heroes."
   },
   {
    "label": "No Gates",
    "text": "No Gates can be found in this Mission. Any time a Gate would be placed, instead place a normal Door."
   },
   {
    "label": "Stealth",
    "text": "If any of the Heroes fires a Gun during this Mission, there's a chance it will alert some of the robbers. Whenever a Hero shoots a Gun weapon, roll a D6. On a 1, a Hostage somewhere else in the Mines has been killed. Only roll when the Heroes fire Guns, not the robbers."
   },
   {
    "label": "Objective",
    "text": "Choose Mission Length (Short/Medium/Long) before the Mission begins."
   },
   {
    "label": "Objective",
    "text": "The Heroes are trying to bring back as many Hostages alive as possible."
   },
   {
    "label": "Objective",
    "text": "Mission is over when all Hostages are either rescued or killed AND all revealed Enemies on the board are eliminated."
   },
   {
    "label": "Objective",
    "text": "If by the end of the Mission the Heroes have rescued fewer Hostages than have been killed, the Mission is failed regardless of performance."
   },
   {
    "label": "Reward",
    "text": "For rescuing most of the Hostages: each Hero gains (10 XP + $25) × the number of Hostages rescued alive, and each Hero may draw one Loot card."
   },
   {
    "label": "Failure",
    "text": "For allowing a blood bath to unfold on their watch, each Hero loses one permanent Sanity and takes D6 Corruption Points, ignoring Willpower."
   }
  ]
 },
 {
  "name": "Down on the Bayou",
  "flavor": "[Requires Swamps of Death] You've trekked far into the Swamps of Jargono in search of somethin' that didn't turn out to be much of nothin'. And then the rain started. So you holed yourselves up in an ancient temple til the rainin' stopped. Now you're ready to leave, but trouble is the dang whole place is so flooded over that you can't just walk back. Luckily there's an old dock and a rickety old boat nearby that you can use to get around. Now to just find your way out of here.",
  "parts": [
   {
    "label": "Setup",
    "text": "This Mission starts on the Swamps of Jargono side of the Mine Entrance Map Tile with an End Cap covering the connection. Place the Boat Tile adjacent to the End Cap. Other than beginning the game in the Swamps of Jargono, all Heroes start on the Mine Entrance Map Tile as normal."
   },
   {
    "label": "Immediate Dread",
    "text": "Growing Dread cards are revealed immediately when drawn rather than being placed on the stack."
   },
   {
    "label": "Flyers Off the Map",
    "text": "Enemies with the ability 'Flight' need not end their Movement on a space on a Map Tile. Instead, they may go \"off the board\" and any number of them may be considered adjacent to any figures that are on the edge of a Map Tile. Enemies with 'Flight' may also attack Heroes on the Boat Tile."
   },
   {
    "label": "No Looking Through the Door",
    "text": "There are no direct connections from one room to the next; instead, any time a Map Tile is placed, place end caps on all the puzzle connections. The only way the Heroes can travel between the Map Tiles is by using the Boat Tile."
   },
   {
    "label": "Boat Travel",
    "text": "The Boat can only hold three Heroes at a time and at least one Hero is needed in the Boat for it to be moved anywhere. Any Hero on the Boat can move it during their Activation for 1 Move to travel to any other End Cap Map Tile that has been revealed. To get on or off the Boat, a Hero must spend the rest of their Movement and there must be a free space on either the Boat or an adjacent End Cap Map Tile."
   },
   {
    "label": "Searching the Bayou",
    "text": "Heroes may spend their Activation to Search the Bayou: draw a Map card and place its Map Tile on the board with an Exploration Token. That Exploration Token is not revealed until a Hero exits the Boat onto one of its connected End Cap Map Tiles. Advanced Encounters do not occur until after the Exploration Token is revealed. Searching the Bayou replaces the Looking Through the Door action."
   },
   {
    "label": "Lay of the Land (Objective)",
    "text": "After a Hero has Scavenged a Map Tile and there are no Enemies on the Map Tile, they may spend their Activation getting the Lay of the Land by rolling a Peril die and placing a Lay of the Land marker on that Map Tile (once per Map Tile). If the number rolled is equal to or less than the number of times they have already made Lay of the Land rolls (ignoring the Swamp Entrance Map Tile), then that Hero has found a way forward that leads to a Gate back to Earth. Immediately after any Lay of the Land roll, roll a D6. On a '1', any Heroes on that Map Tile are Ambushed by an Epic Threat."
   },
   {
    "label": "Objective",
    "text": "Heroes must navigate the flooded bayou by Boat to find Lay of the Land landmarks."
   },
   {
    "label": "Objective",
    "text": "To complete the Mission: successfully get a Lay of the Land roll AND defeat all remaining Enemies on that Map Tile. All Heroes must be on the same Map Tile."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives 30 XP and either finds enough trinkets valued at $75 × the number of Lay of the Land markers on the board, or may draw a Jargono Artifact card. Each Hero may choose their Reward differently."
   },
   {
    "label": "Failure",
    "text": "The Heroes are lost in the Swamps of Jargono for D6 D6 days before they eventually get their bearings and find a Gate back to Earth. Each Hero takes D6 D6 Wounds and the Posse must immediately begin an Escape Mission before they are able to visit another Town."
   }
  ]
 },
 {
  "name": "Race Against Time!",
  "flavor": "This whole mine is pretty unstable and is just as like to start falling down around you! You don't have much time to get what you came here for and get the hell outta this mine. If you can't find that thing in there in time, you lose the treasure and very likes you might lose some limbs in the process too!",
  "parts": [
   {
    "label": "Setup",
    "text": "This Mission starts with the Mine Entrance Map Tile leading directly to a T-Junction Map Tile. All Heroes start on the T-Junction Map Tile and may be placed in any spaces they like that are not also on the Mine Entrance Map Tile."
   },
   {
    "label": "Immediate Dread",
    "text": "Growing Dread cards are revealed immediately when drawn rather than being placed on the stack."
   },
   {
    "label": "May Not Flee",
    "text": "Once the Adventure begins, the Heroes may not Flee; they are on the clock and the Mission is not successfully completed until all Heroes make it to the Mine Entrance Starting Area."
   },
   {
    "label": "Unstable Mine",
    "text": "The Depth Track works differently in this Mission and is used as a timer to track the deterioration of the Mine around the Heroes. The Darkness marker automatically moves one space every turn regardless of whether the Posse makes their HBtD test or not. The normal HBtD tests are only used to check for Depth Events."
   },
   {
    "label": "No Gates",
    "text": "No Gates can be found in this Mission. Any time a Gate would be placed, instead place a normal Door."
   },
   {
    "label": "McGuffin (Objective)",
    "text": "The Heroes may not discover the McGuffin if they have already triggered the Treacherous Escape Special Rule. Anytime the Heroes find a Clue Icon on an Exploration Token, they may declare that they have discovered the McGuffin and all Heroes must now reach the Mine Entrance Starting Area to successfully complete the Mission. Locating the McGuffin is not actually required to complete the Mission, but finding it does influence the Reward the Posse can claim."
   },
   {
    "label": "Treacherous Escape (Objective)",
    "text": "At the end of any turn in which one or more Heroes is standing on the Mine Entrance Map Tile, roll a special HBtD test (ignore Depth Events). If the test is successful, the coast is clear and the Heroes are able to hightail it out of there if they all reach the Mine Entrance Starting Area. If failed, the Darkness marker is not moved, but instead there is an Epic Threat waiting for the Posse attempting to block your escape! Heroes may not explore any more Rooms or discover the McGuffin once they have triggered the Treacherous Escape Special Rule."
   },
   {
    "label": "Objective",
    "text": "The Heroes are looking for a McGuffin — declare discovery when you find a Clue Icon."
   },
   {
    "label": "Objective",
    "text": "Once the McGuffin is found (or Treacherous Escape is triggered), all Heroes must reach the Mine Entrance Starting Area."
   },
   {
    "label": "Objective",
    "text": "The Darkness marker advances automatically every turn regardless of HBtD rolls."
   },
   {
    "label": "Objective",
    "text": "When Heroes are on the Mine Entrance Map Tile: roll HBtD (no Depth Events). Success = clear escape. Failure = Epic Threat blocks your way."
   },
   {
    "label": "Reward",
    "text": "Each Hero receives (5 XP and $50) × the number of steps on the Depth Track the Hero Posse marker is from the Mine Entrance space. In addition, if the Heroes discovered the McGuffin and all Heroes made it back to the Mine Entrance Starting Area before the Darkness marker reaches the Mine Entrance on the Depth Track, roll a Peril die. If the number rolled is equal to or less than the number of spaces the Hero Posse marker is from the Mine Entrance space, each Hero may draw a Mine Artifact card."
   },
   {
    "label": "Failure",
    "text": "Each Hero must discard a number of Gear or Artifact cards with a total listed Gold value of at least $200 as they are lost in their frantic dash to make it out of the Mine. Any Hero that cannot discard enough Gear or Artifacts like this instead loses one permanent Health and rolls once on the Injury Chart."
   }
  ]
 },
 {
  "name": "Confrontation!",
  "flavor": "This is it, you've come to the lair of a great supernatural evil, hoping beyond hope that you'll be able to put an end to this menace for good. Chances are most of you won't live to see this through to the end, but by golly at least you tried.",
  "parts": [
   {
    "label": "Setup",
    "text": "This Mission starts with the Mine Entrance Map Tile leading directly to a Crossroad Map Tile. All Heroes start on the Mine Entrance Map Tile as normal. You will also need either The Big Room Mine Map Tile or The Devil's Pit Mine Map Tile (choose one) — remove the corresponding Map Card from the Mine Map Deck. Whichever room is chosen will be the Objective Room. Decide on a Boss Enemy for the Final Battle (Beli'al is the suggested XXL Enemy, but any thematic Enemy works). This Mission can be used to end a Campaign on an Epic note, or played as a regular Mission."
   },
   {
    "label": "Mission Heroes",
    "text": "Each Hero receives 100 XP and may draw an Artifact card from a Random Other World."
   },
   {
    "label": "Campaign Heroes",
    "text": "Campaign is successful! Choose a Town and a Town Location for each Hero. In any future campaigns, Heroes visiting those Town Locations in those specific Towns get +1 to Location Event rolls."
   },
   {
    "label": "Permadeath",
    "text": "Heroes are not simply KO'd on this Mission. If a Hero is reduced to 0 Sanity or 0 Health and you are out of Revive Tokens, they are permanently Dead (though may be resurrected later if just a regular Mission)."
   },
   {
    "label": "Despair",
    "text": "Though the Heroes have made it far, they know that they're surrounded by evil on all sides and that they may very well die on this last Mission. All Heroes are -1 to their Initiative and all of their Willpower rolls (minimum of 1)."
   },
   {
    "label": "Dimensional Nexus",
    "text": "Void energies threaten to tear apart the very fabric of reality! When revealing Exploration Tokens, Door and Gate Icons are swapped — Door Icons are actually Gates and Gate Icons are actually Doors. Draw a new World card whenever a Hero looks through a Gate. The Posse may pass through multiple Gates to multiple Other Worlds at many different places."
   },
   {
    "label": "Ultimate Corruption",
    "text": "This place has become the ultimate den of filth and corruption. With each step the Heroes take further into this heart of Darkness, the Heroes can feel their humanity being stripped away via some terrible energy. Whenever either the Hero marker or Darkness marker advances on the Depth Track, all Heroes should roll for Corruption as they would at the end of a normal Adventure. Roll a D6 for each Dark Stone, item with a Dark Stone icon, or Dark Stone upgrade the Hero is carrying. For every 1, 2, or 3 rolled, take 1 Corruption Hit."
   },
   {
    "label": "Objective",
    "text": "Find 5 Clue Icons to reveal the Objective Room (The Big Room or The Devil's Pit)."
   },
   {
    "label": "Objective",
    "text": "Once the Objective Room is attached to the board: Reveal all Growing Dread cards in the stack."
   },
   {
    "label": "Objective",
    "text": "Face an Epic Threat in addition to the Boss Enemy."
   },
   {
    "label": "Objective",
    "text": "At the start of each turn draw a Low Threat card and use the Objective Room Map Card to determine which Gate those Enemies enter through."
   },
   {
    "label": "Objective",
    "text": "All open puzzle connections of the Objective Room are connected to Gates — Heroes may not travel through any of the other Gates."
   },
   {
    "label": "Reward",
    "text": "Mission: Each Hero receives 100 XP and may draw an Artifact card from a Random Other World."
   },
   {
    "label": "Failure",
    "text": "Mission: Whatever supernatural menace the Heroes were facing escapes into the surrounding countryside and goes on a rampage, Destroying all nearby Towns (D3 nearest Towns if playing HexCrawl). The Heroes may not visit a Frontier Town, but must instead proceed directly on to the next Adventure. Campaign Failure: The Campaign comes to a terrifying conclusion. Heroes are despised by their fellow people. Humanity is hunted to the point of extinction by otherworldly abominations."
   }
  ]
 }
];
export const followUps = {
 "00a": {
  "title": "Move past the entrance",
  "parts": [
   {
    "text": "Gain 10 XP. As the group rides off away from the underground entrance, the ground beneath them begins to shake and the Heroes are thrown to the ground. The Heroes fall through fissures in the ground to land in an underground cave, but they’re not alone. Stop all Overland movement for the day. The Heroes must immediately go on an Escape Mission [Basic:5] to get back out."
   }
  ]
 },
 "01a": {
  "title": "Give the body a proper burial",
  "parts": [
   {
    "text": "Gain 50 XP. As you dig a grave for the poor gent, you start getting nauseous. The flowers seem to be emitting some foul, toxic fumes! Each Hero must pass a Strength 5+ test or take D6 Wounds as they run from the area."
   }
  ]
 },
 "02a": {
  "title": "Holy",
  "parts": [
   {
    "text": "The fanatical crowd is whipped up into a frenzy and brings out a captive with a bag over their head. It appears to be some poor soul that developed a hideous mutation, they’re so far gone it’s hard to even call them ‘human’ anymore. The Preacher calls upon those that are untainted to cast the first stone and hands you a hefty rock to throw. If you throw the stone, everyone else will follow suit and the Mutant will be killed. Gain 25 XP, +1 Max Faith, and take D6 Corruption Hits as you have done what a fellow man of God has required of you, but you still have your doubts if it was the right choice to make."
   },
   {
    "text": "If you refuse to throw the stone, gain 50 XP. The Preacher turns to you and calls you out as consorting with Demons and Fornicators. The rest of the crowd turns on you and in the ensuing chaos the mutant captive is able to escape. The crowd chases the Posse off with rocks, each Hero in the group takes D6 Hits. The nearest Church town location is now permanently closed off to your group as word of your heresy has reached their ears and no godly folk will have anything to do with you."
   }
  ]
 },
 "03a": {
  "title": "Keep your distance",
  "parts": [
   {
    "text": "Despite their pleas for assistance, the Posse turns its back on these obviously sick & diseased Indians. Better to let them die in peace rather than spread the plague you tell yourselves as the blood-choked curses of the Indians fade off in the distance. If you do not have the keyword ‘Tribal’, you gain the keyword ‘Paleface’ and lose the ‘Kemosabe’ keyword if you already had that."
   }
  ]
 },
 "04a": {
  "title": "Cross over the bridge",
  "parts": [
   {
    "text": "Gain 25 XP. As you start to cross over the bridge, giant tentacles reach out from underneath the bridge to ensnare a random Hero. That Hero must roll to defend against D3 Hits. Each Hit that gets past their Defense deals 3 Wounds."
   }
  ]
 },
 "05a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "Gain 25 XP. You hail the Indian brave and ask his intentions of the woman. He explains that the woman’s husband is a dark priest in an evil cult and has cast a horrible curse on the woman. He is bringing the woman to a nearby Shaman to have the curse lifted, but warns that the woman will die within a week if she is not cured soon. He asks that the Heroes gather Herbs and return to this same hex to give him the herbs to save the woman’s life. If the Heroes return in time, they must give up the necessary amount of Herbs, but will each recover 1 Grit and an additional 50 XP. If not, then they can assume the worst about the woman’s fate."
   }
  ]
 },
 "06a": {
  "title": "Keep moving",
  "parts": [
   {
    "text": "Gain 10 XP. The horses seemed to be spooked by something in the area and it’s best not to dilly-dally around the graves of the dead. There might be something worth finding around here, but hell if you’re going to stick around and find out."
   }
  ]
 },
 "07a": {
  "title": "Keep riding",
  "parts": [
   {
    "text": "Gain 10 XP. You have no time to be foolin’ around with no stupid kid stories. Everybody knows ghosts ain’t real. Now hurry up... it’s gettin’ dark out."
   }
  ]
 },
 "08a": {
  "title": "Leave the corpse be and continue on",
  "parts": [
   {
    "text": "Gain 50 XP. You ride off, knowing that nothing good can possibly come from searchin’ around in the belongings of dead folks, especially strangely dressed dead folks. Besides, it’s just not right to be lootin’ the dead."
   }
  ]
 },
 "09a": {
  "title": "Ride around the village",
  "parts": [
   {
    "text": "Gain 10 XP. As you ride off, you could swear that you heard the crying of a child coming from the village, but you’ll never know what it was you left behind in that abandoned village..."
   }
  ]
 },
 "10a": {
  "title": "Holy",
  "parts": [
   {
    "text": "All Heroes with the keyword ‘Holy’ gain 25 XP. You can’t help but give everything you can to help these poor souls. Any Heroes with the ‘Holy’ keyword must give half (rounded up) of their Gold to help these pilgrims on their journey. In addition they must also give away 1 Side Bag Token and 1 Gear if able. In return for giving up all that, they recover 1 Grit and gain +1 Max Faith. Otherwise, you give what you can, but only recover 1 Grit if unable to give everything listed."
   }
  ]
 },
 "11a": {
  "title": "Investigate the carved head further",
  "parts": [
   {
    "text": "Luck 4+"
   },
   {
    "text": "Gain 50 XP and stop all movement for the day. As you walk about the giant head, you see that it is incredibly old, but find some sort of switch mechanism on its’ backside. You cautiously activate the switch and the head opens up like a puzzle box. To your horror a swarm of large centipede creatures scurries forth from the innards of the great head. The horses become panicked and ride off in a flurry. Each Hero that fails the initial Luck test lose a random Token from their Side Bag. The creatures dig holes in the ground and slink away without incident and you eventually gather the horses up. Inside the head, you find an ancient cache. Each Hero draws 1 Loot card."
   }
  ]
 },
 "12a": {
  "title": "Attack the zombie!",
  "parts": [
   {
    "text": "Gain 20 XP. You unleash a hail of bullets on the foul abomination, dropping it to the ground. It twitches for a time, but then stays dead for good this time. That’s one less undead menace in the world. You can’t help but wonder though, where was it going to?"
   }
  ]
 },
 "13a": {
  "title": "Refuse the offer",
  "parts": [
   {
    "text": "The Heroes leave the merchant to his trouble and they continue on their way. Word gets around the business community. Prices for all items & services are doubled at every Town the Heroes travel to until they complete their next Adventure (success or fail). Funny how fast rumors can spread."
   }
  ]
 },
 "14a": {
  "title": "Investigate the well",
  "parts": [
   {
    "text": "Gain 50 XP and stop all movement for the day. That hint of something shiny at the bottom of the well peaks your interest. A random Hero shimmies down the well with a rope strapped around their waste to get a better look at what’s in there. As the Hero gets closer and closer to the edge of the water they begin to make out what lies beneath the water. In a moment of horrible clarity, the Hero sees the glint of a fancy necklace attached to a long dead corpse rising up from the depths of the well! More bodies begin to stir and start clawing at the Hero, trying to pull them down into the depths. That Hero takes D3 Horror Hits, with each doing 3 Sanity damage to the Hero instead. The Hero is able to clutch onto something on their way up and pulls up the fancy necklace. It is worth D3x$100 if sold at a Town."
   }
  ]
 },
 "15a": {
  "title": "Investigate the area",
  "parts": [
   {
    "text": "Cunning 6+"
   },
   {
    "text": "Gain 25 XP and stop all movement for the day. If everyone fails the test, nothing is found. If successful, you notice that the earth around the graves doesn’t seem to be disturbed in any way, as if there was never anything buried there. In fact they seem to form an arrow pointing at the outcropping of rocks. Further investigation of the area reveals an ‘X’ carved into one of the rocks and a circle of stones beneath that ‘X’. You spend some time digging and discover a buried chest. Inside the chest is D6x$100."
   }
  ]
 },
 "16a": {
  "title": "Continue on your way",
  "parts": [
   {
    "text": "Gain 10 XP. It’s best not to disturb old burial mounds, ‘specially ones with strange tablets and terrible warnins’ all over them. What kinda darned fools you think we is?"
   }
  ]
 },
 "17a": {
  "title": "Toss the book away",
  "parts": [
   {
    "text": "Gain 25 XP. Ain’t nothin’ good to be learned from dusty old books layin’ about. If it was worth learnin’ about they woulda put it in the good Book for Godly folk to read about."
   }
  ]
 },
 "18a": {
  "title": "Keep on riding",
  "parts": [
   {
    "text": "Gain 10 XP. It doesn’t look like there’s anything to be gained by that old shack, you ride on without so much as giving it a second thought, now if only you could find some treasure or some Loot!"
   }
  ]
 },
 "19a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "The sentry stops the group and advises that a small donation of D6x$50 from the group is required to purchase from the Indian Trading Post. If the group refuses, they leave and nothing else happens. If the group pays the donation, the group may buy items as if they were at a Frontier Outpost (do not roll for a Location Event). Any Hero may make a Cunning 5+ roll to attempt to get an item for $50 cheaper instead, but if they fail, that Hero gains the keyword ‘Paleface’ and is immediately booted from the Trading Post."
   }
  ]
 },
 "20a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "Gain 25 XP. As the Shaman dances about the group, he suddenly turns towards the group and freezes in his tracks. He blows a fine white powder from his hand towards the group and begins to speak in tongues. Gradually his words start to gain clarity and you can hear him calling out to you, “I have seen your pain and the heavy burdens that you bear. Let me ease the pain, so that you may continue in your journey upon the plains and bring peace to the land once more.” Each Hero may choose a service: Cure 1 Injury, Cure 1 Madness, Remove D6 Corruption, Heal any combination of D6 Wounds/Sanity, or recover 1 Grit."
   }
  ]
 },
 "21a": {
  "title": "Escaping the ravine",
  "parts": [
   {
    "text": "Begin an Escape Mission [Basic:5], except split the party in half and place one group at the Mine Entrance tile and the other group at the Cross Path tile as normal. Do not roll for Hold Back the Darkness tests and ignore the Dangerous Escape and Immediate Dread special rules. Only when the Cross Path group uncovers map tiles or when Clue icons are uncovered does the Hero Posse marker move up the Depth track. Whenever the Cross Path group uncovers a map tile, roll 2D6 and if the result is equal to or greater than the current position of the Hero Posse marker, then the two separate maps are now joined together."
   }
  ]
 },
 "22a": {
  "title": "Science/Mutant",
  "parts": [
   {
    "text": "The Preacher spots a heathen amongst your group and calls them out in front of his flock, beseeching his followers to destroy the abomination in the name of all that is Holy. If you choose to stand and fight, each Hero makes a series of 5 Attack rolls (Melee or Range). If 50% or more of the groups’ rolls hit, then you have scared off the rest of the congregation and recover 1 Grit and gain 75 XP. If less than 50% of the groups’ rolls hit, then the religious fanatics have gotten an advantage over you and have beaten you into a chaotic retreat. Lose D6x$50 and 1 Gear or Artifact with a value of at least $200 in the ensuing craziness."
   },
   {
    "text": "If the group decides to run away, gain 10 XP and stop all movement for the day as the group has to double back and loses time."
   }
  ]
 },
 "23a": {
  "title": "Start moving in the other direction",
  "parts": [
   {
    "text": "Gain 10 XP. That’s all the sight-seeing you have for the day. You don’t have to be told twice not to travel towards big explosions like that, let them other fools get themselves killed trying to fill their hands with ash and cinder."
   }
  ]
 },
 "24a": {
  "title": "Keep your distance from the rats and continue on",
  "parts": [
   {
    "text": "Gain 25 XP. The rats continue to follow behind the Posse. Until the end of your next Adventure, everyone in the group is -1 to Initiative and the Posse will have Wilderness Encounters on a roll of 1, 2, or 3, whether or not the Posse is on horseback. After the group enters its next Town following their next Adventure, the rats seem to disperse, though strangely enough the Town will suffer from a rash of bizarre cat killings after that. That Town permanently gains the ‘Unstable Gate’ Trait if it didn’t already have it."
   }
  ]
 },
 "25a": {
  "title": "Lawful",
  "parts": [
   {
    "text": "You call out to them Scafford Gang boys to put ‘em up, but they don’t seem too determined to go down without a fight and start shootin’ away. Before you manage to put the last of ‘em down, they get off some shots on the Posse. Each Hero takes D6 Hits. You return the stagecoach passengers belongings to them and regain 1 Grit. On them Scafford boys you rummage around in their pockets and manage to turn up D6x$50 in valuables, no doubt gained from criminal activities."
   }
  ]
 },
 "26a": {
  "title": "Search the rest of the ruins",
  "parts": [
   {
    "text": "Gain 25 XP and stop all movement for the day. You mount a search of the ruins, suspecting that there must be something else to this ancient place. Indeed, behind an intricately carved wall you discover a tunnel that leads downward! You may begin an Exploration Mission [Basic:2] here, with double the reward as normal."
   }
  ]
 },
 "27a": {
  "title": "Attempt to outrun the twister",
  "parts": [
   {
    "text": "Luck 5+"
   },
   {
    "text": "Gain 50 XP. If successful, a Hero evades the twister and suffers no ill effects. If failed, a Hero suffers D8 Wounds and rolls on the following table: 1 Lose a random piece of Gear 2-3 Lose D6x$50 of their Gold 4-6 Lose D6 Side Bag Tokens"
   }
  ]
 },
 "28a": {
  "title": "Loot the saddlebag",
  "parts": [
   {
    "text": "The saddlebag is filled with potions and concoctions in various colors. Each Hero may take a potion, but the effects for each potion will be different and the effects will not be known until the potion is drunk by the Hero. Each Hero that gets a potion takes D6 Corruption Hits as well for looting the dead. Reference this Wilderness encounter number: Roll a D8: 1 Attribute Inhibitor - You are at -1 to your highest Attribute. Roll a D8 each day, the effect is removed whenever an 8 is rolled. 2 Temporary Insanity - Roll on the Madness Chart and gain a temporary insanity. Roll a D8 each day, the effect is removed whenever an 8 is rolled. 3 Poison - The noxious substance hits you for D8 Wounds! 4 Gender Swap - Your body transforms into the opposite gender! Roll a D8 each day, the effect is removed whenever an 8 is rolled. 5-6 Health Potion - You are healed D8 Wounds! 7 Attribute Boost - Gain +1 to your lowest Attribute. Roll a D8 each day, the effect is removed whenever an 8 is rolled. 8 Cured! - Remove one Injury, Madness, or Mutation from your Hero."
   }
  ]
 },
 "29a": {
  "title": "Cut the dead man down",
  "parts": [
   {
    "text": "Gain 25 XP. You cut the rope that the corpse hangs from, only to discover that the man is actually quite alive! Without so much as a word, the man rushes to the base of the tree, collects his clothes and runs off back down the road you came. You can only guess what the fellah might’ve been doing up there in the first place."
   }
  ]
 },
 "30a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "Gain 25 XP. The injun doesn’t seem to have much left in him and his ending is pretty well set in stone at this point. You take aim and fire, putting the native out of his misery. It sucks the fun out of the Rancher’s game, but they treat the killing as if you’d put down a wild animal, nothing more. After some minor insults are hurled at you, they scatter and leave the Indian corpse out in the sun. You put your gun back in the holster and ride on. Take D3 Corruption Hits for killing an unarmed man."
   }
  ]
 },
 "31a": {
  "title": "Ride around the stones",
  "parts": [
   {
    "text": "Gain 10 XP. Meh. Let me know when somethin’ excitin’ happens, this group is boring as all hell."
   }
  ]
 },
 "32a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "Gain 25 XP and each Hero that has the keyword ‘Kemosabe’ loses that keyword and each Hero that doesn’t have the keyword ‘Tribal’, gains the keyword ‘Paleface’."
   },
   {
    "text": "You’re able to ambush the Indian raiding party while they’re distracted with the settlers. Each Hero makes 5 Attack rolls (Range or Melee). If the party as a whole successfully hits with 50% or more with their attacks, then most of the settlers are able to survive the attack and the Indians are driven off. They thank you for your help in dealing with those savages and as a token of their esteem offer what supplies they can spare: each Hero gains a Side Bag Token of their choice and an additional 50 XP."
   },
   {
    "text": "If less than 50% of the groups’ hits connect on the Indian raiders, the settlers are not only decimated, but the Indians are also able to get the advantage on the group and runs the Posse off before disappearing back into the wilderness. Each Hero takes D6 Hits and loses 1 Gear or Artifact worth at least $150 in their mad dash to escape the Indian raiders."
   }
  ]
 },
 "33a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Gain 25 XP, then Choose: Guard the Shaman No matter if the Shaman is crazy or not, he’s vulnerable in his current state to thieves or even wild animals. You have to keep watch over the Shaman until he comes down from his trance. As if your fears were prophetic, a pack of Void Hounds appears over the horizon, a look of terrible hunger across their eyes. The Void Hounds make an attempt at the old Shaman and everyone else in the area, but you’re able to fend off the Void Hounds and eventually send them running. Each Hero takes D8 Wounds from the Void Hounds. In time the Shaman wakes from his trance and thanks you for dealing with the evil spirits. He begins to sing a song of your heroism and bravery. Each Hero in the group gains the keyword, ‘Kemosabe’."
   },
   {
    "text": "Snag some of the Shaman’s supplies As the Shaman prances about, he starts slithering around like a snake or lizard and goes over a nearby hill, out of sight of his medicines and herbs. Seeing your chance, you start rifling through his bag and pick up some choice items. Surely in his state, this Shaman wouldn’t know if he had consumed his own herbs or if he ever had them to begin with. Each Hero in the group that wants to may make a Cunning 5+ roll to gain D6 Herbs, but any Hero that rolls a 1 or 2 is discovered by the Shaman and he curses all Heroes that gained Herbs from his bag, regardless of what they rolled. Those Heroes gain the keyword ‘Paleface’."
   },
   {
    "text": "Leave the Shaman be This Shaman is obviously out of his mind and it’s best to leave him to his insane dancing. No good can come from messing around with this drugged up fiend, he’d be better off in a sanitarium than this wilderness, but it’s not your job to care."
   }
  ]
 },
 "34a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Without discussion or reading below, each Hero secretly chooses an action with a D6: (Even # = Start shooting; Odd # = Put your weapon away):"
   },
   {
    "text": "Even side - Start shooting. If 50% or more of the Posse chooses this option then you make short work of the Indian Braves. Each Hero that chose this gains 50 XP and draws 1 Loot card from what they’re able to recover off the Indians’ bodies."
   },
   {
    "text": "If less than 50% of the Posse, but at least one Hero chose this option, then there is a brief battle. The Indian Braves manage to beat you back and escape. As a result, every other Hero that chose the Odd side takes D6 Hits. Anyone that chose Even gains an additional 25 XP but everyone in the group gains the keyword ‘Paleface’."
   },
   {
    "text": "Odd side - Put your weapon away. You cautiously holster your weapon as a sign of goodwill. If everyone in the group chose this option then the situation is defused and you’re able to talk things over and discover that the Indian Braves are searching for a kidnapped child in the nearest Mine. You may begin a Search Party Mission [Basic:4] in the nearest Active Mine to recover the child, but have a time limit of 3 days to finish the Mission. If successful, each Hero receives 1 Side Bag Token (choose between bandages, whiskey, or dynamite), +1 Max Grit., and gains the keyword ‘Kemosabe’. However, the cost of failing the mission is double, D6 Corruption Hits, ignoring Willpower. If you choose to ignore the mission then nothing happens."
   }
  ]
 },
 "35a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "The sentry recognizes an enemy of his people and moves to intercept the group. If you choose to fight the sentry, the group takes D8 Hits (spread out in whatever fashion amongst the group) and the other assembled Indians scatter far and wide. Anyone in the group that doesn’t have the keyword ‘Tribal’, gains the keyword ‘Paleface’, if they didn’t already have it. Anyone with the keyword ‘Kemosabe’ loses that keyword."
   },
   {
    "text": "If the group tries to make amends with the Indians, they must pay D6X$100 or give up 2 Gear or 1 Artifact PER Hero with the keyword ‘Paleface’ in the group. If the price is paid, those with the keyword ‘Paleface’ lose that keyword. The Posse may now buy items from here as if this were a Frontier Outpost (no Location event)."
   }
  ]
 },
 "36a": {
  "title": "Move along",
  "parts": [
   {
    "text": "Gain 10 XP. Likely just some damn swamp gas caught afire. Ain’t no cowboys gonna go rustlin’ around in that muddy environment. Let them other folks go find their death in them Jargawno swamps, not these fellahs. We’s smartfolk."
   }
  ]
 },
 "37a": {
  "title": "Attack the rats",
  "parts": [
   {
    "text": "Gain 50 XP. The Heroes attempt to kill the rats, but this only causes them to flee, frightening them off for the moment. During the next few nights, the sounds of scurrying rats seem to be coming from all around you. Everyone is on edge."
   },
   {
    "text": "Spirit 4+"
   },
   {
    "text": "Each Hero that fails the roll needs to make an additional roll on the Madness Chart. This temporary madness will last until the end of the Heroes’ next Adventure. You’re never able to shake the feeling that the rats are still following you though..."
   }
  ]
 },
 "38a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Each Hero Chooses: Help the Pilgrims Somewhere deep in your stone cold heart, a spark of something resembling empathy stirs. You decide to give what you can to help out these good, kindly folk on their journey. You may donate either Gold, Gear, or Artifacts to the Pilgrims. For every $5 of Gold (or sell value of an item), you gain 1 XP (example: $50 would give your Hero 10 XP)."
   },
   {
    "text": "Leave them be These people seem to be a little off in the head, you tip your hat and wish them luck in their journey and promptly keep on riding."
   }
  ]
 },
 "39a": {
  "title": "Find another way around",
  "parts": [
   {
    "text": "Red moss you say? Ain’t never heard of no damn thing like that and don’t want no part of that. Wouldn’t even spit on the stuff, get me the hell outta here. Gain 25 XP, stop all movement for the day, and treat all movement the next day as if you were traveling over Tough terrain."
   }
  ]
 },
 "40a": {
  "title": "Enter the burial mound",
  "parts": [
   {
    "text": "End all movement for the day and begin an Exploration Mission [Basic:2], with the exception that failure results in the current Hex the players inhabit to become uninhabitable and untraversable. Mark the current Hex, that Hex may no longer be traveled through again, it has been turned into a nightmarish wasteland by what the Heroes have unleashed."
   }
  ]
 },
 "41a": {
  "title": "Leave the body be",
  "parts": [
   {
    "text": "Gain 10 XP. The group walks off, leaving the poor fellow to his flowery grave. Each Hero takes 1 Corruption Hit, knowing that they done wrong by that poor fellah, leaving his body there to rot. Though at least he’s surrounded by them perty flowers."
   }
  ]
 },
 "42a": {
  "title": "Mosey on along",
  "parts": [
   {
    "text": "Gain 10 XP. If the place is burned out and abandoned, then surely that means there’s nothing of value here anymore. Who in the hell would’ve left anything behind? Besides, there’s dark stone, riches, and adventure to be had out there in the world, you ain’t got no time for exploring every scorched piece of property in the area."
   }
  ]
 },
 "43a": {
  "title": "Investigate the village",
  "parts": [
   {
    "text": "Strength 5+"
   },
   {
    "text": "Gain 50 XP. The village seems to have contracted a plague and the Heroes may have become infected! Each Hero that fails their Strength roll loses D6 to their Max Health and gains the ‘Infected’ keyword. The keyword (and the temporary health loss) can be removed at a Doc’s Office. Use the Treat Corruption action, but no Corruption is removed and instead the ‘Infected’ keyword is removed and the Hero regains the lost Max Health. Any Hero that rolls a 6 draws 1 Loot card, once per Hero."
   }
  ]
 },
 "44a": {
  "title": "Pursue the Drifter",
  "parts": [
   {
    "text": "Agility 4+"
   },
   {
    "text": "If half the group (rounded down) fails this test, the Drifter is able to give the group the slip and gets away. If more than half are successful, then the Drifter turns and starts firing on the group, he deals D6 Hits each “turn” to a Random Hero (Drifter has the Initiative). The group may fire back with Ranged attacks or run away (ends encounter if they run away). If they fire back they must deal 6 Damage to kill the Drifter (Defense 3). If the Drifter is killed, each member of the group gains 50 XP and draws 1 Loot card."
   }
  ]
 },
 "45a": {
  "title": "Leave it be",
  "parts": [
   {
    "text": "Gain 10 XP. You pass by the carcass, wondering what happened to the poor soul that rode that animal. It looked to be a mighty fine horse in its day, now it’s just sitting here, getting filled up on maggots. It makes you stop and wonder about your own place in the universe, about no matter how hard you try or what noble deeds you perform, you’ll likely end up just the same: a rotting corpse getting passed over by strangers."
   },
   {
    "text": "In the distance a coyote howls. Some crickets nearby chirp. A snake and a frog are locked in deadly combat. Tumbleweeds blow on by. Life goes on."
   }
  ]
 },
 "46a": {
  "title": "Leave the child be and continue on your way",
  "parts": [
   {
    "text": "Gain 10 XP. Each Hero that does not have the keyword ‘Tribal’, gains the keyword ‘Paleface’. If any Hero had the keyword ‘Kemosabe’, they lose that keyword as well."
   }
  ]
 },
 "47a": {
  "title": "Move away from the ruins",
  "parts": [
   {
    "text": "Gain 10 XP. You have a bad feeling about these ruins and decide it best to leave them be. Whatever brought destruction to these ancient structures may still hold sway over this area and it’s best to get a move on, you’ve got better things to be doin’ with your time than rootin’ around here."
   }
  ]
 },
 "48a": {
  "title": "Pocket the gold",
  "parts": [
   {
    "text": "Spirit 5+"
   },
   {
    "text": "If failed, the Hero takes D6 Corruption Hits (ignores Willpower). Gain D6x$50."
   }
  ]
 },
 "49a": {
  "title": "Follow the zombie",
  "parts": [
   {
    "text": "Gain 30 XP but stop all movement for the day as you follow after the slowly moving shambling undead. You ride behind the zombie for the better part of a day as it seems to walk towards an open patch in the middle of nowhere. The zombie eventually comes to a stone and begins to dig into the ground. The zombie digs up what appears to be another corpse, curls up and lies down beside the newly-revealed corpse. It stops moving after that. Alongside the pair of corpses, the group finds some personal effects. Each Hero in the Posse may gain 1 Gear card, but takes D3 Corruption Hits for looting the dead."
   }
  ]
 },
 "50a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "Gain 25 XP. The Indian savage has obviously kidnapped this poor woman and is bringing her back to his barbaric tribe for a life of slavery. If you don’t act quickly the honor of that woman will be despoiled! Each Hero in the group that is able to makes a Range attack against the fleeing Indian. If the Posse is able to land at least 6 Wounds on the Indian brave, he is killed and the woman is saved, otherwise he gets away. The woman does not speak and seems catatonic, but the group receives 50 XP and D6x$50 as a reward from her grateful husband if the group returns the woman to the nearest Town within a week (7 days). Otherwise, the woman will mysteriously die despite your best efforts to care for her."
   },
   {
    "text": "If any 1’s are rolled during the attack, the woman is caught in the crossfire and killed and the Heroes take D6 Corruption Hits from the guilt."
   }
  ]
 },
 "51a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Gain 25 XP. You keep your distance as you watch the events unfold with the congregation. You see a Mutant is brought out before the gathered crowd, cursed and spat upon. A Random Hero has enough time to make a single ranged shot to save the mutant’s life, otherwise the mutant is killed in front of the congregation. Each Hero takes D6 Horror Hits at the inhumanity. If the ranged attack is successful, the mutant escapes! That Hero gains an additional 25 XP and recovers 1 Grit."
   }
  ]
 },
 "52a": {
  "title": "Investigate",
  "parts": [
   {
    "text": "You call out to the man and without so much as turning to meet your gaze he hightails it out of there! That’s a damn horse thief if you ever saw one and you take off in pursuit, ain’t nothin’ worse than a horse thief. Each Hero makes Agility 5+, Strength 5+, and Luck 5+ rolls. As long as each test is passed by one or more Heroes, the challenge is a success and you manage to bring down the horse thief. For every 1 rolled during those tests, one of the four stolen horses is accidentally injured and will have to be put down. Each horse that is saved is worth $100 and 25 XP if returned to the nearest Town. The horse thief is worth $150 and 50 XP if captured. If the challenge is failed, then the horse thief and the horses elude your grasp and he manages to get away, each Hero still gains 10 XP."
   }
  ]
 },
 "53a": {
  "title": "Take the deal",
  "parts": [
   {
    "text": "If Wilderness encounter #66 is ever rolled again, then John Moulton has returned to collect his end of the bargain, your Hero is killed instantly."
   }
  ]
 },
 "54a": {
  "title": "Continue on your way",
  "parts": [
   {
    "text": "Gain 10 XP. You ride on past the gallows-tree for a time. You look back into the distance and see that the hanged man is no longer there, only the rope remains, swinging empty in the wind..."
   }
  ]
 },
 "55a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Choose: Put the Indian out of his misery Gain 25 XP. The Indian ain’t got no fight left in him and there’s really no point in letting this thing go on, you take aim and put a bullet in the Indian, taking him down and giving him something resembling peace. After that the Ranchers scatter, but just as you’re about to ride away, you notice the glint of something in the Indian’s belongings that the Ranchers seemed to have missed. A Random Hero gains an Artifact! Each Hero in the Posse also gains the keyword ‘Paleface’."
   },
   {
    "text": "Chase off the Ranchers You ride in and get into a brawl with the Ranchers, chasing them away and keeping the Indian Brave from further harm. Despite your efforts though, his wounds are too severe and the Indian falls to the ground, barely enough life in him to give his thanks and a blessing. Everyone in the group that can loses 1 Herb Side Bag Token giving relief to the native. Gain 25 XP and everyone in the Posse gains the keyword ‘Kemosabe’."
   }
  ]
 },
 "56a": {
  "title": "Accept the dying man’s task",
  "parts": [
   {
    "text": "A Random Hero gains a bag of gold worth D6x$100, but must give this item up at the nearest Town. As a reward for your honesty, you gain 50 XP and you may stay for free at this Town as if at a Hotel Location anytime you visit this Town in the future. If you instead decide you want to keep the gold, you must roll a Spirit 6+ test. If failed, you take D6 Corruption Hits (but still keep the gold)."
   }
  ]
 },
 "57a": {
  "title": "The secret location",
  "parts": [
   {
    "text": "You find a shallow grave at the secret location. You dig down into the grave and come across a cheap casket, barely holding together. Inside is an old skeleton in tattered rags and a medallion about its neck. The medallion points to an old underground cave (roll D20 on the Mine Chart). If the Heroes engage in an Exploration Mission [Basic:2] at the Mine, they may each draw 1 Mine Artifact card at the final Dead End room and receive twice the amount of Gold as normal for a Reward."
   }
  ]
 },
 "58a": {
  "title": "Flog the deceased equine",
  "parts": [
   {
    "text": "Gain 50 XP. As you take a whack at the rotting remains of the once proud horse, it’s nostrils suddenly flare up, literally. Fire pours forth from every orifice of the horse and its eyes burn with the power and rage of a volcano! The nightmare horse charges at the group, biting and kicking its way through. Each member of the group takes D6 Hits and D6 Horror Hits from the hell beast. After it charges past the group, it suddenly takes flight on it’s fiery hoofs and flies off into the distance."
   }
  ]
 },
 "59a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "Gain 25 XP and stop all movement for the day. As you ride by the hooting and hollering Indian Shaman, he suddenly turns towards you and freezes in his tracks. He hisses and growls at you like a wild caged animal and scratches the ground with his bone stave. After a few moments of this he throws a glittering powder into the air and begins to scooch sideways around the group, never breaking his gaze from you. At first he seems to be speaking in tongues, but at some point the words gain clarity and you hear him cursing you as “cowardly, paleface dogs of the Black Goat, death walkers, false talkers, etc...”. As he does this, the world begins to turn around you and you have horrible visions of people & things long dead and those soon to die by your hand. Each Hero in the group takes D8 Horror Hits and rolls once on the Madness Chart."
   }
  ]
 },
 "60a": {
  "title": "Stay the night",
  "parts": [
   {
    "text": "If the Group decides to stay the night near the large stone, they stop moving for the day. At midnight, a horrible cacophony of moans and whispers pierces the night air. All about the Heroes, spirits and ghosts swirl about, demanding to know the Heroes’ intentions."
   },
   {
    "text": "Spirit 5+"
   },
   {
    "text": "If successful, gain 50 XP and roll a D6: 1 Angry Dead - Each Hero in the group must make a successful Spirit 6+ check or suffer D6 Horror Hits. 2-5 Just the wind - It wasn’t ghosts after all... 6 Gift of the Ancients - Each Hero gains +1 Max Grit."
   }
  ]
 },
 "61a": {
  "title": "Search the area",
  "parts": [
   {
    "text": "Gain 50 XP. As you cross through what used to be the doorway into the charred remains of this estate, you hear what seems to be a music box playing softly, mixed with a melancholic moaning. You begin seeing ghostly apparitions running through what used to be hallways, spectral children at play in what must’ve been an orphanage at some point in the past. As you come to a central courtyard area you find a ghostly woman weeping, she clutches a letter in her off-hand. Beside her lies a music box, an empty canister of oil, and a box of matches. As the music box nears the end of its tune, the apparitions fade to nothing. Each Hero takes D3 Horror Hits as they slowly realize what befell this estate and its children."
   },
   {
    "text": "Each Hero rolls 3D6 and draws 1 Loot card for every 6 that is rolled."
   }
  ]
 },
 "62a": {
  "title": "Brave the fire",
  "parts": [
   {
    "text": "Strength 5+"
   },
   {
    "text": "If failed, take D6 Wounds and flee from the burning building. If passed, gain 25 XP and roll D6 to see what you find in the fire: 1 Trick - Some foul demon has laid a trap for you. When you are in too deep, the demon cackles in delight and disappears in a flash of light as a section of the roof falls down on you. Take D3 Wounds and roll once on the Injury chart. 2-5 Survivor - You manage to rescue a person from the fire and pull them to safety. Gain an additional D6x10 XP. 6 1st Class Hero - You scoop up a small squalling baby and bring them from the raging inferno out to safety. Gain an additional D6x25 XP and recover 1 Grit."
   }
  ]
 },
 "63a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "You hail the Indian Braves and they tell you that they are in search of a kidnapped Indian child. Terrible monsters from the nearest Active Mine snatched the child in the night and may have already killed or eaten the child. If you agree to help the Indians, then you have 3 days to engage in a Search Party Mission [Basic:4] to recover the missing child. The reward is 2 Side Bag Tokens per Hero and +1 Max Grit. However, the cost of failing the mission is double, D6 Corruption Hits, ignoring Willpower."
   },
   {
    "text": "If the Posse refuses to help the Indian Braves, then any Hero with the keyword ‘Kemosabe’ loses that keyword."
   }
  ]
 },
 "64a": {
  "title": "Help the Merchant",
  "parts": [
   {
    "text": "Party movement slows to 4 Move points/day until they get to the next Town. The Merchant gives each Hero D3x$50 for their trouble (roll once for the whole group). If the Heroes begin a Mine Adventure and fail, the Merchant is killed when the Darkness escapes. The Heroes take D6 Corruption Hits for letting him get killed."
   }
  ]
 },
 "65a": {
  "title": "Investigate the bog and the lights",
  "parts": [
   {
    "text": "Stop all movement for the day. As you move closer towards the swamp the sky begins to dim well before it should and still the glowing balls of light continue on with their dancing. You must’ve gotten their attention because all of a sudden they swarm around the group. The interplay of lights is... quite mesmerizing."
   },
   {
    "text": "Spirit 5+"
   },
   {
    "text": "Gain 50 XP. Those that fail the Spirit test will become entranced by the swirling bog lights and suddenly begin to attack their comrades! Each Hero affected will make D3 Attacks (Range or Melee) against a Random Hero in the group (yes, may even attack themselves) before they are subdued. Eventually the glowing orbs seem to have had enough and fly off. Somehow though, the strange lights have drawn off some of the Darkness from the Heroes. Each Hero loses D3 Corruption points."
   }
  ]
 },
 "66a": {
  "title": "Continue on your way",
  "parts": [
   {
    "text": "Gain 10 XP. Obviously someone is foolin’ with you or some stupid bandidos will try to ambush you. You kick over the sign, knowing better than to fall for damn, stupid Outlaw traps."
   }
  ]
 },
 "67a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "You ride your horses right into the midst of the Ranchers, distracting their attention away from the Indian Brave, demanding they leave him be. They draw their weapons and you draw yours. Every Hero rolls a D6, if anyone rolls a 1, then someone’s weapon has accidentally gone off and started up a pitched battle. Each Hero takes D8 Hits before eventually chasing off the Ranchers. Otherwise if no one rolls a 1, then the Ranchers eventually back down and leave without incident, not wanting to get into a brawl over an Indian."
   },
   {
    "text": "Despite your actions, the Indian doesn’t have much time left, but at least he can die amongst kindly faces. Each Hero that has it must give up 1 Herb Token to ease the Indian’s pain. He dies quietly, a blessing on his lips. You give him a proper burial. Each Hero gains 50 XP and recovers 1 Grit."
   }
  ]
 },
 "68a": {
  "title": "Chase after the child",
  "parts": [
   {
    "text": "Gain 25 XP. You give chase after the child, not knowing exactly what you’ll do with him when you catch him, but then... The child runs headlong off the side of a cliff. A Random Hero may make an Agility 6+ roll to save the child’s life. If you save the child’s life, he still thinks you’re trying to hurt him and he escapes. Each non-Tribal Hero gains the keyword ‘Paleface’ if they didn’t already have it and loses the keyword ‘Kemosabe’ if they have that. If you fail the skill check or decide to let the child fall, he plummets to his death. It was a terrible end for the child, but at least now no one will think ill of you. Each Hero gains D6 Corruption points."
   }
  ]
 },
 "69a": {
  "title": "Outlaw",
  "parts": [
   {
    "text": "Gain 25 XP. While the whole group is distracted with the initial robbery, you come in and hold up the Scafford Gang and are able to make off with not only the Scafford Gang’s wallets, but the wallets and purses of the stagecoach passengers. The Posse gains D6x$100 in gold and each Hero rolls a D6. On a roll of 5 or 6, that Hero has gained 1 Gear. However, each Hero that doesn’t have the keyword ‘Outlaw’ also takes D3 Corruption Hits from, of course, not doing the right thing."
   }
  ]
 },
 "70a": {
  "title": "Knock over the totem shrine",
  "parts": [
   {
    "text": "Gain 50 XP. As you kick over the hideous totem, as any sensible god-fearing folk would’ve done in your place, the sky suddenly darkens and thunder clouds begin to form. Without warning a torrent of frogs comes raining down on you. And just as quickly as it formed up, the storm moves on, but the sky stays dark and cloudy for the rest of the day. Not a good sign at all. The next time you begin an Adventure, immediately add a Growing Dread card to the stack."
   }
  ]
 },
 "71a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Choose: Stop the Indian Gain 25 XP. The Indian savage has bad intentions for this woman and must be stopped from harming this woman further! Any Hero or combination of Heroes must make 3 Range attacks. If at least 2 of the attacks hit, the Indian is killed, but if any 1’s are rolled, the woman is also killed. Regardless, if the Indian is stopped then each Hero gains an additional 25 XP and 1 Gear. If the woman is brought to the nearest Town within a week (7 days) the Heroes also receive D6x$50 from her grateful husband."
   },
   {
    "text": "If the Indian is not killed, then he escapes and each Hero in the Posse gains the keyword ‘Paleface’."
   },
   {
    "text": "Offer to help the woman Gain 25 XP. The woman obviously needs help and if the Heroes collectively give up D6 Herb Tokens (or D6x$100 if Herbs are unavailable), the Indian thanks you for your assistance and tells the group he is bringing the woman to a local Shaman to be cared for. Each Hero gains an additional 25 XP and gains the keyword ‘Kemosabe’."
   },
   {
    "text": "Leave them be Gain 10 XP. Obviously this is something completely out of your league and it’s best if you didn’t get involved in whatever the hell it is that’s happening here. You turn your head and forget that you ever saw whatever it was that you thought you saw."
   }
  ]
 },
 "72a": {
  "title": "Investigate the stones",
  "parts": [
   {
    "text": "Gain 25 XP and stop all movement for the day. The Heroes pass between the two stones, and they are immediately transported to a random Other World! The Heroes begin on the Other World entrance tile. They must find 1 Clue icon and return to the Other World entrance tile in order to get back to Earth. Exploration Tokens with Gates count as Doors instead. Failure will result in the players immediately going on to an Escape Mission [Basic:5] at a Random Mine."
   }
  ]
 },
 "73a": {
  "title": "Ride over the moss",
  "parts": [
   {
    "text": "Gain 50 XP. As the group rides over the spongy moss you don’t notice anything at first and you seem to clear the moss without incident. However, as you travel along, you see red streaks all over your horses’ legs. At first you think it’s just some staining from the moss, but then all of sudden your horses legs begin to snap like twigs. Any horses you had with you go down hard and bleed to death as their legs have become brittle and break from the ride. All of your horses have died. Any Heroes that were on foot lose any Foot Gear that they may have had."
   }
  ]
 },
 "74a": {
  "title": "Enter the crypts",
  "parts": [
   {
    "text": "Immediately begin an Exploration Mission [Basic:2]."
   }
  ]
 },
 "75a": {
  "title": "Leave the Drifter be and keep moving",
  "parts": [
   {
    "text": "Gain 10 XP. In this day and age, it’s best to leave some folks be, especially them that wants to be left alone."
   }
  ]
 },
 "76a": {
  "title": "Neutral",
  "parts": [
   {
    "text": "Choose: Help the Settlers Gain 25 XP and each Hero gains the keyword ‘Paleface’."
   },
   {
    "text": "You’re able to ambush the Indian raiding party while they’re distracted with the settlers. Each Hero make 5 Attacks (Range or Melee). If the party as a whole successfully hits with 50% or more with their attacks, then most of the settlers are able to survive the attack and the Indians are driven off. They thank you for your help in dealing with those savages and as a token of their esteem offer what supplies they can spare: each Hero gains a Side Bag Token of their choice and an additional 50 XP."
   },
   {
    "text": "If less than 50% of the groups’ hits connect on the Indian raiders, the settlers are not only decimated, but the Indians are also able to get the advantage on the group and runs the Posse off before disappearing back into the wilderness. Each Hero takes D6 Hits and loses 1 Gear or Artifact worth at least $150 in their mad dash to escape the Indian raiders."
   },
   {
    "text": "Keep your distance Gain 25 XP. You watch as the Indians kill off many of the settlers and drive the rest back the way they came. After the Indian raiders have left, you look and find some supplies that the Indians seemed to have missed that were left by the fleeing settlers. Each Hero draws 1 Loot card and takes D6 Corruption Hits at the realization that they stood by and did nothing as innocents were harmed."
   }
  ]
 },
 "77a": {
  "title": "Paleface",
  "parts": [
   {
    "text": "Gain 25 XP. These Injuns are up to no-good and can’t be trusted to get any closer. You draw your weapons and point them at the Braves. You tell them to keep their distance, but they either don’t understand English or the weapons you drew have them on edge because they immediately start aiming their own weapons at you."
   },
   {
    "text": "Without discussion or reading ahead, each Hero secretly chooses an action with a D6 (Odd = Start shooting, Even = Put your weapons away):"
   },
   {
    "text": "Odd - Start shooting. If 50% or more of the Posse chooses this option then you make short work of the Indian Braves. Each Hero that chose this gains 50 XP and draws 1 Loot card from what they’re able to recover off the Indians’ bodies."
   },
   {
    "text": "If less than 50% of the Posse, but at least one Hero chose this option, then there is a brief battle. The Indian Braves manage to beat you back and escape. As a result, every other Hero that chose Odd takes D6 Hits. Anyone that chose Even gains an additional 25 XP but anyone in the group with the keyword ‘Kemosabe’ loses that keyword and everyone in the group that doesn’t have the keyword ‘Tribal’ gains the keyword ‘Paleface’."
   },
   {
    "text": "Even - Put your weapons away. You cautiously holster your weapon as a token of goodwill. If everyone in the group chose this option then the situation is defused and you’re able to talk things over with the Indians before they head off. Each Hero that has the keyword ‘Paleface’ loses that keyword and everyone in the group gains 25 XP."
   }
  ]
 },
 "78a": {
  "title": "Keep on moving",
  "parts": [
   {
    "text": "Gain 10 XP. Fearing that any interaction you might have with this foul shrine will have some harmful effect, you decide it best to move on and let braver souls than you take their chances with that accursed thing."
   }
  ]
 },
 "79a": {
  "title": "Attempt to help",
  "parts": [
   {
    "text": "Each Hero that can, gives an Herb Side Bag Token and rolls D6. On a roll of 1, that player becomes infected and gains the ‘Diseased’ keyword until able to get healed at a Doc’s Office (use Heal Corruption action, but no Corruption is removed) or use an Herb Token on themselves (ignore it’s normal effect, but remove the ‘Diseased’ keyword). While afflicted with the ‘Diseased’ keyword, players are at -D6 to Max Health and Max Sanity. Regardless, the Indians thank you for your help in curing them of their sickness. Each Hero that gave the Indians an Herb Token gain 50 XP and non-Tribal Heroes lose the keyword ‘Paleface’ if they have it and gain the keyword ‘Kemosabe’."
   }
  ]
 },
 "80a": {
  "title": "Outlaw",
  "parts": [
   {
    "text": "As the Bandidos surround your group, the leader among them recognizes one of the Outlaws in your Posse and calls off the attack at the last minute. Instead they share some whiskey with the group and reminisce about adventures and scams from days long gone. Each Hero gains 25 XP and gets 1 Whiskey Side Bag Token."
   }
  ]
 },
 "81a": {
  "title": "Go investigate the crater",
  "parts": [
   {
    "text": "Gain 25 XP. All around the area of the explosion is utter devastation, something with alot of force came crashing down into the earth. At the epicenter of all that destruction the Posse finds a pitch black sphere of a rough, glowing rock billowing steam. After some time the glowing begins to fade and the rock cools down enough that you can touch it. As you touch the rock, it cracks in two, revealing a glittering diamond at its center! The diamond glows bright as the sun, temporarily blinding the group and then is gone from existence. The party has gained 1 extra Revive token on their next Adventure."
   }
  ]
 },
 "82a": {
  "title": "Continue on your way",
  "parts": [
   {
    "text": "Gain 10 XP. You can’t be stopping every random stranger you happen to come across in your travels. There’s probably a perfectly rational explanation for why this man would have other peoples’ horses, you tell yourself as the man makes a hurried exit around the bend. In a world filled with supernatural horrors intent on our destruction, how can you fault a man for doing what he has to do to survive? Perhaps law & order will slide a little around Brimstone, you’re too focused on absolute evil to worry about day-to-day petty crime."
   }
  ]
 },
 "83a": {
  "title": "Search through the massacre",
  "parts": [
   {
    "text": "Strength 5+ or Spirit 5+"
   },
   {
    "text": "If failed, lose 1 Max Sanity permanently. If passed, roll a D6 to see what is found: 1-4 Gear - You find something useful. Draw a Gear card, these folks won’t have much use for these things now. 5 Artifact - The creatures were probably looking for this artifact! Draw a Mine Artifact card. 6 Survivor! - You find a survivor amongst the carnage. If you visit a Doc’s Office within the next 3 days, gain +1 Max Grit for your efforts."
   }
  ]
 },
 "84a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "The sentry nods as the Heroes pass by into the Trading Post. The group may buy items as if they were at a Frontier Outpost (do not roll for Location event). Prices are $50 cheaper than normal for anyone with the keywords ‘Kemosabe’ or ‘Tribal’. A non-Tribal Hero may make a Cunning 5+ roll to attempt to get an item for $100 cheaper instead, but if they fail they either lose the keyword ‘Kemosabe’ if they have it or they gain the keyword ‘Paleface’ if they do have ‘Kemosabe’ as a keyword."
   }
  ]
 },
 "85a": {
  "title": "Buckle down",
  "parts": [
   {
    "text": "Strength 5+"
   },
   {
    "text": "Gain 25 XP. If successful, a Hero takes D6 Hits. If failed, a Hero suffers D6 Wounds and loses a random Side Bag Token. If a character rolls any 1’s on their test, they lose a random Gear item for each 1 that is rolled."
   }
  ]
 },
 "86a": {
  "title": "Read through the tome",
  "parts": [
   {
    "text": "Gain 50 XP and roll once on the Madness Chart for a random insanity. From now on as long as you have that Madness, you will not die if you pick the same Mutation twice on the Mutation Chart. You lose this benefit if the Madness is ever cured. You begin to see the sign everywhere about you, in all things. The Yellow Sign permeates the universe and beckons to all. The King approaches, the stage is set, the curtain rises, the play is commencing and you are but an actor on the stage. The Sign... The Sign is Yellow and it shall guide us to He Who Shall Not Be Named and his herald on this Earth, The King in Yellow."
   }
  ]
 },
 "87a": {
  "title": "Investigate the shack",
  "parts": [
   {
    "text": "Luck 5+"
   },
   {
    "text": "Gain 25 XP. The group cautiously prods around the abandoned shack and find the insides in a state of disarray. Whoever lived here has been gone a long while, but they may have left something behind. Each Hero that fails the Luck test finds D6x$10, however if a Hero rolls any 1’s on the Luck test they find nothing instead. Each Hero that is successful draws 1 Gear card."
   }
  ]
 },
 "88a": {
  "title": "Cross over without the bridge",
  "parts": [
   {
    "text": "Gain 10 XP. You feel a might silly crossing over a creek and not using a perfectly good bridge like that over there, but then again, you can never be too careful."
   }
  ]
 },
 "89a": {
  "title": "The Puzzle Box",
  "parts": [
   {
    "text": "Roll once on the following table: 1 Attack - Draw a High level Threat. 2-3 A portal to another dimension opens up and the Heroes are pulled into a Random Other World! To escape, begin a Mission on the Other World Entrance Map Tile (no special rules), the Posse must locate two Clue icons. 4-6 When solved the puzzle box plays a quick tune as if it were a self-playing piano."
   }
  ]
 },
 "90a": {
  "title": "Enter the underground cavern",
  "parts": [
   {
    "text": "Gain 25 XP. The Heroes enter the underground cavern and find something else has already made its home here... The group must fight a Medium level threat! Use a Mine Entrance Map Tile and another single room tile with no exits for the encounter. Success results in 1 extra Loot card per Hero (in addition to the normal Loot gained from the threat card). Failure results in each Hero losing 1 Grit."
   }
  ]
 },
 "91a": {
  "title": "Kemosabe/ Tribal",
  "parts": [
   {
    "text": "Gain 25 XP and choose: Assist the Indians Seeing that these settlers have entered into known Indian territory, you have no choice but to come to the Indian’s aid. Your combined forces make short work of the lightly defended settlers and you have your pick of the settler’s belongings, each Hero draws 3 Loot cards. However, word of your treachery reaches the nearest Town (or Towns if multiple exist at the same distance) and they will not accept you in their midst anymore. Each Hero gains the ‘Traitor’ keyword and each time your Posse is in that Town’s hex or any of their surrounding hexes, you take D6 Hits from townsfolk attempting to chase you off. You may not enter that Town or any of its Locations again (though the Town is not Destroyed yet)."
   },
   {
    "text": "Stop the attack These settlers accidentally entered into Indian territory and meant no harm, you have to help these people out! You put yourself between the Indian defenders and the settlers to stop the bloodshed. Unfortunately, you take some friendly fire and each Hero suffers D6 Wounds. Each Hero must make a Cunning 5+ test to persuade the Indians that this was a misunderstanding. If 50% or more of the Heroes are successful in their test, the Indians see the truth in your words and agree to let the settlers go on their way. If less than 50% of the group are successful, then the Indians reluctantly agree to let the settlers go, but also see you as traitors to the tribe. Any Hero with the keyword ‘Kemosabe’ loses that keyword. Each Hero recovers 1 Grit and gains an 25 XP for stopping the attack."
   }
  ]
 },
 "92a": {
  "title": "Turn away",
  "parts": [
   {
    "text": "Gain 10 XP. As you turn your back on the raging inferno, you feel a heavy weight settle on your shoulders that haunts you til the day you die. Your thoughts frequently return to this day when you turned away and did nothing, thinking what might have been had you not been such a coward. Take D6 Corruption Hits."
   }
  ]
 },
 "93a": {
  "title": "Pass on by",
  "parts": [
   {
    "text": "Gain 10 XP. The sights and smell of the horrific scene are too much for you to endure, you would just as soon let braver men search through that carnage."
   }
  ]
 },
 "94a": {
  "title": "The Lovers",
  "parts": [
   {
    "text": "Upon arrival at the town, roll D6. The group finds out that: 1-3 Unfortunately the woman’s love died some time ago and there is nothing for her here except heartache. Each Hero gains D6x50 XP. 4-6 Unfortunately the woman’s love died some time ago, but willed a sizable portion of his estate to her, though no amount of money will ever replace the emptiness in her soul. Each Hero gains 50 XP and D6x$50."
   }
  ]
 },
 "95a": {
  "title": "Follow the sign",
  "parts": [
   {
    "text": "Gain 25 XP and stop all movement for the day. You follow the sign and enter into a hidden valley you never knew existed. The people there are warm and welcoming and literally glow with auras. Each Hero may visit any one Town Location they want to at this secret town without rolling on the Location event chart. After that, you are compelled to leave this magical place, only to discover that the entrance to the town has completely disappeared, along with any trace of the sign that lead you here."
   }
  ]
 },
 "96a": {
  "title": "Lawful",
  "parts": [
   {
    "text": "Each Hero is surrounded by 6 bandidos and must fight them off. Each Hero rolls a D6 to see how many are defeated. For every bandido defeated, gain 10 XP. For each 3 bandidos that aren’t defeat, lose $50, D3 Dark Stone, or 1 Gear or Artifact (your choice)."
   }
  ]
 },
 "97a": {
  "title": "Make an offering to the shrine",
  "parts": [
   {
    "text": "Gain 25 XP. You don’t know what compels you, but you make a slashing cut on your hand and let the blood flow from your hand into the open mouth of one of the figures on the totem shrine. As your life blood flows out from your palm a terrible coldness grips you from the inside and makes you feel so completely small and insignificant in a vast and terrifying universe. You get the feeling that if you actually understood the true nature behind this totem shrine it would drive you mad, but at the same time you feel as if some horrible thing has granted you a terrible boon. Each Hero takes D6 Wounds, but the next time you are on an Adventure, you may draw two Darkness cards each time you are required to and select which one you wish to have an effect, discard the other. This effect ends after the next Adventure."
   }
  ]
 },
 "98a": {
  "title": "Ignore the head and keep on moving",
  "parts": [
   {
    "text": "Gain 10 XP. As you mosey on past the great head, you think you hear the whirring of gears and the chittering of insects, but you’re obviously just hearing things... aren’t you?"
   }
  ]
 },
 "99a": {
  "title": "Refuse the deal",
  "parts": [
   {
    "text": "Spirit 5+ or Cunning 6+"
   },
   {
    "text": "If failed, gain D6+1 Corruption Points, ignoring Willpower. John Moulton vanishes in a puff of fire and brimstone, cursing your name in demonic tongues."
   }
  ]
 }
};
