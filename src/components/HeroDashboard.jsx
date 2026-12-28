import React, {useState} from 'react';
import './HeroDashboard.css';
import gritToken from '../assets/tokens/grit.jpg';
import corruptionToken from '../assets/tokens/corruption.jpg';
import darkStoneToken from '../assets/tokens/darkstone.jpg';
import scrapToken from '../assets/tokens/scrap.jpg';
import techToken from '../assets/tokens/tech.jpg';

const icons = {
  Health:'M12 21C9 18 2 13 2 7.5A5.5 5.5 0 0 1 12 4.7 5.5 5.5 0 0 1 22 7.5C22 13 15 18 12 21Z',
  Sanity:'M11 4a3 3 0 0 0-6 2 4 4 0 0 0-2 7 4 4 0 0 0 2 6 3 3 0 0 0 6 0ZM13 4a3 3 0 0 1 6 2 4 4 0 0 1 2 7 4 4 0 0 1-2 6 3 3 0 0 1-6 0Z',
};

// Photos of the printed tokens, small enough to be built in and work offline.
const tokenArt = {Grit:gritToken, Corruption:corruptionToken, 'Dark Stone':darkStoneToken, Scrap:scrapToken, Tech:techToken};

export function Token({name, empty=false}) {
  return <span className={'hero-token'+(empty?' empty':'')} data-token={name} aria-hidden="true">
    <img src={tokenArt[name]} alt=""/>
  </span>;
}

function Tokens({name,value,max}) {
  return <div className="token-row">
    {Array.from({length:Math.max(0,max,value)},(_,i)=><span key={i}><Token name={name} empty={i>=value}/></span>)}
  </div>;
}

export function ResourceBars({resources, change, refill}) {
  return <section className="hero-bars" aria-label="Hero resources">
    {resources.map(([name,value,max])=>{
      const token = !!tokenArt[name];
      const wide = !icons[name];
      return <div className={'hero-bar'+(wide?' with-tokens':'')} data-stat={name} key={name}>
        {icons[name] && <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={icons[name]}/></svg>}
        <div>
          <div className="resource-reading"><span>{name}</span><strong>{value} / {max}</strong></div>
          {token ? <Tokens {...{name,value,max}}/> : <div className="resource-track" aria-hidden="true">
            <div style={{width:(max>0 ? Math.min(100, Math.max(0, value/max*100)) : 0)+'%'}} />
          </div>}
        </div>
        <button aria-label={'Decrease '+name} disabled={value<=0} onClick={()=>change(name,value,-1,max)}>−</button>
        <button aria-label={'Increase '+name} disabled={value>=max} onClick={()=>change(name,value,1,max)}>+</button>
        {refill===name && value<max && <button className="resource-refill" onClick={()=>change(name,value,0,max,true)}>Refill {name}</button>}
      </div>;
    })}
  </section>;
}

// One short row. Tap a token to change its count, so the actions stay in view.
export function Supplies({supplies, change}) {
  const [open,setOpen] = useState('');
  const row = supplies.find(([name])=>name===open);
  return <section aria-label="Dark Stone, Scrap and Tech">
    <div className="hero-supplies">
      {supplies.map(([name,value])=><button className="hero-supply" data-stat={name} key={name}
        aria-label={name+' '+value} aria-expanded={open===name} onClick={()=>setOpen(open===name?'':name)}>
        <Token name={name} empty={!value}/>
        <span>{name}<strong>{value}</strong></span>
      </button>)}
    </div>
    {row && <div className="supply-change">
      <button aria-label={'Decrease '+open} disabled={row[1]<=0} onClick={()=>change(open,row[1],-1)}>−</button>
      <span>{open}</span>
      <button aria-label={'Increase '+open} onClick={()=>change(open,row[1],1)}>+</button>
    </div>}
  </section>;
}

export function HeroNumbers({read, special, scale,layout}) {
  const shown=name=>!layout.hidden.includes(name);
  const combat=layout.combat.filter(shown);
  const skills=layout.skills.filter(shown);
  function grid(labels) {
    return <div className="hero-numbers">
      {labels.map(label=><div key={label}>
        <span>{label}</span>
        <strong>{read(label)}</strong>
      </div>)}
    </div>;
  }
  return <div className="hero-sheet" style={{'--tile-scale':scale}}>
    {!!combat.length && <section aria-label="Combat stats">{grid(combat)}</section>}
    {!!skills.length && <section aria-label="Skills">
      <h2>Skills</h2>
      {grid(skills)}
    </section>}
    {special && shown("Special") && (special!=='Special' || read('Special')!=='—') &&
      <div className="hero-special">{special} <strong>{read('Special')}</strong></div>}
  </div>;
}
