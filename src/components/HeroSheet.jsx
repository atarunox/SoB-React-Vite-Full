import React, {useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import './HeroSheet.css';

export default function HeroSheet({title,close,busy=false,children,footer}) {
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return createPortal(
    <dialog ref={ref} aria-label={title} className="action-sheet"
      onCancel={e=>{e.preventDefault(); if (!busy) close();}}>
      <header><h2>{title}</h2>
        <button className="btn" disabled={busy} onClick={close}>Close</button>
      </header>
      <div className="sheet-body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </dialog>, document.body);
}
