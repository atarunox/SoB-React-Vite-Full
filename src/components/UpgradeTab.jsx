import React, { useEffect, useRef, useState } from 'react';
import getSkillTree from '../data/getSkillTree';
import getLevelingChart from '../data/getLevelingChart';
import './UpgradeTab.css';
import LevelRoller from './LevelRoller';
import SkillSwap from './SkillSwap';
import { capGains } from '../utils/skillCap';
import { usePosse } from '../context/PosseContext';
import { levelPatch } from './levelPatch.mjs';
import { pendingSkills, rewardText, skillEffects } from '../utils/progression';

const keyOf = skill => typeof skill === 'string' ? skill : skill?.id || skill?.name;
const names = skill => [keyOf(skill),skill?.name].filter(Boolean).map(x=>String(x).trim().toLowerCase());
function matches(a,b) {
  const keys = names(a);
  return names(b).some(k=>keys.includes(k));
}
const known = (hero,skill) => [hero.skills, hero.upgradeTree].some(list=>
  Array.isArray(list) && list.some(saved=>matches(saved,skill)));

function SkillSheet({hero, skill, learned, earlier, close, change}) {
  const [swaps,setSwaps] = useState({});
  const capped = learned ? {over:[],ready:true} : capGains(hero,skillEffects(skill),swaps);
  const dialog = useRef(null);
  useEffect(()=>{
    const node = dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const bonus = skill.bonus || rewardText(skillEffects(skill));
  return <dialog ref={dialog} className="upgrade-sheet" aria-label={skill.name} onCancel={close}>
    <h3>{skill.name}</h3>
    {bonus && <strong>{bonus}</strong>}
    {skill.description && skill.description!==bonus && <p>{skill.description}</p>}
    {!learned && earlier.length>0 && <p className="upgrade-review">Earlier skills still open in this path · {earlier.map(s=>s.name).join(', ')}. Check your Hero sheet before skipping ahead.</p>}
    <SkillSwap over={capped.over} swaps={swaps} change={setSwaps}/>
    <div className="upgrade-actions">
      <button onClick={close}>Cancel</button>
      <button className={learned?'remove':'primary'} disabled={!capped.ready}
        onClick={()=>change(capped.over.length?capped.effects:null)}>{learned?'Remove skill':'Learn skill'}</button>
    </div>
  </dialog>;
}

// The charts are typed in row by row, as printed. A path is one column, read downwards.
export const asPaths = rows => (rows[0] || []).map((_,i)=>rows.map(row=>row?.[i] || null));

function SkillTree({hero, tree:rows, save}) {
  const tree = asPaths(rows);
  const paths = tree.map((path,i)=>({index:i,skills:path.filter(Boolean)})).filter(p=>p.skills.length);
  const [preview,setPreview] = useState(null);
  const chosen = paths.flatMap(p=>p.skills).filter(s=>known(hero,s));
  const pending = pendingSkills(hero);
  const previewPath = paths.find(p=>p.skills.includes(preview))?.skills || [];
  const earlier = previewPath.slice(0,previewPath.indexOf(preview)).filter(s=>!known(hero,s));
  const totals = {};
  for (const s of hero.upgradeTree || []) {
    if (pending.includes(s) || s?.applied==='manual') continue;
    for (const [key,value] of Object.entries(skillEffects(s))) {
      totals[key] = typeof value==='number' ? (totals[key] || 0)+value : value;
    }
  }

  function settle(applied) {
    save(current=>({
      upgradeTree:(current.upgradeTree || []).map(s=>pending.some(p=>matches(p,s)) && !s.applied ? {...s,applied} : s)
    }));
  }

  function choose(skill,learn,gained) {
    // Preserve earlier upgrades, including legacy records outside this class chart.
    save(current=>{
      if (known(current,skill)===learn) return null;
      const skills = (current.skills || []).filter(s=>!matches(s,skill));
      const upgradeTree = (current.upgradeTree || []).filter(s=>!matches(s,skill));
      if (learn) {
        skills.push(keyOf(skill));
        upgradeTree.push({...skill,applied:true,...(gained && {gained})});
      }
      return {skills,upgradeTree};
    });
    setPreview(null);
  }

  return <>
    {!!pending.length && <section className="upgrade-review" aria-label="Missing Upgrade bonuses">
      <h3>Check earlier bonuses</h3>
      {pending.map(s=><p key={keyOf(s)}>{s.name} · {rewardText(skillEffects(s))}</p>)}
      <p>These bonuses were never applied by the app. If you already adjusted your stats, mark them as added by hand to avoid counting them twice.</p>
      <div className="upgrade-actions">
        <button className="primary" onClick={()=>settle(true)}>Add them now</button>
        <button onClick={()=>settle('manual')}>I added them by hand</button>
      </div>
    </section>}
    {paths.length ? <>
      <div className="upgrade-line">
        <h3>Skill Tree</h3><b>Learned · {chosen.length}</b>
      </div>
      <p>Follow each path down. Tap a skill for details.</p>
      {tree.some(path=>path.some(s=>!s)) && <p className="upgrade-review">This skill tree is incomplete. Check the printed Hero sheet for missing upgrades.</p>}
      <div className="skill-grid" role="group" aria-label="Skill tree" style={{'--paths':tree.length}}>
        {tree.map((_,i)=><b key={i} className="path-label">Path {i+1}</b>)}
        {tree.map((path,column)=>path.map((skill,row)=>{
          const place = {gridColumn:column+1,gridRow:row+2};
          if (!skill) return <span key={column+'-'+row} className="skill-gap" style={place} aria-hidden="true"/>;
          const learned = known(hero,skill);
          const bonus = skill.bonus || rewardText(skillEffects(skill));
          return <button key={column+'-'+row} style={place} className={'upgrade-skill'+(learned?' learned':'')}
            aria-haspopup="dialog" aria-pressed={learned} onClick={()=>setPreview(skill)}>
            <b>{skill.name}</b>
            {bonus && <small>{bonus}</small>}
            {skill.description && skill.description!==bonus && <span className="skill-text">{skill.description}</span>}
          </button>;
        }))}
      </div>
    </> : <p>No skill tree is available for this class. Use your printed Hero sheet.</p>}
    {!!Object.keys(totals).length && <div className="upgrade-total">
      <b>Skill bonuses</b><p>{rewardText(totals)}</p>
    </div>}
    {preview && <SkillSheet hero={hero} skill={preview} earlier={earlier} learned={known(hero,preview)}
      close={()=>setPreview(null)} change={gained=>choose(preview,!known(hero,preview),gained)}/>}
  </>;
}

export default function UpgradeTab({hero, showChart=false}) {
  const {updateHero} = usePosse();
  const heroId = hero.id || hero.localId;
  const [chart,setChart] = useState(showChart);
  const level = Number(hero.level) || 1;
  const save = build => updateHero(heroId,latest=>levelPatch(latest,build),{atomic:true});
  function applyLevel(build) {
    // Rolls and choices are fixed before the retryable transaction starts.
    return updateHero(heroId,latest=>levelPatch(latest,build),{atomic:true});
  }
  return <div className="upgrade-page">
    <div className="upgrade-line">
      <h2>Level {level}</h2><b>{hero.xp ?? 0} XP</b>
    </div>
    <nav aria-label="Upgrade sections">
      <button aria-current={!chart?'page':undefined} onClick={()=>setChart(false)}>Skills</button>
      <button aria-current={chart?'page':undefined} onClick={()=>setChart(true)}>Level-Up Chart</button>
    </nav>
    <div hidden={chart} className="upgrade-panel">
      <SkillTree key={heroId} hero={hero} tree={getSkillTree(hero.heroClass) || []} save={save}/>
    </div>
    <div hidden={!chart} className="upgrade-panel">
      <LevelRoller key={heroId} hero={hero} levelChart={getLevelingChart(hero.heroClass)} updateHero={applyLevel}/>
    </div>
  </div>;
}
