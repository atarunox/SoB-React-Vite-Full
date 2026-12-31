import { STRIKE_CLASS_CARDS } from '../data/strikeTeam.js';
import { HERO_DECKS } from '../data/heroDecks.js';
import { setupFor, gifts, patrons } from '../data/packPages.js';

// The preview stored physical choices by name and Gifts by scan position.
// Never overwrite a newer deck or re-grant a card after a discard.
export function packUpgrade(hero) {
  const faction=hero?.selectedFaction;
  if (faction && !faction.id?.startsWith('strike_')) {
    const role=Object.keys(STRIKE_CLASS_CARDS).find(n=>n.replace(/\s/g,'')===hero.heroClass?.replace(/\s/g,''));
    const printed=STRIKE_CLASS_CARDS[role]?.factions.find(f=>f.name===faction.name);
    if (printed) return {selectedFaction:printed};
  }
  const p=hero?.pack;
  if (!p?.choice || !setupFor(hero.heroClass) || hero.deckCards?.length || hero.deckDraw) return null;
  const greek=patrons.includes(p.choice);
  const decks=greek?['patron','nemesis']:['heraldry','quest'];
  const deckCards=[];
  function add(deck,name,from,extra={}) {
    const card=HERO_DECKS[deck]?.cards.find(c=>c.name===name && !deckCards.some(d=>d.deck===deck && d.id===c.id));
    if(!card) return false;
    deckCards.push({uid:'pack-'+from,deck,id:card.id,from,...extra});
    return true;
  }
  if (!add(decks[0],p.choice,'start:0') ||
      !add(decks[1],p.other,'start:1', !greek && p.markers?{marks:p.markers}:{})) return null;
  if(greek) for(const [i,n] of (p.hand||[]).entries()){
    const title=gifts[patrons.indexOf(p.choice)][n];
    if(!add('gift'+deckCards[0].id,title==='Water’s Vengeance'?"Kraken's Vengeance":title,i?'gift:extra':'gift:0')) return null;
  }
  return {deckCards,pack:null};
}
