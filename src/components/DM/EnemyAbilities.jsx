import {enemyPages} from '../../data/packPages';
import {PageButton} from '../PackPages';
import React from 'react';
import './EnemyAbilities.css';

// These cues only organize printed text. They never apply damage or saves.
function cue(title,text) {
  if (/^(?:very )?nightmarish\b|^shrieking\b.*nightmarish/i.test(text) ||
      /for (?:every|each) hit done|whenever .+ hits? a hero/i.test(text)) return 'On hit';
  if (/to hit rolls? of|rolls? (?:a )?\d\+? to hit/i.test(text)) return 'To hit';
  if (/hero wounded by|heroes? (?:takes?|suffers?) (?:one|1) or more wounds/i.test(text)) return 'On wound';
  if (/^(?:unspeakable )?(?:terror|fear)\b/i.test(title) ||
      /hero starting (?:their|its) activation/i.test(text)) return 'Hero start';
  if (/^(?:endurance|tough|cover|armor)\b/i.test(title)) return 'Defense';
  if (/^regeneration\b/i.test(title) || /(?:start|beginning) of (?:its|this enemy[’']s|their) (?:turn|activation)/i.test(text)) return 'Activation';
  if (/\b(?:combat hits?|melee hits?|ranged hits?|ranged attack|attack against|instead of attacking|melee to hit|ranged to hit)\b/i.test(text)) return 'Attack';
  return '';
}

export const activationCues = group => entries(group).filter(row=>row.tag==='Activation');

function entries(group) {
  const list=[];
  function add(raw,elite) {
    const text=(typeof raw==='string' ? raw : raw?.text)?.trim();
    if (!text) return;
    // The same Elite ability again: one line, marked x2.
    const same=list.find(row=>row.text===text);
    if (same) { if (elite && same.elite) same.times+=1; return; }
    const [title,...rest]=text.split(/\s+[–—-]\s+/);
    const tag=cue(title.replace(/^\*/,''),text.replace(/^\*/,''));
    const urgent=['On hit','To hit','On wound','Attack','Activation'].includes(tag);
    list.push({title,description:rest.join(' – '),text,tag,urgent,elite,roll:raw.roll,times:1});
  }
  const printed=group.modifiedStats?.abilities ?? group.baseStats?.abilities ?? [];
  for (const ability of [].concat(printed)) add(ability,false);
  // Only rolled elites are active. Never show the unused chart as reminders.
  for (const ability of group.eliteAbilityList ?? []) add(ability,true);
  return list;
}

// Keep the cue next to the figures even while another group is acting.
export function AbilitySummary({group}) {
  const rows=entries(group);
  if (!rows.length && !enemyPages(group.name).length) return null;
  const cues=rows.filter(r=>r.elite || r.urgent || r.tag==='Defense' || r.tag==='Activation');
  return <details>
    <summary>Abilities{cues.length>0 && <span className="ability-cues"> · {cues.map(r=>
      (r.elite ? 'Elite '+(r.roll ?? '')+' · ' : '') + r.title.split(':')[0] + (r.times>1 ? ' ×'+r.times : '') + (r.tag && r.urgent ? ' ('+r.tag.toLowerCase()+')' : '')
    ).join(' · ')}</span>}</summary>
    <EnemyAbilities group={group}/>
  </details>;
}

export default function EnemyAbilities({group,compact=false,activationShown=false}) {
  const rows=entries(group).filter(row=>!activationShown || row.tag!=='Activation');
  const refs=enemyPages(group.name);
  if (!rows.length && !refs.length) return null;
  const priority=rows.filter(row=>row.urgent || row.elite);
  const other=rows.filter(row=>!row.urgent && !row.elite);
  const render=({title,description,text,tag,urgent,elite,roll,times})=>
    <div key={text} className={'ability-line'+(urgent?' ability-trigger':'')}>
      {tag && <span className="ability-tag">{tag}</span>}
      {elite && <span className="ability-elite">Elite {roll}{times>1 && ' ×'+times}</span>}
      {compact && description.length>165 ? <details><summary>{title} · Read effect</summary>{description}</details>
        : <><strong>{title}</strong>{description && <> · {description}</>}</>}
    </div>;
  return <section className="enemy-abilities" aria-label={group.name+' abilities'}>
    {priority.map(render)}
    {compact && other.length ? <details>
      <summary>{priority.length?'Other abilities':'Enemy abilities'} ({other.length})</summary>
      {other.map(render)}
    </details> : other.map(render)}
    {!!refs.length && <div className="pack-hand"><div>{refs.map((n,i)=><PageButton key={n} number={n}>Pack rules {i+1}</PageButton>)}</div></div>}
  </section>;
}
