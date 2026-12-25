import {enemyMechanics} from '../../utils/enemyMechanics';
import {isDice} from '../../utils/enemyAttack';
import React,{useState} from 'react';
import HeroSheet from '../HeroSheet';
import {manualRoll} from '../IncomingHits';
import {rollND} from '../../utils/diceHelpers';
import {resolveFullEnemyAttack} from '../../utils/combatResolution';
import {attackProfile,survivors} from '../../utils/battle.mjs';
import {calculateCurrentStats} from '../../utils/calculateStats';
import EnemyAbilities from './EnemyAbilities';

export default function EnemyStrike({group,posse,hero,diceMode,commit,close}) {
  const stats=group.modifiedStats || group.baseStats;
  const [mode,setMode]=useState(stats.melee?'melee':'ranged');
  const [busy,setBusy]=useState(false);
  const [log,setLog]=useState(null);
  const [error,setError]=useState('');
  const [targets,setTargets]=useState({[hero.id || hero.localId]:1});
  const profile=attackProfile(stats,mode);
  const abilities=[...(stats.abilities || []),...(group.eliteAbilityList || []).map(a=>a.text || a)];
  const mechanics=enemyMechanics({...stats,name:group.name,abilities});
  const night=mechanics.onHit.find(e=>/nightmarish/i.test(e.text) && (e.attack==='any'||e.attack===mode))?.horrorHits;
  const damage=profile.damage ?? stats.damage;
  const roll=diceMode==='manual'?manualRoll:rollND;
  const chosen=posse.filter(h=>targets[h.id || h.localId]>0);
  async function resolve(event) {
    event.preventDefault();
    if (busy || !chosen.length) return;
    const fields=new FormData(event.currentTarget);
    const lines=[],patches=[];
    setBusy(true);
    try {
      for (const h of chosen) {
        const id=h.id || h.localId;
        const patch={id};
        const values=calculateCurrentStats(h).stats;
        const result=await resolveFullEnemyAttack({
          ui:{roll:(n,s,label)=>roll(n,s,h.name+' · '+label),reroll:roll,
            promptChoice:message=>window.confirm(h.name+' · '+message)?0:1},
          hero:{...h,currentGrit:values.CurrentGrit},heroId:id,count:Number(targets[id]),
          getStat:(_,key)=>values[key],updateHero:(_,change)=>Object.assign(patch,change),
          attack:{type:mode,name:group.name,brutal:stats.brutal,mechanics,combat:Number(fields.get('pool')),die:Number(fields.get('die')),
            toHit:fields.get('toHit'),damage:isDice(damage)?damage:Number(fields.get('damage')),abilities,
            doubleOn:abilities.some(a=>/^Death Blow/i.test(a))?(stats.brutal?6:8):undefined},
        });
        if (result.physicalWounds) patch.currentHealth=Math.max(0,(h.currentHealth ?? values.Health)-result.physicalWounds);
        if (result.sanityWounds) patch.currentSanity=Math.max(0,(h.currentSanity ?? values.Sanity)-result.sanityWounds);
        if (Object.keys(patch).length>1) patches.push(patch);
        lines.push(h.name,...result.log);
      }
      if (await commit(f=>f,patches)) setLog(lines);
      else setError('Battlefield changed. No damage saved.');
    } catch (e) {
      setError(e.name==='AbortError'?'Cancelled. No targets changed.':e.message);
    } finally {setBusy(false);}
  }
  return <HeroSheet title={group.name} close={close} busy={busy} footer={log?null:
    <button className="btn btn-primary" disabled={busy || !chosen.length} form="strike">Roll against {chosen.length} {chosen.length===1?'hero':'heroes'}</button>}>
    {log ? <div role="status">{log.map((line,i)=><p key={i}>{line}</p>)}</div> :
    <form id="strike" onSubmit={resolve}>
      <EnemyAbilities group={group} compact/>
      <p>Set the number of attackers for each hero. Each target rolls separately. Follow the ability’s range and target limits.</p>
      {posse.map(h=>{
        const id=h.id || h.localId;
        return <label className="strike-count" key={id}>{h.name}
          <select value={targets[id] || 0} onChange={e=>setTargets({...targets,[id]:Number(e.target.value)})}>
            {Array.from({length:survivors(group).length+1},(_,i)=><option key={i} value={i}>{i || 'Skip'}</option>)}
          </select>
        </label>;
      })}
      <label>Attack profile<select value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="melee">Melee</option><option value="ranged">Ranged</option>
      </select></label>
      <div key={mode} className="roll-values">
        <label>Dice each<input name="pool" required type="number" min="1" max="30" defaultValue={profile.shots ?? profile.combat ?? stats.combat}/></label>
        <label>To hit<input name="toHit" required type="number" min="1" max="8" defaultValue={parseInt(profile.toHit,10)||''}/></label>
        <label>Attack die<select name="die" defaultValue={mechanics.toHitDie[mode]}><option value="6">D6</option><option value="8">D8</option></select></label>
        {isDice(damage)?<strong>Damage {damage}</strong>:<label>Damage<input name="damage" required type="number" min="1" max="30" defaultValue={damage}/></label>}
      </div>
      {!!night && <p>Nightmarish · {night} Horror per hit, including Willpower saves.</p>}
      {error && <p role="alert">{error}</p>}
    </form>}
  </HeroSheet>;
}
