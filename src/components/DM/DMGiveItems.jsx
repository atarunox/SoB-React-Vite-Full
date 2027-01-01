import './Rewards.css';
import './GiveItems.css';
import React, { useMemo, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { useScannedCards } from '../../hooks/useScannedCards';
import { useHouseRules } from '../../utils/houseRules';
import { tabsByShop } from '../../data/townLocations/tabsByShop.js';
import { CAMPS, goodsOf } from '../../data/campSets';
import { shopDataById } from '../../data/shopDataByID';
import { KINDS, alreadyHas, bagOf, deckEntries, belongings, gift, giveAll, readStack, ungiveAll, givePatch, itemCatalog, returnPatch, searchItems, takePatch, ungivePatch } from '../../utils/itemCatalog';
import CardPicture from '../CardPicture';
import { RichText } from '../../utils/richText.jsx';

const SHOPS = Object.entries(tabsByShop).map(([id, tabs]) => ({ name: shopDataById[id]?.name || id, items: (typeof tabs === 'function' ? tabs({}) : tabs).flatMap((t) => t.items) }));
for (const c of Object.values(CAMPS)) SHOPS.push({ name: c.name, items: goodsOf(c) });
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

/** Paste a list of card names, check it, and give the whole stack to one Hero. */
function ImportCards({ hero, catalog, busy, give }) {
  const [text, setText] = useState(''), [off, setOff] = useState({}), [choice, setChoice] = useState({});
  const rows = useMemo(() => readStack(text, [...deckEntries(hero), ...catalog]), [text, catalog, hero]), has = useMemo(() => alreadyHas(hero, rows), [hero, rows]);
  const chosen = (i) => rows[i].options[choice[i] || 0], held = (i) => has[i] && !!chosen(i)?.deckCard, on = (i) => rows[i].options.length > 0 && !held(i) && (off[i] ?? !has[i]);
  const picked = rows.map((_, i) => i).filter(on), missing = rows.filter((r) => !r.options.length);
  return <div className="give-import">
    <label>Card names<textarea rows={5} value={text} placeholder={'Jade Coin\nTattered Duster\n2x Pistol'} onChange={(e) => { setText(e.target.value); setOff({}); setChoice({}); }} /></label>
    <p>One on each line, or with ; between them. Nothing is given until you tap the button.</p>
    {missing.length > 0 && <p role="alert"><b>Not in the app:</b> {missing.map((r) => r.name).join(', ')}</p>}
    <ul className="give-list">{rows.map((r, i) => r.options.length > 0 && <li key={i} className="give-row"><div className="give-line">
      <CardPicture item={chosen(i).card} />
      <label className="give-pick"><input type="checkbox" checked={on(i)} disabled={held(i)} onChange={(e) => setOff({ ...off, [i]: e.target.checked })} /><span><strong>{chosen(i).name}</strong><small>{[chosen(i).kind, chosen(i).from, chosen(i).slot].filter((x, n, a) => x && a.indexOf(x) === n).join(' · ')}{has[i] ? ' · already has it' : ''}</small></span></label></div>
      {r.options.length > 1 && <select aria-label={`Which ${r.name}`} value={choice[i] || 0} onChange={(e) => setChoice({ ...choice, [i]: Number(e.target.value) })}>{r.options.map((o, n) => <option key={o.key} value={n}>{o.kind} · {o.from}</option>)}</select>}
    </li>)}</ul>
    {rows.length > 0 && <button type="button" className="btn btn-primary" disabled={busy || !picked.length || !hero} onClick={async () => { if (await give(picked.map(chosen))) setText(''); }}>Give {picked.length} {picked.length === 1 ? 'card' : 'cards'} to {nameOf(hero)}</button>}
  </div>;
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
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [log, setLog] = useState([]);

  const everyone = picked === 'all' && !taking && !importing;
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
  async function giveStack(entries) {
    const ids = [idOf(hero)], gifts = entries.map(gift), said = `Gave ${entries.length} ${entries.length === 1 ? 'card' : 'cards'} to ${who}`;
    if (!await commit(ids, [(h) => giveAll(h, gifts)], said + '.', 'Not saved. Check the connection and try again.')) return false;
    const taken = entries.filter((e) => !e.token && ['Gear', 'Artifact'].includes(e.kind) && deck.take(e.card.id)).map((e) => e.card.id);
    setLog((l) => [{ at: Date.now() + Math.random(), text: said, ids, taken, undo: [(h) => ungiveAll(h, gifts)] }, ...l].slice(0, 5));
    return true;
  }
  async function take(x) {
    const ids = [idOf(hero)];
    if (!await commit(ids, [(h) => takePatch(h, x)], `Took ${x.name} from ${who}.`, `Not saved. ${who} may no longer have it.`)) return;
    setLog((l) => [{ at: Date.now() + Math.random(), text: `Took ${x.name} from ${who}`, ids, undo: [(h) => returnPatch(h, x)] }, ...l].slice(0, 5));
  }
  async function undo(entry) {
    if (!await commit(entry.ids, entry.undo, 'Undone.', 'Could not undo. The item was used, traded or changed since.')) return;
    for (const id of [].concat(entry.taken || [])) deck.release(id);
    setLog((l) => l.filter((x) => x !== entry));
  }
  const over = targets.filter((h) => { const b = bagOf(h); return b.items.reduce((n, t) => n + (t.qty ?? 1), 0) > b.capacity; });

  return <section className="dm-rewards give-items" aria-label="Give Items">
    <h2>Give Items</h2>
    {!posse.length && <p>No active heroes. Add or activate a hero in Posse.</p>}
    <div className="give-switch" role="group" aria-label="Give or take">
      <button type="button" className="btn" aria-pressed={!taking && !importing} onClick={() => look(() => { setTaking(false); setImporting(false); setQuery(''); })}>Give</button>
      <button type="button" className="btn" aria-pressed={taking} onClick={() => look(() => { setTaking(true); setImporting(false); setQuery(''); })}>Take away</button>
      <button type="button" className="btn" aria-pressed={importing} onClick={() => look(() => { setTaking(false); setImporting(true); setQuery(''); })}>Import</button>
    </div>
    <label>{taking ? 'From' : 'To'}
      <select value={everyone ? 'all' : hero ? idOf(hero) : ''} onChange={(e) => look(() => pick(e.target.value))}>
        {posse.map((h) => <option key={idOf(h)} value={idOf(h)}>{nameOf(h)}</option>)}
        {!taking && !importing && posse.length > 1 && <option value="all">Every Hero, one each</option>}
      </select></label>
    {!importing && <label>Search
      <input type="search" value={query} placeholder={taking ? 'Name, slot or card text' : 'Name, World, slot or card text'} onChange={(e) => look(() => setQuery(e.target.value))} /></label>}
    {!taking && !importing && <label>Show
      <select value={kind} onChange={(e) => look(() => setKind(e.target.value))}>
        <option value="">Everything</option>{KINDS.map((k) => <option key={k}>{k}</option>)}
      </select></label>}
    <p role="status" className="give-status">{busy ? 'Saving…' : message}</p>
    {over.length > 0 && <p><b>Side Bag over capacity:</b> {over.map(nameOf).join(', ')}</p>}
    {log.length > 0 && <details className="reward-credit" open={!!message}><summary>Undo</summary>
      {log.map((x) => <div key={x.at}><span>{x.text}</span><button type="button" className="btn" aria-label={`Undo: ${x.text}`} disabled={busy} onClick={() => undo(x)}>Undo</button></div>)}
    </details>}
    {importing ? <ImportCards key={hero && idOf(hero)} {...{ hero, catalog, busy }} give={giveStack} /> : <>
    <p>{list.length} {list.length === 1 ? 'item' : 'items'}</p>
    {!list.length && <p>{taking && !query ? `${who} has no items.` : 'Nothing matches. For an item that is not in the app, use Tools → Item Generator.'}</p>}
    <ul className="give-list">
      {taking ? list.slice(0, shown).map((x) => <Row key={x.key} card={x.item} name={x.name} about={x.token ? `Side Bag · ${x.qty}` : x.slot ? `Worn · ${x.where}` : x.where} text={x.text} action={x.token ? 'Take 1' : 'Take'} act={() => take(x)} disabled={busy} />)
        : list.slice(0, shown).map((e) => <Row key={e.key} card={e.kind === 'Town item' ? null : e.card} name={e.name} about={[e.kind === e.from ? '' : e.kind, e.from, e.slot, e.token?.amount > 1 && `gives ${label(e)}`].filter(Boolean).join(' · ')} text={e.text} action="Give" act={() => give(e)} disabled={busy || !targets.length} />)}
    </ul>
    {list.length > shown && <button type="button" className="btn" onClick={() => setShown(shown + PAGE * 2)}>Show more</button>}</>}
  </section>;
}
