// Read off the printed Upgrade Chart in Bryan's scans. Columns: Tricks of the Trade, Roll the Bones, Civilized, Card Shark.
const tree = [
  [
    { name: "Nimble Fingers", description: "New Gambling Trick.", bonus: "+1 Agility" },
    { name: "On a Roll", description: "Whenever you kill an Enemy, you may Recover 1 Fortune Token.", bonus: "+1 Move" },
    { name: "\"Well, I Say!\"", description: "Once per Adventure, you may Recover Fortune Tokens up to your Max.", bonus: "+1 Lore" },
    { name: "Play to Win", description: "Your Poker Face ability now gives a bonus D6+2 x $50 instead, but also gives you an extra Unwanted Attention marker.", bonus: "+1 Fortune" },
  ],
  [
    { name: "Tell", description: "For each To Hit roll of 1 an Enemy rolls when attacking you, you may cancel one of its other successful To Hit rolls on you.", bonus: "+1 Fortune" },
    { name: "Box Cars", description: "Any time you roll a 6 for Willpower, Defense, or any Skill test, you may change any other single die of that test into a 6 as well.", bonus: "+1 Initiative" },
    { name: "Affectation", description: "At the start of each Adventure, draw a Random Personal Item to use until the end of that Adventure/Town Stay (this is in addition to your normal Personal Item)." },
    { name: "Cutthroat", description: "You add +1 Shot and +1 Damage to any Light Gun you use (such as a Hold-Out Pistol).", bonus: "+1 Max Grit" },
  ],
  [
    { name: "Old Hand", description: "New Gambling Trick.", bonus: "+1 Cunning" },
    { name: "Blow for Luck", description: "Once per turn, you may spend 1 Grit to Recover 1 Fortune or vice versa.", bonus: "+1 Fortune" },
    { name: "Fancy Pants", description: "You are +1 Sanity and +1 Health for each of the following Clothing Items you have equipped: Hat, Belt, Coat, Pants, Torso, Gloves, Boots. You may not stay at the Camp Site in Town." },
    { name: "Full House", description: "", bonus: "+1 Cunning and Defense 3+" },
  ],
  [
    { name: "Make Your Own Luck", description: "You start every Adventure with a Revive Token, usable only by you. Gain 25 XP any time you use it.", bonus: "+1 Luck" },
    { name: "Let It Ride", description: "Any time you roll 4 or more dice together, you may choose any number of those dice to Re-roll once. These dice do not count as having been Re-rolled." },
    { name: "Entourage", description: "You only need to pay 50% of the base Cost to Hire for any Allies hired. All Items and Tokens in Town cost you 20% less (rounding up to the nearest $5).", bonus: "+1 Fortune" },
    { name: "Aces High", description: "If your Cunning is higher than an Enemy's Initiative, you are +1 on your To Hit rolls assigned to that Enemy (6+ is a Critical Hit)." },
  ],
];
export default tree;
