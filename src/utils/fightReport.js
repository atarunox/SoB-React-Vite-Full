import {withVitals} from './heroVitals.js';
// Keep only the player's claimed cards, never the unrevealed pile.
export function lootReceipts(cards) {
  return cards.filter(c=>c.claimedBy).map(c=>({id:c.claimedBy,name:c.name,xp:Number(c.lootXp||0)}));
}

export function fightReport(field,hero,closed=false) {
  const id=hero.id || hero.localId;
  const cards=[...(field.distributed || []),...lootReceipts(field.loot)].filter(c=>c.id===id);
  const healed=field.healed[id];
  const h=withVitals(hero);
  const injured=h.currentHealth<h.maxHealth || h.currentSanity<h.maxSanity;
  return [
    field.rewards ? (field.rewards[id] || 0)+' combat XP' : 'XP pending',
    healed?.done ? '+'+healed.hp+' HP, +'+healed.sanity+' Sanity' :
      !injured ? 'Full health and sanity' : closed ? 'Healing skipped' : 'Healing pending',
    cards.length ? 'Loot: '+cards.map(c=>c.name+(c.xp?' (+'+c.xp+' XP)':'')).join(', ') :
      closed || (field.bonusDrawn && !field.loot.some(c=>!c.claimedBy)) ? 'No loot received' : 'Loot pending'
  ].join(' · ');
}
