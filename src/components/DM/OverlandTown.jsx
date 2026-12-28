import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { usePosse } from '../../context/PosseContext';
import { shopDataById } from '../../data/shopDataByID';
import { TOWN_TYPES } from '../../data/townTypes';
import { townTraitsChart } from '../../data/charts/townTraitsChart';
import { addNote, notesAt, removeNote } from '../../utils/overland';
import { buildLocation, buildPrices, canBuild, canHave, changeTown, donation, dueBuilds, fundTotal, limitsOf, mapTown, rollLocations, settleBuild, sizeOf, townState } from '../../utils/overlandTowns';
import CardActions from './CardActions';

const shop = (id) => shopDataById[id]?.name || id;
const idOf = (h) => h.id || h.localId;
const nameOf = (h) => h?.name || h?.heroName || h?.heroClass || 'Hero';
const cash = (n) => '$' + Number(n || 0).toLocaleString('en-US');
const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now() + Math.random());
const die = () => 1 + Math.floor(Math.random() * 6);
const DEAL = { name: 'Setting up the deal', rules: [{ action: 'Cunning: every Hero who joins in', text: 'Each Hero: Cunning 6+. If passed, gain 10 XP.' }, { action: 'Or Luck: every Hero who joins in', text: 'Each Hero: Luck 6+. If passed, gain 10 XP.' }] };

/** Gold for new Locations, from any Hero, and choosing what to build with it. */
function Build({ n, town, hero, readOnly }) {
  const adventure = useAdventure();
  const { posse, commitInventory } = usePosse();
  const active = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const [picked, pick] = useState('');
  const [amount, setAmount] = useState('');
  const [want, setWant] = useState('');
  const [price, setPrice] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  // A player gives from their own Hero. The DM can choose.
  const giver = readOnly ? hero : active.find((h) => idOf(h) === picked) || active[0];
  const id = giver && idOf(giver), given = town.fund[id]?.gold || 0, total = fundTotal(town), prices = buildPrices(town), options = canBuild(n, town);
  const chosen = prices.find((p) => p.price === price) || prices.filter((p) => p.price <= total).at(-1) || prices[0], place = options.includes(want) ? want : options[0];
  async function donate(gold, said) {
    setBusy(true);
    const ok = await commitInventory([id], ([h], state) => donation(h, id, state, n, gold, nameOf(h)), adventure);
    setBusy(false);
    if (ok) setAmount('');
    setMessage(ok ? said : 'Not saved. Check the Gold, and that the Posse is still here.');
  }
  async function build() {
    setBusy(true);
    const ok = await adventure.editOverland((now) => buildLocation(now, n, place, chosen.price));
    setBusy(false);
    setMessage(ok ? `The ${shop(place)} is open! In 7 days, roll 2D6: ${chosen.target}+ keeps it for good.` : 'Not built. The fund or the Town changed.');
  }
  const gold = Number(amount);
  return <details className="over-fold"><summary>Build a new Location{total > 0 && ` · fund ${cash(total)}`}</summary><div>
    <ol><li>Heroes who join in spend a whole Day on the deal. One of them has to pass. One try each Town Stay.</li><li>Put Gold in the fund.</li><li>Choose the Location. It opens at once, with $25 or 10% off for the Posse, whichever is more.</li><li>After 7 days a 2D6 roll decides if it stays.</li></ol>
    <CardActions card={DEAL} />
    <table className="over-prices"><thead><tr><th>Investment</th><th>Stays open on</th></tr></thead><tbody>{prices.map((p) => <tr key={p.price}><td>{cash(p.price)}</td><td>{p.target}{p.target < 12 && '+'}</td></tr>)}</tbody></table>
    <p><b>Fund: {cash(total)}</b>{total > 0 && ` · ${Object.values(town.fund).map((g) => `${g.name} ${cash(g.gold)}`).join(', ')}`}</p>
    {giver ? <>
      {!readOnly && <label className="over-row">Hero <select value={id} onChange={(e) => { pick(e.target.value); setMessage(''); }}>{active.map((h) => <option key={idOf(h)} value={idOf(h)}>{nameOf(h)}</option>)}</select></label>}
      <label className="over-row">Gold <input type="number" inputMode="numeric" min="1" step="1" value={amount} placeholder={`${nameOf(giver)} has ${cash(giver.gold)}`} onChange={(e) => setAmount(e.target.value)} /></label>
      <button type="button" className="btn btn-primary" disabled={busy || !Number.isInteger(gold) || gold < 1 || gold > (Number(giver.gold) || 0)} onClick={() => donate(gold, `${nameOf(giver)} gave ${cash(gold)}.`)}>Donate</button>
      {given > 0 && <button type="button" className="btn" disabled={busy} onClick={() => donate(-given, `${nameOf(giver)} took back ${cash(given)}.`)}>Take back {cash(given)}</button>}
    </> : <p>Choose a Hero first.</p>}
    {!readOnly && options.length > 0 && <>
      <label className="over-row">Location <select value={place} onChange={(e) => setWant(e.target.value)}>{options.map((x) => <option key={x} value={x}>{shop(x)}</option>)}</select></label>
      <label className="over-row">Invest <select value={chosen.price} onChange={(e) => setPrice(Number(e.target.value))}>{prices.map((p) => <option key={p.price} value={p.price} disabled={p.price > total}>{cash(p.price)}</option>)}</select></label>
      <button type="button" className="btn btn-primary" disabled={busy || chosen.price > total} onClick={build}>Build the {shop(place)}</button>
    </>}
    {readOnly && <p>The DM chooses what is built.</p>}
    {message && <p role="status"><b>{message}</b></p>}
  </div></details>;
}

/** A Town: its type, trait and Locations, and building more. */
export function TownSheet({ ov, n, hero, readOnly }) {
  const { state, editOverland } = useAdventure();
  const town = townState(ov, n), limits = limitsOf(n), here = mapTown(state)?.n === n;
  const trait = townTraitsChart.find((t) => t.id === town.trait), type = TOWN_TYPES[town.type];
  const set = (patch) => editOverland((now) => changeTown(now, n, patch(townState(now, n))));
  const toggle = (id) => set((t) => ({ locations: t.locations.includes(id) ? t.locations.filter((x) => x !== id) : [...t.locations, id], builds: t.builds.filter((b) => b.id !== id), built: t.built.filter((x) => x !== id) }));
  return <>
    <p>{limits.kind}{town.locations && ` · Size ${sizeOf(town.locations.length)}`}{limits.kind !== 'Town' && ' · Camp Site, no Hotel'}{town.destroyed && ' · Destroyed'}</p>
    {readOnly ? <>{type && <p><b>{type.name}</b></p>}{trait && <p><b>{trait.name}.</b> {trait.effect}</p>}</> : <>
      <label className="over-row"><input type="checkbox" checked={town.destroyed} onChange={(e) => { const destroyed = e.target.checked; set(() => ({ destroyed })); }} /> Destroyed</label>
      {limits.kind === 'Town' && <label className="over-row">Type <select value={town.type || ''} onChange={(e) => { const next = e.target.value || null; set(() => ({ type: next })); }}><option value="">Frontier Town</option>{Object.entries(TOWN_TYPES).map(([id, t]) => <option key={id} value={id}>{t.name}</option>)}</select></label>}
      {!limits.noTrait && <label className="over-row">Trait <select value={town.trait || ''} onChange={(e) => { const next = Number(e.target.value) || null; set(() => ({ trait: next })); }}><option value="">None</option>{townTraitsChart.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.name}</option>)}</select></label>}
      {!limits.noTrait && !town.trait && <button type="button" className="btn" onClick={() => { const next = townTraitsChart[Math.floor(Math.random() * townTraitsChart.length)].id; set(() => ({ trait: next })); }}>Roll a Town Trait</button>}
      {trait && <p>{trait.effect}</p>}
    </>}
    <h4>Locations{town.locations && ` · ${town.locations.length} of ${limits.max}`}</h4>
    {!town.locations ? <p>Not set up yet, so every Location is open.</p>
      : town.locations.length ? <ul>{town.locations.map((id) => { const b = town.builds.find((x) => x.id === id);
        return <li key={id}>{shop(id)}{b ? ` · new, roll on day ${b.due}` : town.built.includes(id) ? ' · built by the Posse' : ''}</li>; })}</ul> : <p>None left.</p>}
    {!readOnly && !town.locations && <button type="button" className="btn btn-primary" onClick={() => set((t) => ({ locations: t.locations || rollLocations(n, t) }))}>Roll its Locations</button>}
    {!readOnly && <details className="over-fold"><summary>Change Locations by hand</summary><div className="over-checks">
      {canHave(town).map((id) => <label key={id} className="over-row"><input type="checkbox" checked={!!town.locations?.includes(id)} disabled={!town.locations?.includes(id) && (town.locations?.length || 0) >= limits.max} onChange={() => (town.locations ? toggle(id) : set(() => ({ locations: [id] })))} /> {shop(id)}</label>)}
      {town.locations && <button type="button" className="btn" onClick={() => window.confirm('Start this Town over? Every Location is open until it is set up again.') && set(() => ({ locations: null, builds: [], built: [] }))}>Start over</button>}
    </div></details>}
    {town.locations && !town.destroyed && (town.locations.length >= limits.max ? <p>This {limits.kind} is full.</p>
      : here ? <Build {...{ n, town, hero, readOnly }} /> : <p>Come here to donate Gold and build new Locations.</p>)}
  </>;
}

/** New Locations whose 7 days are over. */
export function BuildsDue({ ov, readOnly }) {
  const { editOverland } = useAdventure();
  const [last, setLast] = useState('');
  async function roll(b) {
    const dice = [die(), die()], total = dice[0] + dice[1];
    if (await editOverland((now) => settleBuild(now, b.town.n, b.id, total))) setLast(`${b.town.name}: rolled ${dice.join(' + ')} = ${total}. The ${shop(b.id)} ${total >= b.target ? 'stays for good!' : 'closes up shop and is Destroyed.'}`);
  }
  return <>{dueBuilds(ov).map((b) => <div key={b.town.n + b.id} className="over-due"><p><b>{b.town.name}:</b> the new {shop(b.id)} has been open 7 days. It stays on {b.target}{b.target < 12 && '+'}.</p>
    {!readOnly && <button type="button" className="btn btn-primary" onClick={() => roll(b)}>Roll 2D6</button>}</div>)}
  {last && <p role="status"><b>{last}</b></p>}</>;
}

/** Notes every phone can read and add to. */
export function PlaceNotes({ ov, place, by }) {
  const { editOverland } = useAdventure();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const notes = notesAt(ov, place);
  async function add(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const note = { id: uid(), by, text };
    setBusy(true);
    if (await editOverland((now) => addNote(now, place, note))) setText('');
    setBusy(false);
  }
  return <div className="over-notes"><h4>Posse notes</h4>
    {!notes.length && <p>None yet.</p>}
    {notes.map((x) => <div key={x.id} className="over-visit"><span>{x.text}<small>{x.by} · Day {x.day}</small></span>
      <button type="button" className="btn" aria-label={`Delete note: ${x.text.slice(0, 40)}`} onClick={() => window.confirm('Delete this note for everyone?') && editOverland((now) => removeNote(now, place, x.id))}>✕</button></div>)}
    <form onSubmit={add}><textarea aria-label="New note" rows={2} maxLength={300} value={text} placeholder="Everyone in the Posse can see this" onChange={(e) => setText(e.target.value)} />
      <button className="btn" disabled={busy || !text.trim()}>Add note</button></form>
  </div>;
}
