import { nextSideBag } from './sideBag.js';
import { placeOf } from './positions.js';
import { scavenged, eagleEye } from './tileCards.js';
import { scavengePatch } from './tileLayout.js';

export function claimStartingBag(hero, mission, token) {
  if (!mission || hero.startingBagDue !== mission || hero.startingBagChoice) return null;
  const patch = {startingBagChoice: token || 'Already taken', startingBagDue:null};
  if (!token) return patch;
  const bag = nextSideBag(hero, token, token==='Javelin'?2:1);
  if (bag.items.reduce((n,i)=>n+Number(i.qty ?? 1),0)>bag.capacity) return null;
  return {...patch,sidebags:bag};
}

export function searchBlock(state, id, tile, party) {
  const previous = state['search:'+id];
  if (state.recordOnly) return 'The DM is recording the map.';
  if (!state.active || !tile || !placeOf(state,id).includes(tile)) return 'Choose a tile your hero is on.';
  if (previous?.mission===state.mission.id && previous.turn===state.turn) return 'Already searched this turn.';
  if (state.mission.pending && tile===state.mission.tiles.length && !state.mission.pending.card)
    return 'Reveal the exploration token first.';
  const {done,max}=scavenged(state,tile,party.length,eagleEye(party));
  return done>=max ? 'This tile is fully scavenged.' : '';
}

// Roll and draw once outside the transaction. Only the availability check repeats.
export function searchPatch(state, id, party, result) {
  const {mission,turn,tile,dice,cards}=result;
  if (state.mission?.id!==mission || turn!==state.turn || searchBlock(state,id,tile,party) ||
      !dice.length || dice.some(n=>!Number.isInteger(n) || n<1 || n>6) ||
      cards.length!==dice.filter(n=>n===6).length) throw Error('Search changed');
  return {
    ...(cards.length ? scavengePatch(state,tile,party.length,1,eagleEye(party)) : {}),
    ['search:'+id]:result,
  };
}
