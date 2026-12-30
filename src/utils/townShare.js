// The Town stay (day, Town Event track, closures, prices, events rolled) is worked out
// on one phone and saved there. This is how the other phones get it.
//
// The shared copy is flat: { 'day': '2', 'shopMods/saloon': '{…}', 'event/docsOffice': '{…}' }.
// A phone sends only the entries it changed, so two shops can be used at the same time.
const isMap = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** `town` is the saved Town state, `events` the Location Events rolled so far: { shopId: event }. */
export function flattenTown(town, events = {}) {
  const out = {};
  for (const [key, value] of Object.entries(town || {})) {
    if (value === undefined) continue;
    if (!isMap(value)) { out[key] = JSON.stringify(value); continue; }
    for (const [sub, v] of Object.entries(value)) if (v !== undefined) out[`${key}/${sub}`] = JSON.stringify(v);
  }
  for (const [shop, event] of Object.entries(events)) out[`event/${shop}`] = JSON.stringify(event);
  return out;
}

/** `blank` has the empty maps a Town state always needs. */
export function unflattenTown(flat, blank = {}) {
  const town = {}, events = {};
  for (const [key, value] of Object.entries(blank)) if (isMap(value) && !Object.keys(value).length) town[key] = {};
  for (const [path, json] of Object.entries(flat || {})) {
    const at = path.indexOf('/'), value = JSON.parse(json);
    if (at < 0) town[path] = value;
    else if (path.startsWith('event/')) events[path.slice(6)] = value;
    else (town[path.slice(0, at)] ??= {})[path.slice(at + 1)] = value;
  }
  return { town, events };
}

/** What this phone changed since `base`: { path: json, or null when removed }. */
export function townChanges(base, now) {
  const out = {};
  for (const [k, v] of Object.entries(now)) if (base[k] !== v) out[k] = v;
  for (const k of Object.keys(base)) if (!(k in now)) out[k] = null;
  return out;
}

const parse = (json) => (json == null ? null : JSON.parse(json));

/**
 * Apply one phone's changes to the shared copy. Null when there is nothing left to save.
 * `seen` is what that phone knew before its change.
 */
export function mergeTown(shared, changes, full, seen = {}) {
  const data = shared?.data;
  const arrival = parse(full.arrivalId);
  // Every phone starts the new stay when the Posse arrives. The first one counts.
  if ('startedAt' in changes) {
    const known = 'startedAt' in seen;
    if (data && (arrival ? shared.arrival === arrival : !known)) return null; // Already here, or a phone that is only just joining.
    return { data: { ...full }, arrival: arrival || shared?.arrival || null };
  }
  if (!data) return { data: { ...full }, arrival };
  const next = { ...data };
  let changed = false;
  for (const [path, value] of Object.entries(changes)) {
    // Two phones opened the same shop at once: the first roll stands.
    if (path.startsWith('event/') && !(path in seen) && data[path] && value && !parse(value).resolved) continue;
    if (value === null ? !(path in next) : next[path] === value) continue;
    if (value === null) delete next[path]; else next[path] = value;
    changed = true;
  }
  return changed ? { data: next, arrival: shared.arrival ?? null } : null;
}
