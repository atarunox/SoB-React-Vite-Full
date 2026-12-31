import React, {useState} from 'react';
import {usePosse} from '../context/PosseContext';
import {giftSlots,packName,setupFor,campClass,changePack,patrons,nemeses,gifts} from '../data/packPages';
import PackPages,{PageButton} from './PackPages';

export default function HeroPack({hero}) {
  const {updateHero}=usePosse();
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const name=packName(hero.heroClass), setup=setupFor(name), pack=hero.pack;
  if (campClass(name)) return <PackPages group="Trederran Strike Team"/>;
  if (!setup) return null;
  const patron=patrons.indexOf(pack?.choice);
  const slots=giftSlots(hero);
  const hand=pack?.hand || [];
  async function save(action){
    if(busy) return;
    setBusy(true);
    setMessage('');
    const roll=Math.random();
    try {
      const ok=await updateHero(hero.id || hero.localId, latest=>{

        const next=pack?changePack(pack,action,roll,giftSlots(latest)):action;
        if(!next) throw Error('Invalid choice');
        return {pack:next};
      },{atomic:true,expected:{pack}});
      if(!ok) setMessage('Check the latest cards and try again.');
    } catch {setMessage('Cards changed or save failed. Check the latest cards.')}
    finally {setBusy(false)}
  }
  return <>
    <details className="pack-hand">
      <summary>{pack?pack.choice+' · '+pack.other:setup.first+' & '+setup.second}</summary>
      {!pack ? <form onSubmit={e=>{e.preventDefault();save(Object.fromEntries(new FormData(e.currentTarget)))}}>
        <label>{setup.first}<select name="choice">{setup.options.map(n=><option key={n}>{n}</option>)}</select></label>
        <label>{setup.second}<select name="other">{setup.deck.map(n=><option key={n}>{n}</option>)}</select></label>
        <button disabled={busy}>Save physical cards</button>
      </form> : patron>=0 ? <>
        {hero.level>=3 && <PageButton number={11}>Nemesis Fury · roll at levels 3 and 6</PageButton>}
        <div><PageButton number={patron?18:3}>{pack.choice}</PageButton>
          <PageButton number={nemeses.indexOf(pack.other)<6?1:2}>{pack.other}</PageButton></div>
        <p>Gift · {hand.length}/{slots}. Refill an empty slot at turn start. Pay the printed cost to use it, or spend 1 Favor once per turn to discard it.</p>
        {hand.map(n=><div key={n}><PageButton number={patron+3}>{gifts[patron][n]}</PageButton>
          <button type="button" disabled={busy} onClick={()=>save(n)}>Discard</button></div>)}
        <button type="button" disabled={busy||hand.length>=slots} onClick={()=>save('draw')}>Draw Gift from {pack.choice}</button>
      </> : <>
        <div><PageButton number={19}>{pack.choice}</PageButton><PageButton number={28}>{pack.other}</PageButton></div>
        <div><button disabled={busy||!pack.markers} onClick={()=>save('remove')}>−</button>
          Quest markers · {pack.markers||0}<button disabled={busy} onClick={()=>save('add')}>+</button></div>
      </>}
      {message && <p role="alert">{message}</p>}
    </details>
    <PackPages group={name}/>
  </>;
}
