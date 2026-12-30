import {withVitals} from '../../utils/heroVitals';
import {fightReport} from '../../utils/fightReport';
import { useAdventure } from '../../context/AdventureContext';
import { journeyChange } from '../../utils/mission.mjs';
import React, { useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { emptyField } from '../../hooks/useBattlefield';
import { scoreBattle, victory, survivors } from '../../utils/battle.mjs';
import { isAllyId } from '../../utils/allies';
import { d3 } from '../../utils/diceHelpers';

import { isDead } from '../../utils/heroConditions';
import './Rewards.css';

const needsHealing = h => !isDead(h) && (h.currentHealth < h.maxHealth || h.currentSanity < h.maxSanity);

function Recovery({ hero, field, commit, manual }) {
  const id = hero.id || hero.localId;
  const saved = field.healed[id];
  const hp = Math.max(0, hero.maxHealth - hero.currentHealth) || 0;
  const sanity = Math.max(0, hero.maxSanity - hero.currentSanity) || 0;
  const total = Math.min(saved?.roll || 0, hp + sanity);
  const splits = Array.from({length:total + 1}, (_,i) => i).filter(n => n <= hp && total-n <= sanity);
  function record(value, patches = []) {
    return commit(f => ({...f, healed:{...f.healed, [id]:value}}), patches);
  }
  if (isDead(hero)) return <span>Dead · no recovery</span>;
  if (saved?.done) return <span>Healed +{saved.hp} HP · +{saved.sanity} Sanity</span>;
  if (!hp && !sanity) return <span>Full health and sanity</span>;
  if (!saved && manual) return <div className="reward-line">
    <span>Healing D3</span>
    {[1,2,3].map(roll => <button key={roll} className="btn" aria-label={'Healing for '+hero.name+' D3 '+roll}
      onClick={() => record({roll})}>{roll}</button>)}
  </div>;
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

export default function FightResults({ posse, openDrawer, diceMode, changeDice }) {
  const { battle:{ field, commit, mode } } = useCombatState();
  const adventure = useAdventure();
  const { groups, rewards, loot } = field;
  const [adjustments, setAdjustments] = useState({});
  const { awards, kills, goldAll } = scoreBattle(groups);
  const heroes = posse.map(raw => {
    const h = withVitals(raw);
    const id = h.id || h.localId;
    const row = awards[id] || {};
    const xp = Number(adjustments[field.fightId + id] ?? ((row.killXP || 0) + (row.woundXP || 0)));
    return { id, h, row, xp, gold:(row.gold || 0) + goldAll };
  });
  if (!groups.length) return <section className="space-y-3">
    <h2 className="text-xl font-bold">Fight results</h2>
    <p>No active fight. Draw a threat to begin.</p>
    <button className="btn" onClick={() => openDrawer('enemies')}>Go to enemies</button>
  </section>;

  const won = victory(groups);
  const unclaimed = loot.filter(c => !c.claimedBy).length;
  const pending = heroes.filter(({id,h}) => !field.healed[id]?.done && needsHealing(h)).length;
  const missing = kills.filter(k => !isAllyId(k.killer) && !heroes.some(r => r.id === k.killer)).length;
  const unknown = kills.filter(k => k.unknown).length;
  const invalid = !heroes.length || heroes.some(({xp,h}) => !Number.isSafeInteger(xp) || xp < 0 ||
    !Number.isSafeInteger(Number(h.xp || 0)+xp));
  const totalXP = Object.values(rewards || {}).reduce((sum,xp)=>sum+xp,0);
  const lootStatus = unclaimed ? unclaimed+' left' : field.bonusDrawn ? 'Done' : 'To draw';
  async function award() {
    if (missing &&
      !window.confirm('Some kills have no active hero assigned. Award the displayed totals anyway?')) return;
    const totals = Object.fromEntries(heroes.map(({id,xp}) => [id,xp]));
    const patches = heroes.filter(r => r.xp || r.gold).map(({id,h,xp,gold}) => ({id,
      ...(xp && {xp:Number(h.xp || 0)+xp}), ...(gold && {gold:Number(h.gold || 0)+gold})}));
    await commit(f => !f.rewards && victory(f.groups) && {...f,rewards:totals}, patches);
  }
  async function finish() {
    if (pending && !window.confirm('Close the fight without using the remaining healing?')) return;
    if (!field.bonusDrawn && !window.confirm('Close without drawing fight loot?')) return;
    const { active, mission } = adventure.state;
    const change = active && mission ? journeyChange(adventure, { fights: mission.fights + 1 }) : null;
    await commit(f => f.rewards && !f.loot.some(c => !c.claimedBy) && {
      ...emptyField(),
      ...(change && {lastVictory:{mission:mission.id, number:mission.fights+1,
        summaries:Object.fromEntries(heroes.map(({id,h})=>[id,fightReport(f,h,true)]))}})
    }, [], false, change);
  }
  return <section className="dm-rewards" key={field.fightId}>
    <header className="reward-line">
      <div>
        <h2>{won ? 'Victory' : 'Fight in progress'}</h2>
        <p>Round {field.turn.round} · {kills.length} defeated · {mode}</p>
      </div>
      <select aria-label="Recovery dice mode" value={diceMode} onChange={e=>changeDice(e.target.value)}>
        <option value="auto">Auto</option><option value="manual">Manual</option>
      </select>
    </header>
    {won && <div className="reward-tally" aria-live="polite">
      <div>XP<b>{rewards ? totalXP+' paid' : invalid ? 'Review' : heroes.reduce((sum,r)=>sum+r.xp,0)+' due'}</b></div>
      <div>Healing<b>{pending ? pending+' left' : 'Done'}</b></div>
      <button onClick={()=>openDrawer('loot')}>Loot<b>{lootStatus} →</b></button>
    </div>}
    {!!kills.length && <details className="reward-credit">
      <summary>Kill credit ({kills.length}){!rewards && !!missing && ' · '+missing+' unassigned'}{!rewards && !!unknown && ' · Check '+unknown+' XP'}</summary>
      <p>Kill credit awards base XP. Wound XP goes to the attacker and excludes overkill. Adjust totals for special rules or manual damage.</p>
    {kills.map(k => <div className="flex flex-wrap gap-2 items-center" key={k.groupId+k.index}>
      <b className="mr-auto">{k.name} #{k.index+1} · {k.unknown ? 'Check card XP' : k.base+' XP'}</b>
      <select aria-label={'Kill credit for '+k.name+' #'+(k.index+1)} className="border rounded p-2" disabled={!!rewards}
        value={k.killer || ''} onChange={e => {
          const killer = e.target.value;
          commit(f => ({...f, groups:f.groups.map(g => g.id !== k.groupId ? g : {...g,
            figures:{...g.figures, [k.index]:{...g.figures[k.index],killer}}})}));
        }}>
        <option value="">Unassigned</option>
        {isAllyId(k.killer) && <option value={k.killer}>An Ally · no XP</option>}
        {heroes.map(({id,h}) => <option key={id} value={id}>{h.name}</option>)}
      </select>
    </div>)}
    </details>}
    {!won && <><p>{groups.reduce((n,g) => n+survivors(g).length,0)} still standing. Defeat the remaining enemies before awarding XP.</p><button className="btn btn-primary" onClick={()=>openDrawer('battle')}>Return to battle</button></>}
    {won && <>
      <h3 className="font-bold text-lg">{rewards ? 'XP awarded' : 'Review XP'}</h3>
      {heroes.map(({h,id,row,xp,gold}) => <article key={id} className="reward-hero">
        <div className="reward-line">
          <strong>{h.name}</strong>
          {rewards ? <b>+{rewards[id] || 0} XP</b> :
            <label>XP <input aria-label={h.name+' XP award'} inputMode="numeric" type="number" className="w-20 border p-1" min="0" value={xp}
              onChange={e => setAdjustments({...adjustments,[field.fightId+id]:e.target.value})} /></label>}
        </div>
        <p className="text-sm">Kills {row.killXP || 0} · Wounds {row.woundXP || 0} · Extra loot {row.bonusLoot || 0}{gold > 0 && ` · Bounty $${gold}${rewards ? ' paid' : ''}`}</p>
        {needsHealing(h) && !field.healed[id]?.done && <p>HP {h.currentHealth}/{h.maxHealth} · Sanity {h.currentSanity}/{h.maxSanity}</p>}
        <Recovery manual={diceMode==='manual'} hero={h} field={field} commit={commit} />
      </article>)}
      {!rewards && <button className="btn btn-primary" disabled={invalid} onClick={award}>Award posse XP</button>}
      <button className={'btn'+(rewards && (!field.bonusDrawn || unclaimed) ? ' btn-primary':'')} onClick={() => openDrawer('loot')}>Open loot pool ({unclaimed} unclaimed)</button>
      <button className="btn btn-primary" disabled={!rewards || !!unclaimed} onClick={finish}>Close fight</button>
      <p className="text-sm">Closing clears enemies, initiative and claimed cards. Adventure progress and hero markers stay in place.</p>
    </>}
  </section>;
}
