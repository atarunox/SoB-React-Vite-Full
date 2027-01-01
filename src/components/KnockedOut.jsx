import React, { useEffect, useRef, useState } from 'react';
import HeroSheet from './HeroSheet';
import DMChartPanel from './DM/DMChartPanel';
import { manualRoll } from './IncomingHits';
import { useAdventure } from '../context/AdventureContext';
import { usePosse } from '../context/PosseContext';
import { useCombatState } from '../hooks/useCombatState';
import { survivors } from '../utils/battle.mjs';
import { rollND } from '../utils/diceHelpers';
import { heroicOf, handOf, play } from '../utils/heroicEfforts';
import { annox, annoxOwner } from '../utils/oneShot';
import { beginRecovery, canEarnHelp, cancelRecovery, healPatch, helpUp, isKO, koCharts, koStage, ownToken, revivesLeft, setRevives, splitRange, useToken } from '../utils/knockedOut';
import { isDead, owedRolls } from '../utils/heroConditions';
import './KnockedOut.css';

const idOf = (h) => h.id || h.localId;
const list = (a) => a.join(' and ');

function Heal({ hero, manual, busy, act }) {
  const [rolls, setRolls] = useState(null), [toHealth, setToHealth] = useState(0);
  const both = !!hero.ko?.both, sum = (a) => a[0] + a[1], range = rolls && splitRange(hero, sum(rolls[0]));
  const roll = () => {
    const two = (label) => (manual ? manualRoll(2, 6, label) : rollND(2));
    try {
      const next = both ? [two('Heal Health'), two('Heal Sanity')] : [two('Heal Health and Sanity')], r = splitRange(hero, sum(next[0]));
      setRolls(next); setToHealth(Math.max(r.min, Math.min(r.max, r.health.now <= 0 ? Math.min(sum(next[0]), r.health.max) : 0)));
    } catch { /* cancelled */ }
  };
  if (!rolls) return <button className="btn" onClick={roll}>Roll {both ? '2D6 for Health and 2D6 for Sanity' : '2D6 to heal'}</button>;
  const health = both ? sum(rolls[0]) : toHealth, sanity = both ? sum(rolls[1]) : sum(rolls[0]) - toHealth;
  return <>
    <p role="status"><strong>Rolled {rolls.map((r) => sum(r)).join(' and ')}.</strong> {both ? '' : 'Split it as you like. Both end at 1 or more.'}</p>
    {!both && <div className="ko-split"><button type="button" aria-label="Less Health, more Sanity" disabled={toHealth <= range.min} onClick={() => setToHealth(toHealth - 1)}>−</button>
      <b>+{health} Health · +{sanity} Sanity</b><button type="button" aria-label="More Health, less Sanity" disabled={toHealth >= range.max} onClick={() => setToHealth(toHealth + 1)}>+</button></div>}
    <button className="btn" disabled={busy} onClick={() => act((h) => healPatch(h, health, sanity))}>Heal and stand up</button>
  </>;
}

function Sheet({ hero, posse, dm, manual, close }) {
  const { updateHero, commitInventory } = usePosse(), adventure = useAdventure(), { state } = adventure, { battle: { field } } = useCombatState();
  const [busy, setBusy] = useState(false), [helper, setHelper] = useState(''), [bonus, setBonus] = useState(false), [error, setError] = useState('');
  const id = idOf(hero), name = hero.name || 'This Hero', stage = koStage(hero), charts = koCharts(hero), tokens = revivesLeft(state, posse.length);
  const fighting = (field.groups || []).some((g) => survivors(g).length), allDown = posse.every((h) => isKO(h) || isDead(h));
  const standing = posse.filter((h) => idOf(h) !== id && !isKO(h) && !isDead(h)), helping = standing.find((h) => idOf(h) === helper);
  const run = async (go) => { setBusy(true); setError(''); let ok = false; try { ok = await go(); } finally { setBusy(false); } if (!ok) setError('Not saved. Someone may have done this already. Check the Hero and try again.'); return ok; };
  const act = (change) => run(async () => !!change(hero) && updateHero(id, change, { atomic: true, requirePatch: true }));
  const mission = (recipe, ids) => run(() => commitInventory(ids, recipe, adventure));
  const amulet = annoxOwner(posse);
  const own = hero.fortuneReviveToken, owed = owedRolls(hero).find((r) => r.source === 'Knocked out');
  return <HeroSheet title={`${name} is knocked out`} close={close} busy={busy}>
    {error && <p role="alert" className="ko-alert">{error}</p>}
    {allDown && <p role="alert" className="ko-alert">{tokens || posse.some((h) => h.fortuneReviveToken) ? 'Every Hero is down. Use a Revive Token now, or the Mission fails.' : 'Every Hero is down. The Mission fails and the Heroes escape. Each still rolls and recovers.'}</p>}
    {stage === 'choose' && <>
      <p>{charts.map((c) => (c === 'Injury' ? 'No Health left' : 'No Sanity left')).join(', and ').replace(', and No', ' and no')}.</p>
      {(tokens > 0 || own) && <section className="ko-way"><h3>Revive Token</h3><p>Back to full Health and Sanity, and recover 1 Grit. No Injury or Madness roll.</p>
        {own && <button className="btn" disabled={busy} onClick={() => act(ownToken)}>Use {name}&apos;s own token</button>}
        {tokens > 0 && <button className="btn" disabled={busy} onClick={() => mission(([h], s) => useToken(h, s, posse.length), [id])}>Use a Posse token · {tokens} left</button>}</section>}
      {amulet && <section className="ko-way"><h3>Amulet of Annox</h3><p>At the start of a Turn. {name} heals 2D6 (any mix) without rolling for Injury or Madness.</p>
        <button className="btn" disabled={busy} onClick={() => mission((list) => annox(list, amulet.id), [...new Set([id, idOf(amulet.hero)])])}>Discard {idOf(amulet.hero) === id ? 'your' : `${amulet.hero.name}'s`} Amulet</button></section>}
      {handOf(heroicOf(state), id).includes('wont_stay_down') && <section className="ko-way"><h3>Won&apos;t Stay Down</h3><p>Heroic Effort, at the start of a Turn. {posse.length === 1 ? 'Used as a Revive Token.' : `${name} heals 2D6 (any mix) without rolling for Injury or Madness.`}</p>
        <button className="btn" disabled={busy} onClick={() => mission(([h], s) => play(h, s, 'wont_stay_down', { alone: posse.length === 1 }), [id])}>Play the card</button></section>}
      {fighting && standing.length > 0 && <section className="ko-way"><h3>Helped up by a Hero</h3>
        <p>The helper is next to {name} and gives up their Attack. There can be no Enemies on {name}&apos;s Map Tile. {name} rolls for {list(charts)}, heals 2D6, and does not Activate this turn.</p>
        <label>Helper<select value={helper} onChange={(e) => { setHelper(e.target.value); setBonus(false); }}><option value="">Choose a Hero</option>{standing.map((h) => <option key={idOf(h)} value={idOf(h)}>{h.name}</option>)}</select></label>
        {helping && canEarnHelp(state, helping) && <label className="ko-check"><input type="checkbox" checked={bonus} onChange={(e) => setBonus(e.target.checked)} /> +25 XP for {helping.name} (optional rule, once an Adventure)</label>}
        <button className="btn" disabled={busy || !helping} onClick={() => mission(([h, by], s) => helpUp(h, by, s, bonus), [id, helper])}>{helping ? `${helping.name} helps ${name} up` : 'Choose a helper'}</button></section>}
      <section className="ko-way"><h3>Recover</h3><p>{fighting && !allDown ? 'At the end of a turn with no Enemies left on the board.' : `At the end of the turn, ${name} rolls for ${list(charts)}, then heals 2D6.`}</p>
        <button className="btn" disabled={busy || (fighting && !allDown)} onClick={() => act((h) => beginRecovery(h, 'rest'))}>{fighting && !allDown ? 'Enemies are still up' : 'Recover now'}</button></section>
    </>}
    {stage === 'roll' && <>
      <p>{hero.ko.how === 'help' ? `${hero.ko.by} helped ${name} up. ` : ''}Now roll for <strong>{list(owedRolls(hero).filter((r) => r.source === 'Knocked out').map((r) => r.type))}</strong>.</p>
      {dm || state.playerCharts ? <DMChartPanel key={owed.type} hero={hero} embedded player={!dm} /> : <p className="ko-alert">The DM rolls this for you. Your 2D6 healing comes next.</p>}
    </>}
    {stage === 'heal' && <Heal {...{ hero, manual, busy, act }} />}
    {stage !== 'choose' && hero.ko?.how !== 'amulet' && <button type="button" className="ko-back" disabled={busy} onClick={() => act(cancelRecovery)}>Go back to the choices</button>}
    {dm && state.active && state.mission && <div className="ko-split ko-count"><button type="button" aria-label="One less Revive Token" disabled={busy || !tokens} onClick={() => mission((_, s) => ({ heroes: [], town: setRevives(s, revivesLeft(s, posse.length) - 1, posse.length) }), [])}>−</button>
      <b>Posse Revive Tokens: {tokens}</b><button type="button" aria-label="One more Revive Token" disabled={busy} onClick={() => mission((_, s) => ({ heroes: [], town: setRevives(s, revivesLeft(s, posse.length) + 1, posse.length) }), [])}>+</button></div>}
  </HeroSheet>;
}

/** `mine`: the Hero on this phone. The DM is asked about every Hero, a player only about their own. */
export default function KnockedOut({ posse, mine, dm, manual }) {
  const [open, setOpen] = useState(null), asked = useRef(new Set());
  const down = posse.filter(isKO), key = down.map(idOf).join('|');
  const next = down.find((h) => (dm || idOf(h) === mine) && !asked.current.has(idOf(h)));
  // Ask again when the same Hero goes down another time.
  useEffect(() => { for (const id of asked.current) if (!key.split('|').includes(id)) asked.current.delete(id); }, [key]);
  useEffect(() => {
    if (!next || open) return undefined;
    // Wait for the Attack or card on screen to be closed.
    const timer = setInterval(() => { if (!document.querySelector('dialog[open]')) { asked.current.add(idOf(next)); setOpen(idOf(next)); } }, 400);
    return () => clearInterval(timer);
  }, [next && idOf(next), open]);
  const hero = down.find((h) => idOf(h) === open);
  useEffect(() => { if (open && !hero) setOpen(null); }, [open, hero]);
  return <>{down.map((h) => <button key={idOf(h)} type="button" className="ko-banner" onClick={() => { asked.current.add(idOf(h)); setOpen(idOf(h)); }}>
    <strong>{h.name || 'A Hero'} is knocked out</strong><span>{{ choose: 'Revive or recover', roll: 'Roll owed', heal: 'Heal 2D6' }[koStage(h)]} →</span></button>)}
  {hero && <Sheet key={open} {...{ hero, posse, dm, manual }} close={() => setOpen(null)} />}</>;
}
