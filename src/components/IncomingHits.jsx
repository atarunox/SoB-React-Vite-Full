import React, {useState,useRef,useEffect} from 'react';
import HeroSheet from './HeroSheet';
import {AttackFields,DefenseFields,sampleAttackOptions} from './HeroActions';
import { rollND } from '../utils/diceHelpers';
import { useCombatState } from '../hooks/useCombatState';
import { getConditionRules } from '../utils/conditionRules';
import { survivors, changeFigure, attackProfile } from '../utils/battle.mjs';
import {
  resolveDefensePerHitThenArmorPerWound,
  resolveWillpowerPerHitThenSpiritArmorPerWound,
  resolveCorruptionHits,
  resolveFullEnemyAttack,
  resolveHeroAttack,
  resolvePostCombatHealing,
} from '../utils/combatResolution';

const resolvers = {
  Physical: resolveDefensePerHitThenArmorPerWound,
  Horror: resolveWillpowerPerHitThenSpiritArmorPerWound,
  Corruption: resolveCorruptionHits,
  'Enemy attack': resolveFullEnemyAttack,
  'Hero attack': resolveHeroAttack,
  'Post-combat healing': resolvePostCombatHealing,
};

function manualRoll(count, sides = 6, label = 'Roll') {
  if (!count) return [];
  let warning = '';
  for (;;) {
    const input = window.prompt(warning + label + '\nEnter ' + count + 'D' + sides + ' results separated by spaces or commas.');
    if (input === null) throw new DOMException('Cancelled','AbortError');
    const dice = input.trim().split(/[,\s]+/).map(Number);
    if (dice.length === count && dice.every(n => Number.isInteger(n) && n >= 1 && n <= sides)) return dice;
    warning = 'Enter exactly ' + count + ' values from 1 to ' + sides + '.\n';
  }
}

export default function IncomingHits({ hero, stat, apply, diceMode, heldHits=[], setHeldHits, attackOptions }) {
  const [sheet,setSheet] = useState('');
  const [weapon,setWeapon] = useState(null);
  const [figure,setFigure] = useState('');
  const [values,setValues] = useState({hits:1,damage:1,source:''});
  const [selected,setSelected] = useState(null);
  const resultRef=useRef(null);
  const manual = diceMode==='manual';
  const { combatGroups = [], setCombatGroups, battle } = useCombatState() || {};
  const [source, setSource] = useState('');
  const [mode, setMode] = useState('melee');
  const group = combatGroups.find(g => String(g.id) === source);
  const targets = survivors(group);
  const stats = group?.modifiedStats || group?.baseStats || {};
  const profile = attackProfile(stats, mode);
  const abilities = [...(stats.abilities || []), ...(group?.eliteAbilityList || []).map(a => a.text || a)];
  const deathBlow = abilities.some(a => /^Death Blow.*D8/i.test(a));
  const diceDamage = (profile.damage ?? stats.damage) === 'D8';
  const [kind, setKind] = useState('Physical');
  const attack = kind === 'Enemy attack';
  const outgoing = kind === 'Hero attack';
  const healing = kind === 'Post-combat healing';
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(()=>{
    if (log.length) resultRef.current?.scrollIntoView({block:'nearest'});
  },[log]);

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
    setSource('');
    setMode('melee');
    setFigure('');
    setWeapon(null);
    selectHit(action==='Defend' ? heldHits[0] : null);
    if (action==='Attack') setKind('Hero attack');
    if (action==='Healing') setKind('Post-combat healing');
  }

  async function resolve(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    if (healing && combatGroups.length) return;
    if (sheet==='Defend') {
      fields.set('hits',values.hits);
      fields.set('damage',values.damage);
    }
    const damage = attack && diceDamage ? 'D8' : Number(fields.get('damage'));
    const target = targets.find(f => f.index === Number(fields.get('figure')));
    if (source && (outgoing || attack) && (!targets.length || (outgoing && (!target?.hp || !fields.get('figure'))))) {
      setLog(['Choose a standing enemy with known HP or use Manual.']);
      return;
    }
    const patch = {};
    setBusy(true);
    try {
      // The resolver tracks Grit between saves. Work on a copy so undo
      // restores both Grit and damage in a single step.
      const result = await resolvers[kind]({
        count: Number(fields.get('count')),
        weapon: { type: mode, toHit: fields.get('target') },
        dicePool: Number(fields.get('dice')),
        conditionRules: outgoing ? getConditionRules(hero) : null,
        enemy: { defense: Number(fields.get('defense')), armor: fields.get('armor'), abilities },
        attack: { type: mode, combat: Number(fields.get('dice')), die: Number(fields.get('die')),
          toHit: fields.get('target'), damage, abilities,
          doubleOn: deathBlow ? (stats.brutal ? 6 : 8) : undefined },
        horror: { hits: Number(fields.get('horror')), damagePerHit: 1 },
        hero: { ...hero }, heroId: hero.id || hero.localId,
        hits: Number(fields.get('hits')), woundsPerHit: damage, corruptionPerHit: damage,
        getStat: (_, key) => stat(key),
        updateHero: (_, change) => Object.assign(patch, change),
        ui: {
          roll: manual ? manualRoll : rollND,
          reroll: manual ? manualRoll : undefined,
          promptChoice: (message, choices) => {
            if (!healing) return window.confirm(message) ? 0 : 1;
            if (choices.length === 1) return 0;
            const options = choices.map((c, i) => (i + 1) + '. ' + c.label).join('\n');
            for (;;) {
              const answer = window.prompt(message + '\n' + options, '1');
              if (answer === null) throw new DOMException('Cancelled', 'AbortError');
              const index = Number(answer) - 1;
              if (choices[index]) return index;
            }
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
      if (outgoing && group && target) {
        const saved = await setCombatGroups(groups => {
          const live = groups.find(g => g.id === group.id);
          if (!survivors(live).some(f => f.index === target.index)) throw Error('Target no longer available.');
          return groups.map(g => g.id === group.id
            ? changeFigure(g, target.index, result.totalWounds, undefined, hero.id || hero.localId) : g);
        }, true);
        if (!saved) return setLog(['Attack not saved. Check the battlefield before retrying.']);
        const left = survivors(saved.groups.find(g => g.id === group.id)).find(f => f.index === target.index);
        result.log.push(group.name + ' #' + (target.index+1) + ' · ' +
          (!left ? 'Defeated' : left.hp + '/' + left.max + ' HP'));
      }
      if (Object.keys(patch).length) apply(patch);
      if (sheet==='Defend' && selected) remove(selected);
      setLog(result.log);
    } catch (error) {
      setLog([error.name === 'AbortError' ? 'Roll cancelled. No changes applied.' : 'Could not resolve hits. Check your hero stats.']);
    } finally { setBusy(false); }
  }


  const submit = manual ? 'Enter dice & apply' : healing ? 'Roll D3 & heal' : outgoing ?
    'Roll hero attack' : attack ? 'Roll attack & apply' : 'Roll saves & apply';
  const blocked = busy || (healing && !!combatGroups.length) ||
    (sheet==='Attack' && (!weapon || (source && !targets.some(f=>String(f.index)===figure && f.hp))));
  return <>
    <div className="hero-actions">
      <button onClick={()=>openAction('Attack')}>Attack</button>
      <button onClick={()=>openAction('Defend')}>Defend{heldHits.length ? ' ('+heldHits.length+')' : ''}</button>
    </div>
    <div className="dashboard-tools more-actions">
      <button className="btn" onClick={()=>openAction('Healing')}>Healing</button>
      <button className="btn" onClick={()=>openAction('Manual entry')}>Manual entry</button>
    </div>
    {sheet && <HeroSheet title={sheet} close={()=>setSheet('')} busy={busy}
      footer={<>
        <span>Dice · {manual?'Manual':'Auto'}</span>
        <button form="hero-action" type="submit" className="btn btn-primary" disabled={!!blocked}>{submit}</button>
      </>}>
      <form id="hero-action" onSubmit={resolve}>
        {sheet==='Attack' && <AttackFields options={attackOptions ?? sampleAttackOptions(stat)}
          sample={!attackOptions} weapon={weapon} choose={option=>{
            setWeapon(option);setMode(option.type);setLog([]);
          }} groups={combatGroups} source={source} setSource={id=>{setSource(id);setLog([]);}}
          figure={figure} setFigure={index=>{setFigure(index);setLog([]);}} stats={stats}/>}
        {sheet==='Defend' && <DefenseFields kind={kind} setKind={type=>{setKind(type);setLog([]);}}
          {...{values,setValues,hold,selected,remove,stat}} groups={combatGroups} queue={heldHits} select={selectHit}/>}
        {sheet==='Healing' && !combatGroups.length && <p>Roll D3 to recover after combat.</p>}
        {sheet==='Manual entry' && <div className="manual-fields">
        <label>Type<br /><select className="border p-2" value={kind} onChange={e => { setKind(e.target.value); setLog([]); }}>
          {Object.keys(resolvers).map(k => <option key={k} disabled={k === 'Post-combat healing' && !!combatGroups.length}>{k}</option>)}
        </select></label>
        {(attack || outgoing) && <>
          <label className="max-w-full">Enemy group<br />
            <select className="max-w-full border p-2" value={source} onChange={e => setSource(e.target.value)}>
              <option value="">Manual</option>
              {combatGroups.map((g,i) => <option key={g.id} value={g.id} disabled={!survivors(g).length}>{i+1}. {g.name} ({survivors(g).length} standing)</option>)}
            </select>
          </label>
          {outgoing && group && <label>Target<br />
            <select key={source} name="figure" className="border p-2" required>
              {targets.map(f => <option key={f.index} value={f.index}>#{f.index+1} · {f.hp ?? '?'} HP</option>)}
            </select>
          </label>}
          <label>Attack<br /><select className="border p-2" value={mode} onChange={e => setMode(e.target.value)}>
            <option value="melee">Melee</option><option value="ranged">Ranged</option>
          </select></label>
          <p className="w-full text-sm">{outgoing
            ? group ? 'Damage applies to the selected figure. Excess wounds do not carry over.' : 'Manual target. Record the final wounds on its card.'
            : 'Check the card for special abilities and adjust the dice before rolling. Horror hits are the total for the group.'}</p>
          <div key={kind + source + mode + targets.length} className="flex flex-wrap gap-3">
            {(outgoing ? [
              ['Dice', 'dice', mode === 'melee' ? stat('Combat') : undefined, 8],
              ['To hit', 'target', parseInt(stat(mode === 'melee' ? 'Melee' : 'Ranged'), 10), 6],
              ['Defense', 'defense', stats.defense, 20],
              ['Armor (optional)', 'armor', parseInt(stats.armor, 10), 6],
            ] : [
              ['Enemies', 'count', group ? targets.length : 1, group ? targets.length : 30],
              ['Dice each', 'dice', profile.shots ?? profile.combat ?? (mode === 'melee' ? stats.combat : stats.shots), 20],
              ['To hit', 'target', parseInt(profile.toHit, 10) || undefined, 8],
              ['Damage per hit', 'damage', profile.damage ?? stats.damage, 20],
              ['Horror hits', 'horror', 0, 99],
            ]).map(([label, name, value, max]) => name === 'damage' && diceDamage
              ? <span key={name}>Damage per hit<br />D8 {deathBlow && ('· double on ' + (stats.brutal ? '6+' : '8'))}</span>
              : <label key={name}>{label}<br />
              <input className="w-16 border p-2" name={name} type="number" required={name !== 'armor'} min={['horror', 'defense'].includes(name) ? 0 : 1} max={max}
                defaultValue={Number.isFinite(Number(value)) ? value : ''} />
            </label>)}
            {attack && <label>Attack die<br /><select className="border p-2" name="die" defaultValue={deathBlow ? '8' : '6'}><option value="6">D6</option><option value="8">D8</option></select></label>}
          </div>
        </>}
        {!attack && !outgoing && !healing && <>
          <label>Hits<br /><input className="w-16 border p-2" type="number" name="hits" required min="1" max="99" defaultValue="1" /></label>
          <label>Damage per hit<br /><input className="w-16 border p-2" type="number" name="damage" required min="1" max="99" defaultValue="1" /></label>
        </>}
        </div>}
      </form>
      {healing && !!combatGroups.length && <p>Finish the fight first. Use DM → Rewards for post-combat healing.</p>}
      <div ref={resultRef} role="status" className="action-result">{log.map((line,i)=><p key={i}>{line}</p>)}</div>
    </HeroSheet>}
  </>;
}
