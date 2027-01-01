import React, { useEffect, useState } from 'react';
import { localMode } from '../firebase/firebaseConfig';
import { campaign } from '../utils/campaignStorage';
import { cores, originalSlot, switchCampaign, watchSharedSlots } from '../utils/campaigns';
import { firstVisit, joinId, markSeen, prepareJoin } from '../utils/joinLink';
import './Campaigns.css';

const clean = () => window.history.replaceState(null, '', window.location.pathname);

/** Runs before the game loads: a scanned join link, or the list of campaigns on a phone that has never played. */
export default function JoinGate({ children }) {
  const [wanted] = useState(() => joinId(window.location.search));
  const [asking, setAsking] = useState(() => {
    if (wanted && wanted === campaign.id && !(wanted === originalSlot.id && firstVisit())) { clean(); return false; }
    return !localMode && (!!wanted || (firstVisit() && window.location.pathname !== '/dm'));
  });
  const [slots, setSlots] = useState(null), [error, setError] = useState('');
  useEffect(() => {
    if (!asking) return undefined;
    // Slow or no connection: a new phone still gets into the app. A scanned link says what is wrong.
    const slow = setTimeout(() => (wanted ? setError('Still connecting. Check that this phone is online.') : setAsking(false)), 6000);
    const stop = watchSharedSlots((rows) => {
      clearTimeout(slow); setError('');
      const open = rows.filter((s) => !s.archived && !s.deleted).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setSlots(open);
      if (!wanted && !open.length) setAsking(false);
    }, () => { clearTimeout(slow); if (wanted) setError('This phone cannot open shared campaigns yet. Ask the DM to approve it, then try again.'); else setAsking(false); });
    return () => { clearTimeout(slow); stop(); };
  }, [asking, wanted]);
  if (!asking) return children;

  const join = (slot) => { try { prepareJoin(slot.id); clean(); switchCampaign(slot); } catch (e) { setError(e.message); } };
  const skip = () => { markSeen(); clean(); setAsking(false); };
  const list = [...(slots || []), originalSlot], one = wanted && list.find((s) => s.id === wanted);
  const label = (s) => (s.core ? cores[s.core] : 'The first shared game');
  return <main className="campaign-paper min-h-dvh p-5"><div className="campaign-menu join-page">
    <h1>{wanted ? 'Join the campaign' : 'Join a campaign'}</h1>
    {error && <p role="alert">{error}</p>}
    {!slots && !error && <p role="status">Looking for campaigns…</p>}
    {wanted && slots && !one && <p role="alert">That campaign is not open any more. Ask the DM for a new code.</p>}
    {one && slots && <>
      <section className="slot-current"><small>{label(one)}</small><h3>{one.name}</h3></section>
      <button type="button" className="btn btn-primary" onClick={() => join(one)}>Join {one.name}</button>
    </>}
    {!wanted && slots && list.map((s) => <button type="button" key={s.id} className="slot-choice" onClick={() => join(s)}>
      <span><b>{s.name}</b><small>{label(s)}</small></span>Join ›</button>)}
    <button type="button" className="btn" onClick={skip}>{wanted ? 'Not now' : 'Skip'}</button>
  </div></main>;
}
