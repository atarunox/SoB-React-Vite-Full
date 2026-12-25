import React from 'react';
import './HeroDashboard.css';

const icons = {
  Health:'M12 21C9 18 2 13 2 7.5A5.5 5.5 0 0 1 12 4.7 5.5 5.5 0 0 1 22 7.5C22 13 15 18 12 21Z',
  Sanity:'M11 4a3 3 0 0 0-6 2 4 4 0 0 0-2 7 4 4 0 0 0 2 6 3 3 0 0 0 6 0ZM13 4a3 3 0 0 1 6 2 4 4 0 0 1 2 7 4 4 0 0 1-2 6 3 3 0 0 1-6 0Z',
  Grit:'M12 1l3.2 7 7.8 1-5.8 5.4 1.6 7.6-6.8-4-6.8 4 1.6-7.6L1 9l7.8-1Z',
  Corruption:'M12 1 22 12 12 23 2 12ZM12 6 7 12 12 18 17 12Z',
};

export function ResourceBars({resources, change}) {
  return <section className="hero-bars" aria-label="Hero resources">
    {resources.map(([name,value,max])=>
      <div className="hero-bar" data-stat={name} key={name}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={icons[name]}/></svg>
        <div>
          <div className="resource-reading"><span>{name}</span><strong>{value} / {max}</strong></div>
          <div className="resource-track" aria-hidden="true">
            <div style={{width:(max>0 ? Math.min(100, Math.max(0, value/max*100)) : 0)+'%'}} />
          </div>
        </div>
        <button aria-label={'Decrease '+name} disabled={value<=0} onClick={()=>change(name,value-1)}>−</button>
        <button aria-label={'Increase '+name} disabled={value>=max} onClick={()=>change(name,value+1)}>+</button>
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
