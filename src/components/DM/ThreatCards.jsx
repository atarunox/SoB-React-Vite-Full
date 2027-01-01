import React, {useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {threatImage} from '../../utils/threatArt';
import { threatDisplay } from '../../utils/threatDisplay';
import './ThreatCards.css';

function Scan({card}) {
  const dialog = useRef(null);
  const [failed,setFailed] = useState(false);
  const [zoom,setZoom] = useState(false);
  const src = threatImage(card.art);
  if (!src || failed) return null;
  return <>
    <button type="button" className="threat-scan" aria-haspopup="dialog"
      aria-label={'Enlarge Threat: '+card.name} onClick={()=>dialog.current.showModal()}>
      <img src={src} alt={card.name} loading="lazy" onError={()=>setFailed(true)}/>
      <span>Enlarge</span>
    </button>
    {createPortal(<dialog className="threat-viewer" ref={dialog} aria-label={'Threat: '+card.name}
      onClose={()=>setZoom(false)}>
      <div>
        <button type="button" className="btn" onClick={()=>setZoom(!zoom)}>{zoom?'Fit':'Zoom'}</button>
        <button type="button" className="btn" onClick={()=>dialog.current.close()}>Close</button>
      </div>
      <section key={String(zoom)}><img className={zoom?'magnified':''} loading="lazy" src={src} alt={card.name}/></section>
    </dialog>,document.body)}
  </>;
}

function Faces({batch}) {
  return <div className="threat-faces">
    {batch.cards.map((card,i) => <article key={i} className="threat-face" data-tier={card.level}>
      <header>{[card.world, card.level, 'Threat', batch.cards.length > 1 && (i+1)+'/'+batch.cards.length].filter(Boolean).join(' · ')}</header>
      <h3>{card.name}</h3>
      <div className="threat-pull">
      <Scan key={card.art} card={card}/>
      {!!card.models.length && <div className="threat-models">
      {card.models.map(m => <div className="pull-model" key={m.name}>
        <b>{m.count}×</b>
        <span>{m.name}
          {(m.size || m.sheet) && <small>{[m.size,m.sheet && 'Sheet: '+m.sheet].filter(Boolean).join(' · ')}</small>}
        </span>
      </div>)}
      </div>}
      </div>
      {[...card.reminders].map(text => <p key={text}>{text}</p>)}
    </article>)}
  </div>;
}

export default function ThreatCards({groups, compact=false}) {
  const [latest,...older] = threatDisplay(groups);
  if (!latest) return null;
  const count = latest.total + older.reduce((n,b)=>n+b.total,0);
  const cards = <>
    <Faces batch={latest}/>
    {older.map(batch => <details key={batch.id}>
      <summary>Earlier draw · {batch.total} {batch.total===1?'model':'models'}</summary>
      <Faces batch={batch}/>
    </details>)}
  </>;
  return compact ? <details className="drawn-threats">
    <summary>Threat cards · {count} {count===1?'model':'models'}</summary>{cards}
  </details> : <section className="drawn-threats" aria-label="Drawn Threat cards" aria-live="polite">
    <strong>Pull {latest.total} {latest.total===1?'model':'models'}{older.length?' for this draw':''}</strong>{cards}
  </section>;
}
