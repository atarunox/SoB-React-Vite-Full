import React, { useEffect, useRef } from 'react';
import { RichText } from '../../utils/richText.jsx';
import { formatCost } from './townTabHelpers';

export function listedPrice(item, adjusted, service) {
  // These rituals have a zero placeholder. Their handlers determine the actual charge.
  if (item.id === 'ch_ritual_exorcism_of_madness') return 'D6 × $50';
  if (item.id === 'ch_ritual_resurrection') return '$500 × target level';
  if (typeof item.cost === 'string') return item.cost;
  if (adjusted == null && service) return 'See terms';
  return formatCost(adjusted, item);
}

export function matchesOffer(item, query) {
  const search = query.trim().toLowerCase();
  return !search || [item.name, item.slot, item.type, item.tags, item.description, item.effect,
    item.effects, item.rules?.text, item.rules?.description].flat().join(' ').toLowerCase().includes(search);
}

export function ServiceResult({ result }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [result]);
  return <>
    <button className="btn shop-receipt" onClick={()=>ref.current.showModal()}>
      Last result · {result.title || 'Service'}
    </button>
    <dialog ref={ref} className="shop-result" aria-label="Service result">
      <div className="town-row">
        <h3>{result.title || 'Service result'}</h3>
        <button className="btn" onClick={()=>ref.current.close()}>Close</button>
      </div>
      {result.outcome.map((line,i)=><p key={i}><RichText text={String(line)}/></p>)}
      {Array.isArray(result.description) && result.description.length>0 &&
        <details open={!result.outcome.length}>
          <summary>Service rules</summary>
          {result.description.map((line,i)=><p key={i}><RichText text={String(line)}/></p>)}
        </details>}
    </dialog>
  </>;
}
