import {attackTargets} from '../utils/attackTargets';
import { liveStats } from '../utils/eliteStats';
import {krakenMarker,nameFace} from './krakenMarker';
import {queueAttack,saveRoll,applyHit,usedHits} from '../utils/hitQueue';
import {enemyDefense,starDefense} from '../utils/enemyDefense';
import {enemyMechanics} from '../utils/enemyMechanics';
import {isDice,specialDamage,combatPool,blindMaster} from '../utils/enemyAttack';
import EnemyAbilities from './DM/EnemyAbilities';
import React, {useState,useRef,useEffect} from 'react';
import { useAsk } from './AskSheet';
import HeroSheet from './HeroSheet';
import HealingList from './HealingList';
import {AttackFields,DefenseFields} from './HeroActions';
import { usePosse } from '../context/PosseContext';
import { allyHelp } from '../utils/allies';
import {getAttackOptions,applyChoices} from '../utils/attackOptions';
import {equippedAttack,scopesFor,currentUses,unavailable,costText} from '../utils/equippedAttack';
import {useAdventure} from '../context/AdventureContext';
import { rollND,rollPeril } from '../utils/diceHelpers';
import { useCombatState } from '../hooks/useCombatState';
import { survivors, changeFigure, attackProfile } from '../utils/battle.mjs';
import {
  resolveDefensePerHitThenArmorPerWound,
  resolveWillpowerPerHitThenSpiritArmorPerWound,
  resolveCorruptionHits,
  resolveFullEnemyAttack,
  resolvePostCombatHealing,
} from '../utils/combatResolution';

const resolvers = {
  Physical: resolveDefensePerHitThenArmorPerWound,
  Horror: resolveWillpowerPerHitThenSpiritArmorPerWound,
  Corruption: resolveCorruptionHits,
  'Enemy attack': resolveFullEnemyAttack,
  'Hero attack': equippedAttack,
  'Post-combat healing': resolvePostCombatHealing,
};

export function manualRoll(count, sides = 6, label = 'Roll', min=1) {
  if (!count) return [];
  let warning = '';
  for (;;) {
    const input = window.prompt(warning + label + '\nEnter ' + (min===3?(count===1?'a Peril die (3–6)':count+' Peril dice (3–6)'):count+'D'+sides) + ' results separated by spaces or commas.');
    if (input === null) throw new DOMException('Cancelled','AbortError');
    const dice = input.trim().split(/[,\s]+/).map(Number);
    if (dice.length === count && dice.every(n => Number.isInteger(n) && n >= min && n <= sides)) return dice;
    warning = 'Enter exactly ' + count + ' values from '+min+' to ' + sides + '.\n';
  }
}

export default function IncomingHits({ hero, stat, apply, saveHealing, diceMode, heldHits=[], setHeldHits, prepareResources=patch=>patch,savePatch=(id,patch)=>({id,...prepareResources(patch)}),attackOnly=false,disabled=false }) {
  const [sheet,setSheet] = useState('');
  const [weaponId,setWeapon] = useState(null);
  const [picks,setPicks]=useState({});
  const adventure=useAdventure()?.state;
  const [figure,setFigure] = useState('');
  const [values,setValues] = useState({hits:1,damage:1,source:''});
  const [selected,setSelected] = useState(null);
  const resultRef=useRef(null);
  const aim=useRef(null);
  const [table,setTable]=useState(false); // An Enemy that is only on the table.
  const manual = diceMode==='manual';
  const { combatGroups = [], battle } = useCombatState() || {};
  const latestGroups = useRef(combatGroups);
  React.useLayoutEffect(()=>{ latestGroups.current = combatGroups; },[combatGroups]);
  const [source, setSource] = useState('');
  const [kind, setKind] = useState('Physical');
  const outgoing = kind === 'Hero attack';
  const [enemyMode, setEnemyMode] = useState('melee');
  const group = combatGroups.find(g => String(g.id) === source);
  const actorId=hero?.id || hero?.localId;
  const { posse=[] } = usePosse() || {};
  const help=hero?.isAlly ? [] : allyHelp(posse);
  const pending=battle?.field?.attacks?.[actorId];
  const queue=sheet==='Attack' && pending;
  const [hitId,setHitId]=useState(null);
  const hit=queue && (queue.hits.find(h=>h.id===hitId) || queue.hits[0]);
  const staged=sheet==='Attack' && !queue && combatGroups.some(g=>survivors(g).length);
  const manualAttack=sheet==='Manual entry' && outgoing;
  // Basic Combat is always legal, but a held weapon is the first choice.
  const options=sheet && outgoing ? getAttackOptions(hero,group,help)
    .filter(o=>!manualAttack || o.parts.length===1)
    .map(o=>{
      const part=o.parts[0];
      if (o.id==='melee' && !part.weaponId) return {...o,label:'Basic melee',basic:true};
      const both=o.parts.length>1 || hero.gear?.[part.hand]?.twoHanded;
      return {...o,handLabel:both ? 'Both hands' : part.hand};
    })
    .sort((a,b)=>Number(!!a.basic)-Number(!!b.basic)) : [];
  // A second device can consume the selected hit while this sheet is open.
  const queueKey=queue && queue.hits.map(h=>h.id).join(',');
  // Restore the target before the reopened sheet paints or accepts a tap.
  React.useLayoutEffect(()=>{
    if (sheet==='Attack') {
      // The next hit goes to the same Enemy, while it stands.
      const at=queue && aim.current;
      const still=at && survivors(combatGroups.find(g=>String(g.id)===at.source)).some(f=>f.hp && String(f.index)===at.figure);
      setSource(still ? at.source : '');setFigure(still ? at.figure : '');setPicks({});setHitId(null);
    }
  },[queueKey,sheet]);
  const rolled=queue && queue.profiles.find(p=>p.groupId===group?.id)?.option;
  const baseOption=options.find(o=>o.id===weaponId) ?? (manualAttack ? options[0] : undefined);
  const option=queue ? rolled && {...rolled,choices:rolled.choices.filter(c=>c.parts.includes(hit.index) && !queue.spent.includes(c.id))}
    : staged && baseOption ? {...baseOption,choices:baseOption.choices.filter(c=>!c.perHit)} : baseOption;
  const bonusGroups=staged && option ? combatGroups.filter(g=>{
    const standard=getAttackOptions(hero,null,help).find(o=>o.id===option.id);
    const targeted=getAttackOptions(hero,g,help).find(o=>o.id===option.id);
    return targeted?.parts.some((p,i)=>p.dice!==standard?.parts[i]?.dice ||
      p.toHit!==standard?.parts[i]?.toHit);
  }) : [];
  const enemyTargets=sheet==='Attack' ? attackTargets(adventure,hero,combatGroups,queue ? {type:queue.type,parts:[queue.profiles[0]?.option.parts[hit.index]].filter(Boolean)} : option) : [];
  const noTarget=sheet==='Attack' && !queue && (staged ? !enemyTargets.some(t=>t.groupId===source && String(t.index)===figure) : !table);
  const mode=outgoing ? option?.type : enemyMode;
  const scopes=scopesFor(battle?.field,adventure);
  const uses=currentUses(hero,scopes);
  const weapon=option && applyChoices(option,picks);
  const reason=weapon && unavailable(weapon,hero,uses,picks);
  const targets = survivors(group);
  const printed = liveStats(group);
  const profile = attackProfile(printed, mode);
  // Hits on the same Enemy are rolled together: never more than its Health could need.
  const aimed=queue && targets.find(f=>String(f.index)===figure);
  const batch=!queue ? [] : hitId!=null || Object.values(picks).some(Boolean) ? [hit]
    : [hit,...queue.hits.filter(h=>h.id!==hit.id && h.index===hit.index)].slice(0,Math.max(1,aimed?.hp || queue.hits.length));
  const abilities = [...(printed.abilities || []), ...(group?.eliteAbilityList || []).map(a => a.text || a)];
  const enemy={...printed,abilities,name:group?.name};
  const star=outgoing ? starDefense(enemy,{cunning:stat('Cunning'),level:Math.max(1,...(posse || []).map(h=>Number(h.level) || 1))}) : null;
  const stats={...printed,armor:printed.armor ?? enemyDefense(enemy).armor,...(star && {defense:star.value,defenseRule:star.rule})};
  const deathBlow = abilities.some(a => /^Death Blow.*D8/i.test(a));
  const damageSpec = profile.damage ?? stats.damage;
  const special=damageSpec==='*' && specialDamage(abilities);
  const diceDamage = isDice(damageSpec) || !!special;
  const blind=profile.toHit==='*' && blindMaster(abilities);
  const pool=combatPool(profile.shots ?? profile.combat ?? (mode === 'melee' ? stats.combat : stats.shots),
    abilities,posse.filter(h=>(h.rosterStatus??'active')==='active'&&!h.isDead&&!h.dead).length,hero?.level,stat?.('Spirit'));
  const mechanics = enemyMechanics(enemy);
  const attack = kind === 'Enemy attack';
  const healing = kind === 'Post-combat healing';
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [ask, question] = useAsk();

  useEffect(()=>{
    if (queue) resultRef.current?.closest('.sheet-body')?.scrollTo(0,0);
    else if (log.length) resultRef.current?.scrollIntoView({block:'nearest'});
  },[log,queue]);

  function selectHit(hit) {
    setSelected(hit?.id ?? null);
    setKind(hit?.kind || 'Physical');
    setValues(hit || {hits:1,damage:1,source:''});
    setLog([]);
  }
  function remove(id) {
    setHeldHits(list=>list.filter(hit=>hit.id!==id));
    if (selected===id) selectHit(null);
  }
  function hold() {
    const hit={...values,kind,heroId:hero.id || hero.localId,id:Date.now()};
    setHeldHits(list=>[...list,hit]);
    selectHit(hit);
  }
  function openAction(action) {
    setSheet(action);
    setHitId(null);
    setSource('');
    setEnemyMode('melee');
    setFigure('');
    setTable(false);
    if (!pending) aim.current=null;
    const held=action==='Attack' ? getAttackOptions(hero,null,help).filter(o=>o.parts.some(p=>p.weaponId)) : [];
    setWeapon(action==='Attack' && held.length<=1 ? held[0]?.id ?? 'melee' : null);
    setPicks({});
    selectHit(action==='Defend' ? heldHits[0] : null);
    if (action==='Attack') setKind('Hero attack');
    if (action==='Healing') setKind('Post-combat healing');
  }

  async function resolve(event) {
    event.preventDefault();
    if (blocked) return;
    const fields = new FormData(event.currentTarget);
    if (healing && combatGroups.length) return;
    if (sheet==='Defend') {
      fields.set('hits',values.hits);
      fields.set('damage',values.damage);
    }
    const damage = attack && diceDamage ? damageSpec : Number(fields.get('damage'));
    const target = targets.find(f => f.index === Number(fields.get('figure')));
    if (!staged && source && (outgoing || attack) && (!targets.length || (outgoing && (!target?.hp || !fields.get('figure'))))) {
      setLog(['Choose a standing enemy with known HP or use Manual.']);
      return;
    }
    const patch = {};
    setBusy(true);
    try {
      // The resolver tracks Grit between saves. Work on a copy so undo
      // restores both Grit and damage in a single step.
      const resolvedOption=manualAttack ? {...option,parts:[{...option.parts[0],
        dice:Number(fields.get('dice')),toHit:Number(fields.get('target'))}]} : option;
      const result = await resolvers[kind]({
        option:resolvedOption,picks,scopes,rollOnly:staged,assignedHit:queue ? batch : undefined,
        count: Number(fields.get('count')),
        enemy: { ...enemy, adjacent:queue && queue.type==='melee' ? true : undefined, defense: Number(fields.get('defense')), armor: fields.get('armor'), abilities },
        attack: { type: mode, combat: fields.get('dice') ? Number(fields.get('dice')) : pool, die: Number(fields.get('die')),
          toHit: blind?'*':fields.get('target'), damage, abilities,
          name: group?.name, brutal: stats.brutal, mechanics: stats.mechanics,
          doubleOn: deathBlow ? (stats.brutal ? 6 : 8) : undefined },
        horror: { hits: Number(fields.get('horror')), damagePerHit: 1 },
        hero: { ...hero }, heroId: hero.id || hero.localId,
        hits: Number(fields.get('hits')), woundsPerHit: damage, corruptionPerHit: damage,
        getStat: (_, key) => stat(key),
        updateHero: (_, change) => Object.assign(patch, change),
        ui: {
          confirmRule: async message=>await ask({title:'Check the board',text:message,options:['Yes','No']})===0,
          async splitDice(first,second,min,max) {
            const at=await ask({title:'Split 8 dice',text:'How many dice for '+first.name+'? The rest go to '+second.name+'.',
              options:Array.from({length:max-min+1},(_,i)=>first.name+' '+(min+i)+' · '+second.name+' '+(8-min-i))});
            if (at===null) throw new DOMException('Cancelled','AbortError');
            return min+at;
          },
          gritDice:(label,dice,grit)=>ask({title:label+' · Spend Grit?',text:'You have '+grit+' Grit.',dice,action:'Spend 1 Grit and reroll'}),
          nameFace,krakenMarker:krakenMarker(hero.name),
          peril: () => manual ? manualRoll(1,6,'Damage',3)[0] : rollPeril(),
          chooseHit: async (source,choices)=>{
            const at=await ask({title:source,text:'Choose one hit.',options:choices});
            if (at===null) throw new DOMException('Cancelled','AbortError');
            return at;
          },
          roll: manual ? manualRoll : rollND,
          reroll: manual ? manualRoll : undefined,
          promptChoice: async (message, choices) => {
            if (healing && choices.length===1) return 0;
            const at=await ask({title:healing ? 'Healing' : 'Spend Grit?',text:message,options:choices.map(c=>c.label)});
            if (at!==null) return at;
            if (healing) throw new DOMException('Cancelled','AbortError');
            return 1;
          },
        },
      });
      if (result.physicalWounds) patch.currentHealth = Math.max(0, hero.currentHealth - result.physicalWounds);
      if (result.sanityWounds) patch.currentSanity = Math.max(0, hero.currentSanity - result.sanityWounds);
      if (result.wounds) {
        const key = kind === 'Physical' ? 'currentHealth' : 'currentSanity';
        const max = kind === 'Physical' ? hero.maxHealth : hero.maxSanity;
        patch[key] = Math.max(0, (hero[key] ?? max ?? 10) - result.wounds);
      }
      const hasCost=Object.keys(patch).length>0;
      if (staged || queue) {
        const patches=hasCost ? [savePatch(actorId,patch)] : [];
        const rolledAttack=staged && queueAttack(hero,combatGroups,option,picks,result,help);
        if (queue) {
          const killed=result.totalWounds>=target.hp,left=queue.hits.length-usedHits(result.dealt,target.hp).length;
          result.log.push(group.name+' #'+(target.index+1)+' · '+(killed?'Defeated':target.hp+' → '+(target.hp-result.totalWounds)+' HP'));
          if (left) result.log.push(left+(left===1?' hit':' hits')+' left.'+(killed?' Choose the next Enemy.':''));
          if (killed) for (const d of mechanics.onDeath) result.log.push('When killed: '+d.text);
        }
        const saved=await battle.commit(field=>staged ? saveRoll(field,actorId,rolledAttack)
          : applyHit(field,actorId,usedHits(result.dealt,target.hp),group.id,target.index,result,result.spent || []),patches);
        if (!saved) {
          const live = queue && latestGroups.current.find(g=>g.id===group.id);
          if (queue && (!live || survivors(live).find(f=>f.index===target.index)?.hp !== target.hp)) {
            return setLog(['The target changed. No hits applied. Check its Health before trying again.']);
          }
          return setLog(['Attack not saved. Review the current battlefield.']);
        }
        // The next target is set when the saved hits arrive.
        setHitId(null);
        if (!saved.attacks?.[actorId]) setWeapon(null);
      } else if (outgoing && (group || (hasCost && battle?.mode!=='local'))) {
        const id=hero.id || hero.localId;
        const saved=await battle.commit(field=>{
          if (!group) return field;
          const live=field.groups.find(g=>g.id===group.id);
          if (field.rewards || !survivors(live).some(f=>f.index===target.index)) throw Error('Target no longer available.');
          return {...field,groups:field.groups.map(g=>g.id===group.id
            ? changeFigure(g,target.index,result.totalWounds,undefined,id) : g)};
        },hasCost ? [savePatch(id,patch)] : [],!hasCost);
        if (!saved) return setLog(['Attack not saved. Check the battlefield before retrying.']);
        if (group) {
          const left=survivors(saved.groups.find(g=>g.id===group.id)).find(f=>f.index===target.index);
          result.log.push(group.name+' #'+(target.index+1)+' · '+(!left?'Defeated':left.hp+'/'+left.max+' HP'));
          if (!left) for (const d of mechanics.onDeath) result.log.push('When killed: '+d.text);
        }
      } else if (hasCost && (await apply(patch)) === false) {
        return setLog(['Not saved. Check the latest hero values before retrying.', ...result.log]);
      }
      if (outgoing) setPicks({});
      if (sheet==='Defend' && selected) remove(selected);
      setLog(result.log);
    } catch (error) {
      setLog([error.name === 'AbortError' ? 'Roll cancelled. No changes applied.' : 'Could not resolve hits. Check your hero stats.']);
    } finally { setBusy(false); }
  }


  const submit = queue ? (manual?'Enter damage dice':'Roll damage')+(batch.length>1?' · '+batch.length+' hits':'') : staged ? (manual?'Enter To Hit':'Roll to hit') : manual ? 'Enter dice & apply' : healing ? 'Roll D3 & heal' : outgoing ?
    'Roll hero attack' : attack ? 'Roll attack & apply' : 'Roll saves & apply';
  const blocked = busy || (healing && !!combatGroups.length) ||
    (outgoing && (reason || noTarget || !weapon || (manualAttack && pending) ||
      (queue && !targets.some(f=>String(f.index)===figure && f.hp))));
  return <>
    {attackOnly ? <button className="btn btn-primary" disabled={disabled} onClick={()=>openAction('Attack')}>{pending?'Roll damage':'Attack'}</button> : <>
    <div className="hero-actions">
      <button onClick={()=>openAction('Attack')}>{pending?'Roll damage ('+pending.hits.length+')':'Attack'}</button>
      <button onClick={()=>openAction('Defend')}>Defend{heldHits.length ? ' ('+heldHits.length+')' : ''}</button>
      {saveHealing && <button className="heal" onClick={()=>openAction('Healing')}>Healing</button>}
    </div>
    <div className="more-actions">
      <button className="btn" onClick={()=>openAction('Manual entry')}>Manual entry</button>
    </div>
    </>}
    {question}
    {sheet && <HeroSheet title={sheet} close={()=>setSheet('')} busy={busy}
      footer={<>
        {weapon && costText(weapon.cost) && <p>Cost · {costText(weapon.cost)}</p>}
        <span>Dice · {manual?'Manual':'Auto'}</span>
        <button form="hero-action" type="submit" className="btn btn-primary" disabled={!!blocked}>{submit}</button>
      </>}>
      <form id="hero-action" onSubmit={resolve} inert={busy ? "" : undefined}>
        {manualAttack && pending && <p>Roll the damage for your hits in Attack first.</p>}
        {queue && <div role="status" className="save-preview">{(log.length?log:queue.log).map((line,i)=><p key={i}>{line}</p>)}</div>}
        {sheet==='Attack' && <AttackFields targets={enemyTargets} bonusGroups={bonusGroups} table={table} setTable={setTable} staged={staged} queue={queue} hit={hit} batch={batch}
          selectHit={id=>{setHitId(hitId===id?null:id);setPicks({});}}
          discard={async()=>{
            if (!window.confirm('Discard all remaining hits? Spent resources stay spent.')) return;
            const saved=await battle.commit(f=>({...f,attacks:{...f.attacks,[actorId]:null}}));
            if (saved) setSheet('');
          }} options={options} weapon={weapon} picks={picks} uses={uses} reason={reason}
          resetScopes={combatGroups.length ? [] : adventure?.active ? ['turn','fight'] : ['turn','fight','adventure']}
          reset={async limits=>{
            if (window.confirm('Refresh tabletop uses for '+limits.join(' and ')+'?')) {
              if ((await apply({attackUses:uses.filter(u=>!limits.includes(u.limit))})) === false)
                return setLog(['Uses not reset. Check the latest hero values.']);
              setPicks({});
            }
          }}
          pick={(id,n)=>{setPicks({...picks,[id]:n});setLog([]);}}
          choose={option=>{
            setWeapon(option.id);setPicks({});setLog([]);
          }} chooseTarget={(id,index)=>{
            // Bonus dice against the old group do not carry over.
            if (id!==source) setPicks({});
            aim.current={source:id,figure:index};setSource(id);setFigure(index);setLog([]);
          }} groups={combatGroups} source={source} setSource={id=>{setSource(id);setPicks({});setLog([]);}}
          figure={figure} setFigure={index=>{setFigure(index);setLog([]);}} stats={stats}/>}
        {sheet==='Defend' && <DefenseFields kind={kind} setKind={type=>{setKind(type);setLog([]);}}
          {...{values,setValues,hold,selected,remove,stat}} groups={combatGroups} queue={heldHits} select={selectHit}/>}
        {sheet==='Healing' && !combatGroups.length && <p><b>After a Fight</b> · Roll D3 to recover, using the button below.</p>}
        {sheet==='Manual entry' && <div className="manual-fields">
        <label>Type<br /><select className="border p-2" value={kind} onChange={e => { setKind(e.target.value); setWeapon(null); setLog([]); }}>
          {Object.keys(resolvers).map(k => <option key={k} disabled={k === 'Post-combat healing' && (!saveHealing || !!combatGroups.length)}>{k}</option>)}
        </select></label>
        {(attack || outgoing) && <>
          <label className="max-w-full">Enemy group<br />
            <select className="max-w-full border p-2" value={source} onChange={e => setSource(e.target.value)}>
              <option value="">Manual</option>
              {combatGroups.map((g,i) => <option key={g.id} value={g.id} disabled={!survivors(g).length}>{i+1}. {g.name} ({survivors(g).length} standing)</option>)}
            </select>
          </label>
          {attack && group && <EnemyAbilities key={source} group={group} compact />}
          {outgoing && group && <label>Target<br />
            <select key={source} name="figure" className="border p-2" required>
              {targets.map(f => <option key={f.index} value={f.index}>#{f.index+1} · {f.hp ?? '?'} HP</option>)}
            </select>
          </label>}
          {outgoing ? <label>Weapon
            <select aria-label="Weapon" value={option?.id ?? ''} onChange={e=>{setWeapon(e.target.value);setLog([]);}}>
              {options.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label> : <label>Enemy attack profile<br /><select className="border p-2" value={enemyMode} onChange={e => setEnemyMode(e.target.value)}>
            <option value="melee">Melee</option><option value="ranged">Ranged</option>
          </select></label>}
          {reason && <p role="alert">{reason}</p>}
          <p className="w-full text-sm">{outgoing
            ? group ? 'Damage applies to the selected figure. Excess wounds do not carry over.' : 'Manual target. Record the final wounds on its card.'
            : 'Special To Hit rolls, markers, Horror and Corruption from the abilities above are rolled for you. Change the dice for bonuses such as +1 Combat.'}</p>
          <div key={kind + source + mode + weaponId + targets.length} className="flex flex-wrap gap-3">
            {(outgoing ? [
              ['Dice', 'dice', option?.parts[0].dice, 8],
              ['To hit', 'target', option?.parts[0].toHit, option?.parts[0].hitDie],
              ['Defense', 'defense', stats.defense, 20],
              ['Armor (optional)', 'armor', parseInt(stats.armor, 10), 6],
            ] : [
              ['Enemies', 'count', group ? targets.length : 1, group ? targets.length : 30],
              [isDice(pool)?'Dice each · '+pool:'Dice each', 'dice', pool, 20],
              ['To hit', 'target', parseInt(profile.toHit, 10) || undefined, 8],
              ['Damage per hit', 'damage', profile.damage ?? stats.damage, 20],
              ['Extra Horror hits', 'horror', 0, 99],
            ]).map(([label, name, value, max]) => attack && blind && name==='target' ? <strong key={name}>Secret roll</strong> : name === 'damage' && diceDamage
              ? <span key={name}>Damage per hit<br />{special||damageSpec} {deathBlow && ('· double on ' + (stats.brutal ? '6+' : '8'))}</span>
              : <label key={name}>{label}<br />
              <input className="w-16 border p-2" name={name} type="number" placeholder={attack && name==='dice' && isDice(pool)?'Roll '+pool:''} required={name !== 'armor' && !(attack && name==='dice' && isDice(pool))} min={['horror', 'defense'].includes(name) ? 0 : 1} max={max}
                defaultValue={Number.isFinite(Number(value)) ? value : ''} />
            </label>)}
            {attack && <label>Attack die<br /><select className="border p-2" name="die" defaultValue={mechanics.toHitDie[mode] ?? 6}><option value="6">D6</option><option value="8">D8</option></select></label>}
          </div>
        </>}
        {!attack && !outgoing && !healing && <>
          <label>Hits<br /><input className="w-16 border p-2" type="number" name="hits" required min="1" max="99" defaultValue="1" /></label>
          <label>Damage per hit<br /><input className="w-16 border p-2" type="number" name="damage" required min="1" max="99" defaultValue="1" /></label>
        </>}
        </div>}
      </form>
      {healing && !!combatGroups.length && <p>The D3 recovery is for after the Fight. Your own healing is below.</p>}
      {sheet==='Healing' && <HealingList hero={hero} field={battle?.field} adventure={adventure} manualRoll={manual?manualRoll:null}
        apply={async patch=>{const ok=await saveHealing(patch);if(ok)setLog([]);return ok;}}/>}
      <div ref={resultRef} role="status" className="action-result">{!queue && log.map((line,i)=><p key={i}>{line}</p>)}</div>
    </HeroSheet>}
  </>;
}
