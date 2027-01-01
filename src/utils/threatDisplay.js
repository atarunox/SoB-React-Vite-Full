// Read the fight, never the deck. Split groups (e.g. Rival Specialties)
// use separate combat records but need just one pile of identical models.
export function threatDisplay(groups = []) {
  const batches = new Map();
  for (const group of groups) {
    const card = group.threatCard;
    if (!card?.name) continue;
    const id = String(group.id).replace(/-grp\d+$/, '');
    if (!batches.has(id)) {
      const draws = card.draws?.length ? card.draws : [{...card, notes:[card.effect]}];
      batches.set(id, {id, total:0, cards:draws.map(draw => ({
        ...draw, models:[], reminders:new Set([draw.rules,...(draw.notes || [])].filter(Boolean))
      }))});
    }
    const batch = batches.get(id);
    const face = batch.cards[group.drawIndex] || batch.cards[0];
    for (const text of group.threatNotes || []) if (text) face.reminders.add(text);
    const model = face.models.find(m => m.name === group.name);
    if (model) model.count += group.count;
    else {
      const size = group.baseStats?.Size || group.baseStats?.size;
      const sheet = card.enemies?.find(line=>line.name===group.name && (line.drawIndex || 0)===(group.drawIndex || 0))?.sheet;
      const alternate = sheet && sheet.replace(/s$/,'')!==group.name.replace(/s$/,'');
      face.models.push({name:group.name, count:group.count,
        ...(typeof size==='string' && {size}), ...(alternate && {sheet})});
    }
    batch.total += group.count;
  }
  return [...batches.values()].reverse();
}
