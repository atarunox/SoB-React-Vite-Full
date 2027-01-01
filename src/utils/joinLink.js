// The link and QR code that bring a player's phone into a shared campaign.
import { activeKey, campaignStorage, original, prefixFor } from './campaignStorage.js';

export const joinId = (search) => { const id = new URLSearchParams(search).get('join'); return id === original.id || /^shared-[a-f0-9]{32}$/.test(id || '') ? id : null; };
export const joinUrl = (id, origin = globalThis.location.origin) => `${origin}/?join=${id}`;
/** Other phones cannot open this computer's own "localhost". */
export const onlyHere = (host = globalThis.location.hostname) => /^(?:localhost|127\.|\[?::1)/.test(host);

// A phone that has never played: no hero, no campaign, and it has not been asked before.
const SEEN = 'sob:joinSeen', DEVICE = 'sob:deviceMode', CHOOSING = 'sob:choosing';
export const firstVisit = (store = globalThis.localStorage) => ![SEEN, activeKey, 'activeHeroId'].some((k) => store.getItem(k)) && store.getItem(DEVICE) !== 'DM';
export const markSeen = (store = globalThis.localStorage) => store.setItem(SEEN, '1');

/** Before the switch: a new phone is a player's phone, and it asks which hero instead of taking the first one. */
export function prepareJoin(id, store = globalThis.localStorage) {
  markSeen(store);
  if (!store.getItem(DEVICE)) store.setItem(DEVICE, 'Player');
  if (!store.getItem(prefixFor(id) + 'activeHeroId')) store.setItem(prefixFor(id) + CHOOSING, '1');
}
export const choosingHero = () => campaignStorage.getItem(CHOOSING) === '1';
export const choseHero = () => campaignStorage.removeItem(CHOOSING);

// The DM sees the invitation once, after the new campaign has opened.
const INVITE = 'sob:invite';
export const inviteLater = (id) => globalThis.sessionStorage.setItem(INVITE, id);
export const inviteDue = (id) => globalThis.sessionStorage.getItem(INVITE) === id;
export const inviteDone = () => globalThis.sessionStorage.removeItem(INVITE);
