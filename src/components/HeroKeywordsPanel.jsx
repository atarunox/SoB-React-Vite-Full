import {Keyword} from './KeywordHelp';
// Keywords & Traits box on the Stats page: shows, adds and removes keywords,
// and shows the Hero's Spirit Guide from the Medicine Man's Vision Quest.
import React, { useState } from 'react';
import { getKeywords, wornKeywords, addKeyword, removeKeyword, hasKeyword } from '../utils/keywords';
import { getClassKeywords } from '../data/classKeywords';
import { SPIRIT_GUIDES } from '../utils/locationHandlers/indianTradingPostServices';

const COMMON = [
  'Frontier', 'Holy', 'Law', 'Mutant', 'Occult', 'Outlaw', 'Performer', 'Science',
  'Scout', 'Showman', 'Strange', 'Traveler', 'Tribal', 'Youth',
];

const chip = 'px-2 py-1 rounded-full border border-[#8b6b46]/60 bg-[#f5e6c9] text-stone-900 text-sm';

export default function HeroKeywordsPanel({ hero, onChange }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  if (!hero) return null;

  const keywords = getKeywords(hero);
  const worn = wornKeywords(hero).filter((kw) => !keywords.includes(kw));
  const guide = SPIRIT_GUIDES[hero.flags?.spiritGuide?.value];
  const missingClass = !getClassKeywords(hero.heroClass);

  const add = (raw) => {
    const kw = raw.trim().replace(/\s+/g, ' ').toLowerCase()
      .replace(/(?:^|\s)\S/g, (c) => c.toUpperCase());
    setDraft('');
    if (kw && !hasKeyword({ keywords }, kw)) onChange(addKeyword(hero, kw));
  };

  return (
    <div className="hero-keywords">
      <button
        type="button"
        aria-expanded={open}
        className="w-full min-h-[44px] flex items-center justify-between text-sm font-semibold text-stone-900"
        onClick={() => setOpen((v) => !v)}
      >
        <span>Keywords &amp; Traits{keywords.length + worn.length > 0 && ` (${keywords.length + worn.length})`}</span>
        <span className="text-xs">{open ? '▲ Hide' : '▼ Show'}</span>
      </button>

      {open && (
        <div className="mt-2 space-y-3">
          <div className="flex flex-wrap gap-2">
            {keywords.length + worn.length === 0 && <span className="text-sm text-stone-700">No keywords yet.</span>}
            {keywords.map((kw) =>
              editing ? (
                <button
                  key={kw}
                  type="button"
                  aria-label={`Remove ${kw}`}
                  className={`${chip} min-h-[44px] px-3`}
                  onClick={() => onChange(removeKeyword(hero, kw))}
                >
                  {kw} ✕
                </button>
              ) : (
                <Keyword key={kw} name={kw} className={chip}/>
              )
            )}
            {worn.map((kw) => <Keyword key={'worn-' + kw} name={kw} className={chip}>{kw} (worn item)</Keyword>)}
          </div>

          {missingClass && (
            <p className="text-sm text-stone-700">
              This class&apos;s printed keywords aren&apos;t in the app yet. Add them from the Hero sheet.
            </p>
          )}

          {editing && (
            <form
              className="flex gap-2"
              onSubmit={(e) => { e.preventDefault(); add(draft); }}
            >
              <input
                aria-label="New keyword"
                list="hero-keyword-options"
                className="flex-1 min-w-0 min-h-[44px] rounded border border-[#8b6b46] bg-[#2a2218] text-amber-100 px-2 text-base"
                placeholder="Add a keyword"
                maxLength={30}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <datalist id="hero-keyword-options">
                {COMMON.filter((k) => !hasKeyword(hero, k)).map((k) => <option key={k} value={k} />)}
              </datalist>
              <button type="submit" className="min-h-[44px] px-4 rounded bg-[#8b6b46] text-white text-sm font-semibold">
                Add
              </button>
            </form>
          )}

          <button
            type="button"
            className="min-h-[44px] px-4 rounded border border-[#8b6b46] text-stone-900 text-sm font-semibold"
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? 'Done' : 'Edit keywords'}
          </button>

          {guide && (
            <div className="text-sm">
              <div className="font-semibold text-emerald-900">Spirit Guide: {guide[0]}</div>
              <div className="text-stone-700">{guide[1]}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
