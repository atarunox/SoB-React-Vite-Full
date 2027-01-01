import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {usePosse} from '../context/PosseContext';
import {activeKeywords, hasKeyword} from '../utils/keywords';
import {makeGlossary, onScreen} from '../utils/keywordHelp';
import './KeywordHelp.css';

export function Keyword({name, children, className=''}) {
  const [open,setOpen] = useState(false);
  return <>
    <button type="button" className={'keyword-chip '+className} aria-haspopup="dialog"
      onClick={()=>setOpen(true)}>{children || name}</button>
    {open && <Lookup request={{term:name,text:''}} close={()=>setOpen(false)}/>}
  </>;
}

function Reminder({rule,heroes}) {
  const matches = heroes.filter(h=>hasKeyword(h,rule.name)).map(h=>h.name);
  return <div className="reminder">
    {rule.text.map(t=><p key={t}>{t}</p>)}
    {!rule.text.length && <p>A tag checked by cards and abilities. Apply the effect that names <b>{rule.name}</b> when the target has this keyword.</p>}
    {!!matches.length && <p><b>In your posse</b> · {matches.join(', ')}</p>}
    {!!rule.heroes.length && <p><b>Starting classes</b> · {rule.heroes.join(', ')}</p>}
    {!!rule.enemies.length && <p><b>Enemy examples</b> · {rule.enemies.join(', ')}</p>}
  </div>;
}

function Lookup({request,close}) {
  const dialog = useRef(null);
  const {posse} = usePosse();
  const [query,setQuery] = useState(request.term);
  const heroes = useMemo(()=>posse.filter(h=>(h.rosterStatus || 'active')==='active'),[posse]);
  const entries = useMemo(()=>makeGlossary([...heroes.flatMap(activeKeywords),request.term]),[heroes,request.term]);
  const here = useMemo(()=>onScreen(entries,request.text),[entries,request.text]);
  const q = query.trim().toLowerCase();
  const exact = entries.find(r=>r.name.toLowerCase()===q);
  const results = q ? entries.filter(r=>[r.name,...r.aliases].some(n=>n.toLowerCase().includes(q))) : here;
  useEffect(()=>{
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  const list = items => items.map(rule=><details key={rule.name} open={rule===exact || items.length===1}>
    <summary>{rule.name}</summary>
    <Reminder rule={rule} heroes={heroes}/>
  </details>);
  return createPortal(<dialog ref={dialog} aria-label="Keyword reminders" className="keyword-help"
    onCancel={close} onClick={e=>{if(e.target===e.currentTarget) close();}}>
    <div>
      <header><h2>Keyword reminders</h2><button className="btn" onClick={close}>Close</button></header>
      <input type="search" aria-label="Search keywords" placeholder="Find a keyword or rule" value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="keyword-results" key={q}>
        {!q && <strong>On this screen</strong>}
        {list(exact?[exact,...results.filter(r=>r!==exact)]:results)}
        {!results.length && <p>{q?'No matching reminder. Try a shorter name.':'No matching terms here. Search above or browse below.'}</p>}
        {!q && <details><summary>All keywords and rules</summary>{list(entries)}</details>}
      </div>
    </div>
  </dialog>,document.body);
}

export default function KeywordHelp() {
  const [request,setRequest] = useState(null);

  function open() {
    // Read only rendered text, never the hidden side, deck or saved encounter.
    const pane = document.querySelector('main.tracker-pane[aria-hidden="false"]');
    setRequest({term:'',text:pane?.innerText || ''});
  }
  return <>
    <button type="button" aria-label="Keyword help" title="Keyword help" aria-haspopup="dialog" onClick={open}>?</button>
    {request && <Lookup request={request} close={()=>setRequest(null)}/>}
  </>;
}
