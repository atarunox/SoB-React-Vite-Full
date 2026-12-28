import './Rewards.css';
import './GiveItems.css';
import React, { useMemo, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { useScannedCards } from '../../hooks/useScannedCards';
import { useHouseRules } from '../../utils/houseRules';
import { tabsByShop } from '../../data/townLocations/tabsByShop.js';
import { shopDataById } from '../../data/shopDataByID';
import { KINDS, bagOf, belongings, gift, givePatch, itemCatalog, returnPatch, searchItems, takePatch, ungivePatch } from '../../utils/itemCatalog';
import CardPicture from '../CardPicture';
import { RichText } from '../../utils/richText.jsx';

const SHOPS = Object.entries(tabsByShop).map(([id, tabs]) => ({ name: shopDataById[id]?.name || id, items: (typeof tabs === 'function' ? tabs({}) : tabs).flatMap((t) => t.items) }));
const idOf = (h) => h.id || h.localId;
const nameOf = (h) => h?.name || h?.heroName || h?.heroClass || 'Hero';
const PAGE = 20;
const label = (e) => (e.token && e.token.amount > 1 ? `${e.token.amount} ${e.token.type} Tokens` : e.name);

function Row({ card, name, about, text, action, act, disabled }) {
  return <li className="give-row">
    <div className="give-line"><CardPicture item={card} /><span><strong>{name}</strong><small>{about}</small></span>
      <button type="button" className="btn btn-primary" aria-label={`${action} ${name}`} disabled={disabled} onClick={act}>{action}</button></div>
    {text.length > 0 && <details><summary>Card text</summary>{text.map((t, i) => <p key={i}><RichText text={t} /></p>)}</details>}
  </li>;
}

/** The DM gives any item in the app to a Hero, or takes one away. */
export default function DMGiveItems({ posse = [] }) {
  const { commitInventory } = usePosse();
  const deck = useDeckRegistry();
  const { hexEnabled } = useHouseRules();
  const gear = useScannedCards('gear'), artifact = useScannedCards('artifact');
  const catalog = useMemo(() => itemCatalog({ shops: SHOPS, scanned: { gear, artifact }, hexcrawl: hexEnabled }), [gear, artifact, hexEnabled]);
  const [picked, pick] = useState('');
  const [taking, setTaking] = useState(false);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [log, setLog] = useState([]);

  const everyone = picked === 'all' && !taking;
  const hero = posse.find((h) => idOf(h) === picked) || (everyone ? null : posse[0]);
  const targets = everyone ? posse : hero ? [hero] : [];
  const who = everyone ? 'every Hero' : nameOf(hero);
  const list = useMemo(() => (taking ? searchItems(belongings(hero), query) : searchItems(catalog, query, kind)), [taking, hero, query, kind, catalog]);
  const look = (change) => { change(); setShown(PAGE); setMessage(''); };

  async function commit(ids, patches, said, failed) {
    setBusy(true);
    const saved = await commitInventory(ids, (heroes) => { const out = heroes.map((h, i) => patches[i](h)); return out.every(Boolean) ? { heroes: out } : null; });
    setBusy(false);
    setMessage(saved ? said : failed);
    return saved;
  }
  async function give(e) {
    const ids = targets.map(idOf), gifts = targets.map(() => gift(e));
    if (!await commit(ids, gifts.map((g) => (h) => givePatch(h, g)), `Gave ${label(e)} to ${who}.`, 'Not saved. Check the connection and try again.')) return;
    const taken = !e.token && ['Gear', 'Artifact'].includes(e.kind) && deck.take(e.card.id) ? e.card.id : null;
    setLog((l) => [{ at: Date.now() + Math.random(), text: `Gave ${label(e)} to ${who}`, ids, taken, undo: gifts.map((g) => (h) => ungivePatch(h, g)) }, ...l].slice(0, 5));
  }
  async function take(x) {
    const ids = [idOf(hero)];
    if (!await commit(ids, [(h) => takePatch(h, x)], `Took ${x.name} from ${who}.`, `Not saved. ${who} may no longer have it.`)) return;
    setLog((l) => [{ at: Date.now() + Math.random(), text: `Took ${x.name} from ${who}`, ids, undo: [(h) => returnPatch(h, x)] }, ...l].slice(0, 5));
  }
  async function undo(entry) {
    if (!await commit(entry.ids, entry.undo, 'Undone.', 'Could not undo. The item was used, traded or changed since.')) return;
    if (entry.taken) deck.release(entry.taken);
    setLog((l) => l.filter((x) => x !== entry));
  }
  const over = targets.filter((h) => { const b = bagOf(h); return b.items.reduce((n, t) => n + (t.qty ?? 1), 0) > b.capacity; });

  return <section className="dm-rewards give-items" aria-label="Give Items">
    <h2>Give Items</h2>
    {!posse.length && <p>No active heroes. Add or activate a hero in Posse.</p>}
    <div className="give-switch" role="group" aria-label="Give or take">
      <button type="button" className="btn" aria-pressed={!taking} onClick={() => look(() => { setTaking(false); setQuery(''); })}>Give</button>
      <button type="button" className="btn" aria-pressed={taking} onClick={() => look(() => { setTaking(true); setQuery(''); })}>Take away</button>
    </div>
    <label>{taking ? 'From' : 'To'}
      <select value={everyone ? 'all' : hero ? idOf(hero) : ''} onChange={(e) => look(() => pick(e.target.value))}>
        {posse.map((h) => <option key={idOf(h)} value={idOf(h)}>{nameOf(h)}</option>)}
        {!taking && posse.length > 1 && <option value="all">Every Hero, one each</option>}
      </select></label>
    <label>Search
      <input type="search" value={query} placeholder={taking ? 'Name, slot or card text' : 'Name, World, slot or card text'} onChange={(e) => look(() => setQuery(e.target.value))} /></label>
    {!taking && <label>Show
      <select value={kind} onChange={(e) => look(() => setKind(e.target.value))}>
        <option value="">Everything</option>{KINDS.map((k) => <option key={k}>{k}</option>)}
      </select></label>}
    <p role="status" className="give-status">{busy ? 'Saving…' : message}</p>
    {over.length > 0 && <p><b>Side Bag over capacity:</b> {over.map(nameOf).join(', ')}</p>}
    {log.length > 0 && <details className="reward-credit" open={!!message}><summary>Undo</summary>
      {log.map((x) => <div key={x.at}><span>{x.text}</span><button type="button" className="btn" aria-label={`Undo: ${x.text}`} disabled={busy} onClick={() => undo(x)}>Undo</button></div>)}
    </details>}
    <p>{list.length} {list.length === 1 ? 'item' : 'items'}</p>
    {!list.length && <p>{taking && !query ? `${who} has no items.` : 'Nothing matches. For an item that is not in the app, use Tools → Item Generator.'}</p>}
    <ul className="give-list">
      {taking ? list.slice(0, shown).map((x) => <Row key={x.key} card={x.item} name={x.name} about={x.token ? `Side Bag · ${x.qty}` : x.slot ? `Worn · ${x.where}` : x.where} text={x.text} action={x.token ? 'Take 1' : 'Take'} act={() => take(x)} disabled={busy} />)
        : list.slice(0, shown).map((e) => <Row key={e.key} card={e.kind === 'Town item' ? null : e.card} name={e.name} about={[e.kind === e.from ? '' : e.kind, e.from, e.slot, e.token?.amount > 1 && `gives ${label(e)}`].filter(Boolean).join(' · ')} text={e.text} action="Give" act={() => give(e)} disabled={busy || !targets.length} />)}
    </ul>
    {list.length > shown && <button type="button" className="btn" onClick={() => setShown(shown + PAGE * 2)}>Show more</button>}
  </section>;
}
