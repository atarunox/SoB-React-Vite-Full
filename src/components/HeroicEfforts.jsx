import React, { useState } from 'react';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { heroicCard } from '../data/heroicEfforts';
import { drawFor, handOf, heroicOf, perFight, play, struggling } from '../utils/heroicEfforts';
import { isKO } from '../utils/knockedOut';
import './OneShotShop.css';

const idOf = (h) => h?.id || h?.localId;
const pic = (id) => `/assets/images/heroCards/heroic-${id}.jpg`;

/** Each Hero's Heroic Effort cards: draw them, read them, play them. */
export default function HeroicEfforts({ posse }) {
  const { commitInventory } = usePosse(), adventure = useAdventure(), heroic = heroicOf(adventure?.state);
  const [busy, setBusy] = useState(false), [said, setSaid] = useState('');
  const heroes = (posse || []).filter((h) => idOf(h) && !h.isAlly);
  if (!heroic) return null;
  const each = perFight(heroes), first = heroes.map((h) => [h, struggling(h, heroes)]).filter(([, why]) => why);
  async function run(ids, recipe, done) {
    setBusy(true); setSaid('');
    let ok = false;
    try { ok = await commitInventory(ids, recipe, adventure); } finally { setBusy(false); }
    setSaid(ok ? done : 'Not saved. The cards may have changed. Try again.');
  }
  const deal = (ids, done) => { const rolls = ids.map(() => Math.random()); return run([], (_, s) => drawFor(s, ids, rolls), done); };
  function use(h, id) {
    const card = heroicCard(id);
    if (!window.confirm(`${h.name} plays ${card.name}? It is then discarded.`)) return;
    const at = Date.now();
    run([idOf(h)], ([now], s) => play(now, s, id, { alone: heroes.length === 1, at }), `${h.name} played ${card.name}.${card.rules.length ? ' The DM applies it on Explore.' : ''}`);
  }
  return <div className="one-shot">
    {said && <p role="status"><b>{said}</b></p>}
    {heroic.last && <p>Last played: <b>{heroicCard(heroic.last.card)?.name}</b> by {heroic.last.hero}.</p>}
    {first.length > 0 && <div><p><b>Start of the Adventure</b> · Struggle for Survival</p>{first.map(([h, why]) => <div key={idOf(h)} className="one-shot-row"><span><b>{h.name}</b><small>{why}</small></span>
      <button type="button" disabled={busy} onClick={() => deal([idOf(h)], `${h.name} drew 1 card.`)}>Draw 1</button></div>)}</div>}
    {each > 0 && <div><p><b>Start of every Fight</b> · Up Against the World</p><button type="button" disabled={busy} onClick={() => deal(heroes.flatMap((h) => Array(each).fill(idOf(h))), 'Cards drawn.')}>{each === 2 ? 'Draw 2 cards' : 'Each Hero draws 1'}</button></div>}
    {!each && !first.length && <p>No Hero may draw right now: the Posse has 3 or more Heroes, and none is Level 1, far behind, or failed their last Mission.</p>}
    {heroes.map((h) => <section key={idOf(h)} aria-label={`${h.name} Heroic Efforts`}><h4>{h.name} · {handOf(heroic, idOf(h)).length} card{handOf(heroic, idOf(h)).length === 1 ? '' : 's'}</h4>
      {handOf(heroic, idOf(h)).map((id, i) => { const c = heroicCard(id); return c && <article key={id + i}><img src={pic(id)} alt="" loading="lazy" /><div><b>{c.name}</b><small>{c.when}</small><p>{c.text}</p>
        <button type="button" aria-label={`Play ${c.name} for ${h.name}`} disabled={busy || (c.ko && (!isKO(h) || !!h.ko))} onClick={() => use(h, id)}>{c.ko && !isKO(h) ? "Only when KO'd" : 'Play'}</button></div></article>; })}</section>)}
  </div>;
}
