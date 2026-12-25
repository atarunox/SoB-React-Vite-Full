import React,{useState,useRef} from 'react';
import HeroSheet from './HeroSheet';
import {defaults,readLayout,layoutKey,moveStat} from '../utils/dashboardLayout.mjs';

function StatList({section,draft,change,toggle}) {
  const labels=draft[section];
  const [over,setOver]=useState(null);
  const drag=useRef(null);
  function move(from,to) {
    change({...draft,[section]:moveStat(labels,from,to)});
  }
  function track(e) {
    if (drag.current?.pointer!==e.pointerId) return;
    const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layout-row]');
    if (row?.dataset.section!==section) return;
    drag.current.to=Number(row.dataset.layoutRow);
    setOver(drag.current.to);
  }
  function stop(e) {
    if (drag.current?.pointer!==e.pointerId) return;
    if (e.type==='pointerup') {
      track(e);
      move(drag.current.from,drag.current.to);
    }
    drag.current=null;
    setOver(null);
  }
  return <section>
    <h3>{section==='combat'?'Combat stats':'Skills'}</h3>
    {labels.map((name,i)=>{
      const visible=!draft.hidden.includes(name);
      return <div key={name} data-layout-row={i} data-section={section}
        className={'layout-row'+(over===i?' drop-row':'')}>
        <span className="drag-grip" aria-label={'Drag '+name}
          onPointerDown={e=>{
            if (e.button!==0 || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={pointer:e.pointerId,from:i,to:i};
            setOver(i);
          }} onPointerMove={track} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>⠿</span>
        <span className={visible?'':'dim-stat'}>{name}</span>
        <button aria-label={'Move '+name+' up'} disabled={!i} onClick={()=>move(i,i-1)}>↑</button>
        <button aria-label={'Move '+name+' down'} disabled={i===labels.length-1} onClick={()=>move(i,i+1)}>↓</button>
        <button aria-label={(visible?'Hide ':'Show ')+name} onClick={()=>toggle(name)}>{visible?'Hide':'Show'}</button>
      </div>;
    })}
  </section>;
}

export default function LayoutEditor({onSave}) {
  const [draft,change]=useState(null);
  const [error,setError]=useState(false);
  function save() {
    try { localStorage.setItem(layoutKey,JSON.stringify(draft)); }
    catch { setError(true); return; }
    onSave?.(draft);
    change(null);
  }
  function toggle(name) {
    const hidden=draft.hidden.includes(name) ? draft.hidden.filter(k=>k!==name) : [...draft.hidden,name];
    change({...draft,hidden});
  }
  return <>
    <button className="btn" onClick={()=>{setError(false);change(readLayout());}}>Edit layout</button>
    {draft && <HeroSheet title="Edit layout" close={()=>change(null)} footer={<>
      {error && <p role="alert">Could not save. Check device storage.</p>}
      <button className="btn" onClick={()=>change(defaults)}>Reset to default</button>
      <button className="btn btn-primary" onClick={save}>Save layout</button>
    </>}>
      <p>Drag the handles or use the arrows. Changes apply to all heroes on this device.</p>
      {['combat','skills'].map(section=><StatList key={section} {...{section,draft,change,toggle}}/>)}
      <label className="special-toggle"><input type="checkbox" checked={!draft.hidden.includes('Special')}
        onChange={()=>toggle('Special')}/> Show class resource when available</label>
    </HeroSheet>}
  </>;
}
