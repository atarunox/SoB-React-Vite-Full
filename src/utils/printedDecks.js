// Keep saved scans editable in the library. Suppress matching copies only at draw time.
const key = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
export function worldTag(world) {
  return ({targaplateau:'Targa',cavernsofcynder:'Cynder',swampsofjargono:'Jargono',trederraundergroundtunnels:'Trederra'})[key(world)] || world;
}
export function additionalCards(deck, saved) {
  const seen = new Map();
  function add(c) {
    const title = key(c.name || c.title);
    if (!title) return true;
    const variants = seen.get(title) || [];
    if (variants.some(v => v.id && v.id === c.id ||
      ((v.value == null || c.value == null || Number(v.value) === Number(c.value)) &&
       (!v.source || !c.source || key(v.source) === key(c.source))))) return false;
    variants.push(c);
    seen.set(title, variants);
    return true;
  }
  deck.forEach(add);
  return saved.filter(add);
}
export function withScans(deck, saved) {
  return [...deck,...additionalCards(deck,saved)];
}
