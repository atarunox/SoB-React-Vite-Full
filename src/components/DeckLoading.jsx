import React from 'react';
import {originalSlot,switchCampaign} from '../utils/campaigns';

export default function DeckLoading({sync,children}){
  if(!sync.ready)return <section className="p-4 bg-amber-50 text-stone-900">
    <p role="status">{sync.warning||'Loading shared campaign cards…'}</p>
    {sync.warning && <button className="btn" onClick={()=>window.location.reload()}>Retry</button>}
    <button className="btn" onClick={()=>switchCampaign(originalSlot)}>Return to Original campaign</button>
  </section>;
  return <>
    {sync.warning && <p role="alert">{sync.warning} <button className="btn" onClick={sync.clear}>Dismiss</button></p>}
    {children}
  </>;
}
