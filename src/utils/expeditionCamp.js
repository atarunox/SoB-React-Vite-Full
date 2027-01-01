// Dice come from the caller, so a Firestore retry cannot change the result.
export const camps = {
  viking: { rules:242, events:166, shops:[232,234,240,243,245],
    hazards:['Attacked in the Night','Ice Storm','Void Lights','Ghostly Apparitions','Howling of Wolves','A Sign from the Gods'] },
  conquistador: { rules:227, events:209, shops:[217,219,221,228,230],
    hazards:['Attacked in the Night','Tropical Storm','Spreading Sickness','Living Darkness','Roar in the Distance','Faith in the Mission'] }
};
export const eventPage = (kind,roll) => camps[kind].events + (roll<=14?0:roll<=36?1:roll<=55?2:3);
export const spaces = ['000','00','0','1','2','3','4','5','6','7','X'];
export function campAction(kind, seen, current, action) {
  const config = camps[kind];
  if (!config || seen?.id !== current?.id || seen?.day !== current?.day || seen?.phase !== current?.phase) return null;
  const {type,dice=[],shop,hero,id} = action;
  if (type === 'start' && id && (!current || current.phase==='ended'))
    return {id,day:1,space:2,phase:'event',visits:{},damage:{},wrecks:current?.wrecks || []};
  if (!current || current.phase==='ended' || dice.some(d=>!Number.isInteger(d)||d<1||d>6)) return null;
  const {phase,space,visits,damage,wrecks} = current;
  if (type==='event' && phase==='event' && dice.length===2)
    return {...current,event:dice[0]*10+dice[1],phase:'visits'};
  if (type==='visit' && phase==='visits' && hero && !visits[hero] && config.shops.includes(shop) && !wrecks.includes(shop))
    return {...current,visits:{...visits,[hero]:shop}};
  if (type==='damage' && phase==='visits' && config.shops.includes(shop) && !wrecks.includes(shop) && dice.length===1 && seen.damage[shop]===damage[shop]) {
    const n=(damage[shop]||0)+1;
    return {...current,damage:{...damage,[shop]:n},lastDamage:{shop,die:dice[0]},wrecks:dice[0]<=n?[...wrecks,shop]:wrecks};
  }
  if (type==='repair' && phase==='event' && current.day===1 && wrecks.includes(shop))
    return {...current,wrecks:wrecks.filter(n=>n!==shop)};
  if (type==='night' && phase==='visits' && dice.length===Math.max(0,space-1) && Object.keys(seen.visits).length===Object.keys(visits).length) {
    const hazards=config.hazards.filter((_,i)=>dice.filter(d=>d===i+1).length>=2);
    return {...current,space:space+1,night:{dice,hazards},phase:dice.includes(1)||space>=9?'ended':'night'};
  }
  if (type==='move' && [-1,1].includes(action.by) && space===seen.space && space+action.by>=0 && space+action.by<=10)
    return {...current,space:space+action.by,phase:space+action.by===10?'ended':phase};
  if (type==='next' && phase==='night') return {...current,phase:'event',day:current.day+1,event:null,visits:{},night:null};
  if (type==='end') return {...current,phase:'ended'};
  return null;
}
