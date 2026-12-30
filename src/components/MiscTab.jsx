import Campaigns from './Campaigns';
import {campaignStorage} from '../utils/campaignStorage.js';
import React, { useMemo, useRef, useState } from 'react';
import { spaceName } from '../utils/depthTrack';
import RecoveryPanel from './RecoveryPanel';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import ReferenceLibrary from './ReferenceLibrary';
import CreateHero from './CreateHero';
import LayoutEditor from './LayoutEditor';
import { useUIScale, BUTTON_SIZES, FONT_SIZES } from '../context/UIScaleContext';
import { localMode } from '../firebase/campaignDb';
import { RichText } from '../utils/richText';
import './More.css';

const idOf = h => String(h?.id || h?.localId || '').replace(/^hero_/,'');
const nameOf = h => h?.name || h?.heroName || h?.heroClass || 'Unnamed hero';
const heroKey = id => 'hero_'+id;
const asList = value => Array.isArray(value) ? value : [];

function validFile(h) {
  if (!h || typeof h!=='object' || Array.isArray(h)) return false;
  const id = h.id || h.localId;
  return (!id || ['string','number'].includes(typeof id)) &&
    [h.name,h.heroName,h.heroClass].every(v=>v==null || typeof v==='string') &&
    [h.level,h.xp].every(v=>v==null || ['string','number'].includes(typeof v));
}

// Read old single-hero files without rewriting them or seeding stale copies.
// The roster always wins over a local file with the same ID.
function localFiles() {
  const files = new Map();
  const unreadable = [];
  try {
    for (const key of campaignStorage.keys()) {
      if (!key.startsWith('hero_')) continue;
      try {
        const h = JSON.parse(campaignStorage.getItem(key));
        if (!validFile(h)) throw Error();
        const id = idOf(h) || key.slice(5);
        if (!id) throw Error();
        files.set(id,{key,hero:{...h,id,localId:id}});
      } catch { unreadable.push(key); }
    }
    for (const h of asList(JSON.parse(campaignStorage.getItem('posse.heroes.v1')))) {
      const id = idOf(h);
      if (id && validFile(h) && !files.has(id)) files.set(id,{hero:{...h,id,localId:id}});
    }
  } catch { unreadable.push('Device storage'); }
  return {files,unreadable};
}

function download(filename,data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link = document.createElement('a');
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function Scale({label,value,change}) {
  const percent = Math.round(value*100);
  return <fieldset className="more-card">
    <legend>{label} · {percent}%</legend>
    <div className="more-options">
      {[75,90,100,110,125].map(n=><button key={n} aria-pressed={percent===n} onClick={()=>change(n/100)}>{n}%</button>)}
    </div>
    <div className="more-slider">
      <button aria-label={'Decrease '+label} disabled={percent<=50} onClick={()=>change((percent-5)/100)}>−</button>
      <input aria-label={label} type="range" min="50" max="150" step="5" value={percent} onChange={e=>change(Number(e.target.value)/100)}/>
      <button aria-label={'Increase '+label} disabled={percent>=150} onClick={()=>change((percent+5)/100)}>+</button>
    </div>
  </fieldset>;
}

function Display() {
  const {scale,setScale,statsScale,setStatsScale,buttonSize,setButtonSize,fontSize,setFontSize} = useUIScale();
  return <>
    <p>These settings apply to every hero on this device.</p>
    <div className="more-card"><h3>Hero stats</h3>
      <p>Reorder or hide stats and skills on the Hero screen.</p>
      <LayoutEditor/>
    </div>
    {[['Text size',FONT_SIZES,fontSize,setFontSize],['Button size',BUTTON_SIZES,buttonSize,setButtonSize]].map(([label,sizes,current,change])=>
      <fieldset key={label} className="more-card"><legend>{label}</legend>
        <div className="more-options">{sizes.map(size=>
          <button key={size} aria-pressed={current===size} onClick={()=>change(size)}>
            {size==='sm'?'Small':size==='lg'?'Large':label==='Text size'?'Normal':'Medium'}
          </button>)}</div>
      </fieldset>)}
    <Scale label="UI scale" value={scale} change={setScale}/>
    <Scale label="Stats box scale" value={statsScale} change={setStatsScale}/>
  </>;
}

function ActiveEffects() {
  const {state} = useAdventure();
  const {darknessActive,growingDreadActive} = useCombatState();
  return <>
    <div className="more-card">
      <h3>Adventure track</h3>
      {state.active ? <p>Posse on {spaceName(state.depth, state.trackLength)} · Darkness on {spaceName(state.darkness, state.trackLength)} · Turn {state.turn}</p> : <p>Between adventures</p>}
    </div>
    <p>Revealed effects on this device. Held and face-down cards stay hidden.</p>
    {[['Darkness',darknessActive],['Growing Dread',growingDreadActive]].map(([title,cards])=>{
      const active = asList(cards).filter(c=>c && !c.hidden && !c.faceDown && c.revealed!==false);
      return <section key={title} className="more-card">
        <h3>{title} · {active.length}</h3>
        {!active.length && <p>No active cards.</p>}
        {active.map((card,i)=><article key={i}>
          <b>{typeof card==='string'?card:card.name || card.title || 'Card'}</b>
          {[card.effect || card.description || card.text || card.effects].flat().filter(line=>typeof line==='string')
            .map((line,j)=><p key={j}><RichText text={line}/></p>)}
        </article>)}
      </section>;
    })}
  </>;
}

function ImportButton({label,load}) {
  const input = useRef(null);
  return <>
    <input hidden type="file" accept=".json,application/json" ref={input} aria-label={label+' file'}
      onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)load(file);}}/>
    <button onClick={()=>input.current.click()}>{label}</button>
  </>;
}

const sections = {
  heroes:['Heroes & posse','Create, select or bench a hero'],
  backup:['Backups & recovery','Import, export and restore saves'],
  display:['Display & layout','Text, buttons, scale and hero stats'],
  effects:['Active effects','Darkness and Growing Dread'],
  library:['Reference library','Search cards, enemies and rules']
};

export default function MiscTab({held,page,setPage,onCreated}) {
  const {posse,activeHeroId,setActiveHeroId,getLatestHero,addHero,updateHero,removeHero} = usePosse();
  const [creating,setCreating] = useState(false);
  const [selection,select] = useState(activeHeroId);
  const [message,say] = useState('');
  React.useEffect(()=>{setCreating(false);say('');},[page]);
  const [pending,setPending] = useState(false);
  const [cache,setCache] = useState(localFiles);
  const top = useRef(null);
  const refresh = ()=>setCache(localFiles());
  const heroes = useMemo(()=>{
    const map = new Map([...cache.files].map(([id,file])=>[id,file.hero]));
    for (const h of posse) map.set(idOf(h),h);
    return [...map.values()].sort((a,b)=>String(nameOf(a)).localeCompare(String(nameOf(b))));
  },[posse,cache]);
  const selected = heroes.find(h=>idOf(h)===selection);
  const inRoster = id => posse.some(h=>idOf(h)===id);
  const duplicates = heroes.filter(h=>heroes.some(other=>other!==h &&
    String(nameOf(h)).trim().toLowerCase()===String(nameOf(other)).trim().toLowerCase() &&
    String(h.heroClass || '').trim().toLowerCase()===String(other.heroClass || '').trim().toLowerCase()));

  function navigate(next) {
    setPage(next);
    setCreating(false);
    say('');
    if (next==='heroes' || next==='backup') refresh();
    top.current?.closest('.tracker-pane')?.scrollTo(0,0);
    top.current?.focus({preventScroll:true});
  }

  async function importFile(file,backup) {
    setPending(true);
    say('');
    let added=0;
    try {
      const data = JSON.parse(await file.text());
      const incoming = backup ? asList(data?.heroes ?? data) : [data];
      if (!incoming.length) throw Error();
      const existing = localFiles().files;
      for (const h of incoming) {
        const id = idOf(h);
        if (!validFile(h) || !id.trim() || id!==id.trim() || id.startsWith('hero_') || id.includes('/') ||
            !(h.name || h.heroName || h.heroClass) || existing.has(id) || getLatestHero(id) ||
            campaignStorage.getItem(heroKey(id))!==null) continue;
        campaignStorage.setItem(heroKey(id),JSON.stringify({...h,id,localId:id}));
        if (!added) select(id);
        added++;
      }
      say('Imported '+added+' on this device. Skipped '+(incoming.length-added)+' existing or invalid records.'+
        (added?' Open Heroes & posse to add a local hero to the roster.':''));
    } catch {
      say('Could not finish importing. '+added+' added. Check the JSON file and free storage.');
    } finally {
      refresh();
      setPending(false);
    }
  }

  function exportHero(h) {
    const id = idOf(h);
    download(heroKey(id)+'.json',getLatestHero(id) || h);
  }

  function exportAll() {
    const byId = new Map([...localFiles().files].map(([id,file])=>[id,file.hero]));
    for (const h of posse) byId.set(idOf(h),getLatestHero(idOf(h)) || h);
    download('heroes-backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',
      {type:'sos-heroes-backup',version:1,exportedAt:Date.now(),heroes:[...byId.values()]});
  }

  async function join() {
    if (!selected || pending) return;
    if (inRoster(selection)) return setActiveHeroId(selection);
    if (!localMode && !window.confirm('Add '+nameOf(selected)+' to the shared roster?')) return;
    setPending(true);
    try {
      if (getLatestHero(selection)) return;
      if (!await addHero(selected)) say('Could not add the hero. The local copy is still available.');
    } finally {setPending(false);}
  }

  async function deleteSelected() {
    const h = selected;
    if (!h) return;
    const live = inRoster(selection);
    const key = cache.files.get(selection)?.key;
    const where = live && !localMode ? 'the shared roster for everyone and this device' : 'this device';
    if (!window.confirm('Permanently delete '+nameOf(h)+' from '+where+'? Export a copy first. This cannot be undone.')) return;
    if (key) campaignStorage.removeItem(key);
    if (live) await removeHero(selection);
    select('');
    refresh();
  }

  const picker = <label>Choose hero
    <select value={selected?selection:''} onChange={e=>{select(e.target.value);say('');}}>
      <option value="">Select a hero</option>
      {heroes.map(h=><option key={idOf(h)} value={idOf(h)}>
        {nameOf(h)} · {h.heroClass || 'Hero'}{!inRoster(idOf(h))?' · Local file':idOf(h)===activeHeroId?' · Selected':''}
      </option>)}
    </select>
  </label>;

  return <div className="more-page" ref={top} tabIndex={-1}>
    {!page ? <>
      <h2>More</h2>
      <Campaigns held={held}/>
      <nav aria-label="More sections">
        {Object.entries(sections).map(([id,[title,desc]])=><button key={id} aria-label={title} onClick={()=>navigate(id)}>
          <span><b>{title}</b><small>{desc}</small></span><span aria-hidden="true">›</span>
        </button>)}
      </nav>
    </> : <>
      <header><button onClick={()=>navigate('')} aria-label="Back to More">‹ More</button><h2>{sections[page][0]}</h2></header>
      {!!cache.unreadable.length && ['heroes','backup'].includes(page) && <p role="alert">Some local files could not be read. They were left untouched.</p>}
      {message && <p role="status">{message}</p>}
      {page==='display' && <Display/>}
      {page==='effects' && <ActiveEffects/>}
      {page==='library' && <ReferenceLibrary/>}
      {page==='heroes' && (creating ?
        <CreateHero onCreate={hero=>{setCreating(false);refresh();onCreated?.(hero);}} onCancel={()=>setCreating(false)}/> :
        <>
          <button className="more-main" onClick={()=>setCreating(true)}>Create a New Hero</button>
          <section className="more-card">
            {picker}
            {selected && <>
              <p>{nameOf(selected)} · Level {selected.level || 1} · {selected.xp || 0} XP</p>
              <div className="more-options">
                <button disabled={pending || selection===activeHeroId} onClick={join}>
                  {inRoster(selection)?selection===activeHeroId?'Selected':'Set Active':'Add to posse'}
                </button>
                <button onClick={()=>exportHero(selected)}>Export hero</button>
              </div>
              {!inRoster(selection) && <small>Local file on this device. Adding it to the posse selects this hero.</small>}
              {(inRoster(selection) || cache.files.get(selection)?.key) && <details>
                <summary>Delete options</summary>
                <p>ID {selection} · {inRoster(selection)?'Roster':'Local file'}</p>
                <button className="more-danger" onClick={deleteSelected}>Delete {nameOf(selected)} permanently</button>
              </details>}
            </>}
          </section>
          <section className="more-card">
            <h3>Current posse · {posse.length}</h3>
            {posse.map(h=>{
              const id = idOf(h);
              const status = h.rosterStatus || 'active';
              return <div key={id} className="more-member">
                <span><b>{nameOf(h)}</b><small>{h.heroClass || 'Hero'} · {status}</small></span>
                <button onClick={()=>{
                  updateHero(id,{rosterStatus:status==='active'?'benched':'active'});
                  if (status==='active' && id===activeHeroId) setActiveHeroId(null);
                }}>
                  {status==='active'?'Bench':'Return to posse'}
                </button>
              </div>;
            })}
          </section>
          <button onClick={()=>navigate('backup')}>Import heroes or restore saves</button>
        </>)}
      {page==='backup' && <>
        <section className="more-card">
          <h3>All heroes · {heroes.length}</h3>
          <p>Includes the roster and local hero files. Adventure tracks are separate.</p>
          <button className="more-main" onClick={exportAll}>Export all heroes</button>
          <fieldset className="more-options" disabled={pending}>
            <ImportButton label="Import backup" load={file=>importFile(file,true)}/>
            <ImportButton label="Import hero" load={file=>importFile(file,false)}/>
          </fieldset>
          <small>Imports stay on this device. Existing IDs are skipped.</small>
        </section>
        <RecoveryPanel/>
        <details className="more-card">
          <summary>Export one hero</summary>
          {picker}
          <button disabled={!selected} onClick={()=>exportHero(selected)}>Export hero</button>
        </details>
        <details className="more-card">
          <summary>Review possible duplicates · {duplicates.length}</summary>
          <p>Heroes with the same name and class may be different characters. Compare them before deleting.</p>
          {duplicates.map(h=><article key={idOf(h)}>
            <b>{nameOf(h)} · {h.heroClass}</b>
            <p>Level {h.level || 1} · {h.xp || 0} XP · {inRoster(idOf(h))?'Roster':'Local file'}</p>
            <small>ID {idOf(h)}</small>
            <button onClick={()=>{select(idOf(h));navigate('heroes');}}>Review hero</button>
          </article>)}
        </details>
        <button onClick={()=>{refresh();say('Local files rescanned.');}}>Rescan local files</button>
      </>}
    </>}
  </div>;
}
