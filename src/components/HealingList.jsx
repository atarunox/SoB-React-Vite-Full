import React, { useState } from 'react';
import { factionOf } from '../data/factions';
import { healingSources, healPatch, rollAmount } from '../utils/healing';
import { onceAbilities, scopeStamp, isUsed } from '../utils/onceLimits';

const WHEN = {turn:'this turn',fight:'this Fight',adventure:'this Adventure','town stay':'this Town Stay',travel:'this journey'};

function Source({source, hero, once, apply, roll}) {
  const [saving,setSaving] = useState(false);
  const [amounts,setAmounts] = useState(null);
  const [error,setError] = useState('');
  const [kept,setKept] = useState('');
  const {heal,grit} = source;
  const short = grit > (Number(hero.currentGrit) || 0);
  const room = {Health:Math.max(0,hero.maxHealth-hero.currentHealth),Sanity:Math.max(0,hero.maxSanity-hero.currentSanity)};
  const set = (key,value)=>setAmounts({...amounts,[key]:value});
  const good = v => /^\d*$/.test(String(v));

  async function start() {
    setError('');
    const next = {Health:'',Sanity:'',total:''};
    try {
      if (heal?.mix) {
        const n = await roll(heal.mix);
        next.total = n;
        next.Health = Math.min(n,room.Health);
        next.Sanity = Math.min(n-next.Health,room.Sanity);
      } else for (const key of ['Health','Sanity']) if (heal?.[key]) next[key] = await roll(heal[key]);
      setAmounts(next);
    } catch { setError('Roll cancelled.'); }
  }
  async function done() {
    if (saving || once?.used) return;
    const patch = healPatch(hero,source,{health:amounts.Health,sanity:amounts.Sanity});
    if (!patch) return setError('This changed. Close Healing and open it again.');
    // The Union, Well-Supplied: on 5 or 6 the Token is not discarded.
    const keepsOn = source.token!=null && factionOf(hero)?.keepsToken;
    if (keepsOn) {
      let die;
      try { die = await roll('D6'); } catch { return setError('Roll cancelled.'); }
      if (die>=keepsOn) delete patch.sidebags;
      setKept('Well-Supplied: rolled '+die+'. '+(die>=keepsOn?'You keep the Token.':'The Token is used up.'));
    }
    if (once?.stamp) patch.usedOnce = {...hero.usedOnce,[once.key]:once.stamp};
    setSaving(true);
    setError('');
    try {
      if (await apply(patch)) setAmounts(null);
      else setError('Healing not saved. Check the latest values before retrying.');
    } finally {setSaving(false);}
  }
  const over = heal?.mix && amounts && Number(amounts.Health)+Number(amounts.Sanity)>amounts.total;
  return <article className="heal-source" aria-label={source.name}>
    <div className="heal-line"><strong>{source.name}{source.qty>1?' ×'+source.qty:''}</strong><small>{source.from}</small></div>
    <p>{source.text}</p>
    {source.packed && <small>Not equipped.</small>}
    {!amounts ? <button type="button" className="btn" disabled={short || once?.used} onClick={start}>
      {once?.used ? 'Used '+WHEN[once.scope] : short ? 'Needs '+grit+' Grit' : 'Use'+(grit?' · '+grit+' Grit':'')}
    </button> : <>
      <div className="heal-amounts">
        {['Health','Sanity'].map(key=><label key={key}>{key}
          <input type="number" inputMode="numeric" min="0" value={amounts[key]} onChange={e=>set(key,e.target.value)}/></label>)}
      </div>
      {heal?.mix && <small>Rolled {amounts.total}. Split it any way you like.</small>}
      {!heal && <small>Read the card, then enter what it heals.</small>}
      {over && <small role="alert">That is more than you rolled.</small>}
      <div className="heal-amounts">
        <button type="button" className="btn" disabled={saving} onClick={()=>setAmounts(null)}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={saving || once?.used || over || !good(amounts.Health) || !good(amounts.Sanity)} onClick={done}>
          {source.token!=null?'Heal & use token':'Heal'}</button>
      </div>
    </>}
    {kept && <small role="status">{kept}</small>}
    {error && <small role="alert">{error}</small>}
  </article>;
}

export default function HealingList({hero, field, adventure, apply, manualRoll}) {
  const sources = healingSources(hero);
  const limited = onceAbilities(hero);
  // Physical dice are typed in, one entry for each die.
  async function roll(spec) {
    if (!manualRoll) return rollAmount(spec);
    const peril = /peril/i.test(spec), die = /^(\d*)D(\d+)(?:\+(\d+))?$/i.exec(spec);
    if (peril) return manualRoll(1,6,'Healing',3)[0];
    if (!die) return Number(spec);
    return manualRoll(Number(die[1]) || 1,Number(die[2]),'Healing').reduce((a,b)=>a+b,Number(die[3]) || 0);
  }
  return <section className="heal-list" aria-label="Your healing">
    <h3>Your healing · {sources.length}</h3>
    <p>Health {hero.currentHealth} / {hero.maxHealth} · Sanity {hero.currentSanity} / {hero.maxSanity}</p>
    {!sources.length && <p>Nothing you carry or know heals.</p>}
    {sources.map(s=>{
      const a = limited.find(x=>x.name===s.name);
      const stamp = a && scopeStamp(a.scope,{field,adventure});
      return <Source key={s.key} source={s} hero={hero} apply={apply} roll={roll}
        once={a && {key:a.key,scope:a.scope,stamp,used:isUsed(hero,a,stamp)}}/>;
    })}
  </section>;
}
