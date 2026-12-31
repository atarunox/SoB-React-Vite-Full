export const locations = ['Campfire','Command Post','Expedition Supplies','Field Hospital','War Depot'];
export const hazards = ['Attacked in the Night','Corrosive Storm','Toxic Gas Clouds','Living Darkness','Cannons in the Distance','National Pride'];
// A set of triples is one hazard. Roll all hazards even if a 1 ends the stay.
export function campNight(dice) {
  const doubles=hazards.map((_,i)=>i+1).filter(n=>dice.filter(d=>d===n).length>=2);
  return {dice,doubles,ended:dice.includes(1)||doubles.includes(2)};
}
export function campEdit(map,view,action) {
  const c=map.camp;
  if ((c?.rev||0)!==(view?.rev||0)) return null;
  const rev=(c?.rev||0)+1;
  const next=patch=>({...map,camp:{...c,...patch,rev}});
  if(action.type==='start') return !c||c.ended?next({night:0,event:0,last:null,visits:{},ended:false}):null;
  if(!c||c.ended) return null;
  if(action.type==='leave') return next({ended:true});
  if(action.type==='event' && !c.event && Number.isInteger(action.roll) && /^[1-6][1-6]$/.test(String(action.roll)))
    return next({event:action.roll});
  if(!c.event) return null;
  if(action.type==='visit' && action.hero && !c.visits[action.hero] && locations.includes(action.place))
    return next({visits:{...c.visits,[action.hero]:action.place}});
  if(action.type!=='night' || action.dice.length!==c.night+1 || action.dice.some(d=>!Number.isInteger(d)||d<1||d>6)) return null;
  const last=campNight(action.dice);
  return next({night:c.night+1+Number(last.doubles.includes(5)),last,ended:last.ended,event:0,visits:{}});
}
