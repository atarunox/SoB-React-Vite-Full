import React, { useCallback, useEffect, useRef, useState } from 'react';
import HeroSheet from './HeroSheet';
import './AskSheet.css';

/**
 * Tap-to-answer questions during a roll, in place of the browser's typed boxes.
 *   const [ask, sheet] = useAsk();
 *   await ask({ title, text, options: ['A', 'B'] })            the index, or null when closed
 *   await ask({ title, dice: [{ label, value }], action })     the indexes picked, [] for none
 */
export function useAsk() {
  const [request, setRequest] = useState(null);
  const open = useRef(null);
  // A sheet that goes away while it waits counts as closed, so the roll never hangs.
  useEffect(() => () => { open.current?.resolve(null); open.current = null; }, []);
  const ask = useCallback((spec) => new Promise((resolve) => {
    open.current?.resolve(null);
    open.current = { ...spec, resolve };
    setRequest(open.current);
  }), []);
  const answer = (value) => {
    const now = open.current;
    if (!now) return;
    open.current = null;
    setRequest(null);
    now.resolve(value);
  };
  return [ask, request && <AskSheet request={request} answer={answer} />];
}

const needed = (die) => Number(String(die.label).match(/([2-6])\+/)?.[1]) || null;
const missed = (die) => needed(die) != null && die.value < needed(die);

function AskSheet({ request: { title, text, options, dice, action }, answer }) {
  const [picked, setPicked] = useState(() => (dice || []).flatMap((d, i) => (missed(d) ? [i] : [])));
  const flip = (i) => setPicked((now) => (now.includes(i) ? now.filter((x) => x !== i) : [...now, i]));
  return <HeroSheet title={title} close={() => answer(dice ? [] : null)}>
    {text && <p className="ask-text">{text}</p>}
    {options && <div className="ask-options">{options.map((o, i) => <button key={i} type="button" onClick={() => answer(i)}>{o}</button>)}</div>}
    {dice && <>
      <p className="ask-text">Tap the dice to roll again.</p>
      <div className="ask-dice">{dice.map((d, i) => <button key={i} type="button" aria-pressed={picked.includes(i)} onClick={() => flip(i)}>
        <b>{d.value}</b><small>{d.label}{needed(d) ? (missed(d) ? ' · miss' : ' · hit') : ''}</small></button>)}</div>
      <div className="ask-options">
        <button type="button" className="btn btn-primary" disabled={!picked.length} onClick={() => answer([...picked].sort((a, b) => a - b))}>{action} ({picked.length})</button>
        <button type="button" onClick={() => answer([])}>Keep all</button>
      </div>
    </>}
  </HeroSheet>;
}
