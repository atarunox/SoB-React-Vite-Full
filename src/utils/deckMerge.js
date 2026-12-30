// Treat a draw plus its hand change as one operation, even on Firestore retries.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(ok){
  if(!ok)throw Error('Another device changed this deck. Check the latest draw and any item awarded before retrying.');
}
export function mergeDecks(remote,before,after){
  const result={...remote};
  for(const key of Object.keys(after)){
    if(same(before[key],after[key]))continue;
    if(key==='drawers'){
      const latest={...remote.drawers};
      for(const [id,value] of Object.entries(after.drawers)){
        if(same(before.drawers?.[id],value))continue;
        check(same(latest[id],before.drawers?.[id]));
        latest[id]=value;
      }
      result.drawers=latest;
    }else if(key==='dmHand'){
      const index=list=>new Map(list.map(c=>[c._handId,c]));
      const old=index(before[key]), next=index(after[key]), latest=index(remote[key]||[]);
      for(const id of new Set([...old.keys(),...next.keys()])){
        if(same(old.get(id),next.get(id)))continue;
        check(same(old.get(id),latest.get(id)));
        if(next.has(id))latest.set(id,next.get(id));else latest.delete(id);
      }
      result[key]=[...latest.values()];
    }else{
      check(remote[key]===undefined || same(remote[key],before[key]));
      result[key]=after[key];
    }
  }
  return result;
}
export function mergePiles(remote,before,after){
  const result={...remote};
  for(const [key,items] of Object.entries(after)){
    const index=list=>new Map(key==='pack'?list.map(id=>[id,1]):list);
    const old=index(before[key]||[]), next=index(items), latest=index(remote[key]||[]);
    for(const id of new Set([...old.keys(),...next.keys()])){
      if(old.get(id)===next.get(id))continue;
      check(old.get(id)===latest.get(id));
      if(next.has(id))latest.set(id,next.get(id));else latest.delete(id);
    }
    result[key]=key==='pack'?[...latest.keys()]:[...latest];
  }
  return result;
}
