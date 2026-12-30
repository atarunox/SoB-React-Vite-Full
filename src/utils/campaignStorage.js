// Pin the save slot for this page's lifetime, including late async writes.
// A switch starts a new page so listeners and in-memory combat state never mix.
export const activeKey='sob:campaign:current';
export const slotKey=id=>'sob:campaign:slot:'+id;
export const original={id:'original',name:'Original campaign'};
export function validSlot(s) {
  return typeof s?.name==='string' && s.name.length<=48 && !!s.name.trim() && typeof s.local==='boolean' &&
    typeof s.id==='string' && /^(local|shared)-[a-f0-9]{32}$/.test(s.id) &&
    s.id.startsWith(s.local?'local-':'shared-');
}
function current() {
  try {
    const entry=JSON.parse(globalThis.localStorage.getItem(activeKey));
    if (validSlot(entry)) return entry;
  } catch { /* new browser or storage unavailable */ }
  return original;
}
export const campaign=current();
export const named=campaign.id!==original.id;
export const prefixFor=id=>id===original.id?'':'sob:game:'+id+':';
const prefix=prefixFor(campaign.id);
const device=new Set(['sob:deviceMode','sob:side']);
const scoped=key=>device.has(key)?key:prefix+key;
export const campaignStorage={
  getItem:key=>globalThis.localStorage.getItem(scoped(key)),
  setItem:(key,value)=>globalThis.localStorage.setItem(scoped(key),value),
  removeItem:key=>globalThis.localStorage.removeItem(scoped(key)),
  keys:()=>Object.keys(globalThis.localStorage).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length))
};
