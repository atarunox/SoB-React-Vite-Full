import React, {useState, useRef} from 'react';
import {pages} from '../data/packPages';
import './PackPages.css';

export function PageButton({number,children}) {
  const dialog=useRef(null);
  const [opened,setOpened]=useState(false);
  const [zoom,setZoom]=useState(false);
  const [turn,setTurn]=useState(0);
  const [ratio,setRatio]=useState(1);
  const page=pages[number-1];
  if (!page) return null;
  const url='/assets/images/adventure-packs/'+number+'.jpg';
  return <>
    <button type="button" onClick={()=>{setOpened(true);dialog.current.showModal()}}>{children||page.title}</button>
    <dialog ref={dialog} className="pack-sheet" aria-label={page.title} onClose={()=>{setOpened(false);setZoom(false);setTurn(0)}}>
      {opened && <>
        <header><button type="button" onClick={()=>setZoom(!zoom)}>{zoom?'Fit':'Zoom'}</button>
          <button type="button" onClick={()=>setTurn((turn+1)%4)}>Rotate</button>
          <button type="button" onClick={()=>dialog.current.close()}>Close</button></header>
        <div key={turn+'-'+zoom} className="pack-scroll">
          <div style={{width:zoom?'2048px':'100%',aspectRatio:turn%2?1/ratio:ratio}}>
            <img src={url} alt={page.title} onLoad={e=>setRatio(e.target.naturalWidth/e.target.naturalHeight)}
              style={{width:turn%2?ratio*100+'%':'100%',height:turn%2?100/ratio+'%':'100%', transform:'translate(-50%,-50%) rotate('+turn*90+'deg)'}}/>
          </div>
        </div>
      </>}
    </dialog>
  </>;
}

export default function PackPages({group}) {
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState('');
  const filtered=pages.filter(p=>(!group||p.group===group) && (p.group+' '+p.title).toLowerCase().includes(q.trim().toLowerCase()));
  return <details className="pack-pages" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{group?group+' reference':'Hero packs, camp & enemy rules'}</summary>
    {open && <>
      {!group && <input type="search" aria-label="Search printed pages" placeholder="Find a hero, location or enemy" value={q} onChange={e=>setQ(e.target.value)}/>}
      {!filtered.length && <p>No matching pages.</p>}
      {filtered.map((p,i)=><React.Fragment key={p.number}>
        {!group && filtered[i-1]?.group!==p.group && <h3>{p.group}</h3>}
        <PageButton number={p.number}/>
      </React.Fragment>)}
    </>}
  </details>;
}
