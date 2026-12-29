import React, { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { cardPicture } from '../data/items/cardPictures';
import { ONE_SHOT_LISTS, ONE_SHOT_SHARED, TOKEN_PRICE } from '../data/oneShot';
import { bagFull, buy, buyToken, canPay, leftInParty, listFor, makeItem, oneShotOn, owned, priceText, useUp } from '../utils/oneShot';
import { heroPool } from '../utils/heroPools';
import './OneShotShop.css';

const idOf = (h) => h?.id || h?.localId;

/** The Bonus Upgrades a Hero can buy at the start of any Turn. */
export default function OneShotShop({ posse }) {
  const { updateHero, commitInventory, activeHeroId } = usePosse(), adventure = useAdventure();
  const heroes = (posse || []).filter((h) => idOf(h) && !h.isAlly);
  const [picked, setPicked] = useState(activeHeroId || ''), [list, setList] = useState(''), [busy, setBusy] = useState(false), [said, setSaid] = useState('');
  const hero = heroes.find((h) => idOf(h) === picked) || heroes[0];
  if (!hero || !oneShotOn(adventure?.state)) return null;
  const id = idOf(hero), mine = ONE_SHOT_LISTS.find((l) => l.id === list) || listFor(hero.heroClass), pool = heroPool(hero), things = owned(hero), full = bagFull(hero);
  async function run(go, done) {
    setBusy(true); setSaid('');
    let ok = false;
    try { ok = await go(); } finally { setBusy(false); }
    setSaid(ok ? done : 'Not saved. Someone may have changed this. Check the Hero and try again.');
  }
  const purchase = (card) => { const item = makeItem(card.oneShot), uid = uuid();
    return run(() => commitInventory(heroes.map(idOf), (all) => buy(all, id, card.oneShot, item, uid), adventure),
      `${hero.name} bought ${card.name}.` + (card.kind === 'upgrade' ? ' Attach it on the Gear page.' : '')); };
  const token = (name, kind) => run(() => !!buyToken(hero, name, kind) && updateHero(id, (h) => buyToken(h, name, kind), { atomic: true, requirePatch: true }), `${name} is in the Side Bag.`);
  return <div className="one-shot">
    <p>Buy at the start of any Turn. Everything bought here is discarded when the Adventure ends.</p>
    <label>Hero<select value={id} onChange={(e) => { setPicked(e.target.value); setList(''); setSaid(''); }}>{heroes.map((h) => <option key={idOf(h)} value={idOf(h)}>{h.name}</option>)}</select></label>
    <p className="one-shot-purse"><b>${Number(hero.gold) || 0}</b><b>{Number(hero.darkStone) || 0} Dark Stone</b>{pool?.name === 'Glory' && <b>{pool.value} Glory</b>}</p>
    {said && <p role="status"><b>{said}</b></p>}
    {things.length > 0 && <section aria-label="Bought"><h4>{hero.name} has</h4>{things.map((t) => <div key={t.id} className="one-shot-row"><span><b>{t.name}</b><small>{t.card.effects.join(' ')}</small></span>
      {t.card.uses && <button type="button" disabled={busy} onClick={() => run(() => !!useUp(hero, t.id) && updateHero(id, (h) => useUp(h, t.id), { atomic: true, requirePatch: true }), `${t.name} discarded.`)}>Use it</button>}</div>)}</section>}
    <label>Upgrade list<select value={mine.id} onChange={(e) => setList(e.target.value)}>{ONE_SHOT_LISTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    <section aria-label="Side Bag Token"><h4>Side Bag Token · {priceText(TOKEN_PRICE)}</h4>{full && <p>The Side Bag is full.</p>}
      {mine.tokens.map((name) => <div key={name} className="one-shot-row"><b>{name}</b>{['gold', 'darkStone'].map((kind) =>
        <button key={kind} type="button" aria-label={`${name} for ${priceText({ [kind]: TOKEN_PRICE[kind] })}`} disabled={busy || full || !canPay(hero, kind, TOKEN_PRICE[kind])} onClick={() => token(name, kind)}>{kind === 'gold' ? '$200' : '2 Stone'}</button>)}</div>)}</section>
    {[[mine.name, mine.cards], ['Any Hero', ONE_SHOT_SHARED]].map(([title, cards]) => <section key={title} aria-label={title}><h4>{title}</h4>{cards.map((c) => {
      const left = leftInParty(c, heroes), [kind, n] = Object.entries(c.price)[0], pic = cardPicture(c.id);
      return <article key={c.id}>{pic && <img src={pic} alt="" loading="lazy" />}<div><b>{c.name}</b><small>{c.tags.slice(1).join(' · ')}{c.slotsNeeded > 0 && ` · needs ${c.slotsNeeded} Upgrade Slot${c.slotsNeeded > 1 ? 's' : ''}`}</small>
        <p>{c.effects.join(' ')}</p><small>Party limit {c.limit[1]}{c.limit[0] !== c.oneShot && ` ${c.limit[0]}`} · {left} left</small>
        <button type="button" aria-label={`Buy ${c.name} for ${priceText(c.price)}`} disabled={busy || !left || !canPay(hero, kind, n)} onClick={() => purchase(c)}>{!left ? 'Party limit reached' : `Buy · ${priceText(c.price)}`}</button></div></article>; })}</section>)}
  </div>;
}

/** Trusty Lantern: after a successful Hold Back the Darkness one Hero Recovers a Grit. */
export function TrustyLantern({ posse, maxGritOf }) {
  const { updateHero } = usePosse(), [said, setSaid] = useState('');
  if (!posse.some((h) => owned(h).some((o) => o.card.oneShot === 'trusty_lantern'))) return null;
  const add = (h) => ((Number(h.currentGrit) || 0) < maxGritOf(h) ? { currentGrit: (Number(h.currentGrit) || 0) + 1 } : null);
  return <div className="one-shot"><b>Trusty Lantern: choose 1 Hero to Recover a Grit</b>{said ? <p role="status">{said}</p> : posse.map((h) => <button key={idOf(h)} type="button" disabled={!add(h)}
    onClick={async () => { if (await updateHero(idOf(h), add, { atomic: true, requirePatch: true })) setSaid(`${h.name} recovered 1 Grit.`); }}>{h.name}{!add(h) && ' · full'}</button>)}</div>;
}
