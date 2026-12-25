export const layoutKey = 'sob:dashboard-layout:v1';
export const defaults = {
  combat:['Combat','Melee','Ranged','Defense','Armor','Initiative','Willpower','Spirit Armor','Move'],
  skills:['Agility','Cunning','Spirit','Strength','Lore','Luck'],
  hidden:[],
};

export function normalizeLayout(value) {
  const valid = (list,allowed) => Array.isArray(list) ? list.filter(label=>allowed.includes(label)) : [];
  const ordered = key => [...new Set([...valid(value?.[key],defaults[key]),...defaults[key]])];
  return {
    combat:ordered('combat'), skills:ordered('skills'),
    hidden:valid(value?.hidden,[...defaults.combat,...defaults.skills,'Special']),
  };
}

export function readLayout() {
  try { return normalizeLayout(JSON.parse(localStorage.getItem(layoutKey))); }
  catch { return defaults; }
}

export function moveStat(list,from,to) {
  if (from===to || from<0 || to<0 || to>=list.length || from>=list.length) return list;
  const next = [...list];
  next.splice(to,0,...next.splice(from,1));
  return next;
}

// The stored movement stat is a modifier. Never feed this string back into calculations.
export function movement(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return n ? 'D6' + (n>0 ? '+' : '') + n : 'D6';
}
