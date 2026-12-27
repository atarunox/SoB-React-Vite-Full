import React, { useState } from 'react';
import { levelParts, parseReward, rewardText } from '../utils/progression';

const LEVELS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const sides = (amount) => Number(String(amount).slice(1));
const isDie = (amount) => /^D\d+$/.test(amount);
const validDie = (n,die) => Number.isInteger(n) && n>=1 && n<=sides(die);
const validShare = (n,total) => n!=='' && Number.isInteger(Number(n)) && Number(n)>=0 && Number(n)<=total;

function Amount({ die, value, onChange, label }) {
  return <span className="upgrade-actions">
    <input inputMode="numeric" type="number" min="1" max={sides(die)} value={value ?? ''} aria-label={label}
      placeholder={die} onChange={(e) => onChange(e.target.value)} />
    <button type="button" onClick={() => onChange(1 + Math.floor(Math.random() * sides(die)))}>Roll {die}</button>
  </span>;
}

function LevelCard({ level, entry, hero, updateHero }) {
  const done = !!hero.levelTrack?.[level];
  const saved = hero.levelBonuses?.[level];
  const [typed, setTyped] = useState('');
  const [picks, setPicks] = useState({});
  const [rolls, setRolls] = useState({});
  const [healthShare, setHealthShare] = useState({});
  const isNext = level === (Number(hero.level) || 1) + 1;
  const [confirmUndo,setConfirmUndo] = useState(false);
  const [open,setOpen] = useState(isNext);
  const [override,setLevelUp] = useState(null);
  const levelUp = override ?? isNext;

  const typedParts = entry ? [] : parseReward(typed);
  const parts = entry ? levelParts(entry) : typedParts ?? [];
  const chosen = parts.map((p, i) => (p.mix ? { stat: 'mix', amount: p.mix } : p.options[picks[i] ?? (p.options.length === 1 ? 0 : -1)]));
  const amounts = chosen.map((c, i) => (c && isDie(c.amount) ? Number(rolls[i]) : c?.amount));
  const ready = Boolean((entry || (typed.trim() && typedParts?.length)) && chosen.every((c,i)=>
    c && (!isDie(c.amount) || validDie(amounts[i],c.amount)) &&
    (c.stat!=='mix' || validShare(healthShare[i] ?? amounts[i],amounts[i]))));
  // Ticked in an older version, which did not add the numbers.
  const missing = done && entry && saved?.v !== 2 && !saved?.manual && !Object.keys(saved || {}).length && parts.length > 0;

  function save(track, bonus, extra = {}) {
    updateHero(latest=>{
      // Two taps can arrive before React redraws. Only edit the record we saw.
      if (Boolean(latest.levelTrack?.[level])!==done ||
          JSON.stringify(latest.levelBonuses?.[level])!==JSON.stringify(saved)) return null;
      const levelTrack = {...latest.levelTrack}, levelBonuses = {...latest.levelBonuses};
      if (track) {
        levelTrack[level] = true;
        levelBonuses[level] = bonus;
      } else {
        delete levelTrack[level];
        delete levelBonuses[level];
      }
      return {levelTrack,levelBonuses,...(typeof extra==='function'?extra(latest):extra)};
    });
  }

  const effects = {};
  if (ready) chosen.forEach((c, i) => {
      const add = (stat, n) => { effects[stat] = typeof n === 'string' ? n : (effects[stat] || 0) + n; };
      if (c.stat !== 'mix') return add(c.stat, amounts[i]);
      const toHealth = Math.min(amounts[i], Math.max(0, Number(healthShare[i] ?? amounts[i])));
      if (toHealth) add('Health', toHealth);
      if (amounts[i] - toHealth) add('Sanity', amounts[i] - toHealth);
    });
  function apply() {
    if (!ready) return;
    save(true, { v: 2, effects, ...(entry ? {} : { text: typed.trim() }) }, levelUp && !done ? { leveledTo: level } : {});
  }
  function undo() {
    save(false,null,latest=>{
      const extra = {};
      if (saved && saved.v !== 2) {
        // Older saves added rewards directly to the stats.
        extra.stats = {...latest.stats};
        for (const [k,v] of Object.entries(saved)) if (typeof v==='number') {
          const stat = k.replace('Rolled ','');
          if (typeof extra.stats[stat]==='number') extra.stats[stat]-=v;
        }
      }
      if (Number(latest.level)===level) extra.level = level-1;
      return extra;
    });
    setConfirmUndo(false);
    setLevelUp(null);
  }

  const title = entry?.name || [entry?.bonus,entry?.extra].filter(Boolean).join(' and ') ||
    (entry?.effects && rewardText(entry.effects)) || saved?.text || 'Enter printed reward';
  const status = missing ? 'Review' : done ? 'Recorded' : isNext ? 'Next' : '';
  return <section className={'upgrade-level'+(isNext?' next':'')} aria-label={'Level '+level}>
    <button className="level-heading" aria-expanded={open} onClick={()=>{setOpen(!open);setConfirmUndo(false);}}>
      <span>Level {level}</span>
      {status && <strong>{status}</strong>}
      <span aria-hidden="true">{open?'−':'+'}</span>
      <small>{title}</small>
    </button>
    {open && <div className="level-body">
      {entry?.description && <p>{entry.description}</p>}
      {entry?.name && (entry.bonus || entry.extra) && <p>{[entry.bonus,entry.extra].filter(Boolean).join(' and ')}</p>}
      {entry?.effects && (entry.name || entry.bonus || entry.extra) && <p>{rewardText(entry.effects)}</p>}
      {done && saved?.v===2 && <strong>{rewardText(saved.effects) || 'Recorded without a stat change'}</strong>}
      {done && saved?.manual && <p>Added by hand</p>}
      {missing && <div className="upgrade-review">
        <p>This level was recorded without its bonus. If you already changed the stats, mark it as added by hand.</p>
        <button onClick={()=>save(true,{manual:true})}>I added it by hand</button>
      </div>}
      {(!done || missing) && <>
        {!entry && <label>Printed reward
          <input value={typed} onChange={e=>{setTyped(e.target.value);setPicks({});setRolls({});setHealthShare({});}}
            placeholder="+1 Combat or +D6 Health"/>
          {typedParts===null && <small>Try +1 Strength or +1 Luck and +D6 Sanity.</small>}
        </label>}
        {parts.map((part,i)=>{
          const choice = chosen[i];
          const total = amounts[i];
          const share = healthShare[i] ?? total;
          const validRoll = choice && (!isDie(choice.amount) || validDie(total,choice.amount));
          const label = part.mix?'Health and Sanity':choice?.stat;
          return <React.Fragment key={i}>
            {part.options?.length>1 && <div className="upgrade-actions">
              {part.options.map((o,j)=><button key={j} aria-pressed={picks[i]===j}
                onClick={()=>setPicks({...picks,[i]:j})}>{rewardText({[o.stat]:o.amount})}</button>)}
            </div>}
            {choice && isDie(choice.amount) && <div>
              <b>{label} · {choice.amount}</b>
              <Amount die={choice.amount} label={label+' roll'} value={rolls[i]} onChange={v=>{
                setRolls({...rolls,[i]:v});
                setHealthShare({...healthShare,[i]:undefined});
              }}/>
              {!validRoll && rolls[i] && <small>Enter a whole number from 1 to {sides(choice.amount)}.</small>}
            </div>}
            {part.mix && validRoll && <div className="upgrade-split">
              <label>To Health<input type="number" inputMode="numeric" min="0" max={total}
                value={share} onChange={e=>setHealthShare({...healthShare,[i]:e.target.value})}/></label>
              <span>To Sanity <b>{validShare(share,total)?total-Number(share):'—'}</b></span>
            </div>}
          </React.Fragment>;
        })}
        {!done && <label className="upgrade-check">
          <input type="checkbox" checked={levelUp} onChange={e=>setLevelUp(e.target.checked)}/>
          <span>Level up now<small>Heal fully and recover 1 Grit</small></span>
        </label>}
        {ready && Object.keys(effects).length>0 && <div className="upgrade-total">
          <b>Bonuses to add</b><p>{rewardText(effects)}</p>
        </div>}
        <button className="primary" disabled={!ready} onClick={apply}>
          {missing?'Add the bonus now':levelUp?'Apply level '+level:'Record reward only'}
        </button>
      </>}
      {done && (confirmUndo ? <div className="upgrade-review">
        <p>Remove level {level} and its bonuses? Healing and recovered Grit will remain.</p>
        <div className="upgrade-actions">
          <button onClick={()=>setConfirmUndo(false)}>Cancel</button>
          <button className="remove" onClick={undo}>Remove level {level}</button>
        </div>
      </div> : <button className="remove" onClick={()=>setConfirmUndo(true)}>Undo level {level}</button>)}
    </div>}
  </section>;
}

export default function LevelRoller({levelChart,hero,updateHero}) {
  const printed = Object.keys(levelChart).length>0;
  // Keep the order steady while the player applies or reviews a reward.
  const [first] = useState(()=>(Number(hero.level)||1)+1);
  const order = LEVELS.includes(first) ? [first,...LEVELS.filter(n=>n!==first)] : LEVELS;
  return <>
    {!printed && <p>Use the printed chart on your Hero sheet. Enter each reward below.</p>}
    <p>Enter physical dice or use the roll buttons.</p>
    {order.map(level=><LevelCard key={level} level={level} entry={levelChart[level]} hero={hero} updateHero={updateHero}/>)}
  </>;
}
