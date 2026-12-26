// Full rules text of a Hexcrawl encounter, job or Mission. The text is a separate
// download, so it only loads when the Hexcrawl screen needs it.
import React, { useEffect, useState } from 'react';

let loading;
function useText() {
  const [text, setText] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let on = true;
    loading ||= import('../../data/hexcrawl/hexcrawlText.js');
    loading.then((m) => on && setText(m), () => { loading = null; if (on) setFailed(true); });
    return () => { on = false; };
  }, []);
  return [text, failed];
}
const Status = ({ failed }) => <p className="mt-1 text-sm">{failed ? 'The text could not be loaded. Use the Encounters Book.' : 'Loading the text...'}</p>;

function Parts({ entry }) {
  return (
    <>
      {entry.flavor && <p className="mt-2 text-sm italic text-gray-700">{entry.flavor}</p>}
      {entry.parts.map((p, i) => (
        <p key={i} className="mt-2 break-words text-sm font-normal">{p.label && <b>{p.label}: </b>}{p.text}</p>
      ))}
    </>
  );
}

export default function HexcrawlText({ kind, terrain, n }) {
  const [text, failed] = useText();
  const [open, setOpen] = useState([]);
  if (!text) return <Status failed={failed} />;
  const entry = kind === 'terrain' ? text.terrain[terrain]?.[n] : text[kind][n];
  if (!entry) return null;
  // Follow-up entries can lead to more follow-ups.
  const links = [...new Set([entry, ...open.map((id) => text.followUps[id])].flatMap((e) => e.go || []))].filter((id) => !open.includes(id));
  return (
    <div>
      <Parts entry={entry} />
      {open.map((id) => (
        <div key={id} className="mt-3 border-t border-gray-400 pt-2">
          <b className="text-sm">{id} {text.followUps[id].title}</b>
          <Parts entry={text.followUps[id]} />
        </div>
      ))}
      {links.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {links.map((id) => (
            <button key={id} type="button" className="btn min-h-[44px] text-sm" onClick={() => setOpen((o) => [...o, id])}>
              {id} {text.followUps[id].title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function HexcrawlMissions() {
  const [text, failed] = useText();
  if (!text) return <Status failed={failed} />;
  return text.missions.map((m) => (
    <details key={m.name} className="mt-2 rounded border border-gray-300 bg-gray-50 px-3 text-gray-800">
      <summary className="min-h-[44px] cursor-pointer py-3 text-sm font-semibold">{m.name}</summary>
      <div className="pb-3"><Parts entry={m} /></div>
    </details>
  ));
}
