import React, { useCallback, useEffect, useRef, useState } from 'react';
import './TownPrompt.css';

// Keep each answer tied to its request, including back-to-back event prompts.
export function useTownPrompt(scope) {
  const pending = useRef([]);
  const owner = useRef(null);
  const token = React.useMemo(()=>({scope}),[scope]);
  const serial = useRef(0);
  const [active, setActive] = useState(null);
  useEffect(() => {
    owner.current = token;
    setActive(null);
    return () => {
      owner.current = null;
      for (const request of pending.current.splice(0)) request.resolve(null);
    };
  }, [token]);
  const ask = useCallback(spec => new Promise(resolve => {
    if (owner.current !== token) return resolve(null);
    const request = {...spec, id: ++serial.current, resolve};
    if (pending.current.push(request) === 1) setActive(request);
  }), [token]);
  function answer(value) {
    if (pending.current[0] !== active) return;
    pending.current.shift();
    setActive(pending.current[0] || null);
    active.resolve(value);
  }
  return [ask, active && owner.current===token && <TownPrompt key={active.id} request={active} answer={answer}/>];
}

function TownPrompt({request, answer}) {
  const {title, message, options, kind, initial, min, max, step=1, count, sides, action} = request;
  const dialog = useRef(null);
  const [value,setValue] = useState(String(initial ?? ''));
  const [dice,setDice] = useState(()=>Array(count || 0).fill(''));
  const manual = kind==='dice';
  const numeric = kind==='number';
  const valid = manual ? dice.every(v=>Number.isInteger(+v) && +v>=1 && +v<=sides)
    : !numeric || (value!=='' && Number.isFinite(+value) && !(+value<min || +value>max));
  useEffect(()=>{
    const node = dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const submit = event => {
    event.preventDefault();
    if (valid && !options) answer(manual ? dice.map(Number) : numeric ? Number(value) : kind==='text' ? value : true);
  };
  function adjust(delta) {
    setValue(String(Math.max(min ?? -Infinity,Math.min(max ?? Infinity,Number(value)+delta))));
  }
  return <dialog className="town-prompt" aria-label={title} ref={dialog}
    onCancel={e=>{e.preventDefault(); if (!manual) answer(null);}}>
    <form onSubmit={submit}>
      <h3>{title}</h3>
      <div className="town-prompt-body">
        {message && <p>{message}</p>}
        {options && <div className={request.faces?'town-faces':'town-choices'}>
          {options.map((o,i)=><button key={i} type="button" onClick={()=>answer(i)}>{String(o?.label ?? o)}</button>)}
        </div>}
        {manual && <>
          <p>Enter {count}D{sides} · Each die must be 1–{sides}.</p>
          <div className="town-dice-fields">
            {dice.map((die,i)=><label key={i}>Die {i+1}
              <input type="number" inputMode="numeric" min="1" max={sides} value={die}
                onChange={e=>setDice(dice.map((v,j)=>j===i ? e.target.value : v))}/>
            </label>)}
          </div>
        </>}
        {numeric && <div className="town-stepper">
          <button type="button" aria-label="Decrease" disabled={+value<=min} onClick={()=>adjust(-step)}>−</button>
          <input type="number" inputMode="decimal" aria-label="Amount" value={value} min={min} max={max}
            step="any" onChange={e=>setValue(e.target.value)}/>
          <button type="button" aria-label="Increase" disabled={+value>=max} onClick={()=>adjust(step)}>+</button>
        </div>}
        {kind==='text' && <input aria-label="Response" value={value} onChange={e=>setValue(e.target.value)}/>}
      </div>
      <div className="town-prompt-actions">
        {manual ? <button type="button" onClick={()=>answer('auto')}>Roll digitally</button>
          : kind!=='notice' && <button type="button" onClick={()=>answer(null)}>Cancel</button>}
        {!options && <button type="submit" disabled={!valid}>{action || 'Continue'}</button>}
      </div>
    </form>
  </dialog>;
}
