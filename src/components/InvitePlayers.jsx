import React, { useState } from 'react';
import qrcode from 'qrcode-generator';
import HeroSheet from './HeroSheet';
import { campaign } from '../utils/campaignStorage';
import { joinUrl, onlyHere, inviteDone, inviteDue } from '../utils/joinLink';

function qrPath(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text); qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return { d, size: n + 8 };
}

/** The QR code and link for the campaign that is open now. */
export function Invite() {
  const url = joinUrl(campaign.id), { d, size } = qrPath(url), [said, setSaid] = useState('');
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ title: campaign.name, url });
      else { await navigator.clipboard.writeText(url); setSaid('Link copied.'); }
    } catch (e) { if (e.name !== 'AbortError') setSaid('Could not copy. Press and hold the link instead.'); }
  };
  return <div className="invite">
    {onlyHere() && <p role="alert">Other phones cannot open this address. Open the app at its network address first, then share the code.</p>}
    <p>Players scan this with their phone camera, then choose or create a hero.</p>
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code to join ${campaign.name}`} shapeRendering="crispEdges"><rect width={size} height={size} fill="#fff" /><path d={d} fill="#000" /></svg>
    <a href={url}>{url}</a>
    <button type="button" className="btn btn-primary" onClick={send}>Share the link</button>
    {said && <p role="status">{said}</p>}
  </div>;
}

/** Shown once, right after the DM makes a shared campaign. */
export default function InviteOnce() {
  const [open, setOpen] = useState(() => inviteDue(campaign.id));
  return open ? <HeroSheet title={`Invite players to ${campaign.name}`} close={() => { inviteDone(); setOpen(false); }}><div className="campaign-menu"><Invite /></div></HeroSheet> : null;
}
