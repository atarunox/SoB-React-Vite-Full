import React, { useState } from 'react';
import { usePosse } from '../context/PosseContext';
import { CARD_REV, cardCorrection } from '../utils/heroCard';

/** Offers to correct a Hero made before its printed sheet was in the app. */
export default function CardCheck({ hero }) {
  const { updateHero } = usePosse();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fix = cardCorrection(hero);
  if (!fix) return null;
  async function save(patch) {
    setBusy(true); setError('');
    try { if (await updateHero({ id: hero.id || hero.localId, ...patch }) === false) setError('Not saved. Try again.'); } catch { setError('Not saved. Try again.'); } finally { setBusy(false); }
  }
  return <section className="card-check" aria-label="Printed Hero sheet">
    <h2>{fix.name}: the printed sheet is now in the app</h2>
    {fix.rows.length ? <><p>These numbers were wrong when this Hero was made. Level-ups, gear and other changes stay.</p>
      <ul>{fix.rows.map((r) => <li key={r.stat}>{r.stat} <b>{r.from} → {r.to}</b></li>)}</ul></> : <p>The numbers match. Only the ability text changes.</p>}
    {error && <p role="alert">{error}</p>}
    <div className="card-check-row">
      <button type="button" className="btn btn-primary" disabled={busy} onClick={() => save(fix.patch)}>Update to the sheet</button>
      <button type="button" className="btn" disabled={busy} onClick={() => save({ cardRev: CARD_REV })}>Keep mine</button>
    </div>
  </section>;
}
