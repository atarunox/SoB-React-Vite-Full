import { useAdventure } from '../../context/AdventureContext';
import { journeyChange } from '../../utils/mission.mjs';
import React, { useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { emptyField } from '../../hooks/useBattlefield';
import { scoreBattle, victory, survivors } from '../../utils/battle.mjs';
import { d3 } from '../../utils/diceHelpers';

function Recovery({ hero, field, commit }) {
  const id = hero.id || hero.localId;
  const saved = field.healed[id];
  const hp = Math.max(0, hero.maxHealth - hero.currentHealth) || 0;
  const sanity = Math.max(0, hero.maxSanity - hero.currentSanity) || 0;
  const total = Math.min(saved?.roll || 0, hp + sanity);
  const splits = Array.from({length:total + 1}, (_,i) => i).filter(n => n <= hp && total-n <= sanity);
  function record(value, patches = []) {
    return commit(f => ({...f, healed:{...f.healed, [id]:value}}), patches);
  }
  if (saved?.done) return <span>Healed +{saved.hp} HP · +{saved.sanity} Sanity</span>;
  if (!hp && !sanity) return <span>Full health and sanity</span>;
  if (!saved) return <button className="btn" onClick={() => record({roll:d3()})}>Roll healing for {hero.name}</button>;
  return <div className="flex flex-wrap gap-2 items-center">
    D3 rolled {saved.roll}
    {splits.map(n => <button key={n} className="btn" onClick={() =>
      record({...saved, done:true, hp:n, sanity:total-n}, [{id,
        currentHealth:Number(hero.currentHealth)+n, currentSanity:Number(hero.currentSanity)+total-n}])}>
      Heal +{n} HP · +{total-n} Sanity
    </button>)}
  </div>;
}

export default function FightResults({ posse, openDrawer }) {
  const { battle:{ field, commit, mode } } = useCombatState();
  const adventure = useAdventure();
  const { groups, rewards, loot } = field;
  const [adjustments, setAdjustments] = useState({});
  const { awards, kills } = scoreBattle(groups);
  const heroes = posse.map(h => {
    const id = h.id || h.localId;
    const row = awards[id] || {};
    const xp = Number(adjustments[field.fightId + id] ?? ((row.killXP || 0) + (row.woundXP || 0)));
    return { id, h, row, xp };
  });
  if (!groups.length) return <section className="space-y-3">
    <h2 className="text-xl font-bold">Fight results</h2>
    <p>No active fight. Draw a threat to begin.</p>
    <button className="btn" onClick={() => openDrawer('enemies')}>Go to enemies</button>
  </section>;

  const won = victory(groups);
  const unclaimed = loot.filter(c => !c.claimedBy).length;
  const pending = heroes.some(({id,h}) => !field.healed[id]?.done &&
    (h.currentHealth < h.maxHealth || h.currentSanity < h.maxSanity));
  async function award() {
    if (kills.some(k => !heroes.some(r => r.id === k.killer)) &&
      !window.confirm('Some kills have no active hero assigned. Award the displayed totals anyway?')) return;
    const totals = Object.fromEntries(heroes.map(({id,xp}) => [id,xp]));
    const patches = heroes.filter(r => r.xp).map(({id,h,xp}) => ({id,xp:Number(h.xp || 0)+xp}));
    await commit(f => !f.rewards && victory(f.groups) && {...f,rewards:totals}, patches);
  }
  async function finish() {
    if (pending && !window.confirm('Close the fight without using the remaining healing?')) return;
    if (!field.bonusDrawn && !window.confirm('Close without drawing fight loot?')) return;
    const { active, mission } = adventure.state;
    const change = active && mission ? journeyChange(adventure, { fights: mission.fights + 1 }) : null;
    const saved = await commit(f => f.rewards && !f.loot.some(c => !c.claimedBy) && emptyField(), [], false, change);
    if (saved) openDrawer('enemies');
  }
  return <section className="space-y-4 text-stone-900">
    <header className="rounded-lg bg-stone-900 text-amber-50 p-4">
      <div className="text-xs uppercase tracking-widest">Round {field.turn.round} · {mode}</div>
      <h2 className="text-2xl font-bold">{won ? 'Victory' : 'Fight in progress'}</h2>
      <p>{kills.length} defeated · {groups.reduce((n,g) => n+survivors(g).length,0)} standing</p>
    </header>
    {kills.map(k => <div className="flex flex-wrap gap-2 items-center" key={k.groupId+k.index}>
      <b className="mr-auto">{k.name} #{k.index+1} · {k.unknown ? 'Check card XP' : k.base+' XP'}</b>
      <select aria-label={'Kill credit for '+k.name+' #'+(k.index+1)} className="border rounded p-2" disabled={!!rewards}
        value={k.killer || ''} onChange={e => {
          const killer = e.target.value;
          commit(f => ({...f, groups:f.groups.map(g => g.id !== k.groupId ? g : {...g,
            figures:{...g.figures, [k.index]:{...g.figures[k.index],killer}}})}));
        }}>
        <option value="">Unassigned</option>
        {heroes.map(({id,h}) => <option key={id} value={id}>{h.name}</option>)}
      </select>
    </div>)}
    {!won && <p>Defeat the remaining enemies before awarding XP.</p>}
    {won && <>
      <h3 className="font-bold text-lg">{rewards ? 'XP awarded' : 'Review XP'}</h3>
      {!rewards && <p className="text-sm">Kill credit awards base XP. Per-wound XP goes to the attacker and excludes overkill. Adjust totals for special rules or manual damage.</p>}
      {heroes.map(({h,id,row,xp}) => <article key={id} className="border rounded-lg bg-amber-50 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <strong>{h.name}</strong>
          {rewards ? <b>+{rewards[id] || 0} XP</b> :
            <label>XP <input aria-label={h.name+' XP award'} type="number" className="w-20 border p-1" min="0" value={xp}
              onChange={e => setAdjustments({...adjustments,[field.fightId+id]:e.target.value})} /></label>}
        </div>
        <p className="text-sm">Kills {row.killXP || 0} · Wounds {row.woundXP || 0} · Extra loot {row.bonusLoot || 0}</p>
        <Recovery hero={h} field={field} commit={commit} />
      </article>)}
      {!rewards && <button className="btn btn-primary" disabled={!heroes.length || heroes.some(({xp,h}) =>
        !Number.isSafeInteger(xp) || xp < 0 || !Number.isSafeInteger(Number(h.xp || 0)+xp))} onClick={award}>Award posse XP</button>}
      <div className="border-t pt-3 flex flex-wrap items-center gap-2">
        <button className="btn" onClick={() => openDrawer('loot')}>Open loot pool ({unclaimed} unclaimed)</button>
        <button className="btn btn-primary" disabled={!rewards || !!unclaimed} onClick={finish}>Close fight</button>
      </div>
      <p className="text-sm">Closing clears enemies, initiative and claimed cards. Adventure progress and hero markers stay in place.</p>
    </>}
  </section>;
}
