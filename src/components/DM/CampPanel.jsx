import React, { useState } from 'react';
import '../TownTab/Camp.css';
import { CAMP_DAILY, CAMP_LOCATIONS, campEntry, campLocation } from '../../data/trederranCamp';
import { campBonus, canRepair, closed, endStay, isTrederran, levelOf, missionDamage, nextDay, repairCost, ROMAN, standing, startStay, unlocked } from '../../utils/camp';
import { damage, runDaily, runNight } from '../../utils/campServices';
import { maxGritOf } from '../../utils/heroConditions';
import { noTown, TOWN_KINDS, townKind } from '../../utils/townTypes';
import { useWorld } from '../../context/WorldContext';
import { campaignStorage } from '../../utils/campaignStorage.js';
import { useCamp } from '../TownTab/useCamp';
import { CampLog, CampStatus } from '../TownTab/CampTab';

const idOf = (h) => h.id || h.localId;
const readMode = () => { try { return campaignStorage.getItem('sob_rollMode') || 'auto'; } catch { return 'auto'; } };

/** The Trederran Camp for the DM: Days, Daily Events, the Dark of Night, Damage and Repairs. */
export default function CampPanel() {
  const [mode, setMode] = useState(readMode), { town, camp, ctx, save, act, resolve, sheet, busy, error, ask } = useCamp(mode), { world } = useWorld() || {};
  const [given, setGiven] = useState(''), { stay } = camp, heroes = ctx.heroes(), owed = missionDamage(town.state), change = (fn) => save([], (c) => { const next = fn(c); return next && { camp: next }; });
  const start = () => resolve(async (ctx) => {
    if (ctx.camp().stay.phase !== 'over') return;
    ctx.edit(startStay);
    for (const h of ctx.heroes()) { const extra = campBonus(ctx.camp(), h)?.start.grit; if (extra) ctx.set(idOf(h), (x) => ({ currentGrit: Math.min(maxGritOf(x), (Number(x.currentGrit) || 0) + extra) })); }
  });
  const pay = (id) => act(async () => {
    const cost = repairCost(camp), store = camp.store.gold, who = heroes.filter((h) => Number(h.gold) >= cost);
    const i = await ask({ title: `Repair the ${campLocation(id).name}: $${cost}`, message: 'Who pays? Heroes can pool Gold in the Camp Storage first.', options: [...(store >= cost ? ['Camp Storage'] : []), ...who.map((h) => h.name)] });
    if (i == null) return;
    const hero = who[i - (store >= cost ? 1 : 0)], fix = (c) => ({ ...c, wrecked: Object.fromEntries(Object.entries(c.wrecked).filter(([k]) => k !== id)) });
    if (!hero) await change((c) => (c.store.gold >= cost && canRepair(c, id) ? { ...fix(c), store: { ...c.store, gold: c.store.gold - cost } } : null));
    else await save([idOf(hero)], (c, h) => (Number(h.gold) >= cost && canRepair(c, id) ? { camp: fix(c), heroes: [{ gold: Number(h.gold) - cost }] } : null));
  });
  const hurt = (list, n, more = {}) => resolve(async (ctx) => { const log = []; for (const id of list) await damage(ctx, log, id, n); await ctx.edit((c) => ({ ...c, ...more, stay: { ...c.stay, log } })); });
  const useKind = async (id) => { if (await ask({ title: 'Change Town?', message: 'The Camp and everything built in it is kept.', options: ['Change Town'] }) === 0) town.updateAdventure({ ...noTown, townDaily: null, townKind: id || null }); };
  const visiting = heroes.map((h) => `${h.name}: ${campLocation(stay.visits[idOf(h)])?.name || 'not yet'}`);
  return <div className="town-day camp">
    {sheet}
    <section className="town-box"><div className="town-row"><h2>Trederran Camp</h2>
      <select aria-label="Camp dice mode" value={mode} onChange={(e) => { setMode(e.target.value); try { campaignStorage.setItem('sob_rollMode', e.target.value); } catch { /* not kept */ } }}><option value="auto">Dice · Auto</option><option value="manual">Dice · Manual</option></select></div>
      <select aria-label="Which Town" value={town.state.townKind || ''} disabled={busy} onChange={(e) => useKind(e.target.value)}>
        <option value="">{TOWN_KINDS[townKind({ ...town.state, townKind: null }, world)]} (follows the Mission)</option>{Object.entries(TOWN_KINDS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
      {!heroes.some(isTrederran) && <p role="alert">The Hero Party needs at least 1 Trederran Hero to use this Camp.</p>}</section>
    <CampStatus camp={camp} />
    {error && <p role="alert" className="camp-alert">{error}</p>}
    {owed > 0 && <section className="town-box"><h3>The last Mission was failed</h3><p>Every Camp Location takes {owed} Damage.</p>
      <button type="button" className="btn btn-primary" disabled={busy || stay.phase === 'over'} onClick={() => hurt(standing(camp), owed, { paidMission: town.state.mission.id })}>{stay.phase === 'over' ? 'Start the Camp Stay first' : 'Roll the Damage'}</button></section>}
    <section className="town-box">
      {stay.phase === 'over' && <><h3>Start a Camp Stay</h3><p>The Heroes set up their Camp. Everything they built is still there.</p><button type="button" className="btn btn-primary" disabled={busy || town.state.active} onClick={start}>{town.state.active ? 'End the Adventure first' : 'Set up Camp'}</button></>}
      {stay.phase === 'event' && <><h3>Day {stay.day}: Daily Event</h3><p className="town-hint">Any Hero may roll it, but nobody twice until all the others have.</p>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => resolve((c) => runDaily(c, given || null)).then(() => setGiven(''))}>{given ? 'Use this event' : 'Roll the Daily Event'}</button>
        <label>Or pick the result<select value={given} onChange={(e) => setGiven(e.target.value)}><option value="">Roll it</option>{CAMP_DAILY.map((e) => <option key={e.roll} value={e.roll}>{e.roll} {e.name}</option>)}</select></label></>}
      {stay.phase === 'visit' && <><h3>Visits</h3><ul className="camp-log">{visiting.map((v) => <li key={v}>{v}</li>)}</ul>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => resolve(async (c) => { if (await ask({ title: 'End the Day?', message: 'The Day marker moves forward, then you roll for the Dark of Night.', options: ['End the Day'] }) === 0) await runNight(c); })}>End the Day</button></>}
      {stay.phase === 'night' && <><h3>The Camp holds</h3><p>Stay another Day, or tear down the Camp?</p><div className="town-pair"><button type="button" className="btn btn-primary" disabled={busy} onClick={() => resolve(c => c.edit(nextDay))}>Day {stay.day + 1}</button>
        <button type="button" className="btn" disabled={busy} onClick={() => resolve(c => c.edit(endStay))}>End the Camp Stay</button></div></>}
      <CampLog lines={stay.log} />
    </section>
    <section className="town-box"><h3>Locations</h3>
      {CAMP_LOCATIONS.map((l) => <div key={l.id} className="camp-entry"><div className="town-row"><h4>{l.name}</h4><b>{unlocked(camp, l.id) ? `Level ${ROMAN[levelOf(camp, l.id)]}` : 'Locked'}</b></div>
        {(closed(camp, l.id) || camp.damage[l.id] > 0) && <p className="town-hint">{closed(camp, l.id)} {camp.damage[l.id] > 0 && `${camp.damage[l.id]} Damage.`}</p>}
        {canRepair(camp, l.id) && <button type="button" className="btn" disabled={busy} onClick={() => pay(l.id)}>Repair for ${repairCost(camp)}</button>}
        {stay.phase !== 'over' && standing(camp).includes(l.id) && <button type="button" className="btn" disabled={busy} onClick={() => resolve(async (ctx) => { if (await ask({ title: `1 Damage on the ${l.name}?`, message: 'Then a D6 is rolled to see if it is Wrecked.', options: ['Add 1 Damage'] }) !== 0) return; const log = []; await damage(ctx, log, l.id, 1); await ctx.edit((c) => ({ ...c, stay: { ...c.stay, log } })); })}>Add 1 Damage</button>}</div>)}
      {camp.upgrades.length > 0 && <p><strong>Camp Upgrades:</strong> {camp.upgrades.map((id) => campEntry(id)?.name).join(', ')}</p>}
      <label>Heroes in the Campaign <select value={camp.size} disabled={busy} onChange={(e) => { const size = Number(e.target.value); act(() => change((c) => ({ ...c, size }))); }}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <p className="town-hint">“/Hero” prices use this number: the most Heroes that will ever Adventure at one time.</p>
    </section>
  </div>;
}
