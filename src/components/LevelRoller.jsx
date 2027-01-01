import React, { useState } from 'react';
import SkillSwap from './SkillSwap';
import { capGains } from '../utils/skillCap';
import { rollPeril } from '../utils/diceHelpers';
import { LEVEL_RESULTS, levelParts, nextLevelXp, parseReward, rewardText, rollLevelResult, takenResults } from '../utils/progression';

// The Peril Die has no 1 or 2.
const plus = (die) => Number(/\+(\d+)$/.exec(die)?.[1]) || 0; // 'D3+1'
const lowest = (die) => die==='Peril' ? 3 : 1 + plus(die);
const sides = (die) => die==='Peril' ? 6 : Number(/^D(\d+)/.exec(die)[1]) + plus(die);
const isDie = (amount) => /^(D\d+(\+\d+)?|Peril)$/.test(amount);
const rollOf = (die) => die==='Peril' ? rollPeril() : lowest(die) + Math.floor(Math.random() * (sides(die) - lowest(die) + 1));
const validDie = (n,die) => Number.isInteger(n) && n>=lowest(die) && n<=sides(die);
const validShare = (n,total) => n!=='' && Number.isInteger(Number(n)) && Number(n)>=0 && Number(n)<=total;

function Amount({ die, value, onChange, label }) {
  return <span className="upgrade-actions">
    <input inputMode="numeric" type="number" min={lowest(die)} max={sides(die)} value={value ?? ''} aria-label={label}
      placeholder={die} onChange={(e) => onChange(e.target.value)} />
    <button type="button" onClick={() => onChange(rollOf(die))}>Roll {die}</button>
  </span>;
}

const titleOf = (entry,saved) => entry?.name || [entry?.bonus,entry?.extra].filter(Boolean).join(' and ') ||
  (entry?.effects && rewardText(entry.effects)) || saved?.text || 'Printed on your Hero sheet';

function Printed({entry}) {
  return <>
    <b>{titleOf(entry)}</b>
    {entry?.description && <p>{entry.description}</p>}
    {entry?.name && (entry.bonus || entry.extra) && <p>{[entry.bonus,entry.extra].filter(Boolean).join(' and ')}</p>}
    {entry?.effects && (entry.name || entry.bonus || entry.extra) && <p>{rewardText(entry.effects)}</p>}
  </>;
}

// Choose and roll whatever the result offers, then hand back the numbers.
function Reward({entry, label, hero, apply}) {
  const [swaps,setSwaps] = useState({});
  const [typed, setTyped] = useState('');
  const [picks, setPicks] = useState({});
  const [rolls, setRolls] = useState({});
  const [healthShare, setHealthShare] = useState({});
  const typedParts = entry ? [] : parseReward(typed);
  const parts = entry ? levelParts(entry) : typedParts ?? [];
  const chosen = parts.map((p, i) => (p.mix ? { stat: 'mix', amount: p.mix } : p.options[picks[i] ?? (p.options.length === 1 ? 0 : -1)]));
  const amounts = chosen.map((c, i) => (c && isDie(c.amount) ? Number(rolls[i]) : c?.amount));
  const ready = Boolean((entry || (typed.trim() && typedParts?.length)) && chosen.every((c,i)=>
    c && (!isDie(c.amount) || validDie(amounts[i],c.amount)) &&
    (c.stat!=='mix' || validShare(healthShare[i] ?? amounts[i],amounts[i]))));
  const effects = {};
  if (ready) chosen.forEach((c, i) => {
    const add = (stat, n) => { effects[stat] = typeof n === 'string' ? n : (effects[stat] || 0) + n; };
    if (c.stat !== 'mix') return add(c.stat, amounts[i]);
    const toHealth = Number(healthShare[i] ?? amounts[i]);
    if (toHealth) add('Health', toHealth);
    if (amounts[i] - toHealth) add('Sanity', amounts[i] - toHealth);
  });
  const capped = capGains(hero,effects,swaps);
  return <>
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
      const name = part.mix?'Health and Sanity':choice?.stat;
      return <React.Fragment key={i}>
        {part.options?.length>1 && <div className="upgrade-actions">
          {part.options.map((o,j)=><button key={j} aria-pressed={picks[i]===j}
            onClick={()=>setPicks({...picks,[i]:j})}>{rewardText({[o.stat]:o.amount})}</button>)}
        </div>}
        {choice && isDie(choice.amount) && <div>
          <b>{name} · {choice.amount}</b>
          <Amount die={choice.amount} label={name+' roll'} value={rolls[i]} onChange={v=>{
            setRolls({...rolls,[i]:v});
            setHealthShare({...healthShare,[i]:undefined});
          }}/>
          {!validRoll && rolls[i] && <small>Enter a whole number from {lowest(choice.amount)} to {sides(choice.amount)}.</small>}
        </div>}
        {part.mix && validRoll && <div className="upgrade-split">
          <label>To Health<input type="number" inputMode="numeric" min="0" max={total}
            value={share} onChange={e=>setHealthShare({...healthShare,[i]:e.target.value})}/></label>
          <span>To Sanity <b>{validShare(share,total)?total-Number(share):'—'}</b></span>
        </div>}
      </React.Fragment>;
    })}
    {ready && <SkillSwap over={capped.over} swaps={swaps} change={setSwaps}/>}
    {ready && Object.keys(capped.effects).length>0 && <div className="upgrade-total">
      <b>Bonuses to add</b><p>{rewardText(capped.effects)}</p>
    </div>}
    <button className="primary" disabled={!ready || !capped.ready}
      onClick={()=>ready && capped.ready && apply({v:2,effects:capped.effects,...(entry?{}:{text:typed.trim()})})}>{label}</button>
  </>;
}

function LevelUp({chart,hero,updateHero}) {
  const level = Number(hero.level) || 1;
  const taken = takenResults(hero);
  const need = nextLevelXp(hero);
  const [typed,setTyped] = useState('');
  const [rolled,setRolled] = useState(null);
  const [levelUp,setLevelUp] = useState(true);
  const result = Number(typed);
  const valid = typed!=='' && LEVEL_RESULTS.includes(result);
  const repeat = valid && taken.includes(result);

  function roll() {
    const next = rollLevelResult(taken);
    setRolled(next);
    setTyped(String(next.result));
  }
  function apply(bonus) {
    updateHero(latest=>{
      // Two taps, or two phones, must not gain the same level or result twice.
      if (takenResults(latest).includes(result) || (levelUp && (Number(latest.level) || 1)!==level)) return null;
      return {
        levelTrack:{...latest.levelTrack,[result]:true},
        levelBonuses:{...latest.levelBonuses,[result]:{...bonus,level:levelUp?level+1:0}},
        ...(levelUp && {leveledTo:level+1}),
      };
    });
    setTyped('');
    setRolled(null);
  }

  if (taken.length===LEVEL_RESULTS.length) return <p>This Hero has every result on the chart.</p>;
  return <section className="upgrade-level next" aria-label="Level up"><div className="level-body">
    <h3>Level {level} → {level+1}</h3>
    {need!=null && <p>{Number(hero.xp) || 0} / {need} XP{Number(hero.xp)>=need?' · Ready':' · Not enough yet'}</p>}
    <p>Roll 2D6 on your class chart. You can't gain the same result twice.</p>
    <div className="upgrade-actions">
      <input type="number" inputMode="numeric" min="2" max="12" aria-label="2D6 result" placeholder="2D6"
        value={typed} onChange={e=>{setTyped(e.target.value);setRolled(null);}}/>
      <button className={valid && !repeat?'':'primary'} disabled={!!rolled} onClick={roll}>Roll 2D6</button>
    </div>
    {rolled && <p role="status">Rolled {rolled.dice.join(' + ')} = {rolled.result}.
      {rolled.rerolled.length>0 && ' Rolled again after '+rolled.rerolled.join(', ')+', already gained.'}</p>}
    {typed!=='' && !valid && <p role="alert">Enter a whole number from 2 to 12.</p>}
    {repeat && <p role="alert">You already have result {result}. Roll again.</p>}
    {valid && !repeat && <React.Fragment key={result}>
      {chart[result] && <div className="upgrade-total"><Printed entry={chart[result]}/></div>}
      <label className="upgrade-check">
        <input type="checkbox" checked={levelUp} onChange={e=>setLevelUp(e.target.checked)}/>
        <span>Level up now<small>Heal fully and recover 1 Grit</small></span>
      </label>
      <Reward entry={chart[result]} hero={hero} apply={apply} label={levelUp?'Level up to '+(level+1):'Record result only'}/>
    </React.Fragment>}
  </div></section>;
}

function ResultRow({result,entry,hero,updateHero}) {
  const saved = hero.levelBonuses?.[result];
  const done = takenResults(hero).includes(result);
  const [open,setOpen] = useState(false);
  const [confirm,setConfirm] = useState(false);
  // Ticked in an older version, which did not add the numbers.
  const missing = done && entry && !Object.keys(saved || {}).length && levelParts(entry).length > 0;

  function save(build) {
    updateHero(latest=>JSON.stringify(latest.levelBonuses?.[result])===JSON.stringify(saved) &&
      takenResults(latest).includes(result) ? build(latest) : null);
  }
  const record = bonus => save(latest=>({levelTrack:{...latest.levelTrack,[result]:true},
    levelBonuses:{...latest.levelBonuses,[result]:bonus}}));
  function undo() {
    save(latest=>{
      const levelTrack = {...latest.levelTrack}, levelBonuses = {...latest.levelBonuses}, level = Number(latest.level) || 1;
      delete levelTrack[result];
      delete levelBonuses[result];
      const patch = {levelTrack,levelBonuses};
      if (saved && saved.v !== 2) {
        // Older saves added rewards directly to the stats.
        patch.stats = {...latest.stats};
        for (const [k,v] of Object.entries(saved)) if (typeof v==='number') {
          const stat = k.replace('Rolled ','');
          if (typeof patch.stats[stat]==='number') patch.stats[stat]-=v;
        }
      }
      // Older versions treated the result as the level it was gained at.
      if (level>1 && (saved?.level==null ? level===result : saved.level>0)) patch.level = level-1;
      return patch;
    });
    setConfirm(false);
    setOpen(false);
  }

  return <section className={'upgrade-level'+(done?' taken':'')} aria-label={'Result '+result}>
    <button className="level-heading" aria-expanded={open} onClick={()=>{setOpen(!open);setConfirm(false);}}>
      <span>{result}</span>
      {done && <strong>{missing?'Review':saved?.level?'✓ Level '+saved.level:'✓ Gained'}</strong>}
      <span aria-hidden="true">{open?'−':'+'}</span>
      <small>{titleOf(entry,saved)}</small>
    </button>
    {open && <div className="level-body">
      <Printed entry={entry}/>
      {done && saved?.v===2 && <strong>{rewardText(saved.effects) || 'Recorded without a stat change'}</strong>}
      {done && saved?.manual && <p>Added by hand</p>}
      {missing && <div className="upgrade-review">
        <p>This was recorded without its bonus. If you already changed the stats, mark it as added by hand.</p>
        <button onClick={()=>record({manual:true})}>I added it by hand</button>
        <Reward entry={entry} hero={hero} label="Add the bonus now" apply={record}/>
      </div>}
      {!done && <p>Roll {result} when you level up to gain this.</p>}
      {done && (confirm ? <div className="upgrade-review">
        <p>Remove result {result} and its bonuses? Healing and recovered Grit will remain.</p>
        <div className="upgrade-actions">
          <button onClick={()=>setConfirm(false)}>Cancel</button>
          <button className="remove" onClick={undo}>Remove result {result}</button>
        </div>
      </div> : <button className="remove" onClick={()=>setConfirm(true)}>Undo result {result}</button>)}
    </div>}
  </section>;
}

export default function LevelRoller({levelChart,hero,updateHero}) {
  const printed = Object.keys(levelChart).length>0;
  return <>
    {!printed && <p>This class chart isn't in the app yet. Roll, then type the reward from your Hero sheet.</p>}
    <LevelUp chart={levelChart} hero={hero} updateHero={updateHero}/>
    <div className="upgrade-line"><h3>2D6 chart</h3><b>Gained · {takenResults(hero).length}</b></div>
    {LEVEL_RESULTS.map(result=><ResultRow key={result} result={result} entry={levelChart[result]} hero={hero} updateHero={updateHero}/>)}
  </>;
}
