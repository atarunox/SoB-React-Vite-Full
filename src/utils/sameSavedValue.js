// Firestore can return map fields in a different order on each device.
// Array order is meaningful, object insertion order is not.
export function sameSavedValue(a,b) {
  if (Object.is(a,b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(k=>Object.hasOwn(b,k) && sameSavedValue(a[k],b[k]));
}
