/** Cards left in a deck, by id. A card the deck holds twice can come up twice. */
export class DrawPile {
  constructor(ids, copies = () => 1) { this.copies = copies; this.left = new Map([...ids].map((id) => [id, copies(id)])); }
  ids(keep = () => true) { return [...this.left].flatMap(([id, n]) => (keep(id) ? Array(n).fill(id) : [])); }
  get size() { return this.ids().length; }
  take(id) {
    const n = this.left.get(id) || 0;
    if (n) this.left.set(id, n - 1);
    return n > 0;
  }
  /** A card this deck never held does not join it. */
  put(id) { if (this.left.has(id)) this.left.set(id, Math.min(this.copies(id), (this.left.get(id) || 0) + 1)); }
  draw(random = Math.random) {
    const ids = this.ids(), id = ids[Math.floor(random() * ids.length)];
    if (id == null) return null;
    this.take(id);
    return id;
  }
}
