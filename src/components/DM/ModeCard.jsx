import React, { useState } from 'react';
import HeroicEfforts from '../HeroicEfforts';
import { heroicCard } from '../../data/heroicEfforts';
import OneShotShop from '../OneShotShop';
import CardActions from './CardActions';
import { exploreDice } from './exploreDice';
import { BIG_SCORE_ROLES, COMPLICATIONS, MODES, WARRANTS } from '../../data/adventureModes';
import { missionById } from '../../data/missions';
import { changeTokens, drawWarrant, modeAllowed, modesOf, pickRole, startModes } from '../../utils/adventureModes';

const idOf = (h) => h.id || h.localId;
const Fold = ({ title, children, ...rest }) => <details className="rounded border border-amber-700 bg-amber-50 text-sm text-stone-900" {...rest}>
  <summary className="flex min-h-[44px] cursor-pointer items-center !px-3 font-bold">{title}</summary><div className="space-y-3 px-3 pb-3">{children}</div></details>;
const Rules = ({ mode }) => mode.rules.map(([name, text]) => <p key={name} className="break-words"><b>{name}.</b> {text}</p>);
const btn = 'btn min-h-[44px]';
const complication = (id) => COMPLICATIONS.find((c) => c.id === id);
const role = (id) => BIG_SCORE_ROLES.find((r) => r.id === id);
const warrant = (id) => WARRANTS.find((w) => w.id === id);

/** A tick box for every optional mode, with its rules. */
function ModeList({ on, own, heroes, toggle }) {
  // Modes for any Posse come first, the ones this Posse cannot use last.
  const rank = (m) => (['heroic', 'oneShot'].includes(m.id) ? 0 : modeAllowed(m, heroes) || on.includes(m.id) ? 1 : 2);
  return [...MODES].sort((a, b) => rank(a) - rank(b)).map((m) => { const allowed = modeAllowed(m, heroes);
    return <div key={m.id} className="!mt-0 border-t border-amber-700/40">
      <label className="flex min-h-[44px] items-center gap-3 font-bold"><input type="checkbox" className="h-6 w-6 shrink-0" checked={on.includes(m.id)} disabled={(!allowed && !on.includes(m.id)) || m.id === own} onChange={() => toggle(m)} />
        <span>{m.name}</span></label>
      {m.id === own && <p>This Mission always uses it.</p>}
      {!allowed && <p>Needs {m.needs.map((k) => (/^[AEIOU]/.test(k) ? 'an ' : 'a ') + k).join(' or ')} Hero in the Posse.</p>}
      <details><summary className="flex min-h-[44px] cursor-pointer items-center underline">What it does</summary><div className="space-y-2"><Rules mode={m} /></div></details>
    </div>; });
}
const modeTitle = (on) => <span>Optional modes<small className="block font-normal">{on.length ? 'On: ' + on.map((id) => MODES.find((m) => m.id === id)?.name).join(', ') : 'All off. Heroic Efforts, One Shot, The Next Big Score and more'}</small></span>;

/** Setup: which optional modes to play with. All are off until ticked. */
export function ModePicker({ draft, setDraft, heroes = [] }) {
  const own = missionById(draft.card)?.mode;
  const selected = draft.modes || [];
  const on = MODES.filter((m) => m.id === own || selected.includes(m.id)).filter((m) => modeAllowed(m, heroes)).map((m) => m.id);
  const toggle = ({ id }) => setDraft({ ...draft, modes: selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id] });
  return <Fold title={modeTitle(on)}>
    <p>These can be added to any Mission. Their cards are only used while they are on. You can also change them during the Adventure.</p>
    <ModeList {...{ on, own, heroes, toggle }} />
  </Fold>;
}

function BigScore({ mode, score, posse, save, world, manual, missionId }) {
  const cash = posse.filter((h) => score.tokens[idOf(h)] > 0);
  const last = score.last && complication(score.last);
  return <Fold title={`${mode.name} · ${score.complications.length} complication${score.complications.length === 1 ? '' : 's'}`} open>
    {last && <p role="status" className="rounded border-2 border-amber-700 p-2"><b>Latest Complication: {last.name}.</b> {last.text}</p>}
    <div className="space-y-3">{posse.map((h) => { const id = idOf(h), mine = role(score.picks[id]), n = score.tokens[id] || 0, name = h.name || 'Hero';
      return <div key={id} className="space-y-1">
        <div className="flex flex-wrap items-center gap-2"><b className="mr-auto">{name}</b>
          <button type="button" className={btn} aria-label={`Remove a Score Token from ${name}`} disabled={!n} onClick={() => save(changeTokens(score, id, -1))}>−</button>
          <span>{n} Score</span>
          <button type="button" className={btn} aria-label={`Give ${name} a Score Token`} onClick={() => save(changeTokens(score, id, 1))}>+</button></div>
        <select aria-label={`Role for ${name}`} className="select select-bordered min-h-[44px] w-full" value={score.picks[id] || ''}
          onChange={(e) => save(pickRole(score, id, e.target.value || score.picks[id]))}>
          <option value="">Choose a Role</option>
          {score.roles.filter((r) => r === score.picks[id] || !Object.values(score.picks).includes(r)).map((r) => <option key={r} value={r}>{role(r).name}</option>)}
        </select>
        {mine && <p>{mine.text}</p>}
      </div>; })}</div>
    <p>Roles are chosen in Initiative order, highest first.</p>
    {score.complications.filter((id) => !complication(id).again && id !== 'recognized').map((id) => <div key={id} className="flex items-start gap-2 border-t border-amber-700/40 pt-2">
      <p className="mr-auto min-w-0"><b>{complication(id).name}.</b> {complication(id).text}</p>
      <button type="button" className={btn} onClick={() => save({ ...score, complications: score.complications.filter((c) => c !== id), ...(score.last === id ? { last: null } : {}) })}>Cancel</button></div>)}
    <Fold title="End of the Adventure: turn in Score Tokens">
      {!cash.length ? <p>No Hero has any Score Tokens.</p> : <CardActions key={missionId + JSON.stringify(score.tokens)} world={world} manual={manual}
        card={{ name: 'Score Tokens', effect: '', rules: cash.map((h) => ({ action: `${h.name} · ${score.tokens[idOf(h)]} Score`, text: `Draw ${score.tokens[idOf(h)]} Loot card${score.tokens[idOf(h)] === 1 ? '' : 's'}.` })) }} />}
    </Fold>
    <Fold title="Rules"><Rules mode={mode} /></Fold>
  </Fold>;
}

function Plain({ mode }) { return <Fold title={mode.name}><Rules mode={mode} /></Fold>; }

const OneShot = ({ mode, posse }) => <Fold title="One Shot · Bonus Upgrades"><OneShotShop posse={posse} /><Fold title="Rules"><Rules mode={mode} /></Fold></Fold>;

function Heroic({ mode, posse, state, dm, world, manual }) {
  const last = dm && state?.last, card = last && heroicCard(last.card);
  return <Fold title="Heroic Efforts"><HeroicEfforts posse={posse} />
    {card?.rules.length > 0 && <CardActions key={last.at} world={world} manual={manual} card={{ name: `${card.name} · ${last.hero}`, effect: '', rules: card.rules }} />}
    <Fold title="Rules"><Rules mode={mode} /></Fold></Fold>;
}

function Badlands({ mode, world, manual, missionId }) {
  return <Fold title={mode.name}><Rules mode={mode} />
    <CardActions key={missionId + 'badlands'} world={world} manual={manual} card={{ name: 'Badlands Loot', effect: '', rules: [{ plain: 'Each Hero who drew Loot may roll a D6.' }, { action: 'Rolled 1 or 2', text: 'Gain 1 Dark Stone.' },
      { action: 'Rolled 3', text: 'Gain 2 Dark Stone.' }, { action: 'Rolled 4 or 5', text: 'Draw a Gear card.' }, { action: 'Rolled 6', text: 'Draw an Artifact.' }] }} />
  </Fold>;
}

function Justice({ mode, world, manual, missionId }) {
  return <Fold title={mode.name}><Rules mode={mode} />
    <CardActions key={missionId + 'justice'} world={world} manual={manual} card={{ name: 'Justice is Served', effect: '', rules: [{ plain: 'If the Mission succeeds, each Hero who is not Law rolls a D6.' }, { action: 'Law Heroes, and Heroes who rolled 4+', text: 'Gain +1 Sanity.' }] }} />
  </Fold>;
}

function Warrant({ mode, state: s, save, world, manual, missionId }) {
  const card = warrant(s.card);
  return <Fold title={`Warrant · ${card ? card.name : 'none drawn'}`} open={!card || undefined}>
    {card ? <p><b>{card.name}.</b> {card.text}</p> : <Rules mode={mode} />}
    {!card && <button type="button" className={btn + ' btn-primary w-full'} onClick={() => save({ card: drawWarrant(), markers: 0 })}>Draw a Warrant</button>}
    <select aria-label="Warrant drawn at the table" className="select select-bordered min-h-[44px] w-full" value={s.card || ''} onChange={(e) => save({ card: e.target.value || null, markers: 0 })}>
      <option value="">{card ? 'No Warrant' : 'Or pick the one you drew'}</option>{WARRANTS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
    {s.card === 'for_questioning' && <CardActions key={missionId + 'q'} world={world} manual={manual} card={{ name: card.name, effect: '', rules: [{ action: 'A Law Hero defeated an Enemy with a Combat Hit', text: 'Gain 10 XP. Gain $25.' }] }} />}
    {s.card === 'stolen_goods' && <CardActions key={missionId + 's'} world={world} manual={manual} card={{ name: card.name, effect: '', rules: [{ action: 'A Clue was found (Law Heroes)', text: 'Recover 1 Grit.' }] }} />}
    {s.card === 'search_and_seizure' && <>
      <div className="flex items-center gap-2"><b className="mr-auto">Markers here: {s.markers}</b>
        <button type="button" className={btn} aria-label="Remove a marker" disabled={!s.markers} onClick={() => save({ ...s, markers: s.markers - 1 })}>−</button>
        <button type="button" className={btn} aria-label="Add a marker" onClick={() => save({ ...s, markers: s.markers + 1 })}>+</button></div>
      {s.markers > 0 && <CardActions key={missionId + 'm' + s.markers} world={world} manual={manual} card={{ name: card.name, effect: '', rules: [{ action: 'End of the Adventure (Law Heroes)', text: `Gain $${s.markers * 50}.` }] }} />}</>}
  </Fold>;
}

/** The modes in play, for the DM. `save(id, state)` stores one mode, null turns it off. */
export default function ModeCards({ mission, posse, save, world, manual }) {
  const on = modesOf(mission), own = missionById(mission.card)?.mode;
  const toggle = ({ id, name }) => {
    if (!mission.modes?.[id]) return save(id, startModes([id], posse)?.[id] ?? null);
    if (window.confirm(`Turn off ${name}? Its cards and counters in this Adventure are cleared.${id === 'oneShot' ? ' Heroes keep what they bought until the Adventure ends.' : ''}`)) save(id, null);
  };
  return <section className="space-y-2" aria-label="Optional modes">{on.map((mode) => {
    const rest = { mode, world, manual, missionId: mission.id, save: (next) => save(mode.id, next) };
    return mode.id === 'bigScore' ? <BigScore key={mode.id} {...rest} score={mission.modes.bigScore} posse={posse} />
      : mode.id === 'warrants' ? <Warrant key={mode.id} {...rest} state={mission.modes.warrants} />
        : mode.id === 'justice' ? <Justice key={mode.id} {...rest} /> : mode.id === 'badlands' ? <Badlands key={mode.id} {...rest} /> : mode.id === 'oneShot' ? <OneShot key={mode.id} mode={mode} posse={posse} /> : mode.id === 'heroic' ? <Heroic key={mode.id} {...rest} posse={posse} state={mission.modes.heroic} dm /> : <Plain key={mode.id} {...rest} />;
  })}
    <Fold title={modeTitle(on.map((m) => m.id))}><ModeList {...{ own, toggle }} on={on.map((m) => m.id)} heroes={posse} /></Fold></section>;
}

/** The same, to read on a Hero's own phone. */
export function ModeSummary({ mission, posse }) {
  const { bigScore: score, warrants } = mission?.modes || {};
  const card = warrants?.card && warrant(warrants.card);
  return <>
    {score && <Fold title="The Next Big Score">
      {posse.map((h) => { const mine = role(score.picks[idOf(h)]); return <p key={idOf(h)}><b>{h.name} · {score.tokens[idOf(h)] || 0} Score{mine && ' · ' + mine.name}</b>{mine && <><br />{mine.text}</>}</p>; })}
      {score.complications.filter((id) => !complication(id).again && id !== 'recognized').map((id) => <p key={id}><b>{complication(id).name}.</b> {complication(id).text}</p>)}
    </Fold>}
    {modesOf(mission).filter((m) => !['bigScore', 'warrants'].includes(m.id)).map((m) => (m.id === 'oneShot' ? <OneShot key={m.id} mode={m} posse={posse} /> : m.id === 'heroic' ? <Heroic key={m.id} mode={m} posse={posse} /> : <Plain key={m.id} mode={m} />))}
    {card && <Fold title={'Warrant · ' + card.name}>
      {warrants.card === 'search_and_seizure' && <p aria-live="polite"><b>Sanity markers on this Warrant · {warrants.markers ?? 0}</b></p>}
      <p>{card.text}</p>
    </Fold>}
  </>;
}

/** Rolls a new Complication, again if it is already in play. null if the table roll was cancelled. */
export function rollComplication(score, manual, fresh) {
  for (;;) {
    const die = manual ? exploreDice(1, 'Complication (roll again if it is in play)')?.[0] : 1 + Math.floor(Math.random() * 6);
    if (!die) return null;
    if (fresh(score, die)) return die;
  }
}
