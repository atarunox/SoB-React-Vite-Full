import { liveStats } from '../../utils/eliteStats';
import {krakenMarker,nameFace} from '../krakenMarker';
import {corruptionPatch} from '../../utils/heroConditions';
import {withVitals} from '../../utils/heroVitals';
import {placeOf,strikeOptions,splitStrikes,tileCount} from '../../utils/positions';
import {enemyMechanics} from '../../utils/enemyMechanics';
import {isDice,specialDamage,combatPool,blindMaster} from '../../utils/enemyAttack';
import React,{useState} from 'react';
import {useAsk} from '../AskSheet';
import HeroSheet from '../HeroSheet';
import {manualRoll} from '../IncomingHits';
import {rollND,rollPeril} from '../../utils/diceHelpers';
import {resolveFullEnemyAttack} from '../../utils/combatResolution';
import {attackProfile,survivors} from '../../utils/battle.mjs';
import {calculateCurrentStats} from '../../utils/calculateStats';
import EnemyAbilities,{activationCues} from './EnemyAbilities';

export default function EnemyStrike({group,posse,hero,diceMode,commit,close,state,turnKey,acted}) {
  const stats=liveStats(group);
  const [mode,setMode]=useState(stats.melee?'melee':'ranged');
  const [busy,setBusy]=useState(false);
  const [log,setLog]=useState(null);
  const [error,setError]=useState('');
  const idOf=h=>h.id || h.localId;
  const tiles=tileCount(state)>0;
  const [ask,question]=useAsk();
  const [targets,setTargets]=useState(()=>splitStrikes(state,group,posse,hero,acted));
  const attackers=posse.flatMap(h=>targets[idOf(h)] || []);
  const repeated=attackers.some((i,n)=>acted.includes(i) || attackers.indexOf(i)!==n);
  const available=survivors(group);
  const missing=attackers.some(i=>!available.some(f=>f.index===i));
  function resize(h,count) {
    const id=idOf(h);
    const others=posse.filter(p=>idOf(p)!==id).flatMap(p=>targets[idOf(p)] || []);
    const options=strikeOptions(state,group,h,[...acted,...others]);
    setTargets({...targets,[id]:options.slice(0,count).map(f=>f.index)});
  }
  const profile=attackProfile(stats,mode);
  const abilities=[...(stats.abilities || []),...(group.eliteAbilityList || []).map(a=>a.text || a)];
  const mechanics=enemyMechanics({...stats,name:group.name,abilities});
  const night=mechanics.onHit.find(e=>/nightmarish/i.test(e.text) && (e.attack==='any'||e.attack===mode))?.horrorHits;
  const damage=profile.damage ?? stats.damage;
  const special=damage==='*' && specialDamage(abilities);
  const pool=profile.shots ?? profile.combat ?? (mode==='melee'?stats.combat:stats.shots);
  const blind=profile.toHit==='*' && blindMaster(abilities);
  const diceFor=h=>combatPool(pool,abilities,posse.length,h.level,calculateCurrentStats(h).stats.Spirit);
  const roll=diceMode==='manual'?manualRoll:rollND;
  const cues=acted.length ? [] : activationCues(group);
  const chosen=posse.filter(h=>targets[idOf(h)]?.length);
  const variable=pool==='*' && chosen.length>0 && chosen.every(h=>Number.isFinite(diceFor(h)));
  async function resolve(event) {
    event.preventDefault();
    if (busy || missing || !chosen.length) return;
    const fields=new FormData(event.currentTarget);
    const lines=[],patches=[],reports={};
    setBusy(true);
    try {
      for (const raw of chosen) {
        const h=withVitals(raw);
        const id=h.id || h.localId;
        const patch={id};
        const values=calculateCurrentStats(h).stats;
        const result=await resolveFullEnemyAttack({
          ui:{nameFace,krakenMarker:krakenMarker(h.name),
            peril:label=>diceMode==='manual'?manualRoll(1,6,h.name+' · '+label,3)[0]:rollPeril(),
            roll:(n,s,label)=>roll(n,s,h.name+' · '+label),reroll:roll,
            promptChoice:async (message,choices)=>await ask({title:h.name+' · Spend Grit?',text:message,options:choices.map(c=>c.label)})===0?0:1},
          hero:{...h,currentGrit:values.CurrentGrit},heroId:id,count:targets[id].length,
          getStat:(_,key)=>values[key],updateHero:(_,change)=>Object.assign(patch,change),
          attack:{type:mode,name:group.name,brutal:stats.brutal,mechanics,combat:fields.get('pool') ? Number(fields.get('pool')) : diceFor(h),die:Number(fields.get('die')),
            toHit:blind?'*':fields.get('toHit'),damage:special||isDice(damage)?damage:Number(fields.get('damage')),abilities,
            doubleOn:abilities.some(a=>/^Death Blow/i.test(a))?(stats.brutal?6:8):undefined},
        });
        if (result.physicalWounds) patch.currentHealth=Math.max(0,(h.currentHealth ?? values.Health)-result.physicalWounds);
        if (result.sanityWounds) patch.currentSanity=Math.max(0,(h.currentSanity ?? values.Sanity)-result.sanityWounds);
        if (patch.currentCorruption!=null) Object.assign(patch,corruptionPatch(h,patch.currentCorruption));
        if (Object.keys(patch).length>1) patches.push(patch);
        const after=[patch.currentHealth ?? h.currentHealth ?? values.Health,patch.currentSanity ?? h.currentSanity ?? values.Sanity];
        const took=[result.physicalWounds && result.physicalWounds+' Wound'+(result.physicalWounds===1?'':'s'),
          result.sanityWounds && result.sanityWounds+' Sanity Damage'].filter(Boolean).join(' and ');
        lines.push({name:h.name,took:took?'takes '+took:'takes no damage',ko:after.some(n=>n<=0),
          detail:[targets[id].map(i=>'#'+(i+1)).join(', ')+' attacked',...result.log]});
        reports[id]={enemy:group.name,lines:result.log, wounds:result.physicalWounds || 0, sanity:result.sanityWounds || 0};
      }
      // Save the activation marks in the same revision as the resulting damage.
      if (await commit(f=>{
        const strikeReports={...f.strikeReports};
        for (const [id,report] of Object.entries(reports)) strikeReports[id]={...report,round:f.turn.round};
        const strikes={...f.turn.strikes,[turnKey]:[...new Set([...acted,...attackers])]};
        return {...f,strikeReports,turn:{...f.turn,strikes}};
      },patches)) setLog(lines);
      else setError('Battlefield changed. No damage saved.');
    } catch (e) {
      setError(e.name==='AbortError'?'Cancelled. No targets changed.':e.message);
    } finally {setBusy(false);}
  }
  return <HeroSheet title={group.name} close={close} busy={busy} footer={log?null:
    <button className="btn btn-primary" disabled={busy || missing || !chosen.length} form="strike">Roll against {chosen.length} {chosen.length===1?'hero':'heroes'}</button>}>
    {question}
    {log ? <div role="status">{log.map((r,i)=><section key={i} className="strike-result">
      <p><b>{r.name}</b> {r.took}.{r.ko && <b> Knocked out!</b>}</p>
      <details><summary>Show the dice</summary>{r.detail.map((line,n)=><p key={n}>{line}</p>)}</details></section>)}</div> :
    <form id="strike" onSubmit={resolve}>
      {cues.length>0 && <div className="strike-warning">
        <strong>Before attacking</strong>
        {cues.map(c=><p key={c.text}>{c.elite && <b>Elite {c.roll} · </b>}{c.text}</p>)}
        <label className="flex gap-2 items-center min-h-[44px] cursor-pointer"><input type="checkbox" required/>Resolved or does not apply</label>
      </div>}
      <EnemyAbilities group={group} compact activationShown={cues.length>0}/>
      <p>Split evenly between the closest heroes. Tap figures to change attackers, and check range on the board.</p>
      {acted.length>0 && <p>✓ Already attacked this activation</p>}
      {missing && <p role="alert">An attacker was defeated. Choose attackers again.</p>}
      {repeated && <p className="strike-warning" role="alert">{attackers.length>available.length?'More attacks than living figures. ':''}A figure is attacking again. Check its ability before rolling.</p>}
      {posse.map(h=>{
        const id=h.id || h.localId;
        const picked=targets[id] || [];
        const options=strikeOptions(state,group,h,acted);
        return <div key={id} className="strike-assignment">
          <label className="strike-count">{h.name}{tiles && ' · T'+placeOf(state,id).join('/')}
            <select aria-label={h.name} value={picked.length} onChange={e=>resize(h,Number(e.target.value))}>
              {Array.from({length:available.length+1},(_,i)=><option key={i} value={i}>{i || 'Skip'}</option>)}
            </select>
          </label>
          {picked.length>0 && <div className="strike-figures">{options.map(({index,on,distance,used})=>
            <button type="button" key={index} aria-pressed={picked.includes(index)}
              onClick={()=>setTargets({...targets,[id]:picked.includes(index)?picked.filter(i=>i!==index):[...picked,index]})}>
              #{index+1}{tiles && ' · T'+on.join('/')}{used && ' ✓'}
              {tiles && <small>{['Same tile','Next tile','Farther'][distance]}</small>}
            </button>)}</div>}
          {mode==='melee' && options.some(f=>picked.includes(f.index) && f.distance>0) &&
            <small className="strike-warning">Different tiles · check adjacency or special reach.</small>}
        </div>;
      })}
      <label>Attack profile<select value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="melee">Melee</option><option value="ranged">Ranged</option>
      </select></label>
      {variable && <p>Dice each · {chosen.map(h=>h.name+' '+diceFor(h)).join(' · ')}. Enter a number to override.</p>}
      {!variable && pool && !Number.isFinite(Number(pool)) && !isDice(pool) && <p>Combat {pool} · Check the ability and enter dice for this target.</p>}
      <div key={mode} className="roll-values">
        <label>Dice each{isDice(pool) && ' · '+pool}<input name="pool" required={!variable&&!isDice(pool)} placeholder={variable?'Auto':isDice(pool)?'Roll '+pool:'By card'} type="number" min="1" max="30" defaultValue={Number(pool)>0?pool:''}/></label>
        {blind?<strong>Secret roll</strong>:<label>To hit<input name="toHit" required type="number" min="1" max="8" defaultValue={parseInt(profile.toHit,10)||''}/></label>}
        <label>Attack die<select name="die" defaultValue={mechanics.toHitDie[mode]}><option value="6">D6</option><option value="8">D8</option></select></label>
        {special||isDice(damage)?<strong>Damage · {special||damage}</strong>:<label>Damage<input name="damage" required type="number" min="1" max="30" defaultValue={Number(damage)>0?damage:''} placeholder="By card"/></label>}
      </div>
      {!!night && <p>Nightmarish · {night} Horror per hit, including Willpower saves.</p>}
      {error && <p role="alert">{error}</p>}
    </form>}
  </HeroSheet>;
}
