// Photos players take of their own cards. They stay on this phone: too big for the shared save.
const open = () => new Promise((yes, no) => {
  const req = indexedDB.open('sob-card-photos', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('photos');
  req.onsuccess = () => yes(req.result); req.onerror = () => no(req.error);
});
const run = async (mode, act) => {
  const db = await open();
  try { return await new Promise((yes, no) => { const req = act(db.transaction('photos', mode).objectStore('photos')); req.onsuccess = () => yes(req.result); req.onerror = () => no(req.error); }); } finally { db.close(); }
};
/** One photo for each card, so the next Hero who gets it has it too. */
export const photoKey = (card) => `${card.deck}/${String(card.name).trim().toLowerCase()}`;
export const readPhoto = (key) => run('readonly', (s) => s.get(key)).catch(() => null);
export const savePhoto = (key, data) => run('readwrite', (s) => s.put(data, key));
export async function shrinkPhoto(file, width = 700) {
  const img = await createImageBitmap(file), scale = Math.min(1, width / Math.min(img.width, img.height)), canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}
