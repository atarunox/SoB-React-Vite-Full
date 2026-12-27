import React from 'react';
import './HeroDashboard.css';

const icons = {
  Health:'M12 21C9 18 2 13 2 7.5A5.5 5.5 0 0 1 12 4.7 5.5 5.5 0 0 1 22 7.5C22 13 15 18 12 21Z',
  Sanity:'M11 4a3 3 0 0 0-6 2 4 4 0 0 0-2 7 4 4 0 0 0 2 6 3 3 0 0 0 6 0ZM13 4a3 3 0 0 1 6 2 4 4 0 0 1 2 7 4 4 0 0 1-2 6 3 3 0 0 1-6 0Z',
};

// Drawn for this app. To use a photo of a real token, set its path in tokenArt.
const tokenArt = {};
const tokenShapes = {
  Grit:'M12 4.5l2.2 4.9 5.3.6-4 3.6 1.1 5.2L12 16.2l-4.6 2.6 1.1-5.2-4-3.6 5.3-.6Z',
  Corruption:'M12 4c1 3 5.5 4.7 5.5 9.5A5.5 5.5 0 0 1 12 19a5.5 5.5 0 0 1-5.5-5.5C6.5 10.5 9 10 8.5 7c2 .5 3 2 3 3.5C12.5 9 13 7 12 4Z',
  Scrap:'M10.7 4h2.6l.4 2.1 1.5.6 1.8-1.2 1.8 1.8-1.2 1.8.6 1.5 2.1.4v2.6l-2.1.4-.6 1.5 1.2 1.8-1.8 1.8-1.8-1.2-1.5.6-.4 2.1h-2.6l-.4-2.1-1.5-.6L7 19.1l-1.8-1.8 1.2-1.8-.6-1.5-2.1-.4V11l2.1-.4.6-1.5-1.2-1.8L7 5.5l1.8 1.2 1.5-.6ZM12 9.3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  Tech:'M13.5 3.5 6 13.5h5l-1.5 7.5L18 10.5h-5.2Z',
};

export function Token({name, empty=false}) {
  return <span className={'hero-token'+(empty?' empty':'')} data-token={name} aria-hidden="true">
    {tokenArt[name] ? <img src={tokenArt[name]} alt=""/> :
      <svg viewBox="0 0 24 24"><path fillRule="evenodd" d={tokenShapes[name]}/></svg>}
  </span>;
}

function Tokens({name,value,max}) {
  return <div className="token-row">
    {Array.from({length:Math.max(0,max,value)},(_,i)=><span key={i}><Token name={name} empty={i>=value}/></span>)}
  </div>;
}

export function ResourceBars({resources, change}) {
  return <section className="hero-bars" aria-label="Hero resources">
    {resources.map(([name,value,max])=>{
      const token = !icons[name];
      return <div className={'hero-bar'+(token?' with-tokens':'')} data-stat={name} key={name}>
        {!token && <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={icons[name]}/></svg>}
        <div>
          <div className="resource-reading"><span>{name}</span><strong>{value} / {max}</strong></div>
          {token ? <Tokens {...{name,value,max}}/> : <div className="resource-track" aria-hidden="true">
            <div style={{width:(max>0 ? Math.min(100, Math.max(0, value/max*100)) : 0)+'%'}} />
          </div>}
        </div>
        <button aria-label={'Decrease '+name} disabled={value<=0} onClick={()=>change(name,value-1)}>−</button>
        <button aria-label={'Increase '+name} disabled={value>=max} onClick={()=>change(name,value+1)}>+</button>
      </div>;
    })}
  </section>;
}

export function Supplies({supplies, change}) {
  return <section className="hero-supplies" aria-label="Scrap and Tech">
    {supplies.map(([name,value])=><div className="hero-supply" data-stat={name} key={name}>
      <Token name={name} empty={!value}/>
      <div><span>{name}</span><strong>{value}</strong></div>
      <button aria-label={'Decrease '+name} disabled={value<=0} onClick={()=>change(name,value-1)}>−</button>
      <button aria-label={'Increase '+name} onClick={()=>change(name,value+1)}>+</button>
    </div>)}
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
    {shown("Special") && (special!=='Special' || read('Special')!=='—') &&
      <div className="hero-special">{special} <strong>{read('Special')}</strong></div>}
  </div>;
}
