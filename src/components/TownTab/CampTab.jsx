import TableHelp from '../TableHelp';
import React, { useState } from 'react';
import './Town.css';
import './Camp.css';
import { bare, campEntry, campLocation, campSet } from '../../data/campSets';
import { addCampToken, allyOf, awayToday, isTrederran, oldAllies, blocked, canPay, charge, closed, costText, entriesAt, FIELD, forNext, heroPrice, knows, learnPatch, levelCost, levelOf, moveStore, payInto, RESOURCES, ROMAN, spaceName, storeItem, storeRoom, takeStored, unlocked } from '../../utils/camp';
import { arrive, ASK, goodsPatch, hounds, runService } from '../../utils/campServices';
import { normalizeConditionsObject, appendTemporary, removeConditionById } from '../../utils/mergeConditions';
import { changeAlly, hire, hireProblem, mutate } from '../../utils/allies';
import { usePosse } from '../../context/PosseContext';
import { useCamp } from './useCamp';

const uid = () => 'camp_' + (globalThis.crypto?.randomUUID?.() ?? Date.now());
const NAMES = { gold: 'Gold', darkStone: 'Dark Stone', grit: 'Grit', pelts: 'Pelts' };
const amount = (kind, n) => (kind === 'gold' ? '$' + Number(n).toLocaleString('en-US') : `${n} ${NAMES[kind]}`);
export const CampLog = ({ lines }) => (lines?.length ? <ul className="camp-log" role="status">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul> : null);

/** Where the Camp is now, for players and the DM. */
export function CampStatus({ camp }) {
  const { stay } = camp, event = campSet(camp).daily.find((e) => e.roll === stay.event);
  if (stay.phase === 'over') return null;
  return <>
    <p className="camp-now"><strong>Day {stay.day}</strong> · Dark of Night: space <strong>{spaceName(stay.track)}</strong></p>
    {event && <details className="town-box" open><summary>Today: {event.name}</summary><p><em>{event.flavor}</em></p><p>{event.effect}</p></details>}
  </>;
}

/** Paying toward a Level or a Camp Upgrade, together. */
function Fund({ name, cost, paid, hero, pay, busy, free }) {
  const kind = RESOURCES.find((k) => cost[k]), left = kind ? Math.max(0, cost[kind] - (Number(paid?.[kind]) || 0)) : 0, have = kind ? Number(hero[FIELD[kind]]) || 0 : 0;
  const [n, setN] = useState(''), most = Math.min(left, have), value = n === '' ? most : Math.min(most, Math.max(0, Math.floor(Number(n) || 0)));
  if (!kind) return <button type="button" className="btn btn-primary" disabled={busy} onClick={() => pay(0)}>{free || 'Do this'}</button>;
  return <div className="camp-fund">
    <progress max={cost[kind]} value={cost[kind] - left} aria-label={`${name}: paid so far`} />
    <p>{amount(kind, cost[kind] - left)} of {amount(kind, cost[kind])} paid</p>
    {left === 0 ? <p>Paid. It takes effect at the next Camp Stay.</p> : <div className="town-row">
      <label>{NAMES[kind]} <input type="number" inputMode="numeric" min="0" max={most} value={n === '' ? most : n} onChange={(e) => setN(e.target.value)} aria-label={`${NAMES[kind]} toward ${name}`} /></label>
      <button type="button" className="btn btn-primary" disabled={busy || value < 1} onClick={() => { pay(value); setN(''); }}>Pay {amount(kind, value)}</button></div>}
  </div>;
}

export default function CampTab({ heroId, diceMode, changeDice }) {
  const { posse, activeHeroId } = usePosse(), id = heroId ?? activeHeroId, hero = posse.find((h) => (h.id || h.localId) === id);
  const { camp, ctx, save, act, stage, sheet, busy, error, ask } = useCamp(diceMode, id);
  const [log, setLog] = useState([]), [title, setTitle] = useState(''), [all, setAll] = useState(false);
  if (!hero) return <p>Choose a Hero first.</p>;
  const { stay } = camp, at = stay.visits[id], here = at && campLocation(at, camp), open = stay.phase === 'visit';
  const tell = (name, lines) => { setTitle(name); setLog(lines); };

  const visit = (loc) => act(async () => {
    if (await ask({ title: `Visit the ${loc.name}?`, message: 'Each Hero visits one Location each Day.', options: ['Visit'] }) !== 0) return;
    if (!await save([], (c) => (c.stay.phase !== 'visit' || c.stay.visits[id] || awayToday(c, id) || closed(c, loc.id) ? null : { camp: { ...c, stay: { ...c.stay, visits: { ...c.stay.visits, [id]: loc.id } } } }))) return;
    tell('', []);
    const met = await arrive(ctx, id, loc.id);
    if (met.length) tell(loc.name, met);
    const now = ctx.camp().stay;
    if (now.flags.hounds && !Object.entries(now.visits).some(([h, l]) => h !== id && l === loc.id) && await ctx.choose('Circling Grinthor Hounds: will another Hero visit here today?', ['No, I am alone', 'Yes']) !== 1) tell('Circling Grinthor Hounds', await hounds(ctx, id));
  });
  const pay = (key, n) => act(async () => {
    const name = campEntry(key)?.name, loc = key.replace('level_', ''), before = levelOf(ctx.camp(), loc);
    if (!await save([id], (c, h) => { const out = c.stay.phase === 'visit' && c.stay.visits[id] === (campEntry(key)?.at || loc) && payInto(h, c, key, n); return out ? { camp: out.camp, heroes: [out.hero] } : null; })) return;
    const now = ctx.camp(), done = name ? now.upgrades.includes(key) : levelOf(now, loc) > before;
    tell(name || campLocation(loc, camp).name, [done ? (name ? `${name} is done.` : `The ${campLocation(loc, camp).name} is now Level ${ROMAN[levelOf(now, loc)]}.`) : 'Paid. The rest can be paid by any Hero here, now or later.']);
  });
  const use = (entry) => act(async () => {
    const latest = ctx.get(id), price = heroPrice(entry, latest, ctx.camp()), forget = entry.removable && knows(latest, bare(entry.id));
    const question = ASK[entry.run] || (entry.upgrade && ASK.upgrade), asked = question ? await question(ctx, id, entry) : {};
    if (!asked) return;
    const uidAlly = uid();
    if (entry.party) {
      const all = posse.filter((h) => (h.rosterStatus ?? 'active') === 'active').flatMap((h) => h.allies || []).filter((a) => !a.dead && a.card === entry.ally).length;
      if (all >= entry.most) { tell(entry.name, [`The Hero Party may have ${entry.most}.`]); return; }
    }
    if (entry.kind === 'ally') {
      const i = await ctx.choose(`${entry.name}: which side of the card?`, ['Advanced: a model on the board', 'Basic: a Token you discard to use']);
      if (i < 0) return;
      asked.side = i ? 'basic' : 'advanced';
      const why = hireProblem(posse, allyOf(entry), asked.side, { hero: latest });
      if (why) { tell(entry.name, [why]); return; }
    }
    const cost = asked.cost || (forget && entry.freeRemove ? {} : price), what = [entry.text.join(' '), asked.name && `On: ${asked.name}`, `Cost: ${costText(cost)}`].filter(Boolean).join('\n');
    if (await ask({ title: forget ? `Remove ${entry.name}?` : entry.name, message: what, options: [forget ? 'Remove it' : costText(cost) === 'Free' ? 'Do it' : `Pay ${costText(cost)}`] }) !== 0) return;
    // Everything without dice is paid for and received in one save.
    const make = forget ? (h) => { const c = normalizeConditionsObject(h.conditions); return { conditions: { ...c, permanent: c.permanent.filter((x) => x?.camp !== entry.id) } }; }
      : entry.kind === 'ability' || entry.kind === 'honor' ? (h) => learnPatch(h, entry)
        : entry.kind === 'ally' ? (h) => ({ allies: hire({ ...h, gold: 0 }, { card: allyOf(entry), kind: asked.side }, 0, posse, uidAlly).allies })
          : entry.kind === 'stash' ? (h) => addCampToken(h, entry.stash.name)
          : entry.kind === 'boost' && !entry.run ? (h) => { const c = normalizeConditionsObject(h.conditions); return { conditions: appendTemporary({ ...c, temporary: entry.stimm ? c.temporary.filter((x) => !x?.stimm) : c.temporary }, forNext(entry, uid())) }; } : null;
    // Requisition draws from a separate deck, so reserve that shared use first.
    if (entry.run && entry.run !== 'requisition') {
      let lines;
      const saved = await stage(async draft => {
        const h = draft.get(id), paid = charge(h, draft.camp(), entry, cost);
        if (!paid) return;
        draft.edit(() => paid.camp);
        draft.set(id, { ...paid.hero, ...goodsPatch({ ...h, ...paid.hero }, entry, asked, make) });
        lines = await runService(draft, entry, asked);
      });
      if (saved) tell(entry.name, lines);
      else if (!lines) tell(entry.name, ['This service is no longer available. Check the cost and your visit.']);
      return;
    }
    const ok = await save([id], (c, h) => {
      const paid = charge(h, c, entry, cost);
      if (!paid) return null;
      const got = goodsPatch({ ...h, ...paid.hero }, entry, asked, make);
      return entry.run || got ? { camp: paid.camp, heroes: [{ ...paid.hero, ...got }] } : null;
    });
    if (!ok) return;
    if (entry.id === 'camp_mutant' && asked.side === 'advanced') {
      const [a, b] = await ctx.roll(2, 6, 'Trench Mutant: two Mutations');
      ctx.set(id, (h) => changeAlly(h, uidAlly, (x) => { const one = mutate(x, a); return one.dead ? one : mutate(one, b); }));
      tell(entry.name, [`Rolled ${a} and ${b}. ${a === b ? 'The same Mutation twice: he is turned into a pile of goo.' : 'Both are on his card.'}`]); return;
    }
    if (entry.run) tell(entry.name, await runService(ctx, entry, asked));
    else tell(entry.name, [forget ? 'Removed.' : entry.token ? `1 ${entry.token} Token is in your Side Bag.` : entry.item ? `${entry.name} is in your inventory.` : entry.upgrade ? `${entry.name} is on your ${asked.name}.` : entry.kind === 'stash' ? `You have ${ctx.get(id).campTokens?.[entry.stash.name] || 1}. It is on your Hero page, under Pelts and Camp Tokens.` : entry.kind === 'boost' ? 'Ready for the next Adventure.' : entry.kind === 'ally' ? 'Joins you. You find him with your Allies, on your Hero page.' : 'Yours for good.']);
  });
  const store = (fn) => act(() => save([id], (c, h) => { const out = fn(h, c); return out && { camp: out.camp, heroes: [out.hero] }; }));
  const money = (what, sign) => act(async () => { const max = sign > 0 ? Math.min(Number(hero[FIELD[what]]) || 0, what === 'darkStone' ? storeRoom(camp).darkStone : Infinity) : camp.store[what], n = await ctx.number(`${sign > 0 ? 'Store' : 'Take'} how much ${NAMES[what]}?`, { min: 0, max, initial: max }); if (n > 0) await save([id], (c, h) => { const out = moveStore(h, c, what, sign * n); return out && { camp: out.camp, heroes: [out.hero] }; }); });

  const level = here && levelOf(camp, here.id), next = here && levelCost(camp, here.id), mine = (e) => all || !blocked(e, hero, camp)?.endsWith(' only.');
  const tabs = here ? [...new Set(entriesAt(here.id, camp).map((e) => e.tab))] : [], hired = oldAllies(hero);
  return <div className="hero-town camp">
    {sheet}
    <div className="town-row"><h2>{campSet(camp).name}</h2>
      <select aria-label="Camp dice mode" value={diceMode || 'auto'} onChange={(e) => changeDice(e.target.value)}><option value="auto">Dice · Auto</option><option value="manual">Dice · Manual</option></select></div>
    <div className="town-wallet"><span>Gold <b>${Number(hero.gold) || 0}</b></span><span>Dark Stone <b>{Number(hero.darkStone) || 0}</b></span><span>Grit <b>{Number(hero.currentGrit) || 0}</b></span>{camp.kind === 'viking' && <span>Pelts <b>{Number(hero.pelts) || 0}</b></span>}</div>
    {open && awayToday(camp, id) && <p role="alert" className="camp-alert">{awayToday(camp, id)}</p>}
    <CampStatus camp={camp} />
    {error && <p role="alert" className="camp-alert">{error}</p>}
    {!open && <p className="town-box">{stay.phase === 'over' ? 'You are not in Camp now. The DM starts the Camp Stay.' : stay.phase === 'event' ? 'A new Day. Waiting for the DM to roll the Daily Event.' : 'Night has fallen. The DM starts the next Day, or ends the Camp Stay.'}</p>}
    {log.length > 0 && <section className="town-box">{title && <h3>{title}</h3>}<CampLog lines={log} /></section>}
    {here && open ? <section className="town-box">
      <div className="town-row"><h3>{here.name}</h3><b>Level {ROMAN[level]}</b></div>
      {next && <details><summary>Level {ROMAN[level + 1]}{stay.leveled.includes(here.id) ? ': next Camp Stay' : `: ${costText(next)} together`}</summary>
        <ul>{here.bonus[level + 1].map((t) => <li key={t}>{t}</li>)}</ul>
        {stay.flags.noBuild ? <p>Comms Blackout: no Levels this Camp Stay.</p> : <Fund name={here.name} cost={next} paid={camp.funds['level_' + here.id]} hero={hero} busy={busy} pay={(n) => pay('level_' + here.id, n)} />}</details>}
      <label className="camp-all"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show what only other Heroes can use</label>
      {tabs.map((tab) => { const list = entriesAt(here.id, camp).filter((e) => e.tab === tab && mine(e)); return list.length > 0 && <details key={tab} className="camp-tab"><summary>{tab} <small>{list.length}</small></summary>
        {list.map((e) => { const why = blocked(e, hero, camp), cost = heroPrice(e, hero, camp), poor = !why && e.kind !== 'camp' && !e.cost.rolled && !canPay(hero, cost), forget = e.removable && knows(hero, bare(e.id));
          return <article key={e.id} className="camp-entry"><div className="town-row"><h4>{e.name}</h4><b>{costText(e.cost.rolled ? e.cost : cost)}</b></div>
            {e.text.map((t) => <p key={t}>{t}</p>)}<TableHelp own={e.table || null} text={/printed Ally card/.test(e.text.join(' ')) ? 'printed Ally card' : ''} />{e.item && e.item.upgradeSlots > 0 && <p><small>{e.item.upgradeSlots} Upgrade Slot{e.item.upgradeSlots === 1 ? '' : 's'}</small></p>}
            {why ? <p className="town-hint">{why}</p> : e.kind === 'camp' ? <Fund name={e.name} cost={cost} paid={camp.funds[e.id]} hero={hero} busy={busy} pay={(n) => pay(e.id, n)} free="Build it" />
              : <button type="button" className="btn btn-primary" aria-label={e.name} disabled={busy || poor} onClick={() => use(e)}>{poor ? 'You cannot afford this' : forget ? (e.freeRemove ? 'Remove it' : 'Pay to remove it') : e.kind === 'service' ? 'Do this' : e.kind === 'ally' ? 'Hire' : 'Get this'}</button>}
          </article>; })}</details>; })}
    </section> : <section className="town-directory"><h3>Locations</h3>
      {campSet(camp).locations.map((l) => { const why = closed(camp, l.id); return <button key={l.id} type="button" className="camp-place" disabled={busy || !open || !!why || !!awayToday(camp, id)} onClick={() => visit(l)}>
        <span><strong>{l.name}</strong><small>{why || l.about}</small></span>{unlocked(camp, l.id) && <b>Level {ROMAN[levelOf(camp, l.id)]}</b>}</button>; })}</section>}
    {hired.length > 0 && isTrederran(hero) && <section className="town-box"><h3>Your Trederran Allies</h3>{hired.map((a) => <div key={a.id} className="camp-entry"><h4>{a.campAlly}</h4><p>{a.text}</p><TableHelp text="printed Ally card" />
      <button type="button" className="btn" disabled={busy} onClick={() => act(async () => { if (await ask({ title: `Is the ${a.campAlly} gone?`, message: 'Killed, or discharged by you.', options: ['Remove'] }) === 0) ctx.set(id, (h) => ({ conditions: removeConditionById(h.conditions, a.id) })); })}>Killed or discharged</button></div>)}</section>}
    <details className="town-box"><summary>Camp Storage</summary>
      <p className="town-hint">For all Heroes. Any Gold, up to {10 * camp.size} Dark Stone and {5 * camp.size} Weight of Items.</p>
      {['gold', 'darkStone'].map((k) => <div key={k} className="town-row"><span>{NAMES[k]} <b>{camp.store[k]}</b></span><span className="camp-pair"><button type="button" className="btn" disabled={busy || stay.phase === 'over'} onClick={() => money(k, 1)}>Store</button><button type="button" className="btn" disabled={busy || stay.phase === 'over' || !camp.store[k]} onClick={() => money(k, -1)}>Take</button></span></div>)}
      {camp.store.items.map((i) => <div key={i.id} className="town-row"><span>{i.name}</span><button type="button" className="btn" disabled={busy || stay.phase === 'over'} onClick={() => store((h, c) => takeStored(h, c, i.id))}>Take</button></div>)}
      {stay.phase !== 'over' && (hero.inventory || []).some((i) => i?.name) && <label>Store an Item from your inventory<select value="" disabled={busy} onChange={(e) => { const item = e.target.value; store((h, c) => storeItem(h, c, item)); }}><option value="">Choose…</option>{hero.inventory.filter((i) => i?.name && i.id).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></label>}
    </details>
  </div>;
}
