import React, { useState } from 'react';
import HeroSheet from '../HeroSheet';
import TargetPicker from '../TargetPicker';
import { usePosse } from '../../context/PosseContext';
import { useAdventure } from '../../context/AdventureContext';
import { useCombatState } from '../../hooks/useCombatState';
import { attackTargets } from '../../utils/attackTargets';
import { dealt, hitWounds, protection, toArmor } from '../../utils/tableHits';
import { figures } from '../../utils/battle.mjs';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { groupMechanics } from '../../utils/enemyMechanics';
import { isDead } from '../../utils/heroConditions';
import { rollND } from '../../utils/diceHelpers';
import './TableHits.css';

const idOf = (h) => h.id || h.localId;
const PAD = Array.from({ length: 12 }, (_, i) => i + 1);

/** For dice rolled at the table: who hit, whom, and the damage on the dice. Defense, Armor and XP are worked out. */
export default function TableHits({ groupId = null, index = null, attacker = '', close }) {
  const { posse } = usePosse(), { state } = useAdventure(), { battle: { field, commit } } = useCombatState();
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active' && !isDead(h));
  const [who, setWho] = useState(heroes.some((h) => idOf(h) === attacker) ? attacker : heroes.length === 1 ? idOf(heroes[0]) : '');
  const [aim, setAim] = useState({ id: groupId == null ? '' : String(groupId), index: index == null ? '' : String(index) });
  const [hits, setHits] = useState([]), [crit, setCrit] = useState(false), [ignores, setIgnores] = useState(false), [other, setOther] = useState('');
  const [own, setOwn] = useState(''), [skipArmor, setSkipArmor] = useState(false), [saved, setSaved] = useState(null), [dice, setDice] = useState([]);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [last, setLast] = useState(null);
  const hero = heroes.find((h) => idOf(h) === who);
  const targets = attackTargets(state, hero, field.groups, null).map((t) => ({ ...t, reach: true }));
  const target = targets.find((t) => t.groupId === aim.id && String(t.index) === aim.index && t.hp) || (!aim.id && targets.length === 1 ? targets[0] : null);
  // Damage already on the pad belongs to the figure and HP the DM saw.
  const changed = hits.length > 0 && (aim.hp !== target?.hp || aim.fight !== field.fightId);
  const level = Math.max(1, ...heroes.map((h) => Number(h.level) || 1));
  const p = target && protection(target.group, { cunning: hero && calculateCurrentStats(hero).Cunning, level, defense: own === '' ? undefined : Number(own) });
  const before = p ? toArmor(hits, p) : 0, armor = p && !skipArmor ? p.armor : null, blocked = armor && before ? Math.min(before, saved ?? 0) : 0, wounds = before - blocked;
  const due = p?.unknown || (armor && before > 0 && saved == null);
  const worth = target && wounds > 0 ? dealt(target.group, target.index, wounds, hero ? who : '') : null, kills = target && wounds >= target.hp;
  const clear = () => { setHits([]); setCrit(false); setIgnores(false); setSkipArmor(false); setSaved(null); setDice([]); setOther(''); };
  const change = (list) => { setHits(list); setSaved(null); setDice([]); setError(''); };
  const select = (id, index) => {
    const model = targets.find(t=>t.groupId===id && String(t.index)===index);
    setAim({id,index,hp:model?.hp,fight:field.fightId});
    setOwn(''); setSaved(null); setDice([]); setError('');
  };
  const add = (damage) => {
    if (!hits.length) setAim({id:target.groupId,index:String(target.index),hp:target.hp,fight:field.fightId});
    change([...hits, { damage, crit, ignores }]); setCrit(false);
  };
  const rollArmor = () => { const d = rollND(before, 6); setDice(d); setSaved(d.filter((n) => n >= armor).length); };

  async function apply() {
    if (changed) return;
    setBusy(true); setError('');
    const fight = field.fightId, seen = target.hp;
    let prior;
    const next = await commit((f) => {
      const live = f.groups.find((g) => String(g.id) === target.groupId), figure = figures(live)[target.index];
      if (f.rewards || f.fightId !== fight || !figure?.alive || figure.hp !== seen) throw Error('The target changed. Check its Health and try again.');
      prior = live;
      return { ...f, groups: f.groups.map((g) => (g === live ? dealt(live, target.index, wounds, hero ? who : '').group : g)) };
    }, [], true);
    setBusy(false);
    if (!next) return setError('Not saved. The target may have changed, so check its Health and try again.');
    const text = `${hero ? hero.name : 'Someone'}: ${wounds} Wound${wounds === 1 ? '' : 's'} on ${target.group.name} #${target.index + 1}${kills ? ', killed' : ''}.`;
    setLast({ text, xp: worth.woundXP + worth.killXP, rev: next.rev, prior, death: kills ? groupMechanics(target.group).onDeath.map((d) => d.text) : [] });
    if (kills) setAim({ id: '', index: '' });
    clear();
    return undefined;
  }
  async function undo() {
    setBusy(true);
    const ok = await commit((f) => { if (f.rev !== last.rev) throw Error('The fight moved on.'); return { ...f, groups: f.groups.map((g) => (g.id === last.prior.id ? last.prior : g)) }; }, [], true);
    setBusy(false);
    if (ok) setLast(null); else setError('Too late to undo: something else changed. Use Heal on the Enemy instead.');
  }

  return <HeroSheet title="Enter table hits" close={close} busy={busy} footer={<button type="button" className="btn btn-primary" disabled={busy || changed || !target || !wounds || due || (!who && heroes.length > 0)} onClick={apply}>
    {p?.unknown ? 'Defense first' : due ? 'Armor first' : wounds ? `Deal ${wounds} Wound${wounds === 1 ? '' : 's'}` : 'Deal Wounds'}</button>}>
    <div className="table-hits">
      {last && <div role="status" className="hits-done"><p><b>{last.text}</b>{last.xp > 0 && ` +${last.xp} XP after the Fight.`}</p>{last.death.map((t) => <p key={t}>When killed: {t}</p>)}
        <button type="button" disabled={busy} onClick={undo}>Undo</button></div>}
      {error && <p role="alert">{error}</p>}
      <h3>Who hit?</h3>
      <div className="hits-who">{heroes.map((h) => <button type="button" key={idOf(h)} aria-pressed={who === idOf(h)} onClick={() => { setWho(idOf(h)); setSaved(null); setDice([]); }}>{h.name}</button>)}
        <button type="button" aria-pressed={who === 'none'} onClick={() => { setWho('none'); setSaved(null); setDice([]); }}>No Hero</button></div>
      <h3>Which Enemy?</h3>
      {changed && !busy && <p role="alert">The target changed. No hits applied. Check Health and tap a target to confirm.</p>}
      {targets.length ? <TargetPicker targets={targets} source={target?.groupId ?? ''} figure={target ? String(target.index) : ''} choose={select} /> : <p>No Enemies are standing.</p>}
      {target && <>
        <h3>Damage on the dice</h3>
        <p>Tap the full damage of each hit.{p.defense ? ` Defense ${p.defense} is taken off for you.` : p.unknown ? ' Fill in its Defense first.' : ' This Enemy has no Defense to take off.'}</p>
        {p.star && <label className="hits-star"><span>{p.star.rule || 'This Enemy has a special Defense.'}</span><span>Defense now</span>
          <input aria-label="Defense now" inputMode="numeric" type="number" min="0" max="20" value={own !== '' ? own : p.star.value ?? ''} onChange={(e) => { setOwn(e.target.value); setSaved(null); setDice([]); }} /></label>}
        {p.covers.map((c) => <p key={c.target + (c.text || '')}><b>Cover {c.target}+</b>{c.when === 'ask' && ' (when it applies)'}: roll a D6 for each hit first. Only enter the hits that get past it.</p>)}
        {p.tough && <p><b>Tough:</b> Critical Hits do not skip its Defense.</p>}
        {p.toughText && <p>{p.toughText}</p>}
        {p.cap != null && <p><b>Endurance:</b> at most {p.cap} Wounds from each hit.</p>}
        <div className="hits-kind">
          {!p.tough && <button type="button" aria-pressed={crit} onClick={() => setCrit(!crit)}>Critical Hit</button>}
          <button type="button" aria-pressed={ignores} onClick={() => setIgnores(!ignores)}>Ignores Defense</button>
        </div>
        <div className="hits-pad" role="group" aria-label="Damage of a hit">{PAD.map((n) => <button type="button" key={n} onClick={() => add(n)}>{n}</button>)}</div>
        <div className="hits-other"><label>More than 12<input inputMode="numeric" type="number" min="1" max="99" value={other} onChange={(e) => setOther(e.target.value)} /></label>
          <button type="button" disabled={!(Number(other) >= 1 && Number(other) <= 99)} onClick={() => { add(Math.floor(Number(other))); setOther(''); }}>Add hit</button></div>
        {hits.length > 0 && <ul className="hits-list">{hits.map((h, i) => { const r = hitWounds(h, p); return <li key={i}><span>{h.crit && !p.tough ? '★ ' : ''}{h.damage} damage{r.defense ? ` − ${r.defense} Defense` : ', no Defense'} = <b>{r.wounds} Wound{r.wounds === 1 ? '' : 's'}</b></span>
          <button type="button" aria-label={`Remove hit ${i + 1}`} onClick={() => change(hits.filter((_, n) => n !== i))}>✕</button></li>; })}</ul>}
        {p.armor && before > 0 && <section className="hits-armor" aria-label="Armor">
          <p><b>Armor {p.armor}+</b>{skipArmor ? ' is ignored.' : `: a D6 for each of the ${before} Wounds.`}{dice.length > 0 && ` Rolled ${dice.join(', ')}.`}</p>
          {!skipArmor && <div className="hits-saves"><button type="button" onClick={rollArmor}>Roll for me</button>
            <span>or blocked</span><button type="button" aria-label="Fewer blocked" disabled={!saved} onClick={() => { setDice([]); setSaved(saved - 1); }}>−</button><output>{saved ?? '?'}</output>
            <button type="button" aria-label="More blocked" disabled={saved >= before} onClick={() => { setDice([]); setSaved(saved == null ? 0 : saved + 1); }}>+</button></div>}
          <button type="button" aria-pressed={skipArmor} onClick={() => setSkipArmor(!skipArmor)}>Ignores Armor</button>
        </section>}
        {hits.length > 0 && !due && <p className="hits-total" role="status"><b>{wounds ? `${target.hp} → ${Math.max(0, target.hp - wounds)} HP${kills ? ' · Killed' : ''}` : 'No Wounds get through'}</b>
          {worth && hero && <span>{hero.name} · {worth.woundXP + worth.killXP} XP{worth.killXP > 0 && worth.woundXP > 0 ? ` (${worth.woundXP} for Wounds, ${worth.killXP} for the kill)` : ''}</span>}</p>}
        {!who && <p role="alert">Choose who hit, so the XP goes to the right Hero.</p>}
      </>}
    </div>
  </HeroSheet>;
}
